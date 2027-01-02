<template>
  <div class="space-y-6 sm:space-y-8">
    <!-- The introduction makes room for the results while searching. -->
    <slot v-if="!search.trim()" />

    <section class="space-y-4">
      <div class="flex items-baseline justify-between gap-4">
        <h2 class="section-title truncate">{{ search.trim() ? `Results for “${search.trim()}”` : 'All songs' }}</h2>
        <p v-if="!loading" class="shrink-0 text-[13px] tabular-nums text-muted" aria-live="polite">{{ filtered.length.toLocaleString('en-US') }} {{ filtered.length === 1 ? 'song' : 'songs' }}</p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <div class="pill-group" role="group" aria-label="Sort by">
          <button v-for="(label, key) in SORTS" :key="key" type="button" :aria-pressed="sort === key" class="pill !py-1.5" :class="sort === key ? 'pill-on' : ''" @click="sort = key">{{ label }}</button>
        </div>
        <button v-if="player" type="button" :aria-pressed="mine" class="pill bg-card/70 !px-3 ring-1 ring-inset ring-accent/10" :class="mine ? 'pill-on' : ''" @click="mine = !mine">
          <Star class="mr-1.5 h-4 w-4 text-gold" :class="mine ? 'fill-gold' : ''" aria-hidden="true" />My stars
        </button>
        <div class="flex w-full min-w-0 items-center gap-2 text-[13px] lg:ml-auto lg:w-auto">
          <select v-model="difficulty" aria-label="Difficulty" class="field min-w-0 flex-1 !px-1.5 !py-2 !text-[13px] sm:!px-2.5 sm:flex-none">
            <option value="">Difficulty</option>
            <option v-for="d in DIFFICULTY_ORDER" :key="d" :value="d">{{ d }}</option>
          </select>
          <select v-model="level" aria-label="Level" class="field min-w-0 flex-1 !px-1.5 !py-2 !text-[13px] sm:!px-2.5 sm:flex-none">
            <option value="">Level</option>
            <option v-for="l in levels" :key="l" :value="l">Level {{ l }}</option>
          </select>
          <select v-model="pack" aria-label="Pack" class="field min-w-0 flex-1 !px-1.5 !py-2 !text-[13px] sm:!px-2.5 sm:max-w-[11rem] sm:flex-none">
            <option value="">Pack</option>
            <option v-for="[id, name] in packs" :key="id" :value="id">{{ name }}</option>
          </select>
          <div class="ml-auto flex shrink-0 rounded-lg border border-accent/10 bg-card/80 p-0.5" role="group" aria-label="Layout">
            <button v-for="v in VIEWS" :key="v.key" type="button" :aria-pressed="view === v.key" :aria-label="v.label" :title="v.label" class="rounded-md p-2" :class="view === v.key ? 'bg-lav text-text' : 'text-muted hover:text-text'" @click="view = v.key">
              <component :is="v.icon" class="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div v-if="loading" role="status" aria-label="Loading songs" class="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
        <SongCardSkeleton v-for="i in 10" :key="i" />
      </div>
      <template v-else-if="filtered.length">
        <SongTable v-if="view === 'list'" :songs="shown" />
        <ul v-else class="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
          <li v-for="song in shown" :key="song.slug" class="min-w-0"><SongCard :song="song" :stars="starsOf(song.slug)" :starred="isStarred(song.slug)" /></li>
        </ul>
      </template>
      <div v-else class="panel px-6 py-16 text-center text-sm text-muted">
        <p>{{ mine ? 'No starred songs match. Open a song to give it a star.' : 'No songs match.' }}</p>
        <button type="button" class="btn-soft mt-4" @click="clear">Clear search and filters</button>
      </div>

      <div v-if="shown.length < filtered.length" class="pt-2 text-center">
        <button type="button" class="btn-soft" @click="visibleCount += STEP">Show more ({{ filtered.length - shown.length }} left)</button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { LayoutGrid, List, Star } from '@lucide/vue';
import { levelValue } from '~/utils/level';
import { searchTest } from '~/utils/search';
import { DIFFICULTY_ORDER } from '~/utils/difficulty';

const props = defineProps<{ songs: any[]; loading?: boolean }>();
const route = useRoute();

const SORTS = { newest: 'Newest', title: 'Title', level: 'Level', stars: 'Most stars', default: 'Game order' };
const VIEWS = [
  { key: 'grid', label: 'Cards', icon: LayoutGrid },
  { key: 'list', label: 'List', icon: List },
] as const;
const STEP = 60;

const search = useSongSearch();
const sort = ref<keyof typeof SORTS>('newest');
const difficulty = ref('');
const level = ref('');
const player = usePlayer();
const mine = ref(false);
const pack = ref(String(route.query.pack ?? ''));
const visibleCount = ref(STEP);
// A cookie, so the server already renders the layout this visitor picked.
const view = useCookie<'grid' | 'list'>('song-view', { default: () => 'grid', maxAge: 31_536_000, sameSite: 'lax' });
const { starsOf, isStarred } = useStars();

const packs = computed(() => [...new Map<string, string>(props.songs.map((s) => [s.pack, s.packName]))].sort((a, b) => a[1].localeCompare(b[1])));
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
    if (mine.value && !isStarred(s.slug)) return false;
    if (pack.value && s.pack !== pack.value) return false;
    if (found && !found(s.search)) return false;
    const charts = scoped(s);
    if (!charts.length) return false;
    return !level.value || charts.some((c: any) => String(c.level) === level.value);
  });

  if (sort.value === 'title') list.sort((a, b) => a.title.localeCompare(b.title));
  if (sort.value === 'newest') list.sort((a, b) => String(b.releasedAt ?? '').localeCompare(String(a.releasedAt ?? '')));
  if (sort.value === 'stars') list.sort((a, b) => starsOf(b.slug) - starsOf(a.slug));
  if (sort.value === 'level') list.sort((a, b) => top(b) - top(a));
  return list;
});
const shown = computed(() => filtered.value.slice(0, visibleCount.value));

watch([search, difficulty, level, sort, pack, mine], () => (visibleCount.value = STEP));
// The search field stays in view while the list is scrolled, so bring the results back to it.
watch(search, () => window.scrollTo(0, 0));

function clear() {
  search.value = difficulty.value = level.value = pack.value = '';
  mine.value = false;
}
</script>
