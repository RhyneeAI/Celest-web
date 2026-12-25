import { defineEventHandler } from 'h3';
import { gameServerUrl, hasGameApiToken } from '../../../utils/game-api.ts';

interface CachedStatus {
    isLive: boolean;
    latencyMs: number;
    timestamp: number;
}

let cached: CachedStatus | null = null;
const CACHE_TTL_MS = 20_000;

async function ping(): Promise<{ isLive: boolean; latencyMs: number }> {
    const start = Date.now();
    try {
        const response = await fetch(gameServerUrl(), { signal: AbortSignal.timeout(2500) });
        return { isLive: response.status === 200, latencyMs: Date.now() - start };
    } catch {
        return { isLive: false, latencyMs: -1 };
    }
}

export default defineEventHandler(async () => {
    if (!cached || Date.now() - cached.timestamp >= CACHE_TTL_MS) {
        cached = { ...(await ping()), timestamp: Date.now() };
    }

    return {
        success: true,
        isLive: cached.isLive,
        latencyMs: cached.latencyMs,
        host: new URL(gameServerUrl()).host,
        hasApiToken: hasGameApiToken(),
    };
});
