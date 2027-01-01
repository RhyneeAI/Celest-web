<template>
  <div class="space-y-6">
    <AdminLoadError :errors="[statusError, status?.error]" />
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="text-2xl sm:text-3xl font-semibold  tracking-tight text-text flex items-center gap-3">
          <span>Server Maintenance & Sync</span>
          <span
            :class="[
              'text-xs px-2.5 py-0.5 rounded-md font-mono font-bold border flex items-center gap-1.5',
              status?.daemon?.isRunning
                ? 'bg-prs/15 text-prs border-prs/30'
                : 'bg-byd/15 text-byd border-byd/30'
            ]"
          >
            <span class="inline-block size-1.5 rounded-full" :class="status?.daemon?.isRunning ? 'bg-prs animate-pulse' : 'bg-byd'" />
            <span>{{ status?.daemon?.isRunning ? 'SERVER ONLINE' : 'SERVER OFFLINE' }}</span>
          </span>
        </h1>
        <p class="text-xs sm:text-[13px] text-muted mt-1">
          Server status, constant synchronization, B50 ratings recalculation, and chart auditing.
        </p>
      </div>

      <button
        type="button"
        @click="() => refresh()"
        :disabled="pending"
        class="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-card-alt hover:bg-lav text-xs font-bold text-text border border-line transition-colors cursor-pointer shadow-sm disabled:opacity-50"
      >
        <svg class="h-3.5 w-3.5" :class="{ 'animate-spin': pending }" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        <span>Refresh Status</span>
      </button>
    </div>

    <!-- Status Cards Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <!-- 1. Daemon Controller Card -->
      <div class="rounded-3xl bg-card p-5 border border-line shadow-xl flex flex-col justify-between space-y-4">
        <div>
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-bold text-dim  ">Arcaea Daemon</span>
            <span class="text-xs font-mono font-bold text-muted">Port 8765</span>
          </div>
          <div class="mt-2 flex items-center gap-2">
            <span
              class="size-3 rounded-full"
              :class="status?.daemon?.isRunning ? 'bg-prs ' : 'bg-byd '"
            />
            <span class="text-lg font-semibold  text-white">
              {{ status?.daemon?.isRunning ? 'Active & Serving' : 'Offline' }}
            </span>
          </div>
          <p class="text-xs text-muted mt-1 font-mono">
            {{ status?.daemon?.isRunning ? 'Answering requests' : 'No answer from the server' }}
          </p>
        </div>

        <!-- Service Control Buttons -->
        <div v-if="status?.daemon?.canControl" class="flex items-center gap-2 pt-2 border-t border-line">
          <button
            v-if="!status?.daemon?.isRunning"
            type="button"
            :disabled="actionLoading"
            @click="runServiceAction('start')"
            class="flex-1 py-1.5 px-3 rounded-xl bg-prs hover:bg-prs/90 text-xs font-bold text-bg transition-colors cursor-pointer shadow-sm disabled:opacity-50"
          >
            ▶ Start Daemon
          </button>
          <button
            v-if="status?.daemon?.isRunning"
            type="button"
            :disabled="actionLoading"
            @click="runServiceAction('restart')"
            class="flex-1 py-1.5 px-3 rounded-xl bg-card-alt hover:bg-lav text-xs font-bold text-white border border-line transition-colors cursor-pointer disabled:opacity-50"
          >
            Restart
          </button>
          <button
            v-if="status?.daemon?.isRunning"
            type="button"
            :disabled="actionLoading"
            @click="runServiceAction('stop')"
            class="flex-1 py-1.5 px-3 rounded-xl bg-byd/20 hover:bg-byd/30 text-xs font-bold text-byd border border-byd/40 transition-colors cursor-pointer disabled:opacity-50"
          >
            ⏹ Stop
          </button>
        </div>
      </div>

      <!-- 2. SQLite Database Card -->
      <div class="rounded-3xl bg-card p-5 border border-line shadow-xl flex flex-col justify-between space-y-4">
        <div>
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-bold text-dim  ">SQLite Database</span>
            <span class="text-xs font-mono font-bold text-[#60a5fa]">{{ status?.database?.sizeFormatted }}</span>
          </div>
          <div class="mt-2 text-lg font-semibold  text-white truncate" title="arcaea_database.db">
            arcaea_database.db
          </div>
          <p class="text-xs text-muted mt-1 font-mono truncate" :title="status?.database?.path">
            Modified: {{ status?.database?.lastModified }}
          </p>
        </div>

        <div class="pt-2 border-t border-line flex items-center justify-between">
          <span class="text-[11px] text-prs font-semibold">✓ Local DB Active</span>
          <span class="text-[11px] text-dim font-mono">WAL Mode</span>
        </div>
      </div>

      <!-- 3. Songs & Charts Card -->
      <div class="rounded-3xl bg-card p-5 border border-line shadow-xl flex flex-col justify-between space-y-4">
        <div>
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-bold text-dim  ">Song Catalog</span>
            <span class="text-xs font-mono font-bold text-warn">{{ status?.songlist?.totalSongs }} Songs</span>
          </div>
          <div class="mt-2 text-lg font-semibold  text-white">
            {{ status?.songlist?.totalCharts }} Total Charts
          </div>
          <p class="text-xs text-muted mt-1 font-mono truncate" :title="status?.songlist?.path">
            Modified: {{ status?.songlist?.lastModified }}
          </p>
        </div>

        <div class="pt-2 border-t border-line flex items-center justify-between">
          <NuxtLink to="/admin/unofficial" class="text-xs text-text font-bold hover:underline flex items-center gap-1">
            <span>Manage Charts</span>
            <span>→</span>
          </NuxtLink>
          <span class="text-[11px] text-muted font-mono">remote_dl: true</span>
        </div>
      </div>

      <!-- 4. Game server API Card -->
      <div class="rounded-3xl bg-card p-5 border border-line shadow-xl flex flex-col justify-between space-y-4">
        <div>
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-bold text-dim">Game server API</span>
            <span
              :class="[
                'text-[10px] px-2 py-0.5 rounded-md font-mono font-bold',
                status?.api?.hasToken
                  ? 'bg-prs/20 text-prs border border-prs/40'
                  : 'bg-byd/20 text-byd border border-byd/40'
              ]"
            >
              {{ status?.api?.hasToken ? 'TOKEN SET' : 'NO TOKEN' }}
            </span>
          </div>
          <div class="mt-2 text-lg font-semibold text-white font-mono">
            {{ status?.api?.host }}
          </div>
          <p class="text-xs text-muted mt-1">
            {{ status?.api?.hasToken ? 'Admin changes are sent here.' : 'Set ARCAEA_API_TOKEN, or no change can be saved.' }}
          </p>
        </div>

        <div class="pt-2 border-t border-line">
          <span class="text-[11px] text-muted font-mono">/api/v1</span>
        </div>
      </div>
    </div>

    <!-- Quick Operations Panels -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <!-- Operation 1: Sync DB -->
      <div class="rounded-3xl bg-card p-5 border border-line shadow-xl flex flex-col justify-between space-y-4">
        <div class="space-y-2">
          <h3 class="text-base font-bold  text-white">
            Sync Songlist to Database
          </h3>
          <p class="text-xs text-muted leading-relaxed">
            Copies chart constants (PST, PRS, FTR, BYD, ETR) from <code class="text-white">songlist</code> into the server's <code class="text-white">chart</code> table. Recalculate afterwards to update ratings.
          </p>
        </div>

        <button
          type="button"
          :disabled="actionLoading"
          @click="runSyncDatabase"
          class="w-full py-2.5 px-4 rounded-xl bg-text hover:bg-text/90 text-xs font-bold text-bg transition-colors cursor-pointer shadow-md disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <span>{{ runningTask === 'sync' ? 'Synchronizing…' : 'Execute Sync Database' }}</span>
        </button>
      </div>

      <!-- Operation 2: Recalculate Ratings -->
      <div class="rounded-3xl bg-card p-5 border border-line shadow-xl flex flex-col justify-between space-y-4">
        <div class="space-y-2">
          <h3 class="text-base font-bold  text-white">
            Recalculate Modern B50 Ratings
          </h3>
          <p class="text-xs text-muted leading-relaxed">
            Syncs constants, then recomputes Potential (PTT) for every score and player on the game server using the Modern Best 50 formula.
          </p>
        </div>

        <button
          type="button"
          :disabled="actionLoading"
          @click="runRecalculateRatings"
          class="w-full py-2.5 px-4 rounded-xl bg-warn hover:bg-[#facc15] text-xs font-bold text-bg transition-colors cursor-pointer shadow-md disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <span>{{ runningTask === 'recalculate' ? 'Recalculating…' : 'Execute Recalculate B50' }}</span>
        </button>
      </div>

      <!-- Operation 3: Integrity Audit -->
      <div class="rounded-3xl bg-card p-5 border border-line shadow-xl flex flex-col justify-between space-y-4">
        <div class="space-y-2">
          <h3 class="text-base font-bold  text-white">
            Run Chart Integrity Audit
          </h3>
          <p class="text-xs text-muted leading-relaxed">
            Read-only check on the game server: base difficulties, chart syntax, crash hazards, remote download flags and unlock rules. Takes about a minute. Backgrounds and audio are only covered by the pre-build audit.
          </p>
        </div>

        <button
          type="button"
          :disabled="actionLoading"
          @click="runIntegrityAudit"
          class="w-full py-2.5 px-4 rounded-xl bg-prs hover:bg-[#86efac] text-xs font-bold text-bg transition-colors cursor-pointer shadow-md disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <span>{{ runningTask === 'audit' ? 'Auditing Charts…' : 'Run Audit' }}</span>
        </button>
      </div>
    </div>

    <!-- Output Terminal Drawer -->
    <div v-if="terminalOutput" class="rounded-3xl bg-[#080816] p-5 border border-line shadow-2xl space-y-3">
      <div class="flex items-center justify-between border-b border-line pb-3">
        <div class="flex items-center gap-2">
          <span class="size-2 rounded-full bg-prs" />
          <span class="text-xs font-bold font-mono text-white">{{ terminalTitle }}</span>
        </div>
        <div class="flex items-center gap-2">
          <button
            type="button"
            @click="copyOutput"
            class="text-xs text-muted hover:text-white px-2 py-1 rounded bg-card-alt font-mono cursor-pointer"
          >
            Copy Output
          </button>
          <button
            type="button"
            @click="terminalOutput = ''"
            class="text-xs text-muted hover:text-white px-2 py-1 rounded bg-card-alt font-mono cursor-pointer"
          >
            ✕ Close
          </button>
        </div>
      </div>

      <pre class="max-h-96 overflow-y-auto text-xs font-mono text-prs leading-relaxed whitespace-pre-wrap p-2">{{ terminalOutput }}</pre>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
});

useHead({
  title: 'Admin · Server Maintenance',
});

const { data: status, pending, refresh, error: statusError } = await useFetch<any>('/api/admin/server/maintenance/status');

const actionLoading = ref(false);
const runningTask = ref<string | null>(null);
const terminalTitle = ref('Execution Log');
const terminalOutput = ref('');

async function runServiceAction(action: 'start' | 'stop' | 'restart') {
  if (!confirm(`Are you sure you want to ${action} the Celest Arcaea server daemon?`)) return;
  actionLoading.value = true;
  try {
    const res = await $fetch<any>('/api/admin/server/maintenance/service', {
      method: 'POST',
      body: { action },
    });
    terminalTitle.value = `Service Action: ${action.toUpperCase()}`;
    terminalOutput.value = res.output || res.message;
    await refresh();
  } catch (err: any) {
    alert(err?.data?.statusMessage || `Failed to ${action} service`);
  } finally {
    actionLoading.value = false;
  }
}

async function runSyncDatabase() {
  actionLoading.value = true;
  runningTask.value = 'sync';
  try {
    const res = await $fetch<any>('/api/admin/server/maintenance/sync-db', {
      method: 'POST',
    });
    terminalTitle.value = 'Sync Songlist to Database';
    terminalOutput.value = res.output;
    alert(res.message);
    await refresh();
  } catch (err: any) {
    alert(err?.data?.statusMessage || 'Failed to sync database');
  } finally {
    actionLoading.value = false;
    runningTask.value = null;
  }
}

async function runRecalculateRatings() {
  actionLoading.value = true;
  runningTask.value = 'recalculate';
  try {
    const res = await $fetch<any>('/api/admin/server/maintenance/recalculate', {
      method: 'POST',
    });
    terminalTitle.value = 'Recalculate Modern B50 Potential Ratings';
    terminalOutput.value = res.message;
    alert(res.message);
    await refresh();
  } catch (err: any) {
    alert(err?.data?.statusMessage || 'Failed to recalculate ratings');
  } finally {
    actionLoading.value = false;
    runningTask.value = null;
  }
}

function formatAudit(report: any): string {
  const lines = [`${report.passed ? 'PASSED' : 'FAILED'}: ${report.songs} songs checked`, ''];
  for (const suite of report.suites) {
    lines.push(`[${suite.status}] ${suite.title} (${suite.error_count} errors, ${suite.warning_count} warnings)`);
    lines.push(...suite.errors.map((message: string) => `  ✕ ${message}`));
  }
  lines.push('', `Not checked here: ${report.skipped.join('; ')}`);
  return lines.join('\n');
}

async function runIntegrityAudit() {
  actionLoading.value = true;
  runningTask.value = 'audit';
  terminalTitle.value = 'Chart Integrity Audit';
  terminalOutput.value = 'Auditing…';
  try {
    let state = await $fetch<any>('/api/admin/server/maintenance/audit', { method: 'POST' });
    for (let attempt = 0; state.running && attempt < 100; attempt++) {
      await new Promise((resolve) => setTimeout(resolve, 3000));
      state = await $fetch<any>('/api/admin/server/maintenance/audit');
    }
    if (state.running) terminalOutput.value = 'Still running. Press Run Audit again to collect the result.';
    else terminalOutput.value = state.result ? formatAudit(state.result) : `Audit failed:\n${state.error}`;
  } catch (err: any) {
    terminalOutput.value = '';
    alert(err?.data?.statusMessage || 'Failed to run audit');
  } finally {
    actionLoading.value = false;
    runningTask.value = null;
  }
}

function copyOutput() {
  if (!terminalOutput.value) return;
  navigator.clipboard.writeText(terminalOutput.value);
  alert('Terminal log copied to clipboard!');
}
</script>

