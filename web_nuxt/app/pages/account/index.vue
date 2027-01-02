<template>
  <div v-if="data" class="space-y-6">
    <nav aria-label="Account" class="flex gap-1">
      <NuxtLink v-for="t in accountTabs" :key="t.to" :to="t.to" class="pill" :class="t.to === '/account' ? 'pill-on' : ''">{{ t.label }}</NuxtLink>
    </nav>
    <PartnerStage :partners="data.account.partners" :current-id="data.account.partnerId" @changed="onPartner">
      <div>
        <div class="flex items-center gap-4">
          <PotentialBadge :value="data.player.ratingPtt" class="h-28 w-28 shrink-0 sm:h-32 sm:w-32" />
          <div class="min-w-0 flex-1">
            <h1 class="truncate text-2xl font-bold leading-tight sm:text-3xl">{{ data.player.name }}</h1>
            <p class="text-sm tabular-nums text-muted">{{ friendCode }}</p>
            <p class="mt-2 flex flex-wrap items-baseline gap-x-3 tabular-nums">
              <span class="text-xl font-semibold">Lv. {{ data.account.level }}</span>
              <span class="text-sm">{{ formatCount(data.account.exp) }} EXP</span>
            </p>
            <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-bg">
              <div class="h-full rounded-full bg-gold" :style="{ width: `${(data.account.levelExp / data.account.levelExpNeeded) * 100}%` }" />
            </div>
            <p class="mt-1 text-xs tabular-nums text-muted">{{ (data.account.levelExpNeeded - data.account.levelExp).toLocaleString('en-US') }} EXP to Lv. {{ data.account.level + 1 }}</p>
          </div>
        </div>
        <div class="mt-4 flex flex-wrap gap-2 text-[13px] font-semibold">
          <button v-if="data.scores.length" type="button" class="btn-soft !px-3.5 !py-2" @click="showImage = true">Best 50 image</button>
          <button type="button" class="rounded-lg px-3 py-2 text-muted hover:text-text" @click="signOut">Sign out</button>
        </div>
      </div>
    </PartnerStage>

    <dl class="grid grid-cols-3 gap-2.5 sm:gap-4">
      <div v-for="[label, value] in stats" :key="label" class="panel px-3 py-3 sm:px-5 sm:py-4">
        <dt class="text-xs text-muted">{{ label }}</dt>
        <dd class="text-xl font-bold tabular-nums sm:text-2xl">{{ value }}</dd>
      </div>
    </dl>

    <PotentialChart v-if="data.potentialHistory.length" :potential-history="data.potentialHistory" :current-ptt="data.player.ratingPtt" :player-name="data.player.name" />

    <section>
      <h2 class="section-title mb-3">{{ showAll ? 'All scores' : 'Best 50' }}</h2>
      <p v-if="!data.scores.length" class="text-sm text-muted">No scores yet. Play a chart online on the Celest server and it shows up here.</p>
      <ol v-else class="grid gap-2 text-sm sm:grid-cols-2 xl:grid-cols-3">
        <li v-for="(s, i) in visible" :key="`${s.songId}-${s.ratingClass}`" class="flex min-w-0 items-center gap-3 rounded-lg border border-accent/10 bg-card/75 py-2 pl-1 pr-3">
          <span class="w-7 shrink-0 text-right font-bold tabular-nums text-muted">{{ i + 1 }}</span>
          <PlayLine :song-id="s.songId" :title="s.songTitle" :difficulty="s.difficulty as DifficultyCode" :rc="s.ratingClass" :score="s.score" :grade="s.grade" />
        </li>
      </ol>
      <button
        v-if="data.scores.length > 50"
        type="button"
        class="btn-soft mt-4"
        @click="showAll = !showAll"
      >
        {{ showAll ? 'Show best 50' : `Show all ${data.scores.length} scores` }}
      </button>
    </section>

    <Top50Modal :is-open="showImage" :player="data.player" :scores="data.scores" :level="data.account.level" :exp="data.account.exp" :art="art" @close="showImage = false" />
  </div>
  <div v-else-if="!error" role="status" aria-label="Loading your account" class="space-y-6">
    <div class="skeleton h-9 w-72 max-w-full" />
    <div class="panel grid overflow-hidden lg:grid-cols-[1.15fr_1fr]">
      <div class="flex h-[26rem] items-center justify-center sm:h-[32rem] lg:h-[38rem]"><span class="skeleton h-48 w-48 rotate-45 sm:h-72 sm:w-72" /></div>
      <div class="space-y-5 p-4 sm:p-6">
        <div class="flex items-center gap-6"><span class="skeleton m-4 h-20 w-20 rotate-45" /><span class="flex-1 space-y-3"><span class="skeleton block h-7 w-1/2" /><span class="skeleton block h-4 w-1/3" /><span class="skeleton block h-2 w-full" /></span></div>
        <span class="skeleton block h-9 w-2/3" /><span class="skeleton block h-16 w-full" /><span class="skeleton block h-4 w-4/5" />
      </div>
    </div>
    <div class="grid grid-cols-3 gap-2.5 sm:gap-4"><span v-for="i in 3" :key="i" class="skeleton h-20 !rounded-xl" /></div>
    <div class="grid gap-2 sm:grid-cols-2 xl:grid-cols-3"><span v-for="i in 9" :key="i" class="skeleton h-[58px] !rounded-lg" /></div>
  </div>
  <p v-else class="panel px-6 py-16 text-center text-sm text-muted">Your scores could not be loaded. Try again in a minute.</p>
</template>

<script setup lang="ts">
import { accountTabs } from '~/utils/nav';
import { computed, ref } from 'vue';
import type { Account, Partner } from '~/types/account';
import type { PlayerProfile, PlayerScoreItem, PotentialHistoryPoint } from '~/types/leaderboard';
import { formatCount } from '~/utils/count';
import type { DifficultyCode } from '~/utils/difficulty';

definePageMeta({ middleware: 'player' });
useHead({ title: 'Account — Celest' });

const { data, error } = await useFetch<{
  player: PlayerProfile;
  scores: PlayerScoreItem[];
  potentialHistory: PotentialHistoryPoint[];
  account: Account;
}>('/api/account', { deep: true, lazy: true });

const showAll = ref(false);
const showImage = ref(false);
// The API sends the scores sorted by rating.
const visible = computed(() => (showAll.value ? data.value!.scores : data.value!.scores.slice(0, 50)));
const friendCode = computed(() => data.value!.player.userCode.replace(/(\d{3})(?=\d)/g, '$1 '));
const stats = computed(() => {
  const p = data.value!.player;
  return [
    ['Best 10 average', (p.b10Average ?? 0).toFixed(3)],
    ['Best 50 average', (p.b50Average ?? 0).toFixed(3)],
    ['Charts played', String(p.totalScores)],
  ];
});

const art = computed(() => {
  const { partners, partnerId } = data.value!.account;
  const partner = partners.find((p) => p.id === partnerId);
  return partner && ((partner.isUncapped && partner.uncapped) || partner.normal).art;
});

async function onPartner(partner: Partner) {
  data.value!.account.partnerId = partner.id;
  await refreshPlayer().catch(() => null); // the icon in the header
}

async function signOut() {
  await $fetch('/api/account/logout', { method: 'POST' });
  await navigateTo('/login');
  usePlayer().value = null;
}
</script>
