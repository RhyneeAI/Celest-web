<template>
  <div class="mx-auto grid max-w-5xl items-start gap-x-14 gap-y-10 sm:py-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
    <div class="space-y-6">
      <PageHead title="Play Celest" text="The Celest client is an Android app with every song of this server." />
      <ol class="space-y-5">
        <li v-for="([title, text], i) in STEPS" :key="title" class="flex gap-4">
          <span aria-hidden="true" class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-lav font-bold tabular-nums">{{ i + 1 }}</span>
          <div>
            <h2 class="font-bold">{{ title }}</h2>
            <p class="mt-0.5 text-sm text-muted">{{ text }}</p>
          </div>
        </li>
      </ol>
    </div>

    <section class="panel space-y-5 p-5 max-lg:order-first sm:p-7">
      <div v-if="!data && !error" role="status" aria-label="Loading" class="space-y-3"><span class="skeleton block h-7 w-2/3" /><span class="skeleton block h-4 w-1/2" /><span class="skeleton block h-12" /></div>
      <template v-else-if="release">
        <div>
          <h2 class="text-2xl font-bold">Version {{ release.version }}</h2>
          <p class="mt-1 text-sm text-muted">Android APK<template v-if="release.size"> · {{ release.size }}</template> · {{ release.updatedAt }}</p>
        </div>
        <a :href="release.url" target="_blank" rel="noopener noreferrer" class="btn-main w-full !py-3.5 !text-base"><Download class="h-5 w-5" aria-hidden="true" />Download</a>
        <p class="text-xs text-dim">Opens {{ host }} in a new tab.</p>
        <div v-if="release.notes" class="border-t border-accent/10 pt-4">
          <h3 class="text-sm font-bold">What is new</h3>
          <p class="mt-1 whitespace-pre-line text-sm text-muted">{{ release.notes }}</p>
        </div>
      </template>
      <template v-else>
        <h2 class="text-xl font-bold">{{ error ? 'Could not load the download' : 'No download yet' }}</h2>
        <p class="text-sm text-muted">{{ error ? 'Reload the page to try again.' : 'The link to the app will appear here soon.' }}</p>
      </template>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Download } from '@lucide/vue';

useHead({ title: 'Download — Celest' });

const STEPS = [
  ['Download the APK', 'Open the link on your Android phone. Large files show a notice from Google Drive, choose “Download anyway”.'],
  ['Install it', 'Open the file. If Android asks, allow your browser to install apps.'],
  ['Sign in', 'Use your Celest account in the game. The same name and password work on this site.'],
  ['Updating', 'Install the new version over the old one.'],
] as const;

const { data, error } = await useFetch('/api/client', { lazy: true });
const release = computed(() => data.value?.release);
const host = computed(() => {
  const name = new URL(release.value!.url).hostname;
  return name.endsWith('google.com') ? 'Google Drive' : name;
});
</script>
