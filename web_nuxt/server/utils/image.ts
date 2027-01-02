import { handleCacheHeaders, sendStream, setHeader, type H3Event } from 'h3';
import { createHash, randomUUID } from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';

/** Widths in pixels, about twice the size they are shown at, for high density screens. */
const WIDTHS: Record<string, number> = {
    sm: 160, // list rows and avatars
    md: 480, // cards
    lg: 1280, // backgrounds
    blur: 480, // blurred backgrounds
};

const MIME: Record<string, string> = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
};

/** `data/` is a volume in production, so the copies survive a deploy. */
function cacheDir(): string {
    const data = path.resolve(process.cwd(), 'data');
    const dir = path.join(fs.existsSync(data) ? data : os.tmpdir(), 'celestl-thumbs');
    fs.mkdirSync(dir, { recursive: true });
    return dir;
}

const running = new Map<string, Promise<string>>();
// The server has one CPU and the container 256 MB, so images are resized one by one.
let queue: Promise<unknown> = Promise.resolve();

async function resize(file: string, width: number, blur: boolean, target: string): Promise<string> {
    const { default: sharp } = await import('sharp');
    sharp.cache(false);
    sharp.concurrency(1);
    const tmp = `${target}.${randomUUID()}.tmp`;
    const image = sharp(file).resize({ width, withoutEnlargement: true });
    if (blur) image.blur(8);
    await image.webp({ quality: 80 }).toFile(tmp);
    await fs.promises.rename(tmp, target);
    return target;
}

/** Path of the small copy of `file`, made on first use. A changed file gets a new copy. */
function smallCopy(file: string, width: number, blur: boolean, version: string): Promise<string> {
    const name = createHash('sha1').update(`${file}|${version}|${width}${blur ? '|blur' : ''}`).digest('hex');
    const target = path.join(cacheDir(), `${name}.webp`);
    if (fs.existsSync(target)) return Promise.resolve(target);

    let job = running.get(target);
    if (!job) {
        const next = queue.then(() => resize(file, width, blur, target));
        queue = next.catch(() => {});
        job = next.finally(() => running.delete(target));
        running.set(target, job);
    }
    return job;
}

/** Sends an image from disk, answering 304 when the browser already has this version. */
export async function sendImage(event: H3Event, file: string, size?: unknown) {
    const { mtime, mtimeMs, size: bytes } = fs.statSync(file);
    const version = `${bytes}-${mtimeMs}`;
    const width = typeof size === 'string' ? WIDTHS[size] : undefined;
    const blur = size === 'blur';

    let source = file;
    if (width) {
        try {
            source = await smallCopy(file, width, blur, version);
        } catch (err) {
            console.error(`[Image] Could not resize ${file}:`, err);
            // A large image is better than none, but one that has to be blurred must not go out sharp.
            if (blur) throw err;
        }
    }

    setHeader(event, 'Content-Type', MIME[path.extname(source).toLowerCase()] || 'application/octet-stream');
    const fresh = handleCacheHeaders(event, {
        maxAge: 86400,
        // After a day, show the old copy at once and check for a new one in the background.
        cacheControls: ['stale-while-revalidate=604800'],
        modifiedTime: mtime,
        etag: `"${version}${source === file ? '' : `-${blur ? 'blur' : width}`}"`,
    });
    if (fresh) return;

    setHeader(event, 'Content-Length', fs.statSync(source).size);
    return sendStream(event, fs.createReadStream(source));
}
