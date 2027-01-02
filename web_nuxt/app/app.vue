<template>
  <NuxtLayout>
    <NuxtLoadingIndicator color="#86d4f5" :height="2" :throttle="120" />
    <NuxtPage :transition="PAGE" />
  </NuxtLayout>
</template>

<script setup lang="ts">
// With a fixed duration Vue ends the transition by timer, so a page can never stay invisible.
const PAGE = { name: 'page', mode: 'out-in', duration: { leave: 130, enter: 280 } } as const;
</script>
