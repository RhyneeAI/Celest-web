import { desc, eq } from 'drizzle-orm';
import fs from 'fs';
import path from 'path';
import { db, schema } from '../database/index.ts';
import { officialSongIds } from './official-songs.ts';
import { loadPreferences } from './preferences.ts';
import { getSongPackageLocation, getSongPackNames } from './server-paths.ts';
import { getSonglist, type Songlist } from './songlist.ts';

export const MUSIC_SOURCES = ['random', 'stars', 'pack', 'list'] as const;
export const LONGEST_LIST = 200;

/** What the player in the header plays for somebody who is signed in. */
export interface MusicPreferences {
    autoplay: boolean;
    source: (typeof MUSIC_SOURCES)[number];
    /** Id of the pack for the source `pack`. */
    pack: string;
    /** Song ids in the player's own order for the source `list`. */
    songs: string[];
    shuffle: boolean;
}

export const DEFAULT_MUSIC: MusicPreferences = { autoplay: true, source: 'random', pack: '', songs: [], shuffle: true };

export interface Track {
    id: string;
    title: string;
    artist: string;
    pack: string;
    packName: string;
}

// Looking for over 800 files is only needed when the songlist has changed.
let playable: { from: Songlist; official: Set<string>; songs: Track[] } | null = null;

/** Custom songs with music, in the order of the game. Arcaea's own music is not handed out. */
export async function playableSongs(): Promise<Track[]> {
    const songlist = await getSonglist({ allowStale: true });
    const official = await officialSongIds();
    if (playable?.from !== songlist || playable.official !== official) {
        const packs = getSongPackNames();
        const songs = songlist.songs
            .filter((s: any) => {
                const dir = !official.has(s.id) && getSongPackageLocation(s.id, 'unofficial')?.dir;
                return dir && fs.existsSync(path.join(dir, 'base.ogg'));
            })
            .map((s: any) => ({
                id: s.id,
                title: s.title_localized?.en || s.id,
                artist: s.artist || 'Unknown artist',
                pack: packs.has(s.set) ? s.set : 'single',
                packName: packs.get(s.set) ?? 'Single',
            }));
        playable = { from: songlist, official, songs };
    }
    return playable.songs;
}

function shuffled<T>(items: T[]): T[] {
    const all = [...items];
    for (let i = all.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [all[i], all[j]] = [all[j]!, all[i]!];
    }
    return all;
}

/** The next songs to play. Guests, and players whose choice has no music in it, get random ones. */
export async function playlistFor(userId: number | null): Promise<{ songs: Track[]; inOrder: boolean }> {
    const all = await playableSongs();
    const wanted = userId ? loadPreferences(userId).music : DEFAULT_MUSIC;
    const byId = new Map(all.map((t) => [t.id, t]));
    const pick = (ids: string[]) => ids.flatMap((id) => byId.get(id) ?? []);

    let chosen: Track[] = [];
    if (wanted.source === 'pack') chosen = all.filter((t) => t.pack === wanted.pack);
    if (wanted.source === 'list') chosen = pick(wanted.songs);
    if (wanted.source === 'stars') {
        const { songStars } = schema;
        chosen = pick(db.select({ id: songStars.songId }).from(songStars).where(eq(songStars.userId, userId!)).orderBy(desc(songStars.createdAt)).all().map((r) => r.id));
    }
    if (!chosen.length) return { songs: shuffled(all).slice(0, 25), inOrder: false };
    return { songs: (wanted.shuffle ? shuffled(chosen) : chosen).slice(0, LONGEST_LIST), inOrder: !wanted.shuffle };
}
