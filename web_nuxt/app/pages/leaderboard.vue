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
      <!-- Podium: second, first, third from left to right. The list order stays 1, 2, 3 for screen readers. -->
      <ol class="grid grid-cols-3 items-end gap-2 sm:gap-4">
        <li v-for="p in rows.slice(0, 3)" :key="p.name" class="min-w-0 text-center" :class="PODIUM[p.rank - 1]!.column">
          <PartnerIcon :src="p.icon" :name="p.name" class="mx-auto" :class="p.rank === 1 ? 'h-24 w-24 sm:h-32 sm:w-32' : 'h-20 w-20 sm:h-24 sm:w-24'" />
          <p class="mt-2 truncate text-sm font-semibold sm:text-lg">{{ p.name }}</p>
          <p class="text-xs tabular-nums text-muted">{{ levelOf(p) }}<span v-if="p.isMe" class="ml-1.5 font-semibold text-pst">You</span></p>
          <div class="mt-2 flex flex-col items-center justify-center gap-1 rounded-t-lg border-t-4 bg-card px-2" :class="[PODIUM[p.rank - 1]!.border, PODIUM[p.rank - 1]!.height]">
            <span class="text-3xl font-bold leading-none sm:text-5xl" :class="PODIUM[p.rank - 1]!.text">{{ p.rank }}</span>
            <span class="text-base font-semibold tabular-nums sm:text-2xl">{{ valueOf(p, by) }}</span>
          </div>
        </li>
      </ol>

      <table class="w-full table-fixed border-separate border-spacing-0 text-sm">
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
          <tr v-for="p in rows" :key="p.name" :class="p.isMe ? 'mine' : 'hover:bg-card'">
            <td class="border-b border-line py-2 text-center text-base font-bold tabular-nums" :class="PODIUM[p.rank - 1]?.text ?? 'text-muted'">{{ p.rank }}</td>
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
        Top 50 of {{ data!.total }} players, updated every minute. Level and EXP are those of the partner in use. Players who hide their rating in the game are not listed.
      </p>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { formatScore } from '~/utils/arcaea-rating';
import { DIFFICULTY_COLOR, type DifficultyCode } from '~/utils/difficulty';
import { jacketGradient } from '~/utils/jacket';

useHead({ title: 'Leaderboard — Celest' });

interface Entry {
  rank: number;
  isMe: boolean;
  name: string;
  icon: string | null;
  level: number | null;
  exp: number | null;
  potential: number;
  totalPlays: number;
  last: { songId: string; title: string; difficulty: DifficultyCode; rc: number; score: number; grade: string } | null;
}

const BOARDS = { potential: 'Potential', plays: 'Total Play' };
type Board = keyof typeof BOARDS;
const PODIUM = [
  { column: 'order-2', height: 'h-32 sm:h-40', text: 'text-[#ffd76a]', border: 'border-[#ffd76a]' },
  { column: 'order-1', height: 'h-24 sm:h-28', text: 'text-[#cfd3e6]', border: 'border-[#cfd3e6]' },
  { column: 'order-3', height: 'h-20 sm:h-24', text: 'text-[#e0a070]', border: 'border-[#e0a070]' },
];

const by = ref<Board>('potential');
const other = computed<Board>(() => (by.value === 'plays' ? 'potential' : 'plays'));
const { data, error } = await useFetch<{ total: number; players: Entry[]; me: Entry | null }>('/api/leaderboard', { query: { by } });

/** The top 50, and below them the signed-in player if they rank lower. */
const rows = computed(() => {
  const { players = [], me } = data.value ?? {};
  return me && me.rank > players.length ? [...players, me] : players;
});

const valueOf = (p: Entry, board: Board) => (board === 'plays' ? p.totalPlays.toLocaleString('en-US') : p.potential.toFixed(3));
const levelOf = (p: Entry) => (p.level === null ? 'Lv. –' : `Lv. ${p.level} · ${(p.exp ?? 0).toLocaleString('en-US')} EXP`);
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
