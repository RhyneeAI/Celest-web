import { createError, defineEventHandler, readBody } from 'h3';
import { requirePlayerId } from '../../utils/account.ts';
import { LONGEST_LIST, MUSIC_SOURCES, playableSongs, type MusicPreferences } from '../../utils/music.ts';
import { savePreferences } from '../../utils/preferences.ts';

export default defineEventHandler(async (event) => {
    const id = requirePlayerId(event);
    const { music, autoPreview } = (await readBody(event)) ?? {};
    const invalid = (statusMessage: string) => createError({ statusCode: 422, statusMessage });
    if (typeof autoPreview !== 'boolean' || !music || typeof music.autoplay !== 'boolean' || typeof music.shuffle !== 'boolean' || !MUSIC_SOURCES.includes(music.source) || !Array.isArray(music.songs)) {
        throw invalid('These preferences are not valid.');
    }

    const all = await playableSongs();
    const known = new Set(all.map((s) => s.id));
    const saved: MusicPreferences = {
        autoplay: music.autoplay,
        source: music.source,
        pack: all.some((s) => s.pack === music.pack) ? music.pack : '',
        // A song may have left the server since it was added.
        songs: [...new Set<string>(music.songs)].filter((s) => known.has(s)).slice(0, LONGEST_LIST),
        shuffle: music.shuffle,
    };
    if (saved.source === 'pack' && !saved.pack) throw invalid('Choose a pack.');
    if (saved.source === 'list' && !saved.songs.length) throw invalid('Add at least one song to your list.');
    savePreferences(id, { music: saved, autoPreview });
    return { music: saved, autoPreview };
});
