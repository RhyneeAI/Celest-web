<template>
  <section class="space-y-3" @dragover.prevent="over = true" @dragleave="over = false" @drop.prevent="onDrop">
    <label
      class="relative flex min-h-[7.5rem] cursor-pointer items-center gap-4 overflow-hidden rounded-xl border-2 border-dashed px-5 py-4 transition-colors focus-within:border-accent"
      :class="over ? 'border-accent bg-lav/60' : 'border-accent/30 bg-card/60 hover:border-accent/60 hover:bg-card'"
    >
      <input ref="input" type="file" accept="image/*" class="sr-only" :disabled="Boolean(step)" @change="onChoose" />
      <img v-if="picture" :src="picture" alt="The picture you chose" class="h-20 w-20 shrink-0 rounded-lg object-cover object-top" />
      <ScanText v-else class="h-9 w-9 shrink-0 text-accent" aria-hidden="true" />
      <span class="min-w-0 flex-1">
        <span class="block font-bold">{{ step || (picture ? 'Read another picture' : 'Read it from a picture') }}</span>
        <span v-if="!step" class="mt-0.5 block text-sm text-muted">Drop, paste, or choose a result screen or an official Best 50.</span>
        <span v-else class="mt-2.5 block h-1.5 overflow-hidden rounded-full bg-bg" role="progressbar" :aria-valuenow="Math.round(done * 100)" aria-valuemin="0" aria-valuemax="100" aria-label="Reading the picture">
          <span class="block h-full rounded-full bg-accent transition-[width] duration-300" :style="{ width: `${Math.max(4, done * 100)}%` }" />
        </span>
      </span>
      <button v-if="step" type="button" class="btn-soft relative !px-3 !py-1.5 !text-xs" @click.prevent="stop">Stop</button>
    </label>

    <p v-if="message" role="status" class="text-sm" :class="failed ? 'text-byd' : 'text-muted'">{{ message }}</p>
    <p v-else-if="!plays.length" class="text-xs text-dim">The picture is read on your device and is not uploaded. The first time, this downloads about 30 MB. A Best 50 takes about half a minute.</p>

    <div v-if="plays.length > 1" class="panel p-2 sm:p-3">
      <div class="flex items-baseline justify-between gap-4 px-2 pb-2 pt-1">
        <h2 class="font-bold">{{ plays.length }} plays found</h2>
        <p v-if="potential !== null" class="text-sm text-muted">Potential <span class="ml-1 text-lg font-bold tabular-nums text-text">{{ potential.toFixed(3) }}</span></p>
      </div>
      <ol class="max-h-96 overflow-y-auto overscroll-contain">
        <li v-for="(p, i) in plays" :key="i">
          <button
            type="button"
            class="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left text-sm enabled:hover:bg-lav/40"
            :class="opened === p ? 'bg-lav' : ''"
            :disabled="!p.song"
            @click="choose(p)"
          >
            <span class="w-6 shrink-0 text-right tabular-nums text-dim">{{ i + 1 }}</span>
            <JacketImage v-if="p.song" :src="`/api/jacket/${p.song.slug}?size=sm`" class="h-10 w-10 shrink-0 rounded-md" />
            <span v-else class="h-10 w-10 shrink-0 rounded-md bg-lav/40" />
            <span class="min-w-0 flex-1">
              <span class="block truncate font-semibold">{{ p.song?.title ?? p.title }}</span>
              <span class="block truncate text-xs tabular-nums text-muted">
                <span v-if="p.song && p.difficulty" class="font-semibold" :class="DIFFICULTY_COLOR[p.difficulty as DifficultyCode]?.[0]">{{ p.difficulty }}</span>
                <span v-else>Not on Celest</span> · {{ formatScore(p.score) }}
              </span>
            </span>
            <span class="font-bold tabular-nums">{{ p.rating?.toFixed(3) ?? '—' }}</span>
          </button>
        </li>
      </ol>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue';
import { ScanText } from '@lucide/vue';
import { formatScore } from '~/utils/arcaea-rating';
import { DIFFICULTY_COLOR, type DifficultyCode } from '~/utils/difficulty';
import type { ReaderSong, ReadPlay } from '~/utils/play-reader';

const props = defineProps<{ songs: ReaderSong[] }>();
/** A play to show in the calculator. */
const emit = defineEmits<{ open: [play: ReadPlay] }>();

const { step, done, read, stop } = usePlayReader();
const input = ref<HTMLInputElement>();
const over = ref(false);
const picture = ref('');
const message = ref('');
const failed = ref(false);
const plays = shallowRef<ReadPlay[]>([]);
const opened = shallowRef<ReadPlay | null>(null);

/** As the game counts it: the best 10 once more on top of the best 50. Only with all of them. */
const potential = computed(() => {
  const ratings = plays.value.flatMap((p) => p.rating ?? []).sort((a, b) => b - a);
  const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
  return ratings.length === 50 ? (sum(ratings.slice(0, 10)) + sum(ratings)) / 60 : null;
});

function choose(play: ReadPlay) {
  opened.value = play;
  emit('open', play);
}

function say(text: string, isFailure = false) {
  message.value = text;
  failed.value = isFailure;
}

async function start(file: File | null | undefined) {
  if (!file || step.value) return;
  if (!file.type.startsWith('image/')) return say('That is not a picture.', true);
  if (!props.songs.length) return say('The songs are still loading. Try again in a moment.', true);
  URL.revokeObjectURL(picture.value);
  picture.value = URL.createObjectURL(file);
  plays.value = [];
  opened.value = null;
  say('');
  try {
    const found = await read(file, props.songs);
    if (!found) return say('Stopped.');
    plays.value = found;
    if (!found.length) return say('No score was found in this picture. Use the whole screen, without cropping or a filter.', true);
    if (found.length > 1) return say('Choose a play to open it in the calculator.');
    const [play] = found;
    choose(play!);
    if (!play!.song) say('The score was read, but not the song. Search for it above.');
    else if (!play!.difficulty) say('Choose the difficulty, and check the song, score, and clear type.');
    else say('Check that the song, difficulty, score, and clear type are right.');
  } catch {
    say('This picture could not be read. Check your connection and try again.', true);
  }
}

function onChoose() {
  const file = input.value!.files?.[0];
  input.value!.value = ''; // so the same picture can be chosen again
  start(file);
}
function onDrop(e: DragEvent) {
  over.value = false;
  start(e.dataTransfer?.files[0]);
}
function onPaste(e: ClipboardEvent) {
  const file = [...(e.clipboardData?.files ?? [])].find((f) => f.type.startsWith('image/'));
  if (file) start(file);
}
defineExpose({ pick: () => input.value!.click() });
onMounted(() => window.addEventListener('paste', onPaste));
onBeforeUnmount(() => {
  window.removeEventListener('paste', onPaste);
  URL.revokeObjectURL(picture.value);
});
</script>
