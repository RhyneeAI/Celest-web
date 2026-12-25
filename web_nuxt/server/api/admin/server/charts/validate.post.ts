import { defineEventHandler, readBody, createError } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';

interface AffValidateBody {
    song_id: string;
    ratingClass: number;
    content: string;
}

export default defineEventHandler(async (event) => {
    const body = await readBody<AffValidateBody>(event);
    if (!body || !body.song_id || !Number.isInteger(body.ratingClass) || typeof body.content !== 'string') {
        throw createError({ statusCode: 422, statusMessage: 'song_id, ratingClass, and content string are required' });
    }

    const report = await gameApi<Record<string, unknown>>(
        'POST',
        `/songs/${encodeURIComponent(body.song_id)}/difficulties/${body.ratingClass}/aff/validate`,
        { content: body.content },
        60_000,
    );

    return { success: true, song_id: body.song_id, ratingClass: body.ratingClass, ...report };
});
