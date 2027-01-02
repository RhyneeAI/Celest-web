<template>
  <div class="space-y-6">
    <header class="flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-xl font-semibold">Leaderboard</h1>
      <div class="flex rounded-lg bg-card p-1 text-[13px] font-semibold" role="group" aria-label="Rank by">
        <button
          v-for="(label, key) in BOARDS"
          :key="key"
          type="button"
          :aria-pressed="by === key"
          class="rounded-md px-3 py-1.5"
          :class="by === key ? 'bg-lav text-text' : 'text-muted hover:text-text'"
          @click="by = key"
        >
          {{ label }}
        </button>
      </div>
    </header>

    <p v-if="error" class="py-16 text-center text-sm text-muted">The leaderboard is not available right now. Try again in a minute.</p>
    <p v-else-if="!rows.length" class="py-16 text-center text-sm text-muted">No scores yet.</p>

    <template v-else>
      <Podium :entries="rows">
        <template #top="{ entry: p, size }">
          <PartnerIcon :src="p.icon" :name="p.name" class="mx-auto" :class="size" />
          <p class="mt-2 truncate text-sm font-semibold sm:text-lg">{{ p.name }}</p>
          <p class="truncate text-xs tabular-nums text-muted">{{ levelOf(p) }}</p>
          <p v-if="p.isMe" class="text-xs font-semibold text-pst">You</p>
        </template>
        <template #value="{ entry: p }">{{ valueOf(p, by) }}</template>
        <template #details="{ entry: p }">
          <div>
            <p class="text-dim">{{ BOARDS[other] }}</p>
            <p class="font-semibold tabular-nums">{{ valueOf(p, other) }}</p>
          </div>
          <div v-if="p.last">
            <p class="text-dim">Last play</p>
            <NuxtLink :to="`/songs/${p.last.songId}`" class="block truncate font-semibold hover:underline">{{ p.last.title }}</NuxtLink>
            <p class="tabular-nums text-muted">{{ formatScore(p.last.score) }} <span class="font-semibold text-text">{{ p.last.grade }}</span></p>
          </div>
        </template>
      </Podium>

      <table v-if="rows.length > 3" class="w-full table-fixed border-separate border-spacing-0 text-sm">
        <thead class="text-left text-xs text-dim">
          <tr>
            <th scope="col" class="w-10 border-b border-line py-2 text-center font-normal sm:w-14">Rank</th>
            <th scope="col" class="border-b border-line py-2 pl-2 font-normal">Player</th>
            <th scope="col" class="hidden w-[38%] border-b border-line py-2 font-normal sm:table-cell">Last play</th>
            <th scope="col" class="hidden w-24 border-b border-line py-2 text-right font-normal md:table-cell">{{ BOARDS[other] }}</th>
            <th scope="col" class="w-20 border-b border-line py-2 pr-2 text-right font-normal sm:w-28 sm:pr-3">{{ BOARDS[by] }}</th>
          </tr>
        </thead>
        <tbody>
          <!-- Your own row stays at the bottom of the screen until you scroll down to its place in the list. -->
          <tr v-for="p in rows.slice(3)" :key="p.name" :class="p.isMe ? 'mine' : 'hover:bg-card'">
            <td class="border-b border-line py-2 text-center text-base font-bold tabular-nums text-muted">{{ p.rank }}</td>
            <td class="border-b border-line py-2 pl-2">
              <div class="flex min-w-0 items-center gap-2 sm:gap-3">
                <PartnerIcon :src="p.icon" :name="p.name" class="h-12 w-12 shrink-0" />
                <div class="min-w-0">
                  <p class="truncate font-semibold">{{ p.name }}<span v-if="p.isMe" class="ml-2 text-xs text-pst">You</span></p>
                  <p class="truncate text-xs tabular-nums text-muted">{{ levelOf(p) }}</p>
                  <p v-if="p.last" class="truncate text-xs tabular-nums text-muted sm:hidden">{{ formatScore(p.last.score) }} {{ p.last.grade }}</p>
                </div>
              </div>
            </td>
            <td class="hidden border-b border-line py-2 pr-3 sm:table-cell">
              <NuxtLink v-if="p.last" :to="`/songs/${p.last.songId}`" class="group flex min-w-0 items-center gap-3">
                <span class="relative h-10 w-10 shrink-0 overflow-hidden rounded" :style="{ background: jacketGradient(p.last.songId) }">
                  <img :src="`/api/jacket/${p.last.songId}?diff=${p.last.rc}&size=sm`" alt="" loading="lazy" class="h-full w-full object-cover" />
                </span>
                <span class="min-w-0">
                  <span class="block truncate group-hover:underline">{{ p.last.title }}</span>
                  <span class="block truncate text-xs tabular-nums text-muted">
                    <span class="font-semibold" :class="DIFFICULTY_COLOR[p.last.difficulty][0]">{{ p.last.difficulty }}</span>
                    {{ formatScore(p.last.score) }} <span class="font-semibold text-text">{{ p.last.grade }}</span>
                  </span>
                </span>
              </NuxtLink>
            </td>
            <td class="hidden border-b border-line py-2 text-right tabular-nums text-muted md:table-cell">{{ valueOf(p, other) }}</td>
            <td class="border-b border-line py-2 pr-2 text-right text-base font-semibold tabular-nums sm:pr-3 sm:text-lg">{{ valueOf(p, by) }}</td>
          </tr>
        </tbody>
      </table>
      <p class="text-xs text-dim">
        Top 50 of {{ data!.total }} players, updated every minute. Players who hide their rating in the game are not listed.
      </p>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { formatScore } from '~/utils/arcaea-rating';
import { formatCount } from '~/utils/count';
import { DIFFICULTY_COLOR, type DifficultyCode } from '~/utils/difficulty';
import { jacketGradient } from '~/utils/jacket';

useHead({ title: 'Leaderboard — Celest' });

interface Entry {
  rank: number;
  isMe: boolean;
  name: string;
  icon: string | null;
  level: number;
  /** All EXP earned so far. */
  exp: number;
  potential: number;
  totalPlays: number;
  last: { songId: string; title: string; difficulty: DifficultyCode; rc: number; score: number; grade: string } | null;
}

const BOARDS = { potential: 'Potential', plays: 'Total Play' };
type Board = keyof typeof BOARDS;

const by = ref<Board>('potential');
const other = computed<Board>(() => (by.value === 'plays' ? 'potential' : 'plays'));
const { data, error } = await useFetch<{ total: number; players: Entry[]; me: Entry | null }>('/api/leaderboard', { query: { by } });

/** The top 50, and below them the signed-in player if they rank lower. */
const rows = computed(() => {
  const { players = [], me } = data.value ?? {};
  return me && me.rank > players.length ? [...players, me] : players;
});

const valueOf = (p: Entry, board: Board) => (board === 'plays' ? formatCount(p.totalPlays) : p.potential.toFixed(3));
const levelOf = (p: Entry) => `Lv. ${p.level} · ${formatCount(p.exp)} EXP`;
</script>

<style scoped>
/* On the cells, because older Safari ignores sticky table rows. */
.mine > td {
  position: sticky;
  bottom: 0;
  z-index: 10;
  background: #3f3c68;
}
</style>
