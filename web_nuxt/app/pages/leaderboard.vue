<template>
  <div class="space-y-3">
    <h1 class="text-xl font-semibold">Leaderboard</h1>

    <p v-if="error" class="py-16 text-center text-sm text-muted">The leaderboard is not available right now. Try again in a minute.</p>
    <p v-else-if="!players.length" class="py-16 text-center text-sm text-muted">No scores yet.</p>

    <ol v-else class="divide-y divide-line border-y border-line">
      <li v-for="p in players" :key="p.rank" class="flex items-center gap-3 py-2.5 sm:gap-4">
        <span class="w-7 shrink-0 text-right font-semibold tabular-nums" :class="p.rank <= 3 ? 'text-warn' : 'text-muted'">{{ p.rank }}</span>
        <PlayerAvatar :name="p.name" class="h-9 w-9 shrink-0 rounded-md" />
        <span class="min-w-0 flex-1">
          <span class="block truncate font-semibold">{{ p.name }}</span>
          <span class="block truncate text-xs text-muted">
            Best {{ p.best.rating.toFixed(3) }} ·
            <NuxtLink :to="`/songs/${p.best.songId}`" class="hover:text-text hover:underline">{{ p.best.title }}</NuxtLink>
          </span>
        </span>
        <span class="hidden w-20 text-right text-sm tabular-nums text-muted sm:block">{{ p.playCount }} {{ p.playCount === 1 ? 'chart' : 'charts' }}</span>
        <span class="w-16 shrink-0 text-right text-lg font-semibold tabular-nums">{{ p.ratingPtt.toFixed(3) }}</span>
      </li>
    </ol>
    <p v-if="players.length" class="text-xs text-dim">Ranked by potential on the Celest server. Players who hide their rating in the game are not listed.</p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

useHead({ title: 'Leaderboard — Celestl' });

interface Entry {
  rank: number;
  name: string;
  ratingPtt: number;
  playCount: number;
  best: { songId: string; title: string; rating: number };
}

const { data, error } = await useFetch<{ players: Entry[] }>('/api/leaderboard');
const players = computed(() => data.value?.players ?? []);
</script>
