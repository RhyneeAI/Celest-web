import { defineEventHandler, setHeader } from 'h3';
import { playlistFor } from '../../utils/music.ts';
import { getPlayerId } from '../../utils/player-session.ts';
import { loadPreferences } from '../../utils/preferences.ts';

/** The playlist for the player in the header, the way the signed-in player set it up. */
export default defineEventHandler(async (event) => {
    setHeader(event, 'Cache-Control', 'no-store');
    const id = getPlayerId(event);
    const { songs, inOrder } = await playlistFor(id);
    return {
        songs: songs.map(({ id, title, artist }) => ({ id, title, artist })),
        inOrder,
        /** Null for a guest, whose browser remembers whether the music was paused. */
        autoplay: id ? loadPreferences(id).music.autoplay : null,
    };
});
