import { defineEventHandler, getQuery, setHeader } from 'h3';
import { DIFFICULTY_ORDER, difficultyCode } from '../../../app/utils/difficulty.ts';
import { friendsFor } from '../../utils/friends.ts';
import { loadPlayCounts } from '../../utils/play-counts.ts';
import { getPlayerId } from '../../utils/player-session.ts';
import { getSonglist, printedLevel } from '../../utils/songlist.ts';

const SHOWN = 50;
const PERIODS = [7, 30];

/** The most played songs, or charts with `kind=charts`, optionally of one difficulty or in the last `days` days. With `friends=1`, only the plays of the signed-in player and their friends. */
export default defineEventHandler(async (event) => {
    setHeader(event, 'Cache-Control', 'no-store');
    const query = getQuery(event);
    const ofCharts = query.kind === 'charts';
    const days = PERIODS.find((d) => String(d) === query.days) ?? 0;
    const friends = await friendsFor(event);
    const [counts, { songs }] = await Promise.all([loadPlayCounts(days, friends ? getPlayerId(event)! : 0), getSonglist({ allowStale: true })]);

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
