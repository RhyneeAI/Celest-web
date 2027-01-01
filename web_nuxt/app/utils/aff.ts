/**
 * Reads the parts of a chart file (.aff) that a still picture needs.
 * Positions are in lanes: 0 is the left edge of lane 1 and 4 the right edge of lane 4,
 * so the extended lanes reach below 0 and above 4.
 *
 * The approach follows ArcaeaChartRender (Akiba Arisa, 616 SB License).
 */

export interface Tap { t: number; x: number; muted: boolean }
export interface Hold { t1: number; t2: number; x: number; muted: boolean }
export interface Arc {
    t1: number; t2: number;
    x1: number; x2: number;
    y1: number; y2: number;
    easing: string;
    color: number;
    /** A trace line: it is not hit itself, it only carries arc taps. */
    trace: boolean;
    taps: { t: number; width: number }[];
    muted: boolean;
}
export interface Timing { t: number; bpm: number; beats: number }
export interface Chart { taps: Tap[]; holds: Hold[]; arcs: Arc[]; timings: Timing[]; end: number }

/** Arc coordinates run from 0 (between lanes 1 and 2) to 1 (between lanes 3 and 4). */
const fromArcX = (x: number) => 2 * x + 1;

/** Left edge of a floor note. A whole number names a lane, a decimal one is a middle in arc coordinates. */
const fromLane = (lane: string) => (lane.includes('.') ? fromArcX(Number(lane)) - 0.5 : Number(lane) - 1);

export function parseAff(text: string): Chart {
    const chart: Chart = { taps: [], holds: [], arcs: [], timings: [], end: 0 };
    let inGroup = false;
    let muted = false; // notes of a `noinput` group are decoration

    for (const raw of text.split('\n')) {
        const line = raw.replace(/\s+/g, '');
        if (line.startsWith('}')) {
            inGroup = muted = false;
            continue;
        }
        const match = line.match(/^([a-z]*)\(([^)]*)\)(.*)$/);
        if (!match) continue;
        const [, type, list, rest] = match as unknown as [string, string, string, string];
        const a = list.split(',');
        const n = (i: number) => Number(a[i]) || 0;

        switch (type) {
            case '':
                chart.taps.push({ t: n(0), x: fromLane(a[1] ?? '1'), muted });
                chart.end = Math.max(chart.end, n(0));
                break;
            case 'hold':
                chart.holds.push({ t1: n(0), t2: n(1), x: fromLane(a[2] ?? '1'), muted });
                chart.end = Math.max(chart.end, n(1));
                break;
            case 'arc':
                chart.arcs.push({
                    t1: n(0), t2: n(1),
                    x1: fromArcX(n(2)), x2: fromArcX(n(3)),
                    easing: a[4] ?? 's',
                    y1: n(5), y2: n(6),
                    color: n(7),
                    trace: a[9] !== 'false',
                    taps: [...rest.matchAll(/arctap\(([^,)]+)(?:,([^)]+))?\)/g)].map((m) => ({ t: Number(m[1]), width: Number(m[2] ?? 1) || 1 })),
                    muted,
                });
                if (!muted) chart.end = Math.max(chart.end, n(1));
                break;
            case 'timing':
                // The timings of a group only change how its own notes scroll.
                if (!inGroup) chart.timings.push({ t: n(0), bpm: n(1), beats: n(2) });
                break;
            case 'timinggroup':
                inGroup = true;
                muted = list.includes('noinput');
                break;
        }
    }
    chart.timings.sort((p, q) => p.t - q.t);
    return chart;
}

const sineIn = (p: number) => Math.sin((Math.PI / 2) * p);
const sineOut = (p: number) => 1 - Math.cos((Math.PI / 2) * p);
const linear = (p: number) => p;
const bezier = (p: number) => 3 * (1 - p) * p * p + p * p * p;

const EASING: Record<string, [x: (p: number) => number, y: (p: number) => number]> = {
    s: [linear, linear],
    b: [bezier, bezier],
    si: [sineIn, linear],
    so: [sineOut, linear],
    sisi: [sineIn, sineIn],
    soso: [sineOut, sineOut],
    siso: [sineIn, sineOut],
    sosi: [sineOut, sineIn],
};

/** Place of an arc at time `t`: x in lanes, y from 0 (floor) to 1 (sky). */
export function arcAt(arc: Arc, t: number): { x: number; y: number } {
    const p = arc.t2 > arc.t1 ? Math.min(1, Math.max(0, (t - arc.t1) / (arc.t2 - arc.t1))) : 0;
    const [fx, fy] = EASING[arc.easing] ?? EASING.s!;
    return { x: arc.x1 + (arc.x2 - arc.x1) * fx(p), y: arc.y1 + (arc.y2 - arc.y1) * fy(p) };
}

/** Bar lines. Stops and scroll tricks (zero, negative or extreme BPM) have no readable bars. */
export function barLines(chart: Chart): number[] {
    const bars: number[] = [];
    chart.timings.forEach(({ t, bpm, beats }, i) => {
        const until = Math.min(chart.timings[i + 1]?.t ?? Infinity, chart.end + 1);
        if (bpm < 20 || bpm > 1000 || beats <= 0) return;
        const length = (60_000 / bpm) * beats;
        for (let at = t; at < until - 1; at += length) bars.push(at);
    });
    return bars;
}

/** Length in ms of the bar that is used most, for cutting the chart into columns. */
export function mainBarLength(chart: Chart): number {
    const time = new Map<number, number>();
    chart.timings.forEach(({ t, bpm, beats }, i) => {
        if (bpm < 20 || bpm > 1000 || beats <= 0) return;
        const length = (60_000 / bpm) * beats;
        time.set(length, (time.get(length) ?? 0) + (chart.timings[i + 1]?.t ?? chart.end) - t);
    });
    return [...time].sort((p, q) => q[1] - p[1])[0]?.[0] ?? 2000;
}
