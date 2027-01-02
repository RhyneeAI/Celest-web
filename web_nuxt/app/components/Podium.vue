<template>
  <!-- Second, first, third from left to right. The list order stays 1, 2, 3 for screen readers. -->
  <ol class="grid grid-cols-3 items-end gap-2 sm:gap-4">
    <li v-for="(entry, i) in entries.slice(0, 3)" :key="i" class="min-w-0 text-center" :class="STEPS[i]!.column">
      <slot name="top" :entry="entry" :size="i === 0 ? 'h-24 w-24 sm:h-32 sm:w-32' : 'h-20 w-20 sm:h-24 sm:w-24'" />
      <div class="mt-2 flex flex-col items-center justify-center gap-1 rounded-t-xl border-x border-t-[3px] border-x-accent/10 bg-gradient-to-b from-lav/60 to-card/70 px-2" :class="[STEPS[i]!.border, STEPS[i]!.height, $slots.details ? '' : 'rounded-b-xl border-b border-b-accent/10']">
        <span class="text-3xl font-bold leading-none sm:text-5xl" :class="STEPS[i]!.text">{{ entry.rank }}</span>
        <span class="text-base font-semibold tabular-nums sm:text-2xl"><slot name="value" :entry="entry" /></span>
      </div>
      <div v-if="$slots.details" class="space-y-2 rounded-b-xl border border-accent/10 bg-card/75 px-2 py-2.5 text-xs"><slot name="details" :entry="entry" /></div>
    </li>
  </ol>
</template>

<script setup lang="ts" generic="T extends { rank: number }">
defineProps<{ entries: T[] }>();

const STEPS = [
  { column: 'order-2', height: 'h-32 sm:h-40', text: 'text-[#ffd76a]', border: 'border-t-[#ffd76a]' },
  { column: 'order-1', height: 'h-24 sm:h-28', text: 'text-[#cfd3e6]', border: 'border-t-[#cfd3e6]' },
  { column: 'order-3', height: 'h-20 sm:h-24', text: 'text-[#e0a070]', border: 'border-t-[#e0a070]' },
];
</script>
