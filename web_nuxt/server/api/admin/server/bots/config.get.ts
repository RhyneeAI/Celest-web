import { defineEventHandler } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';

export default defineEventHandler(async () => {
    const data = await gameApi('GET', '/bots/config');
    return { success: true, data };
});
