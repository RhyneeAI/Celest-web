import { officialSongIds } from '../../utils/official-songs.ts';
import { getSongPackNames } from '../../utils/server-paths.ts';
import { getSonglist, type Songlist } from '../../utils/songlist.ts';

const CODES = ['PST', 'PRS', 'FTR', 'BYD', 'ETR', 'INS'];

// The songlist only changes when a chart is edited, so convert once per modification.
let cache: { from: Songlist; songs: unknown[] } | null = null;

export default defineEventHandler(async (event) => {
    const songlist = await getSonglist({ allowStale: true });

    // Returns true after answering 304, so a reload costs a header exchange instead of the list.
    const etag = `"celest-${songlist.etag.replace(/^W\/|"/g, '')}"`;
    if (handleCacheHeaders(event, { maxAge: 300, etag })) return;

    if (cache?.from !== songlist) {
        const official = await officialSongIds();
        const packs = getSongPackNames();
        cache = {
            from: songlist,
            songs: songlist.songs.filter((s: any) => !official.has(s.id)).map((s: any) => ({
                id: s.id,
                title: s.title_localized?.en || s.id,
                artist: s.artist || 'Unknown artist',
                pack: packs.has(s.set) ? s.set : 'single',
                packName: packs.get(s.set) ?? 'Single',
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
