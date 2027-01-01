<template>
  <div class="flex min-h-screen flex-col bg-bg font-sans text-text antialiased">
    <header class="sticky top-0 z-30 h-14 border-b border-line bg-bg">
      <div class="mx-auto flex h-full w-full max-w-5xl items-center gap-4 px-4 sm:px-6">
        <NuxtLink to="/" class="font-brand text-base font-semibold tracking-wide">Celestl</NuxtLink>
        <nav class="ml-auto flex h-full gap-3 overflow-x-auto text-[13px] font-semibold sm:gap-5">
          <NuxtLink
            v-for="item in nav"
            :key="item.to"
            :to="item.to"
            class="flex items-center whitespace-nowrap border-b-2"
            :class="isActive(item.to) ? 'border-text text-text' : 'border-transparent text-muted hover:text-text'"
          >
            {{ item.label }}
          </NuxtLink>
        </nav>
      </div>
    </header>

    <main class="mx-auto w-full max-w-5xl flex-1 px-4 py-4 sm:px-6">
      <nav v-if="songTabs.some((t) => t.to === route.path)" aria-label="Song lists" class="-mx-4 mb-3 flex gap-1.5 overflow-x-auto px-4 text-[13px] sm:mx-0 sm:px-0">
        <NuxtLink
          v-for="t in songTabs"
          :key="t.to"
          :to="t.to"
          class="whitespace-nowrap rounded-lg px-3 py-1.5"
          :class="route.path === t.to ? 'bg-card-alt font-semibold text-text' : 'text-muted hover:bg-card hover:text-text'"
        >
          {{ t.label }}
        </NuxtLink>
      </nav>
      <slot />
    </main>

    <footer class="border-t border-line py-5 text-xs text-dim">
      <p class="mx-auto max-w-5xl px-4 sm:px-6">
        Celestl is an unofficial, non-commercial fan tool and is not affiliated with lowiro. Song titles belong to their owners.
        The placeholder jacket is recoloured from
        <a href="https://github.com/Arcaea-Infinity/OpenArcaeaArts" rel="noopener" target="_blank" class="underline">OpenArcaeaArts</a>
        (<a href="https://creativecommons.org/licenses/by-nc/4.0/" rel="noopener license" target="_blank" class="underline">CC BY-NC 4.0</a>).
      </p>
    </footer>
  </div>
</template>

<script setup lang="ts">
const route = useRoute();

const nav = [
  { to: '/calculator', label: 'Calculator' },
  { to: '/', label: 'Songs' },
  { to: '/leaderboard', label: 'Leaderboard' },
  { to: '/account', label: 'Account' },
];

const songTabs = [
  { to: '/', label: 'Arcaea' },
  { to: '/packs', label: 'Packs' },
  { to: '/celest', label: 'Celest' },
  { to: '/celest-constants', label: 'Celest constants' },
];

function isActive(to: string): boolean {
  if (to === '/') return route.path.startsWith('/songs') || songTabs.some((t) => t.to === route.path);
  if (to === '/account') return ['/account', '/login'].includes(route.path);
  return route.path.startsWith(to);
}
</script>
