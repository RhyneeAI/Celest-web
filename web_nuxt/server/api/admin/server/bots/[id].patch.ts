import { defineEventHandler, readBody, getRouterParam, createError } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';

export default defineEventHandler(async (event) => {
    const rawId = getRouterParam(event, 'id');
    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) {
        throw createError({ statusCode: 400, statusMessage: 'Invalid bot user ID.' });
    }
    const body = await readBody(event);
    const data = await gameApi('PATCH', `/bots/${id}`, body ?? {});
    return { success: true, data };
});
