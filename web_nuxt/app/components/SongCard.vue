<template>
  <NuxtLink :to="`/songs/${song.slug}`" class="group block overflow-hidden rounded-xl bg-card ring-1 ring-accent/10 transition-shadow duration-200 hover:shadow-[0_0_28px_-4px_rgb(134_212_245/0.45)] hover:ring-accent/60">
    <span class="relative block aspect-square overflow-hidden">
      <JacketImage :src="`/api/jacket/${song.slug}?size=md`" class="h-full w-full transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none" />
      <span v-if="stars" class="absolute right-2 top-2 flex items-center gap-1 rounded-md bg-bg/80 px-1.5 py-0.5 text-xs font-bold tabular-nums" :aria-label="`${stars} ${stars === 1 ? 'star' : 'stars'}`">
        <Star class="h-3 w-3 text-gold" :class="starred ? 'fill-gold' : ''" aria-hidden="true" />{{ formatCount(stars) }}
      </span>
      <span class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-bg via-bg/80 to-transparent px-3 pb-2.5 pt-14">
        <span class="block truncate text-[15px] font-bold leading-snug" :title="song.title">{{ song.title }}</span>
        <span class="block truncate text-xs text-muted">{{ song.artist }}</span>
      </span>
    </span>
    <!-- One cell per chart, like the difficulty tabs in the game. -->
    <span class="flex gap-px">
      <span v-for="c in charts" :key="c.rc" class="min-w-0 flex-1 pb-1.5 text-center">
        <span class="block h-[3px]" :class="DIFFICULTY_COLOR[c.difficulty as DifficultyCode][1]" />
        <span class="mt-1 block text-[10px] font-semibold leading-3 text-muted">{{ c.difficulty }}</span>
        <span class="block text-sm font-bold leading-4 tabular-nums" :class="DIFFICULTY_COLOR[c.difficulty as DifficultyCode][0]">{{ c.level }}</span>
      </span>
    </span>
  </NuxtLink>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Star } from '@lucide/vue';
import { formatCount } from '~/utils/count';
import { DIFFICULTY_COLOR, type DifficultyCode } from '~/utils/difficulty';
import { isPlayable } from '~/utils/level';

const props = defineProps<{ song: any; stars?: number; starred?: boolean }>();
const charts = computed(() => props.song.charts.filter((c: any) => isPlayable(c.level)));
</script>
