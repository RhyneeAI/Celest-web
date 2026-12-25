import { defineEventHandler, readBody, createError } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';

interface ConstantUpdateBody {
    song_id: string;
    ratingClass: number;
    rating: number;
    ratingPlus?: boolean;
    constant?: number;
}

export default defineEventHandler(async (event) => {
    const body = await readBody<ConstantUpdateBody>(event);
    if (!body || !body.song_id || !Number.isInteger(body.ratingClass) || !Number.isFinite(body.rating)) {
        throw createError({ statusCode: 422, statusMessage: 'song_id, ratingClass, and rating are required' });
    }

    // Updates the songlist, the chart table and every player's rating.
    const updated = await gameApi<{ rating: number; rating_plus: boolean; constant?: number; date: number }>(
        'PATCH',
        `/songs/${encodeURIComponent(body.song_id)}/difficulties/${body.ratingClass}`,
        {
            rating: Math.max(0, Math.floor(body.rating)),
            ...(body.ratingPlus === undefined ? {} : { rating_plus: Boolean(body.ratingPlus) }),
            ...(Number.isFinite(body.constant) ? { constant: body.constant } : {}),
        },
        120_000,
    );

    return {
        success: true,
        song_id: body.song_id,
        ratingClass: body.ratingClass,
        rating: updated.rating,
        ratingPlus: updated.rating_plus,
        constant: updated.constant,
        updated_at: updated.date,
    };
});
