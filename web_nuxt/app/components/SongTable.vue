<template>
  <div class="panel overflow-hidden">
    <div class="grid items-end border-b border-accent/10 px-3 py-2 text-[11px] font-semibold" :class="COLUMNS">
      <span></span>
      <span class="text-muted">Song</span>
      <span class="text-center text-pst">PST</span>
      <span class="text-center text-prs">PRS</span>
      <span class="text-center text-ftr">FTR</span>
      <span class="text-center text-muted">EX</span>
    </div>

    <ul class="divide-y divide-accent/10">
      <li v-for="song in songs" :key="song.slug">
        <NuxtLink
          :to="`/songs/${song.slug}`"
          class="grid items-center px-3 py-2 hover:bg-white/[0.04] focus-visible:bg-white/[0.04]"
          :class="COLUMNS"
        >
          <JacketImage :src="`/api/jacket/${song.slug}?size=sm`" class="aspect-square rounded-md" />
          <span class="min-w-0">
            <span class="flex items-center gap-2 text-sm font-semibold">
              <span class="truncate">{{ song.title }}</span>
              <span v-if="starsOf(song.slug)" class="flex shrink-0 items-center gap-0.5 text-xs tabular-nums text-muted">
                <Star class="h-3 w-3 text-gold" :class="isStarred(song.slug) ? 'fill-gold' : ''" aria-label="Stars" />{{ formatCount(starsOf(song.slug)) }}
              </span>
            </span>
            <span class="block truncate text-xs text-muted">
              {{ song.artist }}<span class="hidden text-dim sm:inline"> · {{ song.packName }}</span>
            </span>
          </span>
          <span
            v-for="(c, rc) in base(song)"
            :key="rc"
            class="text-center text-[15px] font-semibold tabular-nums"
            :class="c ? DIFFICULTY_COLOR[c.difficulty as DifficultyCode]?.[0] : 'text-dim'"
            :title="c?.difficulty"
          >
            {{ c?.level ?? '–' }}
          </span>
          <span class="flex flex-col items-center text-[15px] font-semibold leading-tight tabular-nums">
            <span v-for="c in extras(song)" :key="c.difficulty" :class="DIFFICULTY_COLOR[c.difficulty as DifficultyCode]?.[0]" :title="c.difficulty">
              {{ c.level }}
            </span>
          </span>
        </NuxtLink>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { Star } from '@lucide/vue';
import { formatCount } from '~/utils/count';
import { isPlayable } from '~/utils/level';
import { DIFFICULTY_COLOR, type DifficultyCode } from '~/utils/difficulty';

const COLUMNS = 'grid-cols-[44px_minmax(0,1fr)_repeat(4,2.25rem)] gap-x-2 sm:grid-cols-[52px_minmax(0,1fr)_repeat(4,3.5rem)] sm:gap-x-3';

defineProps<{ songs: any[] }>();
const { starsOf, isStarred } = useStars();

/** Past, Present, and Future, with nothing where the song has no such chart. Dream and Stella sit in the Future slot. */
function base(song: any): any[] {
  return [0, 1, 2].map((rc) => song.charts.find((c: any) => c.rc === rc && isPlayable(c.level)));
}

function extras(song: any): any[] {
  return song.charts.filter((c: any) => c.rc > 2);
}
</script>
