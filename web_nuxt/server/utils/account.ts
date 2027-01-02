import { createError, setHeader, type H3Event } from 'h3';
import { gameApi, gameData, gameRequest } from './game-api.ts';
import { getPlayerId } from './player-session.ts';
import { toPartner, type OwnedPartnerRow } from './partners.ts';

/** The signed-in player. The id always comes from the session, never from the request. */
export function requirePlayerId(event: H3Event): number {
    setHeader(event, 'Cache-Control', 'no-store');
    const id = getPlayerId(event);
    if (!id) throw createError({ statusCode: 401, statusMessage: 'Sign in first.' });
    return id;
}

interface AccountRow {
    character_id: number;
    level: number;
    exp: number;
    level_exp: number;
    level_exp_needed: number;
    partners: OwnedPartnerRow[];
}

/** Player level, and every partner the player owns. */
export async function loadAccount(id: number) {
    const a = await gameApi<AccountRow>('GET', `/web/account/${id}`);
    return {
        partnerId: a.character_id,
        level: a.level,
        exp: a.exp,
        levelExp: a.level_exp,
        levelExpNeeded: a.level_exp_needed,
        partners: a.partners.map(toPartner),
    };
}

/** Codes of `api/web_account.py` on the game server. */
const MESSAGES: Record<number, [status: number, text: string]> = {
    [-201]: [422, 'The current password is wrong.'],
    [-203]: [429, 'Too many attempts. Try again in 5 minutes.'],
    [-210]: [409, 'This name is taken.'],
    [-220]: [422, 'Use 3 to 16 letters, digits, - or _. A name cannot be digits only.'],
    [-221]: [422, 'Use 8 to 32 characters.'],
    [-222]: [404, 'You do not own this partner.'],
};

export async function changeAccount<T>(id: number, what: 'name' | 'password' | 'partner', body: object): Promise<T> {
    const response = await gameRequest('PUT', `/web/account/${id}/${what}`, { body, timeoutMs: 10_000 });
    const { code } = await response.clone().json().catch(() => ({ code: null }));
    const known = MESSAGES[code];
    if (known) throw createError({ statusCode: known[0], statusMessage: known[1] });
    return gameData<T>('PUT', response);
}
