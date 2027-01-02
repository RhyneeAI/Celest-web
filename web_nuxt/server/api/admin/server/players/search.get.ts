import { defineEventHandler, getQuery } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';
import { partnerIcon } from '../../../../utils/partners.ts';

export interface PlayerSearchResult {
    userId: number;
    name: string;
    userCode: string;
    characterId: number;
    icon: string | null;
    ratingPtt: number;
    totalScores: number;
}

export default defineEventHandler(async (event) => {
    const query = getQuery(event);
    const q = String(query.q || '').trim();
    const limit = Math.min(Math.max(Math.trunc(Number(query.limit)) || 15, 1), 50);

    const data = await gameApi<{ players: any[] }>(
        'GET', `/web/players/search?${new URLSearchParams({ q, limit: String(limit) })}`);
    const players: PlayerSearchResult[] = data.players.map((u: any) => {
        const rawPtt = Number(u.rating_ptt) || 0;
        const ptt = rawPtt > 100 ? Number((rawPtt / 100).toFixed(3)) : Number(rawPtt.toFixed(3));
        return {
            userId: u.user_id,
            name: u.name || `Player #${u.user_id}`,
            userCode: u.user_code || `00${u.user_id}`,
            characterId: u.character_id ?? 0,
            icon: partnerIcon(u.character_id, Boolean(u.is_uncapped)),
            ratingPtt: ptt,
            totalScores: Number(u.total_scores) || 0,
        };
    });
    return { success: true, players };
});
