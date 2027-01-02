<template>
  <div class="space-y-6">
    <PageHead title="Preferences" text="They belong to your account, so they are the same on every device." :tabs="accountTabs" />

    <form v-if="data" class="grid items-start gap-5 lg:grid-cols-2" @submit.prevent="save">
      <section class="panel space-y-6 p-4 sm:p-6">
        <label class="flex cursor-pointer items-center justify-between gap-4">
          <span>
            <span class="section-title block">Music player</span>
            <span class="mt-1 block text-sm text-muted">Start the music when I open the site</span>
          </span>
          <input v-model="music.autoplay" type="checkbox" role="switch" class="switch" />
        </label>

        <fieldset>
          <legend class="text-sm font-semibold">Play</legend>
          <div class="mt-2 grid gap-2 sm:grid-cols-2">
            <label v-for="s in SOURCES" :key="s.key" class="flex cursor-pointer items-start gap-3 rounded-lg p-3 ring-1 ring-inset transition-colors focus-within:ring-2 focus-within:ring-accent" :class="music.source === s.key ? 'bg-lav ring-accent/50' : 'bg-bg/40 ring-accent/10 hover:bg-lav/40'">
              <input v-model="music.source" type="radio" name="source" :value="s.key" class="sr-only" />
              <component :is="s.icon" class="mt-0.5 h-5 w-5 shrink-0" :class="music.source === s.key ? 'text-accent' : 'text-muted'" aria-hidden="true" />
              <span class="min-w-0">
                <span class="block text-sm font-semibold">{{ s.label }}</span>
                <span class="block text-xs text-muted">{{ s.text }}</span>
              </span>
            </label>
          </div>
        </fieldset>

        <label v-if="music.source === 'pack'" class="block text-sm">
          <span class="font-semibold">Pack</span>
          <select v-model="music.pack" required class="field mt-1.5 w-full !bg-bg/70">
            <option value="" disabled>Choose a pack</option>
            <option v-for="[id, pack] in packs" :key="id" :value="id">{{ pack.name }} ({{ pack.count }})</option>
          </select>
        </label>

        <div v-if="music.source !== 'random'" class="flex flex-wrap items-center justify-between gap-3">
          <span class="text-sm font-semibold">Order</span>
          <div class="pill-group" role="group" aria-label="Order">
            <button type="button" class="pill !py-1.5" :class="music.shuffle ? 'pill-on' : ''" :aria-pressed="music.shuffle" @click="music.shuffle = true">Shuffle</button>
            <button type="button" class="pill !py-1.5" :class="music.shuffle ? '' : 'pill-on'" :aria-pressed="!music.shuffle" @click="music.shuffle = false">{{ IN_ORDER[music.source] }}</button>
          </div>
        </div>

      </section>

      <section v-if="music.source === 'list'" class="panel p-4 sm:p-6 lg:row-span-3">
        <div class="flex items-baseline justify-between gap-4">
          <h2 class="section-title">My list</h2>
          <p class="text-sm tabular-nums text-muted">{{ chosen.length }} / {{ data.longestList }}</p>
        </div>
        <input v-model="query" type="search" placeholder="Add a song" aria-label="Find a song to add" class="field mt-3 w-full !bg-bg/70" @keydown.enter.prevent="found[0] && add(found[0].id)" />
        <ul v-if="query.trim()" class="mt-2 divide-y divide-accent/10 rounded-lg bg-bg/50 px-2">
          <li v-for="s in found" :key="s.id" class="flex items-center gap-3 py-2">
            <JacketImage :src="`/api/jacket/${s.id}?size=sm`" class="h-10 w-10 shrink-0 rounded-md" />
            <span class="min-w-0 flex-1"><span class="block truncate text-sm font-semibold">{{ s.title }}</span><span class="block truncate text-xs text-muted">{{ s.artist }}</span></span>
            <button type="button" class="btn-soft !px-3 !py-1.5 !text-xs" :aria-label="`Add ${s.title}`" :disabled="chosen.length >= data.longestList" @click="add(s.id)">Add</button>
          </li>
          <li v-if="!found.length" class="px-2 py-4 text-sm text-muted">No song found. Songs from Arcaea have no music here.</li>
        </ul>

        <ol v-if="chosen.length" class="mt-4 max-h-[28rem] space-y-1 overflow-y-auto overscroll-contain" aria-label="Songs in my list">
          <li v-for="(s, i) in chosen" :key="s.id" class="flex items-center gap-3 rounded-lg p-1.5 hover:bg-lav/30">
            <span class="w-6 shrink-0 text-right text-sm tabular-nums text-dim">{{ i + 1 }}</span>
            <JacketImage :src="`/api/jacket/${s.id}?size=sm`" class="h-10 w-10 shrink-0 rounded-md" />
            <span class="min-w-0 flex-1"><span class="block truncate text-sm font-semibold">{{ s.title }}</span><span class="block truncate text-xs text-muted">{{ s.artist }}</span></span>
            <button type="button" class="icon" :aria-label="`Move ${s.title} up`" :disabled="!i" @click="move(i, -1)"><ChevronUp class="h-4 w-4" aria-hidden="true" /></button>
            <button type="button" class="icon" :aria-label="`Move ${s.title} down`" :disabled="i === chosen.length - 1" @click="move(i, 1)"><ChevronDown class="h-4 w-4" aria-hidden="true" /></button>
            <button type="button" class="icon" :aria-label="`Remove ${s.title}`" @click="music.songs = music.songs.filter((id) => id !== s.id)"><X class="h-4 w-4" aria-hidden="true" /></button>
          </li>
        </ol>
        <p v-else class="py-10 text-center text-sm text-muted">Your list is empty. Search for a song to add it.</p>
      </section>

      <section class="panel p-4 sm:p-6 lg:col-start-1">
        <label class="flex cursor-pointer items-center justify-between gap-4">
          <span>
            <span class="section-title block">Chart preview</span>
            <span class="mt-1 block text-sm text-muted">Load the hardest chart as soon as I open a song</span>
          </span>
          <input v-model="autoPreview" type="checkbox" role="switch" class="switch" />
        </label>
      </section>

      <div class="flex flex-wrap items-center gap-4 lg:col-start-1">
        <button type="submit" class="btn-main !px-8" :disabled="saving">{{ saving ? 'Saving…' : 'Save' }}</button>
        <p v-if="message" role="status" class="text-sm" :class="failed ? 'text-byd' : 'text-prs'">{{ message }}</p>
      </div>
    </form>
    <p v-else-if="error" class="panel px-6 py-16 text-center text-sm text-muted">Your preferences could not be loaded. Try again in a minute.</p>
    <div v-else role="status" aria-label="Loading your preferences" class="grid gap-5 lg:grid-cols-2"><div class="skeleton h-96 !rounded-xl" /></div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { ChevronDown, ChevronUp, Library, ListMusic, Shuffle, Star, X } from '@lucide/vue';
import { accountTabs } from '~/utils/nav';
import { searchIndex, searchTest } from '~/utils/search';

interface Music { autoplay: boolean; source: 'random' | 'stars' | 'pack' | 'list'; pack: string; songs: string[]; shuffle: boolean }
interface Track { id: string; title: string; artist: string; pack: string; packName: string }

definePageMeta({ middleware: 'player' });
useHead({ title: 'Preferences — Celest' });

const SOURCES = [
  { key: 'random', label: 'Random songs', text: 'From the whole server', icon: Shuffle },
  { key: 'stars', label: 'My stars', text: 'Songs I gave a star', icon: Star },
  { key: 'pack', label: 'One pack', text: 'Every song of a pack', icon: Library },
  { key: 'list', label: 'My own list', text: 'Songs and order I choose', icon: ListMusic },
] as const;
const IN_ORDER = { random: '', stars: 'Newest star first', pack: 'Game order', list: 'My order' };

const { data, error } = await useFetch<{ music: Music; autoPreview: boolean; longestList: number; songs: Track[] }>('/api/account/preferences', { lazy: true });
const music = ref<Music>({ autoplay: true, source: 'random', pack: '', songs: [], shuffle: true });
const autoPreview = ref(false);
watch(data, (d) => {
  if (!d) return;
  music.value = { ...d.music, songs: [...d.music.songs] };
  autoPreview.value = d.autoPreview;
}, { immediate: true });

const packs = computed(() => {
  const all = new Map<string, { name: string; count: number }>();
  for (const s of data.value?.songs ?? []) {
    const pack = all.get(s.pack) ?? { name: s.packName, count: 0 };
    pack.count++;
    all.set(s.pack, pack);
  }
  return [...all].sort((a, b) => a[1].name.localeCompare(b[1].name));
});

const byId = computed(() => new Map((data.value?.songs ?? []).map((s) => [s.id, s])));
const chosen = computed(() => music.value.songs.flatMap((id) => byId.value.get(id) ?? []));

const query = ref('');
const index = computed(() => (data.value?.songs ?? []).map((song) => ({ song, text: searchIndex([song.title, song.artist, song.id, song.packName]) })));
const found = computed(() => {
  const test = searchTest(query.value);
  if (!test) return [];
  const inList = new Set(music.value.songs);
  return index.value.filter((s) => !inList.has(s.song.id) && test(s.text)).slice(0, 6).map((s) => s.song);
});

function add(id: string) {
  if (chosen.value.length < data.value!.longestList) music.value.songs.push(id);
}
function move(from: number, by: number) {
  const ids = chosen.value.map((s) => s.id);
  ids.splice(from + by, 0, ...ids.splice(from, 1));
  music.value.songs = ids;
}

const change = useMusicChange();
const saving = ref(false);
const failed = ref(false);
const message = ref('');
async function save() {
  saving.value = true;
  message.value = '';
  try {
    await $fetch('/api/account/preferences', { method: 'PUT', body: { music: music.value, autoPreview: autoPreview.value } });
    // The song pages look at the player in the header.
    await refreshPlayer().catch(() => null);
    failed.value = false;
    message.value = 'Saved.';
    change.value++;
  } catch (err: any) {
    failed.value = true;
    message.value = err?.data?.statusMessage || 'Could not reach the server. Try again.';
  } finally {
    saving.value = false;
  }
}
watch([music, autoPreview], () => (message.value = ''), { deep: true });
</script>

<style scoped>
.switch { position: relative; flex-shrink: 0; width: 2.75rem; height: 1.5rem; appearance: none; cursor: pointer; border-radius: 9999px; background: rgb(var(--c-bg)); box-shadow: inset 0 0 0 1px rgb(var(--c-accent) / 0.25); transition: background-color 0.2s; }
.switch::after { content: ''; position: absolute; left: 0.1875rem; top: 0.1875rem; width: 1.125rem; height: 1.125rem; border-radius: 9999px; background: rgb(var(--c-muted)); transition: transform 0.2s, background-color 0.2s; }
.switch:checked { background: rgb(var(--c-accent)); }
.switch:checked::after { transform: translateX(1.25rem); background: rgb(var(--c-bg)); }
.switch:focus-visible { outline: 2px solid rgb(var(--c-accent)); outline-offset: 2px; }
.icon { border-radius: 0.5rem; padding: 0.5rem; color: rgb(var(--c-muted)); }
.icon:hover:not(:disabled) { color: rgb(var(--c-text)); background: rgb(var(--c-lav) / 0.6); }
.icon:disabled { opacity: 0.25; }
</style>
