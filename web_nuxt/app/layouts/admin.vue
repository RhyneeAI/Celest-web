<template>
  <div class="relative isolate flex min-h-screen font-sans text-text antialiased">
    <SkyBackdrop />
    <div v-if="sidebarOpen" class="fixed inset-0 z-40 bg-bg/70 backdrop-blur-sm lg:hidden" @click="sidebarOpen = false"></div>

    <aside
      class="fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-accent/10 bg-bg transition-transform duration-200 motion-reduce:transition-none lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:bg-bg/70 lg:backdrop-blur-xl"
      :class="sidebarOpen ? 'translate-x-0' : '-translate-x-full'"
    >
      <NuxtLink to="/admin" class="flex h-16 shrink-0 items-center gap-2 px-5 font-brand text-lg font-semibold">
        <CelestLogo class="h-7 w-7" /> Celest
        <span class="ml-auto rounded-md bg-lav/60 px-2 py-0.5 font-sans text-xs font-semibold text-accent">Admin</span>
      </NuxtLink>

      <nav aria-label="Admin" class="flex-1 space-y-5 overflow-y-auto px-3 py-3 [scrollbar-width:thin]">
        <div v-for="(group, idx) in navGroups" :key="idx">
          <p v-if="group.label" class="px-3 pb-1.5 text-xs font-semibold text-dim">{{ group.label }}</p>
          <NuxtLink
            v-for="item in group.items"
            :key="item.href"
            :to="item.href"
            :aria-current="isActive(item.href) ? 'page' : undefined"
            class="relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold"
            :class="isActive(item.href) ? 'bg-lav text-text' : 'text-muted hover:bg-lav/30 hover:text-text'"
            @click="sidebarOpen = false"
          >
            <component :is="item.icon" class="h-[18px] w-[18px] shrink-0" :class="isActive(item.href) ? 'text-accent' : ''" aria-hidden="true" />
            <span class="truncate">{{ item.label }}</span>
            <span v-if="isActive(item.href)" aria-hidden="true" class="ml-auto h-2 w-2 shrink-0 rotate-45 bg-gold" />
          </NuxtLink>
        </div>
      </nav>

      <div class="space-y-0.5 border-t border-accent/10 p-3 text-sm font-semibold">
        <ClientOnly>
          <button
            type="button"
            class="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-muted hover:bg-lav/30 hover:text-text"
            :disabled="vpsPending"
            title="Check the game server again"
            @click="() => refreshVpsStatus()"
          >
            <span class="mx-[5px] h-2 w-2 rounded-full" :class="vpsPending ? 'bg-pst' : isVpsLive ? 'bg-ok' : 'bg-warn'"></span>
            <span>{{ vpsPending ? 'Checking…' : isVpsLive ? 'Server online' : 'Server offline' }}</span>
            <span v-if="(vpsStatus?.latencyMs ?? 0) > 0 && !vpsPending" class="ml-auto text-xs font-normal tabular-nums text-dim">{{ vpsStatus?.latencyMs }} ms</span>
          </button>
        </ClientOnly>
        <NuxtLink to="/" class="flex items-center gap-3 rounded-lg px-3 py-2 text-muted hover:bg-lav/30 hover:text-text"><Globe class="h-[18px] w-[18px]" aria-hidden="true" />Public site</NuxtLink>
        <button type="button" class="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-byd hover:bg-byd/10" @click="logout"><LogOut class="h-[18px] w-[18px]" aria-hidden="true" />Sign out</button>
      </div>
    </aside>

    <div class="flex min-w-0 flex-1 flex-col">
      <header class="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-accent/10 bg-bg/80 px-4 backdrop-blur-xl lg:hidden">
        <button type="button" aria-label="Open menu" class="rounded-lg bg-lav/50 p-2 hover:bg-lav" @click="sidebarOpen = true"><Menu class="h-5 w-5" aria-hidden="true" /></button>
        <CelestLogo class="h-6 w-6" />
        <span class="min-w-0 truncate font-semibold">{{ current }}</span>
      </header>
      <main class="mx-auto w-full max-w-[100rem] flex-1 p-4 pb-16 sm:p-6 lg:p-8">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { BookOpen, Bot, Gift, Globe, Home, Layers, LogOut, Menu, Music, ScanText, Share2, ShoppingBag, Smartphone, Trophy, UserRound, Users, Wrench } from '@lucide/vue';

const route = useRoute();
const sidebarOpen = ref(false);

interface VpsStatusResponse {
  success: boolean;
  isLive: boolean;
  host: string;
  latencyMs?: number;
  hasApiToken: boolean;
}

const { data: vpsStatus, pending: vpsPending, refresh: refreshVpsStatus } = useFetch<VpsStatusResponse>(
  '/api/admin/server/vps-status',
  { lazy: true, server: false }
);

const isVpsLive = computed(() => Boolean(vpsStatus.value?.isLive));

let vpsPollTimer: ReturnType<typeof setInterval> | null = null;
onMounted(() => {
  vpsPollTimer = setInterval(() => {
    refreshVpsStatus();
  }, 45_000);
});

onUnmounted(() => {
  if (vpsPollTimer) clearInterval(vpsPollTimer);
});

async function logout() {
  try {
    await $fetch('/api/admin/auth/logout', { method: 'POST' });
  } catch {}
  await navigateTo('/admin/login', { external: true });
}

const navGroups = [
  { label: null, items: [{ href: '/admin', label: 'Home', icon: Home }] },
  {
    label: 'Arcaea catalog',
    items: [
      { href: '/admin/songs', label: 'Songs & charts', icon: Music },
    ],
  },
  {
    label: 'Celest server',
    items: [
      { href: '/admin/unofficial', label: 'Custom charts', icon: Layers },
      { href: '/admin/scores', label: 'World ranking', icon: Trophy },
      { href: '/admin/records', label: 'Player scores', icon: BookOpen },
      { href: '/admin/players', label: 'Players', icon: Users },
      { href: '/admin/rewards', label: 'Mail & rewards', icon: Gift },
      { href: '/admin/characters', label: 'Partners', icon: UserRound },
      { href: '/admin/store', label: 'Store', icon: ShoppingBag },
      { href: '/admin/client', label: 'Client download', icon: Smartphone },
    ],
  },
  {
    label: 'Operations',
    items: [
      { href: '/admin/linkplay', label: 'Link Play', icon: Share2 },
      { href: '/admin/bots', label: 'Bots', icon: Bot },
      { href: '/admin/maintenance', label: 'Maintenance', icon: Wrench },
      { href: '/admin/testing', label: 'Testing & OCR', icon: ScanText },
    ],
  },
];

const current = computed(() => navGroups.flatMap((g) => g.items).find((i) => isActive(i.href))?.label ?? 'Admin');

function isActive(href: string): boolean {
  return href === '/admin' ? route.path === '/admin' : route.path.startsWith(href);
}
</script>
