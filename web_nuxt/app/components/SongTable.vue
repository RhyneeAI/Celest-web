<template>
  <div>
    <!-- Filters -->
    <div class="sticky top-14 z-20 -mx-4 space-y-2 border-b border-violet bg-bg/95 px-4 pb-2 pt-1 backdrop-blur sm:-mx-6 sm:px-6">
      <input
        v-model="search"
        type="search"
        placeholder="Search title, artist, romaji, or pack"
        class="w-full rounded-lg bg-card px-4 py-2.5 text-sm text-text placeholder-dim focus:outline-none focus:ring-2 focus:ring-pst/60"
      />

      <div class="flex flex-wrap items-center gap-2 text-[13px]">
        <select v-model="difficulty" aria-label="Difficulty" class="rounded-lg bg-card px-2 py-1.5">
          <option value="">All difficulties</option>
          <option v-for="d in DIFFICULTY_ORDER" :key="d" :value="d">{{ d }}</option>
        </select>
        <select v-model="level" aria-label="Level" class="rounded-lg bg-card px-2 py-1.5">
          <option value="">All levels</option>
          <option v-for="l in levels" :key="l" :value="l">Level {{ l }}</option>
        </select>
        <select v-model="sort" aria-label="Sort" class="rounded-lg bg-card px-2 py-1.5">
          <option value="default">Game order</option>
          <option value="title">Title A–Z</option>
          <option value="newest">Newest first</option>
          <option value="level">Highest level</option>
        </select>
        <select v-model="pack" aria-label="Pack" class="max-w-[11rem] rounded-lg bg-card px-2 py-1.5">
          <option value="">All packs</option>
          <option v-for="[id, name] in packs" :key="id" :value="id">{{ name }}</option>
        </select>
        <span class="ml-auto tabular-nums text-muted">{{ filtered.length }} / {{ songs.length }}</span>
      </div>

      <div class="grid items-end text-[11px] font-semibold" :class="COLUMNS">
        <span></span>
        <span class="text-muted">Song</span>
        <span class="text-center text-pst">PST</span>
        <span class="text-center text-prs">PRS</span>
        <span class="text-center text-ftr">FTR</span>
        <span class="text-center text-muted">EX</span>
      </div>
    </div>

    <ul v-if="filtered.length" class="divide-y divide-violet/70">
      <li v-for="song in filtered.slice(0, visibleCount)" :key="song.slug">
        <NuxtLink
          :to="`/songs/${song.slug}`"
          class="grid items-center py-2 hover:bg-card focus-visible:bg-card"
          :class="COLUMNS"
        >
          <span class="relative block aspect-square overflow-hidden rounded" :style="{ background: jacketGradient(song.slug) }">
            <img :src="`/api/jacket/${song.slug}?size=sm`" alt="" loading="lazy" class="absolute inset-0 h-full w-full object-cover" />
          </span>
          <span class="min-w-0">
            <span class="block truncate text-sm font-semibold">{{ song.title }}</span>
            <span class="block truncate text-xs text-muted">
              {{ song.artist }}<span class="hidden text-dim sm:inline"> · {{ song.packName }}</span>
            </span>
          </span>
          <span
            v-for="(c, rc) in base(song)"
            :key="rc"
            class="text-center text-[15px] font-semibold tabular-nums"
            :class="c ? DIFFICULTY_COLOR[c.difficulty as DifficultyCode]?.[0] : 'text-dim'"
            :title="c?.difficulty"
          >
            {{ c?.level ?? '–' }}
          </span>
          <span class="flex flex-col items-center text-[15px] font-semibold leading-tight tabular-nums">
            <span v-for="c in extras(song)" :key="c.difficulty" :class="DIFFICULTY_COLOR[c.difficulty as DifficultyCode]?.[0]" :title="c.difficulty">
              {{ c.level }}
            </span>
          </span>
        </NuxtLink>
      </li>
    </ul>

    <p v-else class="py-16 text-center text-sm text-muted">No songs match these filters.</p>

    <div v-if="visibleCount < filtered.length" class="py-5 text-center">
      <button type="button" class="rounded-lg bg-card px-5 py-2 text-sm font-semibold hover:bg-card-alt" @click="visibleCount += 100">
        Show more ({{ filtered.length - visibleCount }} left)
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { jacketGradient } from '~/utils/jacket';
import { levelValue } from '~/utils/level';
import { searchTest } from '~/utils/search';
import { DIFFICULTY_COLOR, DIFFICULTY_ORDER, type DifficultyCode } from '~/utils/difficulty';

const COLUMNS = 'grid-cols-[44px_minmax(0,1fr)_repeat(4,2.25rem)] gap-x-2 sm:grid-cols-[52px_minmax(0,1fr)_repeat(4,3.5rem)] sm:gap-x-3';

const props = defineProps<{ songs: any[] }>();
const route = useRoute();
const pack = ref(String(route.query.pack ?? ''));
const packs = computed(() => [...new Map<string, string>(props.songs.map((s) => [s.pack, s.packName]))].sort((a, b) => a[1].localeCompare(b[1])));

const search = ref('');
const difficulty = ref('');
const level = ref('');
const sort = ref('default');
const visibleCount = ref(100);

const levels = computed(() => {
  const all = props.songs.flatMap((s) => s.charts.map((c: any) => String(c.level)));
  return [...new Set(all)].filter((l) => levelValue(l) > 0).sort((a, b) => levelValue(b) - levelValue(a));
});

/** Charts that pass the difficulty filter; level filter and level sort both read these. */
function scoped(song: any): any[] {
  return difficulty.value ? song.charts.filter((c: any) => c.difficulty === difficulty.value) : song.charts;
}

function top(song: any): number {
  return Math.max(0, ...scoped(song).map((c: any) => levelValue(c.level)));
}

const filtered = computed(() => {
  const found = searchTest(search.value);
  const list = props.songs.filter((s) => {
    if (pack.value && s.pack !== pack.value) return false;
    if (found && !found(s.search)) return false;
    const charts = scoped(s);
    if (!charts.length) return false;
    return !level.value || charts.some((c: any) => String(c.level) === level.value);
  });

  if (sort.value === 'title') list.sort((a, b) => a.title.localeCompare(b.title));
  if (sort.value === 'newest') list.sort((a, b) => String(b.releasedAt ?? '').localeCompare(String(a.releasedAt ?? '')));
  if (sort.value === 'level') list.sort((a, b) => top(b) - top(a));
  return list;
});

watch([search, difficulty, level, sort, pack], () => (visibleCount.value = 100));

/** Past, Present, and Future, with nothing where the song has no such chart. Dream and Stella sit in the Future slot. */
function base(song: any): any[] {
  return [0, 1, 2].map((rc) => song.charts.find((c: any) => c.rc === rc && (c.level === '?' || levelValue(c.level) > 0)));
}

function extras(song: any): any[] {
  return song.charts.filter((c: any) => c.rc > 2);
}
</script>
