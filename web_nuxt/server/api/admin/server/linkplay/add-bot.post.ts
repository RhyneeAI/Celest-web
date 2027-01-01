import { defineEventHandler, readBody, createError } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';

export default defineEventHandler(async (event) => {
    const body = await readBody<{ room_code?: string; bot_user_id?: number }>(event);
    const code = (body?.room_code || '').trim().toUpperCase();
    if (!code) {
        throw createError({ statusCode: 400, statusMessage: '`room_code` required.' });
    }
    const payload = Number.isInteger(body?.bot_user_id) ? { bot_user_id: body!.bot_user_id } : {};
    const data = await gameApi('POST', `/multiplay/rooms/${encodeURIComponent(code)}/add-bot`, payload);
    return { success: true, data };
});
