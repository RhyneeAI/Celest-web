const UNITS: [number, string][] = [
  [1e9, 'B'],
  [1e6, 'M'],
  [1e3, 'K'],
];

/** `99,999`, and from six digits on `103.3K`, `93.2M` or `1.5B`. Cut, not rounded, so it never shows more than there is. */
export function formatCount(n: number): string {
  const unit = n >= 100_000 && UNITS.find(([size]) => n >= size);
  if (!unit) return n.toLocaleString('en-US');
  return `${Math.floor(n / (unit[0] / 10)) / 10}${unit[1]}`;
}
