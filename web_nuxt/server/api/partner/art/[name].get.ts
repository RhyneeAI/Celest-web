import fs from 'fs';
import path from 'path';
import { createError, defineEventHandler, getRouterParam } from 'h3';
import { sendImage } from '../../../utils/image.ts';
import { getPartnerIconsDir } from '../../../utils/server-paths.ts';

/** The whole figure of a partner: `12`, or `12u` after uncapping. The originals are over 1 MB, so only the WebP copy is sent. */
export default defineEventHandler((event) => {
    const name = getRouterParam(event, 'name') ?? '';
    const dir = getPartnerIconsDir();
    const file = dir && /^\d{1,4}u?$/.test(name) ? path.join(dir, '1080', `${name}.png`) : null;
    if (!file || !fs.existsSync(file)) throw createError({ statusCode: 404, statusMessage: 'No artwork for this partner.' });
    return sendImage(event, file, 'figure');
});
