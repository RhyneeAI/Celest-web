import { defineEventHandler, getQuery, createError } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';

export default defineEventHandler(async (event) => {
    const query = getQuery(event);
    const songId = query.song_id ? String(query.song_id).trim() : '';
    const rcRaw = query.ratingClass !== undefined ? parseInt(String(query.ratingClass), 10) : NaN;

    if (!songId || isNaN(rcRaw) || rcRaw < 0 || rcRaw > 5) {
        throw createError({
            statusCode: 422,
            statusMessage: 'song_id and a valid ratingClass (0-5) are required',
        });
    }

    const { filename, content, size } = await gameApi<{ filename: string; content: string; size: number }>(
        'GET', `/web/songs/${encodeURIComponent(songId)}/${rcRaw}/aff`);
    return {
        success: true,
        song_id: songId,
        ratingClass: rcRaw,
        filename,
        content,
        size,
    };
});
