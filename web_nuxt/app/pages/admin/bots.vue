<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="text-2xl sm:text-3xl font-semibold tracking-tight text-text">
          Bots & Runtime Config
        </h1>
        <p class="text-xs sm:text-[13px] text-muted mt-1">
          Manage active bot accounts, tune skill tiers, and edit whitelisted <code>config_manager.py</code> settings live without restarting.
        </p>
      </div>

      <div class="flex items-center gap-2">
        <button
          type="button"
          :disabled="loading"
          class="px-3.5 py-2 rounded-xl bg-card-alt hover:bg-lav text-xs font-semibold text-text border border-line transition-colors cursor-pointer disabled:opacity-50"
          @click="refreshAll"
        >
          {{ loading ? 'Refreshing…' : 'Refresh' }}
        </button>
      </div>
    </div>

    <!-- Status Notice -->
    <div
      v-if="notice"
      class="rounded-xl border px-4 py-2.5 text-xs font-medium flex items-center justify-between gap-3"
      :class="notice.kind === 'error'
        ? 'border-byd/40 bg-byd/10 text-byd'
        : 'border-prs/40 bg-prs/10 text-prs'"
    >
      <span>{{ notice.text }}</span>
      <button type="button" class="opacity-75 hover:opacity-100 cursor-pointer" @click="notice = null">Dismiss</button>
    </div>

    <!-- Tabs -->
    <div class="flex items-center gap-2 border-b border-line pb-2">
      <button
        type="button"
        class="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
        :class="activeTab === 'bots' ? 'bg-card-alt text-text border border-line' : 'text-muted hover:text-text'"
        @click="activeTab = 'bots'"
      >
        Bot List ({{ summary.total }})
      </button>
      <button
        type="button"
        class="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
        :class="activeTab === 'config' ? 'bg-card-alt text-text border border-line' : 'text-muted hover:text-text'"
        @click="activeTab = 'config'"
      >
        Whitelisted Config
        <span v-if="dirtyCount > 0" class="ml-1.5 rounded bg-warn/20 px-1.5 py-0.5 text-[10px] text-warn tabular-nums">
          {{ dirtyCount }}
        </span>
      </button>
    </div>

    <!-- ==================== TAB 1: BOT LIST ==================== -->
    <div v-if="activeTab === 'bots'" class="space-y-4">
      <!-- Summary strip -->
      <div class="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div class="rounded-2xl bg-card border border-line p-4">
          <p class="text-[11px] text-dim font-medium">Total Bots</p>
          <p class="mt-1 text-2xl font-semibold text-text tabular-nums">{{ summary.total }}</p>
        </div>
        <div class="rounded-2xl bg-card border border-line p-4">
          <p class="text-[11px] text-dim font-medium">Active</p>
          <p class="mt-1 text-2xl font-semibold text-ok tabular-nums">{{ summary.active }}</p>
        </div>
        <div class="rounded-2xl bg-card border border-line p-4">
          <p class="text-[11px] text-dim font-medium">Inactive</p>
          <p class="mt-1 text-2xl font-semibold text-muted tabular-nums">{{ summary.inactive }}</p>
        </div>
        <div class="rounded-2xl bg-card border border-line p-4">
          <p class="text-[11px] text-dim font-medium">Pro Tier</p>
          <p class="mt-1 text-2xl font-semibold text-byd tabular-nums">{{ summary.byTier?.pro?.total ?? 0 }}</p>
        </div>
        <div class="rounded-2xl bg-card border border-line p-4 col-span-2 lg:col-span-1">
          <p class="text-[11px] text-dim font-medium">Bot Scores</p>
          <p class="mt-1 text-2xl font-semibold text-text tabular-nums">{{ summary.totalScores }}</p>
        </div>
      </div>

      <!-- Controls & filters -->
      <div class="rounded-2xl bg-card border border-line p-4 flex flex-col lg:flex-row lg:items-center gap-3">
        <div class="flex flex-1 flex-wrap items-center gap-2">
          <input
            v-model="search"
            type="text"
            placeholder="Search name or UID…"
            class="w-full sm:w-52 rounded-lg border border-line bg-bg px-3 py-1.5 text-xs text-text placeholder:text-dim focus:outline-none focus:border-prs"
            @keyup.enter="applyFilters"
          />
          <select
            v-model="tierFilter"
            class="rounded-lg border border-line bg-bg px-2.5 py-1.5 text-xs text-text focus:outline-none focus:border-prs"
            @change="applyFilters"
          >
            <option value="">All tiers</option>
            <option v-for="t in tierList" :key="t" :value="t">{{ tierLabel(t) }}</option>
          </select>
          <select
            v-model="activeFilter"
            class="rounded-lg border border-line bg-bg px-2.5 py-1.5 text-xs text-text focus:outline-none focus:border-prs"
            @change="applyFilters"
          >
            <option value="">All status</option>
            <option value="1">Active only</option>
            <option value="0">Inactive only</option>
          </select>
          <button
            type="button"
            class="rounded-lg border border-line bg-card-alt px-3 py-1.5 text-xs font-medium text-text hover:bg-lav cursor-pointer"
            @click="applyFilters"
          >
            Filter
          </button>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            :disabled="actionBusy"
            class="rounded-lg border border-ok/40 bg-ok/10 px-3 py-1.5 text-xs font-semibold text-ok hover:bg-ok/20 cursor-pointer disabled:opacity-50"
            @click="bulkSetActive(true)"
          >
            Enable All
          </button>
          <button
            type="button"
            :disabled="actionBusy"
            class="rounded-lg border border-byd/40 bg-byd/10 px-3 py-1.5 text-xs font-semibold text-byd hover:bg-byd/20 cursor-pointer disabled:opacity-50"
            @click="bulkSetActive(false)"
          >
            Disable All
          </button>
          <button
            type="button"
            :disabled="actionBusy"
            class="rounded-lg border border-line bg-card-alt px-3 py-1.5 text-xs font-semibold text-text hover:bg-lav cursor-pointer disabled:opacity-50"
            @click="runSeed"
          >
            Seed Pool
          </button>
          <button
            type="button"
            :disabled="actionBusy"
            class="rounded-lg border border-prs/40 bg-prs/15 px-3 py-1.5 text-xs font-semibold text-prs hover:bg-prs/25 cursor-pointer disabled:opacity-50"
            @click="runTick"
          >
            Run Tick Now
          </button>
        </div>
      </div>

      <!-- Table -->
      <div class="rounded-2xl bg-card border border-line overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="border-b border-line bg-bg/60 text-[11px] text-dim">
              <tr>
                <th class="px-4 py-2.5 font-medium">Status</th>
                <th class="px-4 py-2.5 font-medium">Bot</th>
                <th class="px-4 py-2.5 font-medium text-right">B50 PTT</th>
                <th class="px-4 py-2.5 font-medium">Skill Tier</th>
                <th class="px-4 py-2.5 font-medium">Target PTT</th>
                <th class="px-4 py-2.5 font-medium text-center">Session</th>
                <th class="px-4 py-2.5 font-medium">Last Song</th>
                <th class="px-4 py-2.5 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-line">
              <tr v-if="!bots.length && !loading">
                <td colspan="8" class="px-4 py-8 text-center text-muted">
                  No bots match the current filter.
                </td>
              </tr>
              <tr
                v-for="bot in bots"
                :key="bot.userId"
                class="hover:bg-card-alt/50 transition-colors"
                :class="bot.isActive ? '' : 'opacity-60'"
              >
                <td class="px-4 py-2.5 whitespace-nowrap">
                  <button
                    type="button"
                    role="switch"
                    :aria-checked="bot.isActive"
                    :disabled="savingBotId === bot.userId"
                    class="inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors cursor-pointer disabled:opacity-50"
                    :class="bot.isActive ? 'bg-ok/25 border-ok/60 justify-end' : 'bg-bg border-line justify-start'"
                    @click="toggleBotActive(bot)"
                  >
                    <span
                      class="mx-0.5 h-3.5 w-3.5 rounded-full transition-colors"
                      :class="bot.isActive ? 'bg-ok' : 'bg-dim'"
                    />
                  </button>
                </td>
                <td class="px-4 py-2.5 whitespace-nowrap">
                  <div class="font-semibold text-text">{{ bot.name }}</div>
                  <div class="text-[11px] font-mono text-dim">UID {{ bot.userId }}</div>
                </td>
                <td class="px-4 py-2.5 whitespace-nowrap text-right font-mono tabular-nums text-text">
                  {{ bot.ratingPtt.toFixed(2) }}
                </td>
                <td class="px-4 py-2.5 whitespace-nowrap">
                  <select
                    v-model="botDrafts[bot.userId].skillTier"
                    class="rounded-md border border-line bg-bg px-2 py-1 text-xs text-text focus:outline-none focus:border-prs"
                    @change="onDraftTierChange(bot.userId)"
                  >
                    <option v-for="t in tierList" :key="t" :value="t">{{ tierLabel(t) }}</option>
                  </select>
                </td>
                <td class="px-4 py-2.5 whitespace-nowrap">
                  <input
                    v-model.number="botDrafts[bot.userId].targetPtt"
                    type="number"
                    min="1"
                    max="14"
                    step="0.05"
                    class="w-20 rounded-md border border-line bg-bg px-2 py-1 text-xs font-mono tabular-nums text-text focus:outline-none focus:border-prs"
                  />
                </td>
                <td class="px-4 py-2.5 whitespace-nowrap text-center font-mono tabular-nums text-muted">
                  {{ bot.playsToday }} / {{ bot.dailyQuota }}
                </td>
                <td class="px-4 py-2.5 whitespace-nowrap text-muted max-w-[160px] truncate">
                  {{ bot.lastSongId || '—' }}
                </td>
                <td class="px-4 py-2.5 whitespace-nowrap text-right">
                  <button
                    type="button"
                    :disabled="savingBotId === bot.userId || !isBotDirty(bot)"
                    class="rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-default"
                    :class="isBotDirty(bot)
                      ? 'border-prs/50 bg-prs/15 text-prs hover:bg-prs/25'
                      : 'border-line bg-bg text-dim'"
                    @click="saveBotChanges(bot)"
                  >
                    {{ savingBotId === bot.userId ? 'Saving…' : 'Save' }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div class="flex items-center justify-between border-t border-line px-4 py-2.5 text-xs text-muted">
          <span class="tabular-nums">
            Showing {{ filteredTotal === 0 ? 0 : offset + 1 }}–{{ Math.min(offset + limit, filteredTotal) }} of {{ filteredTotal }}
          </span>
          <div class="flex items-center gap-2">
            <button
              type="button"
              :disabled="offset === 0 || loading"
              class="rounded-md border border-line bg-bg px-2.5 py-1 hover:bg-card-alt cursor-pointer disabled:opacity-40"
              @click="prevPage"
            >
              Prev
            </button>
            <button
              type="button"
              :disabled="offset + limit >= filteredTotal || loading"
              class="rounded-md border border-line bg-bg px-2.5 py-1 hover:bg-card-alt cursor-pointer disabled:opacity-40"
              @click="nextPage"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ==================== TAB 2: WHITELISTED CONFIG ==================== -->
    <div v-else class="space-y-4">
      <div class="rounded-2xl border border-line bg-card p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <p class="text-xs text-muted">
          Only safe, non-secret runtime settings from <code class="text-text">core/config_manager.py</code> are exposed here.
          Secrets, keys, TLS paths, ports, and API prefixes remain locked inside server config. Changes apply live without restarting.
        </p>
        <div class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            :disabled="configBusy"
            class="rounded-lg border border-line bg-card-alt px-3 py-1.5 text-xs font-semibold text-muted hover:text-text cursor-pointer disabled:opacity-50"
            @click="resetAllConfig"
          >
            Reset All Defaults
          </button>
          <button
            type="button"
            :disabled="configBusy || dirtyCount === 0"
            class="rounded-lg border border-prs/50 bg-prs/20 px-3.5 py-1.5 text-xs font-semibold text-prs hover:bg-prs/30 cursor-pointer disabled:opacity-40"
            @click="saveConfigChanges"
          >
            {{ configBusy ? 'Saving…' : `Save Changes (${dirtyCount})` }}
          </button>
        </div>
      </div>

      <div
        v-for="group in configGroups"
        :key="group.id"
        class="rounded-2xl border border-line bg-card overflow-hidden"
      >
        <div class="border-b border-line bg-bg/50 px-4 py-2.5 flex items-center justify-between">
          <h2 class="text-xs font-semibold text-text">{{ group.label }}</h2>
          <span class="text-[11px] text-dim tabular-nums">
            {{ itemsForGroup(group.id).length }} settings
          </span>
        </div>

        <div class="divide-y divide-line">
          <div
            v-for="item in itemsForGroup(group.id)"
            :key="item.key"
            class="px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
          >
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-xs font-semibold text-text">{{ item.label }}</span>
                <code class="text-[11px] text-dim">{{ item.key }}</code>
                <span
                  v-if="item.isOverride"
                  class="rounded bg-warn/15 px-1.5 py-0.5 text-[10px] font-semibold text-warn"
                >
                  Override
                </span>
                <span
                  v-if="isConfigDirty(item)"
                  class="rounded bg-prs/15 px-1.5 py-0.5 text-[10px] font-semibold text-prs"
                >
                  Unsaved
                </span>
              </div>
              <p class="mt-0.5 text-[11px] text-muted">
                {{ item.description }}
                <span class="text-dim ml-1">
                  (default: {{ String(item.defaultValue) }}<template v-if="item.min !== undefined">, range: {{ item.min }}–{{ item.max }}</template>)
                </span>
              </p>
            </div>

            <div class="flex items-center gap-2 shrink-0">
              <button
                v-if="item.type === 'bool'"
                type="button"
                role="switch"
                :aria-checked="Boolean(configDrafts[item.key])"
                class="inline-flex h-6 w-11 items-center rounded-full border transition-colors cursor-pointer"
                :class="configDrafts[item.key] ? 'bg-prs/25 border-prs/60 justify-end' : 'bg-bg border-line justify-start'"
                @click="configDrafts[item.key] = !configDrafts[item.key]"
              >
                <span
                  class="mx-0.5 h-4 w-4 rounded-full transition-colors"
                  :class="configDrafts[item.key] ? 'bg-prs' : 'bg-dim'"
                />
              </button>
              <input
                v-else
                v-model.number="configDrafts[item.key]"
                type="number"
                :min="item.min"
                :max="item.max"
                :step="item.type === 'float' ? 0.05 : 1"
                class="w-28 rounded-lg border border-line bg-bg px-2.5 py-1.5 text-xs font-mono tabular-nums text-text text-right focus:outline-none focus:border-prs"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';

definePageMeta({ layout: 'admin', middleware: 'admin' });

interface BotRow {
  userId: number;
  name: string;
  ratingPtt: number;
  skillTier: string;
  targetPtt: number;
  isActive: boolean;
  playsToday: number;
  dailyQuota: number;
  lastPlayDate: string;
  nextPlayTs: number;
  lastPlayedMs: number;
  lastSongId: string;
}

interface BotSummary {
  total: number;
  active: number;
  inactive: number;
  totalScores: number;
  byTier: Record<string, { total: number; active: number; pttRange: number[] }>;
}

interface ConfigGroup {
  id: string;
  label: string;
}

interface ConfigItem {
  key: string;
  group: string;
  type: 'bool' | 'int' | 'float';
  label: string;
  description: string;
  min?: number;
  max?: number;
  value: boolean | number;
  defaultValue: boolean | number;
  isOverride: boolean;
  updatedAt: number;
}

const activeTab = ref<'bots' | 'config'>('bots');
const loading = ref(false);
const actionBusy = ref(false);
const configBusy = ref(false);
const savingBotId = ref<number | null>(null);
const notice = ref<{ kind: 'ok' | 'error'; text: string } | null>(null);

const bots = ref<BotRow[]>([]);
const botDrafts = reactive<Record<number, { skillTier: string; targetPtt: number }>>({});
const tierList = ref<string[]>(['beginner', 'low', 'mid', 'mid_high', 'pro']);
const summary = ref<BotSummary>({ total: 0, active: 0, inactive: 0, totalScores: 0, byTier: {} });
const filteredTotal = ref(0);
const limit = ref(50);
const offset = ref(0);
const search = ref('');
const tierFilter = ref('');
const activeFilter = ref('');

const configGroups = ref<ConfigGroup[]>([]);
const configItems = ref<ConfigItem[]>([]);
const configDrafts = reactive<Record<string, boolean | number>>({});

const tierLabels: Record<string, string> = {
  beginner: 'Beginner',
  low: 'Low',
  mid: 'Mid',
  mid_high: 'Mid-High',
  pro: 'Pro',
};

function tierLabel(t: string): string {
  return tierLabels[t] || t;
}

function showNotice(kind: 'ok' | 'error', text: string) {
  notice.value = { kind, text };
}

function errMsg(e: any): string {
  return e?.data?.message || e?.data?.statusMessage || e?.message || 'Request failed.';
}

async function fetchBots() {
  loading.value = true;
  try {
    const res = await $fetch<{ success: boolean; data: any }>('/api/admin/server/bots', {
      query: {
        q: search.value.trim() || undefined,
        tier: tierFilter.value || undefined,
        active: activeFilter.value || undefined,
        limit: limit.value,
        offset: offset.value,
      },
    });
    const d = res.data;
    bots.value = d.items || [];
    filteredTotal.value = d.filteredTotal || 0;
    summary.value = d.summary || summary.value;
    if (Array.isArray(d.tiers) && d.tiers.length) {
      tierList.value = d.tiers;
    }
    for (const bot of bots.value) {
      botDrafts[bot.userId] = { skillTier: bot.skillTier, targetPtt: bot.targetPtt };
    }
  } catch (e) {
    showNotice('error', errMsg(e));
  } finally {
    loading.value = false;
  }
}

async function fetchConfig() {
  try {
    const res = await $fetch<{ success: boolean; data: { groups: ConfigGroup[]; items: ConfigItem[] } }>(
      '/api/admin/server/bots/config'
    );
    configGroups.value = res.data.groups || [];
    configItems.value = res.data.items || [];
    for (const item of configItems.value) {
      configDrafts[item.key] = item.value;
    }
  } catch (e) {
    showNotice('error', errMsg(e));
  }
}

async function refreshAll() {
  await Promise.all([fetchBots(), fetchConfig()]);
}

function applyFilters() {
  offset.value = 0;
  fetchBots();
}

function prevPage() {
  offset.value = Math.max(0, offset.value - limit.value);
  fetchBots();
}

function nextPage() {
  offset.value = offset.value + limit.value;
  fetchBots();
}

function isBotDirty(bot: BotRow): boolean {
  const draft = botDrafts[bot.userId];
  if (!draft) return false;
  return draft.skillTier !== bot.skillTier || Math.abs(Number(draft.targetPtt) - bot.targetPtt) > 0.001;
}

function onDraftTierChange(userId: number) {
  const draft = botDrafts[userId];
  const range = summary.value.byTier?.[draft?.skillTier]?.pttRange;
  if (draft && Array.isArray(range) && range.length === 2) {
    draft.targetPtt = Number(((range[0] + range[1]) / 2).toFixed(2));
  }
}

async function toggleBotActive(bot: BotRow) {
  savingBotId.value = bot.userId;
  try {
    const nextActive = !bot.isActive;
    const res = await $fetch<{ success: boolean; data: BotRow }>(`/api/admin/server/bots/${bot.userId}`, {
      method: 'PATCH',
      body: { is_active: nextActive },
    });
    const idx = bots.value.findIndex((b) => b.userId === bot.userId);
    if (idx !== -1) bots.value[idx] = res.data;
    showNotice('ok', `${bot.name} is now ${nextActive ? 'active' : 'inactive'}.`);
    await fetchBots();
  } catch (e) {
    showNotice('error', errMsg(e));
  } finally {
    savingBotId.value = null;
  }
}

async function saveBotChanges(bot: BotRow) {
  const draft = botDrafts[bot.userId];
  if (!draft) return;
  savingBotId.value = bot.userId;
  try {
    const res = await $fetch<{ success: boolean; data: BotRow }>(`/api/admin/server/bots/${bot.userId}`, {
      method: 'PATCH',
      body: {
        skill_tier: draft.skillTier,
        target_ptt: Number(draft.targetPtt),
      },
    });
    const idx = bots.value.findIndex((b) => b.userId === bot.userId);
    if (idx !== -1) {
      bots.value[idx] = res.data;
      botDrafts[bot.userId] = { skillTier: res.data.skillTier, targetPtt: res.data.targetPtt };
    }
    showNotice('ok', `Updated ${bot.name}: ${tierLabel(res.data.skillTier)} (target PTT ${res.data.targetPtt.toFixed(2)}).`);
  } catch (e) {
    showNotice('error', errMsg(e));
  } finally {
    savingBotId.value = null;
  }
}

async function bulkSetActive(isActive: boolean) {
  actionBusy.value = true;
  try {
    const res = await $fetch<{ success: boolean; data: { updated: number } }>('/api/admin/server/bots/bulk-active', {
      method: 'POST',
      body: { is_active: isActive },
    });
    showNotice('ok', `${isActive ? 'Enabled' : 'Disabled'} ${res.data.updated} bot(s).`);
    await fetchBots();
  } catch (e) {
    showNotice('error', errMsg(e));
  } finally {
    actionBusy.value = false;
  }
}

async function runSeed() {
  actionBusy.value = true;
  try {
    const res = await $fetch<{ success: boolean; data: { created: number; total: number } }>('/api/admin/server/bots/seed', {
      method: 'POST',
      body: {},
    });
    showNotice('ok', `Seed complete: created ${res.data.created} new bot(s), total ${res.data.total}.`);
    await fetchBots();
  } catch (e) {
    showNotice('error', errMsg(e));
  } finally {
    actionBusy.value = false;
  }
}

async function runTick() {
  actionBusy.value = true;
  try {
    const res = await $fetch<{ success: boolean; data: { played: number; improved: number; reset: number } }>('/api/admin/server/bots/tick', {
      method: 'POST',
    });
    showNotice('ok', `Tick complete: played ${res.data.played}, improved ${res.data.improved}, reset ${res.data.reset}.`);
    await fetchBots();
  } catch (e) {
    showNotice('error', errMsg(e));
  } finally {
    actionBusy.value = false;
  }
}

function itemsForGroup(groupId: string): ConfigItem[] {
  return configItems.value.filter((i) => i.group === groupId);
}

function isConfigDirty(item: ConfigItem): boolean {
  return configDrafts[item.key] !== item.value;
}

const dirtyUpdates = computed(() => {
  const out: Record<string, boolean | number> = {};
  for (const item of configItems.value) {
    const val = configDrafts[item.key];
    if (val !== item.value) {
      out[item.key] = val;
    }
  }
  return out;
});

const dirtyCount = computed(() => Object.keys(dirtyUpdates.value).length);

async function saveConfigChanges() {
  if (dirtyCount.value === 0) return;
  configBusy.value = true;
  try {
    const res = await $fetch<{ success: boolean; data: { groups: ConfigGroup[]; items: ConfigItem[] } }>(
      '/api/admin/server/bots/config',
      { method: 'PATCH', body: { updates: dirtyUpdates.value } }
    );
    configGroups.value = res.data.groups || [];
    configItems.value = res.data.items || [];
    for (const item of configItems.value) {
      configDrafts[item.key] = item.value;
    }
    showNotice('ok', 'Whitelisted settings saved and applied live.');
  } catch (e) {
    showNotice('error', errMsg(e));
  } finally {
    configBusy.value = false;
  }
}

async function resetAllConfig() {
  configBusy.value = true;
  try {
    const res = await $fetch<{ success: boolean; data: { groups: ConfigGroup[]; items: ConfigItem[] } }>(
      '/api/admin/server/bots/config-reset',
      { method: 'POST', body: {} }
    );
    configGroups.value = res.data.groups || [];
    configItems.value = res.data.items || [];
    for (const item of configItems.value) {
      configDrafts[item.key] = item.value;
    }
    showNotice('ok', 'All whitelisted settings reset to defaults.');
  } catch (e) {
    showNotice('error', errMsg(e));
  } finally {
    configBusy.value = false;
  }
}

onMounted(() => {
  refreshAll();
});
</script>
