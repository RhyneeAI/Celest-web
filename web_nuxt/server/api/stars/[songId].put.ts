import { and, eq } from 'drizzle-orm';
import { createError, defineEventHandler, getRouterParam, readBody } from 'h3';
import { db, schema } from '../../database/index.ts';
import { requirePlayerId } from '../../utils/account.ts';
import { getSonglist } from '../../utils/songlist.ts';

/** Gives a song the signed-in player's star, or takes it back. */
export default defineEventHandler(async (event) => {
    const userId = requirePlayerId(event);
    const songId = getRouterParam(event, 'songId') ?? '';
    const { starred } = (await readBody(event)) ?? {};
    if (typeof starred !== 'boolean') throw createError({ statusCode: 422, statusMessage: 'Say whether the song gets a star.' });

    const { songStars } = schema;
    if (starred) {
        const { songs } = await getSonglist({ allowStale: true });
        if (!songs.some((s: any) => s.id === songId)) throw createError({ statusCode: 404, statusMessage: 'This song does not exist.' });
        db.insert(songStars).values({ songId, userId }).onConflictDoNothing().run();
    } else {
        db.delete(songStars).where(and(eq(songStars.songId, songId), eq(songStars.userId, userId))).run();
    }
    return { starred, stars: await db.$count(songStars, eq(songStars.songId, songId)) };
});
