import { defineEventHandler, readBody } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';

export default defineEventHandler(async (event) => {
    const body = (await readBody<{ pool_size?: number }>(event)) || {};
    const payload = typeof body.pool_size === 'number' ? { pool_size: body.pool_size } : {};
    const data = await gameApi('POST', '/bots/seed', payload, 120_000);
    return { success: true, data };
});
