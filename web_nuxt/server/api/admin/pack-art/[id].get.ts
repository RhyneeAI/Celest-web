import { createError, defineEventHandler, getRouterParam } from 'h3';
import { sendImage } from '../../../utils/image.ts';
import { getPackArt } from '../../../utils/server-paths.ts';

/** The cover of a pack, from the files the game downloads. */
export default defineEventHandler((event) => {
    const file = getPackArt(getRouterParam(event, 'id') ?? '');
    if (!file) throw createError({ statusCode: 404, statusMessage: 'No cover for this pack.' });
    return sendImage(event, file, 'md');
});
