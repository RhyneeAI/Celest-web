<template>
  <div class="space-y-6">
    <PageHead title="Song scores" text="Who has the best score on each chart." :tabs="leaderboardTabs">
      <FriendsSwitch />
    </PageHead>

    <!-- The search hangs over the list below, so this section has to be above it. -->
    <section class="panel relative z-20 flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap sm:gap-6 sm:p-5">
      <template v-if="data">
        <JacketImage :src="`/api/jacket/${data.song.id}?size=md&diff=${data.rc}`" eager class="h-20 w-20 shrink-0 rounded-lg sm:h-28 sm:w-28" />
        <div class="min-w-0 flex-1">
          <h2 class="truncate text-xl font-bold sm:text-2xl"><NuxtLink :to="`/songs/${data.song.id}`" class="hover:text-accent">{{ data.song.title }}</NuxtLink></h2>
          <p class="truncate text-sm text-muted">{{ data.song.artist }}</p>
          <div class="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Difficulty">
            <button
              v-for="c in data.charts"
              :key="c.rc"
              type="button"
              :aria-pressed="c.rc === data.rc"
              class="rounded-lg px-3 py-1.5 text-sm font-bold tabular-nums ring-1 ring-inset"
              :class="[DIFFICULTY_COLOR[c.difficulty]?.[0], c.rc === data.rc ? 'bg-lav ring-accent/60' : 'bg-bg/40 ring-accent/15 hover:bg-lav/50']"
              @click="show(data.song.id, c.rc)"
            >
              {{ c.difficulty }} {{ c.level }}
            </button>
          </div>
        </div>
      </template>
      <span v-else class="skeleton h-20 flex-1 sm:h-28" />

      <div class="relative w-full shrink-0 sm:w-64">
        <input v-model="search" type="search" placeholder="Choose another song" aria-label="Choose another song" class="field w-full !bg-bg/70" @focus="loadSongs()" @keydown.enter.prevent="found[0] && show(found[0].id)" />
        <div v-if="search.trim()" class="absolute right-0 mt-1 w-full overflow-hidden rounded-lg bg-card shadow-2xl ring-1 ring-accent/20 sm:w-80">
          <ul v-if="found.length">
            <li v-for="s in found" :key="s.id">
              <button type="button" class="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-lav/50" @click="show(s.id)">
                <JacketImage :src="`/api/jacket/${s.id}?size=sm`" class="h-10 w-10 shrink-0 rounded-md" />
                <span class="min-w-0"><span class="block truncate text-sm font-semibold">{{ s.title }}</span><span class="block truncate text-xs text-muted">{{ s.artist }}</span></span>
              </button>
            </li>
          </ul>
          <p v-else class="px-3 py-3 text-sm text-muted">{{ songs ? 'No songs match.' : 'Loading the songs…' }}</p>
        </div>
      </div>
    </section>

    <FriendsSignIn v-if="signInFirst" />
    <p v-else-if="error" class="panel px-6 py-16 text-center text-sm text-muted">{{ error.statusCode === 404 ? error.statusMessage : 'The scores are not available right now. Try again in a minute.' }}</p>
    <BoardSkeleton v-else-if="!data" />
    <p v-else-if="!rows.length" class="panel px-6 py-16 text-center text-sm text-muted">{{ friendsQuery ? 'You and your friends have no score on this chart yet.' : 'Nobody has a score on this chart yet.' }}</p>

    <div v-else class="space-y-3 transition-opacity duration-200" :class="status === 'pending' ? 'opacity-40' : ''">
      <ol class="panel divide-y divide-accent/10 overflow-hidden">
        <li v-for="p in rows" :key="p.rank" class="flex items-center gap-3 px-2 py-2.5 sm:gap-4 sm:px-4" :class="p.isMe ? 'bg-lav/70' : ''">
          <span class="w-8 shrink-0 text-center font-bold tabular-nums sm:w-10" :class="MEDALS[p.rank - 1] ?? 'text-base text-muted'">{{ p.rank }}</span>
          <PartnerIcon :src="p.icon" :name="p.name" class="h-11 w-11 shrink-0 sm:h-12 sm:w-12" />
          <div class="min-w-0 flex-1">
            <p class="truncate font-semibold">{{ p.name }}<span v-if="p.isMe" class="ml-2 text-xs text-accent">You</span></p>
            <p class="truncate text-xs tabular-nums text-muted">{{ LAMP_NAMES[p.lamp] }}<span class="hidden sm:inline"> · {{ day(p.playedAt) }}</span></p>
          </div>
          <dl class="hidden gap-5 text-right text-xs tabular-nums md:flex">
            <div v-for="[label, value] in counts(p)" :key="label" class="whitespace-nowrap first:w-24 [&:not(:first-child)]:w-10"><dt class="text-dim">{{ label }}</dt><dd class="font-semibold">{{ value }}</dd></div>
          </dl>
          <p class="shrink-0 text-right text-base font-bold tabular-nums sm:w-44 sm:text-xl">{{ formatScore(p.score) }}<span class="block text-xs font-semibold text-accent sm:ml-2 sm:inline sm:text-sm">{{ p.grade }}</span></p>
        </li>
      </ol>
      <p class="text-xs text-dim">{{ friendsQuery ? 'You and the friends on your list in the game.' : `${data.total} ${data.total === 1 ? 'player has' : 'players have'} a score on this chart. Players who hide their rating in the game are not listed.` }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue';
import { formatScore, type Lamp } from '~/utils/arcaea-rating';
import { DIFFICULTY_COLOR, type DifficultyCode } from '~/utils/difficulty';
import { leaderboardTabs } from '~/utils/nav';
import { foldText, searchTest } from '~/utils/search';

interface Entry {
  rank: number;
  isMe: boolean;
  name: string;
  icon: string | null;
  score: number;
  grade: string;
  lamp: Lamp;
  pure: number;
  shiny: number;
  far: number;
  lost: number;
  /** Seconds since 1970. */
  playedAt: number;
}
interface Board {
  song: { id: string; title: string; artist: string };
  charts: { rc: number; difficulty: DifficultyCode; level: string }[];
  rc: number;
  total: number;
  players: Entry[];
  me: Entry | null;
}

const MEDALS = ['text-2xl text-[#ffd76a]', 'text-2xl text-[#cfd3e6]', 'text-2xl text-[#e0a070]'];
const LAMP_NAMES: Record<Lamp, string> = { lost: 'Track Lost', easy_clear: 'Easy Clear', normal_clear: 'Normal Clear', hard_clear: 'Hard Clear', full_recall: 'Full Recall', pure_memory: 'Pure Memory' };

const route = useRoute();
const { signInFirst, friendsQuery } = useFriendsBoard();
// The address says which chart is shown, so a board can be shared.
const { data, error, status } = await useFetch<Board>('/api/leaderboard/scores', {
  lazy: true,
  query: computed(() => ({ song: route.query.song, rc: route.query.rc, friends: friendsQuery.value })),
});
useHead({ title: () => `${data.value ? `${data.value.song.title} scores` : 'Song scores'} — Celest` });

/** The top 50, and below them the signed-in player if they rank lower. */
const rows = computed(() => {
  const { players = [], me } = data.value ?? {};
  return me && me.rank > players.length ? [...players, me] : players;
});
const counts = (p: Entry): [string, string][] => [['Pure', `${p.pure} (+${p.shiny})`], ['Far', String(p.far)], ['Lost', String(p.lost)]];
const day = (seconds: number) => new Date(seconds * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

const search = ref('');
const songs = shallowRef<{ id: string; title: string; artist: string; search: string }[] | null>(null);
let loading = false;
/** Only needed by somebody who looks for another song. */
async function loadSongs() {
  if (songs.value || loading) return;
  loading = true;
  songs.value = await $fetch<any>('/api/celest/charts').then((r) => r.songs, () => null);
  loading = false;
}
watch(search, loadSongs);
const found = computed(() => {
  const test = searchTest(search.value);
  if (!test || !songs.value) return [];
  const q = foldText(search.value);
  const starts = (s: { title: string }) => Number(foldText(s.title).startsWith(q));
  return songs.value.filter((s) => test(s.search)).sort((a, b) => starts(b) - starts(a)).slice(0, 7);
});
function show(song: string, rc?: number) {
  search.value = '';
  navigateTo({ query: { song, rc } });
}
</script>
