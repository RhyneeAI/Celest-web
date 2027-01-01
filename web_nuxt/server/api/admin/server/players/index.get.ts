import { defineEventHandler } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';
import { loadSongMetadataLookup } from '../../../../utils/song-metadata.ts';
import { grade } from '../../../../../app/utils/arcaea-rating.ts';

export interface ClearStats {
    clear: number;
    fr: number;
    pm: number;
    total: number;
}

export interface PlayerClearsMap {
    all: ClearStats;
    pst: ClearStats;
    prs: ClearStats;
    ftr: ClearStats;
    byd: ClearStats;
    etr: ClearStats;
}

export interface AdminPlayerItem {
    userId: number;
    name: string;
    userCode: string;
    email: string;
    ratingPtt: number;
    ratingPttFormatted: string;
    worldRank: number | null;
    memories: number;
    characterId: number;
    characterAvatar: string;
    isBanned: boolean;
    isMockAccount: boolean;
    banReason: string | null;
    joinDate: string;
    joinTimestamp: number;
    playCount: number;
    clears: PlayerClearsMap;
    recentPlay: {
        songId: string;
        songTitle: string;
        difficulty: number;
        difficultyCode: string;
        score: number;
        scoreFormatted: string;
        grade: string;
        clearType: number;
        timePlayed: number;
        relativeTime: string;
    } | null;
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

function formatRelativeTime(ts: number): string {
    if (!ts) return 'Never';
    const ms = ts < 10000000000 ? ts * 1000 : ts;
    const diffSec = Math.floor((Date.now() - ms) / 1000);
    if (diffSec < 60) return 'Just now';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHour = Math.floor(diffMin / 60);
    if (diffHour < 24) return `${diffHour}h ago`;
    const diffDay = Math.floor(diffHour / 24);
    if (diffDay === 1) return 'Yesterday';
    if (diffDay < 30) return `${diffDay}d ago`;
    const diffMonth = Math.floor(diffDay / 30);
    if (diffMonth < 12) return `${diffMonth}mo ago`;
    return `${Math.floor(diffDay / 365)}y ago`;
}

function mapPlayerRow(r: any, songTitles: Record<string, string>): AdminPlayerItem {
    const isBanFlagSet = r.ban_flag && String(r.ban_flag).trim() !== '' && String(r.ban_flag) !== '0';
    const isBanned = Boolean(r.is_locked || isBanFlagSet);
    const emailStr = String(r.email || '').trim().toLowerCase();
    const isMockAccount = emailStr.endsWith('@celest.local') || (Number(r.user_id) >= 2000000 && Number(r.user_id) <= 2000004);

    let joinTs = 0;
    const parsed = parseInt(String(r.join_date || '0'), 10);
    if (!isNaN(parsed) && parsed > 0) {
        joinTs = parsed < 10000000000 ? parsed * 1000 : parsed;
    }

    const pttVal = typeof r.rating_ptt === 'number' ? r.rating_ptt : (Number(r.rating_ptt) || 0);
    const pttFormatted = (pttVal > 100 ? (pttVal / 100).toFixed(2) : pttVal.toFixed(3));
    const charId = r.character_id ?? 0;

    let recentPlay = null;
    if (r.song_id && r.time_played) {
        const sc = r.score ?? 0;
        recentPlay = {
            songId: r.song_id,
            songTitle: songTitles[r.song_id] || r.song_id,
            difficulty: r.difficulty ?? 2,
            difficultyCode: difficultyCode(r.difficulty ?? 2),
            score: sc,
            scoreFormatted: formatScore(sc),
            grade: grade(sc),
            clearType: r.clear_type ?? 0,
            timePlayed: r.time_played,
            relativeTime: formatRelativeTime(r.time_played),
        };
    }

    return {
        userId: r.user_id,
        name: r.name || `User ${r.user_id}`,
        userCode: r.user_code || String(r.user_id).padStart(9, '0'),
        email: r.email || '',
        ratingPtt: Number(pttVal.toFixed(3)),
        ratingPttFormatted: pttFormatted,
        worldRank: null, // assigned after sorting
        memories: r.ticket ?? 0,
        characterId: charId,
        characterAvatar: `/storage/characters/${charId}_icon.png`,
        isBanned,
        isMockAccount,
        banReason: isBanFlagSet ? String(r.ban_flag) : (r.is_locked ? 'Account locked' : null),
        joinDate: joinTs > 0 ? new Date(joinTs).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—',
        joinTimestamp: joinTs,
        playCount: r.play_count,
        clears: r.clears,
        recentPlay,
    };
}

function assignWorldRanks(players: AdminPlayerItem[]): void {
    const sorted = [...players].sort((a, b) => b.ratingPtt - a.ratingPtt);
    let rank = 1;
    for (const p of sorted) {
        if (p.ratingPtt > 0) {
            p.worldRank = rank++;
        } else {
            p.worldRank = null;
        }
    }
}

export default defineEventHandler(async () => {
    const [{ songTitles }, data] = await Promise.all([
        loadSongMetadataLookup(),
        gameApi<{ players: any[] }>('GET', '/web/players'),
    ]);

    const players: AdminPlayerItem[] = data.players.map((r) => mapPlayerRow(r, songTitles));
    assignWorldRanks(players);

    return {
        success: true,
        total: players.length,
        activeCount: players.filter(p => !p.isBanned).length,
        bannedCount: players.filter(p => p.isBanned).length,
        players,
    };
});
