import { defineEventHandler } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';

export default defineEventHandler(async () => {
    const data = await gameApi('POST', '/bots/tick', {}, 60_000);
    return { success: true, data };
});
