import { defineEventHandler, readBody } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';

export default defineEventHandler(async (event) => {
    const body = (await readBody<{ keys?: string[] }>(event)) || {};
    const data = await gameApi('POST', '/bots/config/reset', body);
    return { success: true, data };
});
