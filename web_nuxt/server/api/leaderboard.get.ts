import fs from 'fs';
import path from 'path';
import { defineEventHandler, getQuery, setHeader } from 'h3';
import { grade } from '../../app/utils/arcaea-rating.ts';
import { gameApi } from '../utils/game-api.ts';
import { getPlayerId } from '../utils/player-session.ts';
import { getPartnerIconsDir } from '../utils/server-paths.ts';
import { loadSongMetadataLookup } from '../utils/song-metadata.ts';

const SHOWN = 50;

interface Row {
    user_id: number;
    name: string;
    rating_ptt: number | null;
    character_id: number | null;
    is_uncapped: boolean;
    level: number | null;
    exp: number | null;
    song_id: string | null;
    difficulty: number;
    score: number;
    total_plays: number;
}

function iconOf({ character_id: id, is_uncapped }: Row): string | null {
    const dir = getPartnerIconsDir();
    if (!dir || id === null) return null;
    const names = is_uncapped ? [`${id}u`, `${id}`] : [`${id}`];
    const name = names.find((n) => fs.existsSync(path.join(dir, `${n}_icon.png`)));
    return name ? `/api/partner/${name}?size=sm` : null;
}

/** Everyone on the board. Cached, because it counts every play on the server. */
const loadPlayers = defineCachedFunction(async () => {
    const [{ players }, { songTitles, codeOf }] = await Promise.all([
        gameApi<{ players: Row[] }>('GET', '/web/leaderboard'),
        loadSongMetadataLookup(),
    ]);
    return players.map((p) => ({
        userId: p.user_id,
        name: p.name,
        icon: iconOf(p),
        level: p.level,
        exp: p.exp === null ? null : Math.floor(p.exp),
        potential: Number(p.rating_ptt) || 0,
        totalPlays: p.total_plays,
        last: p.song_id
            ? {
                  songId: p.song_id,
                  title: songTitles[p.song_id] || p.song_id,
                  rc: p.difficulty,
                  difficulty: codeOf(p.song_id, p.difficulty),
                  score: p.score,
                  grade: grade(p.score),
              }
            : null,
    }));
}, { name: 'leaderboard-v5', getKey: () => 'all', maxAge: 60 });

/**
 * The first 50 players, and the signed-in player wherever they are.
 * Public, so a user id or friend code must never be in the answer.
 */
export default defineEventHandler(async (event) => {
    setHeader(event, 'Cache-Control', 'no-store');
    const by = getQuery(event).by === 'plays' ? 'totalPlays' : 'potential';
    const id = getPlayerId(event);

    const ranked = [...(await loadPlayers())]
        .sort((a, b) => b[by] - a[by] || b.potential - a.potential)
        .map(({ userId, ...player }, i) => ({ ...player, rank: i + 1, isMe: userId === id }));
    return {
        total: ranked.length,
        players: ranked.slice(0, SHOWN),
        me: ranked.find((p) => p.isMe) ?? null,
    };
});
