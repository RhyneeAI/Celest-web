<template>
  <div v-if="song" class="space-y-6">
    <NuxtLink to="/" class="text-sm text-muted hover:text-text">← Songs</NuxtLink>

    <header class="flex flex-col gap-5 sm:flex-row">
      <div class="relative h-40 w-40 shrink-0 overflow-hidden rounded-md sm:h-52 sm:w-52" :style="{ background: jacketGradient(song.slug) }">
        <img
          :src="`/api/jacket/${song.slug}?size=md`"
          alt=""
          class="absolute inset-0 h-full w-full object-cover"
          @error="(e: Event) => ((e.target as HTMLElement).style.display = 'none')"
        />
      </div>
      <div class="min-w-0 flex-1 space-y-4">
        <div>
          <h1 class="break-words text-2xl font-semibold leading-tight sm:text-3xl">{{ song.title }}</h1>
          <p class="mt-1 text-muted">{{ song.artist }}</p>
        </div>
        <dl class="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
          <div v-for="[label, value] in meta" :key="label" class="min-w-0">
            <dt class="text-xs text-dim">{{ label }}</dt>
            <dd class="break-words">{{ value }}</dd>
          </div>
        </dl>
        <div class="flex flex-wrap gap-2 text-[13px] font-semibold">
          <NuxtLink to="/calculator" class="rounded-md bg-text px-3 py-1.5 text-bg hover:bg-text/90">Calculator</NuxtLink>
          <a v-if="song.hasServerPackage" :href="`/api/songs/${song.slug}/download`" download class="rounded-md border border-line px-3 py-1.5 hover:bg-card">Download package (.zip)</a>
          <a v-if="(song as any).isOfficial" :href="fandomWikiUrl" target="_blank" rel="noopener noreferrer" class="rounded-md border border-line px-3 py-1.5 hover:bg-card">Arcaea Wiki ↗</a>
        </div>
      </div>
    </header>

    <section class="min-w-0">
      <h2 class="mb-2 text-sm font-semibold">Charts</h2>
      <div class="overflow-x-auto">
        <table class="w-full min-w-[520px] text-sm">
          <thead class="text-left text-xs text-dim">
            <tr class="border-b border-line">
              <th class="py-2 pr-4 font-normal">Difficulty</th>
              <th class="py-2 pr-4 text-right font-normal">Level</th>
              <th class="py-2 pr-4 text-right font-normal">Constant</th>
              <th class="py-2 pr-4 text-right font-normal">Notes</th>
              <th class="py-2 font-normal">Charter</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-line">
            <tr v-for="c in charts" :key="c.difficulty">
              <td class="py-2.5 pr-4 font-semibold" :class="getDiffColor(c.difficulty)[0]">{{ c.difficulty }}</td>
              <td class="py-2.5 pr-4 text-right text-lg font-semibold tabular-nums">{{ c.level }}</td>
              <td class="py-2.5 pr-4 text-right tabular-nums">{{ c.constant ? Number(c.constant).toFixed(1) : '—' }}</td>
              <td class="py-2.5 pr-4 text-right tabular-nums text-muted">{{ c.noteCount ? c.noteCount.toLocaleString('en-US') : '—' }}</td>
              <td class="py-2.5 text-muted">{{ c.chartDesigner || '—' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <ChartPreview v-if="previews.length" :key="song.slug" :song-id="song.slug" :charts="previews" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { jacketGradient } from '~/utils/jacket';
import { DIFFICULTY_COLOR, type DifficultyCode } from '~/utils/difficulty';
import { levelValue } from '~/utils/level';

const route = useRoute();
const slug = computed(() => route.params.slug as string);

const { data } = await useFetch(`/api/songs/${slug.value}`);
const song = computed(() => data.value?.song);
const charts = computed(() => data.value?.charts || []);

// Level 0 is a placeholder for a difficulty that does not exist.
const previews = computed(() =>
  (song.value as any)?.hasServerPackage ? (charts.value as any[]).filter((c) => c.ratingClass !== undefined && levelValue(c.level) > 0).map((c) => ({ rc: c.ratingClass, difficulty: c.difficulty, level: c.level })) : [],
);

const fandomWikiUrl = computed(() => {
  if (!song.value?.title) return 'https://arcaea.fandom.com/wiki/Arcaea_Wiki';
  const cleanTitle = song.value.title.replace(/ /g, '_');
  return `https://arcaea.fandom.com/wiki/${encodeURIComponent(cleanTitle)}`;
});

function getDiffColor(diff: string) {
  return DIFFICULTY_COLOR[diff as DifficultyCode] || ['text-gray-400', 'bg-gray-400'];
}

const meta = computed(() => {
  const s: any = song.value ?? {};
  return [
    ['Pack', s.packName || 'Memory Archive (Single)'],
    ['BPM', s.bpm || '—'],
    ['Length', formatLength(s.length)],
    ['Side', formatSide(s.side)],
    ['Released', s.releasedAt || '—'],
    ['Version', s.version || '—'],
    ['Composer', s.composer || s.artist || '—'],
  ];
});

function formatSide(val: string | null | undefined) {
  if (!val) return '—';
  return val.toLowerCase().endsWith('side') ? val : `${val} Side`;
}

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
