import fs from 'fs';
import path from 'path';
import { defineEventHandler, getQuery, getRouterParam, createError, setHeader, sendStream } from 'h3';
import { isResizable, sendImage } from '../../utils/image.ts';

const MIME_MAP: Record<string, string> = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.json': 'application/json',
    '.ogg': 'audio/ogg',
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
};

function getStorageRoot(): string {
    const candidates = [
        process.env.CELESTL_STORAGE_DIR,
        path.resolve(process.cwd(), 'storage'),
        path.resolve(process.cwd(), 'web/storage/app/public'),
        path.resolve(process.cwd(), '../web/storage/app/public'),
    ].filter(Boolean) as string[];
    for (const c of candidates) {
        if (fs.existsSync(c)) return path.resolve(c);
    }
    return path.resolve(process.cwd(), 'storage');
}

export default defineEventHandler((event) => {
    const rawParam = getRouterParam(event, 'path') || '';
    const decoded = decodeURIComponent(rawParam).replace(/^\/+/, '');
    if (!decoded || decoded.includes('\0')) {
        throw createError({ statusCode: 400, statusMessage: 'Invalid path' });
    }

    const root = getStorageRoot();
    const target = path.resolve(root, decoded);
    if (!target.startsWith(root + path.sep)) {
        throw createError({ statusCode: 403, statusMessage: 'Forbidden' });
    }
    if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
        throw createError({ statusCode: 404, statusMessage: 'Not found' });
    }

    if (isResizable(target)) return sendImage(event, target, getQuery(event).size);

    const ext = path.extname(target).toLowerCase();
    setHeader(event, 'Content-Type', MIME_MAP[ext] || 'application/octet-stream');
    setHeader(event, 'Cache-Control', 'public, max-age=86400');
    return sendStream(event, fs.createReadStream(target));
});
