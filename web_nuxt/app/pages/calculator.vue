<template>
  <div class="space-y-6 pb-20 lg:pb-0">
    <PageHead title="Rating calculator" text="Pick a chart and type a score, or let a picture of the play fill it in.">
      <NuxtLink v-if="player" to="/account" class="panel flex items-center gap-4 px-4 py-2.5 hover:ring-accent/40">
        <span class="text-xs font-semibold text-muted">Your Potential</span>
        <span class="text-xl font-bold tabular-nums">{{ player.ratingPtt.toFixed(3) }}</span>
      </NuxtLink>
    </PageHead>

    <div class="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div class="min-w-0 space-y-5">
        <section class="panel relative isolate">
          <!-- The jacket colours the panel. Clipped on its own, so the list of songs can hang over the edge. -->
          <div class="absolute inset-0 -z-10 overflow-hidden rounded-xl" aria-hidden="true">
            <img v-if="selectedSong" :src="`/api/jacket/${selectedSong.slug}?size=sm`" alt="" class="h-full w-full scale-125 object-cover opacity-30 blur-3xl" />
          </div>

          <div class="relative p-4 pb-0 sm:p-6 sm:pb-0">
            <Search class="pointer-events-none absolute left-7 top-7 h-5 w-5 text-dim sm:left-9 sm:top-9" aria-hidden="true" />
            <input v-model="searchQuery" type="search" placeholder="Search a song by title or artist" aria-label="Search a song" class="field w-full !bg-bg/70 !py-3 !pl-11 !pr-14 lg:!pr-3.5" @keydown.enter.prevent="filteredSongs[0] && selectSong(filteredSongs[0])" />
            <!-- The picture reader is further down on a phone. -->
            <button type="button" aria-label="Read a play from a picture" class="absolute right-5 top-5 rounded-lg bg-lav p-2.5 text-accent sm:right-7 sm:top-7 lg:hidden" @click="reader?.pick()"><ScanText class="h-[1.125rem] w-[1.125rem]" aria-hidden="true" /></button>
            <ul v-if="searchQuery && filteredSongs.length" class="absolute inset-x-4 z-20 mt-1 max-h-80 divide-y divide-accent/10 overflow-y-auto rounded-lg bg-card shadow-2xl ring-1 ring-accent/20 sm:inset-x-6">
              <li v-for="s in filteredSongs" :key="s.slug">
                <button type="button" class="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-lav/50" @click="selectSong(s)">
                  <JacketImage :src="`/api/jacket/${s.slug}?size=sm`" class="h-10 w-10 shrink-0 rounded-md" />
                  <span class="min-w-0 flex-1">
                    <span class="block truncate text-sm font-semibold">{{ s.title }}</span>
                    <span class="block truncate text-xs text-muted">{{ s.artist }} · {{ s.pack }}</span>
                  </span>
                  <span class="flex shrink-0 gap-2 text-xs font-semibold tabular-nums">
                    <span v-for="c in s.charts" :key="c.difficulty" :class="getDifficultyColor(c.difficulty)[0]">{{ c.level }}</span>
                  </span>
                </button>
              </li>
            </ul>
            <p v-else-if="searchQuery" class="mt-2 text-sm text-muted">No songs match.</p>
          </div>

          <p v-if="songsError" class="p-6 text-sm text-muted">The songs could not be loaded. Try again in a minute.</p>
          <div v-else-if="!selectedSong" role="status" aria-label="Loading songs" class="flex gap-4 p-4 sm:gap-6 sm:p-6">
            <span class="skeleton h-24 w-24 shrink-0 sm:h-36 sm:w-36" />
            <span class="flex-1 space-y-2"><span class="skeleton block h-6 w-2/5" /><span class="skeleton block h-4 w-1/4" /><span class="skeleton block h-9 w-3/5" /></span>
          </div>
          <div v-else class="p-4 sm:p-6">
            <div class="flex gap-4 sm:gap-6">
              <JacketImage :src="`/api/jacket/${selectedSong.slug}?size=md${activeChart ? `&diff=${activeChart.rc}` : ''}`" class="h-24 w-24 shrink-0 rounded-lg shadow-lg sm:h-36 sm:w-36" />
              <div class="flex min-w-0 flex-1 flex-col justify-between gap-3">
                <div>
                  <h2 class="truncate text-xl font-bold leading-tight sm:text-2xl"><NuxtLink :to="`/songs/${selectedSong.slug}`" class="hover:text-accent">{{ selectedSong.title }}</NuxtLink></h2>
                  <p class="mt-0.5 truncate text-sm text-muted">{{ selectedSong.artist }} · {{ selectedSong.pack }}</p>
                </div>
                <DifficultyPills class="hidden sm:flex" />
              </div>
            </div>
            <DifficultyPills class="mt-4 flex sm:hidden" />

            <div class="mt-6 flex items-end justify-between gap-4">
              <div class="min-w-0 flex-1">
                <label for="score" class="text-sm font-semibold text-muted">Score</label>
                <input
                  id="score"
                  :value="typing ? score || '' : formatScore(score)"
                  type="text"
                  inputmode="numeric"
                  autocomplete="off"
                  class="block w-full min-w-0 bg-transparent text-4xl font-bold tabular-nums focus:outline-none sm:text-6xl"
                  @focus="typing = true"
                  @blur="typing = false"
                  @input="typeScore"
                  @keydown.enter="($event.target as HTMLInputElement).blur()"
                />
              </div>
              <p class="pb-1 text-3xl font-bold text-accent sm:text-5xl" aria-label="Grade">{{ calculatedGrade }}</p>
            </div>
            <input v-model.number="score" type="range" :min="8_500_000" :max="10_000_000" step="1000" aria-label="Score" class="mt-3 w-full accent-accent" />

            <div class="mt-5 flex flex-wrap gap-1.5" role="group" aria-label="Clear type">
              <button v-for="l in lamps" :key="l.key" type="button" :aria-pressed="lamp === l.key" class="pill !px-3 !py-1.5 ring-1 ring-inset ring-accent/15" :class="lamp === l.key ? 'pill-on !ring-accent/60' : 'bg-bg/40'" @click="chooseLamp(l.key)">{{ l.label }}</button>
            </div>
          </div>
        </section>

        <PictureReader ref="reader" :songs="allAvailableSongs" @open="openPlay" />
      </div>

      <aside class="min-w-0 space-y-5 lg:sticky lg:top-24 lg:self-start">
        <section class="panel space-y-3 p-4 sm:p-5">
          <p class="text-sm font-semibold text-muted">Play rating</p>
          <p class="text-6xl font-bold tabular-nums" aria-live="polite">{{ calculatedRating !== null ? calculatedRating.toFixed(3) : '—' }}</p>
          <dl v-if="breakdown" class="divide-y divide-accent/10 border-t border-accent/10 text-sm">
            <div v-for="[label, value] in breakdown" :key="label" class="flex justify-between py-1.5">
              <dt class="text-muted">{{ label }}</dt>
              <dd class="tabular-nums">{{ value }}</dd>
            </div>
          </dl>
          <p v-else-if="selectedSong" class="text-sm text-muted">This chart has no mapped constant yet.</p>
          <button type="button" :disabled="calculatedRating === null" class="btn-main w-full" @click="saveToHistory">{{ justSaved ? 'Saved' : 'Save to history' }}</button>
        </section>

        <section class="panel p-4 sm:p-5">
          <h2 class="font-bold">With another score</h2>
          <ul class="mt-2 text-sm">
            <li v-for="t in targets" :key="t.score">
              <button type="button" class="flex w-full items-center rounded-lg px-2 py-2 text-left tabular-nums hover:bg-lav/40" :class="score === t.score ? 'bg-lav/60' : ''" @click="score = t.score">
                <span class="w-24 font-semibold">{{ t.label }}</span>
                <span class="flex-1 text-muted">{{ formatScore(t.score) }}</span>
                <span class="font-bold">{{ t.rating === null ? '—' : t.rating.toFixed(3) }}</span>
              </button>
            </li>
          </ul>
        </section>

        <section class="panel p-4 sm:p-5">
          <div class="flex items-baseline justify-between">
            <h2 class="font-bold">History on this device</h2>
            <button v-if="history.length" type="button" class="text-xs text-muted underline underline-offset-4 hover:text-text" @click="clearHistory">Clear</button>
          </div>
          <p v-if="!history.length" class="mt-2 text-sm text-muted">Nothing saved yet.</p>
          <ul v-else class="mt-2 max-h-80 divide-y divide-accent/10 overflow-y-auto">
            <li v-for="item in history" :key="item.id" class="flex items-center gap-3 py-2 text-sm">
              <span class="min-w-0 flex-1">
                <span class="block truncate font-semibold">{{ item.title }}</span>
                <span class="block text-xs tabular-nums text-dim">
                  <span :class="getDifficultyColor(item.difficulty)[0]">{{ item.difficulty }}</span> · {{ formatScore(item.score) }} · {{ item.grade }}
                </span>
              </span>
              <span class="font-semibold tabular-nums">{{ item.rating.toFixed(3) }}</span>
            </li>
          </ul>
        </section>
      </aside>
    </div>

    <!-- On phones the result column sits far below the inputs, so keep the number in view. -->
    <div class="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-30 flex items-center gap-4 border-t border-accent/10 bg-card/95 px-4 py-2.5 backdrop-blur lg:hidden">
      <span class="text-xs text-muted">Play rating</span>
      <span class="text-2xl font-semibold tabular-nums">{{ calculatedRating !== null ? calculatedRating.toFixed(3) : '—' }}</span>
      <button type="button" :disabled="calculatedRating === null" class="btn-main ml-auto !py-2" @click="saveToHistory">{{ justSaved ? 'Saved' : 'Save' }}</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, h, onMounted, watch } from 'vue';
import { ScanText, Search } from '@lucide/vue';
import { playRating, modifier, isClear, grade, formatScore, CLEAR_BONUS, type Lamp } from '~/utils/arcaea-rating';
import { DIFFICULTY_COLOR, ratingClassCode, type DifficultyCode } from '~/utils/difficulty';
import type { ReadPlay } from '~/utils/play-reader';
import { foldText, searchTest } from '~/utils/search';

useHead({ title: 'Rating calculator — Celest' });
const route = useRoute();

const { data: me } = await useFetch<{ player: { name: string; ratingPtt: number } | null }>('/api/account/me', { lazy: true });
const player = computed(() => me.value?.player ?? null);

// `transform` also shrinks what gets embedded in the server-rendered page.
const { data: celestData, error: songsError } = await useFetch('/api/celest/charts', {
  key: 'calculator-celest',
  lazy: true,
  transform: (r: any) => (r.songs || []).map((s: any) => toSong(s)),
});

function toSong(s: any) {
  return {
    slug: s.id,
    title: s.title,
    artist: s.artist,
    pack: s.packName,
    search: s.search,
    charts: s.charts
      .map((c: any) => ({
        rc: c.rc,
        difficulty: c.difficulty,
        level: c.level,
        // 0 or missing means unmapped; calculating from it would look valid and be wrong.
        constant: Number(c.constant) > 0 ? Number(c.constant) : null,
      }))
      .filter((c: any) => c.constant !== null || (c.level && c.level !== '0')),
  };
}

const allAvailableSongs = computed<any[]>(() => celestData.value || []);

const searchQuery = ref('');
const selectedSong = ref<any>(null);
const selectedDifficulty = ref<string>('FTR');
const score = ref<number>(9900000);
const typing = ref(false);
const reader = ref<{ pick: () => void }>();
const HIGHEST = 10_010_000; // all notes pure, one extra point for each shiny one
/** Clear type for a score below 10 million. From there on it can only be a Pure Memory. */
const clearType = ref<Lamp>('normal_clear');
const lampFor = (points: number): Lamp => (points >= 10_000_000 ? 'pure_memory' : clearType.value);
const lamp = computed(() => lampFor(score.value));
const justSaved = ref(false);

const lamps: { key: Lamp; label: string }[] = [
  { key: 'pure_memory', label: 'Pure Memory' },
  { key: 'full_recall', label: 'Full Recall' },
  { key: 'hard_clear', label: 'Hard Clear' },
  { key: 'normal_clear', label: 'Normal Clear' },
  { key: 'easy_clear', label: 'Easy Clear' },
  { key: 'lost', label: 'Track Lost' },
];

function typeScore(e: Event) {
  const field = e.target as HTMLInputElement;
  score.value = Math.min(HIGHEST, Number(field.value.replace(/\D/g, '').slice(0, 8)));
  field.value = String(score.value || '');
}

function chooseLamp(key: Lamp) {
  if (key === 'pure_memory') {
    score.value = Math.max(score.value, 10_000_000);
    return;
  }
  clearType.value = key;
  if (score.value >= 10_000_000) score.value = 9_990_000;
}

/** Shows a play that was read from a picture. What could not be read stays as it was. */
function openPlay(play: ReadPlay) {
  const song = allAvailableSongs.value.find((s) => s.slug === play.song?.slug);
  if (song) selectSong(song);
  if (song && play.difficulty) selectedDifficulty.value = play.difficulty;
  score.value = play.score;
  if (play.lamp && play.lamp !== 'pure_memory') clearType.value = play.lamp;
  // The list of plays is below the calculator.
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

const filteredSongs = computed(() => {
  const found = searchTest(searchQuery.value);
  if (!found) return [];
  // Only 25 fit, so titles that start with the query go first, then titles that contain it.
  const q = foldText(searchQuery.value);
  const rank = (s: any) => {
    const at = foldText(s.title).indexOf(q);
    return at === 0 ? 0 : at > 0 ? 1 : 2;
  };
  return allAvailableSongs.value.filter((s) => found(s.search))
    .map((s) => ({ s, rank: rank(s) }))
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 25)
    .map(({ s }) => s);
});

function selectSong(s: any) {
  selectedSong.value = s;
  searchQuery.value = '';
  const ftr = s.charts.find((c: any) => c.rc === 2) || s.charts[s.charts.length - 1];
  selectedDifficulty.value = ftr?.difficulty || 'FTR';
}

// Auto-select song on mount (or query param)
function openFirstSong() {
  const querySong = route.query.song as string | undefined;
  const queryDiff = (route.query.diff as string | undefined)?.toUpperCase();

  if (querySong) {
    const found = allAvailableSongs.value.find(s => s.slug === querySong);
    if (found) {
      selectSong(found);
      // A link may still say FTR for a chart that is called Dream.
      const chart = found.charts.find((c: any) => c.difficulty === queryDiff || ratingClassCode(c.rc) === queryDiff);
      if (chart) selectedDifficulty.value = chart.difficulty;
    } else if (allAvailableSongs.value.length > 0) {
      selectSong(allAvailableSongs.value[0]);
    }
  } else if (allAvailableSongs.value.length > 0 && !selectedSong.value) {
    selectSong(allAvailableSongs.value[0]);
  }
}

onMounted(() => {
  loadHistory();
  // The list may still be on its way.
  watch(celestData, (list) => list && !selectedSong.value && openFirstSong(), { immediate: true });
});

const activeChart = computed(() => {
  if (!selectedSong.value) return null;
  return selectedSong.value.charts.find((c: any) => c.difficulty === selectedDifficulty.value) || null;
});

const calculatedRating = computed(() => {
  if (!activeChart.value || !activeChart.value.constant) return null;
  return playRating(activeChart.value.constant, score.value, lamp.value);
});

const calculatedGrade = computed(() => grade(score.value));

const breakdown = computed<[string, string][] | null>(() => {
  const constant = activeChart.value?.constant;
  if (!constant) return null;
  const mod = modifier(score.value);
  const rows: [string, string][] = [
    ['Chart constant', constant.toFixed(1)],
    ['Score modifier', `${mod >= 0 ? '+' : ''}${mod.toFixed(3)}`],
    ['Clear bonus', `+${(isClear(lamp.value) ? CLEAR_BONUS : 0).toFixed(3)}`],
  ];
  // The floor applies before the bonus, so say so when the two lines above do not add up.
  if (constant + mod < 0) rows.push(['Raised to minimum', '0.000 before bonus']);
  return rows;
});

const targets = computed(() =>
  [
    { label: 'Pure Memory', score: 10_000_000 },
    { label: 'EX+', score: 9_900_000 },
    { label: 'EX', score: 9_800_000 },
    { label: 'AA', score: 9_500_000 },
  ].map((t) => ({
    ...t,
    rating: activeChart.value?.constant ? playRating(activeChart.value.constant, t.score, lampFor(t.score)) : null,
  })),
);

function getDifficultyColor(diff: string) {
  return DIFFICULTY_COLOR[diff as DifficultyCode] || ['text-gray-300', 'bg-gray-500'];
}

// Beside the jacket on a wide screen and below it on a phone.
const DifficultyPills = () =>
  h('div', { class: 'flex-wrap gap-1.5', role: 'group', 'aria-label': 'Difficulty' }, selectedSong.value?.charts.map((c: any) =>
    h('button', {
      type: 'button',
      'aria-pressed': selectedDifficulty.value === c.difficulty,
      class: ['rounded-lg px-3 py-1.5 text-sm font-bold tabular-nums ring-1 ring-inset', selectedDifficulty.value === c.difficulty ? 'bg-lav ring-accent/60' : 'bg-bg/40 ring-accent/15 hover:bg-lav/50'],
      onClick: () => (selectedDifficulty.value = c.difficulty),
    }, [
      h('span', { class: getDifficultyColor(c.difficulty)[0] }, `${c.difficulty} ${c.level}`),
      h('span', { class: 'ml-1.5 font-normal text-muted' }, c.constant ? c.constant.toFixed(1) : '?'),
    ])));

// Local storage history
interface HistoryItem {
  id: string;
  title: string;
  difficulty: string;
  score: number;
  rating: number;
  grade: string;
  date: string;
}

const history = ref<HistoryItem[]>([]);

function loadHistory() {
  if (import.meta.client) {
    try {
      const raw = localStorage.getItem('celestl_rating_history');
      if (raw) history.value = JSON.parse(raw);
    } catch (e) {}
  }
}

function saveToHistory() {
  if (calculatedRating.value === null || !selectedSong.value) return;
  const item: HistoryItem = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: selectedSong.value.title,
    difficulty: selectedDifficulty.value,
    score: score.value,
    rating: calculatedRating.value,
    grade: calculatedGrade.value,
    date: new Date().toISOString(),
  };
  history.value.unshift(item);
  history.value = history.value.slice(0, 100);
  if (import.meta.client) {
    localStorage.setItem('celestl_rating_history', JSON.stringify(history.value));
  }
  justSaved.value = true;
  setTimeout(() => justSaved.value = false, 1500);
}

function clearHistory() {
  history.value = [];
  if (import.meta.client) {
    localStorage.removeItem('celestl_rating_history');
  }
}
</script>
