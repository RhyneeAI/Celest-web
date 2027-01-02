<template>
  <div ref="frame" class="overflow-hidden rounded-xl border border-accent/10 bg-card" :class="full ? 'flex flex-col' : ''" @keydown="onKey" @keyup="onKeyUp">
    <div
      ref="stage"
      tabindex="0"
      role="application"
      aria-label="Chart playfield"
      class="relative outline-none [container-type:size] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-text/40"
      :class="full ? 'min-h-0 flex-1' : 'aspect-[4/3] sm:aspect-video'"
      @wheel="onWheel"
    >
      <div class="absolute inset-0 overflow-hidden bg-bg">
        <img v-if="background" :src="background" alt="" class="h-full w-full object-cover object-top brightness-75" />
      </div>
      <canvas ref="canvas" class="absolute inset-0 h-full w-full cursor-pointer" @click="toggle" />
      <p v-if="failed" class="absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-muted">
        This browser cannot draw the 3D view. Try the 2D sheet.
      </p>
      <template v-else-if="ready">
        <span v-if="!playing && !time" class="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span class="flex h-16 w-16 items-center justify-center rounded-full bg-bg/80"><Play class="h-7 w-7 translate-x-0.5" aria-hidden="true" /></span>
        </span>
        <!-- Where the game shows the combo: over the lanes, just above the judgement line. -->
        <p v-if="passed" aria-hidden="true" class="combo pointer-events-none absolute inset-x-0 top-[56%] text-center font-light leading-none tabular-nums">{{ passed }}</p>
        <dl class="pointer-events-none absolute left-2 top-2 flex flex-wrap gap-x-4 rounded bg-bg/70 px-2 py-1 text-xs tabular-nums text-muted">
          <div><dt class="inline">Bar</dt> <dd class="inline text-text">{{ place.bar }}.{{ place.beat }}</dd></div>
          <div><dt class="inline">BPM</dt> <dd class="inline text-text">{{ place.bpm }}</dd></div>
          <div><dt class="inline">ms</dt> <dd class="inline text-text">{{ Math.round(time) }}</dd></div>
          <div class="hidden sm:block"><dt class="inline">Notes</dt> <dd class="inline text-text">{{ passed }} / {{ notes.length }}</dd></div>
        </dl>
        <ul v-if="running.length" aria-label="Effects at this time" class="pointer-events-none absolute right-2 top-2 flex flex-col items-end gap-1 text-xs">
          <li v-for="name in running" :key="name" class="rounded bg-bg/70 px-2 py-0.5">{{ name }}</li>
        </ul>
        <div v-if="help" class="absolute inset-0 flex items-center justify-center bg-bg/85 p-4" @click.self="help = false">
          <section class="max-h-full w-full max-w-md overflow-y-auto rounded-lg bg-card p-4 text-[13px]" aria-label="Controls">
            <div class="mb-3 flex items-center justify-between">
              <h3 class="text-sm font-semibold">Controls</h3>
              <button type="button" class="rounded-md p-1 text-muted hover:bg-card-alt hover:text-text" aria-label="Close" @click="help = false"><X class="h-4 w-4" aria-hidden="true" /></button>
            </div>
            <dl class="space-y-2">
              <div v-for="[keys, does] in KEYS" :key="does" class="flex items-center justify-between gap-4">
                <dt class="text-muted">{{ does }}</dt>
                <dd class="flex shrink-0 gap-1">
                  <kbd v-for="k in keys" :key="k" class="min-w-[1.75rem] rounded border border-line bg-card-alt px-1.5 py-0.5 text-center font-sans text-xs font-semibold">{{ k }}</kbd>
                </dd>
              </div>
            </dl>
            <p class="mt-3 text-xs text-dim">The other keys and the wheel work after you click the chart.</p>
          </section>
        </div>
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
        <div class="relative flex min-w-0 flex-1 items-center">
          <input :value="time" type="range" min="0" :max="end" step="1" aria-label="Position" class="w-full accent-accent" @input="seek(Number(($event.target as HTMLInputElement).value))" />
          <span
            v-for="t in starts"
            :key="t"
            class="pointer-events-none absolute -bottom-1 h-1 w-0.5 rounded bg-ftr"
            :style="{ left: `calc(8px + (100% - 16px) * ${t / end})` }"
          />
        </div>
        <span class="tabular-nums text-muted">{{ clock(time) }} / {{ clock(end) }}</span>
        <button v-if="canFull" type="button" class="rounded-md p-1.5 hover:bg-card-alt" :aria-label="full ? 'Exit full screen' : 'Full screen'" title="Full screen (F)" @click="toggleFull">
          <component :is="full ? Minimize : Maximize" class="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-muted">
        <div class="flex items-center gap-2">
          <button type="button" class="rounded-md p-1 hover:bg-card-alt hover:text-text" :aria-label="volume && !silent ? 'Mute' : 'Unmute'" :disabled="silent" @click="volume = volume ? 0 : 0.6">
            <component :is="volume && !silent ? Volume2 : VolumeX" class="h-4 w-4" aria-hidden="true" />
          </button>
          <span v-if="silent">{{ audio ? 'No music in this browser' : 'No music for this song' }}</span>
          <input v-else v-model.number="volume" type="range" min="0" max="1" step="0.05" aria-label="Volume" class="w-20 accent-accent" />
        </div>
        <div class="flex items-center gap-1" role="group" aria-label="Note speed">
          <span class="mr-1">Note speed</span>
          <button type="button" class="rounded-md bg-card-alt p-1.5 text-text hover:bg-lav disabled:opacity-40" aria-label="Slower notes" :disabled="noteSpeed <= 1" @click="addSpeed(-0.1)"><Minus class="h-3.5 w-3.5" aria-hidden="true" /></button>
          <input v-model.number="noteSpeed" type="range" min="1" max="10" step="0.1" aria-label="Note speed" class="w-24 accent-accent" />
          <button type="button" class="rounded-md bg-card-alt p-1.5 text-text hover:bg-lav disabled:opacity-40" aria-label="Faster notes" :disabled="noteSpeed >= 10" @click="addSpeed(0.1)"><Plus class="h-3.5 w-3.5" aria-hidden="true" /></button>
          <span class="w-7 text-right tabular-nums text-text">{{ noteSpeed.toFixed(1) }}</span>
        </div>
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
          <input v-model="effects" type="checkbox" class="h-4 w-4 accent-accent" />
          Chart effects
        </label>
        <button v-if="starts.length" type="button" class="rounded-md bg-card-alt px-2.5 py-1 text-text hover:bg-lav" @click="nextEffect">Next effect</button>
        <button type="button" class="hidden items-center gap-1.5 rounded-md bg-card-alt px-2.5 py-1 text-text hover:bg-lav sm:ml-auto sm:flex" :aria-expanded="help" @click="help = !help">
          <Keyboard class="h-4 w-4" aria-hidden="true" /> Controls
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { ChevronLeft, ChevronRight, Keyboard, Maximize, Minimize, Minus, Pause, Play, Plus, Volume2, VolumeX, X } from '@lucide/vue';
import { beatSpans, gridLines, spanAt, stepBeat, type Chart } from '~/utils/aff';
import { effectsAt, effectStarts, hasEffects, sceneMotion } from '~/utils/chart-motion';
import type { ChartScene } from '~/utils/chart-scene';
import { clock } from '~/utils/clock';

const props = defineProps<{ chart: Chart; notes: number[]; baseBpm: number; audio: string | null; background: string | null }>();

const RATES = [0.25, 0.5, 0.75, 1];
const DIVISORS = [1, 2, 3, 4, 6, 8, 12, 16];
const KEYS = [
  [['Q'], 'Play or pause'],
  [['Space'], 'Play or pause. Hold it to play and go back when you let go'],
  [['Wheel'], 'Move along the grid'],
  [['[', ']'], 'Slower or faster playback'],
  [['E'], 'Next effect'],
  [['F'], 'Full screen on or off. Works without clicking the chart first'],
  [['?'], 'Show or hide this list'],
] as const;
const VOLUME_KEY = 'celest.preview.volume';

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
const help = ref(false);

const motion = sceneMotion(props.chart);
const running = computed(() => (effects.value ? effectsAt(props.chart, motion, props.baseBpm, time.value) : []));
const starts = effectStarts(props.chart).filter((t) => t <= end);
function nextEffect() {
  playing.value = false;
  seek(starts.find((t) => t > time.value + 1) ?? starts[0]!);
}

/** Notes that have been played by now, as the combo of a perfect play. */
const passed = computed(() => {
  let low = 0;
  let high = props.notes.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (props.notes[middle]! <= time.value) low = middle + 1;
    else high = middle;
  }
  return low;
});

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
    time.value = Math.min(end, followMusic(time.value, Math.min(now - last, 250) * rate.value));
    if (time.value >= end) playing.value = false;
  }
  last = now;
  scene.render(time.value);
  if (playing.value) draw();
}
function draw() {
  request ||= requestAnimationFrame(tick);
}

function seek(t: number) {
  time.value = Math.min(end, Math.max(0, t));
  placeMusic();
}

// Music. The chart follows the song, because the ear notices a skip and the eye does not.
const volume = ref(0.6);
const silent = ref(false);
let music: HTMLAudioElement | null = null;
let startedAt = 0;

function placeMusic() {
  if (music) music.currentTime = Math.max(0, (time.value + props.chart.offset) / 1000);
}
function startMusic() {
  if (!music || silent.value) return;
  placeMusic();
  music.playbackRate = rate.value;
  startedAt = performance.now();
  music.play().catch((error: DOMException) => {
    // A pause right after the start also lands here, and that is fine.
    if (error.name !== 'AbortError') silent.value = true;
  });
}
/** The chart time after a step of `passed` ms, kept together with the music. */
function followMusic(t: number, passed: number): number {
  if (!music || silent.value || music.ended || t + passed + props.chart.offset < 0) return t + passed;
  const loading = music.paused || music.seeking || music.readyState < 3;
  // Wait for the song to load, but not for ever.
  if (loading) return performance.now() - startedAt < 5000 ? t : t + passed;
  const heard = music.currentTime * 1000 - props.chart.offset;
  const apart = heard - (t + passed);
  if (apart > 100 || apart < -1000) return Math.max(0, heard);
  // When the chart is ahead, it waits. Going back a little would show as a stutter.
  return Math.max(t, t + passed + apart * (apart < -100 ? 1 : 0.1));
}
const siteMusicHold = useMusicHold();
watch(playing, (on) => {
  if (on) siteMusicHold.value = true; // one song at a time
  if (on) startMusic();
  else music?.pause();
});
onBeforeUnmount(() => (siteMusicHold.value = false));
watch(rate, (r) => {
  if (music) music.playbackRate = r;
});
watch(volume, (v) => {
  if (music) music.volume = v;
  localStorage.setItem(VOLUME_KEY, String(v));
});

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
  seek(stepBeat(spans, time.value, lines, way));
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
  if (e.key === 'Escape' && help.value) return void (help.value = false);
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
    e: () => starts.length && nextEffect(),
    '?': () => (help.value = !help.value),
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
  seek(from);
}

/** Grid lines help to read a chart that stands still, and only distract while it plays. */
function showGrid() {
  scene?.setGrid(playing.value ? [] : gridLines(props.chart, spans, divisor.value));
  draw();
}
watch([playing, divisor], showGrid);
watch(time, draw);
/** Keeps one decimal, because adding 0.1 again and again drifts. */
function addSpeed(by: number) {
  noteSpeed.value = Math.min(10, Math.max(1, Math.round((noteSpeed.value + by) * 10) / 10));
}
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
function onFullChange() {
  full.value = document.fullscreenElement === frame.value;
  if (full.value) stage.value?.focus(); // so the other keys work at once
}
/** F works anywhere on the page, except while typing. */
function onPageKey(e: KeyboardEvent) {
  if (e.key.toLowerCase() !== 'f' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || !canFull.value) return;
  if ((e.target as HTMLElement).matches?.('input:not([type=range], [type=checkbox]), textarea, select')) return;
  e.preventDefault();
  toggleFull();
}

function fit() {
  if (!scene || !stage.value?.clientWidth) return;
  scene.resize(stage.value.clientWidth, stage.value.clientHeight);
  scene.render(time.value);
}
const sizes = import.meta.client ? new ResizeObserver(fit) : null;

onMounted(async () => {
  canFull.value = document.fullscreenEnabled;
  const kept = Number(localStorage.getItem(VOLUME_KEY) ?? 0.6);
  volume.value = kept >= 0 && kept <= 1 ? kept : 0.6;
  music = new Audio();
  music.preload = 'none'; // the song is only fetched when somebody plays the chart
  music.volume = volume.value;
  music.onerror = () => (silent.value = true);
  if (props.audio && music.canPlayType('audio/ogg; codecs="vorbis"')) music.src = props.audio;
  else silent.value = true;
  document.addEventListener('fullscreenchange', onFullChange);
  document.addEventListener('keydown', onPageKey);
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
  if (music) {
    music.onerror = null;
    music.pause();
    music.removeAttribute('src');
    music.load();
    music = null;
  }
  cancelAnimationFrame(request);
  sizes?.disconnect();
  document.removeEventListener('fullscreenchange', onFullChange);
  document.removeEventListener('keydown', onPageKey);
  scene?.dispose();
  scene = null;
});
</script>

<style scoped>
.combo {
  /* A share of the view, whatever its size. */
  font-size: min(6.5cqw, 11.5cqh);
  color: rgb(150 100 190 / 0.75);
}
</style>
