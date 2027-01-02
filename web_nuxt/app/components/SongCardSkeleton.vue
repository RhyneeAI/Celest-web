<template>
  <div class="overflow-hidden rounded-xl bg-card ring-1 ring-accent/10" aria-hidden="true">
    <div class="skeleton aspect-square !rounded-none" />
    <div class="flex justify-around gap-3 px-3 py-3"><span v-for="i in 3" :key="i" class="skeleton h-5 flex-1" /></div>
  </div>
</template>
