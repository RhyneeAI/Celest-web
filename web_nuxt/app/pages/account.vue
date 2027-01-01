<template>
  <div v-if="data" class="space-y-6">
    <header class="flex flex-wrap items-center gap-4">
      <PlayerAvatar :name="data.player.name" class="h-14 w-14 shrink-0 rounded-lg text-2xl" />
      <div class="min-w-0 flex-1">
        <h1 class="truncate text-2xl font-semibold leading-tight">{{ data.player.name }}</h1>
        <p class="whitespace-nowrap text-sm tabular-nums text-muted">{{ friendCode }}</p>
      </div>
      <div class="flex w-full gap-2 text-[13px] font-semibold sm:w-auto">
        <button v-if="data.scores.length" type="button" class="rounded-md bg-text px-3 py-1.5 text-bg hover:bg-text/90" @click="showImage = true">Best 50 image</button>
        <button type="button" class="rounded-md border border-line px-3 py-1.5 hover:bg-card" @click="signOut">Sign out</button>
      </div>
    </header>

    <dl class="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
      <div v-for="[label, value] in stats" :key="label">
        <dt class="text-xs text-dim">{{ label }}</dt>
        <dd class="text-xl font-semibold tabular-nums">{{ value }}</dd>
      </div>
    </dl>

    <PotentialChart v-if="data.potentialHistory.length" :potential-history="data.potentialHistory" :current-ptt="data.player.ratingPtt" :player-name="data.player.name" />

    <section>
      <h2 class="mb-2 text-sm font-semibold">{{ showAll ? 'All scores' : 'Best 50' }}</h2>
      <p v-if="!data.scores.length" class="text-sm text-muted">No scores yet. Play a chart online on the Celest server and it shows up here.</p>
      <ol v-else class="divide-y divide-line border-y border-line">
        <li v-for="(s, i) in visible" :key="`${s.songId}-${s.ratingClass}`" class="flex items-center gap-3 py-2">
          <span class="w-7 shrink-0 text-right text-sm tabular-nums text-muted">{{ i + 1 }}</span>
          <span class="relative h-11 w-11 shrink-0 overflow-hidden rounded" :style="{ background: jacketGradient(s.songId) }">
            <img :src="s.jacketUrl.replace('size=md', 'size=sm')" alt="" loading="lazy" class="h-full w-full object-cover" />
          </span>
          <span class="min-w-0 flex-1">
            <NuxtLink v-if="!s.isOfficial" :to="`/songs/${s.songId}`" class="block truncate text-sm font-semibold hover:underline">{{ s.songTitle }}</NuxtLink>
            <span v-else class="block truncate text-sm font-semibold">{{ s.songTitle }}</span>
            <span class="block truncate text-xs tabular-nums text-muted">
              <span :class="DIFFICULTY_COLOR[s.difficulty as DifficultyCode]?.[0]">{{ s.difficulty }} {{ s.constant.toFixed(1) }}</span>
              · {{ formatScore(s.score) }} · {{ s.grade }} · {{ LAMP[s.lamp] }}
            </span>
          </span>
          <span class="shrink-0 font-semibold tabular-nums">{{ s.recalculatedRating.toFixed(3) }}</span>
        </li>
      </ol>
      <button
        v-if="data.scores.length > 50"
        type="button"
        class="mt-4 rounded-lg bg-card px-5 py-2 text-sm font-semibold hover:bg-card-alt"
        @click="showAll = !showAll"
      >
        {{ showAll ? 'Show best 50' : `Show all ${data.scores.length} scores` }}
      </button>
    </section>

    <Top50Modal :is-open="showImage" :player="data.player" :scores="data.scores" @close="showImage = false" />
  </div>
  <p v-else class="py-16 text-center text-sm text-muted">Your scores could not be loaded. Try again in a minute.</p>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import type { PlayerProfile, PlayerScoreItem, PotentialHistoryPoint } from '~/types/leaderboard';
import { formatScore, type Lamp } from '~/utils/arcaea-rating';
import { DIFFICULTY_COLOR, type DifficultyCode } from '~/utils/difficulty';
import { jacketGradient } from '~/utils/jacket';

definePageMeta({ middleware: 'player' });
useHead({ title: 'Account — Celest' });

const LAMP: Record<Lamp, string> = {
  pure_memory: 'Pure Memory',
  full_recall: 'Full Recall',
  hard_clear: 'Hard Clear',
  normal_clear: 'Clear',
  easy_clear: 'Easy Clear',
  lost: 'Track Lost',
};

const { data } = await useFetch<{ player: PlayerProfile; scores: (PlayerScoreItem & { isOfficial: boolean })[]; potentialHistory: PotentialHistoryPoint[] }>('/api/account');

const showAll = ref(false);
const showImage = ref(false);
// The API sends the scores sorted by rating.
const visible = computed(() => (showAll.value ? data.value!.scores : data.value!.scores.slice(0, 50)));
const friendCode = computed(() => data.value!.player.userCode.replace(/(\d{3})(?=\d)/g, '$1 '));
const stats = computed(() => {
  const p = data.value!.player;
  return [
    ['Potential', p.ratingPtt.toFixed(3)],
    ['Best 10 average', (p.b10Average ?? 0).toFixed(3)],
    ['Best 50 average', (p.b50Average ?? 0).toFixed(3)],
    ['Charts played', String(p.totalScores)],
  ];
});

async function signOut() {
  await $fetch('/api/account/logout', { method: 'POST' });
  await navigateTo('/login');
}
</script>
