<template>
  <SongTable :songs="songs" />
</template>

<script setup lang="ts">
import { computed } from 'vue';

useHead({ title: 'Celest songs — Celestl' });

const { data } = await useFetch<{ songs: any[] }>('/api/celest/charts');
const songs = computed(() =>
  (data.value?.songs || []).map((s: any) => ({
    ...s,
    slug: s.id,
    pack: s.set,
    packName: s.set,
    releasedAt: String(s.date).padStart(12, '0'),
  })),
);
</script>
