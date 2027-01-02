import { arcAt, barLines, mainBarLength, type Chart } from './aff';
import { clock } from './clock';

const LANE = 22; // px
const PX_PER_MS = 0.2;
const TARGET_HEIGHT = 560;
const NOTE_HEIGHT = 7;
const ARC_COLORS = ['#35c3e8', '#f074c0', '#5fe08a'];
/** The largest canvas that phones still accept. */
const MAX_PIXELS = 16_000_000;
const MAX_SIDE = 16_000;

export interface ChartSheet {
    /** Start of each column, in ms. */
    columns: number[];
    /** Size of a column in px. */
    width: number;
    height: number;
    paint(ctx: CanvasRenderingContext2D, column: number): void;
}

/** The chart cut into columns that read from bottom to top. `chart` has no decoration in it. */
export function chartSheet(chart: Chart, note: CanvasImageSource, hold: CanvasImageSource): ChartSheet {
    const bars = barLines(chart);
    const bar = mainBarLength(chart);
    const columnMs = bar * Math.max(1, Math.round(TARGET_HEIGHT / (bar * PX_PER_MS)));
    const columns = Array.from({ length: Math.ceil((chart.end + 1) / columnMs) }, (_, i) => i * columnMs);
    const height = Math.round(columnMs * PX_PER_MS);

    // Charts that use the extended lanes get a wider track.
    let low = -0.5;
    let high = 4.5;
    for (const n of [...chart.taps, ...chart.holds]) {
        low = Math.min(low, n.x);
        high = Math.max(high, n.x + 1);
    }
    low = Math.max(low, -4);
    high = Math.min(high, 8);
    const width = Math.round((high - low) * LANE);

    function paint(ctx: CanvasRenderingContext2D, column: number) {
        const from = columns[column]!;
        const to = from + columnMs;
        const margin = NOTE_HEIGHT / PX_PER_MS; // a note just below the cut still shows its top
        const X = (lane: number) => (lane - low) * LANE;
        const Y = (t: number) => height - (t - from) * PX_PER_MS;
        const inside = (t1: number, t2 = t1) => t2 >= from - margin && t1 <= to;

        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, width, height);
        ctx.clip();

        // Track
        ctx.fillStyle = '#242844';
        ctx.fillRect(X(0), 0, 4 * LANE, height);
        ctx.fillStyle = '#3f3c68';
        for (let lane = Math.ceil(low); lane <= high; lane++) ctx.fillRect(X(lane), 0, 1, height);
        ctx.fillStyle = '#9a99a8';
        for (const t of bars) if (t >= from && t < to) ctx.fillRect(X(0), Y(t) - 1, 4 * LANE, 1);

        ctx.globalAlpha = 0.9;
        for (const h of chart.holds) {
            if (!inside(h.t1, h.t2)) continue;
            ctx.drawImage(hold, X(h.x) + 1, Y(h.t2), LANE - 2, Math.max(1, (h.t2 - h.t1) * PX_PER_MS));
        }
        ctx.globalAlpha = 1;
        for (const n of chart.taps) {
            if (!inside(n.t)) continue;
            ctx.drawImage(note, X(n.x) + 1, Y(n.t) - NOTE_HEIGHT, LANE - 2, NOTE_HEIGHT);
        }

        // Arcs, then the traces over them, then the arc taps on top.
        ctx.lineCap = 'round';
        for (const trace of [false, true]) {
            for (const arc of chart.arcs) {
                if (arc.trace !== trace || !inside(arc.t1, arc.t2)) continue;
                const a = Math.max(arc.t1, from - margin);
                const b = Math.min(arc.t2, to);
                const middle = arcAt(arc, (a + b) / 2).y;
                ctx.globalAlpha = trace ? 0.7 : 0.45 + 0.45 * Math.min(1, Math.max(0, middle));
                ctx.strokeStyle = trace ? '#b9a5dd' : ARC_COLORS[arc.color] ?? '#9a99a8';
                ctx.lineWidth = trace ? 1 : 5;
                ctx.beginPath();
                const steps = Math.max(1, Math.ceil(((b - a) * PX_PER_MS) / 4));
                for (let s = 0; s <= steps; s++) {
                    const t = a + ((b - a) * s) / steps;
                    // An arc without length is a sideways jump, so its second point is its own end.
                    const x = arc.t1 === arc.t2 ? (s ? arc.x2 : arc.x1) : arcAt(arc, t).x;
                    ctx.lineTo(X(x), Y(t));
                }
                ctx.stroke();
            }
        }
        ctx.globalAlpha = 1;
        for (const arc of chart.arcs) {
            for (const tap of arc.taps) {
                if (!inside(tap.t)) continue;
                const w = LANE * tap.width;
                const x = X(arcAt(arc, tap.t).x) - w / 2;
                ctx.fillStyle = '#f2dcff';
                ctx.fillRect(x, Y(tap.t) - 5, w, 5);
                ctx.fillStyle = '#9b5fd0';
                ctx.fillRect(x, Y(tap.t) - 1.5, w, 1.5);
            }
        }
        ctx.restore();
    }

    return { columns, width, height, paint };
}

/** The whole sheet as one PNG, with a title above it. */
export async function sheetImage(sheet: ChartSheet, title: string, details: string): Promise<Blob> {
    const PAD = 24;
    const HEAD = 76;
    const cellWidth = sheet.width + 12;
    const cellHeight = sheet.height + 30;
    const count = sheet.columns.length;
    // About the shape of a screen, with the columns spread evenly over the rows.
    const rows = Math.max(1, Math.round(count / Math.sqrt((count * cellHeight * 1.6) / cellWidth)));
    const perRow = Math.ceil(count / rows);
    const width = PAD * 2 + Math.max(perRow * cellWidth - 12, 480);
    const height = PAD * 2 + HEAD + rows * cellHeight;
    const scale = Math.min(2, MAX_SIDE / Math.max(width, height), Math.sqrt(MAX_PIXELS / (width * height)));

    const canvas = document.createElement('canvas');
    canvas.width = Math.floor(width * scale);
    canvas.height = Math.floor(height * scale);
    const ctx = canvas.getContext('2d')!;
    ctx.scale(scale, scale);
    ctx.fillStyle = '#0c0c22';
    ctx.fillRect(0, 0, width, height);

    const font = getComputedStyle(document.body).fontFamily;
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#fffafa';
    ctx.font = `600 24px ${font}`;
    ctx.fillText(title, PAD, PAD, width - PAD * 2);
    ctx.fillStyle = '#9a99a8';
    ctx.font = `14px ${font}`;
    ctx.fillText(details, PAD, PAD + 36, width - PAD * 2);

    ctx.font = `11px ${font}`;
    sheet.columns.forEach((start, i) => {
        ctx.save();
        ctx.translate(PAD + (i % perRow) * cellWidth, PAD + HEAD + Math.floor(i / perRow) * cellHeight);
        ctx.fillStyle = '#1a1d32';
        ctx.fillRect(0, 0, sheet.width, sheet.height);
        sheet.paint(ctx, i);
        ctx.fillStyle = '#9a99a8';
        ctx.fillText(clock(start), 0, sheet.height + 5);
        ctx.restore();
    });

    return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('The canvas is too large.'))), 'image/png'));
}
