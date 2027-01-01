<template>
  <div ref="frame" class="overflow-hidden rounded-lg bg-card" :class="full ? 'flex flex-col' : ''" @keydown="onKey" @keyup="onKeyUp">
    <div
      ref="stage"
      tabindex="0"
      role="application"
      aria-label="Chart playfield"
      class="relative outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-text/40"
      :class="full ? 'min-h-0 flex-1' : 'aspect-[4/3] sm:aspect-video'"
      @wheel="onWheel"
    >
      <canvas ref="canvas" class="absolute inset-0 h-full w-full cursor-pointer" @click="toggle" />
      <p v-if="failed" class="absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-muted">
        This browser cannot draw the 3D view. Try the 2D sheet.
      </p>
      <template v-else-if="ready">
        <span v-if="!playing && !time" class="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span class="flex h-16 w-16 items-center justify-center rounded-full bg-bg/80"><Play class="h-7 w-7 translate-x-0.5" aria-hidden="true" /></span>
        </span>
        <dl class="pointer-events-none absolute left-2 top-2 flex gap-4 rounded bg-bg/70 px-2 py-1 text-xs tabular-nums text-muted">
          <div><dt class="inline">Bar</dt> <dd class="inline text-text">{{ place.bar }}.{{ place.beat }}</dd></div>
          <div><dt class="inline">BPM</dt> <dd class="inline text-text">{{ place.bpm }}</dd></div>
          <div><dt class="inline">ms</dt> <dd class="inline text-text">{{ Math.round(time) }}</dd></div>
        </dl>
      </template>
    </div>

    <div class="space-y-2 px-3 py-2.5 text-[13px]">
      <div class="flex items-center gap-2">
        <button type="button" class="rounded-md p-1.5 hover:bg-card-alt" :aria-label="playing ? 'Pause' : 'Play'" :disabled="!ready" @click="toggle">
          <component :is="playing ? Pause : Play" class="h-5 w-5" aria-hidden="true" />
        </button>
        <button type="button" class="rounded-md p-1.5 text-muted hover:bg-card-alt hover:text-text" aria-label="Back one grid line" @click="step(-1)">
          <ChevronLeft class="h-4 w-4" aria-hidden="true" />
        </button>
        <button type="button" class="rounded-md p-1.5 text-muted hover:bg-card-alt hover:text-text" aria-label="Forward one grid line" @click="step(1)">
          <ChevronRight class="h-4 w-4" aria-hidden="true" />
        </button>
        <input v-model.number="time" type="range" min="0" :max="end" step="1" aria-label="Position" class="min-w-0 flex-1 accent-text" />
        <span class="tabular-nums text-muted">{{ clock(time) }} / {{ clock(end) }}</span>
        <button v-if="canFull" type="button" class="rounded-md p-1.5 hover:bg-card-alt" :aria-label="full ? 'Exit full screen' : 'Full screen'" @click="toggleFull">
          <component :is="full ? Minimize : Maximize" class="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-muted">
        <label class="flex items-center gap-2">
          Note speed
          <input v-model.number="noteSpeed" type="range" min="1" max="10" step="0.5" class="w-20 accent-text" />
          <span class="w-6 tabular-nums text-text">{{ noteSpeed.toFixed(1) }}</span>
        </label>
        <label class="flex items-center gap-2">
          Playback
          <select v-model.number="rate" class="rounded-md bg-card-alt px-2 py-1 text-text">
            <option v-for="r in RATES" :key="r" :value="r">{{ r }}×</option>
          </select>
        </label>
        <label class="flex items-center gap-2">
          Grid
          <select v-model.number="divisor" class="rounded-md bg-card-alt px-2 py-1 text-text">
            <option v-for="d in DIVISORS" :key="d" :value="d">1/{{ d }} beat</option>
          </select>
        </label>
        <label v-if="special" class="flex items-center gap-2">
          <input v-model="effects" type="checkbox" class="h-4 w-4 accent-text" />
          Chart effects
        </label>
      </div>
      <p class="hidden text-xs text-dim lg:block">
        Click the chart, then scroll to move along the grid. Hold Space to play and let go to return. Q play, J K grid line, H L beat, [ ] playback, - = grid.
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { ChevronLeft, ChevronRight, Maximize, Minimize, Pause, Play } from '@lucide/vue';
import { beatSpans, gridLines, spanAt, stepBeat, type Chart } from '~/utils/aff';
import { hasEffects } from '~/utils/chart-motion';
import type { ChartScene } from '~/utils/chart-scene';
import { clock } from '~/utils/clock';

const props = defineProps<{ chart: Chart; baseBpm: number }>();

const RATES = [0.25, 0.5, 0.75, 1];
const DIVISORS = [1, 2, 3, 4, 6, 8, 12, 16];

const frame = ref<HTMLElement>();
const stage = ref<HTMLElement>();
const canvas = ref<HTMLCanvasElement>();
const ready = ref(false);
const failed = ref(false);
const playing = ref(false);
const full = ref(false);
const canFull = ref(false);
const time = ref(0);
const end = Math.ceil((props.chart.end + 1000) / 100) * 100;
const noteSpeed = ref(5);
const rate = ref(1);
const divisor = ref(4);
const effects = ref(true);
const special = hasEffects(props.chart);

const spans = beatSpans(props.chart);
const place = computed(() => {
  const span = spanAt(spans, time.value + 1);
  const beats = Math.max(0, Math.floor((time.value + 1 - span.from) / span.beat));
  return { bar: span.bar + Math.floor(beats / span.beats), beat: Math.floor(beats % span.beats) + 1, bpm: Math.round(span.bpm * 100) / 100 };
});

let scene: ChartScene | null = null;
let request = 0;
let last = 0;
let gone = false;

/** Draws one frame, and asks for the next one only while playing. */
function tick(now: number) {
  request = 0;
  if (!scene) return;
  if (playing.value) {
    // A tab that was hidden must not jump ahead by all the time it was away.
    time.value = Math.min(end, time.value + Math.min(now - last, 250) * rate.value);
    if (time.value >= end) playing.value = false;
  }
  last = now;
  scene.render(time.value);
  if (playing.value) draw();
}
function draw() {
  request ||= requestAnimationFrame(tick);
}

function toggle() {
  if (!ready.value) return;
  if (!playing.value && time.value >= end) time.value = 0;
  playing.value = !playing.value;
  last = performance.now();
  draw();
}

/** Moves along the grid and pauses, like scrolling in a chart editor. */
function step(way: 1 | -1, lines = divisor.value) {
  playing.value = false;
  time.value = Math.min(end, stepBeat(spans, time.value, lines, way));
}

// The page itself must keep scrolling until somebody picks the chart.
let turned = 0;
function onWheel(e: WheelEvent) {
  if (!full.value && document.activeElement !== stage.value) return;
  e.preventDefault();
  // A mouse wheel turns 100 or so at a time. A touchpad sends many small turns.
  turned += e.deltaMode ? e.deltaY * 33 : e.deltaY;
  if (Math.abs(turned) < 50) return;
  step(turned < 0 ? 1 : -1);
  turned = 0;
}

const shift = (list: number[], value: number, by: number) => list[Math.min(list.length - 1, Math.max(0, list.indexOf(value) + by))]!;

/** Set while Space is down: when it was pressed and where the chart was. */
let held: { since: number; from: number } | null = null;

/** The same keys as the ArcCreate editor. */
function onKey(e: KeyboardEvent) {
  const target = e.target as HTMLElement;
  if (e.ctrlKey || e.metaKey || e.altKey || target.matches('input, select')) return;
  if (e.key === ' ') {
    if (target.matches('button')) return;
    e.preventDefault();
    if (e.repeat) return;
    if (playing.value) return toggle();
    held = { since: performance.now(), from: time.value };
    return toggle();
  }
  const actions: Record<string, () => unknown> = {
    q: () => !e.repeat && toggle(),
    j: () => step(-1),
    k: () => step(1),
    h: () => step(-1, 1),
    l: () => step(1, 1),
    arrowleft: () => step(-1),
    arrowright: () => step(1),
    '[': () => (rate.value = shift(RATES, rate.value, -1)),
    ']': () => (rate.value = shift(RATES, rate.value, 1)),
    '-': () => (divisor.value = shift(DIVISORS, divisor.value, -1)),
    '=': () => (divisor.value = shift(DIVISORS, divisor.value, 1)),
  };
  const action = actions[e.key.toLowerCase()];
  if (!action) return;
  e.preventDefault();
  action();
}
/** Holding Space plays and then goes back to where it began. A short press only starts. */
function onKeyUp(e: KeyboardEvent) {
  if (e.key !== ' ' || !held) return;
  const { since, from } = held;
  held = null;
  if (performance.now() - since < 300 || !playing.value) return;
  playing.value = false;
  time.value = from;
}

/** Grid lines help to read a chart that stands still, and only distract while it plays. */
function showGrid() {
  scene?.setGrid(playing.value ? [] : gridLines(props.chart, spans, divisor.value));
  draw();
}
watch([playing, divisor], showGrid);
watch(time, draw);
watch(noteSpeed, (v) => {
  scene?.setSpeed(v * 0.02);
  draw();
});
watch(effects, (on) => {
  scene?.setEffects(on);
  fit();
});

function toggleFull() {
  if (document.fullscreenElement) document.exitFullscreen();
  else frame.value?.requestFullscreen();
}
const onFullChange = () => (full.value = document.fullscreenElement === frame.value);

function fit() {
  if (!scene || !stage.value?.clientWidth) return;
  scene.resize(stage.value.clientWidth, stage.value.clientHeight);
  scene.render(time.value);
}
const sizes = import.meta.client ? new ResizeObserver(fit) : null;

onMounted(async () => {
  canFull.value = document.fullscreenEnabled;
  document.addEventListener('fullscreenchange', onFullChange);
  try {
    // Three.js is large, so it is only fetched when somebody opens the 3D view.
    const { createChartScene } = await import('~/utils/chart-scene');
    const made = await createChartScene(canvas.value!, props.chart, props.baseBpm);
    if (gone) return made.dispose();
    scene = made;
    scene.setSpeed(noteSpeed.value * 0.02);
    showGrid();
    ready.value = true;
    sizes!.observe(stage.value!);
  } catch (error) {
    console.error('Could not start the 3D view:', error);
    failed.value = true;
  }
});

onBeforeUnmount(() => {
  gone = true;
  cancelAnimationFrame(request);
  sizes?.disconnect();
  document.removeEventListener('fullscreenchange', onFullChange);
  scene?.dispose();
  scene = null;
});
</script>
