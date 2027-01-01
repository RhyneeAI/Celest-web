import { loadLeaderboard } from '../utils/leaderboard.ts';

/**
 * Public, so it carries no user id or friend code, and it leaves out locked
 * accounts and players who hide their rating in the game. Cached because it reads every score on the server.
 */
export default defineCachedEventHandler(async () => {
    const entries = (await loadLeaderboard()).filter((e) => !e.hidesRating && !e.isLocked);
    return {
        players: entries.map((e, i) => ({
            rank: i + 1,
            name: e.name,
            ratingPtt: e.ratingPtt,
            playCount: e.playCount,
            best: { songId: e.topSongId, title: e.topSongTitle, rating: e.topRating },
        })),
    };
}, { name: 'leaderboard', getKey: () => 'all', maxAge: 60 });
