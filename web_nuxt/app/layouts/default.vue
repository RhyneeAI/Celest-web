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
      <slot />
    </main>

    <footer class="border-t border-line py-5 text-xs text-dim">
      <p class="mx-auto max-w-5xl px-4 sm:px-6">
        Celestl is an unofficial fan tool. Arcaea and its assets belong to lowiro and their respective owners.
      </p>
    </footer>
  </div>
</template>

<script setup lang="ts">
const route = useRoute();

const nav = [
  { to: '/', label: 'Songs' },
  { to: '/packs', label: 'Packs' },
  { to: '/calculator', label: 'Calculator' },
  { to: '/celest', label: 'Celest' },
  { to: '/celest-constants', label: 'Constants' },
];

function isActive(to: string): boolean {
  if (to === '/') return route.path === '/' || route.path.startsWith('/songs');
  if (to === '/celest') return route.path === '/celest';
  return route.path.startsWith(to);
}
</script>
