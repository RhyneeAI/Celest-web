import { defineEventHandler, readBody, createError } from 'h3';
import { gameApi } from '../../../../../utils/game-api.ts';

export default defineEventHandler(async (event) => {
    const body = await readBody<{ code: string }>(event);
    if (!body || !body.code) {
        throw createError({ statusCode: 400, statusMessage: 'code is required' });
    }

    await gameApi('DELETE', `/redeems/${encodeURIComponent(body.code)}`);

    return {
        success: true,
        code: body.code,
        message: `Redeem code "${body.code}" deleted successfully.`,
    };
});
