import type { CameraMove, Chart, Timing } from './aff';

/**
 * How a chart moves: scroll speed per timing group, camera, and the scene controls.
 * Only numbers, no drawing. The behaviour was checked against the ArcCreate editor.
 */

const clamp01 = (p: number) => Math.min(1, Math.max(0, p));

/** Index of the last item with `t` at or before the time, or -1. */
function lastAt(items: { t: number }[], t: number): number {
    let low = 0;
    let high = items.length;
    while (low < high) {
        const middle = (low + high) >> 1;
        if (items[middle]!.t <= t) low = middle + 1;
        else high = middle;
    }
    return low - 1;
}

/**
 * Where the scroll stands at a time. One unit is one ms at the base BPM, so a note at twice that
 * BPM is twice as far away. It stands still at BPM 0 and goes back at a negative BPM.
 */
export function scrollOf(timings: Timing[], baseBpm: number): (t: number) => number {
    if (!timings.length) return (t) => t;
    const start: number[] = [timings[0]!.t * (timings[0]!.bpm / baseBpm)];
    for (let i = 1; i < timings.length; i++) {
        start[i] = start[i - 1]! + (timings[i]!.t - timings[i - 1]!.t) * (timings[i - 1]!.bpm / baseBpm);
    }
    return (t) => {
        const i = Math.max(0, lastAt(timings, t));
        return start[i]! + (t - timings[i]!.t) * (timings[i]!.bpm / baseBpm);
    };
}

interface Key { t: number; duration: number; to: number }

/** A value that moves in a straight line to each key, starting from where it is at that moment. */
export function ramp(keys: Key[], initial: number): (t: number) => number {
    const from: number[] = [];
    const value = (i: number, t: number): number => {
        if (i < 0) return initial;
        const { t: start, duration, to } = keys[i]!;
        return duration > 0 ? from[i]! + (to - from[i]!) * clamp01((t - start) / duration) : to;
    };
    keys.forEach((key, i) => (from[i] = value(i - 1, key.t)));
    return (t) => value(lastAt(keys, t), t);
}

const EASE: Record<string, (p: number) => number> = {
    qi: (p) => p ** 3,
    qo: (p) => (p - 1) ** 3 + 1,
    s: (p) => 3 * (1 - p) * p * p + p ** 3,
};

export interface CameraOffset { x: number; y: number; z: number; rx: number; ry: number; rz: number }

/** Camera moves add up until a `reset` puts the camera back. Distances are in scene units, turns in degrees. */
export function cameraAt(moves: CameraMove[], t: number): CameraOffset {
    let sum: CameraOffset = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0 };
    for (const m of moves) {
        if (m.t > t) break;
        if (m.easing === 'reset') sum = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0 };
        const linear = m.duration > 0 ? clamp01((t - m.t) / m.duration) : 1;
        const p = (EASE[m.easing] ?? ((v) => v))(linear);
        sum.x += (m.x * p) / 100;
        sum.y += (m.y * p) / 100;
        sum.z += (m.z * p) / 100;
        sum.rx += m.rx * p;
        sum.ry += m.ry * p;
        sum.rz += m.rz * p;
    }
    return sum;
}

/** The game counts in seconds here, but charts made in ArcCreate carry ms. No real fade lasts 10 seconds. */
const toMs = (value: number) => (value < 10 ? value * 1000 : value);

/** `trackhide` and `trackshow` have no length of their own. One second is a guess. */
const TRACK_FADE = 1000;

export interface SceneMotion {
    /** How visible the track is, 0 to 1. */
    track(t: number): number;
    /** How dark the background is, 0 to 1. */
    dark(t: number): number;
    /** How far the extra lanes are out, 0 to 1. */
    lanes(t: number): number;
    /** How far the camera has moved back for them, 0 to 1. */
    wide(t: number): number;
    /** Red lines across the background. `height` is from -1 (bottom of the screen) to 1. */
    redLines(t: number): { height: number; opacity: number }[];
}

export function sceneMotion(chart: Chart): SceneMotion {
    const of = (type: string) => chart.scene.filter((e) => e.type === type);
    const track = chart.scene.flatMap((e): Key[] => {
        if (e.type === 'trackdisplay') return [{ t: e.t, duration: toMs(e.args[0] ?? 0), to: clamp01((e.args[1] ?? 255) / 255) }];
        if (e.type === 'trackhide') return [{ t: e.t, duration: TRACK_FADE, to: 0 }];
        if (e.type === 'trackshow') return [{ t: e.t, duration: TRACK_FADE, to: 1 }];
        return [];
    });
    const widen = (type: string) => ramp(of(type).map((e) => ({ t: e.t, duration: e.args[0] ?? 0, to: e.args[1] ?? 0 })), 0);
    const reds = of('redline').map((e, i) => ({
        t: e.t,
        duration: Math.max(1, toMs(e.args[0] ?? 0)),
        // The game picks a random height. This one stays the same each time the chart is played.
        height: ((Math.imul(e.t + i * 7919, 2654435761) >>> 0) / 2 ** 32) * 1.25 - 0.75,
    }));
    return {
        track: ramp(track, 1),
        dark: ramp(track.map((k) => ({ t: k.t, duration: 250, to: k.to === 1 ? 0 : 1 })), 0),
        lanes: widen('enwidenlanes'),
        wide: widen('enwidencamera'),
        redLines: (t) =>
            reds
                .filter((r) => r.t <= t && t < r.t + r.duration)
                .map((r) => {
                    const flicker = Math.floor(t / 50) % 2 ? 1 : 0.6;
                    return { height: r.height, opacity: Math.min(1, (t - r.t) / 80) * flicker };
                }),
    };
}

/** Whether the chart does anything besides a steady scroll. */
export function hasEffects(chart: Chart): boolean {
    return (
        chart.scene.length > 0 ||
        chart.camera.length > 0 ||
        chart.arcs.some((a) => a.designant) ||
        chart.groups.some((g) => g.noinput || g.hides.length || g.angleX || g.angleY || g.fadingHolds) ||
        new Set(chart.groups.flatMap((g) => g.timings.map((t) => t.bpm))).size > 1
    );
}

export function isHidden(hides: { t: number; hidden: boolean }[], t: number): boolean {
    return hides[lastAt(hides, t)]?.hidden ?? false;
}

/** BPM that is used for most of the chart. */
export function mainBpm(chart: Chart): number {
    const time = new Map<number, number>();
    chart.timings.forEach(({ t, bpm }, i) => {
        if (bpm >= 20 && bpm <= 1000) time.set(bpm, (time.get(bpm) ?? 0) + Math.max(0, (chart.timings[i + 1]?.t ?? chart.end) - t));
    });
    return [...time].sort((p, q) => q[1] - p[1])[0]?.[0] ?? 120;
}

/** Bar lines as the game draws them: at every timing, whatever its BPM, except for jumps. */
export function scrolledBars(chart: Chart): number[] {
    const bars: number[] = [];
    chart.timings.forEach(({ t, bpm, beats }, i) => {
        if (bpm > 10_000) return;
        const until = chart.timings[i + 1]?.t ?? chart.end + 1;
        const length = Math.max(1, (60_000 / Math.abs(bpm)) * Math.abs(beats) || Infinity);
        for (let at = t; at < until; at += length) bars.push(at);
    });
    return bars;
}

/** Names of the effects that are at work at a time, for people who check a chart. */
export function effectsAt(chart: Chart, motion: SceneMotion, baseBpm: number, t: number): string[] {
    const names: string[] = [];
    const bpm = chart.timings[Math.max(0, lastAt(chart.timings, t))]?.bpm ?? baseBpm;
    const scroll = Math.round((bpm / baseBpm) * 100) / 100;
    if (scroll !== 1) names.push(`Scroll ${scroll}×`);
    if (Object.values(cameraAt(chart.camera, t)).some((v) => Math.abs(v) > 0.01)) names.push('Camera');
    if (motion.track(t) < 0.99) names.push('Track hidden');
    if (motion.lanes(t) > 0.01) names.push('Extra lanes');
    if (motion.wide(t) > 0.01) names.push('Wide camera');
    if (motion.redLines(t).length) names.push('Red lines');
    if (chart.groups.some((g) => isHidden(g.hides, t))) names.push('Hidden notes');
    return names;
}

/** When camera moves and scene controls begin. Events that follow each other closely count as one. */
export function effectStarts(chart: Chart): number[] {
    const moves = chart.camera.filter((m) => m.easing === 'reset' || m.x || m.y || m.z || m.rx || m.ry || m.rz);
    const times = [...moves, ...chart.scene, ...chart.groups.flatMap((g) => g.hides)].map((e) => e.t).sort((p, q) => p - q);
    return times.filter((t, i) => !i || t - times[i - 1]! > 1000);
}
