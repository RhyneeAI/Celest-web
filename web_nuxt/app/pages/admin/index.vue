<template>
  <div class="max-w-5xl space-y-8">
    <AdminLoadError :errors="[serverError]" />
    <h1 class="text-xl font-semibold">Dashboard</h1>

    <dl class="grid grid-cols-3 divide-x divide-line border-y border-line">
      <div v-for="item in totals" :key="item.label" class="px-4 py-3 first:pl-0">
        <dt class="text-xs text-muted">{{ item.label }}</dt>
        <dd class="text-2xl font-semibold tabular-nums">{{ item.value }}</dd>
      </div>
    </dl>

    <section class="space-y-2">
      <h2 class="text-sm font-semibold">Official charts by difficulty</h2>
      <dl class="flex flex-wrap gap-x-8 gap-y-2">
        <div v-for="(count, diff) in stats?.difficultyBreakdown" :key="diff" :title="getDiffName(String(diff))">
          <dt class="text-xs font-semibold" :class="getDiffColor(String(diff))[0]">{{ diff }}</dt>
          <dd class="text-lg font-semibold tabular-nums">{{ count }}</dd>
        </div>
      </dl>
    </section>

    <section class="space-y-2">
      <h2 class="text-sm font-semibold">Recently released</h2>
      <ul class="divide-y divide-line border-y border-line">
        <li v-for="s in stats?.recentSongs" :key="s.id" class="flex items-baseline gap-3 py-2 text-sm">
          <span class="min-w-0 flex-1 truncate">{{ s.title }} <span class="text-muted">{{ s.artist }}</span></span>
          <span class="shrink-0 text-xs tabular-nums text-dim">{{ s.releasedAt }}</span>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { DIFFICULTY_COLOR, type DifficultyCode } from '~/utils/difficulty';

definePageMeta({
  layout: 'admin',
  middleware: 'admin'
});

const { data: stats } = await useFetch('/api/admin/stats');
const { data: server, error: serverError } = await useFetch<{ total: number }>('/api/admin/server/songs');

const totals = computed(() => [
  { label: 'Official songs', value: stats.value?.totalSongs ?? 0 },
  { label: 'Official charts', value: stats.value?.totalCharts ?? 0 },
  { label: 'Server songs', value: server.value?.total ?? 0 },
]);

function getDiffColor(diff: string) {
  return DIFFICULTY_COLOR[diff as DifficultyCode] || ['text-gray-400', 'bg-gray-400'];
}

function getDiffName(diff: string) {
  switch (diff) {
    case 'PST': return 'Past';
    case 'PRS': return 'Present';
    case 'FTR': return 'Future';
    case 'BYD': return 'Beyond';
    case 'ETR': return 'Eternal';
    case 'INS': return 'Inscribed';
    default: return '';
  }
}
</script>
