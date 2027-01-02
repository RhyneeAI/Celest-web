import { createError, defineEventHandler, readBody } from 'h3';
import { setClientRelease } from '../../utils/client-release.ts';

export default defineEventHandler(async (event) => {
    const body = (await readBody(event)) ?? {};
    const text = (key: string, longest: number) => (typeof body[key] === 'string' ? body[key].trim().slice(0, longest) : '');
    const invalid = (statusMessage: string) => createError({ statusCode: 422, statusMessage });

    const version = text('version', 30);
    if (!version) throw invalid('Enter the version.');
    const url = text('url', 500);
    // Visitors click this, so nothing but a web address may be stored.
    if (!URL.canParse(url) || new URL(url).protocol !== 'https:') throw invalid('Enter a link that starts with https://.');

    const release = { version, url, size: text('size', 30), notes: text('notes', 2000), updatedAt: new Date().toISOString().slice(0, 10) };
    setClientRelease(release);
    return { release };
});
