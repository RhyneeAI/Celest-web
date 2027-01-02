import { count, eq } from 'drizzle-orm';
import { defineEventHandler, setHeader } from 'h3';
import { db, schema } from '../../database/index.ts';
import { getPlayerId } from '../../utils/player-session.ts';

/** How many players starred each song, and which ones the signed-in player starred. */
export default defineEventHandler((event) => {
    setHeader(event, 'Cache-Control', 'no-store');
    const { songStars } = schema;
    const rows = db.select({ songId: songStars.songId, stars: count() }).from(songStars).groupBy(songStars.songId).all();
    const id = getPlayerId(event);
    return {
        counts: Object.fromEntries(rows.map((r) => [r.songId, r.stars])) as Record<string, number>,
        mine: id ? db.select({ songId: songStars.songId }).from(songStars).where(eq(songStars.userId, id)).all().map((r) => r.songId) : [],
    };
});
