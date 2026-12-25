import { defineEventHandler, readBody, createError } from 'h3';
import { gameApi } from '../../../../../utils/game-api.ts';

export default defineEventHandler(async (event) => {
    const body = await readBody<{ presentId: string }>(event);
    if (!body || !body.presentId) {
        throw createError({ statusCode: 400, statusMessage: 'presentId is required' });
    }

    await gameApi('DELETE', `/presents/${encodeURIComponent(body.presentId)}`);

    return {
        success: true,
        presentId: body.presentId,
        message: `Present "${body.presentId}" deleted successfully.`,
    };
});
