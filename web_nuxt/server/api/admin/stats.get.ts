import { db, schema } from '../../database/index';
import { gameServerUrl } from '../../utils/game-api.ts';

async function checkServerHealth(serverUrl: string): Promise<string> {
    try {
        const response = await fetch(serverUrl, { signal: AbortSignal.timeout(3000) });
        return response.status === 200 ? 'online' : `http_${response.status}`;
    } catch {
        return 'offline';
    }
}

export default defineEventHandler(async () => {

    const totalSongs = db.select().from(schema.officialSongs).all().length;
    const allCharts = db.select().from(schema.officialCharts).all();
    const totalCharts = allCharts.length;

    const difficultyBreakdown: Record<string, number> = {
        PST: 0, PRS: 0, FTR: 0, BYD: 0, ETR: 0, INS: 0
    };
    for (const c of allCharts) {
        const count = difficultyBreakdown[c.difficulty];
        if (count !== undefined) {
            difficultyBreakdown[c.difficulty] = count + 1;
        }
    }

    const recentSongs = db.select({
        id: schema.officialSongs.id,
        slug: schema.officialSongs.slug,
        title: schema.officialSongs.title,
        artist: schema.officialSongs.artist,
        version: schema.officialSongs.version,
        releasedAt: schema.officialSongs.releasedAt,
    })
    .from(schema.officialSongs)
    .orderBy(schema.officialSongs.releasedAt)
    .all()
    .filter(s => s.releasedAt)
    .reverse()
    .slice(0, 15);

    // Check the game server connection
    const serverUrl = gameServerUrl();
    const serverStatus = await checkServerHealth(serverUrl);

    return {
        totalSongs,
        totalCharts,
        difficultyBreakdown,
        recentSongs,
        server: {
            url: serverUrl,
            status: serverStatus
        }
    };
});

