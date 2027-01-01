<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="text-2xl sm:text-3xl font-semibold tracking-tight text-text flex items-center gap-3">
          <span>Link Play Monitor</span>
          <span
            class="text-[11px] px-2 py-0.5 rounded-md font-mono font-semibold border"
            :class="linkPlayOnline
              ? 'bg-ok/15 text-ok border-ok/40'
              : 'bg-byd/15 text-byd border-byd/40'"
          >
            {{ linkPlayOnline ? 'LINK PLAY ONLINE' : 'LINK PLAY OFFLINE' }}
          </span>
        </h1>
        <p class="text-xs sm:text-[13px] text-muted mt-1">
          Live online activity, public matchmaking queue, active rooms, and manual bot/player assignment.
        </p>
      </div>

      <div class="flex items-center gap-2">
        <button
          type="button"
          class="px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer"
          :class="autoRefresh
            ? 'border-ok/40 bg-ok/10 text-ok'
            : 'border-line bg-card-alt text-muted hover:text-text'"
          @click="autoRefresh = !autoRefresh"
        >
          Auto-refresh (4s): {{ autoRefresh ? 'ON' : 'OFF' }}
        </button>
        <button
          type="button"
          :disabled="loading"
          class="px-3.5 py-2 rounded-xl bg-card-alt hover:bg-lav text-xs font-semibold text-text border border-line transition-colors cursor-pointer disabled:opacity-50"
          @click="fetchMonitor"
        >
          {{ loading ? 'Syncing…' : 'Refresh' }}
        </button>
      </div>
    </div>

    <!-- Notice -->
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

    <!-- Summary KPI strip -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <div class="rounded-2xl bg-card border border-line p-4">
        <p class="text-[11px] text-dim font-medium">Online (5m)</p>
        <p class="mt-1 text-2xl font-semibold text-ok tabular-nums">{{ summary.onlineCount }}</p>
      </div>
      <div class="rounded-2xl bg-card border border-line p-4">
        <p class="text-[11px] text-dim font-medium">Searching Queue</p>
        <p class="mt-1 text-2xl font-semibold text-warn tabular-nums">{{ summary.queueCount }}</p>
      </div>
      <div class="rounded-2xl bg-card border border-line p-4">
        <p class="text-[11px] text-dim font-medium">Active Rooms</p>
        <p class="mt-1 text-2xl font-semibold text-text tabular-nums">{{ summary.roomCount }}</p>
      </div>
      <div class="rounded-2xl bg-card border border-line p-4">
        <p class="text-[11px] text-dim font-medium">Players in Rooms</p>
        <p class="mt-1 text-2xl font-semibold text-prs tabular-nums">{{ summary.playersInRooms }}</p>
      </div>
    </div>

    <!-- ==================== SEARCHING QUEUE ==================== -->
    <section class="rounded-2xl bg-card border border-line overflow-hidden">
      <div class="border-b border-line bg-bg/50 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 class="text-sm font-semibold text-text">Public Matchmaking Queue</h2>
          <p class="text-[11px] text-muted">Assign 1–3 bots immediately or pair two waiting real players together.</p>
        </div>
        <div v-if="queue.length >= 2" class="flex items-center gap-2">
          <button
            type="button"
            :disabled="busy || selectedPair.length !== 2"
            class="rounded-lg border border-prs/50 bg-prs/15 px-3 py-1.5 text-xs font-semibold text-prs hover:bg-prs/25 cursor-pointer disabled:opacity-40"
            @click="pairSelectedPlayers"
          >
            Pair Selected ({{ selectedPair.length }}/2)
          </button>
        </div>
      </div>

      <div v-if="!queue.length" class="px-4 py-8 text-center text-xs text-muted">
        No players are currently searching for a Public room.
      </div>
      <div v-else class="divide-y divide-line">
        <div
          v-for="p in queue"
          :key="p.userId"
          class="px-4 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3"
        >
          <div class="flex items-center gap-3 min-w-0">
            <input
              v-if="queue.length >= 2 && !p.assignedRoomCode"
              type="checkbox"
              :checked="selectedPair.includes(p.userId)"
              :disabled="!selectedPair.includes(p.userId) && selectedPair.length >= 2"
              class="h-4 w-4 accent-prs cursor-pointer"
              @change="togglePairSelect(p.userId)"
            />
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <span class="text-sm font-semibold text-text">{{ p.name }}</span>
                <span class="text-[11px] font-mono text-dim">UID {{ p.userId }}</span>
                <span class="text-[11px] font-mono text-prs tabular-nums">PTT {{ p.ratingPtt.toFixed(2) }}</span>
                <span
                  v-if="p.assignedRoomCode"
                  class="rounded bg-ok/15 px-1.5 py-0.5 text-[10px] font-mono font-semibold text-ok"
                >
                  Assigned {{ p.assignedRoomCode }}
                </span>
              </div>
              <p class="text-[11px] text-muted tabular-nums">
                Waiting {{ p.waitSec }}s · Match attempts: {{ p.matchTimes }}
              </p>
            </div>
          </div>

          <div v-if="!p.assignedRoomCode" class="flex flex-wrap items-center gap-2 shrink-0">
            <select
              v-model.number="assignBotChoice[p.userId]"
              class="rounded-lg border border-line bg-bg px-2.5 py-1.5 text-xs text-text focus:outline-none focus:border-prs"
            >
              <option :value="0">Random bot(s)</option>
              <option v-for="b in availableBots" :key="b.userId" :value="b.userId">
                {{ b.name }} ({{ b.skillTier }} · {{ b.ratingPtt.toFixed(2) }})
              </option>
            </select>
            <button
              type="button"
              :disabled="busy"
              class="rounded-lg border border-warn/50 bg-warn/15 px-3 py-1.5 text-xs font-semibold text-warn hover:bg-warn/25 cursor-pointer disabled:opacity-40"
              @click="assignBotsToPlayer(p.userId)"
            >
              Assign Bot Now
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- ==================== ACTIVE ROOMS ==================== -->
    <section class="rounded-2xl bg-card border border-line overflow-hidden">
      <div class="border-b border-line bg-bg/50 px-4 py-3">
        <h2 class="text-sm font-semibold text-text">Active Link Play Rooms ({{ rooms.length }})</h2>
        <p class="text-[11px] text-muted">Inspect live room states and optionally add a bot to open slots (&lt; 4 players).</p>
      </div>

      <div v-if="!rooms.length" class="px-4 py-8 text-center text-xs text-muted">
        No active Link Play rooms right now.
      </div>
      <div v-else class="grid grid-cols-1 xl:grid-cols-2 gap-4 p-4">
        <div
          v-for="room in rooms"
          :key="room.roomCode"
          class="rounded-xl border border-line bg-bg/60 p-4 space-y-3"
        >
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="font-mono text-sm font-semibold text-text">{{ room.roomCode }}</span>
              <span class="rounded bg-card-alt border border-line px-2 py-0.5 text-[10px] font-semibold text-muted">
                {{ room.stateLabel }}
              </span>
              <span v-if="room.isPublic" class="rounded bg-prs/15 px-1.5 py-0.5 text-[10px] font-semibold text-prs">
                Public
              </span>
            </div>
            <span class="text-[11px] font-mono text-dim tabular-nums">{{ room.players.length }} / 4</span>
          </div>

          <div class="space-y-1.5">
            <div
              v-for="pl in room.players"
              :key="pl.playerId"
              class="flex items-center justify-between rounded-lg bg-card border border-line/70 px-3 py-1.5 text-xs"
            >
              <div class="flex items-center gap-2 min-w-0">
                <span class="h-2 w-2 rounded-full shrink-0" :class="pl.isOnline ? 'bg-ok' : 'bg-dim'" />
                <span class="font-medium text-text truncate">{{ pl.name }}</span>
                <span
                  v-if="pl.isBot"
                  class="rounded bg-warn/15 px-1.5 py-0.5 text-[10px] font-semibold text-warn"
                >
                  BOT
                </span>
                <span
                  v-if="pl.isHost"
                  class="rounded bg-prs/15 px-1.5 py-0.5 text-[10px] font-semibold text-prs"
                >
                  HOST
                </span>
              </div>
              <div class="flex items-center gap-3 font-mono tabular-nums text-[11px] text-muted shrink-0">
                <span>{{ pl.ratingPtt.toFixed(2) }}</span>
                <span v-if="room.isPlaying || pl.score > 0" class="text-text">{{ pl.score.toLocaleString() }}</span>
              </div>
            </div>
          </div>

          <div v-if="room.canAddBot" class="flex items-center gap-2 pt-2 border-t border-line/70">
            <select
              v-model.number="roomBotChoice[room.roomCode]"
              class="flex-1 rounded-lg border border-line bg-card px-2 py-1 text-xs text-text focus:outline-none focus:border-prs"
            >
              <option :value="0">Random bot</option>
              <option v-for="b in availableBots" :key="b.userId" :value="b.userId">
                {{ b.name }} ({{ b.skillTier }} · {{ b.ratingPtt.toFixed(2) }})
              </option>
            </select>
            <button
              type="button"
              :disabled="busy"
              class="rounded-lg border border-ok/40 bg-ok/10 px-3 py-1 text-xs font-semibold text-ok hover:bg-ok/20 cursor-pointer disabled:opacity-40"
              @click="addBotToRoom(room.roomCode)"
            >
              + Add Bot
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- ==================== ONLINE PLAYERS ==================== -->
    <section class="rounded-2xl bg-card border border-line overflow-hidden">
      <div class="border-b border-line bg-bg/50 px-4 py-3">
        <h2 class="text-sm font-semibold text-text">Recently Online Players (last 5 min)</h2>
        <p class="text-[11px] text-muted">Authenticated real player requests seen in memory (bots excluded).</p>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="border-b border-line bg-bg/40 text-[11px] text-dim">
            <tr>
              <th class="px-4 py-2.5 font-medium">Player</th>
              <th class="px-4 py-2.5 font-medium">Status</th>
              <th class="px-4 py-2.5 font-medium text-right">PTT</th>
              <th class="px-4 py-2.5 font-medium">Last Song</th>
              <th class="px-4 py-2.5 font-medium">Last Endpoint</th>
              <th class="px-4 py-2.5 font-medium text-right">Idle</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-line">
            <tr v-if="!onlineUsers.length">
              <td colspan="6" class="px-4 py-8 text-center text-muted">
                No online player activity detected in the last 5 minutes.
              </td>
            </tr>
            <tr v-for="u in onlineUsers" :key="u.userId" class="hover:bg-card-alt/40">
              <td class="px-4 py-2.5 whitespace-nowrap">
                <span class="font-semibold text-text">{{ u.name }}</span>
                <span class="ml-2 font-mono text-[11px] text-dim">UID {{ u.userId }}</span>
              </td>
              <td class="px-4 py-2.5 whitespace-nowrap">
                <span
                  class="rounded px-2 py-0.5 text-[10px] font-semibold"
                  :class="u.status === 'searching'
                    ? 'bg-warn/15 text-warn'
                    : u.status === 'in_room'
                      ? 'bg-prs/15 text-prs'
                      : 'bg-ok/15 text-ok'"
                >
                  {{ u.status === 'searching' ? 'Searching' : u.status === 'in_room' ? 'In Room' : 'Online' }}
                </span>
              </td>
              <td class="px-4 py-2.5 text-right font-mono tabular-nums text-text">
                {{ u.ratingPtt.toFixed(2) }}
              </td>
              <td class="px-4 py-2.5 text-muted max-w-[160px] truncate">{{ u.lastSongId || '—' }}</td>
              <td class="px-4 py-2.5 font-mono text-[11px] text-dim max-w-[200px] truncate">{{ u.lastEndpoint || '—' }}</td>
              <td class="px-4 py-2.5 text-right font-mono tabular-nums text-muted">{{ u.idleSec }}s ago</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue';

definePageMeta({ layout: 'admin', middleware: 'admin' });

interface QueuePlayer {
  userId: number;
  name: string;
  ratingPtt: number;
  waitSec: number;
  matchTimes: number;
  assignedRoomCode: string;
}

interface RoomPlayer {
  playerId: number;
  name: string;
  isHost: boolean;
  isOnline: boolean;
  isBot: boolean;
  ratingPtt: number;
  characterId: number;
  state: number;
  score: number;
}

interface RoomRow {
  roomId: number;
  roomCode: string;
  state: number;
  stateLabel: string;
  isPublic: boolean;
  isPlaying: boolean;
  canAddBot: boolean;
  songIdx: number;
  players: RoomPlayer[];
}

interface OnlineUser {
  userId: number;
  name: string;
  ratingPtt: number;
  lastSongId: string;
  lastEndpoint: string;
  idleSec: number;
  status: 'online' | 'searching' | 'in_room';
}

interface BotOption {
  userId: number;
  name: string;
  ratingPtt: number;
  skillTier: string;
}

const loading = ref(false);
const busy = ref(false);
const autoRefresh = ref(true);
const linkPlayOnline = ref(true);
const notice = ref<{ kind: 'ok' | 'error'; text: string } | null>(null);

const summary = ref({ onlineCount: 0, queueCount: 0, roomCount: 0, playersInRooms: 0 });
const queue = ref<QueuePlayer[]>([]);
const rooms = ref<RoomRow[]>([]);
const onlineUsers = ref<OnlineUser[]>([]);
const availableBots = ref<BotOption[]>([]);

const assignBotChoice = reactive<Record<number, number>>({});
const roomBotChoice = reactive<Record<string, number>>({});
const selectedPair = ref<number[]>([]);

let timer: ReturnType<typeof setInterval> | null = null;

function showNotice(kind: 'ok' | 'error', text: string) {
  notice.value = { kind, text };
}

function errMsg(e: any): string {
  return e?.data?.message || e?.data?.statusMessage || e?.message || 'Request failed.';
}

async function fetchMonitor() {
  loading.value = true;
  try {
    const res = await $fetch<{ success: boolean; data: any }>('/api/admin/server/linkplay/monitor');
    const d = res.data;
    linkPlayOnline.value = Boolean(d.linkPlayOnline);
    summary.value = d.summary || summary.value;
    queue.value = d.queue || [];
    rooms.value = d.rooms || [];
    onlineUsers.value = d.onlineUsers || [];
    availableBots.value = d.availableBots || [];

    // Prune stale pair selections when players leave queue
    const activeIds = new Set(queue.value.filter((q) => !q.assignedRoomCode).map((q) => q.userId));
    selectedPair.value = selectedPair.value.filter((id) => activeIds.has(id));
  } catch (e) {
    showNotice('error', errMsg(e));
  } finally {
    loading.value = false;
  }
}

function togglePairSelect(userId: number) {
  const idx = selectedPair.value.indexOf(userId);
  if (idx !== -1) {
    selectedPair.value.splice(idx, 1);
  } else if (selectedPair.value.length < 2) {
    selectedPair.value.push(userId);
  }
}

async function assignBotsToPlayer(userId: number) {
  busy.value = true;
  try {
    const chosen = assignBotChoice[userId] || 0;
    const body = chosen > 0 ? { user_id: userId, bot_user_ids: [chosen] } : { user_id: userId };
    const res = await $fetch<{ success: boolean; data: { roomCode: string } }>(
      '/api/admin/server/linkplay/assign-bots',
      { method: 'POST', body }
    );
    showNotice('ok', `Assigned bot(s) to UID ${userId} in room ${res.data.roomCode}.`);
    await fetchMonitor();
  } catch (e) {
    showNotice('error', errMsg(e));
  } finally {
    busy.value = false;
  }
}

async function pairSelectedPlayers() {
  if (selectedPair.value.length !== 2) return;
  busy.value = true;
  try {
    const [a, b] = selectedPair.value;
    const res = await $fetch<{ success: boolean; data: { roomCode: string } }>(
      '/api/admin/server/linkplay/pair',
      { method: 'POST', body: { user_id_a: a, user_id_b: b } }
    );
    selectedPair.value = [];
    showNotice('ok', `Paired UID ${a} and UID ${b} into room ${res.data.roomCode}.`);
    await fetchMonitor();
  } catch (e) {
    showNotice('error', errMsg(e));
  } finally {
    busy.value = false;
  }
}

async function addBotToRoom(roomCode: string) {
  busy.value = true;
  try {
    const chosen = roomBotChoice[roomCode] || 0;
    const body = chosen > 0 ? { room_code: roomCode, bot_user_id: chosen } : { room_code: roomCode };
    const res = await $fetch<{ success: boolean; data: { botName: string; roomCode: string } }>(
      '/api/admin/server/linkplay/add-bot',
      { method: 'POST', body }
    );
    showNotice('ok', `Added ${res.data.botName} to room ${res.data.roomCode}.`);
    await fetchMonitor();
  } catch (e) {
    showNotice('error', errMsg(e));
  } finally {
    busy.value = false;
  }
}

onMounted(() => {
  fetchMonitor();
  timer = setInterval(() => {
    if (autoRefresh.value && !busy.value) {
      fetchMonitor();
    }
  }, 4000);
});

onUnmounted(() => {
  if (timer) clearInterval(timer);
});
</script>
