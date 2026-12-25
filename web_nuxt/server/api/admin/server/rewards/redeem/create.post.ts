import { defineEventHandler, readBody, createError } from 'h3';
import crypto from 'crypto';
import { gameApi } from '../../../../../utils/game-api.ts';

interface CreateRedeemBody {
    code?: string;
    type: number; // 0: single use, 1: 1x per user
    items: Array<{
        itemId: string;
        type: string;
        amount: number;
    }>;
}

const CODE_CHARS = 'abcdefghjklmnpqrstuvwxyz23456789';

export default defineEventHandler(async (event) => {
    const body = await readBody<CreateRedeemBody>(event);
    if (!body || !Array.isArray(body.items) || body.items.length === 0) {
        throw createError({ statusCode: 400, statusMessage: 'At least one reward item is required' });
    }

    const rawCode = body.code?.trim().toLowerCase() || '';
    if (rawCode && rawCode.length < 10) {
        throw createError({
            statusCode: 400,
            statusMessage: 'Redeem code must be at least 10 characters (in-game client requirement)',
        });
    }
    // Codes are worth something, so they come from a secure random source.
    const code = rawCode || Array.from({ length: 10 }, () => CODE_CHARS[crypto.randomInt(CODE_CHARS.length)]).join('');
    const type = body.type === 1 ? 1 : 0;

    await gameApi('POST', '/redeems', {
        code,
        type,
        items: body.items.map((it) => ({ item_id: it.itemId, type: it.type, amount: Math.max(1, it.amount) })),
    });

    return {
        success: true,
        code,
        type,
        message: `Redeem code "${code}" successfully created!`,
    };
});
