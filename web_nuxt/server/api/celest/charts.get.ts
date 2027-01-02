import { difficultyCode } from '../../../app/utils/difficulty.ts';
import { searchIndex } from '../../../app/utils/search.ts';
import { getSongPackNames } from '../../utils/server-paths.ts';
import { getSonglist, printedLevel, type Songlist } from '../../utils/songlist.ts';

/** Every name the game's own search knows a song by, which includes romaji and the separate artists. */
function names(s: any): unknown[] {
    return [
        s.id,
        s.artist,
        ...Object.values(s.title_localized ?? {}),
        ...Object.values(s.search_title ?? {}).flat(),
        ...Object.values(s.search_artist ?? {}).flat(),
        ...(s.difficulties || []).flatMap((d: any) => [d.artist, ...Object.values(d.title_localized ?? {})]),
    ];
}

// The songlist only changes when a chart is edited, so convert once per modification.
let cache: { from: Songlist; songs: unknown[] } | null = null;

export default defineEventHandler(async (event) => {
    const songlist = await getSonglist({ allowStale: true });

    // Returns true after answering 304, so a reload costs a header exchange instead of the list.
    const etag = `"celest3-${songlist.etag.replace(/^W\/|"/g, '')}"`;
    if (handleCacheHeaders(event, { maxAge: 300, etag })) return;

    if (cache?.from !== songlist) {
        const packs = getSongPackNames();
        cache = {
            from: songlist,
            songs: songlist.songs.map((s: any) => ({
                id: s.id,
                title: s.title_localized?.en || s.id,
                artist: s.artist || 'Unknown artist',
                pack: packs.has(s.set) ? s.set : 'single',
                packName: packs.get(s.set) ?? 'Single',
                date: s.date || 0,
                search: searchIndex([...names(s), packs.get(s.set) ?? 'Single']),
                charts: (s.difficulties || []).map((d: any) => ({
                    difficulty: difficultyCode(d),
                    rc: d.ratingClass,
                    level: printedLevel(d),
                    // Never fall back to the level: an unmapped constant stays unknown.
                    constant: Number(d.constant) > 0 ? Number(d.constant) : null,
                    override: Boolean(d.jacketOverride),
                })),
            })),
        };
    }

    return { songs: cache.songs };
});
