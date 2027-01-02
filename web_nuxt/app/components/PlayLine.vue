<template>
  <!-- One play: jacket, title, difficulty, score and grade. -->
  <NuxtLink :to="`/songs/${songId}`" class="group flex min-w-0 items-center gap-3">
    <JacketImage :src="`/api/jacket/${songId}?diff=${rc}&size=sm`" class="h-10 w-10 shrink-0 rounded-md" />
    <span class="min-w-0">
      <span class="block truncate font-semibold group-hover:text-accent">{{ title }}</span>
      <span class="block truncate text-xs tabular-nums text-muted">
        <span class="font-semibold" :class="DIFFICULTY_COLOR[difficulty][0]">{{ difficulty }}</span>
        {{ formatScore(score) }} <span class="font-semibold text-text">{{ grade }}</span>
      </span>
    </span>
  </NuxtLink>
</template>

<script setup lang="ts">
import { formatScore } from '~/utils/arcaea-rating';
import { DIFFICULTY_COLOR, type DifficultyCode } from '~/utils/difficulty';

defineProps<{ songId: string; title: string; difficulty: DifficultyCode; rc: number; score: number; grade: string }>();
</script>
