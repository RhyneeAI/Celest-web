import { defineEventHandler, readBody, createError } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';

export default defineEventHandler(async (event) => {
    const body = await readBody<{ updates?: Record<string, unknown> }>(event);
    if (!body || typeof body !== 'object') {
        throw createError({ statusCode: 400, statusMessage: 'Invalid JSON payload.' });
    }
    const data = await gameApi('PATCH', '/bots/config', body);
    return { success: true, data };
});
