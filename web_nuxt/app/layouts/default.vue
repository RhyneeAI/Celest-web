<template>
  <div class="relative isolate flex min-h-screen flex-col font-sans text-text antialiased">
    <SkyBackdrop />

    <header class="sticky top-0 z-30 border-b border-accent/10 bg-bg/80 backdrop-blur-xl">
      <div class="relative mx-auto flex h-14 w-full max-w-7xl items-center gap-2.5 px-4 sm:h-16 sm:gap-5 sm:px-6">
        <NuxtLink to="/" class="flex shrink-0 items-center gap-2 font-brand text-lg font-semibold" aria-label="Celest, home">
          <CelestLogo class="h-7 w-7" />
          <span class="hidden sm:inline">Celest</span>
        </NuxtLink>

        <form role="search" class="relative min-w-0 flex-1 lg:max-w-sm" @submit.prevent="openResults">
          <Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dim" aria-hidden="true" />
          <input
            ref="searchField"
            v-model="search"
            type="search"
            enterkeyhint="search"
            aria-label="Search songs"
            placeholder="Search songs"
            class="h-10 w-full rounded-lg bg-card/90 pl-9 pr-3 text-sm placeholder:text-dim focus:outline-none focus:ring-2 focus:ring-accent/50 md:pr-9"
          />
          <kbd v-if="!search" class="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded bg-lav/60 px-1.5 font-sans text-xs text-muted md:block">/</kbd>
        </form>

        <nav aria-label="Main" class="ml-auto hidden h-full gap-6 text-sm font-semibold lg:flex">
          <NuxtLink v-for="item in nav" :key="item.to" :to="item.to" class="relative flex items-center" :class="isActive(item.to) ? 'text-text' : 'text-muted hover:text-text'">
            {{ item.label }}
            <span v-if="isActive(item.to)" aria-hidden="true" class="absolute -bottom-[5px] left-[calc(50%-4px)] h-2 w-2 rotate-45 bg-gold" />
          </NuxtLink>
        </nav>

        <MusicPlayer />

        <NuxtLink
          :to="player ? '/account' : '/login'"
          class="flex h-10 min-w-0 max-w-[40%] shrink-0 items-center gap-1.5 rounded-lg text-sm font-semibold"
          :class="[player ? 'pl-1.5 pr-3' : 'px-4', isActive('/account') ? 'bg-lav' : 'bg-lav/50 hover:bg-lav']"
          :aria-label="player ? `Your account, ${player.name}` : undefined"
        >
          <template v-if="player">
            <PartnerIcon :src="player.icon" :name="player.name" class="h-8 w-8 shrink-0" />
            <span class="truncate">{{ player.name }}</span>
          </template>
          <template v-else>Sign in</template>
        </NuxtLink>
      </div>
    </header>

    <main class="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-10">
      <slot />
    </main>

    <footer class="border-t border-accent/10 pb-20 pt-6 text-xs leading-relaxed text-dim lg:pb-6">
      <p class="mx-auto max-w-7xl px-4 sm:px-6">
        Celest is a non-commercial community server and is not affiliated with lowiro. Songs and jackets belong to their owners.
        Note textures and the placeholder jacket (recoloured) come from
        <a href="https://github.com/Arcaea-Infinity/OpenArcaeaArts" rel="noopener" target="_blank" class="underline">OpenArcaeaArts</a>
        (<a href="https://creativecommons.org/licenses/by-nc/4.0/" rel="noopener license" target="_blank" class="underline">CC BY-NC 4.0</a>).
      </p>
    </footer>

    <!-- On phones the pages are within reach of the thumb. -->
    <nav aria-label="Main" class="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-accent/10 bg-bg/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
      <NuxtLink v-for="item in nav" :key="item.to" :to="item.to" class="flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold" :class="isActive(item.to) ? 'text-accent' : 'text-muted'">
        <component :is="item.icon" class="h-5 w-5" aria-hidden="true" />
        {{ item.label }}
      </NuxtLink>
    </nav>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { Calculator, Download, Music, Search, Trophy } from '@lucide/vue';
import { songTabs } from '~/utils/nav';

const route = useRoute();
const player = usePlayer();
const search = useSongSearch();
const searchField = ref<HTMLInputElement>();

const nav = [
  { to: '/', label: 'Songs', icon: Music },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { to: '/calculator', label: 'Calculator', icon: Calculator },
  { to: '/download', label: 'Download', icon: Download },
];

function isActive(to: string): boolean {
  if (to === '/') return route.path.startsWith('/songs') || songTabs.some((t) => t.to === route.path);
  if (to === '/account') return route.path === '/login' || route.path.startsWith('/account');
  return route.path.startsWith(to);
}

/** The song list and the constant table filter while typing. From any other page, Enter opens the list. */
function openResults() {
  searchField.value?.blur();
  if (!songTabs.some((t) => t.to === route.path)) navigateTo('/');
}

function onKey(e: KeyboardEvent) {
  if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
  if ((e.target as HTMLElement).closest?.('input, textarea, select, [contenteditable]')) return;
  e.preventDefault();
  searchField.value?.select();
}
onMounted(() => window.addEventListener('keydown', onKey));
onBeforeUnmount(() => window.removeEventListener('keydown', onKey));
</script>
