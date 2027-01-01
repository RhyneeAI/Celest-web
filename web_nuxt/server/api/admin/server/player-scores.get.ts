import { defineEventHandler, getQuery } from 'h3';
import { playRating, grade, type Lamp } from '../../../../app/utils/arcaea-rating.ts';
import { gameApi } from '../../../utils/game-api.ts';
import { loadSongMetadataLookup } from '../../../utils/song-metadata.ts';

function clearTypeToLamp(clearType: number): { lamp: Lamp; lampShort: string } {
    switch (clearType) {
        case 3: return { lamp: 'pure_memory', lampShort: 'PM' };
        case 2: return { lamp: 'full_recall', lampShort: 'F' };
        case 1: return { lamp: 'normal_clear', lampShort: 'C' };
        case 4: return { lamp: 'easy_clear', lampShort: 'E' };
        case 5: return { lamp: 'hard_clear', lampShort: 'C' };
        default: return { lamp: 'lost', lampShort: 'L' };
    }
}

function difficultyCode(rc: number): string {
    switch (rc) {
        case 0: return 'PST';
        case 1: return 'PRS';
        case 2: return 'FTR';
        case 3: return 'BYD';
        case 4: return 'ETR';
        default: return `RC${rc}`;
    }
}

function formatArcaeaScore(s: number): string {
    // 8-digit format with apostrophe: e.g. 9972135 -> 09'972'135
    const padded = String(s).padStart(8, '0');
    return `${padded.slice(0, 2)}'${padded.slice(2, 5)}'${padded.slice(5, 8)}`;
}

function formatDate(ts: number): string {
    if (!ts) return '—';
    // Arcaea timestamps are in seconds or milliseconds
    const ms = ts < 10000000000 ? ts * 1000 : ts;
    const d = new Date(ms);
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const year = d.getFullYear();
    let hours = d.getHours();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${month}/${day}/${year} ${hours}:${minutes} ${ampm}`;
}

export interface PlayerScoreItem {
    songId: string;
    songTitle: string;
    artist: string;
    difficulty: string;
    ratingClass: number;
    ratingDisplay: string;
    score: number;
    scoreFormatted: string;
    grade: string;
    lamp: Lamp;
    lampShort: string;
    constant: number;
    recalculatedRating: number;
    playedAt: number;
    dateObtained: string;
    jacketUrl: string;
    shinyPerfectCount?: number;
    perfectCount?: number;
    nearCount?: number;
    missCount?: number;
    playsThisYear?: number;
}

export interface PlayerProfile {
    userId: number;
    name: string;
    userCode: string;
    characterId: number;
    characterAvatar: string;
    ratingPtt: number;
    totalScores: number;
    b50Average?: number;
    b10Average?: number;
    bestRating?: number;
}

export default defineEventHandler(async (event) => {
    const query = getQuery(event);
    const reqUserId = query.userId ? Number(query.userId) : null;
    const diffFilter = query.difficulty !== undefined && query.difficulty !== ''
        ? Number(query.difficulty)
        : null;

    const params = new URLSearchParams();
    if (reqUserId) params.set('user_id', String(reqUserId));
    if (diffFilter !== null) params.set('difficulty', String(diffFilter));
    const [{ songTitles, songArtists, songConstants, songRatings }, data] = await Promise.all([
        loadSongMetadataLookup(),
        gameApi<{ players: any[]; selected_user_id: number | null; scores: any[]; potential_history: any[] }>(
            'GET', `/web/player-scores?${params}`),
    ]);

    const currentYear = new Date().getFullYear();

    const players: PlayerProfile[] = data.players.map(u => {
        const rawPtt = Number(u.rating_ptt) || 0;
        const ptt = rawPtt > 100 ? Number((rawPtt / 100).toFixed(3)) : Number(rawPtt.toFixed(3));
        return {
            userId: u.user_id,
            name: u.name || `Player #${u.user_id}`,
            userCode: u.user_code || `00${u.user_id}`,
            characterId: u.character_id ?? 0,
            characterAvatar: `/storage/characters/${u.character_id ?? 0}_icon.png`,
            ratingPtt: ptt,
            totalScores: u.total_scores,
        };
    });

    const activeUserId = data.selected_user_id;
    const selectedPlayer = players.find(p => p.userId === activeUserId) || null;

    const scores: PlayerScoreItem[] = data.scores.map(r => {
        const constant = songConstants[r.song_id]?.[r.difficulty] ?? 10.0;
        const ratingDisplay = songRatings[r.song_id]?.[r.difficulty] ?? `${Math.floor(constant)}`;
        const { lamp, lampShort } = clearTypeToLamp(r.clear_type);
        const recalculatedRating = playRating(constant, r.score, lamp);
        const playedYear = r.time_played ? new Date(r.time_played * 1000).getFullYear() : 0;

        return {
            songId: r.song_id,
            songTitle: songTitles[r.song_id] || r.song_id,
            artist: songArtists[r.song_id] || 'Arcaea',
            difficulty: difficultyCode(r.difficulty),
            ratingClass: r.difficulty,
            ratingDisplay,
            score: r.score,
            scoreFormatted: formatArcaeaScore(r.score),
            grade: grade(r.score),
            lamp,
            lampShort,
            constant,
            recalculatedRating: Number(recalculatedRating.toFixed(3)),
            playedAt: r.time_played,
            dateObtained: formatDate(r.time_played),
            jacketUrl: `/api/jacket/${r.song_id}?diff=${r.difficulty}&size=md`,
            shinyPerfectCount: r.shiny_perfect_count ?? 0,
            perfectCount: r.perfect_count ?? 0,
            nearCount: r.near_count ?? 0,
            missCount: r.miss_count ?? 0,
            playsThisYear: playedYear === currentYear ? 1 : 0,
        };
    });

    scores.sort((a, b) => b.recalculatedRating - a.recalculatedRating);

    if (selectedPlayer) {
        const top50 = scores.slice(0, 50);
        const top10 = scores.slice(0, 10);
        selectedPlayer.b50Average = top50.length > 0
            ? Number((top50.reduce((acc, s) => acc + s.recalculatedRating, 0) / top50.length).toFixed(3))
            : 0;
        selectedPlayer.b10Average = top10.length > 0
            ? Number((top10.reduce((acc, s) => acc + s.recalculatedRating, 0) / top10.length).toFixed(3))
            : 0;
        selectedPlayer.bestRating = top10.length > 0 ? top10[0]!.recalculatedRating : 0;
    }

    return {
        players,
        selectedPlayer,
        scores,
        potentialHistory: data.potential_history.map((r) => ({
            time: Number(r.time),
            ratingPtt: Number(Number(r.rating_ptt).toFixed(3)),
        })),
    };
});
