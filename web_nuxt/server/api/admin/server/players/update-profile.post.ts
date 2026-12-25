import { defineEventHandler, readBody, createError } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';

interface UpdateProfileBody {
    userId: number;
    name?: string;
    ratingPtt?: number | null;
}

export default defineEventHandler(async (event) => {
    const body = await readBody<UpdateProfileBody>(event);
    if (!body || !Number.isInteger(body.userId)) {
        throw createError({ statusCode: 400, statusMessage: 'Invalid parameter: valid integer userId is required.' });
    }

    const name = typeof body.name === 'string' ? body.name.trim() : undefined;
    const ratingPtt = body.ratingPtt ?? undefined;
    if (name === undefined && ratingPtt === undefined) {
        throw createError({ statusCode: 400, statusMessage: 'Provide at least name or ratingPtt to update.' });
    }

    const player = await gameApi<{ name: string; rating_ptt: number }>('GET', `/users/${body.userId}/brief`);

    // The game server rejects a name that is already taken, including the player's own.
    if (name !== undefined && name !== player.name) {
        await gameApi('PUT', `/users/${body.userId}`, { name });
    }
    // The server only allows this on generated test accounts.
    if (ratingPtt !== undefined && ratingPtt !== player.rating_ptt) {
        await gameApi('PUT', `/users/${body.userId}/mock-rating`, { rating_ptt: ratingPtt });
    }

    return {
        success: true,
        userId: body.userId,
        name: name ?? player.name,
        ratingPtt: ratingPtt ?? player.rating_ptt,
        message: `Profile updated for ${name ?? player.name} (UID ${body.userId})`,
    };
});
