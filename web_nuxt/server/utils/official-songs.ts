import { foldText } from '../../app/utils/search.ts';
import { db, schema } from '../database/index.ts';
import { getSonglist } from './songlist.ts';

let known: { ids: Set<string>; until: number } | null = null;

/**
 * Songs that come from Arcaea itself. Their audio and charts belong to lowiro and the song's
 * owners. The public pages list them and draw their charts, but without music or a download.
 *
 * A song of this server can have the id of another song in Arcaea (`supernova`), so the artist
 * has to be the same as well.
 */
export async function officialSongIds(): Promise<Set<string>> {
    if (!known || known.until < Date.now()) {
        const artists = new Map(db.select({ slug: schema.officialSongs.slug, artist: schema.officialSongs.artist }).from(schema.officialSongs).all().map((s) => [s.slug, s.artist]));
        const ids = new Set(artists.keys());
        let minutes = 5;
        try {
            // Official songs that are newer than the catalog are marked in the songlist.
            const { songs } = await getSonglist({ allowStale: true });
            for (const s of songs) {
                if (/lowiro/i.test(s.source_copyright || '')) ids.add(s.id);
                else if (artists.has(s.id) && foldText(artists.get(s.id)!) !== foldText(s.artist || '')) ids.delete(s.id);
            }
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
