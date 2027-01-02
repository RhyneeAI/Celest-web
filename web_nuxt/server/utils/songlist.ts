import { gameData, gameRequest } from './game-api.ts';

export interface Songlist {
    /** Changes whenever the file on the game server changes. */
    etag: string;
    songs: any[];
}

let latest: Songlist | null = null;
let pending: Promise<Songlist> | null = null;

async function load(): Promise<Songlist> {
    const known = latest;
    const response = await gameRequest('GET', '/web/songlist', {
        headers: known ? { 'If-None-Match': known.etag } : {},
        timeoutMs: 10_000,
    });
    if (known && response.status === 304) return known;

    const data = await gameData<{ songs?: any[] }>('GET', response);
    latest = { etag: response.headers.get('etag') || '', songs: data.songs || [] };
    return latest;
}

/**
 * The live songlist. Every call asks the game server, but the 1.5 MB body is only
 * sent and parsed when it changed, so an admin edit shows up at once.
 *
 * `allowStale` keeps public pages working while the game server restarts. Admin
 * pages must not use it: they would show old data as if it were live.
 *
 * The result is shared between requests. Do not change it.
 */
export async function getSonglist({ allowStale = false } = {}): Promise<Songlist> {
    pending ??= load().finally(() => { pending = null; });
    try {
        return await pending;
    } catch (err) {
        if (allowStale && latest) return latest;
        throw err;
    }
}

/** Printed level of a chart. Level 0 stands for "?" on a real chart, and for no chart when nobody is named as its charter. */
export function printedLevel(d: any): string {
    if (!(Number(d.rating) > 0) && d.chartDesigner && d.chartDesigner !== '-') return '?';
    return `${d.rating}${d.ratingPlus ? '+' : ''}`;
}
