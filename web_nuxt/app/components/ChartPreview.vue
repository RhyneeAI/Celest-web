<template>
  <section class="space-y-3">
    <div class="flex flex-wrap items-center gap-2">
      <h2 class="section-title mr-2">Chart preview</h2>
      <button
        v-for="c in charts"
        :key="c.rc"
        type="button"
        :aria-pressed="selected === c.rc"
        class="rounded-md border px-3 py-1.5 text-[13px] font-bold"
        :class="[DIFFICULTY_CHIP[c.difficulty as DifficultyCode], selected === c.rc ? 'outline outline-2 outline-offset-1 outline-accent' : 'opacity-75 hover:opacity-100']"
        @click="show(c.rc)"
      >
        {{ c.difficulty }} {{ c.level }}
      </button>
      <div v-if="sheet" class="pill-group ml-auto">
        <button
          v-for="[key, label] in VIEWS"
          :key="key"
          type="button"
          :aria-pressed="view === key"
          class="pill !py-1"
          :class="view === key ? 'pill-on' : ''"
          @click="view = key"
        >
          {{ label }}
        </button>
      </div>
    </div>

    <!-- Nothing is downloaded until a difficulty is picked, unless the player asked for it, so the frame offers the hardest one. -->
    <div v-if="selected === null" class="panel relative flex aspect-[4/3] items-center justify-center overflow-hidden sm:aspect-video">
      <img :src="`/api/jacket/${songId}?size=sm`" alt="" class="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-2xl" />
      <button type="button" class="btn-main relative !rounded-full !px-6" @click="show(hardest.rc)"><Play class="h-4 w-4 fill-current" aria-hidden="true" /> Play {{ hardest.difficulty }} {{ hardest.level }}</button>
    </div>
    <div v-if="status" role="status" class="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl sm:aspect-video">
      <span class="absolute inset-0 !rounded-xl" :class="status === LOADING ? 'skeleton' : 'panel'" />
      <span class="relative text-sm text-muted">{{ status }}</span>
    </div>
    <ChartPlayer v-if="full && view === '3d'" :key="selected!" :chart="full" :notes="notes" :base-bpm="bpmBase || mainBpm(full)" :audio="music ? `/api/celest/audio/${songId}/${selected}` : null"
      :background="current?.background ? `/api/celest/background/${songId}/${selected}` : null" />
    <template v-else-if="sheet">
      <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p class="text-xs text-dim">{{ notes.length.toLocaleString('en-US') }} notes. Each column reads from bottom to top, columns go from left to right. Fainter arcs are closer to the floor.</p>
        <button type="button" class="btn-soft !px-3 !py-1.5 !text-[13px]" :disabled="saving" @click="download">
          <Download class="h-4 w-4" aria-hidden="true" /> {{ saving ? 'Saving…' : 'Download sheet (.png)' }}
        </button>
      </div>
      <div class="flex flex-wrap gap-x-2 gap-y-4">
        <figure v-for="(start, i) in sheet.columns" :key="`${selected}-${i}`" class="text-[11px] tabular-nums text-dim">
          <canvas :ref="(el) => register(el as HTMLCanvasElement | null, i)" class="block bg-card" :style="{ width: `${sheet.width}px`, height: `${sheet.height}px` }" />
          <figcaption class="pt-1">{{ clock(start) }}</figcaption>
        </figure>
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue';
import { Download, Play } from '@lucide/vue';
import { parseAff, playedNotes, type Chart } from '~/utils/aff';
import { chartSheet, sheetImage, type ChartSheet } from '~/utils/chart-sheet';
import { mainBpm } from '~/utils/chart-motion';
import { clock } from '~/utils/clock';
import { levelValue } from '~/utils/level';
import { noteTimes } from '~/utils/note-count';
import { DIFFICULTY_CHIP, type DifficultyCode } from '~/utils/difficulty';

const props = defineProps<{ songId: string; title: string; artist: string; music: boolean; bpmBase?: number | null; charts: { rc: number; difficulty: string; level: string; charter: string; background: boolean }[] }>();

const VIEWS = [['3d', '3D'], ['2d', '2D sheet']] as const;
const view = ref<'3d' | '2d'>('3d');
const selected = ref<number | null>(null);
const LOADING = 'Loading the chart…';
const status = ref('');
/** The chart with its decoration for the 3D view, and without it for the sheet. */
const full = shallowRef<Chart | null>(null);
const sheet = shallowRef<ChartSheet | null>(null);
const notes = shallowRef<number[]>([]);
const current = computed(() => props.charts.find((c) => c.rc === selected.value));
const hardest = computed(() => props.charts.reduce((a, b) => (levelValue(b.level) >= levelValue(a.level) ? b : a)));
const saving = ref(false);

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
let images: Promise<[note: HTMLImageElement, hold: HTMLImageElement]> | null = null;

async function show(rc: number) {
  selected.value = rc;
  sheet.value = full.value = null;
  status.value = LOADING;
  try {
    images ??= Promise.all([loadImage('/arts/note.png'), loadImage('/arts/note_hold.png')]);
    const [{ content }, loaded] = await Promise.all([$fetch<{ content: string }>(`/api/celest/aff/${props.songId}/${rc}`), images]);
    if (selected.value !== rc) return; // another difficulty was picked meanwhile
    const parsed = parseAff(content);
    const played = playedNotes(parsed);
    const empty = !played.taps.length && !played.holds.length && !played.arcs.length;
    status.value = empty ? 'This chart has no notes.' : '';
    if (empty) return;
    notes.value = noteTimes(parsed);
    sheet.value = chartSheet(played, ...loaded);
    full.value = parsed;
  } catch {
    images = null;
    if (selected.value === rc) status.value = 'The chart could not be loaded.';
  }
}

const player = usePlayer();
onMounted(() => player.value?.autoPreview && show(hardest.value.rc));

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
  const data = sheet.value;
  const ctx = canvas.getContext('2d');
  if (!data || !ctx) return;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = data.width * scale;
  canvas.height = data.height * scale;
  ctx.scale(scale, scale);
  data.paint(ctx, i);
}

async function download() {
  const c = current.value;
  if (!sheet.value || !c) return;
  saving.value = true;
  try {
    const details = [`${c.difficulty} ${c.level}`, props.artist, c.charter && `Chart: ${c.charter}`, `${notes.value.length} notes`, location.host];
    const url = URL.createObjectURL(await sheetImage(sheet.value, props.title, details.filter(Boolean).join('  ·  ').replace(/\s*\n\s*/g, ' ')));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${props.songId}-${c.difficulty}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  } catch {
    status.value = 'The sheet could not be saved.';
  } finally {
    saving.value = false;
  }
}
</script>
