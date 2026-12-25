import { defineEventHandler, readBody, createError } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';

interface ResetPasswordBody {
    userId: number;
    newPassword: string;
}

export default defineEventHandler(async (event) => {
    const body = await readBody<ResetPasswordBody>(event);
    if (!body || !Number.isInteger(body.userId) || typeof body.newPassword !== 'string') {
        throw createError({ statusCode: 400, statusMessage: 'Invalid parameters: userId and newPassword required' });
    }

    // Also lifts a ban and signs the player out of every device.
    await gameApi('POST', `/users/${body.userId}/password-reset`, { password: body.newPassword });

    return {
        success: true,
        userId: body.userId,
        message: `Password reset for UID ${body.userId}`,
    };
});
