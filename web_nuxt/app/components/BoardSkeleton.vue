<template>
  <!-- The podium and the first rows of a leaderboard. -->
  <div class="space-y-8" role="status" aria-label="Loading">
    <div class="grid grid-cols-3 items-end gap-2 sm:gap-4">
      <div v-for="height in ['h-36 sm:h-52', 'h-44 sm:h-64', 'h-32 sm:h-48']" :key="height">
        <div class="skeleton mx-auto h-20 w-20 rotate-45 scale-75 sm:h-24 sm:w-24" />
        <div class="skeleton mx-auto mt-4 h-4 w-2/3" />
        <div class="skeleton mt-3 !rounded-xl" :class="height" />
      </div>
    </div>
    <div class="panel divide-y divide-accent/10">
      <div v-for="i in 6" :key="i" class="flex items-center gap-4 px-4 py-3">
        <span class="skeleton h-5 w-5" /><span class="skeleton h-11 w-11" />
        <span class="flex-1 space-y-2"><span class="skeleton block h-4 w-40 max-w-full" /><span class="skeleton block h-3 w-24" /></span>
        <span class="skeleton h-5 w-14" />
      </div>
    </div>
  </div>
</template>
