import { defineEventHandler } from 'h3';
import fs from 'fs';
import { getServerDbPath, getServerSonglistPath } from '../../../../utils/server-paths.ts';
import { gameServerUrl, hasGameApiToken } from '../../../../utils/game-api.ts';

async function isServerUp(): Promise<boolean> {
    try {
        const response = await fetch(gameServerUrl(), { signal: AbortSignal.timeout(2500) });
        return response.status === 200;
    } catch {
        return false;
    }
}

const formatDate = (ms: number) =>
    new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default defineEventHandler(async () => {
    const isRunning = await isServerUp();

    // 1. Database statistics (read-only mount of the server's database)
    const dbPath = getServerDbPath();
    let dbStats = {
        exists: false,
        path: dbPath || 'Not found',
        sizeBytes: 0,
        sizeFormatted: '0 B',
        lastModified: '—',
    };

    if (dbPath && fs.existsSync(dbPath)) {
        const stat = fs.statSync(dbPath);
        dbStats = {
            exists: true,
            path: dbPath,
            sizeBytes: stat.size,
            sizeFormatted: `${(stat.size / (1024 * 1024)).toFixed(2)} MB`,
            lastModified: formatDate(stat.mtimeMs),
        };
    }

    // 2. Songlist statistics
    const songlistPath = getServerSonglistPath();
    let songlistStats = {
        exists: false,
        path: songlistPath || 'Not found',
        totalSongs: 0,
        totalCharts: 0,
        lastModified: '—',
    };

    if (songlistPath && fs.existsSync(songlistPath)) {
        try {
            const stat = fs.statSync(songlistPath);
            const songs: any[] = JSON.parse(fs.readFileSync(songlistPath, 'utf-8')).songs || [];
            songlistStats = {
                exists: true,
                path: songlistPath,
                totalSongs: songs.length,
                totalCharts: songs.reduce((total, song) => total + (song.difficulties || []).length, 0),
                lastModified: formatDate(stat.mtimeMs),
            };
        } catch { }
    }

    return {
        success: true,
        daemon: {
            isRunning,
            port: 8765,
            // Start/stop scripts only exist on the development machine.
            canControl: fs.existsSync('/home/luhung/.local/bin/celest-server-start'),
        },
        database: dbStats,
        songlist: songlistStats,
        api: {
            host: new URL(gameServerUrl()).host,
            hasToken: hasGameApiToken(),
        },
    };
});
