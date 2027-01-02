import { defineEventHandler } from 'h3';
import { requirePlayerId } from '../../utils/account.ts';
import { LONGEST_LIST, playableSongs } from '../../utils/music.ts';
import { loadPreferences } from '../../utils/preferences.ts';

export default defineEventHandler(async (event) => {
    const id = requirePlayerId(event);
    return { ...loadPreferences(id), longestList: LONGEST_LIST, songs: await playableSongs() };
});
