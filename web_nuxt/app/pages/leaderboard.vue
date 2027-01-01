<template>
  <div class="space-y-6">
    <header class="flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-xl font-semibold">Leaderboard</h1>
      <div class="flex rounded-lg bg-card p-1 text-[13px] font-semibold" role="group" aria-label="Rank by">
        <button
          v-for="b in BOARDS"
          :key="b.key"
          type="button"
          :aria-pressed="board.key === b.key"
          class="rounded-md px-3 py-1.5"
          :class="board.key === b.key ? 'bg-lav text-text' : 'text-muted hover:text-text'"
          @click="board = b"
        >
          {{ b.label }}
        </button>
      </div>
    </header>

    <p v-if="error" class="py-16 text-center text-sm text-muted">The leaderboard is not available right now. Try again in a minute.</p>
    <p v-else-if="!ranked.length" class="py-16 text-center text-sm text-muted">No scores yet.</p>

    <template v-else>
      <!-- Podium: second, first, third from left to right. The list order stays 1, 2, 3 for screen readers. -->
      <ol class="grid grid-cols-3 items-end gap-2 sm:gap-4">
        <li v-for="p in ranked.slice(0, 3)" :key="p.name" class="min-w-0 text-center" :class="PODIUM[p.rank - 1]!.column">
          <PlayerAvatar
            :name="p.name"
            class="mx-auto rounded-full ring-4 ring-offset-4 ring-offset-bg"
            :class="[PODIUM[p.rank - 1]!.ring, p.rank === 1 ? 'h-20 w-20 text-3xl sm:h-24 sm:w-24 sm:text-4xl' : 'h-14 w-14 text-xl sm:h-20 sm:w-20 sm:text-3xl']"
          />
          <p class="mt-4 truncate text-sm font-semibold sm:text-lg">{{ p.name }}</p>
          <p v-if="p.name === me" class="text-xs font-semibold text-pst">You</p>
          <div class="relative mt-2 overflow-hidden rounded-t-lg border-t-4 bg-card" :class="[PODIUM[p.rank - 1]!.border, PODIUM[p.rank - 1]!.height]">
            <img :src="jacket(p, 'md')" alt="" class="absolute inset-0 h-full w-full object-cover opacity-25" />
            <div class="relative flex h-full flex-col items-center justify-center gap-1 px-2">
              <span class="text-3xl font-bold leading-none sm:text-5xl" :class="PODIUM[p.rank - 1]!.text">{{ p.rank }}</span>
              <span class="text-base font-semibold tabular-nums sm:text-2xl">{{ board.format(p) }}</span>
            </div>
          </div>
        </li>
      </ol>

      <p v-if="mine" class="rounded-lg bg-card px-4 py-2.5 text-sm">
        You are <strong>#{{ mine.rank }}</strong> of {{ ranked.length }}<template v-if="above">, {{ board.gap(above, mine) }} behind {{ above.name }}</template>.
      </p>

      <table class="w-full table-fixed text-sm">
        <thead class="text-left text-xs text-dim">
          <tr class="border-b border-line">
            <th scope="col" class="w-10 py-2 text-center font-normal sm:w-14">Rank</th>
            <th scope="col" class="py-2 pl-2 font-normal">Player</th>
            <th scope="col" class="hidden w-[42%] py-2 font-normal sm:table-cell">Best play</th>
            <th v-if="board.key !== 'charts'" scope="col" class="hidden w-20 py-2 text-right font-normal md:table-cell">Charts</th>
            <th scope="col" class="w-20 py-2 pr-1 text-right font-normal sm:w-28 sm:pr-3">{{ board.label }}</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-line">
          <tr v-for="p in ranked" :key="p.name" :class="p.name === me ? 'bg-card-alt' : 'hover:bg-card'">
            <td class="py-2.5 text-center text-base font-bold tabular-nums" :class="PODIUM[p.rank - 1]?.text ?? 'text-muted'">{{ p.rank }}</td>
            <td class="py-2.5 pl-2">
              <div class="flex min-w-0 items-center gap-3">
                <PlayerAvatar :name="p.name" class="h-9 w-9 shrink-0 rounded-full" />
                <span class="min-w-0">
                  <span class="block truncate font-semibold">{{ p.name }}<span v-if="p.name === me" class="ml-2 text-xs text-pst">You</span></span>
                  <NuxtLink :to="`/songs/${p.best.songId}`" class="block truncate text-xs text-muted hover:underline sm:hidden">{{ p.best.title }}</NuxtLink>
                </span>
              </div>
            </td>
            <td class="hidden py-2.5 pr-3 sm:table-cell">
              <NuxtLink :to="`/songs/${p.best.songId}`" class="group flex min-w-0 items-center gap-3">
                <span class="relative h-10 w-10 shrink-0 overflow-hidden rounded" :style="{ background: jacketGradient(p.best.songId) }">
                  <img :src="jacket(p)" alt="" loading="lazy" class="h-full w-full object-cover" />
                </span>
                <span class="min-w-0">
                  <span class="block truncate group-hover:underline">{{ p.best.title }}</span>
                  <span class="block truncate text-xs tabular-nums text-muted">
                    <span class="font-semibold" :class="DIFFICULTY_COLOR[p.best.difficulty][0]">{{ p.best.difficulty }}</span>
                    {{ formatScore(p.best.score) }} · {{ p.best.grade }}<template v-if="board.key !== 'best'"> · {{ p.best.rating.toFixed(3) }}</template>
                  </span>
                </span>
              </NuxtLink>
            </td>
            <td v-if="board.key !== 'charts'" class="hidden py-2.5 text-right tabular-nums text-muted md:table-cell">{{ p.charts }}</td>
            <td class="py-2.5 pr-1 text-right text-base font-semibold tabular-nums sm:pr-3 sm:text-lg">{{ board.format(p) }}</td>
          </tr>
        </tbody>
      </table>
      <p class="text-xs text-dim">Updated every minute. Players who hide their rating in the game are not listed.</p>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, shallowRef } from 'vue';
import { formatScore } from '~/utils/arcaea-rating';
import { DIFFICULTY_COLOR, type DifficultyCode } from '~/utils/difficulty';
import { jacketGradient } from '~/utils/jacket';

useHead({ title: 'Leaderboard — Celest' });

interface Entry {
  name: string;
  potential: number;
  charts: number;
  best: { songId: string; title: string; difficulty: DifficultyCode; rc: number; score: number; grade: string; rating: number };
}
interface Board {
  key: string;
  label: string;
  value: (p: Entry) => number;
  format: (p: Entry) => string;
  gap: (ahead: Entry, p: Entry) => string;
}

const BOARDS: Board[] = [
  { key: 'potential', label: 'Potential', value: (p) => p.potential, format: (p) => p.potential.toFixed(3), gap: (a, p) => (a.potential - p.potential).toFixed(3) },
  { key: 'best', label: 'Best play', value: (p) => p.best.rating, format: (p) => p.best.rating.toFixed(3), gap: (a, p) => (a.best.rating - p.best.rating).toFixed(3) },
  {
    key: 'charts',
    label: 'Charts',
    value: (p) => p.charts,
    format: (p) => p.charts.toLocaleString('en-US'),
    gap: (a, p) => `${a.charts - p.charts} ${a.charts - p.charts === 1 ? 'chart' : 'charts'}`,
  },
];
const PODIUM = [
  { column: 'order-2', height: 'h-32 sm:h-44', text: 'text-[#ffd76a]', border: 'border-[#ffd76a]', ring: 'ring-[#ffd76a]' },
  { column: 'order-1', height: 'h-24 sm:h-32', text: 'text-[#cfd3e6]', border: 'border-[#cfd3e6]', ring: 'ring-[#cfd3e6]' },
  { column: 'order-3', height: 'h-20 sm:h-24', text: 'text-[#e0a070]', border: 'border-[#e0a070]', ring: 'ring-[#e0a070]' },
];

const [{ data, error }, { data: account }] = await Promise.all([
  useFetch<{ players: Entry[] }>('/api/leaderboard'),
  useFetch<{ player: { name: string } | null }>('/api/account/me'),
]);

const board = shallowRef(BOARDS[0]!);
const ranked = computed(() =>
  [...(data.value?.players ?? [])].sort((a, b) => board.value.value(b) - board.value.value(a)).map((p, i) => ({ ...p, rank: i + 1 })),
);
// Names are unique on the game server.
const me = computed(() => account.value?.player?.name);
const mine = computed(() => ranked.value.find((p) => p.name === me.value));
const above = computed(() => (mine.value ? ranked.value[mine.value.rank - 2] : undefined));

const jacket = (p: Entry, size = 'sm') => `/api/jacket/${p.best.songId}?diff=${p.best.rc}&size=${size}`;
</script>
