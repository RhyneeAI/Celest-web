import fs from 'fs';
import path from 'path';
import { createError, defineEventHandler, getQuery, getRouterParam } from 'h3';
import { sendImage } from '../../utils/image.ts';
import { getPartnerIconsDir } from '../../utils/server-paths.ts';

/** The icon of a partner: `12`, or `12u` after uncapping. */
export default defineEventHandler((event) => {
    const name = getRouterParam(event, 'name') ?? '';
    const dir = getPartnerIconsDir();
    const file = dir && /^\d{1,4}u?$/.test(name) ? path.join(dir, `${name}_icon.png`) : null;
    if (!file || !fs.existsSync(file)) throw createError({ statusCode: 404, statusMessage: 'No such partner icon.' });
    return sendImage(event, file, getQuery(event).size);
});
