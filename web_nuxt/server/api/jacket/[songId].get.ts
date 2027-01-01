import { defineEventHandler, getRouterParam, createError, setHeader, getQuery, sendRedirect } from 'h3';
import fs from 'fs';
import path from 'path';
import { sendImage } from '../../utils/image.ts';
import { isOfficialSong } from '../../utils/official-songs.ts';

/** Number of files in `public/arts`: the OpenArcaeaArts jacket in different colours. */
const GENERIC_JACKETS = 12;

function genericJacket(songId: string): string {
    let hash = 0;
    for (const char of songId) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
    return `/arts/jacket-${hash % GENERIC_JACKETS}.webp`;
}

function firstExisting(dirs: string[], files: string[]): string | null {
    for (const dir of dirs) {
        for (const f of files) {
            const full = path.join(dir, f);
            if (fs.existsSync(full)) return full;
        }
    }
    return null;
}

export default defineEventHandler(async (event) => {
    const rawSongId = getRouterParam(event, 'songId') || '';
    let songId = rawSongId.replace(/\.(jpg|png|webp)$/i, '').trim();

    if (!songId) {
        throw createError({ statusCode: 400, statusMessage: 'Song ID is required' });
    }

    const query = getQuery(event);
    let diffParam = query.diff ?? query.rc ?? query.ratingClass;

    // Check if songId has a difficulty suffix, e.g. aegleseeker_3 or antithese_byd
    const suffixMatch = songId.match(/^(.+?)_(byd|etr|ftr|prs|pst|ins|[0-5])$/i);
    const matchedBase = suffixMatch?.[1];
    const matchedDiff = suffixMatch?.[2];
    if (matchedBase) {
        songId = matchedBase;
        if ((diffParam === undefined || diffParam === null || diffParam === '') && matchedDiff) {
            diffParam = matchedDiff;
        }
    }

    const sendGeneric = () => {
        setHeader(event, 'Cache-Control', 'public, max-age=86400');
        return sendRedirect(event, genericJacket(songId));
    };
    if (await isOfficialSong(songId)) return sendGeneric();

    // Normalize difficulty into numeric ratingClass (0..5)
    let rc: number | null = null;
    if (diffParam !== undefined && diffParam !== null && diffParam !== '') {
        const s = String(diffParam).toLowerCase().trim();
        if (s === '0' || s === 'pst' || s === 'past') {
            rc = 0;
        } else if (s === '1' || s === 'prs' || s === 'present') {
            rc = 1;
        } else if (s === '2' || s === 'ftr' || s === 'future') {
            rc = 2;
        } else if (s === '3' || s === 'byd' || s === 'beyond') {
            rc = 3;
        } else if (s === '4' || s === 'etr' || s === 'eternal') {
            rc = 4;
        } else if (s === '5' || s === 'ins' || s === 'special') {
            rc = 5;
        }
    }

    const songDirs = [
        path.resolve(process.cwd(), '../ArcaeaServerFork/database/songs', songId),
        path.resolve(process.cwd(), 'ArcaeaServerFork/database/songs', songId),
        path.resolve(process.cwd(), '../ArcaeaServerFork/database/songs', `dl_${songId}`),
        path.resolve(process.cwd(), 'ArcaeaServerFork/database/songs', `dl_${songId}`),
    ];

    const found =
        // 1. Difficulty-specific override jackets first
        (rc !== null && firstExisting(songDirs, [`1080_${rc}.jpg`, `${rc}.jpg`, `1080_${rc}.png`, `${rc}.png`, `${rc}_256.jpg`, `1080_${rc}_256.jpg`])) ||
        // 2. Base jacket
        firstExisting(songDirs, ['1080_base.jpg', 'base.jpg', 'base.png', 'base_256.jpg', '1080_base_256.jpg']);

    return found ? sendImage(event, found, query.size) : sendGeneric();
});
