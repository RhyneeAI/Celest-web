import { DIFFICULTY_ORDER } from '../../app/utils/difficulty.ts';
import { loadLeaderboard } from '../utils/leaderboard.ts';
import { officialSongIds } from '../utils/official-songs.ts';

/**
 * Public, so it carries no user id or friend code, and it leaves out locked
 * accounts and players who hide their rating in the game. Cached because it reads every score on the server.
 */
export default defineCachedEventHandler(async () => {
    const entries = (await loadLeaderboard(null, await officialSongIds())).filter((e) => !e.hidesRating && !e.isLocked);
    return {
        players: entries.map((e) => ({
            name: e.name,
            potential: e.ratingPtt,
            charts: e.playCount,
            best: {
                songId: e.topSongId,
                title: e.topSongTitle,
                difficulty: DIFFICULTY_ORDER[e.topDifficulty] ?? 'FTR',
                rc: e.topDifficulty,
                score: e.topScore,
                grade: e.topGrade,
                rating: e.topRating,
            },
        })),
    };
}, { name: 'leaderboard-v2', getKey: () => 'all', maxAge: 60 });
