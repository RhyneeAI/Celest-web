import { defineEventHandler, getQuery, createError } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';
import { loadSongMetadataLookup } from '../../../../utils/song-metadata.ts';
import { grade } from '../../../../../app/utils/arcaea-rating.ts';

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

function clearTypeToLamp(clearType: number): { label: string; short: string; color: string } {
    switch (clearType) {
        case 3: return { label: 'Pure Memory', short: 'PM', color: '#ffd76a' };
        case 2: return { label: 'Full Recall', short: 'FR', color: '#acff82' };
        case 1: return { label: 'Normal Clear', short: 'Clear', color: '#60a5fa' };
        case 4: return { label: 'Easy Clear', short: 'Easy', color: '#38bdf8' };
        case 5: return { label: 'Hard Clear', short: 'Hard', color: '#f87171' };
        default: return { label: 'Track Lost', short: 'Lost', color: '#9a99a8' };
    }
}

function formatScore(s: number): string {
    const padded = String(s).padStart(8, '0');
    return `${padded.slice(0, 2)}'${padded.slice(2, 5)}'${padded.slice(5, 8)}`;
}

function formatRelativeTime(ts: number): string {
    if (!ts) return '—';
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

function formatDateTime(ts: number): string {
    if (!ts) return '—';
    const ms = ts < 10000000000 ? ts * 1000 : ts;
    const d = new Date(ms);
    return d.toLocaleString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
    });
}

export default defineEventHandler(async (event) => {
    const query = getQuery(event);
    const userId = query.userId ? Number(query.userId) : null;

    if (!userId || !Number.isInteger(userId) || userId < 0) {
        throw createError({ statusCode: 400, statusMessage: 'Valid userId parameter required' });
    }

    const [{ songTitles }, data] = await Promise.all([
        loadSongMetadataLookup(),
        gameApi<{ user: any; logins: any[]; recent_plays: any[] }>('GET', `/web/players/${userId}/activity`),
    ]);

    const u = data.user;
    const logins = data.logins.map(l => ({
        loginTime: l.login_time,
        formattedTime: formatDateTime(l.login_time),
        relativeTime: formatRelativeTime(l.login_time),
        ipAddress: l.login_ip || '—',
        device: l.login_device || '—',
    }));

    const recentPlays = data.recent_plays.map(p => {
        const lamp = clearTypeToLamp(p.clear_type);
        return {
            songId: p.song_id,
            songTitle: songTitles[p.song_id] || p.song_id,
            difficulty: p.difficulty,
            difficultyCode: difficultyCode(p.difficulty),
            score: p.score,
            scoreFormatted: formatScore(p.score),
            grade: grade(p.score),
            clearType: p.clear_type,
            lamp,
            rating: p.rating,
            timePlayed: p.time_played,
            formattedTime: formatDateTime(p.time_played),
            relativeTime: formatRelativeTime(p.time_played),
        };
    });

    return {
        success: true,
        user: {
            userId: u.user_id,
            name: u.name,
            userCode: u.user_code,
            email: u.email || '',
            ratingPtt: u.rating_ptt,
            characterId: u.character_id ?? 0,
            characterAvatar: `/storage/characters/${u.character_id ?? 0}_icon.png`,
            memories: u.ticket ?? 0,
            joinDate: u.join_date ? formatDateTime(Number(u.join_date)) : '—',
            isBanned: Boolean(u.is_locked || (u.ban_flag && String(u.ban_flag) !== '0')),
            banReason: u.ban_flag || null,
        },
        logins,
        recentPlays,
    };
});
