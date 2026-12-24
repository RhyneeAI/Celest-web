<template>
  <div class="space-y-8">
    <h1 class="text-xl font-semibold">Packs</h1>

    <section v-for="(packs, name) in data?.sections ?? {}" :key="name" class="grid gap-2 sm:grid-cols-[11rem_1fr] sm:gap-6">
      <h2 class="text-sm font-semibold text-muted">{{ name }}</h2>
      <ul class="divide-y divide-line border-y border-line">
        <li v-for="pack in packs" :key="pack.slug" class="py-2">
          <NuxtLink :to="`/?pack=${pack.slug}`" class="flex items-baseline gap-3 text-sm font-semibold hover:underline">
            <span class="min-w-0 flex-1">{{ pack.name }}</span>
            <span class="shrink-0 font-normal tabular-nums text-muted">{{ pack.songCount }}</span>
          </NuxtLink>
          <NuxtLink
            v-for="ch in pack.children"
            :key="ch.slug"
            :to="`/?pack=${ch.slug}`"
            class="mt-1 flex items-baseline gap-3 pl-4 text-xs text-muted hover:text-text"
          >
            <span class="min-w-0 flex-1">{{ ch.name }}</span>
            <span class="shrink-0 tabular-nums">{{ ch.songCount }}</span>
          </NuxtLink>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
const { data } = await useFetch<{ sections: Record<string, any[]> }>('/api/packs');
</script>
