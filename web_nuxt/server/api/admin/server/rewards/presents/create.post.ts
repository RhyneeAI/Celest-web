import { defineEventHandler, readBody, createError } from 'h3';
import { gameApi } from '../../../../../utils/game-api.ts';

interface CreatePresentBody {
    presentId?: string;
    description: string;
    expireDays: number;
    target: 'all' | 'single';
    userId?: number;
    items: Array<{
        itemId: string;
        type: string;
        amount: number;
    }>;
}

export default defineEventHandler(async (event) => {
    const body = await readBody<CreatePresentBody>(event);
    if (!body || !body.description || !Array.isArray(body.items) || body.items.length === 0) {
        throw createError({ statusCode: 400, statusMessage: 'Description and at least one reward item are required' });
    }
    if (body.target === 'single' && !Number.isInteger(body.userId)) {
        throw createError({ statusCode: 400, statusMessage: 'Choose the player who receives this present' });
    }

    const presentId = body.presentId?.trim() || `present_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const expireDays = Math.max(1, body.expireDays || 30);

    await gameApi('POST', '/presents', {
        present_id: presentId,
        description: body.description.trim(),
        expire_ts: Date.now() + expireDays * 86_400_000,
        items: body.items.map((it) => ({ item_id: it.itemId, type: it.type, amount: Math.max(1, it.amount) })),
    });

    // A present nobody received is just clutter, so undo it if delivery fails.
    let delivered: number;
    try {
        ({ delivered } = await gameApi<{ delivered: number }>(
            'POST',
            `/presents/${encodeURIComponent(presentId)}/deliver`,
            body.target === 'single' ? { user_id: body.userId } : {},
        ));
    } catch (error) {
        await gameApi('DELETE', `/presents/${encodeURIComponent(presentId)}`).catch(() => {});
        throw error;
    }

    return {
        success: true,
        presentId,
        deliveredCount: delivered,
        message: `Present "${presentId}" delivered to ${delivered} player(s).`,
    };
});
