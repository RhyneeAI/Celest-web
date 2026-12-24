<template>
  <div class="space-y-3">
    <div class="flex items-baseline justify-between gap-3">
      <h1 class="text-xl font-semibold">Celest songs</h1>
      <NuxtLink to="/celest-constants" class="text-sm text-muted underline underline-offset-4 hover:text-text">Constant table</NuxtLink>
    </div>
    <SongTable :songs="songs" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

useHead({ title: 'Celest songs — Celestl' });

const { data } = await useFetch<{ total: number; songs: any[] }>('/api/celest/songs');
const songs = computed(() =>
  (data.value?.songs || []).map((s: any) => ({
    ...s,
    slug: s.id,
    packName: s.pack,
    releasedAt: String(s.date || 0).padStart(12, '0'),
    charts: s.diffs,
  })),
);
</script>
