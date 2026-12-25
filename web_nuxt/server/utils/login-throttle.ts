/**
 * A TOTP code is six digits and three of them are valid at any moment, so
 * unlimited attempts would get in eventually. Counts live in memory: a restart
 * clears them, which is also the way out if someone locks the admin out.
 */
const PER_IP = { limit: 5, windowMs: 15 * 60 * 1000 };
// The real ceiling: it holds even if the client address can be spoofed.
const OVERALL = { limit: 50, windowMs: 24 * 60 * 60 * 1000 };

const failuresByIp = new Map<string, number[]>();
let failures: number[] = [];

const recent = (times: number[], windowMs: number) => times.filter((t) => Date.now() - t < windowMs);

export function isLoginBlocked(ip: string): boolean {
    failures = recent(failures, OVERALL.windowMs);
    const own = recent(failuresByIp.get(ip) ?? [], PER_IP.windowMs);
    if (own.length) failuresByIp.set(ip, own);
    else failuresByIp.delete(ip);
    return own.length >= PER_IP.limit || failures.length >= OVERALL.limit;
}

export function recordLoginFailure(ip: string): void {
    failures.push(Date.now());
    failuresByIp.set(ip, [...(failuresByIp.get(ip) ?? []), Date.now()]);
}

export function clearLoginFailures(ip: string): void {
    failuresByIp.delete(ip);
}
