import { defineEventHandler, readBody, createError } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';

export default defineEventHandler(async (event) => {
    const body = await readBody<{ user_id?: number; bot_user_ids?: number[]; count?: number }>(event);
    if (!body || !Number.isInteger(body.user_id)) {
        throw createError({ statusCode: 400, statusMessage: '`user_id` integer required.' });
    }
    const data = await gameApi('POST', '/multiplay/queue/assign-bots', body);
    return { success: true, data };
});
