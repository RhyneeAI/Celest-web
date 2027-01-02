import { gameApi } from './game-api.ts';

interface Count {
    song_id: string;
    difficulty?: number;
    plays: number;
    players: number;
}

/** Plays of every song and chart in the last `days` days (0 = all), of everyone (0) or of one player and their friends. */
export const loadPlayCounts = defineCachedFunction(
    (days: number, friendsOf: number) => {
        const query = new URLSearchParams({ ...(days && { days: String(days) }), ...(friendsOf && { friends_of: String(friendsOf) }) });
        return gameApi<{ songs: Count[]; charts: Count[] }>('GET', `/web/play-counts?${query}`);
    },
    { name: 'play-counts-v2', getKey: (days: number, friendsOf: number) => `${days}-${friendsOf}`, maxAge: 60 },
);
