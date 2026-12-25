import { defineEventHandler, readBody, createError } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';

export default defineEventHandler(async (event) => {
    const body = await readBody<{ userId: number }>(event);
    if (!body || !Number.isInteger(body.userId)) {
        throw createError({ statusCode: 400, statusMessage: 'Invalid parameters: userId required' });
    }

    await gameApi('DELETE', `/users/${body.userId}/scores`);

    return {
        success: true,
        userId: body.userId,
        message: `All scores wiped for UID ${body.userId}`,
    };
});
