import { defineEventHandler, readBody, setCookie, createError, getRequestProtocol } from 'h3';
import { isTotpConfigured, verifyTotpCode, createAdminSessionToken } from '../../../utils/totp.ts';
import { adminLogins, clientIp } from '../../../utils/login-throttle.ts';

export default defineEventHandler(async (event) => {
    if (!isTotpConfigured()) {
        throw createError({
            statusCode: 400,
            statusMessage: 'Admin TOTP is not configured on this installation.',
        });
    }

    const ip = clientIp(event);
    if (adminLogins.isBlocked(ip)) {
        throw createError({
            statusCode: 429,
            statusMessage: 'Too many failed codes. Try again later.',
        });
    }

    const body = await readBody<{ code?: string }>(event);
    const code = (body?.code || '').trim();

    if (!code) {
        throw createError({
            statusCode: 422,
            statusMessage: 'Authentication code is required.',
        });
    }

    const isValid = verifyTotpCode(code);
    if (!isValid) {
        adminLogins.recordFailure(ip);
        throw createError({
            statusCode: 401,
            statusMessage: 'That code is not valid right now.',
        });
    }

    adminLogins.clear(ip);
    const sessionToken = createAdminSessionToken();
    setCookie(event, 'celestl_admin_session', sessionToken, {
        httpOnly: true,
        sameSite: 'lax',
        secure: getRequestProtocol(event) === 'https',
        path: '/',
        maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return {
        success: true,
        message: 'Authenticated successfully.',
    };
});
