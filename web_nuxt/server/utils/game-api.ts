import { createError } from 'h3';

/**
 * Every change to game data goes through the game server's own admin API.
 * The web only has a read-only mount of the server database, so writing to it
 * directly cannot work, and must never look as if it did.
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

export async function gameApi<T = any>(
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    path: string,
    body?: unknown,
    timeoutMs = 30_000,
): Promise<T> {
    const token = process.env.ARCAEA_API_TOKEN;
    if (!token) {
        fail(503, 'ARCAEA_API_TOKEN is not set on the web server, so nothing was changed.');
    }

    const base = gameServerUrl();
    const { protocol, hostname } = new URL(base);
    if (protocol !== 'https:' && !INTERNAL_HTTP_HOSTS.has(hostname)) {
        fail(503, 'ARCAEA_SERVER_URL must use https (or a trusted internal Docker hostname), otherwise the admin token is sent in clear text.');
    }

    let status: number;
    let payload: any;
    try {
        const response = await fetch(`${base}/api/v1${path}`, {
            method,
            headers: {
                Token: token,
                ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
            },
            body: body === undefined ? undefined : JSON.stringify(body),
            // A redirect would hand the token to whatever it points at.
            redirect: 'error',
            signal: AbortSignal.timeout(timeoutMs),
        });
        status = response.status;
        payload = await response.json();
    } catch {
        fail(502, 'The game server did not answer. The change may or may not have been applied.');
    }

    // Application errors come back as HTTP 200 with a non-zero code.
    if (payload?.code !== 0) {
        // Never pass 401/403 on: the browser would read it as an expired admin login.
        if (status === 401 || status === 403) {
            fail(502, `The game server refused the request: ${payload?.msg || 'check ARCAEA_API_TOKEN'}`);
        }
        const notFound = status === 404 || [-2, -3, -110, -121, -130].includes(payload?.code);
        fail(notFound ? 404 : 400, payload?.msg || `Game server error ${payload?.code}`);
    }

    return payload.data as T;
}

/** Copy songlist constants into the chart table, then recompute every rating. */
export async function recalculateRatings(): Promise<void> {
    for (const operation of ['sync_chart_constants', 'refresh_all_score_rating', 'refresh_users_score_rating']) {
        await gameApi('POST', `/system/operations/${operation}`, {}, 120_000);
    }
}
