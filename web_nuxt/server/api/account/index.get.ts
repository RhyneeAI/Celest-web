import { createError, defineEventHandler } from 'h3';
import { loadAccount, requirePlayerId } from '../../utils/account.ts';
import { loadPlayerScores } from '../../utils/player-scores.ts';

/** Everything the account page shows, for the signed-in player only. */
export default defineEventHandler(async (event) => {
    const id = requirePlayerId(event);
    const [data, account] = await Promise.all([loadPlayerScores(id), loadAccount(id)]);
    if (data.selectedPlayer?.userId !== id) throw createError({ statusCode: 401, statusMessage: 'Sign in first.' });

    // `players` lists everyone on the server and stays here.
    return { player: data.selectedPlayer, scores: data.scores, potentialHistory: data.potentialHistory, account };
});
