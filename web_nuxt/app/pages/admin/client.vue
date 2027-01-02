<template>
  <div class="max-w-2xl space-y-6">
    <AdminLoadError :errors="[error]" />
    <div>
      <h1 class="text-2xl font-bold sm:text-3xl">Client download</h1>
      <p class="mt-1 text-sm text-muted">What players see on the <NuxtLink to="/download" class="text-accent hover:underline">Download page</NuxtLink>. Changes are live at once.</p>
    </div>

    <form class="panel space-y-5 p-5 sm:p-6" @submit.prevent="save">
      <div class="grid gap-5 sm:grid-cols-2">
        <label class="block text-sm">
          <span class="font-semibold">Version</span>
          <input v-model="form.version" required maxlength="30" placeholder="3.2.0" class="field mt-1.5 w-full" />
        </label>
        <label class="block text-sm">
          <span class="font-semibold">File size <span class="font-normal text-dim">(optional)</span></span>
          <input v-model="form.size" maxlength="30" placeholder="1.2 GB" class="field mt-1.5 w-full" />
        </label>
      </div>
      <label class="block text-sm">
        <span class="font-semibold">Link</span>
        <input v-model="form.url" type="url" required maxlength="500" pattern="https://.*" placeholder="https://drive.google.com/file/d/…/view" class="field mt-1.5 w-full" />
        <span class="mt-1.5 block text-xs text-dim">In Google Drive, share the file with “Anyone with the link”.</span>
      </label>
      <label class="block text-sm">
        <span class="font-semibold">What is new <span class="font-normal text-dim">(optional)</span></span>
        <textarea v-model="form.notes" rows="5" maxlength="2000" class="field mt-1.5 w-full" />
      </label>
      <div class="flex flex-wrap items-center gap-4">
        <button type="submit" :disabled="saving" class="btn-main">{{ saving ? 'Saving…' : 'Save' }}</button>
        <p v-if="message" role="status" class="text-sm" :class="failed ? 'text-byd' : 'text-prs'">{{ message }}</p>
        <p v-else-if="data?.release" class="text-sm text-dim">Last changed on {{ data.release.updatedAt }}</p>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';

definePageMeta({ layout: 'admin', middleware: 'admin' });

const { data, error } = await useFetch('/api/client');
const form = reactive({ version: '', url: '', size: '', notes: '', ...data.value?.release });

const saving = ref(false);
const failed = ref(false);
const message = ref('');
async function save() {
  saving.value = true;
  message.value = '';
  try {
    data.value = await $fetch<any>('/api/admin/client' as string, { method: 'PUT', body: form });
    failed.value = false;
    message.value = 'Saved. The Download page shows it now.';
  } catch (err: any) {
    failed.value = true;
    message.value = err?.data?.statusMessage || 'Could not save. Try again.';
  } finally {
    saving.value = false;
  }
}
</script>
