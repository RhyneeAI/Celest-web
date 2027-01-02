<template>
  <div v-if="song" ref="root">
    <button
      type="button"
      class="flex h-10 items-center gap-2 rounded-lg text-sm hover:bg-lav/50 xl:pr-3"
      :aria-expanded="open"
      :aria-label="`Music player, ${playing ? 'playing' : 'paused'}: ${song.title}`"
      @click="open = !open"
    >
      <span class="relative block h-9 w-9 shrink-0">
        <img :src="`/api/jacket/${song.id}?size=sm`" alt="" class="disc h-full w-full rounded-full object-cover ring-2 ring-accent/40" :class="playing ? '' : 'resting'" />
        <span class="absolute inset-0 m-auto flex items-center justify-center rounded-full bg-bg/85" :class="playing ? 'h-2.5 w-2.5' : 'h-5 w-5'">
          <Play v-if="!playing" class="h-2.5 w-2.5 translate-x-px fill-current" aria-hidden="true" />
        </span>
      </span>
      <span class="hidden max-w-[9rem] truncate font-semibold text-muted xl:block">{{ song.title }}</span>
    </button>

    <!-- Placed by the header, so it also fits on a narrow phone. -->
    <section v-if="open" aria-label="Music player" class="absolute right-4 top-full mt-2 w-72 rounded-xl bg-card p-4 shadow-2xl shadow-black/50 ring-1 ring-accent/20 sm:right-6">
      <div class="flex items-center gap-3">
        <JacketImage :key="song.id" :src="`/api/jacket/${song.id}?size=sm`" eager class="h-14 w-14 shrink-0 rounded-lg" />
        <div class="min-w-0">
          <NuxtLink :to="`/songs/${song.id}`" class="block truncate font-bold hover:underline">{{ song.title }}</NuxtLink>
          <p class="truncate text-xs text-muted">{{ song.artist }}</p>
        </div>
      </div>
      <div class="mt-3 flex items-center justify-center gap-3">
        <button type="button" class="rounded-full p-2 text-muted hover:text-text disabled:opacity-30" aria-label="Previous song" :disabled="!index" @click="move(-1)"><SkipBack class="h-5 w-5 fill-current" aria-hidden="true" /></button>
        <button type="button" class="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-bg hover:bg-[#b4e6fb]" :aria-label="playing ? 'Pause' : 'Play'" @click="press">
          <Pause v-if="playing" class="h-5 w-5 fill-current" aria-hidden="true" /><Play v-else class="h-5 w-5 translate-x-px fill-current" aria-hidden="true" />
        </button>
        <button type="button" class="rounded-full p-2 text-muted hover:text-text" aria-label="Next song" @click="move(1)"><SkipForward class="h-5 w-5 fill-current" aria-hidden="true" /></button>
      </div>
      <label class="mt-3 flex items-center gap-2 text-muted">
        <Volume2 class="h-4 w-4 shrink-0" aria-hidden="true" />
        <input v-model.number="volume" type="range" min="0" max="1" step="0.05" aria-label="Volume" class="w-full accent-accent" />
      </label>
      <NuxtLink v-if="player" to="/account/preferences" class="mt-3 block text-center text-xs font-semibold text-accent hover:underline">Choose what plays</NuxtLink>
      <p v-if="failed" role="status" class="mt-2 text-xs text-byd">This song could not be played.</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { Pause, Play, SkipBack, SkipForward, Volume2 } from '@lucide/vue';

interface Track { id: string; title: string; artist: string }

const KEY = 'celest.site-music';
const route = useRoute();
const hold = useMusicHold();
const change = useMusicChange();
const player = usePlayer();

const root = ref<HTMLElement>();
const open = ref(false);
const list = ref<Track[]>([]);
const index = ref(0);
const song = computed(() => list.value[index.value]);
const playing = ref(false);
const failed = ref(false);
const volume = ref(0.3);
/** What the visitor wants, also while a chart preview keeps the player quiet. */
const wanted = ref(true);

let audio: HTMLAudioElement | null = null;
let failures = 0;
// With the site open in two tabs, only the one that started last is heard.
let tabs: BroadcastChannel | null = null;

async function more() {
  const answer = await $fetch<{ songs: Track[]; inOrder: boolean; autoplay: boolean | null }>('/api/celest/music');
  list.value.push(...answer.songs);
  return answer;
}

/** Guests are remembered by the browser. A player's choice is in the preferences, and a pause lasts for this visit. */
const memory = () => (player.value ? sessionStorage : localStorage);
function remember() {
  localStorage.setItem(KEY, JSON.stringify({ volume: volume.value, last: song.value?.id }));
  memory().setItem(`${KEY}.on`, wanted.value ? '1' : '0');
}

function start() {
  if (!audio || !song.value || hold.value) return;
  const src = `/api/celest/audio/${song.value.id}/2`;
  if (!audio.src.endsWith(src)) audio.src = src;
  audio.play().catch((err: DOMException) => {
    // Browsers only allow sound after the visitor has done something on the page.
    if (err.name === 'NotAllowedError') waitForVisitor();
  });
}

const FIRST = ['pointerup', 'keydown'] as const;
function onFirst(e: Event) {
  stopWaiting();
  // The buttons of the player decide for themselves.
  if (wanted.value && !root.value?.contains(e.target as Node)) start();
}
function waitForVisitor() {
  for (const name of FIRST) document.addEventListener(name, onFirst);
}
function stopWaiting() {
  for (const name of FIRST) document.removeEventListener(name, onFirst);
}

function press() {
  wanted.value = !playing.value;
  if (!wanted.value) return audio?.pause();
  hold.value = false;
  start();
}

async function move(by: number) {
  failed.value = false;
  if (index.value + by >= list.value.length) await more().catch(() => null);
  if (!list.value[index.value + by]) return;
  index.value += by;
  wanted.value = true;
  hold.value = false;
  start();
}

watch(hold, (quiet) => {
  if (quiet) audio?.pause();
  else if (wanted.value) start();
});
watch(volume, (v) => {
  if (audio) audio.volume = v;
});
watch([volume, wanted, song], remember);

// New preferences: play the new list. After signing in or out, the song ends first.
watch(change, async () => {
  const { songs, autoplay } = await more().catch(() => ({ songs: [], autoplay: null }));
  if (!songs.length) return;
  list.value = songs;
  index.value = 0;
  if (autoplay === false && !playing.value) return;
  hold.value = false;
  wanted.value = true;
  start();
});
watch(() => player.value?.name, () => (list.value = list.value.slice(0, index.value + 1)));

watch(() => route.fullPath, () => (open.value = false));

function onOutside(e: Event) {
  if (e instanceof KeyboardEvent ? e.key === 'Escape' : !root.value?.contains(e.target as Node)) open.value = false;
}
watch(open, (on) => {
  for (const name of ['pointerdown', 'keydown']) document[on ? 'addEventListener' : 'removeEventListener'](name, onOutside);
});

onMounted(async () => {
  const sound = new Audio();
  if (!sound.canPlayType('audio/ogg; codecs="vorbis"')) return; // without sound there is no player
  let kept: { volume?: number; last?: string } = {};
  try {
    kept = JSON.parse(localStorage.getItem(KEY) ?? '{}');
  } catch {
    // Damaged settings are the same as none.
  }
  if (kept.volume! >= 0 && kept.volume! <= 1) volume.value = kept.volume!;
  sound.preload = 'none';
  sound.volume = volume.value;
  sound.onplaying = () => {
    playing.value = true;
    failures = 0;
    failed.value = false;
    tabs?.postMessage('playing');
    if ('mediaSession' in navigator && song.value) {
      navigator.mediaSession.metadata = new MediaMetadata({ title: song.value.title, artist: song.value.artist, artwork: [{ src: `/api/jacket/${song.value.id}?size=md` }] });
    }
  };
  sound.onpause = () => (playing.value = false);
  sound.onended = () => move(1);
  sound.onerror = () => {
    playing.value = false;
    // One broken file is skipped. If every song fails, the server is the problem.
    if (++failures < 3) move(1);
    else failed.value = true;
  };
  audio = sound;
  if ('BroadcastChannel' in window) {
    tabs = new BroadcastChannel('celest-music');
    tabs.onmessage = () => audio?.pause();
  }
  const first = await more().catch(() => null);
  if (!audio || !first) return;
  wanted.value = first.autoplay !== false && memory().getItem(`${KEY}.on`) !== '0';
  // A list in a fixed order goes on where it was.
  if (first.inOrder) index.value = Math.max(0, first.songs.findIndex((s) => s.id === kept.last));
  if (wanted.value) start();
});

onBeforeUnmount(() => {
  stopWaiting();
  open.value = false;
  tabs?.close();
  audio?.pause();
  audio?.removeAttribute('src');
  audio = null;
});
</script>

<style scoped>
.disc { animation: turn 8s linear infinite; }
.resting { animation-play-state: paused; }
@keyframes turn { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .disc { animation: none; } }
</style>
