import { defineEventHandler, getQuery } from 'h3';
import { DIFFICULTY_ORDER, difficultyCode } from '../../../app/utils/difficulty.ts';
import { gameApi } from '../../utils/game-api.ts';
import { getSonglist, printedLevel } from '../../utils/songlist.ts';

const SHOWN = 50;
const PERIODS = [7, 30];

interface Count {
    song_id: string;
    difficulty?: number;
    plays: number;
    players: number;
}

const loadCounts = defineCachedFunction(
    (days: number) => gameApi<{ songs: Count[]; charts: Count[] }>('GET', `/web/play-counts${days ? `?days=${days}` : ''}`),
    { name: 'play-counts-v1', getKey: (days: number) => String(days), maxAge: 60 },
);

/** The most played songs, or charts with `kind=charts`, optionally of one difficulty or in the last `days` days. */
export default defineEventHandler(async (event) => {
    const query = getQuery(event);
    const ofCharts = query.kind === 'charts';
    const days = PERIODS.find((d) => String(d) === query.days) ?? 0;
    const [counts, { songs }] = await Promise.all([loadCounts(days), getSonglist({ allowStale: true })]);

    const byId = new Map(songs.map((s: any) => [s.id, s]));
    const entries = (ofCharts ? counts.charts : counts.songs).flatMap(({ song_id, difficulty, plays, players }) => {
        const song = byId.get(song_id);
        const chart = song?.difficulties?.find((d: any) => d.ratingClass === difficulty);
        // Played before it was taken off the server.
        if (!song || (ofCharts && !chart)) return [];
        return {
            songId: song_id,
            title: (song.title_localized?.en || song_id) as string,
            artist: (song.artist || 'Unknown artist') as string,
            chart: chart ? { rc: difficulty!, difficulty: difficultyCode(chart), level: printedLevel(chart) } : null,
            plays,
            players, // only settles ties
        };
    });

    const ranked = entries
        .filter((e) => !ofCharts || !query.difficulty || e.chart?.difficulty === query.difficulty)
        .sort((a, b) => b.plays - a.plays || b.players - a.players || a.title.localeCompare(b.title));
    return {
        total: ranked.length,
        /** Difficulties somebody has played, for the filter. */
        difficulties: DIFFICULTY_ORDER.filter((code) => entries.some((e) => e.chart?.difficulty === code)),
        entries: ranked.slice(0, SHOWN).map(({ players, ...e }, i) => ({ ...e, rank: i + 1 })),
    };
});
