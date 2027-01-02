<script setup lang="ts">
import { ref } from 'vue';

definePageMeta({
    layout: false,
    middleware: 'admin',
});

const code = ref('');
const error = ref('');
const loading = ref(false);

const { data: authStatus } = await useFetch('/api/admin/auth/status');
const enrolled = computed(() => authStatus.value?.enrolled ?? false);

async function handleLogin() {
    if (code.value.length < 6 || loading.value) return;

    error.value = '';
    loading.value = true;

    try {
        await $fetch('/api/admin/auth/login', {
            method: 'POST',
            body: { code: code.value },
        });

        // Navigate to admin home (external: true ensures a fresh navigation cycle)
        await navigateTo('/admin', { external: true });
    } catch (err: any) {
        error.value = err?.data?.statusMessage || 'That code is not valid right now.';
        code.value = '';
    } finally {
        loading.value = false;
    }
}
</script>

<template>
    <div class="relative isolate flex min-h-screen items-center justify-center px-4 font-sans text-text antialiased">
        <Head>
            <title>Admin sign-in — Celest</title>
        </Head>
        <SkyBackdrop />

        <div class="w-full max-w-sm">
            <p class="mb-5 flex items-center justify-center gap-2 font-brand text-xl font-semibold"><CelestLogo class="h-8 w-8" /> Celest</p>

            <div v-if="enrolled" class="panel p-6 sm:p-8">
                <h1 class="text-2xl font-bold">Admin</h1>
                <p class="mt-1 text-sm text-muted">Enter the current 6-digit code from your authenticator app.</p>

                <form class="mt-6" @submit.prevent="handleLogin">
                    <input
                        v-model="code"
                        type="text"
                        inputmode="numeric"
                        autocomplete="one-time-code"
                        autofocus
                        maxlength="6"
                        placeholder="000000"
                        aria-label="Authentication code"
                        class="field w-full !bg-bg/70 !py-3 text-center !text-2xl tracking-[0.35em] tabular-nums"
                    />
                    <p v-if="error" role="alert" class="mt-3 text-center text-sm text-byd">{{ error }}</p>
                    <button type="submit" :disabled="loading || code.length < 6" class="btn-main mt-5 w-full !py-3">{{ loading ? 'Checking…' : 'Sign in' }}</button>
                </form>
            </div>

            <div v-else class="panel p-6 sm:p-8">
                <h1 class="text-2xl font-bold">Admin is locked</h1>
                <p class="mt-1.5 text-sm text-muted">Nobody has claimed this install yet, so there is no code that would work. Enrol once from the server terminal:</p>
                <pre class="mt-4 select-all overflow-x-auto rounded-lg bg-bg/70 px-4 py-3 text-xs text-accent">npm run admin:setup -- --email=you@example.com</pre>
            </div>
        </div>
    </div>
</template>
