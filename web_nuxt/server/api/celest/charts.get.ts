import fs from 'fs';
import { getServerSonglistPath } from '../../utils/server-paths';

const CODES = ['PST', 'PRS', 'FTR', 'BYD', 'ETR', 'INS'];

// The full /api/celest/songs payload is about 1 MB. Lists only need these fields, and the
// songlist only changes when a chart is edited, so parse once per modification.
let cache: { mtime: number; songs: unknown[] } | null = null;

export default defineEventHandler((event) => {
    const file = getServerSonglistPath();
    if (!file) return { songs: [] };

    const { mtime, mtimeMs } = fs.statSync(file);
    // Returns true after answering 304, so a reload costs a header exchange instead of the list.
    if (handleCacheHeaders(event, { maxAge: 300, modifiedTime: mtime, etag: `"charts-${mtimeMs}"` })) return;

    if (cache?.mtime !== mtimeMs) {
        const raw = JSON.parse(fs.readFileSync(file, 'utf-8'));
        cache = {
            mtime: mtimeMs,
            songs: (raw.songs || []).map((s: any) => ({
                id: s.id,
                title: s.title_localized?.en || s.id,
                artist: s.artist || 'Unknown artist',
                set: s.set || 'Single',
                date: s.date || 0,
                charts: (s.difficulties || []).map((d: any) => ({
                    difficulty: CODES[d.ratingClass] ?? `RC${d.ratingClass}`,
                    rc: d.ratingClass,
                    level: `${d.rating}${d.ratingPlus ? '+' : ''}`,
                    // Never fall back to the level: an unmapped constant stays unknown.
                    constant: Number(d.constant) > 0 ? Number(d.constant) : null,
                    override: Boolean(d.jacketOverride),
                })),
            })),
        };
    }

    return { songs: cache.songs };
});
