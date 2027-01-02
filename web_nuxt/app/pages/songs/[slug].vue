<template>
  <div v-if="song" class="space-y-6">
    <!-- The jacket, blurred, lights the page. -->
    <div aria-hidden="true" class="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <img :src="`/api/jacket/${song.slug}?size=sm`" alt="" class="h-full w-full scale-125 object-cover opacity-25 blur-3xl saturate-150" />
      <div class="absolute inset-0 bg-gradient-to-b from-bg/30 via-bg/70 to-bg" />
    </div>

    <NuxtLink to="/" class="text-sm font-semibold text-muted hover:text-text">← Songs</NuxtLink>

    <div class="grid items-start gap-x-10 gap-y-8 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <!-- On phones the cover sits beside the title, and these facts come last. -->
      <aside class="order-last space-y-5 lg:order-none lg:sticky lg:top-24">
        <JacketImage :src="`/api/jacket/${song.slug}?size=md`" eager class="hidden aspect-square rounded-xl ring-1 ring-accent/20 lg:block" />
        <dl class="panel divide-y divide-accent/10 px-4 text-sm">
          <div v-for="[label, value] in meta" :key="label" class="flex justify-between gap-6 py-2.5">
            <dt class="shrink-0 text-muted">{{ label }}</dt>
            <dd class="min-w-0 break-words text-right font-semibold">{{ value }}</dd>
          </div>
        </dl>
      </aside>

      <div class="min-w-0 space-y-8">
        <header class="flex flex-wrap items-center gap-x-5 gap-y-4">
          <JacketImage :src="`/api/jacket/${song.slug}?size=md`" eager class="h-24 w-24 shrink-0 rounded-xl ring-1 ring-accent/20 lg:hidden" />
          <div class="min-w-0 flex-1">
            <h1 class="break-words text-2xl font-bold leading-tight sm:text-4xl">{{ song.title }}</h1>
            <p class="mt-1 text-muted sm:text-lg">{{ song.artist }}</p>
          </div>
          <div class="flex w-full flex-wrap gap-2 xl:w-auto">
            <StarButton :key="song.slug" :song-id="song.slug" class="flex-1 sm:flex-none" />
            <NuxtLink :to="`/calculator?song=${song.slug}`" class="btn-main flex-1 whitespace-nowrap sm:flex-none">Calculate rating</NuxtLink>
            <NuxtLink :to="`/leaderboard/scores?song=${song.slug}`" class="btn-soft flex-1 whitespace-nowrap sm:flex-none">Scores</NuxtLink>
            <a v-if="song.hasServerPackage && !song.official" :href="`/api/songs/${song.slug}/download`" download class="btn-soft flex-1 whitespace-nowrap sm:flex-none">Download .zip</a>
          </div>
        </header>

        <ul aria-label="Charts" class="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))]">
          <li v-for="c in charts" :key="c.ratingClass" class="overflow-hidden rounded-xl bg-card/70 ring-1 ring-inset ring-accent/10">
            <span class="block h-1" :class="DIFFICULTY_COLOR[c.difficulty as DifficultyCode][1]" />
            <div class="p-3.5">
              <p class="flex items-baseline justify-between font-bold" :class="DIFFICULTY_COLOR[c.difficulty as DifficultyCode][0]">
                <span class="text-sm">{{ c.difficulty }}</span><span class="text-3xl leading-8 tabular-nums">{{ c.level }}</span>
              </p>
              <dl class="mt-2 space-y-0.5 text-sm">
                <div class="flex justify-between"><dt class="text-muted">Constant</dt><dd class="font-semibold tabular-nums">{{ c.constant ? Number(c.constant).toFixed(1) : '—' }}</dd></div>
                <div class="flex justify-between"><dt class="text-muted">Notes</dt><dd class="font-semibold tabular-nums">{{ c.noteCount ? c.noteCount.toLocaleString('en-US') : '—' }}</dd></div>
              </dl>
              <p v-if="c.chartDesigner && c.chartDesigner !== '-'" class="mt-2 break-words text-xs text-muted">Chart by {{ c.chartDesigner }}</p>
            </div>
          </li>
        </ul>

        <ChartPreview v-if="previews.length" :key="song.slug" :song-id="song.slug" :title="song.title" :artist="song.artist" :music="!song.official" :bpm-base="song.bpmBase" :charts="previews" />
        <p v-else class="panel px-6 py-16 text-center text-sm text-muted">This song has no chart to preview yet.</p>
      </div>
    </div>
  </div>
  <div v-else role="status" aria-label="Loading the song" class="grid items-start gap-x-10 gap-y-8 pt-11 lg:grid-cols-[17rem_minmax(0,1fr)]">
    <div class="hidden space-y-5 lg:block"><div class="skeleton aspect-square !rounded-xl" /><div class="skeleton h-60 !rounded-xl" /></div>
    <div class="space-y-8">
      <div class="flex items-center gap-5"><span class="skeleton h-24 w-24 shrink-0 !rounded-xl lg:hidden" /><span class="flex-1 space-y-3"><span class="skeleton block h-9 w-3/5" /><span class="skeleton block h-5 w-2/5" /></span></div>
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))]"><span v-for="i in 3" :key="i" class="skeleton h-36 !rounded-xl" /></div>
      <div class="skeleton aspect-[4/3] !rounded-xl sm:aspect-video" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue';
import { DIFFICULTY_COLOR, type DifficultyCode } from '~/utils/difficulty';
import { isPlayable } from '~/utils/level';

const route = useRoute();
const slug = computed(() => route.params.slug as string);

const { data, error } = await useFetch(`/api/songs/${slug.value}`, { lazy: true });
const failure = () => createError({ statusCode: error.value?.statusCode || 500, statusMessage: 'Song not found', fatal: true });
if (error.value) throw failure();
watch(error, (e) => e && showError(failure()));
const song = computed<any>(() => data.value?.song);
useHead({ title: () => `${song.value?.title ?? 'Song'} — Celest` });
const charts = computed(() => ((data.value?.charts || []) as any[]).filter((c) => isPlayable(String(c.level))));

const previews = computed(() =>
  song.value?.hasServerPackage ? charts.value.filter((c) => c.ratingClass !== undefined).map((c) => ({ rc: c.ratingClass, difficulty: c.difficulty, level: c.level, charter: c.chartDesigner === '-' ? '' : c.chartDesigner, background: c.background })) : [],
);

const meta = computed(() => {
  const s = song.value ?? {};
  return [
    ['Pack', s.packName || 'Single'],
    ['BPM', s.bpm || '—'],
    ['Length', formatLength(s.length)],
    ['Side', s.side || '—'],
    ['Released', s.releasedAt || '—'],
    ['Version', s.version || '—'],
    ...(s.composer && s.composer !== s.artist ? [['Composer', s.composer]] : []),
  ];
});

function formatLength(val: string | number | null | undefined) {
  if (!val) return '—';
  if (typeof val === 'string' && val.includes(':')) return val;
  const num = Number(val);
  if (isNaN(num) || num <= 0) return String(val);
  const m = Math.floor(num / 60);
  const s = Math.floor(num % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}
</script>
