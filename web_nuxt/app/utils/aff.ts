/**
 * Reads a chart file (.aff). Positions are in lanes: 0 is the left edge of lane 1 and 4 the right
 * edge of lane 4, so the extended lanes reach below 0 and above 4.
 *
 * The approach follows ArcaeaChartRender (Akiba Arisa, 616 SB License).
 */

/** `group` is the timing group of a note, an index in `Chart.groups`. */
export interface Tap { t: number; x: number; group: number }
export interface Hold { t1: number; t2: number; x: number; group: number }
export interface Arc {
    t1: number; t2: number;
    x1: number; x2: number;
    y1: number; y2: number;
    easing: string;
    color: number;
    /** A trace line: it is not hit itself, it only carries arc taps. */
    trace: boolean;
    /** `designant`: a red line with red arc taps. It is decoration and is not played. */
    designant: boolean;
    taps: { t: number; width: number }[];
    group: number;
}
export interface Timing { t: number; bpm: number; beats: number }
/** Notes that scroll together. Group 0 holds everything outside a `timinggroup`. */
export interface Group {
    timings: Timing[];
    /** Decoration: these notes are not played. */
    noinput: boolean;
    fadingHolds: boolean;
    /** Direction the notes come from, in degrees. */
    angleX: number;
    angleY: number;
    /** `hidegroup` switches. */
    hides: { t: number; hidden: boolean }[];
}
/** A `scenecontrol` other than `hidegroup`. */
export interface SceneEvent { t: number; type: string; args: number[] }
export interface CameraMove {
    t: number; duration: number;
    x: number; y: number; z: number;
    rx: number; ry: number; rz: number;
    easing: string;
}
export interface Chart {
    taps: Tap[]; holds: Hold[]; arcs: Arc[];
    /** Timings of group 0. */
    timings: Timing[];
    groups: Group[];
    scene: SceneEvent[];
    camera: CameraMove[];
    /** Time in the music at the start of the chart, in ms. */
    offset: number;
    /** `TimingPointDensityFactor`: how much more often holds and arcs are judged. */
    density: number;
    end: number;
}

/** Arc coordinates run from 0 (between lanes 1 and 2) to 1 (between lanes 3 and 4). */
const fromArcX = (x: number) => 2 * x + 1;

/** Left edge of a floor note. A whole number names a lane, a decimal one is a middle in arc coordinates. */
const fromLane = (lane: string) => (lane.includes('.') ? fromArcX(Number(lane)) - 0.5 : Number(lane) - 1);

/** Group options are joined with `_`, and angles are in tenths of a degree: `noinput_anglex600`. */
function newGroup(options: string): Group {
    const angle = (name: string) => Number(options.match(new RegExp(`${name}(-?[\\d.]+)`))?.[1] ?? 0) / 10;
    return {
        timings: [],
        noinput: options.includes('noinput'),
        fadingHolds: options.includes('fadingholds'),
        angleX: angle('anglex'),
        angleY: angle('angley'),
        hides: [],
    };
}

export function parseAff(text: string): Chart {
    const main = newGroup('');
    const chart: Chart = { taps: [], holds: [], arcs: [], timings: main.timings, groups: [main], scene: [], camera: [], offset: 0, density: 1, end: 0 };
    chart.offset = Number(text.match(/^\s*AudioOffset:\s*(-?\d+)/m)?.[1] ?? 0);
    chart.density = Number(text.match(/^\s*TimingPointDensityFactor:\s*([\d.]+)/m)?.[1]) || 1;
    let group = 0;

    for (const raw of text.split('\n')) {
        const line = raw.replace(/\s+/g, '');
        if (line.startsWith('}')) {
            group = 0;
            continue;
        }
        const match = line.match(/^([a-z]*)\(([^)]*)\)(.*)$/);
        if (!match) continue;
        const [, type, list, rest] = match as unknown as [string, string, string, string];
        const a = list.split(',');
        const n = (i: number) => Number(a[i]) || 0;
        const played = (t: number) => {
            if (!chart.groups[group]!.noinput) chart.end = Math.max(chart.end, t);
        };

        switch (type) {
            case '':
                chart.taps.push({ t: n(0), x: fromLane(a[1] ?? '1'), group });
                played(n(0));
                break;
            case 'hold':
                chart.holds.push({ t1: n(0), t2: n(1), x: fromLane(a[2] ?? '1'), group });
                played(n(1));
                break;
            case 'arc':
                chart.arcs.push({
                    t1: n(0), t2: n(1),
                    x1: fromArcX(n(2)), x2: fromArcX(n(3)),
                    easing: a[4] ?? 's',
                    y1: n(5), y2: n(6),
                    color: n(7),
                    trace: a[9] !== 'false',
                    designant: a[9] === 'designant',
                    taps: [...rest.matchAll(/arctap\(([^,)]+)(?:,([^)]+))?\)/g)].map((m) => ({ t: Number(m[1]), width: Number(m[2] ?? 1) || 1 })),
                    group,
                });
                if (a[9] !== 'designant') played(n(1));
                break;
            case 'timing':
                chart.groups[group]!.timings.push({ t: n(0), bpm: n(1), beats: n(2) });
                break;
            case 'timinggroup':
                group = chart.groups.push(newGroup(list)) - 1;
                break;
            case 'scenecontrol':
                if (a[1] === 'hidegroup') chart.groups[group]!.hides.push({ t: n(0), hidden: n(3) >= 0.5 });
                else chart.scene.push({ t: n(0), type: a[1] ?? '', args: a.slice(2).map((v) => Number(v) || 0) });
                break;
            case 'camera':
                chart.camera.push({ t: n(0), x: n(1), y: n(2), z: n(3), rx: n(4), ry: n(5), rz: n(6), easing: a[7] ?? 'l', duration: n(8) });
                break;
        }
    }
    for (const g of chart.groups) {
        g.timings.sort((p, q) => p.t - q.t);
        g.hides.sort((p, q) => p.t - q.t);
    }
    chart.scene.sort((p, q) => p.t - q.t);
    chart.camera.sort((p, q) => p.t - q.t || p.duration - q.duration);
    return chart;
}

/** The chart without decoration. Some charts stack walls of it over the real notes. */
export function playedNotes(chart: Chart): Chart {
    const played = (n: { group: number }) => !chart.groups[n.group]!.noinput;
    return { ...chart, taps: chart.taps.filter(played), holds: chart.holds.filter(played), arcs: chart.arcs.filter((a) => played(a) && !a.designant) };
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

/** A stretch of the chart with a steady beat. `bar` is the number of its first bar, counted from 1. */
export interface BeatSpan { from: number; until: number; bpm: number; beat: number; beats: number; bar: number }

/** The beat grid of the chart. Scroll tricks have no beat of their own, so the beat before them goes on. */
export function beatSpans(chart: Chart): BeatSpan[] {
    const spans: BeatSpan[] = [];
    chart.timings.forEach(({ t, bpm: signed, beats }, i) => {
        const bpm = Math.abs(signed);
        const last = spans[spans.length - 1];
        const next = chart.timings[i + 1]?.t ?? Infinity;
        const beat = 60_000 / bpm;
        if (bpm < 20 || bpm > 1000 || beats <= 0 || next - t < beat / 32) return;
        if (last) {
            last.until = t;
            const along = (t - last.from) / (last.beat * last.beats);
            const onGrid = Math.abs(along - Math.round(along)) * last.beat * last.beats < 2;
            if (last.bpm === bpm && last.beats === beats && onGrid) {
                last.until = Infinity;
                return;
            }
            spans.push({ from: t, until: Infinity, bpm, beat, beats, bar: last.bar + Math.max(1, Math.ceil(along - 0.02)) });
        } else {
            spans.push({ from: Math.min(t, 0), until: Infinity, bpm, beat, beats, bar: 1 });
        }
    });
    return spans.length ? spans : [{ from: 0, until: Infinity, bpm: 120, beat: 500, beats: 4, bar: 1 }];
}

export const spanAt = (spans: BeatSpan[], t: number) => spans.findLast((s) => s.from <= t) ?? spans[0]!;

/** The next (`way` 1) or previous (-1) grid line from a time, with `divisor` lines per beat. */
export function stepBeat(spans: BeatSpan[], t: number, divisor: number, way: 1 | -1): number {
    const slack = 1; // ms, so that a rounded time does not stop on its own line
    const span = spanAt(spans, way > 0 ? t + slack : t - slack);
    const step = span.beat / divisor;
    if (way > 0) return Math.min(span.until, span.from + (Math.floor((t + slack - span.from) / step) + 1) * step);
    return Math.max(0, span.from + Math.floor((t - slack - span.from) / step) * step);
}

/** Every grid line of the chart. `level` is 0 for a beat and 1 for a part of a beat. */
export function gridLines(chart: Chart, spans: BeatSpan[], divisor: number): { t: number; level: 0 | 1 }[] {
    const lines: { t: number; level: 0 | 1 }[] = [];
    for (const { from, until, beat } of spans) {
        for (let i = 0; ; i++) {
            const t = from + (i * beat) / divisor;
            if (t >= until - 1 || t > chart.end) break;
            lines.push({ t, level: i % divisor ? 1 : 0 });
        }
    }
    return lines;
}
