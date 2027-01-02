<template>
  <span aria-hidden="true" class="relative block select-none">
    <!-- The icon files are already cut to a diamond. -->
    <img v-if="src" :src="src" alt="" loading="lazy" class="absolute inset-0 h-full w-full object-contain" />
    <PlayerAvatar v-else :name="name" class="absolute inset-[14%] rotate-45 rounded-sm" />
  </span>
</template>

<script setup lang="ts">
defineProps<{ src: string | null; name: string }>();
</script>
