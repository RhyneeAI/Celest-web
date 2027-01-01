<template>
  <div class="flex min-h-screen bg-bg font-sans text-text antialiased">
    <div v-if="sidebarOpen" class="fixed inset-0 z-40 bg-black/60 lg:hidden" @click="sidebarOpen = false"></div>

    <aside
      class="fixed inset-y-0 left-0 z-50 flex w-56 flex-col border-r border-line bg-bg lg:sticky lg:top-0 lg:h-screen lg:translate-x-0"
      :class="sidebarOpen ? 'translate-x-0' : '-translate-x-full'"
    >
      <NuxtLink to="/admin" class="flex h-14 shrink-0 items-center border-b border-line px-4 font-brand font-semibold">
        Celestl <span class="ml-2 font-sans text-xs font-normal text-muted">Admin</span>
      </NuxtLink>

      <nav class="flex-1 space-y-4 overflow-y-auto px-2 py-4">
        <div v-for="(group, idx) in navGroups" :key="idx">
          <p v-if="group.label" class="px-2 pb-1 text-xs text-dim">{{ group.label }}</p>
          <NuxtLink
            v-for="item in group.items"
            :key="item.href"
            :to="item.href"
            class="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[13px]"
            :class="isActive(item.href) ? 'bg-card-alt font-semibold text-text' : 'text-muted hover:bg-card hover:text-text'"
            @click="sidebarOpen = false"
          >
            <component :is="item.icon" class="h-4 w-4 shrink-0" />
            <span>{{ item.label }}</span>
          </NuxtLink>
        </div>
      </nav>

      <div class="space-y-1 border-t border-line p-2 text-[13px]">
        <ClientOnly>
          <button
            type="button"
            class="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-muted hover:bg-card hover:text-text"
            :disabled="vpsPending"
            title="Check the game server again"
            @click="() => refreshVpsStatus()"
          >
            <span class="h-2 w-2 rounded-full" :class="vpsPending ? 'bg-pst' : isVpsLive ? 'bg-ok' : 'bg-warn'"></span>
            <span>{{ vpsPending ? 'Checking…' : isVpsLive ? 'Server online' : 'Server offline' }}</span>
            <span v-if="(vpsStatus?.latencyMs ?? 0) > 0 && !vpsPending" class="ml-auto tabular-nums text-dim">{{ vpsStatus.latencyMs }} ms</span>
          </button>
        </ClientOnly>
        <NuxtLink to="/" class="block rounded-md px-2 py-1.5 text-muted hover:bg-card hover:text-text">Public site</NuxtLink>
        <button type="button" class="block w-full rounded-md px-2 py-1.5 text-left text-byd hover:bg-card" @click="logout">Sign out</button>
      </div>
    </aside>

    <div class="flex min-w-0 flex-1 flex-col">
      <header class="flex h-14 items-center gap-3 border-b border-line px-4 lg:hidden">
        <button type="button" aria-label="Open menu" class="rounded-md border border-line p-2" @click="sidebarOpen = true">
          <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <span class="font-brand text-sm font-semibold">Celestl Admin</span>
      </header>
      <main class="flex-1 p-4 pb-16 sm:p-6">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { h, ref, computed, onMounted, onUnmounted } from 'vue';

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

const createSvgIcon = (d: string) => ({
  render: () => h('svg', {
    width: 16,
    height: 16,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': 2,
    innerHTML: d
  })
});

const HomeIcon = createSvgIcon('<path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />');
const SongsIcon = createSvgIcon('<path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />');
const UnofficialIcon = createSvgIcon('<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>');
const ScoresIcon = createSvgIcon('<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.45 1-1 1H8c-.55 0-1 .45-1 1v1h10v-1c0-.55-.45-1-1-1h-1c-.55 0-1-.45-1-1v-2.34M18 4H6v7a6 6 0 0 0 12 0V4z" />');
const RecordsIcon = createSvgIcon('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><line x1="9" y1="7" x2="15" y2="7"/><line x1="9" y1="11" x2="15" y2="11"/>');
const PlayersIcon = createSvgIcon('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>');
const RewardsIcon = createSvgIcon('<polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>');
const CharactersIcon = createSvgIcon('<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>');
const MaintenanceIcon = createSvgIcon('<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>');
const BotsIcon = createSvgIcon('<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4"/><circle cx="9" cy="14" r="1.5"/><circle cx="15" cy="14" r="1.5"/><path d="M2 14h2M20 14h2"/>');
const LinkPlayIcon = createSvgIcon('<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><line x1="8.2" y1="10.9" x2="15.8" y2="7.1"/><line x1="8.2" y1="13.1" x2="15.8" y2="16.9"/>');
const StoreIcon = createSvgIcon('<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>');
const TestingIcon = createSvgIcon('<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>');

const navGroups = [
  { label: null, items: [{ href: '/admin', label: 'Home', icon: HomeIcon }] },
  {
    label: 'Official Content',
    items: [
      { href: '/admin/songs', label: 'Songs & Charts', icon: SongsIcon },
    ],
  },
  {
    label: 'Server Client (Unofficial)',
    items: [
      { href: '/admin/unofficial', label: 'Custom Charts (.aff)', icon: UnofficialIcon },
      { href: '/admin/scores', label: 'Leaderboard (World)', icon: ScoresIcon },
      { href: '/admin/records', label: 'Score Data (Player)', icon: RecordsIcon },
      { href: '/admin/players', label: 'Players Management', icon: PlayersIcon },
      { href: '/admin/rewards', label: 'Mail & Rewards', icon: RewardsIcon },
      { href: '/admin/characters', label: 'Partners & Characters', icon: CharactersIcon },
      { href: '/admin/store', label: 'Constants & Store', icon: StoreIcon },
    ],
  },
  {
    label: 'Operations & Testing',
    items: [
      { href: '/admin/linkplay', label: 'Link Play Monitor', icon: LinkPlayIcon },
      { href: '/admin/bots', label: 'Bots & Config', icon: BotsIcon },
      { href: '/admin/maintenance', label: 'Server Maintenance', icon: MaintenanceIcon },
      { href: '/admin/testing', label: 'Testing Tools / OCR', icon: TestingIcon },
    ],
  },
];

function isActive(href: string): boolean {
  return href === '/admin' ? route.path === '/admin' : route.path.startsWith(href);
}
</script>
