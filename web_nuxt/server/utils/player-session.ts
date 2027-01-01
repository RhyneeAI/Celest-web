import crypto from 'crypto';
import { createError, deleteCookie, getCookie, getRequestProtocol, setCookie, type H3Event } from 'h3';

const COOKIE = 'celest_player_session';
const MAX_AGE = 7 * 24 * 60 * 60; // seconds

/**
 * Derived with its own label, so a player cookie can never pass as an admin cookie.
 * Without SESSION_SECRET the API token is used: no player can sign in without it anyway.
 */
function sign(payload: string): string {
    const secret = process.env.SESSION_SECRET || process.env.ARCAEA_API_TOKEN;
    if (!secret) throw createError({ statusCode: 503, statusMessage: 'Sign-in is not configured on this server.' });
    const key = crypto.createHmac('sha256', secret).update('celest-player-session').digest();
    return crypto.createHmac('sha256', key).update(payload).digest('hex');
}

export function startPlayerSession(event: H3Event, userId: number): void {
    const payload = `${userId}.${Math.floor(Date.now() / 1000) + MAX_AGE}`;
    setCookie(event, COOKIE, `${payload}.${sign(payload)}`, {
        httpOnly: true,
        sameSite: 'lax',
        secure: getRequestProtocol(event) === 'https',
        path: '/',
        maxAge: MAX_AGE,
    });
}

export function endPlayerSession(event: H3Event): void {
    deleteCookie(event, COOKIE, { path: '/' });
}

/** The signed-in player's user id, or null. */
export function getPlayerId(event: H3Event): number | null {
    const [, userId, expires, signature] = getCookie(event, COOKIE)?.match(/^(\d{1,15})\.(\d{1,12})\.([0-9a-f]{64})$/) ?? [];
    if (!userId || !expires || !signature) return null;
    const expected = sign(`${userId}.${expires}`);
    if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
    return Number(expires) * 1000 > Date.now() ? Number(userId) : null;
}
