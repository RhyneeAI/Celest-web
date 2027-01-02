<template>
  <div class="max-w-5xl space-y-6">
    <AdminLoadError :errors="[error]" />
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold sm:text-3xl">World ranking</h1>
        <p class="mt-1 text-sm text-muted">All players by total score. Choose a player to see their scores.</p>
      </div>
      <div class="pill-group" role="group" aria-label="Difficulty">
        <button v-for="d in DIFFICULTIES" :key="d.code" type="button" class="pill !px-3 !py-1.5" :class="selectedDiff === d.rc ? 'pill-on' : ''" :aria-pressed="selectedDiff === d.rc" @click="selectedDiff = d.rc">{{ d.code }}</button>
      </div>
    </div>

    <div class="panel overflow-hidden">
      <p v-if="!leaderboard.length" class="px-6 py-16 text-center text-sm text-muted">{{ pending ? 'Loading…' : 'No player has a score on this difficulty.' }}</p>
      <table v-else class="w-full text-sm" :class="pending ? 'opacity-60' : ''">
        <thead class="text-left text-xs text-muted">
          <tr class="border-b border-accent/10">
            <th scope="col" class="w-14 py-3 pl-4 text-center font-normal">Rank</th>
            <th scope="col" class="py-3 font-normal">Player</th>
            <th scope="col" class="hidden py-3 text-right font-normal sm:table-cell">Charts</th>
            <th scope="col" class="py-3 text-right font-normal">Potential</th>
            <th scope="col" class="py-3 pl-3 pr-4 text-right font-normal sm:pl-8">Total score</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-accent/10">
          <tr v-for="entry in leaderboard" :key="entry.userId" class="relative hover:bg-lav/30">
            <td class="py-2.5 pl-4 text-center text-base font-bold tabular-nums" :class="entry.rank === 1 ? 'text-gold' : entry.rank > 3 ? 'text-dim' : ''">{{ entry.rank }}</td>
            <td class="max-w-0 py-2.5">
              <NuxtLink :to="`/admin/records?userId=${entry.userId}`" class="flex items-center gap-3 after:absolute after:inset-0">
                <PartnerIcon :src="entry.icon" :name="entry.name" class="h-11 w-11 shrink-0" />
                <span class="min-w-0">
                  <span class="block truncate font-semibold">{{ entry.name }}</span>
                  <span class="block text-xs tabular-nums text-dim">{{ entry.userCode }}</span>
                </span>
              </NuxtLink>
            </td>
            <td class="hidden py-2.5 text-right tabular-nums text-muted sm:table-cell">{{ entry.playCount }}</td>
            <td class="py-2.5 text-right font-semibold tabular-nums">{{ entry.ratingPtt.toFixed(2) }}</td>
            <td class="py-2.5 pl-3 pr-4 text-right tabular-nums sm:pl-8">{{ entry.totalScore.toLocaleString('en-US') }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import type { LeaderboardEntry } from '~/types/leaderboard';

definePageMeta({ layout: 'admin', middleware: 'admin' });

const DIFFICULTIES = [
  { rc: null, code: 'All' },
  { rc: 0, code: 'PST' },
  { rc: 1, code: 'PRS' },
  { rc: 2, code: 'FTR' },
  { rc: 4, code: 'ETR' },
  { rc: 3, code: 'BYD' },
];

// The link in the player scores opens the ranking of one difficulty.
const asked = String(useRoute().query.diff ?? '');
const selectedDiff = ref<number | null>(/^[0-4]$/.test(asked) ? Number(asked) : null);

const { data, pending, error } = await useFetch('/api/admin/server/leaderboard', {
  query: computed(() => ({ difficulty: selectedDiff.value ?? undefined })),
});
const leaderboard = computed(() => (data.value?.leaderboard ?? []) as unknown as LeaderboardEntry[]);
</script>
