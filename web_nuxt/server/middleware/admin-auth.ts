import { defineEventHandler, getCookie, createError } from 'h3';
import { verifyAdminSessionToken } from '../utils/totp.ts';

export default defineEventHandler((event) => {
    // Must be the same string the router matches on. `event.path` is decoded;
    // the raw request URL is not, so "/api/%61dmin/..." used to skip this check
    // and still reach the admin handler.
    const path = event.path.split('?')[0]!.replace(/\/{2,}/g, '/');

    // Only protect /api/admin/* routes
    if (!path.startsWith('/api/admin/')) {
        return;
    }

    // Allow /api/admin/auth/* without session
    if (path.startsWith('/api/admin/auth/')) {
        return;
    }

    const token = getCookie(event, 'celestl_admin_session');
    if (!verifyAdminSessionToken(token)) {
        throw createError({
            statusCode: 401,
            statusMessage: 'Unauthorized. Valid admin session required.',
        });
    }
});
