import { defineEventHandler } from 'h3';
import fs from 'fs';
import { gameApi, gameServerUrl, hasGameApiToken } from '../../../../utils/game-api.ts';

async function isServerUp(): Promise<boolean> {
    try {
        const response = await fetch(gameServerUrl(), { signal: AbortSignal.timeout(2500) });
        return response.status === 200;
    } catch {
        return false;
    }
}

interface FileInfo {
    exists: boolean;
    path: string;
    size: number;
    modified_ms: number;
}

const formatDate = (ms: number) =>
    new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default defineEventHandler(async () => {
    // This page must still load when the game server is down, so the error is part of the answer.
    let error: string | null = null;
    const [isRunning, files] = await Promise.all([
        isServerUp(),
        gameApi<{ database: FileInfo; songlist: FileInfo & { songs: number; charts: number } }>(
            'GET', '/web/status', undefined, 5_000).catch((err: any) => {
            error = err.message;
            return null;
        }),
    ]);
    const database = files?.database;
    const songlist = files?.songlist;

    return {
        success: true,
        error,
        daemon: {
            isRunning,
            port: 8765,
            // Start/stop scripts only exist on the development machine.
            canControl: fs.existsSync('/home/luhung/.local/bin/celest-server-start'),
        },
        database: {
            exists: Boolean(database?.exists),
            path: database?.path || 'Unknown',
            sizeBytes: database?.size ?? 0,
            sizeFormatted: database ? `${(database.size / (1024 * 1024)).toFixed(2)} MB` : '—',
            lastModified: database?.exists ? formatDate(database.modified_ms) : '—',
        },
        songlist: {
            exists: Boolean(songlist?.exists),
            path: songlist?.path || 'Unknown',
            totalSongs: songlist?.songs ?? 0,
            totalCharts: songlist?.charts ?? 0,
            lastModified: songlist?.exists ? formatDate(songlist.modified_ms) : '—',
        },
        api: {
            host: new URL(gameServerUrl()).host,
            hasToken: hasGameApiToken(),
        },
    };
});
