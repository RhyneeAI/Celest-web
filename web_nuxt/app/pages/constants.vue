<template>
  <div class="space-y-5">
    <PageHead title="Constant table" text="Every chart by its constant, highest first. The search field at the top highlights matches." :tabs="songTabs" />
    <div class="panel p-3">
      <div class="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
        <button
          v-for="d in DIFFICULTY_ORDER"
          :key="d"
          type="button"
          :aria-pressed="active.includes(d)"
          class="rounded-md border px-2.5 py-1.5"
          :class="active.includes(d) ? DIFFICULTY_CHIP[d] : 'border-accent/10 text-dim'"
          @click="toggle(d)"
        >
          {{ d }}
        </button>
        <label class="ml-auto flex items-center gap-2 text-muted">
          From
          <select v-model.number="minimum" class="field !px-2.5 !py-1.5">
            <option :value="0">All</option>
            <option v-for="n in [7, 8, 9, 10, 11, 12]" :key="n" :value="n">{{ n }}.0</option>
          </select>
        </label>
      </div>
    </div>

    <!-- content-visibility lets the browser skip layout and painting of rows that are off screen. -->
    <section
      v-for="row in rows"
      :key="row.label"
      class="flex gap-3 border-t border-accent/10 pt-4 [contain-intrinsic-size:auto_90px] [content-visibility:auto]"
    >
      <h2 class="w-12 shrink-0 text-lg font-bold tabular-nums">
        {{ row.label }}
        <span class="block text-xs font-normal text-dim">{{ row.tiles.length }}</span>
      </h2>
      <div class="grid flex-1 grid-cols-[repeat(auto-fill,minmax(56px,1fr))] content-start gap-1.5 sm:grid-cols-[repeat(auto-fill,minmax(72px,1fr))]">
        <NuxtLink
          v-for="t in row.tiles"
          :key="t.key"
          :to="`/songs/${t.id}`"
          :title="`${t.title} (${t.difficulty} ${t.level})`"
          :aria-label="`${t.title}, ${t.difficulty}, constant ${row.label}`"
          class="relative block aspect-square overflow-hidden rounded-md border-2 bg-card-alt"
          :class="[BORDER[t.difficulty], matches(t) ? '' : 'opacity-20']"
        >
          <img :src="t.jacket" alt="" loading="lazy" decoding="async" class="h-full w-full object-cover" />
        </NuxtLink>
      </div>
    </section>

    <div v-if="!data && !error" role="status" aria-label="Loading charts" class="space-y-5">
      <div v-for="n in [1, 2, 4, 6, 9]" :key="n" class="flex gap-3 border-t border-accent/10 pt-4">
        <span class="skeleton h-6 w-10 shrink-0" />
        <span class="flex flex-1 flex-wrap gap-1.5"><span v-for="i in n" :key="i" class="skeleton h-14 w-14 sm:h-[72px] sm:w-[72px]" /></span>
      </div>
    </div>
    <p v-else-if="!rows.length" class="py-16 text-center text-sm text-muted">No charts to show for this selection.</p>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { DIFFICULTY_CHIP, DIFFICULTY_ORDER, type DifficultyCode } from '~/utils/difficulty';
import { searchTest } from '~/utils/search';
import { isPlayable } from '~/utils/level';
import { songTabs } from '~/utils/nav';

useHead({ title: 'Constant table — Celest' });

// Spelled out so Tailwind can see the class names.
const BORDER: Record<DifficultyCode, string> = {
  PST: 'border-pst',
  PRS: 'border-prs',
  FTR: 'border-ftr',
  DRM: 'border-drm',
  STL: 'border-stl',
  BYD: 'border-byd',
  GLX: 'border-glx',
  ETR: 'border-etr',
  INS: 'border-ins',
};

interface Tile {
  key: string;
  id: string;
  title: string;
  search: string;
  difficulty: DifficultyCode;
  level: string;
  constant: number | null;
  jacket: string;
}

const { data, error } = await useFetch<{ songs: any[] }>('/api/celest/charts', { lazy: true });

const tiles = computed<Tile[]>(() =>
  (data.value?.songs || []).flatMap((s: any) =>
    s.charts
      // Songs carry placeholder charts (level 0) for difficulties that do not exist.
      .filter((c: any) => c.constant !== null || isPlayable(c.level))
      .map((c: any) => ({
        key: `${s.id}-${c.difficulty}`,
        id: s.id,
        title: s.title,
        search: s.search,
        difficulty: c.difficulty,
        level: c.level,
        constant: c.constant,
        jacket: `/api/jacket/${s.id}?size=sm${c.override ? `&diff=${c.rc}` : ''}`,
      })),
  ),
);

const search = useSongSearch();
const active = ref<DifficultyCode[]>([...DIFFICULTY_ORDER]);
const minimum = ref(0);

const rows = computed(() => {
  const groups = new Map<number | null, Tile[]>();
  for (const t of tiles.value) {
    if (!active.value.includes(t.difficulty)) continue;
    if (minimum.value > 0 && !(t.constant !== null && t.constant >= minimum.value)) continue;
    if (!groups.has(t.constant)) groups.set(t.constant, []);
    groups.get(t.constant)!.push(t);
  }
  // Highest first; charts whose constant is not mapped yet sit at the bottom under "?".
  return [...groups.entries()]
    .sort(([a], [b]) => (b ?? -1) - (a ?? -1))
    .map(([constant, list]) => ({
      label: constant === null ? '?' : constant.toFixed(1),
      tiles: list.sort((a, b) => a.title.localeCompare(b.title)),
    }));
});

function toggle(d: DifficultyCode) {
  active.value = active.value.includes(d) ? active.value.filter((x) => x !== d) : [...active.value, d];
}

const found = computed(() => searchTest(search.value));

function matches(t: Tile): boolean {
  return !found.value || found.value(t.search);
}
</script>
