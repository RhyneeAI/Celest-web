<template>
  <div class="panel space-y-4 px-6 py-16 text-center">
    <p class="text-sm text-muted">Sign in to compare yourself with your friends in the game.</p>
    <NuxtLink :to="{ path: '/login', query: { from: route.fullPath } }" class="btn-main">Sign in</NuxtLink>
  </div>
</template>

<script setup lang="ts">
const route = useRoute();
</script>
