<template>
  <div class="space-y-8">
    <PageHead title="Most played" text="What the players of the Celest server keep coming back to." :tabs="leaderboardTabs">
      <div class="flex max-w-full flex-wrap gap-2">
        <FriendsSwitch />
        <div class="pill-group" role="group" aria-label="Count by">
          <button
            v-for="(label, key) in KINDS"
            :key="key"
            type="button"
            :aria-pressed="kind === key"
            class="pill !py-1.5"
            :class="kind === key ? 'pill-on' : ''"
            @click="kind = key"
          >
            {{ label }}
          </button>
        </div>
      </div>
    </PageHead>

    <div class="flex flex-wrap items-center gap-2 text-[13px]">
      <select v-model="days" aria-label="Period" class="field !px-2.5 !py-2 !text-[13px]">
        <option value="">All time</option>
        <option value="30">Last 30 days</option>
        <option value="7">Last 7 days</option>
      </select>
      <select v-if="kind === 'charts'" v-model="difficulty" aria-label="Difficulty" class="field !px-2.5 !py-2 !text-[13px]">
        <option value="">All difficulties</option>
        <option v-for="d in DIFFICULTY_ORDER.filter((d) => d === difficulty || data?.difficulties.includes(d))" :key="d" :value="d">{{ d }}</option>
      </select>
    </div>

    <FriendsSignIn v-if="signInFirst" />
    <p v-else-if="error" class="panel px-6 py-16 text-center text-sm text-muted">The leaderboard is not available right now. Try again in a minute.</p>
    <BoardSkeleton v-else-if="!data" />
    <p v-else-if="!data?.entries.length" class="panel px-6 py-16 text-center text-sm text-muted">No plays in this period.</p>

    <!-- The old list stays, dimmed, until the new one is there. -->
    <div v-else class="space-y-8 transition-opacity duration-200" :class="status === 'pending' ? 'opacity-40' : ''">
      <Podium :entries="data.entries">
        <template #top="{ entry: e, size }">
          <NuxtLink :to="`/songs/${e.songId}`" class="group block">
            <JacketImage :src="jacket(e, 'md')" eager class="mx-auto rounded-lg" :class="size" />
            <span class="mt-2 block truncate text-sm font-semibold group-hover:text-accent sm:text-lg">{{ e.title }}</span>
          </NuxtLink>
          <p class="truncate text-xs text-muted">{{ e.artist }}</p>
          <p v-if="e.chart" class="text-xs font-semibold" :class="DIFFICULTY_COLOR[e.chart.difficulty][0]">{{ e.chart.difficulty }} {{ e.chart.level }}</p>
        </template>
        <template #value="{ entry: e }">{{ formatCount(e.plays) }} <span class="text-xs font-normal text-muted sm:text-sm">{{ e.plays === 1 ? 'play' : 'plays' }}</span></template>
      </Podium>

      <div v-if="data.entries.length > 3" class="panel overflow-hidden">
      <table class="w-full table-fixed text-sm">
        <thead class="text-left text-xs text-dim">
          <tr class="border-b border-accent/10">
            <th scope="col" class="w-10 py-2 text-center font-normal sm:w-14">Rank</th>
            <th scope="col" class="py-2 pl-2 font-normal">Song</th>
            <th v-if="data.entries[0]!.chart" scope="col" class="w-16 py-2 text-center font-normal sm:w-24">Chart</th>
            <th scope="col" class="w-14 py-2 pr-2 text-right font-normal sm:w-24 sm:pr-3">Plays</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-accent/10">
          <tr v-for="e in data.entries.slice(3)" :key="`${e.songId}/${e.chart?.rc}`" class="hover:bg-white/[0.04]">
            <td class="py-2 text-center text-base font-bold tabular-nums text-muted">{{ e.rank }}</td>
            <td class="py-2 pl-2">
              <NuxtLink :to="`/songs/${e.songId}`" class="group flex min-w-0 items-center gap-3">
                <JacketImage :src="jacket(e, 'sm')" class="h-12 w-12 shrink-0 rounded-md" />
                <span class="min-w-0">
                  <span class="block truncate font-semibold group-hover:text-accent">{{ e.title }}</span>
                  <span class="block truncate text-xs text-muted">{{ e.artist }}</span>
                </span>
              </NuxtLink>
            </td>
            <td v-if="e.chart" class="whitespace-nowrap py-2 text-center font-semibold" :class="DIFFICULTY_COLOR[e.chart.difficulty][0]">{{ e.chart.difficulty }} {{ e.chart.level }}</td>
            <td class="py-2 pr-2 text-right text-base font-semibold tabular-nums sm:pr-3 sm:text-lg">{{ formatCount(e.plays) }}</td>
          </tr>
        </tbody>
      </table>
      </div>
      <p class="text-xs text-dim">{{ friendsQuery ? 'Plays of you and your friends.' : '' }} Every play sent by the game counts, including lost ones. Updated every minute.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { formatCount } from '~/utils/count';
import { DIFFICULTY_COLOR, DIFFICULTY_ORDER, type DifficultyCode } from '~/utils/difficulty';
import { leaderboardTabs } from '~/utils/nav';

useHead({ title: 'Most played — Celest' });

interface Entry {
  rank: number;
  songId: string;
  title: string;
  artist: string;
  chart: { rc: number; difficulty: DifficultyCode; level: string } | null;
  plays: number;
}

const KINDS = { songs: 'Songs', charts: 'Charts' };

const { signInFirst, friendsQuery } = useFriendsBoard();
const kind = ref<keyof typeof KINDS>('songs');
const days = ref('');
const difficulty = ref('');
const query = computed(() => ({
  kind: kind.value,
  days: days.value || undefined,
  friends: friendsQuery.value,
  difficulty: (kind.value === 'charts' && difficulty.value) || undefined,
}));
const { data, error, status } = await useFetch<{ total: number; difficulties: DifficultyCode[]; entries: Entry[] }>('/api/leaderboard/songs', { lazy: true, query });

const jacket = (e: Entry, size: string) => `/api/jacket/${e.songId}?size=${size}${e.chart ? `&diff=${e.chart.rc}` : ''}`;
</script>
