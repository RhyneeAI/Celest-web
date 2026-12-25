import { defineEventHandler } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';

export default defineEventHandler(async () => {
    await gameApi('POST', '/system/operations/sync_chart_constants', {}, 120_000);

    const message = 'Chart constants copied from the songlist into the chart table.';
    return { success: true, output: message, message };
});
