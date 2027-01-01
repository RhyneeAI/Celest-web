import { defineEventHandler, getRouterParam, createError, setHeader } from 'h3';
import { spawn } from 'child_process';
import { isOfficialSong } from '../../../utils/official-songs.ts';
import { getSongPackageLocation } from '../../../utils/server-paths.ts';

export default defineEventHandler(async (event) => {
    const rawSlug = getRouterParam(event, 'slug') || '';
    const slug = rawSlug.trim();
    if (!slug) {
        throw createError({ statusCode: 400, statusMessage: 'Song ID is required' });
    }

    const pkg = await isOfficialSong(slug) ? null : getSongPackageLocation(slug, 'unofficial');
    if (!pkg) {
        throw createError({
            statusCode: 404,
            statusMessage: `No server chart package found for '${slug}'.`,
        });
    }

    setHeader(event, 'Content-Type', 'application/zip');
    setHeader(event, 'Content-Disposition', `attachment; filename="${slug}.zip"`);
    setHeader(event, 'Cache-Control', 'public, max-age=3600');

    // Spawn zip process to stream directory contents directly to the response
    const zipProc = spawn('zip', ['-q', '-r', '-', '.'], { cwd: pkg.dir });

    return zipProc.stdout;
});

