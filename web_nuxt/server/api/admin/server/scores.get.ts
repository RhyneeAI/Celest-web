import { defineEventHandler } from 'h3';
import { playRating, grade, type Lamp } from '../../../../app/utils/arcaea-rating.ts';
import { gameApi } from '../../../utils/game-api.ts';
import { loadSongMetadataLookup } from '../../../utils/song-metadata.ts';

function clearTypeToLamp(clearType: number): Lamp {
    switch (clearType) {
        case 3: return 'pure_memory';
        case 2: return 'full_recall';
        case 1: return 'normal_clear';
        case 4: return 'easy_clear';
        case 5: return 'hard_clear';
        default: return 'lost';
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

function formatScore(s: number): string {
    const padded = String(s).padStart(8, '0');
    return `${padded.slice(0, 2)}'${padded.slice(2, 5)}'${padded.slice(5, 8)}`;
}

export interface ServerScoreItem {
    userId: number;
    playerName: string;
    playerCode: string;
    songId: string;
    songTitle: string;
    difficulty: string;
    ratingClass: number;
    score: number;
    scoreFormatted: string;
    grade: string;
    shinyPure: number;
    pure: number;
    far: number;
    lost: number;
    clearType: number;
    lamp: Lamp;
    constant: number;
    serverRating: number;
    recalculatedRating: number;
    playedAt: number;
}

export default defineEventHandler(async () => {
    const [{ songTitles, songConstants }, data] = await Promise.all([
        loadSongMetadataLookup(),
        gameApi<{ users: any[]; scores: any[] }>('GET', '/web/scores'),
    ]);
    const players = new Map(data.users.map((u) => [u.user_id, u]));

    const mapRow = (r: any): ServerScoreItem => {
        const player = players.get(r.user_id);
        const lamp = clearTypeToLamp(r.clear_type);
        const constant = songConstants[r.song_id]?.[r.difficulty] ?? 10.0;
        const recalculatedRating = playRating(constant, r.score, lamp);

        return {
            userId: r.user_id,
            playerName: player?.name || `Player #${r.user_id}`,
            playerCode: player?.user_code || '',
            songId: r.song_id,
            songTitle: songTitles[r.song_id] || r.song_id,
            difficulty: difficultyCode(r.difficulty),
            ratingClass: r.difficulty,
            score: r.score,
            scoreFormatted: formatScore(r.score),
            grade: grade(r.score),
            shinyPure: r.shiny_perfect_count ?? 0,
            pure: r.perfect_count ?? 0,
            far: r.near_count ?? 0,
            lost: r.miss_count ?? 0,
            clearType: r.clear_type,
            lamp,
            constant,
            serverRating: r.rating ?? 0,
            recalculatedRating,
            playedAt: r.time_played,
        };
    };

    const scores: ServerScoreItem[] = data.scores.map(mapRow);
    scores.sort((a, b) => b.recalculatedRating - a.recalculatedRating);
    return {
        total: scores.length,
        scores,
    };
});
