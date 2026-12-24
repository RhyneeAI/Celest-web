/** Sortable value of a printed level: "10+" -> 10.5. Unrated ("?", "0") -> 0. */
export function levelValue(level: string | number | null | undefined): number {
    const n = parseInt(String(level ?? ''), 10);
    if (!Number.isFinite(n) || n <= 0) return 0;
    return String(level).endsWith('+') ? n + 0.5 : n;
}
