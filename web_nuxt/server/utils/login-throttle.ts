import { getRequestHeader, type H3Event } from 'h3';

interface Limit { limit: number; windowMs: number }

const MINUTE = 60 * 1000;

/** Counts live in memory: a restart clears them, which is also the way out if someone locks the admin out. */
function createThrottle(perIp: Limit, overall?: Limit) {
    const failuresByIp = new Map<string, number[]>();
    let failures: number[] = [];
    const recent = (times: number[], windowMs: number) => times.filter((t) => Date.now() - t < windowMs);

    return {
        isBlocked(ip: string): boolean {
            const own = recent(failuresByIp.get(ip) ?? [], perIp.windowMs);
            if (own.length) failuresByIp.set(ip, own);
            else failuresByIp.delete(ip);
            if (own.length >= perIp.limit) return true;
            if (!overall) return false;
            failures = recent(failures, overall.windowMs);
            return failures.length >= overall.limit;
        },
        recordFailure(ip: string): void {
            if (overall) failures.push(Date.now());
            failuresByIp.set(ip, [...(failuresByIp.get(ip) ?? []), Date.now()]);
        },
        clear(ip: string): void {
            failuresByIp.delete(ip);
        },
    };
}

/**
 * A TOTP code is six digits and three of them are valid at any moment, so
 * unlimited attempts would get in eventually. The overall limit is the real
 * ceiling: it holds even if the client address can be spoofed.
 */
export const adminLogins = createThrottle(
    { limit: 5, windowMs: 15 * MINUTE },
    { limit: 50, windowMs: 24 * 60 * MINUTE },
);

/**
 * Separate from the admin's, so players cannot lock the admin out. There is no overall
 * limit, or one person could lock every player out. The game server also limits per name.
 */
export const playerLogins = createThrottle({ limit: 10, windowMs: 15 * MINUTE });

export function clientIp(event: H3Event): string {
    // The last entry is the one our own proxy appended; earlier ones are the client's claim.
    return getRequestHeader(event, 'x-forwarded-for')?.split(',').pop()?.trim()
        || event.node.req.socket.remoteAddress
        || 'unknown';
}
