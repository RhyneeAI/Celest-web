import { playRating, grade, type Lamp } from '../../app/utils/arcaea-rating.ts';
import { gameApi } from './game-api.ts';
import { partnerIcon } from './partners.ts';
import { loadSongMetadataLookup } from './song-metadata.ts';

export function lampOfClearType(clearType: number): Lamp {
    switch (clearType) {
        case 3: return 'pure_memory';
        case 2: return 'full_recall';
        case 1: return 'normal_clear';
        case 4: return 'easy_clear';
        case 5: return 'hard_clear';
        default: return 'lost';
    }
}

export interface LeaderboardEntry {
    rank: number;
    userId: number;
    name: string;
    userCode: string;
    characterId: number;
    icon: string | null;
    ratingPtt: number;
    /** The player turned on "hide rating" in the game. */
    hidesRating: boolean;
    isLocked: boolean;
    totalScore: number;
    playCount: number;
    topRating: number;
    topSongTitle: string;
    topSongId: string;
    topDifficulty: number;
    topDifficultyCode: string;
    topScore: number;
    topGrade: string;
    topLamp: Lamp;
}

export async function loadLeaderboard(difficulty: number | null = null): Promise<LeaderboardEntry[]> {
    const [{ songTitles, songConstants, codeOf }, { users, scores }] = await Promise.all([
        loadSongMetadataLookup(),
        gameApi<{ users: any[]; scores: any[] }>('GET', `/web/scores${difficulty === null ? '' : `?difficulty=${difficulty}`}`),
    ]);

    const userStats: Record<number, {
        totalScore: number;
        playCount: number;
        topRating: number;
        topSongTitle: string;
        topSongId: string;
        topDifficulty: number;
        topScore: number;
        topGrade: string;
        topLamp: Lamp;
    }> = {};

    for (const s of scores) {
        const constant = songConstants[s.song_id]?.[s.difficulty] ?? 10.0;
        const lamp = lampOfClearType(s.clear_type);
        const r = playRating(constant, s.score, lamp);

        if (!userStats[s.user_id]) {
            userStats[s.user_id] = {
                totalScore: 0,
                playCount: 0,
                topRating: 0,
                topSongTitle: songTitles[s.song_id] || s.song_id,
                topSongId: s.song_id,
                topDifficulty: s.difficulty,
                topScore: s.score,
                topGrade: grade(s.score),
                topLamp: lamp,
            };
        }

        const st = userStats[s.user_id]!;
        st.totalScore += s.score;
        st.playCount += 1;
        if (r > st.topRating) {
            st.topRating = r;
            st.topSongTitle = songTitles[s.song_id] || s.song_id;
            st.topSongId = s.song_id;
            st.topDifficulty = s.difficulty;
            st.topScore = s.score;
            st.topGrade = grade(s.score);
            st.topLamp = lamp;
        }
    }

    const entries: LeaderboardEntry[] = users
        .filter(u => userStats[u.user_id] && userStats[u.user_id]!.playCount > 0)
        .map(u => {
            const st = userStats[u.user_id]!;
            const charId = u.character_id ?? 0;
            const rawPtt = typeof u.rating_ptt === 'number' ? u.rating_ptt : (Number(u.rating_ptt) || 0);
            const ptt = rawPtt > 100 ? Number((rawPtt / 100).toFixed(2)) : Number(rawPtt.toFixed(3));
            return {
                rank: 0,
                userId: u.user_id,
                name: u.name || `Player #${u.user_id}`,
                userCode: u.user_code || `00${u.user_id}`,
                characterId: charId,
                icon: partnerIcon(u.character_id, Boolean(u.is_uncapped)),
                ratingPtt: ptt,
                hidesRating: Boolean(u.is_hide_rating),
                isLocked: Boolean(u.is_locked),
                totalScore: st.totalScore,
                playCount: st.playCount,
                topRating: Number(st.topRating.toFixed(3)),
                topSongTitle: st.topSongTitle,
                topSongId: st.topSongId,
                topDifficulty: st.topDifficulty,
                topDifficultyCode: codeOf(st.topSongId, st.topDifficulty),
                topScore: st.topScore,
                topGrade: st.topGrade,
                topLamp: st.topLamp,
            };
        });

    entries.sort((a, b) => {
        if (b.ratingPtt !== a.ratingPtt) return b.ratingPtt - a.ratingPtt;
        return b.totalScore - a.totalScore;
    });

    entries.forEach((e, idx) => {
        e.rank = idx + 1;
    });

    return entries;
}
