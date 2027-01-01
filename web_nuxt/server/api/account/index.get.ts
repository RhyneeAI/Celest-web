import { createError, defineEventHandler, setHeader } from 'h3';
import { getPlayerId } from '../../utils/player-session.ts';
import { loadPlayerScores } from '../../utils/player-scores.ts';

/** Everything the account page shows, for the signed-in player only. */
export default defineEventHandler(async (event) => {
    setHeader(event, 'Cache-Control', 'no-store');
    const id = getPlayerId(event);
    const data = id ? await loadPlayerScores(id) : null;
    if (!data?.selectedPlayer) throw createError({ statusCode: 401, statusMessage: 'Sign in first.' });

    // `players` lists everyone on the server and stays here.
    return { player: data.selectedPlayer, scores: data.scores, potentialHistory: data.potentialHistory };
});
