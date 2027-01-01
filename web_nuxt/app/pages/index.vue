<template>
  <SongTable :songs="songs" />
</template>

<script setup lang="ts">
import { computed } from 'vue';

useHead({ title: 'Songs — Celest' });

const { data } = await useFetch<{ songs: any[] }>('/api/celest/charts');
const songs = computed(() =>
  (data.value?.songs || []).map((s: any) => ({
    ...s,
    slug: s.id,
    releasedAt: String(s.date).padStart(12, '0'),
  })),
);
</script>
