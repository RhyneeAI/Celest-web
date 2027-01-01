import { defineEventHandler, readBody, createError } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';

export default defineEventHandler(async (event) => {
    const body = await readBody<{ is_active?: boolean }>(event);
    if (!body || typeof body.is_active !== 'boolean') {
        throw createError({ statusCode: 400, statusMessage: '`is_active` boolean required.' });
    }
    const data = await gameApi('POST', '/bots/bulk-active', { is_active: body.is_active });
    return { success: true, data };
});
