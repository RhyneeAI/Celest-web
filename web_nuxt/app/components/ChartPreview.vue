<template>
  <section class="space-y-3">
    <div class="flex flex-wrap items-center gap-2">
      <h2 class="mr-1 text-sm font-semibold">Chart preview</h2>
      <button
        v-for="c in charts"
        :key="c.rc"
        type="button"
        :aria-pressed="selected === c.rc"
        class="rounded-md border px-2.5 py-1 text-[13px] font-semibold"
        :class="[DIFFICULTY_COLOR[c.difficulty as DifficultyCode]?.[0], selected === c.rc ? 'border-text bg-card-alt' : 'border-line hover:bg-card']"
        @click="show(c.rc)"
      >
        {{ c.difficulty }} {{ c.level }}
      </button>
      <div v-if="chart" class="ml-auto flex rounded-md bg-card p-0.5 text-[13px] font-semibold">
        <button
          v-for="[key, label] in VIEWS"
          :key="key"
          type="button"
          :aria-pressed="view === key"
          class="rounded px-2.5 py-1"
          :class="view === key ? 'bg-lav text-text' : 'text-muted hover:text-text'"
          @click="view = key"
        >
          {{ label }}
        </button>
      </div>
    </div>

    <p v-if="status" class="text-sm text-muted">{{ status }}</p>
    <ChartPlayer v-if="full && view === '3d'" :key="selected!" :chart="full" :base-bpm="bpmBase || mainBpm(full)" :audio="music ? `/api/celest/audio/${songId}/${selected}` : null"
      :background="charts.find((c) => c.rc === selected)?.background ? `/api/celest/background/${songId}/${selected}` : null" />
    <template v-else-if="chart">
      <p class="text-xs text-dim">Each column reads from bottom to top, columns go from left to right. Fainter arcs are closer to the floor.</p>
      <div class="flex flex-wrap gap-x-2 gap-y-4">
        <figure v-for="(start, i) in columns" :key="`${selected}-${i}`" class="text-[11px] tabular-nums text-dim">
          <canvas :ref="(el) => register(el as HTMLCanvasElement | null, i)" class="block bg-card" :style="{ width: `${width}px`, height: `${height}px` }" />
          <figcaption class="pt-1">{{ clock(start) }}</figcaption>
        </figure>
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef } from 'vue';
import { arcAt, barLines, mainBarLength, parseAff, playedNotes, type Chart } from '~/utils/aff';
import { mainBpm } from '~/utils/chart-motion';
import { clock } from '~/utils/clock';
import { DIFFICULTY_COLOR, type DifficultyCode } from '~/utils/difficulty';

const props = defineProps<{ songId: string; music: boolean; bpmBase?: number | null; charts: { rc: number; difficulty: string; level: string; background: boolean }[] }>();

const LANE = 22; // px
const PX_PER_MS = 0.2;
const TARGET_HEIGHT = 560;
const NOTE_HEIGHT = 7;
const ARC_COLORS = ['#35c3e8', '#f074c0', '#5fe08a'];

const VIEWS = [['3d', '3D'], ['2d', '2D sheet']] as const;
const view = ref<'3d' | '2d'>('3d');
const selected = ref<number | null>(null);
const status = ref('');
/** The chart with its decoration for the 3D view, and without it for the sheet. */
const full = shallowRef<Chart | null>(null);
const chart = shallowRef<Chart | null>(null);

const bars = computed(() => barLines(chart.value!));
const columnMs = computed(() => {
  const bar = mainBarLength(chart.value!);
  return bar * Math.max(1, Math.round(TARGET_HEIGHT / (bar * PX_PER_MS)));
});
const columns = computed(() => Array.from({ length: Math.ceil((chart.value!.end + 1) / columnMs.value) }, (_, i) => i * columnMs.value));
const height = computed(() => Math.round(columnMs.value * PX_PER_MS));

/** Lanes to show. Charts that use the extended lanes get a wider track. */
const range = computed(() => {
  let low = -0.5;
  let high = 4.5;
  for (const n of [...chart.value!.taps, ...chart.value!.holds]) {
    low = Math.min(low, n.x);
    high = Math.max(high, n.x + 1);
  }
  return [Math.max(low, -4), Math.min(high, 8)] as const;
});
const width = computed(() => Math.round((range.value[1] - range.value[0]) * LANE));

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
let images: Promise<[note: HTMLImageElement, hold: HTMLImageElement]> | null = null;
let art: [HTMLImageElement, HTMLImageElement];

async function show(rc: number) {
  selected.value = rc;
  chart.value = full.value = null;
  status.value = 'Loading…';
  try {
    images ??= Promise.all([loadImage('/arts/note.png'), loadImage('/arts/note_hold.png')]);
    const [{ content }, loaded] = await Promise.all([$fetch<{ content: string }>(`/api/celest/aff/${props.songId}/${rc}`), images]);
    if (selected.value !== rc) return; // another difficulty was picked meanwhile
    art = loaded;
    const parsed = parseAff(content);
    const sheet = playedNotes(parsed);
    const empty = !sheet.taps.length && !sheet.holds.length && !sheet.arcs.length;
    status.value = empty ? 'This chart has no notes.' : '';
    if (empty) return;
    chart.value = sheet;
    full.value = parsed;
  } catch {
    images = null;
    if (selected.value === rc) status.value = 'The chart could not be loaded.';
  }
}

// A long chart has dozens of columns, so each one is drawn when it comes near the screen.
const indexOf = new WeakMap<Element, number>();
const observer = import.meta.client
  ? new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        observer!.unobserve(e.target);
        draw(e.target as HTMLCanvasElement, indexOf.get(e.target)!);
      }
    }, { rootMargin: '400px' })
  : null;
onBeforeUnmount(() => observer?.disconnect());

function register(el: HTMLCanvasElement | null, i: number) {
  if (!el || indexOf.has(el)) return;
  indexOf.set(el, i);
  observer?.observe(el);
}

function draw(canvas: HTMLCanvasElement, i: number) {
  const data = chart.value;
  const ctx = canvas.getContext('2d');
  if (!data || !ctx) return;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = width.value * scale;
  canvas.height = height.value * scale;
  ctx.scale(scale, scale);

  const from = columns.value[i]!;
  const to = from + columnMs.value;
  const margin = NOTE_HEIGHT / PX_PER_MS; // a note just below the cut still shows its top
  const X = (lane: number) => (lane - range.value[0]) * LANE;
  const Y = (t: number) => height.value - (t - from) * PX_PER_MS;
  const inside = (t1: number, t2 = t1) => t2 >= from - margin && t1 <= to;
  const [note, hold] = art;

  // Track
  ctx.fillStyle = '#242844';
  ctx.fillRect(X(0), 0, 4 * LANE, height.value);
  ctx.fillStyle = '#3f3c68';
  for (let lane = Math.ceil(range.value[0]); lane <= range.value[1]; lane++) ctx.fillRect(X(lane), 0, 1, height.value);
  ctx.fillStyle = '#9a99a8';
  for (const t of bars.value) if (t >= from && t < to) ctx.fillRect(X(0), Y(t) - 1, 4 * LANE, 1);

  ctx.globalAlpha = 0.9;
  for (const h of data.holds) {
    if (!inside(h.t1, h.t2)) continue;
    ctx.drawImage(hold, X(h.x) + 1, Y(h.t2), LANE - 2, Math.max(1, (h.t2 - h.t1) * PX_PER_MS));
  }
  ctx.globalAlpha = 1;
  for (const n of data.taps) {
    if (!inside(n.t)) continue;
    ctx.drawImage(note, X(n.x) + 1, Y(n.t) - NOTE_HEIGHT, LANE - 2, NOTE_HEIGHT);
  }

  // Arcs, then the traces over them, then the arc taps on top.
  ctx.lineCap = 'round';
  for (const trace of [false, true]) {
    for (const arc of data.arcs) {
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
  for (const arc of data.arcs) {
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
}
</script>
