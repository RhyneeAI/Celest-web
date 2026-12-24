<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-text ">Rating Calculator</h1>
        <p class="text-sm text-muted">Calculate Arcaea play ratings real-time with accurate +0.2 clear bonus.</p>
      </div>
    </div>

    <!-- Active Player Profile Banner (Matching records.vue and Celest design) -->
    <div
      v-if="player"
      class="rounded-3xl bg-card p-4 sm:p-5 border border-line shadow-xl flex items-center justify-between gap-4"
    >
      <div class="flex items-center gap-4 min-w-0">
        <!-- Active Player Avatar Diamond (Rotated 45deg like Arcaea) -->
        <div class="h-12 w-12 rotate-45 overflow-hidden rounded-xl bg-card-alt   p-0.5 shadow-md shrink-0 border border-white/20">
          <div class="relative h-full w-full overflow-hidden rounded-lg bg-slate-900">
            <img
              :src="player.characterAvatar || '/storage/characters/0_icon.png'"
              alt="Avatar"
              class="absolute inset-[-25%] h-[150%] w-[150%] max-w-none -rotate-45 object-cover"
              @error="(e: Event) => (e.target as HTMLImageElement).src = '/storage/characters/0_icon.png'"
            />
          </div>
        </div>

        <!-- Username & Label -->
        <div class="min-w-0 pl-1">
          <div class="text-[10px] font-bold    text-muted">
            Active Player Profile
          </div>
          <div class="text-lg sm:text-xl font-semibold  text-text truncate mt-0.5">
            {{ player.name }}
          </div>
        </div>
      </div>

      <!-- PTT Potential Badge & Disconnect Button -->
      <div class="flex items-center gap-3 shrink-0">
        <div class="flex flex-col items-end">
          <span class="text-[9.5px] font-bold  text-dim  font-mono">Potential</span>
          <div class="px-3 py-1 rounded-xl bg-bg border border-line shadow-inner font-mono font-semibold text-sm sm:text-base text-warn">
            {{ player.ratingPttFormatted }}
          </div>
        </div>
        <button
          type="button"
          @click="disconnectPlayer"
          class="rounded-xl p-2 text-xs font-semibold text-muted hover:text-byd hover:bg-bg transition-colors cursor-pointer"
          title="Disconnect / Switch Account"
        >
          ✕
        </button>
      </div>
    </div>

    <!-- Connect Celest Player Account Banner (when not logged in) -->
    <div
      v-else
      class="rounded-3xl bg-card p-4 sm:p-5 border border-line shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div>
        <div class="flex items-center gap-2">
          <span class="inline-block h-2.5 w-2.5 rounded-full bg-text "></span>
          <span class="text-sm font-bold text-text ">Connect Celest Account</span>
        </div>
        <p class="text-xs text-muted mt-1">
          Enter your registered in-game Player Name (e.g. <b class="text-white/80">Lunaris</b>) to load your active character and potential rating.
        </p>
      </div>

      <form @submit.prevent="connectPlayer" class="flex items-center gap-2 w-full sm:w-auto">
        <input
          v-model="loginUsername"
          type="text"
          placeholder="Player Name / User Code"
          class="flex-1 sm:w-52 px-3.5 py-2 bg-bg border border-line focus:border-lav rounded-xl text-xs sm:text-sm  text-white placeholder-dim focus:outline-none"
        />
        <button
          type="submit"
          :disabled="connecting || !loginUsername.trim()"
          class="px-4 py-2 rounded-xl bg-text hover:bg-text/90 text-xs font-bold text-bg transition-colors cursor-pointer disabled:opacity-50 shrink-0 "
        >
          {{ connecting ? 'Checking…' : 'Connect' }}
        </button>
      </form>
    </div>

    <!-- Main Grid -->
    <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <!-- Calculator Controls (Left 2 cols) -->
      <div class="space-y-6 lg:col-span-2">
        <!-- Song Search & Select Card -->
        <div class="rounded-3xl bg-card p-5 sm:p-6 border border-line space-y-4">
          <label class="block text-xs font-bold   text-dim">1. Select Song</label>
          <div class="relative">
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Search by title, artist, or slug..."
              class="w-full rounded-2xl bg-bg px-4 py-3 text-sm text-text placeholder-dim border border-line focus:border-lav focus:outline-none transition-colors"
            />
            <!-- Search Results Dropdown -->
            <div
              v-if="searchQuery && filteredSongs.length > 0"
              class="absolute z-20 mt-2 max-h-64 w-full overflow-y-auto rounded-2xl bg-card-alt border border-line shadow-2xl p-1.5 space-y-1"
            >
              <button
                v-for="s in filteredSongs"
                :key="s.slug"
                type="button"
                class="w-full flex items-center justify-between rounded-xl px-3 py-2 text-left hover:bg-violet transition-colors"
                @click="selectSong(s)"
              >
                <div class="min-w-0 pr-2">
                  <div class="truncate text-sm font-semibold text-text">{{ s.title }}</div>
                  <div class="truncate text-xs text-muted">{{ s.artist }}</div>
                </div>
                <div class="flex gap-1 shrink-0">
                  <span
                    v-for="c in s.charts"
                    :key="c.difficulty"
                    :class="['px-1.5 py-0.5 rounded text-[10px] font-bold', getDifficultyColor(c.difficulty)[1], 'text-bg']"
                  >
                    {{ c.difficulty }} {{ c.level }}
                  </span>
                </div>
              </button>
            </div>
          </div>

          <!-- Selected Song Banner -->
          <div v-if="selectedSong" class="flex items-center gap-4 rounded-2xl bg-violet/60 p-3.5 border border-line">
            <div
              class="h-14 w-14 rounded-xl shadow shrink-0 flex items-center justify-center font-bold text-xs"
              :style="{ background: jacketGradient(selectedSong.slug) }"
            >
              {{ selectedSong.title.slice(0, 2).toUpperCase() }}
            </div>
            <div class="min-w-0 flex-1">
              <div class="truncate  font-bold text-base text-text">{{ selectedSong.title }}</div>
              <div class="truncate text-xs text-muted">{{ selectedSong.artist }} &bull; {{ selectedSong.packName || 'Single' }}</div>
            </div>
          </div>

          <!-- Difficulty Selector -->
          <div v-if="selectedSong" class="space-y-2">
            <label class="block text-xs font-bold   text-dim">2. Select Difficulty</label>
            <div class="grid grid-cols-3 sm:grid-cols-6 gap-2">
              <button
                v-for="c in selectedSong.charts"
                :key="c.difficulty"
                type="button"
                :class="[
                  'flex flex-col items-center justify-center rounded-2xl py-2.5 px-2 border transition-all',
                  selectedDifficulty === c.difficulty
                    ? 'border-lav bg-violet '
                    : 'border-line bg-bg hover:bg-card-alt'
                ]"
                @click="selectedDifficulty = c.difficulty"
              >
                <span :class="['text-xs font-bold', getDifficultyColor(c.difficulty)[0]]">{{ c.difficulty }}</span>
                <span class="text-sm font-semibold text-text">{{ c.level }}</span>
                <span class="text-[11px] font-mono text-muted">cc: {{ c.constant ? c.constant.toFixed(1) : '?' }}</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Score & Lamp Input Card -->
        <div class="rounded-3xl bg-card p-5 sm:p-6 border border-line space-y-5">
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <label class="text-xs font-bold   text-dim">3. Enter Score</label>
              <span class="font-mono text-xs text-muted">Formatted: {{ formatScore(score) }}</span>
            </div>
            <input
              v-model.number="score"
              type="number"
              min="0"
              max="10002000"
              step="1"
              class="w-full rounded-2xl bg-bg px-4 py-3 text-lg font-mono font-bold text-text border border-line focus:border-lav focus:outline-none transition-colors"
            />
            <!-- Quick Score Buttons -->
            <div class="flex flex-wrap gap-2 pt-1">
              <button
                v-for="preset in scorePresets"
                :key="preset.val"
                type="button"
                class="rounded-xl bg-bg px-3 py-1.5 text-xs font-mono font-medium text-muted hover:bg-card-alt hover:text-text border border-line transition-colors"
                @click="score = preset.val"
              >
                {{ preset.label }}
              </button>
            </div>
          </div>

          <!-- Lamp Selector -->
          <div class="space-y-2">
            <label class="block text-xs font-bold   text-dim">4. Select Clear Lamp</label>
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <button
                v-for="l in lamps"
                :key="l.key"
                type="button"
                :class="[
                  'rounded-xl py-2 px-3 text-xs font-bold border transition-colors flex items-center justify-between',
                  selectedLamp === l.key
                    ? 'border-lav bg-violet text-text'
                    : 'border-line bg-bg text-muted hover:bg-card-alt'
                ]"
                @click="selectedLamp = l.key"
              >
                <span>{{ l.label }}</span>
                <span v-if="l.key !== 'lost'" class="text-[10px] text-prs">+0.20</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Result Card & History (Right col) -->
      <div class="space-y-6">
        <!-- Live Rating Big Display Card -->
        <div class="rounded-3xl bg-card-alt   p-6 border border-lav shadow-2xl space-y-4 text-center">
          <div class="text-xs font-bold   text-muted">Play Rating</div>
          <div class="text-5xl sm:text-6xl font-semibold font-mono text-text tracking-tight">
            {{ calculatedRating !== null ? calculatedRating.toFixed(3) : '—' }}
          </div>
          <div class="flex items-center justify-center gap-3">
            <span class="rounded-xl bg-bg px-3 py-1 font-mono text-sm font-bold text-text">
              Grade: {{ calculatedGrade }}
            </span>
            <span v-if="activeChart?.constant" class="rounded-xl bg-bg px-3 py-1 font-mono text-xs text-muted">
              cc: {{ activeChart.constant.toFixed(1) }}
            </span>
          </div>
          <button
            type="button"
            :disabled="calculatedRating === null"
            :class="[
              'w-full rounded-2xl py-3 text-sm font-bold shadow transition-all',
              calculatedRating !== null
                ? 'bg-text text-bg hover:bg-text/90 cursor-pointer'
                : 'bg-lav/30 text-dim cursor-not-allowed'
            ]"
            @click="saveToHistory"
          >
            {{ justSaved ? '✓ Saved to History!' : 'Save to Calculation Log' }}
          </button>
        </div>

        <!-- Calculation Log / History -->
        <div class="rounded-3xl bg-card p-5 border border-line space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-xs font-bold   text-dim">History Log (Local)</h3>
            <button
              v-if="history.length > 0"
              type="button"
              class="text-xs text-muted hover:text-text"
              @click="clearHistory"
            >
              Clear
            </button>
          </div>
          <div v-if="history.length === 0" class="py-6 text-center text-xs text-dim">
            No calculation records saved yet.
          </div>
          <div v-else class="space-y-1.5 max-h-80 overflow-y-auto pr-1">
            <div
              v-for="item in history"
              :key="item.id"
              class="flex items-center justify-between rounded-xl bg-bg p-2.5 text-xs border border-line"
            >
              <div class="min-w-0 pr-2">
                <div class="truncate font-semibold text-text">{{ item.title }}</div>
                <div class="font-mono text-[11px] text-dim">
                  <span :class="getDifficultyColor(item.difficulty)[0]">{{ item.difficulty }}</span>
                  &bull; {{ formatScore(item.score) }}
                </div>
              </div>
              <div class="text-right shrink-0">
                <div class="font-mono font-bold text-sm text-text">{{ item.rating.toFixed(3) }}</div>
                <div class="text-[10px] text-muted">{{ item.grade }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { playRating, grade, formatScore, type Lamp } from '~/utils/arcaea-rating';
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
const { data: songsData } = await useFetch('/api/songs');
const { data: celestData } = await useFetch('/api/celest/songs');

const officialSongs = computed(() => songsData.value?.songs || []);
const celestSongs = computed(() => {
  return (celestData.value?.songs || []).map((s: any) => ({
    ...s,
    slug: s.id,
    packName: s.set ? `Celest • ${s.set}` : 'Celest Custom',
    charts: s.diffs.map((d: any) => ({
      difficulty: d.difficulty,
      level: d.level,
      constant: Number(d.constant),
      chartDesigner: d.chart_designer,
    })),
  }));
});

const allAvailableSongs = computed(() => [...officialSongs.value, ...celestSongs.value]);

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

const scorePresets = [
  { label: 'PM (10.0M)', val: 10000000 },
  { label: 'EX+ (9.9M)', val: 9900000 },
  { label: 'EX (9.8M)', val: 9800000 },
  { label: 'AA (9.5M)', val: 9500000 },
];

const filteredSongs = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return [];
  return allAvailableSongs.value.filter(s =>
    s.title.toLowerCase().includes(q) ||
    s.artist.toLowerCase().includes(q) ||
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
    const found = allAvailableSongs.value.find(s => s.slug === querySong || s.id === querySong);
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
  if (!activeChart.value || activeChart.value.constant === null) return null;
  return playRating(activeChart.value.constant, score.value, selectedLamp.value);
});

const calculatedGrade = computed(() => grade(score.value));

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
