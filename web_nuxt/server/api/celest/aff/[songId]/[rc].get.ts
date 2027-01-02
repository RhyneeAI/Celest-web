import { createError, defineEventHandler, getRouterParam, setHeader } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';

/** The text of one chart on the server, for the preview on its song page. */
export default defineEventHandler(async (event) => {
    const songId = getRouterParam(event, 'songId') || '';
    const rc = getRouterParam(event, 'rc') || '';
    if (!/^[\w-]+$/.test(songId) || !/^[0-5]$/.test(rc)) {
        throw createError({ statusCode: 404, statusMessage: 'No preview for this chart.' });
    }
    const { content } = await gameApi<{ content: string }>('GET', `/web/songs/${songId}/${rc}/aff`);
    setHeader(event, 'Cache-Control', 'public, max-age=300');
    return { content };
});
