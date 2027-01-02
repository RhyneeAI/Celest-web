import { createError, getQuery, type H3Event } from 'h3';
import { gameApi } from './game-api.ts';
import { getPlayerId } from './player-session.ts';

/**
 * User ids of the signed-in player and their friends in the game when `friends=1` is asked for,
 * otherwise null. The id comes from the session, so nobody can look up the friends of others.
 */
export async function friendsFor(event: H3Event): Promise<Set<number> | null> {
    if (getQuery(event).friends !== '1') return null;
    const id = getPlayerId(event);
    if (!id) throw createError({ statusCode: 401, statusMessage: 'Sign in to see your friends.' });
    const { user_ids } = await gameApi<{ user_ids: number[] }>('GET', `/web/players/${id}/friends`);
    return new Set(user_ids);
}
