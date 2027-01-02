import { createError, defineEventHandler, readBody } from 'h3';
import { changeAccount, requirePlayerId } from '../../utils/account.ts';

export default defineEventHandler(async (event) => {
    const id = requirePlayerId(event);
    const { name } = (await readBody(event)) ?? {};
    if (typeof name !== 'string') throw createError({ statusCode: 422, statusMessage: 'Enter a name.' });
    await changeAccount(id, 'name', { name: name.trim() });
    return { success: true };
});
