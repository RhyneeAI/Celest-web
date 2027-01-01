import { defineEventHandler, getQuery, createError } from 'h3';
import { getSonglist } from '../../../../utils/songlist.ts';

export default defineEventHandler(async (event) => {
    const query = getQuery(event);
    const songId = query.song_id ? String(query.song_id).trim() : (query.id ? String(query.id).trim() : '');

    if (!songId) {
        throw createError({
            statusCode: 422,
            statusMessage: 'song_id parameter is required',
        });
    }

    const { songs } = await getSonglist();
    const found = songs.find((s: any) => s.id === songId);
    if (!found) {
        throw createError({
            statusCode: 404,
            statusMessage: `Song "${songId}" not found in songlist`,
        });
    }

    return {
        success: true,
        id: songId,
        entry: found,
        formatted: JSON.stringify(found, null, 2),
    };
});
