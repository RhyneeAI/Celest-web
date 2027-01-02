<template>
  <div class="space-y-5">
    <PageHead title="Edit profile" text="Your nickname and password also change in the game." :tabs="accountTabs" />

    <div class="grid items-start gap-5 lg:grid-cols-2">
      <div class="space-y-5">
        <form class="panel space-y-4 p-4 sm:p-6" @submit.prevent="saveName">
          <h2 class="section-title">Nickname</h2>
          <label class="block text-sm">
            <span class="text-muted">In-game name</span>
            <input v-model="name" type="text" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required minlength="3" maxlength="16" pattern="(?!\d+$)[A-Za-z0-9_\-]{3,16}" title="3 to 16 letters, digits, - or _. Not digits only." :class="INPUT" />
          </label>
          <p class="text-xs text-muted">3 to 16 letters, digits, - or _. You sign in with this name, here and in the game.</p>
          <p v-if="nameResult" role="status" class="text-sm" :class="nameResult.ok ? 'text-prs' : 'text-byd'">{{ nameResult.text }}</p>
          <button type="submit" :disabled="busy || name.trim() === player?.name" :class="BUTTON">Save nickname</button>
        </form>

        <form class="panel space-y-4 p-4 sm:p-6" @submit.prevent="savePassword">
          <h2 class="section-title">Password</h2>
          <!-- Lets a password manager know which account this is. -->
          <input type="text" name="username" autocomplete="username" :value="player?.name" hidden readonly />
          <label class="block text-sm">
            <span class="text-muted">Current password</span>
            <input v-model="oldPassword" type="password" autocomplete="current-password" required maxlength="128" :class="INPUT" />
          </label>
          <label class="block text-sm">
            <span class="text-muted">New password</span>
            <input v-model="newPassword" type="password" autocomplete="new-password" required minlength="8" maxlength="32" :class="INPUT" />
          </label>
          <label class="block text-sm">
            <span class="text-muted">New password again</span>
            <input v-model="repeated" type="password" autocomplete="new-password" required maxlength="32" :class="INPUT" />
          </label>
          <p class="text-xs text-muted">8 to 32 characters. Devices that are already signed in stay signed in.</p>
          <p v-if="passwordResult" role="status" class="text-sm" :class="passwordResult.ok ? 'text-prs' : 'text-byd'">{{ passwordResult.text }}</p>
          <button type="submit" :disabled="busy" :class="BUTTON">Save password</button>
        </form>
      </div>

      <div class="min-w-0">
        <h2 class="sr-only">Partner</h2>
        <PartnerStage v-if="account" :partners="account.partners" :current-id="account.partnerId" stacked always-open @changed="refreshPlayer().catch(() => null)" />
        <div v-else-if="!error" role="status" aria-label="Loading your partners" class="panel flex h-96 items-center justify-center overflow-hidden"><span class="skeleton h-48 w-48 rotate-45" /></div>
        <p v-else class="text-sm text-muted">Your partners could not be loaded. Try again in a minute.</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { accountTabs } from '~/utils/nav';
import type { Account } from '~/types/account';

const INPUT = 'field mt-1.5 w-full !bg-bg/70';
const BUTTON = 'btn-main';

definePageMeta({ middleware: 'player' });
useHead({ title: 'Edit profile — Celest' });

const player = usePlayer();
const { data: account, error } = await useFetch<Account>('/api/account/partners', { deep: true, lazy: true });

interface Result { ok: boolean; text: string }
const busy = ref(false);
async function send(path: string, body: object, done: string): Promise<Result> {
  busy.value = true;
  try {
    await $fetch(path, { method: 'PUT', body });
    return { ok: true, text: done };
  } catch (err: any) {
    return { ok: false, text: err?.data?.statusMessage || 'Could not reach the server. Try again.' };
  } finally {
    busy.value = false;
  }
}

const name = ref(player.value?.name ?? '');
const nameResult = ref<Result | null>(null);
async function saveName() {
  const wanted = name.value.trim();
  nameResult.value = await send('/api/account/name', { name: wanted }, `Saved. Sign in as ${wanted} from now on.`);
  if (nameResult.value.ok) await refreshPlayer().catch(() => null);
}

const oldPassword = ref('');
const newPassword = ref('');
const repeated = ref('');
const passwordResult = ref<Result | null>(null);
async function savePassword() {
  if (newPassword.value !== repeated.value) {
    passwordResult.value = { ok: false, text: 'The new passwords are not the same.' };
    return;
  }
  passwordResult.value = await send('/api/account/password', { oldPassword: oldPassword.value, newPassword: newPassword.value }, 'Your password was changed.');
  if (passwordResult.value.ok) oldPassword.value = newPassword.value = repeated.value = '';
}
</script>
