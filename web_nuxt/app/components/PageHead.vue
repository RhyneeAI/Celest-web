<template>
  <!-- On phones the tabs come right under the title, and the extras after them. -->
  <header class="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
    <div class="w-full min-w-0 sm:w-auto sm:max-w-[38rem]">
      <h1 class="text-3xl font-bold leading-tight sm:text-4xl">{{ title }}</h1>
      <p v-if="text" class="mt-1.5 text-[15px] text-muted">{{ text }}</p>
    </div>
    <nav v-if="tabs" :aria-label="title" class="flex w-full gap-1 sm:order-last">
      <NuxtLink v-for="t in tabs" :key="t.to" :to="t.to" class="pill" :class="route.path === t.to ? 'pill-on' : ''">{{ t.label }}</NuxtLink>
    </nav>
    <slot />
  </header>
</template>

<script setup lang="ts">
import type { Tab } from '~/utils/nav';

defineProps<{ title: string; text?: string; tabs?: Tab[] }>();
const route = useRoute();
</script>
