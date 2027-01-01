import { defineEventHandler, getQuery } from 'h3';
import { loadLeaderboard } from '../../../utils/leaderboard.ts';

export default defineEventHandler(async (event) => {
    const { difficulty } = getQuery(event);
    const leaderboard = await loadLeaderboard(difficulty !== undefined && difficulty !== '' ? Number(difficulty) : null);
    return { total: leaderboard.length, leaderboard };
});
