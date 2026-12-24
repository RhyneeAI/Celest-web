<template>
  <SongTable :songs="data?.songs ?? []" />
</template>

<script setup lang="ts">
const { data } = await useFetch<{ songs: any[] }>('/api/songs');
</script>
