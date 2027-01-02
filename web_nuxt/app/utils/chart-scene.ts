import * as THREE from 'three';
import { arcAt, barLines, type Arc, type Chart } from './aff';
import { cameraAt, isHidden, sceneMotion, scrolledBars, scrollOf } from './chart-motion';

/**
 * A chart as a 3D playfield. Each frame looks up what is on the track at that time and writes it
 * into a few big meshes. Every timing group scrolls on its own, so the notes cannot simply be
 * placed once and slid forward together, and some charts have hundreds of groups.
 *
 * Sizes follow the game: a lane is 4.25 wide, the floor is y = 0, the judgement line is z = 0,
 * and the sky line is y = 5.5. Notes come from z = -100.
 */

const LANE = 4.25;
const SKY = 5.5;
const FAR = -100;
const BEHIND = 53.5;
/** Notes fade in over this distance. */
const FADE = 20;
const CAMERA = { y: 9, z: 9, tilt: 26.565 };
const DARK = new THREE.Color('#030309');
const TAP_DEPTH = 2;
const ARCTAP = { width: LANE * 0.9, height: 0.6, depth: 1.1 };

const color = (hex: string) => new THREE.Color(hex);
const ARC_COLORS = ['#35c3e8', '#f074c0', '#5fe08a'].map(color);
const COLOR = {
    white: color('#ffffff'), black: color('#000000'), trace: color('#b9a5dd'), other: color('#9a99a8'),
    track: color('#2a2e52'), outside: color('#1a1d32'), lane: color('#57548a'), edge: color('#9a8fd0'),
    line: color('#fffafa'), sky: color('#d8c8ff'), beat: color('#e6b45c'), part: color('#8d7bd0'), red: color('#ff2438'),
    tapTop: color('#f4e4ff'), tapFront: color('#c79bf0'), tapSide: color('#9b5fd0'),
    designant: color('#ff3d63'), redTop: color('#ffc2cd'), redFront: color('#ff6f8a'), redSide: color('#b3203f'),
};
const arcColor = (arc: Arc) => (arc.designant ? COLOR.designant : arc.trace ? COLOR.trace : ARC_COLORS[arc.color] ?? COLOR.other);

/** Lane units (0 is the left edge of lane 1, 4 the right edge of lane 4) to the scene. */
const worldX = (lane: number) => (lane - 2) * LANE;
const worldY = (height: number) => 1 + 4.5 * height;

/** Lets a material fade with the distance a note has left, which differs from its depth when notes come from the side. */
function fadeWithDistance(shader: { vertexShader: string; fragmentShader: string }) {
    shader.vertexShader = `attribute float distance_;\nvarying float vDistance;\n${shader.vertexShader}`
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvDistance = distance_;');
    shader.fragmentShader = `varying float vDistance;\n${shader.fragmentShader}`
        .replace('#include <color_fragment>', `#include <color_fragment>
            diffuseColor.a *= clamp((vDistance <= 0.0 ? vDistance - (${FAR.toFixed(1)}) : ${BEHIND.toFixed(1)} - vDistance) / ${FADE.toFixed(1)}, 0.0, 1.0);`);
}

export interface ChartScene {
    /** Draws the chart at a time in ms. */
    render(time: number): void;
    /** How far notes travel, in units per ms at the base BPM. The visible track is 100 units long. */
    setSpeed(unitsPerMs: number): void;
    /** Without effects the chart scrolls at one speed and the camera stands still. */
    setEffects(on: boolean): void;
    /** Extra lines on the track, for the beat grid. */
    setGrid(lines: { t: number; level: 0 | 1 }[]): void;
    resize(width: number, height: number): void;
    dispose(): void;
}

/** A mesh of loose four-cornered faces that is written again for each frame. */
class Faces {
    readonly mesh: THREE.Mesh;
    private room = 0;
    private count = 0;
    private positions = new Float32Array(0);
    private colors = new Float32Array(0);
    private distances = new Float32Array(0);

    constructor(material: THREE.Material, order: number) {
        this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
        this.mesh.renderOrder = order;
        this.mesh.frustumCulled = false;
        this.grow(256);
    }

    /** Buffers on the graphics card have a fixed size, so a full mesh gets new ones. */
    private grow(room: number) {
        const copy = (old: Float32Array, size: number) => {
            const wider = new Float32Array(size);
            wider.set(old);
            return wider;
        };
        this.room = room;
        this.positions = copy(this.positions, room * 12);
        this.colors = copy(this.colors, room * 16);
        this.distances = copy(this.distances, room * 4);
        const uv = new Float32Array(room * 8);
        const index = new Uint32Array(room * 6);
        for (let i = 0; i < room; i++) {
            uv.set([0, 0, 1, 0, 1, 1, 0, 1], i * 8);
            index.set([0, 1, 2, 0, 2, 3].map((v) => v + i * 4), i * 6);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(this.positions, 3).setUsage(THREE.DynamicDrawUsage));
        g.setAttribute('color', new THREE.BufferAttribute(this.colors, 4).setUsage(THREE.DynamicDrawUsage));
        g.setAttribute('distance_', new THREE.BufferAttribute(this.distances, 1).setUsage(THREE.DynamicDrawUsage));
        g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
        g.setIndex(new THREE.BufferAttribute(index, 1));
        this.mesh.geometry.dispose();
        this.mesh.geometry = g;
    }

    start() {
        this.count = 0;
    }

    private corner(i: number, x: number, y: number, z: number, distance: number, c: THREE.Color, alpha: number) {
        this.positions[i * 3] = x;
        this.positions[i * 3 + 1] = y;
        this.positions[i * 3 + 2] = z;
        this.colors[i * 4] = c.r;
        this.colors[i * 4 + 1] = c.g;
        this.colors[i * 4 + 2] = c.b;
        this.colors[i * 4 + 3] = alpha;
        this.distances[i] = distance;
    }

    /** Corners 1 and 2 are at distance `near`, 3 and 4 at `far`. Corners 2 and 3 can have a color of their own. */
    add(
        x1: number, y1: number, z1: number, x2: number, y2: number, z2: number,
        x3: number, y3: number, z3: number, x4: number, y4: number, z4: number,
        near: number, far: number, c: THREE.Color, alpha: number, c2 = c,
    ) {
        if (this.count === this.room) this.grow(this.room * 2);
        const i = this.count++ * 4;
        this.corner(i, x1, y1, z1, near, c, alpha);
        this.corner(i + 1, x2, y2, z2, near, c2, alpha);
        this.corner(i + 2, x3, y3, z3, far, c2, alpha);
        this.corner(i + 3, x4, y4, z4, far, c, alpha);
    }

    /** A face that lies flat, from `near` to `far` in depth. */
    flat(left: number, right: number, y: number, near: number, far: number, c: THREE.Color, alpha: number, distance?: number) {
        this.add(left, y, near, right, y, near, right, y, far, left, y, far, distance ?? near, distance ?? far, c, alpha);
    }

    finish() {
        const g = this.mesh.geometry;
        for (const [name, size] of [['position', 12], ['color', 16], ['distance_', 4]] as const) {
            const attribute = g.getAttribute(name) as THREE.BufferAttribute;
            attribute.clearUpdateRanges();
            attribute.addUpdateRange(0, this.count * size);
            attribute.needsUpdate = true;
        }
        g.setDrawRange(0, this.count * 6);
        this.mesh.visible = this.count > 0;
    }
}

interface Path {
    arc: Arc;
    /** Points along the arc: time, place on the scroll, and position in the scene. */
    t: Float64Array; at: Float64Array; x: Float32Array; y: Float32Array;
    low: number; high: number;
    /** No other arc leads into this one. */
    head: boolean;
}
/** The notes of a chart with their place on the scroll. Made once with effects and once without. */
interface Layout {
    groups: { scroll: (t: number) => number; dx: number; dy: number; dz: number; noinput: boolean; fadingHolds: boolean; hides: { t: number; hidden: boolean }[] }[];
    taps: { t: number; at: number; x: number; group: number }[];
    holds: { t1: number; t2: number; from: number; to: number; x: number; group: number }[];
    skyTaps: { t: number; at: number; x: number; y: number; width: number; red: boolean; group: number }[];
    paths: Path[];
    bars: number[];
}

function layOut(chart: Chart, effects: boolean, baseBpm: number): Layout {
    const groups = chart.groups.map((g) => {
        const ax = THREE.MathUtils.degToRad(effects ? 90 - g.angleX : 90);
        const ay = THREE.MathUtils.degToRad(effects ? g.angleY : 0);
        return {
            scroll: effects ? scrollOf(g.timings, baseBpm) : (t: number) => t,
            dx: -Math.sin(ax) * Math.sin(ay), dy: -Math.cos(ax), dz: Math.sin(ax) * Math.cos(ay),
            noinput: g.noinput, fadingHolds: effects && g.fadingHolds, hides: effects ? g.hides : [],
        };
    });
    const shown = (n: { group: number }) => effects || !chart.groups[n.group]!.noinput;
    const arcs = chart.arcs.filter((a) => shown(a) && (effects || !a.designant));
    const ends = new Set(arcs.filter((a) => !a.trace).map((a) => `${a.t2} ${a.x2.toFixed(2)} ${a.y2.toFixed(2)}`));

    const paths = arcs.map((arc): Path => {
        const { scroll } = groups[arc.group]!;
        const length = arc.t2 - arc.t1;
        const steady = !effects || !chart.groups[arc.group]!.timings.some((v) => v.t > arc.t1 && v.t < arc.t2);
        const steps = length <= 0 || (arc.easing === 's' && steady) ? 1 : Math.min(600, Math.max(4, Math.ceil(length / 35)));
        const path: Path = {
            arc, low: Infinity, high: -Infinity,
            t: new Float64Array(steps + 1), at: new Float64Array(steps + 1), x: new Float32Array(steps + 1), y: new Float32Array(steps + 1),
            head: !arc.trace && !ends.has(`${arc.t1} ${arc.x1.toFixed(2)} ${arc.y1.toFixed(2)}`),
        };
        for (let i = 0; i <= steps; i++) {
            const t = arc.t1 + (length * i) / steps;
            // An arc without length is a jump, so its second point is its own end.
            const at = length > 0 ? arcAt(arc, t) : i ? { x: arc.x2, y: arc.y2 } : { x: arc.x1, y: arc.y1 };
            path.t[i] = t;
            path.at[i] = scroll(t);
            path.x[i] = worldX(at.x);
            path.y[i] = worldY(at.y);
            path.low = Math.min(path.low, path.at[i]!);
            path.high = Math.max(path.high, path.at[i]!);
        }
        return path;
    });
    return {
        groups,
        paths,
        taps: chart.taps.filter(shown).map((n) => ({ ...n, at: groups[n.group]!.scroll(n.t) })),
        holds: chart.holds.filter(shown).map((n) => ({ ...n, from: groups[n.group]!.scroll(n.t1), to: groups[n.group]!.scroll(n.t2) })),
        skyTaps: arcs.flatMap((arc) => arc.taps.map((tap) => ({ ...tap, ...arcAt(arc, tap.t), at: groups[arc.group]!.scroll(tap.t), red: arc.designant, group: arc.group }))),
        bars: (effects ? scrolledBars(chart) : barLines(chart)).map((t) => groups[0]!.scroll(t)),
    };
}

export async function createChartScene(canvas: HTMLCanvasElement, chart: Chart, baseBpm: number): Promise<ChartScene> {
    const loader = new THREE.TextureLoader();
    const [noteTexture, holdTexture] = await Promise.all([loader.loadAsync('/arts/note.png'), loader.loadAsync('/arts/note_hold.png')]);
    for (const texture of [noteTexture, holdTexture]) texture.colorSpace = THREE.SRGBColorSpace;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.5, 600);
    scene.add(camera);

    const meshes: Faces[] = [];
    /** Flat things are drawn in `order` and do not hide each other by depth. */
    const faces = (order: number, options: THREE.MeshBasicMaterialParameters = {}, parent: THREE.Object3D = scene) => {
        const material = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexColors: true, ...options });
        material.onBeforeCompile = fadeWithDistance;
        const made = new Faces(material, order);
        parent.add(made.mesh);
        meshes.push(made);
        return made;
    };
    const redLines = faces(0, { depthTest: false }, camera);
    const track = faces(1);
    const holds = faces(2, { map: holdTexture });
    const taps = faces(3, { map: noteTexture });
    const shadows = faces(4);
    const thin = faces(5);
    const solid = faces(6, { depthWrite: true });
    const lines = faces(7);

    // Rings where the fingers hold an arc right now.
    const ringShape = new THREE.RingGeometry(0.75, 1.15, 32);
    const rings = Array.from({ length: 6 }, () => {
        const mesh = new THREE.Mesh(ringShape, new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, side: THREE.DoubleSide }));
        mesh.renderOrder = 8;
        scene.add(mesh);
        return mesh;
    });

    const motion = sceneMotion(chart);
    const layouts: { on?: Layout; off?: Layout } = {};
    let effects = true;
    let layout!: Layout;
    let grid: { t: number; level: 0 | 1 }[] = [];
    let gridAt: number[] = [];
    let speed = 0.1;

    const played = [...chart.taps, ...chart.holds].filter((n) => !chart.groups[n.group]!.noinput);
    const left = Math.floor(Math.min(0, ...new Set(played.map((n) => n.x))));
    const right = Math.ceil(Math.max(4, ...new Set(played.map((n) => n.x + 1))));
    /** Without the effects, lanes that notes use are always there. */
    const range = () => (effects ? ([0, 4] as const) : ([left, right] as const));

    function setEffects(on: boolean) {
        effects = on;
        layout = layouts[on ? 'on' : 'off'] ??= layOut(chart, on, baseBpm);
        setGrid(grid);
    }
    function setGrid(next: typeof grid) {
        grid = next;
        gridAt = grid.map((g) => layout.groups[0]!.scroll(g.t));
    }
    setEffects(true);

    /** A strip along the whole track that fades at the far end. */
    function strip(from: number, to: number, y: number, c: THREE.Color, alpha: number) {
        if (alpha <= 0) return;
        // In two parts, because the distance runs up to the line and down behind it.
        track.flat(from, to, y, 0, FAR, c, alpha);
        track.flat(from, to, y, BEHIND, 0, c, alpha, 0);
    }

    function drawTrack(time: number, now: number) {
        const shown = effects ? motion.track(time) : 1;
        const extra = effects ? motion.lanes(time) : 0;
        const wide = effects ? motion.wide(time) : 0;
        const [from, to] = range();
        if (from < 0 || to > 4) strip(worldX(from), worldX(to), 0, COLOR.outside, shown);
        strip(worldX(0), worldX(4), 0, COLOR.track, 0.9 * shown);
        for (let lane = from; lane <= to; lane++) {
            const edge = lane === 0 || lane === 4;
            const half = edge ? 0.09 * (1 - extra) + 0.04 * extra : 0.04;
            strip(worldX(lane) - half, worldX(lane) + half, 0, edge ? COLOR.lane.clone().lerp(COLOR.edge, 1 - extra) : COLOR.lane, shown);
        }
        if (extra > 0) {
            const y = -100 * (1 - extra);
            for (const [inner, outer] of [[0, -1], [4, 5]] as const) {
                strip(worldX(Math.min(inner, outer)), worldX(Math.max(inner, outer)), y, COLOR.track, shown * extra);
                strip(worldX(outer) - 0.09, worldX(outer) + 0.09, y, COLOR.edge, shown * extra);
            }
        }

        const middle = worldX((from + to) / 2);
        const half = ((to - from) / 2) * LANE * (1 + 0.5 * extra);
        const cross = (at: number, thickness: number, c: THREE.Color, alpha: number) => {
            const z = -(at - now) * speed;
            if (z < FAR || z > BEHIND || alpha <= 0) return;
            track.flat(middle - half, middle + half, 0.01, z + thickness / 2, z - thickness / 2, c, alpha, z);
        };
        for (let i = 0; i < grid.length; i++) {
            if (grid[i]!.level) cross(gridAt[i]!, 0.1, COLOR.part, 0.55 * shown);
            else cross(gridAt[i]!, 0.16, COLOR.beat, 0.8 * shown);
        }
        for (const at of layout.bars) cross(at, 0.15, COLOR.other, 0.7 * shown);

        const upright = (y: number, thickness: number, c: THREE.Color, alpha: number) =>
            lines.add(middle - half, y - thickness / 2, 0, middle + half, y - thickness / 2, 0, middle + half, y + thickness / 2, 0, middle - half, y + thickness / 2, 0, 0, 0, c, alpha);
        upright(0.05, 0.16, COLOR.line, 0.9 * shown);
        upright(SKY + 2.745 * wide, 0.06, COLOR.sky, 0.45);
    }

    function drawPath(path: Path, time: number, now: number) {
        const { arc } = path;
        const group = layout.groups[arc.group]!;
        if (time > arc.t2 || -(path.low - now) * speed < FAR || -(path.high - now) * speed > BEHIND) return;
        const half = arc.trace ? 0.12 : 0.9;
        const body = arc.trace ? thin : solid;
        const full = arc.trace ? 0.6 : 0.88;
        const top = arcColor(arc);
        const side = sides.get(top)!;
        const started = time > arc.t1;
        const flatGround = Math.abs(group.dy) < 1e-6;

        for (let i = 0; i < path.t.length - 1; i++) {
            if (path.t[i + 1]! <= time && arc.t2 > arc.t1) continue;
            let z1 = -(path.at[i]! - now) * speed;
            let z2 = -(path.at[i + 1]! - now) * speed;
            if (z1 === z2 && arc.t2 > arc.t1) continue; // the scroll stands still
            let x1 = path.x[i]!;
            let y1 = path.y[i]!;
            let x2 = path.x[i + 1]!;
            let y2 = path.y[i + 1]!;
            if (path.t[i]! < time) {
                // The part that was played is gone.
                const p = (time - path.t[i]!) / (path.t[i + 1]! - path.t[i]!);
                x1 += (x2 - x1) * p;
                y1 += (y2 - y1) * p;
                z1 = 0;
            }
            if ((z1 < FAR && z2 < FAR) || (z1 > BEHIND && z2 > BEHIND)) continue;
            // A jump in the scroll can put an end very far away. Cut it where the track ends.
            const cut = (z: number, x: number, y: number, otherZ: number, otherX: number, otherY: number): [number, number, number] => {
                const limit = z < FAR ? FAR : z > BEHIND ? BEHIND : z;
                if (limit === z) return [x, y, z];
                const p = (limit - z) / (otherZ - z);
                return [x + (otherX - x) * p, y + (otherY - y) * p, limit];
            };
            const a = cut(z1, x1, y1, z2, x2, y2);
            const b = cut(z2, x2, y2, z1, x1, y1);
            const ax = a[0] + group.dx * a[2];
            const ay = a[1] + group.dy * a[2];
            const az = group.dz * a[2];
            const bx = b[0] + group.dx * b[2];
            const by = b[1] + group.dy * b[2];
            const bz = group.dz * b[2];
            const low = half / 2;
            // Two faces that meet at the top, like a roof.
            body.add(ax - half, ay - low, az, ax, ay + low, az, bx, by + low, bz, bx - half, by - low, bz, a[2], b[2], side, full, top);
            body.add(ax + half, ay - low, az, ax, ay + low, az, bx, by + low, bz, bx + half, by - low, bz, a[2], b[2], side, full, top);
            if (!arc.trace && flatGround) {
                shadows.add(ax - half, 0.02, az, ax + half, 0.02, az, bx + half, 0.02, bz, bx - half, 0.02, bz, a[2], b[2], COLOR.black, 0.35);
            }
            if (!i && path.head && !started) {
                body.add(ax - half, ay - low, az, ax, ay + low, az, ax, ay + low, az, ax + half, ay - low, az, a[2], a[2], side, full, top);
                // A line down to the floor shows where a new arc begins.
                if (flatGround) thin.add(ax - 0.06, 0, az, ax + 0.06, 0, az, ax + 0.06, ay, az, ax - 0.06, ay, az, a[2], a[2], top, 0.6);
            }
        }
    }
    const sides = new Map([COLOR.trace, COLOR.designant, COLOR.other, ...ARC_COLORS].map((c) => [c, c.clone().multiplyScalar(0.55)]));

    function drawNotes(time: number, nows: number[], hidden: boolean[]) {
        for (const n of layout.holds) {
            if (hidden[n.group]) continue;
            const group = layout.groups[n.group]!;
            const now = nows[n.group]!;
            let z1 = -(n.from - now) * speed;
            let z2 = -(n.to - now) * speed;
            if (group.noinput) {
                // Nobody holds decoration. It passes the line with the scroll.
                if (z1 >= 0 && z2 >= 0) continue;
                z1 = Math.min(0, z1);
                z2 = Math.min(0, z2);
            } else {
                if (time >= n.t2) continue;
                if (time >= n.t1) z1 = 0;
            }
            if (z1 === z2 || (z1 < FAR && z2 < FAR) || (z1 > BEHIND && z2 > BEHIND)) continue;
            z1 = Math.min(BEHIND, Math.max(FAR, z1));
            z2 = Math.min(BEHIND, Math.max(FAR, z2));
            const alpha = 0.86 * (group.fadingHolds && time > n.t1 ? 1 - 0.5 * Math.min(1, (time - n.t1) / 500) : 1);
            const x1 = worldX(n.x + 0.5) + group.dx * z1;
            const x2 = worldX(n.x + 0.5) + group.dx * z2;
            const y1 = 0.02 + group.dy * z1;
            const y2 = 0.02 + group.dy * z2;
            const half = LANE * 0.47;
            holds.add(x1 - half, y1, group.dz * z1, x1 + half, y1, group.dz * z1, x2 + half, y2, group.dz * z2, x2 - half, y2, group.dz * z2, z1, z2, COLOR.white, alpha);
        }

        /** Depth of a note, or null when it is not on the track. */
        const depth = (n: { t: number; at: number; group: number }) => {
            if (hidden[n.group]) return null;
            const z = -(n.at - nows[n.group]!) * speed;
            const gone = layout.groups[n.group]!.noinput ? z > 0 : n.t <= time;
            return gone || z < FAR || z > BEHIND ? null : z;
        };
        for (const n of layout.taps) {
            const z = depth(n);
            if (z === null) continue;
            const { dx, dy, dz } = layout.groups[n.group]!;
            const x = worldX(n.x + 0.5) + dx * z;
            taps.flat(x - LANE * 0.47, x + LANE * 0.47, 0.03 + dy * z, dz * z + TAP_DEPTH / 2, dz * z - TAP_DEPTH / 2, COLOR.white, 1, z);
        }
        for (const n of layout.skyTaps) {
            const z = depth(n);
            if (z === null) continue;
            const { dx, dy, dz } = layout.groups[n.group]!;
            const half = (ARCTAP.width * n.width) / 2;
            const x = worldX(n.x) + dx * z;
            const y = worldY(n.y) + dy * z;
            const [l, r, b, t] = [x - half, x + half, y - ARCTAP.height / 2, y + ARCTAP.height / 2];
            const [f, k] = [dz * z + ARCTAP.depth / 2, dz * z - ARCTAP.depth / 2];
            solid.flat(l, r, t, f, k, n.red ? COLOR.redTop : COLOR.tapTop, 1, z);
            solid.add(l, b, f, r, b, f, r, t, f, l, t, f, z, z, n.red ? COLOR.redFront : COLOR.tapFront, 1);
            solid.add(l, b, k, l, b, f, l, t, f, l, t, k, z, z, n.red ? COLOR.redSide : COLOR.tapSide, 1);
            solid.add(r, b, k, r, b, f, r, t, f, r, t, k, z, z, n.red ? COLOR.redSide : COLOR.tapSide, 1);
            if (Math.abs(dy) < 1e-6) shadows.flat(l, r, 0.02, f, k, COLOR.black, 0.35, z);
        }
    }

    const turn = new THREE.Matrix4();
    const part = new THREE.Matrix4();
    const forward = new THREE.Vector3();
    const up = new THREE.Vector3();
    /** Camera moves are written for a mirrored x axis, so the directions are worked out there and flipped. */
    function placeCamera(time: number) {
        const wide = effects ? motion.wide(time) : 0;
        const offset = cameraAt(effects ? chart.camera : [], time);
        camera.position.set(offset.x, CAMERA.y + 4.5 * wide + offset.y, CAMERA.z + (camera.aspect > 1.6 ? 4.5 : 3) * wide + offset.z);
        const rad = THREE.MathUtils.degToRad;
        turn.makeRotationZ(rad(offset.rz))
            .multiply(part.makeRotationY(rad(180 - offset.rx)))
            .multiply(part.makeRotationX(rad(CAMERA.tilt - offset.ry)));
        forward.set(0, 0, 1).applyMatrix4(turn);
        up.set(0, 1, 0).applyMatrix4(turn);
        forward.x *= -1;
        up.x *= -1;
        part.makeBasis(new THREE.Vector3().crossVectors(forward, up), up, forward.negate());
        camera.quaternion.setFromRotationMatrix(part);
    }

    function drawRings(time: number, hidden: boolean[]) {
        let used = 0;
        for (const { arc } of layout.paths) {
            if (used === rings.length) break;
            if (arc.trace || arc.t1 > time || arc.t2 <= time || hidden[arc.group] || layout.groups[arc.group]!.noinput) continue;
            const at = arcAt(arc, time);
            const ring = rings[used++]!;
            ring.position.set(worldX(at.x), worldY(at.y), 0);
            ring.material.color.copy(arcColor(arc));
        }
        rings.forEach((ring, i) => (ring.visible = i < used));
    }

    return {
        setEffects,
        setGrid,
        setSpeed(unitsPerMs) {
            speed = unitsPerMs;
        },
        render(time) {
            const nows = layout.groups.map((g) => g.scroll(time));
            const hidden = layout.groups.map((g) => isHidden(g.hides, time));
            for (const mesh of meshes) mesh.start();
            placeCamera(time);
            drawTrack(time, nows[0]!);
            drawNotes(time, nows, hidden);
            for (const path of layout.paths) if (!hidden[path.arc.group]) drawPath(path, time, nows[path.arc.group]!);
            drawRings(time, hidden);
            if (effects) {
                const distance = 10;
                const high = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * distance;
                const wide = high * camera.aspect;
                for (const r of motion.redLines(time)) {
                    const y = r.height * high;
                    redLines.add(-wide, y - 0.02, -distance, wide, y - 0.02, -distance, wide, y + 0.02, -distance, -wide, y + 0.02, -distance, 0, 0, COLOR.red, 0.8 * r.opacity);
                }
            }
            // The picture of the song is an element behind the canvas, and the chart can make it dark.
            renderer.setClearColor(DARK, effects ? motion.dark(time) : 0);
            for (const mesh of meshes) mesh.finish();
            renderer.render(scene, camera);
        },
        resize(width, height) {
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
            renderer.setSize(width, height, false);
            camera.aspect = width / height;
            // Keep the whole track in view on narrow screens and with extra lanes, unless the camera moves back for them.
            const moves = effects && chart.scene.some((e) => e.type === 'enwidencamera');
            const halfTrack = (moves ? 2 * LANE : Math.max(-worldX(left), worldX(right))) + 2.2;
            const halfWidth = Math.max(halfTrack / Math.hypot(CAMERA.y, CAMERA.z), Math.tan(THREE.MathUtils.degToRad(25)) * camera.aspect);
            camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(halfWidth / camera.aspect));
            camera.updateProjectionMatrix();
        },
        dispose() {
            for (const { mesh } of meshes) {
                mesh.geometry.dispose();
                (mesh.material as THREE.Material).dispose();
            }
            for (const ring of rings) ring.material.dispose();
            ringShape.dispose();
            noteTexture.dispose();
            holdTexture.dispose();
            renderer.dispose();
        },
    };
}
