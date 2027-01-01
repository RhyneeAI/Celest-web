import { defineEventHandler, getQuery } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';

export default defineEventHandler(async (event) => {
    const q = getQuery(event);
    const params = new URLSearchParams();
    if (typeof q.q === 'string' && q.q.trim()) params.set('q', q.q.trim());
    if (typeof q.tier === 'string' && q.tier.trim()) params.set('tier', q.tier.trim());
    if (typeof q.active === 'string' && q.active.trim()) params.set('active', q.active.trim());
    if (q.limit !== undefined) params.set('limit', String(q.limit));
    if (q.offset !== undefined) params.set('offset', String(q.offset));

    const qs = params.toString();
    const data = await gameApi('GET', `/bots/list${qs ? `?${qs}` : ''}`);
    return { success: true, data };
});
