<template>
  <div v-if="isOpen && player" role="dialog" aria-modal="true" aria-label="Best 50 image" class="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-black/80 p-2 sm:p-6" @click.self="emit('close')" @keydown.esc="emit('close')">
    <div ref="panel" tabindex="-1" class="flex max-h-full w-full max-w-4xl flex-col overflow-hidden rounded-lg bg-card outline-none">
      <div class="flex flex-wrap items-center gap-2 p-3 text-[13px] font-semibold">
        <div class="flex gap-1">
          <button
            v-for="r in RANGES"
            :key="r.label"
            type="button"
            :aria-pressed="range === r"
            :disabled="r.from >= sorted.length"
            class="rounded-md px-3 py-1.5 disabled:opacity-30"
            :class="range === r ? 'bg-lav' : 'text-muted hover:text-text'"
            @click="range = r"
          >
            {{ r.label }}
          </button>
        </div>
        <div class="ml-auto flex gap-2">
          <button type="button" :disabled="!blob" class="btn-main !px-4 !py-1.5 !text-[13px]" @click="download">Download</button>
          <button v-if="canCopy" type="button" :disabled="!blob" class="btn-soft !px-3 !py-1.5 !text-[13px]" @click="copy">{{ copyLabel }}</button>
          <button type="button" class="rounded-md px-3 py-1.5 text-muted hover:text-text" @click="emit('close')">Close</button>
        </div>
      </div>
      <div class="min-h-[40vh] overflow-auto bg-bg">
        <img v-if="url" :src="url" :alt="`Best plays of ${player.name}`" class="w-full" />
        <p v-else class="py-24 text-center text-sm text-muted">{{ failed ? 'The image could not be made. Close this and try again.' : 'Drawing the image…' }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, watch } from 'vue';
import type { PlayerProfile, PlayerScoreItem } from '~/types/leaderboard';
import { drawBest50 } from '~/utils/best50-image';

const props = defineProps<{
  isOpen: boolean;
  player: PlayerProfile | null;
  scores: PlayerScoreItem[];
  level?: number;
  exp?: number;
  /** Picture of the partner in use. */
  art?: string | null;
}>();
const emit = defineEmits<{ close: [] }>();

const RANGES = [
  { label: 'All 50', from: 0, to: 50 },
  { label: 'Top 25', from: 0, to: 25 },
  { label: '26–50', from: 25, to: 50 },
];
const range = shallowRef(RANGES[0]!);
const sorted = computed(() => [...props.scores].sort((a, b) => b.recalculatedRating - a.recalculatedRating).slice(0, 50));
const average = (count: number) => {
  const list = sorted.value.slice(0, count);
  return list.reduce((sum, s) => sum + s.recalculatedRating, 0) / (list.length || 1);
};

const panel = ref<HTMLElement>();
const blob = ref<Blob | null>(null);
const url = ref('');
const failed = ref(false);

function clear() {
  if (url.value) URL.revokeObjectURL(url.value);
  url.value = '';
  blob.value = null;
}
onBeforeUnmount(clear);

watch([() => props.isOpen, range, sorted], async (_now, _before, onCleanup) => {
  clear();
  failed.value = false;
  if (!props.isOpen || !props.player) return;
  let current = true;
  onCleanup(() => { current = false; });
  nextTick(() => panel.value?.focus());
  try {
    const canvas = await drawBest50({
      name: props.player.name,
      friendCode: props.player.userCode.replace(/(\d{3})(?=\d)/g, '$1 '),
      potential: props.player.ratingPtt,
      best10: average(10),
      best50: average(50),
      level: props.level,
      exp: props.exp,
      art: props.art,
      plays: sorted.value.slice(range.value.from, range.value.to),
      firstRank: range.value.from + 1,
    });
    const png = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!current) return;
    if (!png) throw new Error('The browser returned no image.');
    blob.value = png;
    url.value = URL.createObjectURL(png);
  } catch (err) {
    console.error('Failed to draw the Best 50 image:', err);
    if (current) failed.value = true;
  }
}, { immediate: true });

function download() {
  const link = document.createElement('a');
  const name = props.player!.name.replace(/[^\w-]/g, '_');
  link.download = `Celest_${range.value.label.replace(/\W+/g, '-')}_${name}.png`;
  link.href = url.value;
  link.click();
}

const canCopy = import.meta.client && typeof ClipboardItem !== 'undefined';
const copyLabel = ref('Copy');
async function copy() {
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob.value! })]);
    copyLabel.value = 'Copied';
  } catch {
    copyLabel.value = 'Not allowed';
  }
  setTimeout(() => { copyLabel.value = 'Copy'; }, 2000);
}
</script>
