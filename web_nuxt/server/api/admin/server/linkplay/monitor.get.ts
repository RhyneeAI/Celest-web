import { defineEventHandler, getQuery } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';

export default defineEventHandler(async (event) => {
    const q = getQuery(event);
    const params = new URLSearchParams();
    if (q.window !== undefined) params.set('window', String(q.window));
    const qs = params.toString();
    const data = await gameApi('GET', `/multiplay/monitor${qs ? `?${qs}` : ''}`);
    return { success: true, data };
});
