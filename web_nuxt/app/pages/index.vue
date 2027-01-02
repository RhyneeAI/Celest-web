<template>
  <SongBrowser :songs="songs" :loading="!data && !error">
    <div class="grid items-center gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_25rem]">
      <div class="space-y-6">
        <PageHead title="Find your next chart" text="Every song on the Celest server, with 3D chart previews, constants, and note counts." />
        <dl class="flex gap-8 sm:gap-12">
          <div v-for="[label, value] in totals" :key="label" class="flex flex-col-reverse">
            <dt class="text-sm text-muted">{{ label }}</dt>
            <dd class="text-3xl font-bold tabular-nums sm:text-4xl"><span v-if="!data && !error" class="skeleton my-1 block h-7 w-16 sm:h-8" /><template v-else>{{ value.toLocaleString('en-US') }}</template></dd>
          </div>
        </dl>
        <nav aria-label="Song lists" class="flex gap-1">
          <NuxtLink v-for="t in songTabs" :key="t.to" :to="t.to" class="pill" :class="t.to === '/' ? 'pill-on' : ''">{{ t.label }}</NuxtLink>
        </nav>
      </div>

      <section v-if="popular?.length || popularStatus === 'pending'" class="panel p-2">
        <div class="flex items-baseline justify-between gap-4 px-2 pb-1 pt-1.5">
          <h2 class="font-bold">Most played this week</h2>
          <NuxtLink to="/leaderboard/songs" class="text-sm font-semibold text-accent hover:underline">See all</NuxtLink>
        </div>
        <div v-if="!popular" role="status" aria-label="Loading">
          <div v-for="i in 3" :key="i" class="flex items-center gap-3 p-2">
            <span class="skeleton h-12 w-12" />
            <span class="flex-1 space-y-2"><span class="skeleton block h-4 w-3/5" /><span class="skeleton block h-3 w-2/5" /></span>
          </div>
        </div>
        <ol v-else>
          <li v-for="s in popular" :key="s.songId">
            <NuxtLink :to="`/songs/${s.songId}`" class="flex items-center gap-3 rounded-lg p-2 hover:bg-lav/50">
              <JacketImage :src="`/api/jacket/${s.songId}?size=sm`" class="h-12 w-12 shrink-0 rounded-md" />
              <span class="min-w-0 flex-1">
                <span class="block truncate text-sm font-semibold">{{ s.title }}</span>
                <span class="block truncate text-xs text-muted">{{ s.artist }}</span>
              </span>
              <span class="shrink-0 text-right text-xs text-muted"><b class="block text-base font-bold tabular-nums leading-5" :class="s.rank === 1 ? 'text-gold' : 'text-text'">{{ formatCount(s.plays) }}</b>{{ s.plays === 1 ? 'play' : 'plays' }}</span>
            </NuxtLink>
          </li>
        </ol>
      </section>
    </div>
  </SongBrowser>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { formatCount } from '~/utils/count';
import { isPlayable } from '~/utils/level';
import { songTabs } from '~/utils/nav';

useHead({ title: 'Songs — Celest' });

const [{ data, error }, { data: popular, status: popularStatus }] = await Promise.all([
  useFetch<{ songs: any[] }>('/api/celest/charts', { lazy: true }),
  // Without the game server the page still works, only this row is missing.
  useFetch('/api/leaderboard/songs', { lazy: true, query: { days: 7 }, transform: (r: any): { songId: string; title: string; artist: string; plays: number; rank: number }[] => r.entries.slice(0, 3) }),
]);

const songs = computed(() =>
  (data.value?.songs || []).map((s: any) => ({
    ...s,
    slug: s.id,
    releasedAt: String(s.date).padStart(12, '0'),
  })),
);
const totals = computed<[string, number][]>(() => [
  ['Songs', songs.value.length],
  ['Charts', songs.value.reduce((n, s) => n + s.charts.filter((c: any) => isPlayable(c.level)).length, 0)],
  ['Packs', new Set(songs.value.map((s) => s.pack)).size],
]);
</script>
