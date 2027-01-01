import { defineEventHandler, readBody, createError, setCookie } from 'h3';
import { gameApi } from '../../utils/game-api.ts';

export default defineEventHandler(async (event) => {
    const body = await readBody<{ username?: string }>(event);
    const username = (body?.username || '').trim();

    if (!username) {
        throw createError({
            statusCode: 422,
            statusMessage: 'Username or User Code is required.',
        });
    }

    const { player: row } = await gameApi<{ player: any }>(
        'GET', `/web/players/lookup?${new URLSearchParams({ identifier: username })}`);

    if (!row) {
        throw createError({
            statusCode: 404,
            statusMessage: `Player "${username}" not found on Celest Server.`,
        });
    }

    const ptt = row.rating_ptt != null ? Number(row.rating_ptt) : 0;
    const charId = row.character_id != null ? Number(row.character_id) : 0;

    const player = {
        userId: row.user_id,
        name: row.name,
        userCode: row.user_code,
        ratingPtt: ptt,
        ratingPttFormatted: ptt.toFixed(2),
        characterId: charId,
        characterAvatar: `/storage/characters/${charId}_icon.png`,
    };

    // Save session cookie for 30 days
    setCookie(event, 'celest_player_uid', String(row.user_id), {
        httpOnly: false, // Accessible to frontend if needed
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 30,
    });

    return {
        success: true,
        player,
    };
});
