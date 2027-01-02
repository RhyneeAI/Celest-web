import { createError, defineEventHandler, getRouterParam } from 'h3';
import { findBackground } from '../../../../utils/backgrounds.ts';
import { sendImage } from '../../../../utils/image.ts';
import { getSonglist } from '../../../../utils/songlist.ts';

/** The picture behind one chart. One of Arcaea's own pictures is sent blurred, so the original never leaves the server. */
export default defineEventHandler(async (event) => {
    const songId = getRouterParam(event, 'songId') || '';
    const { songs } = await getSonglist({ allowStale: true });
    const song = songs.find((s: any) => s.id === songId);
    const background = song ? await findBackground(song, Number(getRouterParam(event, 'rc'))) : null;
    if (!background) throw createError({ statusCode: 404, statusMessage: 'No background for this chart.' });
    return sendImage(event, background.file, background.native ? 'blur' : 'lg');
});
