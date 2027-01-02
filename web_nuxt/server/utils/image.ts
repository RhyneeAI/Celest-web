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
    figure: 1280, // whole partners, without the empty space around them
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

async function resize(file: string, size: string, target: string): Promise<string> {
    const { default: sharp } = await import('sharp');
    sharp.cache(false);
    sharp.concurrency(1);
    const tmp = `${target}.${randomUUID()}.tmp`;
    const image = sharp(file);
    // The margins differ from side to side, so without them a figure can be put in the middle.
    if (size === 'figure') image.trim({ background: '#00000000', threshold: 24 });
    image.resize({ width: WIDTHS[size], withoutEnlargement: true });
    if (size === 'blur') image.blur(8);
    await image.webp({ quality: 80 }).toFile(tmp);
    await fs.promises.rename(tmp, target);
    return target;
}

/** Path of the small copy of `file`, made on first use. A changed file gets a new copy. */
function smallCopy(file: string, size: string, version: string): Promise<string> {
    const name = createHash('sha1').update(`${file}|${version}|${size === 'blur' ? `${WIDTHS.blur}|blur` : size === 'figure' ? size : WIDTHS[size]}`).digest('hex');
    const target = path.join(cacheDir(), `${name}.webp`);
    if (fs.existsSync(target)) return Promise.resolve(target);

    let job = running.get(target);
    if (!job) {
        const next = queue.then(() => resize(file, size, target));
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
    const small = typeof size === 'string' && Object.hasOwn(WIDTHS, size) ? size : undefined;

    let source = file;
    if (small) {
        try {
            source = await smallCopy(file, small, version);
        } catch (err) {
            console.error(`[Image] Could not resize ${file}:`, err);
            // A large image is better than none, but one that has to be blurred must not go out sharp.
            if (small === 'blur') throw err;
        }
    }

    setHeader(event, 'Content-Type', MIME[path.extname(source).toLowerCase()] || 'application/octet-stream');
    const fresh = handleCacheHeaders(event, {
        maxAge: 86400,
        // After a day, show the old copy at once and check for a new one in the background.
        cacheControls: ['stale-while-revalidate=604800'],
        modifiedTime: mtime,
        etag: `"${version}${source === file ? '' : `-${small}`}"`,
    });
    if (fresh) return;

    setHeader(event, 'Content-Length', fs.statSync(source).size);
    return sendStream(event, fs.createReadStream(source));
}
