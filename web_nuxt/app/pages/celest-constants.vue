<template>
  <div class="space-y-4">
    <div class="space-y-2">
      <div class="flex items-baseline justify-between gap-3">
        <h1 class="font-brand text-xl font-semibold">Celest constant table</h1>
        <NuxtLink to="/celest" class="text-sm text-muted underline underline-offset-4 hover:text-text">Celest songs</NuxtLink>
      </div>
      <input
        v-model="search"
        type="search"
        placeholder="Highlight a title or artist"
        class="w-full rounded-lg bg-card px-4 py-2.5 text-sm placeholder-dim focus:outline-none focus:ring-2 focus:ring-ftr/60"
      />
      <div class="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
        <button
          v-for="d in DIFFICULTY_ORDER"
          :key="d"
          type="button"
          :aria-pressed="active.includes(d)"
          class="rounded border px-2.5 py-1"
          :class="active.includes(d) ? [BORDER[d], DIFFICULTY_COLOR[d][0]] : 'border-line text-muted'"
          @click="toggle(d)"
        >
          {{ d }}
        </button>
        <label class="ml-auto flex items-center gap-2 text-muted">
          From
          <select v-model.number="minimum" class="rounded-lg bg-card px-2 py-1 text-text">
            <option v-for="n in [1, 7, 8, 9, 10, 11, 12]" :key="n" :value="n">{{ n }}.0</option>
          </select>
        </label>
      </div>
    </div>

    <section v-for="row in rows" :key="row.constant" class="flex gap-3 border-t border-violet pt-3">
      <h2 class="w-12 shrink-0 text-lg font-bold tabular-nums">{{ row.constant }}</h2>
      <div class="grid flex-1 grid-cols-[repeat(auto-fill,minmax(56px,1fr))] gap-1.5 sm:grid-cols-[repeat(auto-fill,minmax(72px,1fr))]">
        <NuxtLink
          v-for="t in row.tiles"
          :key="t.key"
          :to="`/songs/${t.slug}`"
          :title="`${t.title} (${t.difficulty})`"
          :aria-label="`${t.title}, ${t.difficulty} ${row.constant}`"
          class="relative block aspect-square overflow-hidden rounded border-2"
          :class="[BORDER[t.difficulty], matches(t) ? '' : 'opacity-20']"
          :style="{ background: jacketGradient(t.slug) }"
        >
          <img :src="t.jacket" alt="" loading="lazy" class="h-full w-full object-cover" />
        </NuxtLink>
      </div>
    </section>

    <p v-if="!rows.length" class="py-16 text-center text-sm text-muted">No charts to show for this selection.</p>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { jacketGradient } from '~/utils/jacket';
import { DIFFICULTY_COLOR, DIFFICULTY_ORDER, type DifficultyCode } from '~/utils/difficulty';

useHead({ title: 'Celest constant table — Celestl' });

// Spelled out so Tailwind can see the class names.
const BORDER: Record<DifficultyCode, string> = {
  PST: 'border-pst',
  PRS: 'border-prs',
  FTR: 'border-ftr',
  BYD: 'border-byd',
  ETR: 'border-etr',
  INS: 'border-ins',
};

interface Tile {
  key: string;
  slug: string;
  title: string;
  artist: string;
  difficulty: DifficultyCode;
  constant: number;
  jacket: string;
}

const { data } = await useFetch<{ songs: any[] }>('/api/celest/songs');

const tiles = computed<Tile[]>(() =>
  (data.value?.songs || []).flatMap((s: any) =>
    s.diffs.map((d: any) => ({
      key: `${s.id}-${d.difficulty}`,
      slug: s.id,
      title: s.title,
      artist: s.artist,
      difficulty: d.difficulty,
      constant: Number(d.constant),
      jacket: d.jacketOverride ? d.jacket : s.jacket,
    })),
  ),
);

const search = ref('');
const active = ref<DifficultyCode[]>(['FTR', 'BYD', 'ETR', 'INS']);
const minimum = ref(9);

const rows = computed(() => {
  const groups = new Map<number, Tile[]>();
  for (const t of tiles.value) {
    // Unranked placeholders carry 0 or a negative constant and never reach the minimum.
    // Negated on purpose: a missing constant becomes NaN, which also has to be skipped.
    if (!(t.constant >= minimum.value) || !active.value.includes(t.difficulty)) continue;
    if (!groups.has(t.constant)) groups.set(t.constant, []);
    groups.get(t.constant)!.push(t);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => b - a)
    .map(([constant, list]) => ({
      constant: constant.toFixed(1),
      tiles: list.sort((a, b) => a.title.localeCompare(b.title)),
    }));
});

function toggle(d: DifficultyCode) {
  active.value = active.value.includes(d) ? active.value.filter((x) => x !== d) : [...active.value, d];
}

function matches(t: Tile): boolean {
  const q = search.value.trim().toLowerCase();
  return !q || t.title.toLowerCase().includes(q) || t.artist.toLowerCase().includes(q);
}
</script>
