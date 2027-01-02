import { createError, defineEventHandler, readBody } from 'h3';
import { changeAccount, requirePlayerId } from '../../utils/account.ts';

/** The game server checks the old password. Neither is stored or logged here. */
export default defineEventHandler(async (event) => {
    const id = requirePlayerId(event);
    const { oldPassword, newPassword } = (await readBody(event)) ?? {};
    if (typeof oldPassword !== 'string' || typeof newPassword !== 'string' || !oldPassword || !newPassword) {
        throw createError({ statusCode: 422, statusMessage: 'Enter your current and new password.' });
    }
    await changeAccount(id, 'password', { old_password: oldPassword, new_password: newPassword });
    return { success: true };
});
