import { defineEventHandler } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';

export interface PresentRewardItem {
    itemId: string;
    type: string;
    amount: number;
}

export interface AdminPresentItem {
    presentId: string;
    description: string;
    expireTs: number;
    expireDate: string;
    isExpired: boolean;
    deliveredCount: number;
    items: PresentRewardItem[];
}

export default defineEventHandler(async () => {
    const data = await gameApi<{ presents: any[] }>('GET', '/web/presents');

    const now = Date.now();
    const presents: AdminPresentItem[] = data.presents.map((r) => {
        const exp = typeof r.expire_ts === 'number' ? r.expire_ts : 0;
        return {
            presentId: r.present_id,
            description: r.description || 'No description',
            expireTs: exp,
            expireDate: exp > 0 ? new Date(exp).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Never',
            isExpired: exp > 0 && exp < now,
            deliveredCount: r.user_count,
            items: (r.items as any[]).map((it) => ({
                itemId: it.item_id,
                type: it.type || 'single',
                amount: it.amount ?? 1,
            })),
        };
    });

    return {
        success: true,
        total: presents.length,
        activeCount: presents.filter(p => !p.isExpired).length,
        presents,
    };
});
