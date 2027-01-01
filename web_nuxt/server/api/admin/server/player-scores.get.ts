import { defineEventHandler, getQuery } from 'h3';
import { loadPlayerScores } from '../../../utils/player-scores.ts';

export default defineEventHandler((event) => {
    const { userId, difficulty } = getQuery(event);
    return loadPlayerScores(
        userId ? Number(userId) : null,
        difficulty !== undefined && difficulty !== '' ? Number(difficulty) : null,
    );
});
