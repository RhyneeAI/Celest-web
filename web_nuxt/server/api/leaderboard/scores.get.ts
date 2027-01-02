import { createError, defineEventHandler, getQuery, setHeader } from 'h3';
import { grade } from '../../../app/utils/arcaea-rating.ts';
import { difficultyCode } from '../../../app/utils/difficulty.ts';
import { friendsFor } from '../../utils/friends.ts';
import { gameApi } from '../../utils/game-api.ts';
import { lampOfClearType } from '../../utils/leaderboard.ts';
import { partnerIcon } from '../../utils/partners.ts';
import { loadPlayCounts } from '../../utils/play-counts.ts';
import { getPlayerId } from '../../utils/player-session.ts';
import { getSonglist, printedLevel } from '../../utils/songlist.ts';

const SHOWN = 50;

interface Row {
    user_id: number;
    name: string;
    character_id: number | null;
    is_uncapped: boolean;
    score: number;
    shiny_perfect_count: number;
    perfect_count: number;
    near_count: number;
    miss_count: number;
    clear_type: number;
    time_played: number;
}

const loadScores = defineCachedFunction(
    async (songId: string, rc: number) => (await gameApi<{ scores: Row[] }>('GET', `/web/chart-scores?song_id=${encodeURIComponent(songId)}&difficulty=${rc}`)).scores,
    { name: 'chart-scores-v1', getKey: (songId: string, rc: number) => `${songId}-${rc}`, maxAge: 30 },
);

/**
 * The best score of every player on one chart. Without `song` it is the most played chart,
 * and without `rc` the hardest chart of the song.
 * Public, so a user id or friend code must never be in the answer.
 */
export default defineEventHandler(async (event) => {
    setHeader(event, 'Cache-Control', 'no-store');
    const query = getQuery(event);
    const [friends, { songs }] = await Promise.all([friendsFor(event), getSonglist({ allowStale: true })]);

    let songId = String(query.song ?? '');
    let rc = /^[0-4]$/.test(String(query.rc ?? '')) ? Number(query.rc) : null;
    if (!songId) {
        const { charts } = await loadPlayCounts(0, 0);
        const known = new Set(songs.map((s: any) => s.id));
        const top = charts.filter((c) => known.has(c.song_id)).sort((a, b) => b.plays - a.plays || b.players - a.players)[0];
        songId = top?.song_id ?? songs[0]?.id;
        rc ??= top?.difficulty ?? null;
    }
    const song = songs.find((s: any) => s.id === songId);
    if (!song) throw createError({ statusCode: 404, statusMessage: 'This song is not on the server.' });

    const charts = (song.difficulties ?? [])
        .map((d: any) => ({ rc: d.ratingClass as number, difficulty: difficultyCode(d), level: printedLevel(d), order: (d.rating || 0) + (d.ratingPlus ? 0.5 : 0) }))
        // A level of 0 without a charter only fills the slot.
        .filter((c: { level: string }) => c.level !== '0');
    const chart = charts.find((c: { rc: number }) => c.rc === rc) ?? [...charts].sort((a, b) => b.order - a.order)[0];
    if (!chart) throw createError({ statusCode: 404, statusMessage: 'This song has no charts.' });

    const id = getPlayerId(event);
    const ranked = (await loadScores(songId, chart.rc))
        .filter((s) => s.score > 0 && (!friends || friends.has(s.user_id)))
        .map((s, i) => ({
            rank: i + 1,
            isMe: s.user_id === id,
            name: s.name,
            icon: partnerIcon(s.character_id, s.is_uncapped),
            score: s.score,
            grade: grade(s.score),
            lamp: lampOfClearType(s.clear_type),
            pure: s.perfect_count,
            shiny: s.shiny_perfect_count,
            far: s.near_count,
            lost: s.miss_count,
            playedAt: s.time_played,
        }));
    return {
        song: { id: songId, title: (song.title_localized?.en || songId) as string, artist: (song.artist || 'Unknown artist') as string },
        charts: charts.map(({ order, ...c }: { order: number; rc: number; difficulty: string; level: string }) => c),
        rc: chart.rc,
        total: ranked.length,
        players: ranked.slice(0, SHOWN),
        me: ranked.find((p) => p.isMe) ?? null,
    };
});
