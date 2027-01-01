<template>
  <div class="space-y-5 pb-20 lg:pb-0">
    <header class="flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-xl font-semibold">Rating calculator</h1>

      <div v-if="player" class="flex items-center gap-3 text-sm">
        <img
          :src="`${player.characterAvatar || '/storage/characters/0_icon.png'}?size=sm`"
          alt=""
          class="h-8 w-8 rounded-md bg-card-alt object-cover"
          @error="(e: Event) => ((e.target as HTMLImageElement).style.visibility = 'hidden')"
        />
        <span class="font-semibold">{{ player.name }}</span>
        <span class="tabular-nums text-muted">PTT {{ player.ratingPttFormatted }}</span>
        <button type="button" class="text-muted underline underline-offset-4 hover:text-text" @click="disconnectPlayer">Disconnect</button>
      </div>
      <form v-else class="flex gap-2 text-[13px]" @submit.prevent="connectPlayer">
        <input
          v-model="loginUsername"
          type="text"
          placeholder="Celest player name or code"
          aria-label="Celest player name or user code"
          class="w-56 rounded-lg bg-card px-3 py-1.5 placeholder-dim focus:outline-none focus:ring-2 focus:ring-lav"
        />
        <button type="submit" :disabled="connecting || !loginUsername.trim()" class="rounded-lg border border-line px-3 py-1.5 hover:bg-card disabled:opacity-40">
          {{ connecting ? 'Checking…' : 'Connect' }}
        </button>
      </form>
    </header>

    <div class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div class="min-w-0 space-y-6">
        <div class="relative">
          <input
            v-model="searchQuery"
            type="search"
            placeholder="Search a song by title or artist"
            class="w-full rounded-lg bg-card px-4 py-2.5 text-sm placeholder-dim focus:outline-none focus:ring-2 focus:ring-lav"
          />
          <ul v-if="searchQuery && filteredSongs.length" class="absolute z-20 mt-1 max-h-80 w-full divide-y divide-line overflow-y-auto rounded-lg border border-line bg-card">
            <li v-for="s in filteredSongs" :key="`${s.source}-${s.slug}`">
              <button type="button" class="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-card-alt" @click="selectSong(s)">
                <span class="min-w-0 flex-1">
                  <span class="block truncate text-sm font-semibold">{{ s.title }}</span>
                  <span class="block truncate text-xs text-muted">{{ s.artist }} · {{ s.source }}</span>
                </span>
                <span class="flex shrink-0 gap-2 text-xs font-semibold tabular-nums">
                  <span v-for="c in s.charts" :key="c.difficulty" :class="getDifficultyColor(c.difficulty)[0]">{{ c.level }}</span>
                </span>
              </button>
            </li>
          </ul>
          <p v-else-if="searchQuery" class="mt-2 text-sm text-muted">No songs match.</p>
        </div>

        <section v-if="selectedSong" class="flex gap-4">
          <div class="relative h-20 w-20 shrink-0 overflow-hidden rounded-md" :style="{ background: jacketGradient(selectedSong.slug) }">
            <img :key="selectedSong.slug" :src="`/api/jacket/${selectedSong.slug}?size=sm`" alt="" class="absolute inset-0 h-full w-full object-cover" />
          </div>
          <div class="min-w-0 flex-1 space-y-2">
            <div>
              <h2 class="truncate text-lg font-semibold leading-tight">{{ selectedSong.title }}</h2>
              <p class="truncate text-xs text-muted">{{ selectedSong.artist }} · {{ selectedSong.pack }}</p>
            </div>
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="c in selectedSong.charts"
                :key="c.difficulty"
                type="button"
                :aria-pressed="selectedDifficulty === c.difficulty"
                class="rounded-md border px-2.5 py-1 text-[13px] font-semibold tabular-nums"
                :class="selectedDifficulty === c.difficulty ? 'border-text bg-card-alt' : 'border-line hover:bg-card'"
                @click="selectedDifficulty = c.difficulty"
              >
                <span :class="getDifficultyColor(c.difficulty)[0]">{{ c.difficulty }} {{ c.level }}</span>
                <span class="ml-1.5 font-normal text-muted">{{ c.constant ? c.constant.toFixed(1) : '?' }}</span>
              </button>
            </div>
          </div>
        </section>

        <section class="space-y-2">
          <div class="flex items-baseline justify-between text-xs text-muted">
            <label for="score">Score</label>
            <span class="tabular-nums">{{ formatScore(score || 0) }} · {{ calculatedGrade }}</span>
          </div>
          <input
            id="score"
            v-model.number="score"
            type="number"
            inputmode="numeric"
            min="0"
            max="10002000"
            class="w-full border-b border-line bg-transparent pb-1 text-4xl font-semibold tabular-nums focus:border-text focus:outline-none"
          />
          <div class="flex flex-wrap gap-1.5 pt-1">
            <button
              v-for="l in lamps"
              :key="l.key"
              type="button"
              :aria-pressed="selectedLamp === l.key"
              class="rounded-md border px-2.5 py-1 text-[13px]"
              :class="selectedLamp === l.key ? 'border-text bg-card-alt font-semibold' : 'border-line text-muted hover:bg-card'"
              @click="selectedLamp = l.key"
            >
              {{ l.label }}
            </button>
          </div>
        </section>

        <section>
          <h3 class="mb-1 text-sm font-semibold">Rating at common scores</h3>
          <table class="w-full text-sm">
            <tbody class="divide-y divide-line border-y border-line">
              <tr
                v-for="t in targets"
                :key="t.score"
                class="cursor-pointer hover:bg-card"
                :class="score === t.score ? 'bg-card' : ''"
                @click="score = t.score"
              >
                <td class="py-2 pl-2 font-semibold">
                  <button type="button">{{ t.label }}</button>
                </td>
                <td class="py-2 tabular-nums text-muted">{{ formatScore(t.score) }}</td>
                <td class="py-2 pr-2 text-right font-semibold tabular-nums">{{ t.rating === null ? '—' : t.rating.toFixed(3) }}</td>
              </tr>
            </tbody>
          </table>
        </section>
      </div>

      <aside class="min-w-0 space-y-6 lg:sticky lg:top-20 lg:self-start">
        <section class="space-y-3">
          <p class="text-xs text-muted">Play rating</p>
          <p class="text-6xl font-semibold tabular-nums">{{ calculatedRating !== null ? calculatedRating.toFixed(3) : '—' }}</p>
          <dl v-if="breakdown" class="divide-y divide-line border-y border-line text-sm">
            <div v-for="[label, value] in breakdown" :key="label" class="flex justify-between py-1.5">
              <dt class="text-muted">{{ label }}</dt>
              <dd class="tabular-nums">{{ value }}</dd>
            </div>
          </dl>
          <p v-else-if="selectedSong" class="text-sm text-muted">This chart has no mapped constant yet.</p>
          <button
            type="button"
            :disabled="calculatedRating === null"
            class="w-full rounded-md bg-text py-2.5 text-sm font-semibold text-bg hover:bg-text/90 disabled:cursor-not-allowed disabled:opacity-40"
            @click="saveToHistory"
          >
            {{ justSaved ? 'Saved' : 'Save to history' }}
          </button>
        </section>

        <section>
          <div class="flex items-baseline justify-between">
            <h3 class="text-sm font-semibold">History on this device</h3>
            <button v-if="history.length" type="button" class="text-xs text-muted underline underline-offset-4 hover:text-text" @click="clearHistory">Clear</button>
          </div>
          <p v-if="!history.length" class="mt-2 text-sm text-muted">Nothing saved yet.</p>
          <ul v-else class="mt-2 max-h-96 divide-y divide-line overflow-y-auto border-y border-line">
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
    <div class="fixed inset-x-0 bottom-0 z-30 flex items-center gap-4 border-t border-line bg-bg px-4 py-3 lg:hidden">
      <span class="text-xs text-muted">Play rating</span>
      <span class="text-2xl font-semibold tabular-nums">{{ calculatedRating !== null ? calculatedRating.toFixed(3) : '—' }}</span>
      <button type="button" :disabled="calculatedRating === null" class="ml-auto rounded-md bg-text px-4 py-2 text-sm font-semibold text-bg disabled:opacity-40" @click="saveToHistory">
        {{ justSaved ? 'Saved' : 'Save' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { playRating, modifier, isClear, grade, formatScore, CLEAR_BONUS, type Lamp } from '~/utils/arcaea-rating';
import { jacketGradient } from '~/utils/jacket';
import { DIFFICULTY_COLOR, type DifficultyCode } from '~/utils/difficulty';

interface PlayerData {
  userId: number;
  name: string;
  userCode: string;
  ratingPtt: number;
  ratingPttFormatted: string;
  characterId: number;
  characterAvatar: string;
}

const route = useRoute();

// 1. Celest Server Player Session
const { data: playerData, refresh: refreshPlayer } = await useFetch<{ player: PlayerData | null }>('/api/celest/player');
const player = computed(() => playerData.value?.player || null);

const loginUsername = ref('');
const connecting = ref(false);

async function connectPlayer() {
  const name = loginUsername.value.trim();
  if (!name) return;
  connecting.value = true;
  try {
    const res = await $fetch<{ success: boolean; player: PlayerData }>('/api/celest/player', {
      method: 'POST',
      body: { username: name },
    });
    if (res.success) {
      await refreshPlayer();
      loginUsername.value = '';
    }
  } catch (err: any) {
    alert(err?.data?.statusMessage || err?.message || 'Player not found on Celest Server.');
  } finally {
    connecting.value = false;
  }
}

async function disconnectPlayer() {
  try {
    await $fetch('/api/celest/logout', { method: 'POST' });
    await refreshPlayer();
  } catch {}
}

// 2. Songs Data (Official + Celest Custom Songs)
// `transform` also shrinks what gets embedded in the server-rendered page.
const { data: officialData } = await useFetch('/api/songs', {
  key: 'calculator-official',
  transform: (r: any) => (r.songs || []).map((s: any) => toSong(s.slug, s, s.packName || 'Single', 'Arcaea', s.charts)),
});
const { data: celestData } = await useFetch('/api/celest/charts', {
  key: 'calculator-celest',
  transform: (r: any) => (r.songs || []).map((s: any) => toSong(s.id, s, s.set, 'Celest', s.charts)),
});

function toSong(slug: string, s: any, pack: string, source: string, charts: any[]) {
  return {
    slug,
    title: s.title,
    artist: s.artist,
    pack,
    source,
    charts: charts
      .map((c: any) => ({
        difficulty: c.difficulty,
        level: c.level,
        // 0 or missing means unmapped; calculating from it would look valid and be wrong.
        constant: Number(c.constant) > 0 ? Number(c.constant) : null,
      }))
      .filter((c: any) => c.constant !== null || (c.level && c.level !== '0')),
  };
}

const allAvailableSongs = computed<any[]>(() => [...(officialData.value || []), ...(celestData.value || [])]);

const searchQuery = ref('');
const selectedSong = ref<any>(null);
const selectedDifficulty = ref<string>('FTR');
const score = ref<number>(9900000);
const selectedLamp = ref<Lamp>('normal_clear');
const justSaved = ref(false);

const lamps: { key: Lamp; label: string }[] = [
  { key: 'pure_memory', label: 'Pure Memory' },
  { key: 'full_recall', label: 'Full Recall' },
  { key: 'hard_clear', label: 'Hard Clear' },
  { key: 'normal_clear', label: 'Normal Clear' },
  { key: 'easy_clear', label: 'Easy Clear' },
  { key: 'lost', label: 'Track Lost' },
];

const filteredSongs = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return [];
  return allAvailableSongs.value.filter(s =>
    s.title.toLowerCase().includes(q) ||
    s.artist?.toLowerCase().includes(q) ||
    s.slug.toLowerCase().includes(q)
  ).slice(0, 25);
});

function selectSong(s: any) {
  selectedSong.value = s;
  searchQuery.value = '';
  const ftr = s.charts.find((c: any) => c.difficulty === 'FTR') || s.charts[s.charts.length - 1];
  selectedDifficulty.value = ftr?.difficulty || 'FTR';
}

// Auto-select song on mount (or query param)
onMounted(() => {
  const querySong = route.query.song as string | undefined;
  const queryDiff = (route.query.diff as string | undefined)?.toUpperCase();

  if (querySong) {
    const found = allAvailableSongs.value.find(s => s.slug === querySong);
    if (found) {
      selectSong(found);
      if (queryDiff) selectedDifficulty.value = queryDiff;
    } else if (allAvailableSongs.value.length > 0) {
      selectSong(allAvailableSongs.value[0]);
    }
  } else if (allAvailableSongs.value.length > 0 && !selectedSong.value) {
    selectSong(allAvailableSongs.value[0]);
  }
  loadHistory();
});

const activeChart = computed(() => {
  if (!selectedSong.value) return null;
  return selectedSong.value.charts.find((c: any) => c.difficulty === selectedDifficulty.value) || null;
});

const calculatedRating = computed(() => {
  if (!activeChart.value || !activeChart.value.constant) return null;
  return playRating(activeChart.value.constant, score.value, selectedLamp.value);
});

const calculatedGrade = computed(() => grade(score.value));

const breakdown = computed<[string, string][] | null>(() => {
  const constant = activeChart.value?.constant;
  if (!constant) return null;
  const mod = modifier(score.value);
  const rows: [string, string][] = [
    ['Chart constant', constant.toFixed(1)],
    ['Score modifier', `${mod >= 0 ? '+' : ''}${mod.toFixed(3)}`],
    ['Clear bonus', `+${(isClear(selectedLamp.value) ? CLEAR_BONUS : 0).toFixed(3)}`],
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
    rating: activeChart.value?.constant ? playRating(activeChart.value.constant, t.score, selectedLamp.value) : null,
  })),
);

function getDifficultyColor(diff: string) {
  return DIFFICULTY_COLOR[diff as DifficultyCode] || ['text-gray-300', 'bg-gray-500'];
}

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
