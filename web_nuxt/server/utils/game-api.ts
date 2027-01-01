import { createError } from 'h3';

/**
 * All game data, read or changed, goes through the game server's admin API.
 * The web must not open the server database itself: it runs in WAL mode, which
 * SQLite cannot open from a read-only mount, and a write there would be lost.
 *
 * The env vars are read at runtime on purpose: `runtimeConfig` defaults are
 * frozen when the Docker image is built.
 */
const DEFAULT_SERVER_URL = 'https://api.celest.my.id';

export function gameServerUrl(): string {
    return (process.env.ARCAEA_SERVER_URL || DEFAULT_SERVER_URL).replace(/\/+$/, '');
}

export function hasGameApiToken(): boolean {
    return Boolean(process.env.ARCAEA_API_TOKEN);
}

function fail(statusCode: number, message: string): never {
    throw createError({ statusCode, statusMessage: message, message });
}

const INTERNAL_HTTP_HOSTS = new Set([
    'localhost',
    '127.0.0.1',
    'celest-arcaea-server',
    'celest-server',
]);

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/** A failed read changed nothing, so only a failed write needs the warning. */
const unknownOutcome = (method: Method) =>
    method === 'GET' ? '' : ' The change may or may not have been applied.';

/** Send one request with the admin token. Answers of any status are returned. */
export async function gameRequest(
    method: Method,
    path: string,
    options: { body?: unknown; headers?: Record<string, string>; timeoutMs?: number } = {},
): Promise<Response> {
    const token = process.env.ARCAEA_API_TOKEN;
    if (!token) {
        fail(503, `ARCAEA_API_TOKEN is not set on the web server${method === 'GET' ? '.' : ', so nothing was changed.'}`);
    }

    const base = gameServerUrl();
    const { protocol, hostname } = new URL(base);
    if (protocol !== 'https:' && !INTERNAL_HTTP_HOSTS.has(hostname)) {
        fail(503, 'ARCAEA_SERVER_URL must use https (or a trusted internal Docker hostname), otherwise the admin token is sent in clear text.');
    }

    const { body, headers, timeoutMs = 30_000 } = options;
    try {
        return await fetch(`${base}/api/v1${path}`, {
            method,
            headers: {
                Token: token,
                ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
                ...headers,
            },
            body: body === undefined ? undefined : JSON.stringify(body),
            // A redirect would hand the token to whatever it points at.
            redirect: 'error',
            signal: AbortSignal.timeout(timeoutMs),
        });
    } catch {
        fail(502, `The game server did not answer.${unknownOutcome(method)}`);
    }
}

/** Take `data` out of an API answer, or throw the error it describes. */
export async function gameData<T = any>(method: Method, response: Response): Promise<T> {
    const { status } = response;
    const payload: any = await response.json().catch(() => null);
    if (typeof payload?.code !== 'number') {
        // Not an API answer: a proxy error page, or a server too old to know this path.
        fail(502, `The game server gave an unexpected answer (HTTP ${status}).${unknownOutcome(method)}`);
    }

    // Application errors come back as HTTP 200 with a non-zero code.
    if (payload.code !== 0) {
        // Never pass 401/403 on: the browser would read it as an expired admin login.
        if (status === 401 || status === 403) {
            fail(502, `The game server refused the request: ${payload.msg || 'check ARCAEA_API_TOKEN'}`);
        }
        if (status >= 500) {
            fail(502, payload.msg || `Game server error ${payload.code}`);
        }
        const notFound = status === 404 || [-2, -3, -110, -121, -130].includes(payload.code);
        fail(notFound ? 404 : 400, payload.msg || `Game server error ${payload.code}`);
    }

    return payload.data as T;
}

export async function gameApi<T = any>(
    method: Method,
    path: string,
    body?: unknown,
    timeoutMs?: number,
): Promise<T> {
    return gameData<T>(method, await gameRequest(method, path, { body, timeoutMs }));
}

/** Copy songlist constants into the chart table, then recompute every rating. */
export async function recalculateRatings(): Promise<void> {
    for (const operation of ['sync_chart_constants', 'refresh_all_score_rating', 'refresh_users_score_rating']) {
        await gameApi('POST', `/system/operations/${operation}`, {}, 120_000);
    }
}
