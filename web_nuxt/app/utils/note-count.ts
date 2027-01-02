import { playedNotes, type Arc, type Chart, type Timing } from './aff.ts';

/** Two arcs are joined when the end of one and the start of the other are this close: ms, lanes, height. */
const JOIN_MS = 9;
const JOIN_X = 0.2;
const JOIN_Y = 0.01;

/**
 * Times at which a hold or an arc counts as a note: every half beat, or every beat from 255 BPM on, with
 * the BPM it starts at. The start only counts for an arc that carries on from another one. When nothing
 * would be left, or while the BPM is zero, it counts once, in the middle.
 */
function longNote(t1: number, t2: number, bpm: number, density: number, joined: boolean): number[] {
    if (t2 <= t1) return [];
    const step = 60_000 / Math.abs(bpm) / (Math.abs(bpm) >= 255 ? 1 : 2) / density;
    const total = bpm ? Math.trunc((t2 - t1) / step) : 0;
    const first = joined ? 0 : 1;
    if (total <= first) return [Math.trunc((t1 + t2) / 2)];
    return Array.from({ length: total - first }, (_, i) => Math.trunc(t1 + (first + i) * step));
}

const bpmAt = (timings: Timing[], t: number) => (timings.findLast((x) => x.t <= t) ?? timings[0])?.bpm ?? 0;

/**
 * Time of every note the game counts, in order, so its length is the full combo. The rules were fitted to
 * the note counts of the Arcaea wiki and to scores on this server, and may miss by a note on some charts.
 */
export function noteTimes(chart: Chart): number[] {
    const { taps, holds, arcs } = playedNotes(chart);
    const count = (n: { t1: number; t2: number; group: number }, joined: boolean) =>
        longNote(n.t1, n.t2, bpmAt(chart.groups[n.group]!.timings, n.t1), chart.density, joined);

    // An arc can also carry on from one that is only decoration, and from one of the other colour.
    const ends = new Map<number, Arc[]>();
    for (const a of chart.arcs) {
        if (a.trace) continue;
        const list = ends.get(a.t2);
        if (list) list.push(a);
        else ends.set(a.t2, [a]);
    }
    const joined = (a: Arc) => {
        for (let t = a.t1 - JOIN_MS; t <= a.t1 + JOIN_MS; t++) {
            if (ends.get(t)?.some((b) => b !== a && Math.abs(b.x2 - a.x1) < JOIN_X && Math.abs(b.y2 - a.y1) < JOIN_Y)) return true;
        }
        return false;
    };

    return [
        ...taps.map((n) => n.t),
        ...holds.flatMap((h) => count(h, false)),
        ...arcs.flatMap((a) => (a.trace ? a.taps.map((n) => n.t) : count(a, joined(a)))),
    ].sort((p, q) => p - q);
}
