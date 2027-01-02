import { createError, defineEventHandler, readBody } from 'h3';
import { changeAccount, requirePlayerId } from '../../utils/account.ts';

export default defineEventHandler(async (event) => {
    const id = requirePlayerId(event);
    const { partnerId, uncapped } = (await readBody(event)) ?? {};
    if (!Number.isInteger(partnerId) || typeof uncapped !== 'boolean') {
        throw createError({ statusCode: 422, statusMessage: 'Choose a partner.' });
    }
    await changeAccount(id, 'partner', { character_id: partnerId, is_uncapped: uncapped });
    return { success: true };
});
