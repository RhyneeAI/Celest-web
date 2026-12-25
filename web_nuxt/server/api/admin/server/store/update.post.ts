import { defineEventHandler, readBody, createError } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';

interface StoreUpdateBody {
    purchase_name: string;
    price: number;
    orig_price?: number;
    discount_from?: number;
    discount_to?: number;
    discount_reason?: string;
}

export default defineEventHandler(async (event) => {
    const body = await readBody<StoreUpdateBody>(event);
    if (!body || !body.purchase_name || !Number.isFinite(body.price)) {
        throw createError({ statusCode: 422, statusMessage: 'purchase_name and price are required' });
    }

    const price = Math.max(0, Math.floor(body.price));
    const update = {
        price,
        orig_price: body.orig_price !== undefined ? Math.max(0, Math.floor(body.orig_price)) : price,
        discount_from: body.discount_from ?? -1,
        discount_to: body.discount_to ?? -1,
        discount_reason: body.discount_reason || '',
    };

    await gameApi('PUT', `/purchases/${encodeURIComponent(body.purchase_name)}`, update);

    return { success: true, purchase_name: body.purchase_name, ...update };
});
