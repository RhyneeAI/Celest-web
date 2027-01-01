import { defineEventHandler, readBody, createError, setHeader } from 'h3';
import { gameData, gameRequest } from '../../utils/game-api.ts';
import { clientIp, playerLogins } from '../../utils/login-throttle.ts';
import { startPlayerSession } from '../../utils/player-session.ts';

const fail = (statusCode: number, statusMessage: string) => createError({ statusCode, statusMessage });

/** The game server checks the password. It is never stored or logged here. */
export default defineEventHandler(async (event) => {
    setHeader(event, 'Cache-Control', 'no-store');
    const ip = clientIp(event);
    if (playerLogins.isBlocked(ip)) throw fail(429, 'Too many failed attempts. Try again in 15 minutes.');

    const body = await readBody<{ name?: unknown; password?: unknown }>(event);
    const { name, password } = body ?? {};
    if (typeof name !== 'string' || typeof password !== 'string' || !name.trim() || !password) {
        throw fail(422, 'Enter your in-game name and password.');
    }

    const response = await gameRequest('POST', '/web/players/verify', {
        body: { name: name.trim(), password },
        timeoutMs: 10_000,
    });
    const { code } = await response.clone().json().catch(() => ({ code: null }));
    if (code === -201) {
        // A success does not reset the count, or an own account would allow endless guessing.
        playerLogins.recordFailure(ip);
        throw fail(401, 'Wrong name or password.');
    }
    if (code === -202) throw fail(403, 'This account is banned for now.');
    if (code === -203) throw fail(429, 'Too many attempts for this name. Try again in 5 minutes.');

    const { user_id } = await gameData<{ user_id: number }>('POST', response);
    startPlayerSession(event, user_id);
    return { success: true };
});
