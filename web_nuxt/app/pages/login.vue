<template>
  <form class="mx-auto max-w-sm space-y-4 py-8 sm:py-16" @submit.prevent="signIn">
    <div>
      <h1 class="text-xl font-semibold">Sign in</h1>
      <p class="mt-1 text-sm text-muted">Use the name and password of your Celest game account.</p>
    </div>

    <label class="block text-sm">
      <span class="text-muted">In-game name</span>
      <input v-model="name" type="text" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required maxlength="32" :class="INPUT" />
    </label>
    <label class="block text-sm">
      <span class="text-muted">Password</span>
      <input v-model="password" type="password" name="password" autocomplete="current-password" required maxlength="128" :class="INPUT" />
    </label>

    <p v-if="error" role="alert" class="text-sm text-byd">{{ error }}</p>

    <button type="submit" :disabled="busy" class="w-full rounded-md bg-text py-2.5 text-sm font-semibold text-bg hover:bg-text/90 disabled:opacity-40">
      {{ busy ? 'Signing in…' : 'Sign in' }}
    </button>
    <p class="text-xs text-dim">The game server checks your password. This site does not store it, and you stay signed in on your phone.</p>
  </form>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const INPUT = 'mt-1 w-full rounded-lg bg-card px-4 py-2.5 text-text focus:outline-none focus:ring-2 focus:ring-lav';

definePageMeta({
  middleware: async () => {
    const { player } = await useRequestFetch()<{ player: object | null }>('/api/account/me').catch(() => ({ player: null }));
    if (player) return navigateTo('/account');
  },
});
useHead({ title: 'Sign in — Celestl' });

const name = ref('');
const password = ref('');
const busy = ref(false);
const error = ref('');

async function signIn() {
  busy.value = true;
  error.value = '';
  try {
    await $fetch('/api/account/login', { method: 'POST', body: { name: name.value, password: password.value } });
    await navigateTo('/account');
  } catch (err: any) {
    error.value = err?.data?.statusMessage || 'Could not reach the server. Try again.';
  } finally {
    password.value = '';
    busy.value = false;
  }
}
</script>
