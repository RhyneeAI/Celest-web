import { createError, defineEventHandler, setHeader } from 'h3';
import { officialSongIds } from '../../utils/official-songs.ts';
import { getPlayerId } from '../../utils/player-session.ts';
import { loadPlayerScores } from '../../utils/player-scores.ts';

/** Everything the account page shows, for the signed-in player only. */
export default defineEventHandler(async (event) => {
    setHeader(event, 'Cache-Control', 'no-store');
    const id = getPlayerId(event);
    const data = id ? await loadPlayerScores(id) : null;
    if (!data?.selectedPlayer) throw createError({ statusCode: 401, statusMessage: 'Sign in first.' });

    // Official songs count towards the rating, but have no page on this site.
    const official = await officialSongIds();
    const scores = data.scores.map((s) => ({ ...s, isOfficial: official.has(s.songId) }));

    // `players` lists everyone on the server and stays here.
    return { player: data.selectedPlayer, scores, potentialHistory: data.potentialHistory };
});
