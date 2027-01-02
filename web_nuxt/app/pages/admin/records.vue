<template>
  <div class="max-w-6xl space-y-6">
    <AdminLoadError :errors="[error]" />
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold sm:text-3xl">Player scores</h1>
        <p class="mt-1 text-sm text-muted">The best score of one player on every chart.</p>
      </div>
      <div class="flex gap-2">
        <NuxtLink to="/admin/scores" class="btn-soft">World ranking</NuxtLink>
        <button type="button" class="btn-main" :disabled="!selectedPlayer" @click="showTop50Modal = true">Best 50 image</button>
      </div>
    </div>

    <div class="panel relative z-10 flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
      <div class="flex min-w-0 items-center gap-4">
        <PlayerAvatar :name="selectedPlayer?.name || ''" class="h-14 w-14 shrink-0 rounded-xl" />
        <div class="min-w-0">
          <p class="truncate text-xl font-bold">{{ selectedPlayer?.name || 'Loading…' }}</p>
          <p class="text-sm tabular-nums text-muted">
            Potential <b class="text-text">{{ (selectedPlayer?.ratingPtt ?? 0).toFixed(2) }}</b> · {{ rawScores.length }} {{ rawScores.length === 1 ? 'score' : 'scores' }} · {{ selectedPlayer?.userCode }}
          </p>
        </div>
      </div>
      <!-- Search Player Combobox (No massive select option dump) -->
      <div ref="searchContainerRef" class="relative w-full sm:max-w-sm">
        <div class="relative">
          <input
            v-model="playerSearchQuery"
            type="text"
            placeholder="Search player name, code, or UID…"
            class="field w-full pl-10 pr-9 py-2 text-sm font-medium"
            @focus="onSearchFocus"
            @input="onSearchInput"
            @keydown.down.prevent="highlightNext"
            @keydown.up.prevent="highlightPrev"
            @keydown.enter.prevent="selectHighlighted"
            @keydown.esc="isSearchOpen = false"
          />
          <!-- Search Icon -->
          <svg class="absolute left-3 top-2.5 h-4 w-4 text-dim" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <!-- Clear / Close button -->
          <button
            v-if="playerSearchQuery || isSearchOpen"
            type="button"
            @click="clearPlayerSearch"
            class="absolute right-2.5 top-2.5 text-dim hover:text-text p-0.5 rounded-md transition"
            title="Clear Search"
          >
            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Autocomplete Dropdown Menu -->
        <div
          v-if="isSearchOpen"
          class="absolute left-0 right-0 top-full mt-1.5 z-50 max-h-64 overflow-y-auto rounded-xl bg-card p-1.5 ring-1 ring-accent/20 space-y-1"
        >
          <!-- Searching Indicator -->
          <div v-if="isSearchingPlayers" class="p-3 text-center text-xs text-muted flex items-center justify-center gap-2">
            <div class="h-3 w-3 animate-spin rounded-full border-2 border-lav border-t-transparent"></div>
            Searching players…
          </div>

          <!-- No Results -->
          <div v-else-if="searchedPlayers.length === 0" class="p-3 text-center text-xs text-muted">
            No players found matching "{{ playerSearchQuery }}"
          </div>

          <!-- Matching Players List -->
          <button
            v-for="(p, idx) in searchedPlayers"
            :key="p.userId"
            type="button"
            @click="selectPlayer(p)"
            :class="[
              'w-full flex items-center justify-between p-2 rounded-xl transition-colors text-left group',
              highlightedIndex === idx ? 'bg-card-alt ring-1 ring-lav' : 'hover:bg-card',
              p.userId === activeUserId ? 'bg-lav/30 border border-lav' : ''
            ]"
          >
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="h-8 w-8 rounded-lg overflow-hidden bg-card shrink-0 border border-accent/10">
                <PlayerAvatar :name="p.name" class="h-full w-full" />
              </div>
              <div class="min-w-0">
                <div class="text-xs font-bold text-text group-hover:text-text truncate transition">
                  {{ p.name }}
                </div>
                <div class="text-[11px] text-dim font-mono">
                  UID: {{ p.userId }} · Code: {{ p.userCode }}
                </div>
              </div>
            </div>

            <div class="flex items-center gap-2 shrink-0">
              <span class="text-[11px] font-mono text-prs bg-prs/10 px-1.5 py-0.5 rounded border border-prs/20">
                {{ p.totalScores }} records
              </span>
              <span class="text-xs font-mono font-bold text-warn">
                {{ p.ratingPtt ? p.ratingPtt.toFixed(2) : '0.00' }}
              </span>
            </div>
          </button>
        </div>
      </div>
    </div>

    <PotentialChart :potential-history="potentialHistory" :current-ptt="selectedPlayer?.ratingPtt || 0" :player-name="selectedPlayer?.name || 'Player'" />

    <div class="flex flex-wrap items-center gap-2">
      <div class="pill-group" role="group" aria-label="Difficulty">
        <button type="button" class="pill !px-3 !py-1.5" :class="selectedDiff === null ? 'pill-on' : ''" :aria-pressed="selectedDiff === null" @click="selectedDiff = null">All</button>
        <button v-for="d in difficultyOptions" :key="d.code" type="button" class="pill !px-3 !py-1.5" :class="selectedDiff === d.rc ? 'pill-on' : ''" :aria-pressed="selectedDiff === d.rc" @click="selectedDiff = d.rc">{{ d.code }}</button>
      </div>
      <select v-model="sortMode" aria-label="Sort by" class="field !py-2">
        <option value="rating">Highest rating</option>
        <option value="date">Newest first</option>
        <option value="score">Highest score</option>
      </select>
      <input v-model="search" type="search" placeholder="Find a song or artist" aria-label="Find a song or artist" class="field min-w-0 flex-1 basis-48 !py-2" />
      <button type="button" class="btn-soft !py-2" @click="toggleAllCards">{{ allExpanded ? 'Close all' : 'Open all' }}</button>
    </div>

    <p v-if="!sortedScores.length" class="panel px-6 py-16 text-center text-sm text-muted">{{ pending ? 'Loading…' : 'No scores match.' }}</p>

    <div v-else class="space-y-4">
      <ul class="grid items-start gap-3 xl:grid-cols-2">
        <li v-for="item in pagedScores" :key="itemKey(item)" class="panel overflow-hidden">
          <button type="button" class="flex w-full items-center gap-4 p-3 text-left hover:bg-lav/20" :aria-expanded="isExpanded(item)" @click="toggleCard(itemKey(item))">
            <JacketImage :key="item.jacketUrl" :src="item.jacketUrl" class="h-20 w-20 shrink-0 rounded-lg" />
            <span class="min-w-0 flex-1">
              <span class="block truncate font-bold">{{ item.songTitle }}</span>
              <span class="block truncate text-xs text-muted">{{ item.artist }}</span>
              <span class="mt-1.5 flex flex-wrap items-baseline gap-x-2 tabular-nums">
                <span class="text-lg font-bold leading-6">{{ item.scoreFormatted }}</span>
                <span class="text-sm font-semibold text-gold">{{ item.grade }}</span>
              </span>
              <span class="block text-xs tabular-nums text-muted">
                <b :class="DIFFICULTY_COLOR[item.difficulty as DifficultyCode]?.[0]">{{ item.difficulty }} {{ Number(item.constant).toFixed(1) }}</b>
                · Rating <b class="text-text">{{ item.recalculatedRating.toFixed(3) }}</b>
              </span>
            </span>
            <LampBadge :lamp="item.lamp" :size="40" class="shrink-0" />
          </button>
          <div v-if="isExpanded(item)" class="flex flex-wrap items-center justify-between gap-4 border-t border-accent/10 px-4 py-3">
            <div class="flex gap-4">
              <JudgmentDiamond type="pure" :count="item.perfectCount" :shiny-count="item.shinyPerfectCount" />
              <JudgmentDiamond type="far" :count="item.nearCount" />
              <JudgmentDiamond type="lost" :count="item.missCount" />
            </div>
            <dl class="text-right text-xs text-muted">
              <div><dt class="inline">Played</dt> <dd class="inline text-text">{{ item.dateObtained }}</dd></div>
              <div><dt class="inline">Plays this year</dt> <dd class="inline tabular-nums text-text">{{ item.playsThisYear }}</dd></div>
              <NuxtLink :to="`/admin/scores?diff=${item.ratingClass}`" class="text-accent hover:underline">{{ item.difficulty }} ranking</NuxtLink>
            </dl>
          </div>
        </li>
      </ul>

        <!-- Pagination Controls (10 items per page) -->
        <div
          v-if="sortedScores.length > 0"
          class="panel flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 text-xs text-muted"
        >
          <span>
            Showing <b class="text-text">{{ (page - 1) * perPage + 1 }}</b>–<b class="text-text">{{ Math.min(page * perPage, sortedScores.length) }}</b> of <b class="text-text">{{ sortedScores.length }}</b> records
          </span>
          <div class="flex items-center gap-1.5">
            <button
              type="button"
              :disabled="page <= 1"
              class="btn-soft !px-3.5 !py-1.5 !text-xs"
              @click="page--"
            >
              Previous
            </button>
            <span class="px-2.5 py-1 font-mono text-xs font-bold text-warn">
              Page {{ page }} / {{ maxPage }}
            </span>
            <button
              type="button"
              :disabled="page >= maxPage"
              class="btn-soft !px-3.5 !py-1.5 !text-xs"
              @click="page++"
            >
              Next
            </button>
          </div>
        </div>
    </div>

    <!-- Top 50 B50 Image Export Modal -->
    <Top50Modal
      :is-open="showTop50Modal"
      :player="selectedPlayer"
      :scores="rawScores"
      @close="showTop50Modal = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import { DIFFICULTY_COLOR, type DifficultyCode } from '~/utils/difficulty';
import type { PlayerProfile, PlayerScoreItem, PotentialHistoryPoint } from '~/types/leaderboard';
import type { PlayerSearchResult } from '~~/server/api/admin/server/players/search.get';
import LampBadge from '~/components/LampBadge.vue';
import JudgmentDiamond from '~/components/JudgmentDiamond.vue';
import Top50Modal from '~/components/Top50Modal.vue';
import PotentialChart from '~/components/PotentialChart.vue';

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
});

const router = useRouter();
const route = useRoute();
const queryUser = route.query.user || route.query.userId;
const activeUserId = ref<number | null>(queryUser ? Number(queryUser) : null);
const selectedDiff = ref<number | null>(null);
const sortMode = ref<'rating' | 'date' | 'score'>('rating');
const search = ref('');
const showTop50Modal = ref(false);

// Player Search States
const playerSearchQuery = ref('');
const isSearchOpen = ref(false);
const isSearchingPlayers = ref(false);
const searchedPlayers = ref<PlayerSearchResult[]>([]);
const highlightedIndex = ref(-1);
const searchContainerRef = ref<HTMLElement | null>(null);

let debounceTimer: ReturnType<typeof setTimeout> | null = null;

async function performPlayerSearch(q = '') {
  isSearchingPlayers.value = true;
  try {
    const res = await $fetch<{ success: boolean; players: PlayerSearchResult[] }>('/api/admin/server/players/search', {
      query: { q: q.trim(), limit: 12 },
    });
    searchedPlayers.value = res.players || [];
    highlightedIndex.value = -1;
  } catch (err) {
    console.error('Failed to search players:', err);
    searchedPlayers.value = [];
  } finally {
    isSearchingPlayers.value = false;
  }
}

function onSearchInput() {
  isSearchOpen.value = true;
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    performPlayerSearch(playerSearchQuery.value);
  }, 250);
}

function onSearchFocus() {
  isSearchOpen.value = true;
  if (searchedPlayers.value.length === 0) {
    performPlayerSearch(playerSearchQuery.value);
  }
}

function clearPlayerSearch() {
  playerSearchQuery.value = '';
  isSearchOpen.value = false;
  searchedPlayers.value = [];
  highlightedIndex.value = -1;
}

function selectPlayer(player: PlayerSearchResult | PlayerProfile) {
  activeUserId.value = player.userId;
  router.replace({ query: { ...route.query, userId: player.userId } });
  clearPlayerSearch();
}

function highlightNext() {
  if (!isSearchOpen.value || searchedPlayers.value.length === 0) return;
  highlightedIndex.value = (highlightedIndex.value + 1) % searchedPlayers.value.length;
}

function highlightPrev() {
  if (!isSearchOpen.value || searchedPlayers.value.length === 0) return;
  highlightedIndex.value = (highlightedIndex.value - 1 + searchedPlayers.value.length) % searchedPlayers.value.length;
}

function selectHighlighted() {
  if (highlightedIndex.value >= 0 && highlightedIndex.value < searchedPlayers.value.length) {
    selectPlayer(searchedPlayers.value[highlightedIndex.value]!);
  }
}

function handleClickOutside(event: MouseEvent) {
  if (searchContainerRef.value && !searchContainerRef.value.contains(event.target as Node)) {
    isSearchOpen.value = false;
  }
}

// Expand / collapse state
const expandedCards = ref<Record<string, boolean>>({});
const allExpanded = ref(false);

function itemKey(item: PlayerScoreItem): string {
  return `${item.songId}_${item.ratingClass}`;
}

function isExpanded(item: PlayerScoreItem): boolean {
  const k = itemKey(item);
  return expandedCards.value[k] !== undefined ? expandedCards.value[k] : allExpanded.value;
}

function toggleCard(key: string) {
  const current = expandedCards.value[key] !== undefined ? expandedCards.value[key] : allExpanded.value;
  expandedCards.value[key] = !current;
}

function toggleAllCards() {
  allExpanded.value = !allExpanded.value;
  expandedCards.value = {};
}

const difficultyOptions = [
  { rc: 0, code: 'PST' },
  { rc: 1, code: 'PRS' },
  { rc: 2, code: 'FTR' },
  { rc: 4, code: 'ETR' },
  { rc: 3, code: 'BYD' },
];

const { data, pending, error } = await useFetch('/api/admin/server/player-scores', {
  query: computed(() => ({
    userId: activeUserId.value || undefined,
    difficulty: selectedDiff.value !== null ? selectedDiff.value : undefined,
  })),
});

const selectedPlayer = computed(() => data.value?.selectedPlayer || null);
const rawScores = computed<PlayerScoreItem[]>(() => (data.value?.scores as PlayerScoreItem[]) || []);
const potentialHistory = computed<PotentialHistoryPoint[]>(() => {
  return (data.value as any)?.potentialHistory || [];
});

// Auto set active user if none set
watch(selectedPlayer, (sp) => {
  if (!activeUserId.value && sp?.userId) {
    activeUserId.value = sp.userId;
  }
}, { immediate: true });

onMounted(() => {
  document.addEventListener('click', handleClickOutside);
  if (route.query.export === 'b50') {
    showTop50Modal.value = true;
  }
});

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside);
});

const filteredScores = computed(() => {
  let list = rawScores.value;
  if (search.value.trim()) {
    const q = search.value.trim().toLowerCase();
    list = list.filter(s =>
      s.songTitle.toLowerCase().includes(q) ||
      s.artist.toLowerCase().includes(q) ||
      s.songId.toLowerCase().includes(q)
    );
  }
  return list;
});

const sortedScores = computed(() => {
  const list = [...filteredScores.value];
  if (sortMode.value === 'rating') {
    // Highest rating to lowest rating (Requested default)
    return list.sort((a, b) => b.recalculatedRating - a.recalculatedRating);
  }
  if (sortMode.value === 'date') {
    return list.sort((a, b) => b.playedAt - a.playedAt);
  }
  if (sortMode.value === 'score') {
    return list.sort((a, b) => b.score - a.score);
  }
  return list;
});

// Pagination (10 records per page)
const page = ref(1);
const perPage = 10;

const maxPage = computed(() => Math.max(1, Math.ceil(sortedScores.value.length / perPage)));

const pagedScores = computed(() => {
  const start = (page.value - 1) * perPage;
  return sortedScores.value.slice(start, start + perPage);
});

// Reset page when filters change
watch([search, selectedDiff, sortMode, activeUserId], () => {
  page.value = 1;
});
</script>
