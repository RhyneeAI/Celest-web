import { db, schema } from '../database/index.ts';
import { getSonglist } from './songlist.ts';

let known: { ids: Set<string>; until: number } | null = null;

/**
 * Songs that come from Arcaea itself. Their jacket, audio and charts belong to lowiro and
 * the song's owners. The public pages list them and draw their charts, but with another jacket
 * and without music or a download.
 */
export async function officialSongIds(): Promise<Set<string>> {
    if (!known || known.until < Date.now()) {
        const ids = new Set(db.select({ slug: schema.officialSongs.slug }).from(schema.officialSongs).all().map((s) => s.slug));
        let minutes = 5;
        try {
            // Official songs that are newer than the catalog are marked in the songlist.
            const { songs } = await getSonglist({ allowStale: true });
            for (const s of songs) if (/lowiro/i.test(s.source_copyright || '')) ids.add(s.id);
        } catch {
            minutes = 0.25; // the catalog alone will do until the game server is back
        }
        known = { ids, until: Date.now() + minutes * 60_000 };
    }
    return known.ids;
}

export async function isOfficialSong(id: string): Promise<boolean> {
    return (await officialSongIds()).has(id);
}
