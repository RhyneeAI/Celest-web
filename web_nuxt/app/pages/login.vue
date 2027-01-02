<template>
  <div class="mx-auto grid max-w-4xl items-center gap-8 sm:py-12 md:grid-cols-2 md:gap-16">
    <div>
      <h1 class="text-4xl font-bold leading-tight sm:text-5xl">Welcome back</h1>
      <p class="mt-3 text-muted">Sign in to see your Potential, your best 50, and your partner.</p>
    </div>

    <form class="panel space-y-5 p-5 sm:p-8" @submit.prevent="signIn">
      <p class="text-sm text-muted">Use the name and password of your Celest game account.</p>

      <label class="block text-sm">
        <span class="font-semibold">In-game name</span>
        <input v-model="name" type="text" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required maxlength="32" :class="INPUT" />
      </label>
      <label class="block text-sm">
        <span class="font-semibold">Password</span>
        <input v-model="password" type="password" name="password" autocomplete="current-password" required maxlength="128" :class="INPUT" />
      </label>

      <p v-if="error" role="alert" class="text-sm text-byd">{{ error }}</p>

      <button type="submit" :disabled="busy" class="btn-main w-full !py-3">
        {{ busy ? 'Signing in…' : 'Sign in' }}
      </button>
      <p class="border-t border-accent/10 pt-5 text-xs leading-relaxed text-dim">The game server checks your password. This site does not store it, and you stay signed in on your phone.</p>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const INPUT = 'field mt-1.5 w-full !bg-bg/70 !py-3 !text-base';

definePageMeta({
  middleware: async () => {
    const { player } = await useRequestFetch()<{ player: object | null }>('/api/account/me').catch(() => ({ player: null }));
    if (player) return navigateTo('/account');
  },
});
useHead({ title: 'Sign in — Celest' });

const name = ref('');
const password = ref('');
const busy = ref(false);
const error = ref('');

async function signIn() {
  busy.value = true;
  error.value = '';
  try {
    await $fetch('/api/account/login', { method: 'POST', body: { name: name.value, password: password.value } });
    await refreshPlayer();
    // A guest who wanted to star a song goes back to it.
    const from = String(useRoute().query.from ?? '');
    await navigateTo(/^\/(songs|leaderboard)(\/[\w-]+)?(\?[\w=&-]*)?$/.test(from) ? from : '/account');
  } catch (err: any) {
    error.value = err?.data?.statusMessage || 'Could not reach the server. Try again.';
  } finally {
    password.value = '';
    busy.value = false;
  }
}
</script>
