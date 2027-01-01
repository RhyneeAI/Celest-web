import { defineEventHandler, getCookie, getQuery } from 'h3';
import { gameApi } from '../../utils/game-api.ts';

export default defineEventHandler(async (event) => {
    const cookieUid = getCookie(event, 'celest_player_uid');
    const query = getQuery(event);
    const targetUid = query.userId ? String(query.userId) : cookieUid;

    if (!targetUid) {
        return {
            player: null,
        };
    }

    const { player: row } = await gameApi<{ player: any }>(
        'GET', `/web/players/lookup?${new URLSearchParams({ identifier: targetUid })}`);

    if (!row) {
        return {
            player: null,
        };
    }

    const ptt = row.rating_ptt != null ? Number(row.rating_ptt) : 0;
    const charId = row.character_id != null ? Number(row.character_id) : 0;

    return {
        player: {
            userId: row.user_id,
            name: row.name,
            userCode: row.user_code,
            ratingPtt: ptt,
            ratingPttFormatted: ptt.toFixed(2),
            characterId: charId,
            characterAvatar: `/storage/characters/${charId}_icon.png`,
        },
    };
});
