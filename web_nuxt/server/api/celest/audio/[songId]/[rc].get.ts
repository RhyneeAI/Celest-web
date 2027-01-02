import fs from 'node:fs';
import path from 'node:path';
import { createError, defineEventHandler, getHeader, getRouterParam, sendStream, setHeader, setResponseStatus } from 'h3';
import { isOfficialSong } from '../../../../utils/official-songs.ts';
import { getSongPackageLocation } from '../../../../utils/server-paths.ts';

/** The music of one custom chart, for the preview. Some difficulties have a mix of their own. */
export default defineEventHandler(async (event) => {
    const songId = getRouterParam(event, 'songId') || '';
    const rc = getRouterParam(event, 'rc') || '';
    const missing = () => createError({ statusCode: 404, statusMessage: 'No music for this chart.' });
    if (!/^[\w-]+$/.test(songId) || !/^[0-5]$/.test(rc) || await isOfficialSong(songId)) throw missing();

    const dir = getSongPackageLocation(songId, 'unofficial')?.dir;
    const file = dir && [`${rc}.ogg`, 'base.ogg'].map((name) => path.join(dir, name)).find((name) => fs.existsSync(name));
    if (!file) throw missing();

    const { size, mtimeMs } = await fs.promises.stat(file);
    const etag = `"${size.toString(36)}-${Math.round(mtimeMs).toString(36)}"`;
    setHeader(event, 'Content-Type', 'audio/ogg');
    setHeader(event, 'Accept-Ranges', 'bytes');
    setHeader(event, 'ETag', etag);
    setHeader(event, 'Cache-Control', 'public, max-age=86400');
    if (getHeader(event, 'if-none-match') === etag) {
        setResponseStatus(event, 304);
        return null;
    }

    // Browsers ask for a part of the file when somebody jumps to another place in the song.
    const range = getHeader(event, 'range')?.match(/^bytes=(\d*)-(\d*)$/);
    let start = 0;
    let end = size - 1;
    if (range && (range[1] || range[2])) {
        if (range[1]) {
            start = Number(range[1]);
            if (range[2]) end = Math.min(end, Number(range[2]));
        } else {
            start = Math.max(0, size - Number(range[2]));
        }
        if (start > end) {
            setHeader(event, 'Content-Range', `bytes */${size}`);
            throw createError({ statusCode: 416, statusMessage: 'Range not satisfiable' });
        }
        setResponseStatus(event, 206);
        setHeader(event, 'Content-Range', `bytes ${start}-${end}/${size}`);
    }
    setHeader(event, 'Content-Length', end - start + 1);
    return sendStream(event, fs.createReadStream(file, { start, end }));
});
