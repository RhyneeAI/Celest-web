import { defineEventHandler, readBody, createError } from 'h3';
import crypto from 'crypto';
import { gameApi } from '../../../../utils/game-api.ts';

interface ToggleBanBody {
    userId: number;
    ban: boolean;
    unbanPassword?: string;
}

export default defineEventHandler(async (event) => {
    const body = await readBody<ToggleBanBody>(event);
    if (!body || !Number.isInteger(body.userId) || typeof body.ban !== 'boolean') {
        throw createError({ statusCode: 400, statusMessage: 'Invalid parameters: userId and ban flag required' });
    }

    if (body.ban) {
        await gameApi('POST', `/users/${body.userId}/ban`);
        return {
            success: true,
            userId: body.userId,
            isBanned: true,
            message: `UID ${body.userId} has been banned.`,
        };
    }

    // Banning erases the password, so unbanning has to set a new one. It is random:
    // a fixed default would be known to anyone who has read this repository.
    const password = body.unbanPassword || crypto.randomBytes(9).toString('base64url');
    await gameApi('POST', `/users/${body.userId}/password-reset`, { password });

    return {
        success: true,
        userId: body.userId,
        isBanned: false,
        message: `UID ${body.userId} unbanned. Temporary password: ${password}`,
    };
});
