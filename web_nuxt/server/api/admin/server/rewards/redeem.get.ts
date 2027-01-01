import { defineEventHandler } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';

export interface RedeemRewardItem {
    itemId: string;
    type: string;
    amount: number;
}

export interface AdminRedeemItem {
    code: string;
    type: number; // 0 = Single-use globally, 1 = 1x per player
    typeLabel: string;
    items: RedeemRewardItem[];
    claimedCount: number;
    claimedUsers: Array<{
        userId: number;
        name: string;
    }>;
}

export default defineEventHandler(async () => {
    const data = await gameApi<{ redeems: any[] }>('GET', '/web/redeems');

    const codes: AdminRedeemItem[] = data.redeems.map((r) => ({
        code: r.code,
        type: r.type ?? 0,
        typeLabel: r.type === 1 ? '1x per Player' : 'Single Use (Global)',
        items: (r.items as any[]).map((it) => ({
            itemId: it.item_id,
            type: it.type || 'single',
            amount: it.amount ?? 1,
        })),
        claimedCount: r.claims.length,
        claimedUsers: (r.claims as any[]).map((c) => ({
            userId: c.user_id,
            name: c.name || `User ${c.user_id}`,
        })),
    }));

    return {
        success: true,
        total: codes.length,
        codes,
    };
});
