import { defineEventHandler, readBody, createError } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';

export default defineEventHandler(async (event) => {
    const body = await readBody<{ user_id_a?: number; user_id_b?: number }>(event);
    if (!body || !Number.isInteger(body.user_id_a) || !Number.isInteger(body.user_id_b)) {
        throw createError({ statusCode: 400, statusMessage: 'Two integer user IDs required.' });
    }
    const data = await gameApi('POST', '/multiplay/queue/pair', body);
    return { success: true, data };
});
