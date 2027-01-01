<template>
  <div class="space-y-6">
    <AdminLoadError :errors="[error]" />
    <header class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
      <h1 class="text-xl font-semibold">Players</h1>
      <p class="text-sm text-muted">
        <span class="tabular-nums text-text">{{ totalCount }}</span> registered ·
        <span class="tabular-nums text-text">{{ activeCount }}</span> active ·
        <span class="tabular-nums" :class="bannedCount ? 'text-byd' : 'text-text'">{{ bannedCount }}</span> banned ·
        average potential <span class="tabular-nums text-text">{{ avgPtt }}</span>
      </p>
    </header>

    <div class="flex flex-wrap items-center gap-2 text-[13px]">
      <input
        v-model="searchQuery"
        type="search"
        placeholder="Name, user code, UID, or email"
        class="min-w-[14rem] flex-1 rounded-lg bg-card px-3 py-2 placeholder-dim focus:outline-none focus:ring-2 focus:ring-lav"
      />
      <select v-model="filterStatus" aria-label="Status" class="rounded-lg bg-card px-2 py-2">
        <option value="all">All accounts</option>
        <option value="active">Active</option>
        <option value="banned">Banned</option>
      </select>
      <select v-model="sortBy" aria-label="Sort" class="rounded-lg bg-card px-2 py-2">
        <option value="uuid_asc">UID, lowest first</option>
        <option value="uuid_desc">UID, highest first</option>
        <option value="rank">World rank</option>
        <option value="ptt_desc">Potential, highest first</option>
        <option value="ptt_asc">Potential, lowest first</option>
        <option value="name_asc">Name A–Z</option>
        <option value="name_desc">Name Z–A</option>
      </select>
      <select v-model="clearDiff" aria-label="Clear counts for difficulty" class="rounded-lg bg-card px-2 py-2">
        <option value="all">Clears: all</option>
        <option v-for="d in ['pst', 'prs', 'ftr', 'byd', 'etr']" :key="d" :value="d">Clears: {{ d.toUpperCase() }}</option>
      </select>
      <button type="button" class="rounded-lg border border-line px-3 py-2 hover:bg-card disabled:opacity-50" :disabled="pending" @click="() => refresh()">
        {{ pending ? 'Refreshing…' : 'Refresh' }}
      </button>
    </div>

    <div class="border-y border-line">
      <div class="hidden text-xs text-dim lg:grid lg:py-2" :class="ROW">
        <span class="text-right">Rank</span>
        <span>Player</span>
        <span class="text-right">Potential</span>
        <span class="text-right">Clear</span>
        <span class="text-right">FR</span>
        <span class="text-right">PM</span>
        <span>Last play</span>
        <span class="text-right">Memories</span>
      </div>

      <p v-if="!paginatedPlayers.length" class="border-t border-line py-12 text-center text-sm text-muted">No players match these filters.</p>

      <div v-for="p in paginatedPlayers" :key="p.userId" class="border-t border-line">
        <button
          type="button"
          class="grid w-full items-center py-2 text-left text-sm hover:bg-card"
          :class="[ROW, expandedId === p.userId ? 'bg-card' : '']"
          :aria-expanded="expandedId === p.userId"
          @click="expandedId = expandedId === p.userId ? null : p.userId"
        >
          <span class="text-right tabular-nums" :class="p.worldRank && p.worldRank <= 3 ? 'font-semibold text-warn' : 'text-muted'">
            {{ p.worldRank ?? '–' }}
          </span>
          <span class="flex min-w-0 items-center gap-3">
            <img
              :src="`${p.characterAvatar || '/storage/characters/0_icon.png'}?size=sm`"
              loading="lazy"
              alt=""
              class="h-9 w-9 shrink-0 rounded-md bg-card-alt object-cover"
              @error="onImgFallback($event)"
            />
            <span class="min-w-0">
              <span class="flex items-baseline gap-2">
                <span class="truncate font-semibold">{{ p.name }}</span>
                <span v-if="p.isBanned" class="shrink-0 text-xs font-semibold text-byd">banned</span>
                <span v-if="p.isMockAccount" class="shrink-0 text-xs text-dim" title="Generated mock account (@celest.local)">mock</span>
              </span>
              <span class="block truncate text-xs tabular-nums text-dim">{{ p.userCode }} · #{{ p.userId }}</span>
            </span>
          </span>
          <span class="text-right text-base font-semibold tabular-nums">{{ p.ratingPttFormatted }}</span>
          <span class="hidden text-right tabular-nums lg:block">{{ getDiffStats(p, clearDiff).clear }}</span>
          <span class="hidden text-right tabular-nums text-prs lg:block">{{ getDiffStats(p, clearDiff).fr }}</span>
          <span class="hidden text-right tabular-nums text-warn lg:block">{{ getDiffStats(p, clearDiff).pm }}</span>
          <span class="hidden min-w-0 lg:block">
            <template v-if="p.recentPlay">
              <span class="block truncate">{{ p.recentPlay.songTitle }}</span>
              <span class="block text-xs text-dim">{{ p.recentPlay.difficultyCode }} · {{ p.recentPlay.grade }} · {{ p.recentPlay.relativeTime }}</span>
            </template>
            <span v-else class="text-dim">No plays</span>
          </span>
          <span class="hidden text-right tabular-nums text-muted lg:block">{{ p.memories.toLocaleString() }}</span>
        </button>

        <div v-if="expandedId === p.userId" class="space-y-3 bg-card px-2 pb-3 lg:pl-16">
          <p class="text-xs text-muted lg:hidden">
            Clear {{ getDiffStats(p, clearDiff).clear }} · FR {{ getDiffStats(p, clearDiff).fr }} · PM {{ getDiffStats(p, clearDiff).pm }} ·
            {{ p.memories.toLocaleString() }} memories
            <span v-if="p.recentPlay"> · last: {{ p.recentPlay.songTitle }} ({{ p.recentPlay.relativeTime }})</span>
          </p>
          <div class="flex flex-wrap gap-2 text-[13px]">
            <NuxtLink :to="`/admin/records?userId=${p.userId}`" class="rounded-md bg-text px-3 py-1.5 font-semibold text-bg hover:bg-text/90">Score data</NuxtLink>
            <button type="button" class="rounded-md border border-line px-3 py-1.5 hover:bg-card-alt" @click="openActivityModal(p)">Activity</button>
            <button type="button" class="rounded-md border border-line px-3 py-1.5 hover:bg-card-alt" @click="openProfileModal(p)">Edit profile</button>
            <button type="button" class="rounded-md border border-line px-3 py-1.5 hover:bg-card-alt" @click="openMemoriesModal(p)">Memories</button>
            <button type="button" class="rounded-md border border-line px-3 py-1.5 hover:bg-card-alt" @click="openPasswordModal(p)">Password</button>
            <button
              type="button"
              class="ml-auto rounded-md border border-line px-3 py-1.5 hover:bg-card-alt"
              :class="p.isBanned ? 'text-prs' : 'text-byd'"
              @click="toggleBan(p)"
            >
              {{ p.isBanned ? 'Unban' : 'Ban' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="flex flex-wrap items-center justify-between gap-2 text-[13px] text-muted">
      <label class="flex items-center gap-2">
        Rows
        <select v-model.number="perPage" class="rounded-lg bg-card px-2 py-1 text-text">
          <option :value="20">20</option>
          <option :value="50">50</option>
          <option :value="1000">All</option>
        </select>
      </label>
      <div v-if="totalPages > 1" class="flex items-center gap-2">
        <button type="button" class="rounded-md border border-line px-3 py-1 hover:bg-card disabled:opacity-40" :disabled="currentPage <= 1" @click="currentPage--">Previous</button>
        <span class="tabular-nums">{{ currentPage }} / {{ totalPages }}</span>
        <button type="button" class="rounded-md border border-line px-3 py-1 hover:bg-card disabled:opacity-40" :disabled="currentPage >= totalPages" @click="currentPage++">Next</button>
      </div>
    </div>

    <!-- MODAL 1: Activity Log Modal -->
    <Teleport to="body">
      <div
        v-if="activityPlayer"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-4 backdrop-blur-md animate-in fade-in duration-150"
        @click.self="activityPlayer = null"
      >
        <div class="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl bg-[#14162e] border border-[#2b2d4f] text-text shadow-2xl overflow-hidden">
          <!-- Header -->
          <div class="p-4 sm:p-5 border-b border-[#2b2d4f] flex items-center justify-between gap-3 bg-card/80 shrink-0">
            <div class="flex items-center gap-3 min-w-0">
              <!-- Arcaea Diamond Character Profile Avatar -->
              <div class="relative size-13 shrink-0 flex items-center justify-center">
                <div class="h-9 w-9 rotate-45 overflow-hidden rounded-lg bg-card-alt   p-0.5 shadow-md shrink-0 border border-white/20">
                  <div class="relative h-full w-full overflow-hidden rounded-md bg-slate-900">
                    <img
                      :src="`${activityPlayer.characterAvatar || '/storage/characters/0_icon.png'}?size=sm`"
                      :alt="activityPlayer.name"
                      class="absolute inset-[-25%] h-[150%] w-[150%] max-w-none -rotate-45 object-cover select-none"
                    />
                  </div>
                </div>
              </div>
              <div class="min-w-0">
                <div class="flex items-center gap-2">
                  <h3 class="text-base font-bold  text-white truncate">{{ activityPlayer.name }}</h3>
                  <span class="text-xs font-mono text-muted">#{{ activityPlayer.userId }}</span>
                </div>
                <div class="text-xs text-muted font-mono">
                  Code: <b class="text-text">{{ activityPlayer.userCode }}</b> • Joined: {{ activityPlayer.joinDate }}
                </div>
              </div>
            </div>

            <button
              type="button"
              @click="activityPlayer = null"
              class="text-muted hover:text-white p-1 rounded-lg"
            >
              ✕
            </button>
          </div>

          <!-- Tab Bar -->
          <div class="px-4 pt-3 flex items-center gap-2 border-b border-[#2b2d4f] shrink-0 bg-bg/40">
            <button
              type="button"
              @click="activityTab = 'logins'"
              :class="[
                'px-3 py-1.5 text-xs font-bold border-b-2 transition-all cursor-pointer',
                activityTab === 'logins'
                  ? 'border-lav text-text'
                  : 'border-transparent text-muted hover:text-white'
              ]"
            >
              Login Sessions ({{ activityData?.logins?.length ?? 0 }})
            </button>
            <button
              type="button"
              @click="activityTab = 'plays'"
              :class="[
                'px-3 py-1.5 text-xs font-bold border-b-2 transition-all cursor-pointer',
                activityTab === 'plays'
                  ? 'border-lav text-text'
                  : 'border-transparent text-muted hover:text-white'
              ]"
            >
              Recent Plays ({{ activityData?.recentPlays?.length ?? 0 }})
            </button>
          </div>

          <!-- Body Content -->
          <div class="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            <div v-if="loadingActivity" class="py-12 text-center text-xs text-muted space-y-2">
              <!-- FontAwesome fa-circle-notch -->
              <svg class="size-6 mx-auto animate-spin text-text" viewBox="0 0 512 512" fill="currentColor">
                <path d="M222.7 32.1c5 16.9-4.6 34.8-21.5 39.8C121.8 95.6 64 169.1 64 256c0 106 86 192 192 192s192-86 192-192c0-86.9-57.8-160.4-137.1-184.1c-16.9-5-26.6-22.9-21.5-39.8s22.9-26.6 39.8-21.5C434.9 42.1 512 139.6 512 256c0 141.4-114.6 256-256 256S0 397.4 0 256C0 139.6 77.1 42.1 182.9 10.6c16.9-5 34.8 4.6 39.8 21.5z"/>
              </svg>
              <div>Loading activity history…</div>
            </div>

            <!-- Tab 1: Logins -->
            <div v-else-if="activityTab === 'logins'" class="space-y-2">
              <div v-if="!activityData?.logins?.length" class="text-center py-8 text-xs text-dim">
                No recorded login sessions for this player.
              </div>
              <div
                v-for="(log, idx) in activityData?.logins"
                :key="idx"
                class="rounded-2xl bg-bg p-3 border border-line flex items-center justify-between text-xs"
              >
                <div class="space-y-0.5">
                  <div class="font-mono font-bold text-text flex items-center gap-2">
                    <span>IP: {{ log.ipAddress }}</span>
                    <span v-if="idx === 0" class="text-[9.5px] px-1.5 py-0.2 rounded bg-prs/20 text-prs font-mono">
                      Current
                    </span>
                  </div>
                  <div class="text-[11px] text-dim font-mono">
                    Device: {{ log.device }}
                  </div>
                </div>

                <div class="text-right font-mono text-[11px] text-muted">
                  <div>{{ log.relativeTime }}</div>
                  <div class="text-[10px] text-dim">{{ log.formattedTime }}</div>
                </div>
              </div>
            </div>

            <!-- Tab 2: Plays -->
            <div v-else-if="activityTab === 'plays'" class="space-y-2">
              <div v-if="!activityData?.recentPlays?.length" class="text-center py-8 text-xs text-dim">
                No recent play records recorded yet.
              </div>
              <div
                v-for="(pl, idx) in activityData?.recentPlays"
                :key="idx"
                class="rounded-2xl bg-bg p-3 border border-line flex items-center justify-between text-xs gap-3"
              >
                <div class="min-w-0">
                  <div class="flex items-center gap-2">
                    <span
                      :class="[
                        'px-1.5 py-0.5 rounded text-[9.5px] font-semibold font-mono shrink-0',
                        getGradeBadgeClass(pl.grade)
                      ]"
                    >
                      {{ pl.grade }}
                    </span>
                    <b class="text-white truncate ">{{ pl.songTitle }}</b>
                    <span class="text-[10px] font-mono font-bold text-text shrink-0">
                      [{{ pl.difficultyCode }}]
                    </span>
                  </div>
                  <div class="text-[11px] text-muted font-mono mt-0.5 flex items-center gap-2">
                    <span>Score: <b class="text-warn">{{ pl.scoreFormatted }}</b></span>
                    <span>•</span>
                    <span :style="{ color: pl.lamp?.color || '#9a99a8' }">{{ pl.lamp?.label || 'Clear' }}</span>
                  </div>
                </div>

                <div class="text-right font-mono text-[11px] text-muted shrink-0">
                  <div>{{ pl.relativeTime }}</div>
                  <div class="text-[10px] text-dim">{{ pl.formattedTime }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- MODAL 2: Adjust Memories -->
    <Teleport to="body">
      <div
        v-if="editingMemoriesPlayer"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-in fade-in duration-150"
        @click.self="editingMemoriesPlayer = null"
      >
        <div class="w-full max-w-sm rounded-3xl bg-card p-6 border border-line text-text shadow-2xl space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-bold ">Adjust Memories</h3>
            <button type="button" @click="editingMemoriesPlayer = null" class="text-muted hover:text-white">✕</button>
          </div>

          <p class="text-xs text-muted">
            Update memories balance for player <b class="text-white">{{ editingMemoriesPlayer.name }}</b> (UID {{ editingMemoriesPlayer.userId }}).
          </p>

          <div class="p-3 rounded-2xl bg-bg border border-line flex items-center justify-between text-xs">
            <span class="text-dim">Current Balance:</span>
            <span class="font-mono font-bold text-[#60a5fa]">{{ editingMemoriesPlayer.memories.toLocaleString() }} MEM</span>
          </div>

          <!-- Mode Selector -->
          <div class="flex rounded-xl bg-bg p-1 border border-line">
            <button
              type="button"
              @click="memoriesMode = 'add'"
              :class="[
                'flex-1 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer',
                memoriesMode === 'add' ? 'bg-card-alt text-text' : 'text-dim'
              ]"
            >
              + Add / Top-up
            </button>
            <button
              type="button"
              @click="memoriesMode = 'set'"
              :class="[
                'flex-1 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer',
                memoriesMode === 'set' ? 'bg-card-alt text-text' : 'text-dim'
              ]"
            >
              Set Exact Balance
            </button>
          </div>

          <!-- Quick chips -->
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="amt in [100, 500, 1000, 5000]"
              :key="amt"
              type="button"
              @click="memoriesAmount = amt"
              class="px-2.5 py-1 rounded-lg bg-card-alt hover:bg-lav text-xs font-mono font-bold text-[#60a5fa] border border-line transition-colors cursor-pointer"
            >
              +{{ amt.toLocaleString() }}
            </button>
          </div>

          <!-- Amount Input -->
          <div>
            <label class="block text-[11px] font-bold text-dim uppercase mb-1">Amount</label>
            <input
              v-model.number="memoriesAmount"
              type="number"
              min="0"
              class="w-full px-3 py-2 bg-bg border border-line focus:border-lav rounded-xl text-sm font-mono font-bold text-white focus:outline-none"
            />
          </div>

          <div class="flex items-center justify-end gap-2 pt-2 border-t border-line">
            <button type="button" @click="editingMemoriesPlayer = null" class="px-4 py-2 rounded-xl bg-card-alt text-xs font-bold text-muted hover:text-white">
              Cancel
            </button>
            <button
              type="button"
              :disabled="savingMemories"
              @click="submitMemories"
              class="px-4 py-2 rounded-xl bg-[#60a5fa] hover:bg-[#3b82f6] text-xs font-bold text-bg transition-colors cursor-pointer disabled:opacity-50"
            >
              {{ savingMemories ? 'Updating…' : 'Save Balance' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- MODAL 3: Reset Password -->
    <Teleport to="body">
      <div
        v-if="resettingPasswordPlayer"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-in fade-in duration-150"
        @click.self="resettingPasswordPlayer = null"
      >
        <div class="w-full max-w-sm rounded-3xl bg-card p-6 border border-line text-text shadow-2xl space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-bold ">Reset Password</h3>
            <button type="button" @click="resettingPasswordPlayer = null" class="text-muted hover:text-white">✕</button>
          </div>

          <p class="text-xs text-muted">
            Set new password for <b class="text-white">{{ resettingPasswordPlayer.name }}</b>.
          </p>

          <div>
            <label class="block text-[11px] font-bold text-dim uppercase mb-1">New Password</label>
            <input
              v-model="newPassword"
              type="text"
              placeholder="8 to 32 characters"
              class="w-full px-3 py-2 bg-bg border border-line focus:border-lav rounded-xl text-sm font-mono text-white focus:outline-none"
            />
          </div>

          <div class="flex items-center justify-end gap-2 pt-2 border-t border-line">
            <button type="button" @click="resettingPasswordPlayer = null" class="px-4 py-2 rounded-xl bg-card-alt text-xs font-bold text-muted hover:text-white">
              Cancel
            </button>
            <button
              type="button"
              :disabled="savingPassword || !newPassword || newPassword.length < 8 || newPassword.length > 32"
              @click="submitPassword"
              class="px-4 py-2 rounded-xl bg-text hover:bg-text/90 text-xs font-bold text-bg transition-colors cursor-pointer disabled:opacity-50"
            >
              {{ savingPassword ? 'Updating…' : 'Reset Password' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- MODAL 4: Edit Profile (Nickname & Mock PTT) -->
    <Teleport to="body">
      <div
        v-if="editingProfilePlayer"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-in fade-in duration-150"
        @click.self="editingProfilePlayer = null"
      >
        <div class="w-full max-w-md rounded-3xl bg-card p-6 border border-line text-text shadow-2xl space-y-4">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <h3 class="text-base font-bold ">Edit Profile</h3>
              <span
                v-if="editingProfilePlayer.isMockAccount"
                class="px-2 py-0.5 rounded-md text-[9.5px] font-mono font-bold tracking-wider border bg-pst/15 text-pst border-pst/35"
              >
                MOCK
              </span>
            </div>
            <button type="button" @click="editingProfilePlayer = null" class="text-muted hover:text-white">✕</button>
          </div>

          <p class="text-xs text-muted">
            Update profile for <b class="text-white">{{ editingProfilePlayer.name }}</b> (UID {{ editingProfilePlayer.userId }}).
          </p>

          <!-- Nickname Field -->
          <div>
            <label class="block text-[11px] font-bold text-dim uppercase mb-1">Nickname (user.name)</label>
            <input
              v-model="profileName"
              type="text"
              maxlength="64"
              placeholder="Enter nickname"
              class="w-full px-3 py-2 bg-bg border border-line focus:border-lav rounded-xl text-sm font-bold text-white focus:outline-none"
            />
            <p class="mt-1 text-[11px] text-muted">
              Note: Changing nickname also changes the username used to log in from the Arcaea APK.
            </p>
          </div>

          <!-- Potential (PTT) Field: Restricted to Mock Accounts -->
          <div v-if="editingProfilePlayer.isMockAccount" class="space-y-2 pt-2 border-t border-line">
            <div class="flex items-center justify-between">
              <label class="block text-[11px] font-bold text-warn uppercase">Potential Rating (rating_ptt)</label>
              <span class="text-[11px] font-mono text-muted">Current: {{ editingProfilePlayer.ratingPttFormatted }}</span>
            </div>

            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="preset in [8.5, 10.0, 11.5, 12.5, 13.0]"
                :key="preset"
                type="button"
                @click="profilePtt = preset"
                class="px-2.5 py-1 rounded-lg bg-card-alt hover:bg-lav text-xs font-mono font-bold text-warn border border-line transition-colors cursor-pointer"
              >
                {{ preset.toFixed(2) }}
              </button>
            </div>

            <input
              v-model.number="profilePtt"
              type="number"
              min="0"
              max="15"
              step="0.001"
              class="w-full px-3 py-2 bg-bg border border-line focus:border-warn rounded-xl text-sm font-mono font-bold text-warn focus:outline-none"
            />
            <p class="text-[11px] text-muted">
              Available only for generated mock accounts (<span class="font-mono">@celest.local</span>). Stored up to 3 decimals (0.000–15.000).
            </p>
          </div>

          <div
            v-else
            class="p-3 rounded-2xl bg-bg border border-line text-[11px] text-muted"
          >
            Potential (PTT) cannot be edited manually for app-registered accounts; it is automatically computed via B50 scores.
          </div>

          <div
            v-if="profileError"
            class="p-2.5 rounded-xl bg-byd/15 border border-byd/40 text-xs text-byd"
          >
            {{ profileError }}
          </div>

          <div class="flex items-center justify-end gap-2 pt-2 border-t border-line">
            <button type="button" @click="editingProfilePlayer = null" class="px-4 py-2 rounded-xl bg-card-alt text-xs font-bold text-muted hover:text-white">
              Cancel
            </button>
            <button
              type="button"
              :disabled="savingProfile || !profileName.trim()"
              @click="submitProfile"
              class="px-4 py-2 rounded-xl bg-warn hover:bg-[#fbbf24] text-xs font-bold text-bg transition-colors cursor-pointer disabled:opacity-50"
            >
              {{ savingProfile ? 'Saving…' : 'Save Profile' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
});

useHead({
  title: 'Admin · Players Directory',
});

export interface ClearStats {
  clear: number;
  fr: number;
  pm: number;
  total: number;
}

export interface PlayerClearsMap {
  all: ClearStats;
  pst: ClearStats;
  prs: ClearStats;
  ftr: ClearStats;
  byd: ClearStats;
  etr: ClearStats;
}

export interface PlayerItem {
  userId: number;
  name: string;
  userCode: string;
  email: string;
  ratingPtt: number;
  ratingPttFormatted: string;
  worldRank: number | null;
  memories: number;
  characterId: number;
  characterAvatar: string;
  isBanned: boolean;
  isMockAccount: boolean;
  banReason: string | null;
  joinDate: string;
  joinTimestamp: number;
  playCount: number;
  clears: PlayerClearsMap;
  recentPlay: {
    songId: string;
    songTitle: string;
    difficulty: number;
    difficultyCode: string;
    score: number;
    scoreFormatted: string;
    grade: string;
    clearType: number;
    timePlayed: number;
    relativeTime: string;
  } | null;
}

const { data, pending, refresh, error } = await useFetch<{
  success: boolean;
  total: number;
  activeCount: number;
  bannedCount: number;
  players: PlayerItem[];
}>('/api/admin/server/players');

const players = computed(() => data.value?.players || []);
const totalCount = computed(() => data.value?.total ?? players.value.length);
const activeCount = computed(() => data.value?.activeCount ?? players.value.filter(p => !p.isBanned).length);
const bannedCount = computed(() => data.value?.bannedCount ?? players.value.filter(p => p.isBanned).length);

const avgPtt = computed(() => {
  if (players.value.length === 0) return '0.00';
  const sum = players.value.reduce((acc, p) => acc + (p.ratingPtt || 0), 0);
  return (sum / players.value.length).toFixed(2);
});

// Search & Filter state
const searchQuery = ref('');
const filterStatus = ref<'all' | 'active' | 'banned'>('all');
// Default sort by UUID!
const sortBy = ref<'uuid_asc' | 'uuid_desc' | 'rank' | 'ptt_desc' | 'ptt_asc' | 'name_asc' | 'name_desc'>('uuid_asc');

// Pagination
const currentPage = ref(1);
const perPage = ref(20);

// Rows share one column template so the header lines up with them.
const ROW = 'grid-cols-[2.5rem_minmax(0,1fr)_4.5rem] gap-x-3 px-2 lg:grid-cols-[2.5rem_minmax(0,1.3fr)_4.5rem_3.5rem_3rem_3rem_minmax(0,1fr)_5rem]';
const clearDiff = ref('all');
const expandedId = ref<number | null>(null);

function getDiffStats(player: PlayerItem, diffKey: string): ClearStats {
  const c = player.clears || {
    all: { clear: 0, fr: 0, pm: 0, total: 0 },
    pst: { clear: 0, fr: 0, pm: 0, total: 0 },
    prs: { clear: 0, fr: 0, pm: 0, total: 0 },
    ftr: { clear: 0, fr: 0, pm: 0, total: 0 },
    byd: { clear: 0, fr: 0, pm: 0, total: 0 },
    etr: { clear: 0, fr: 0, pm: 0, total: 0 },
  };
  return (c as any)[diffKey] || c.all;
}

function getGradeBadgeClass(grade: string): string {
  switch (grade) {
    case 'PM': return 'bg-warn/20 text-warn border border-warn/50';
    case 'EX+':
    case 'EX': return 'bg-card-alt text-text border border-lav';
    case 'AA':
    case 'A': return 'bg-[#60a5fa]/20 text-[#60a5fa] border border-[#60a5fa]/40';
    default: return 'bg-muted/20 text-muted border border-muted/30';
  }
}

function onImgFallback(e: Event) {
  (e.target as HTMLImageElement).src = '/storage/characters/0_icon.png';
}

const filteredPlayers = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  let list = players.value.filter((p) => {
    if (filterStatus.value === 'active' && p.isBanned) return false;
    if (filterStatus.value === 'banned' && !p.isBanned) return false;

    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.userCode.includes(q) ||
      String(p.userId).includes(q) ||
      (p.email && p.email.toLowerCase().includes(q))
    );
  });

  // Sorting
  list = [...list].sort((a, b) => {
    switch (sortBy.value) {
      case 'uuid_asc': return a.userId - b.userId;
      case 'uuid_desc': return b.userId - a.userId;
      case 'rank': {
        const rA = a.worldRank ?? 999999;
        const rB = b.worldRank ?? 999999;
        return rA - rB;
      }
      case 'ptt_desc': return b.ratingPtt - a.ratingPtt;
      case 'ptt_asc': return a.ratingPtt - b.ratingPtt;
      case 'name_asc': return a.name.localeCompare(b.name);
      case 'name_desc': return b.name.localeCompare(a.name);
      default: return a.userId - b.userId;
    }
  });

  return list;
});

// A narrower filter can leave the current page past the end.
watch([searchQuery, filterStatus, sortBy, perPage], () => (currentPage.value = 1));

const totalPages = computed(() => Math.ceil(filteredPlayers.value.length / perPage.value) || 1);

const paginatedPlayers = computed(() => {
  const start = (currentPage.value - 1) * perPage.value;
  return filteredPlayers.value.slice(start, start + perPage.value);
});

// Modal 1: Activity Log
const activityPlayer = ref<PlayerItem | null>(null);
const activityTab = ref<'logins' | 'plays'>('logins');
const loadingActivity = ref(false);
const activityData = ref<{
  user: any;
  logins: Array<{
    loginTime: number;
    formattedTime: string;
    relativeTime: string;
    ipAddress: string;
    device: string;
  }>;
  recentPlays: Array<{
    songId: string;
    songTitle: string;
    difficulty: number;
    difficultyCode: string;
    score: number;
    scoreFormatted: string;
    grade: string;
    clearType: number;
    lamp: { label: string; short: string; color: string };
    rating: number;
    timePlayed: number;
    formattedTime: string;
    relativeTime: string;
  }>;
} | null>(null);

async function openActivityModal(p: PlayerItem) {
  activityPlayer.value = p;
  activityTab.value = 'logins';
  activityData.value = null;
  loadingActivity.value = true;
  try {
    const res = await $fetch<any>('/api/admin/server/players/activity', {
      query: { userId: p.userId },
    });
    activityData.value = res;
  } catch (err: any) {
    alert(err?.data?.statusMessage || 'Failed to fetch player activity history');
  } finally {
    loadingActivity.value = false;
  }
}

// Modal 2: Adjust Memories
const editingMemoriesPlayer = ref<PlayerItem | null>(null);
const memoriesMode = ref<'add' | 'set'>('add');
const memoriesAmount = ref<number>(500);
const savingMemories = ref(false);

function openMemoriesModal(p: PlayerItem) {
  editingMemoriesPlayer.value = p;
  memoriesMode.value = 'add';
  memoriesAmount.value = 500;
}

async function submitMemories() {
  if (!editingMemoriesPlayer.value) return;
  savingMemories.value = true;
  try {
    await $fetch('/api/admin/server/players/update-memories', {
      method: 'POST',
      body: {
        userId: editingMemoriesPlayer.value.userId,
        amount: memoriesAmount.value,
        mode: memoriesMode.value,
      },
    });
    await refresh();
    editingMemoriesPlayer.value = null;
  } catch (err: any) {
    alert(err?.data?.statusMessage || 'Failed to update memories');
  } finally {
    savingMemories.value = false;
  }
}

// Modal 3: Reset Password
const resettingPasswordPlayer = ref<PlayerItem | null>(null);
const newPassword = ref('');
const savingPassword = ref(false);

function openPasswordModal(p: PlayerItem) {
  resettingPasswordPlayer.value = p;
  newPassword.value = '';
}

async function submitPassword() {
  if (!resettingPasswordPlayer.value || !newPassword.value) return;
  savingPassword.value = true;
  try {
    const res = await $fetch<{ message: string }>('/api/admin/server/players/reset-password', {
      method: 'POST',
      body: {
        userId: resettingPasswordPlayer.value.userId,
        newPassword: newPassword.value,
      },
    });
    alert(res.message);
    await refresh();
    resettingPasswordPlayer.value = null;
  } catch (err: any) {
    alert(err?.data?.statusMessage || 'Failed to reset password');
  } finally {
    savingPassword.value = false;
  }
}

// Modal 4: Edit Profile (Nickname & Mock Account PTT)
const editingProfilePlayer = ref<PlayerItem | null>(null);
const profileName = ref('');
const profilePtt = ref<number>(0);
const savingProfile = ref(false);
const profileError = ref('');

function openProfileModal(p: PlayerItem) {
  editingProfilePlayer.value = p;
  profileName.value = p.name;
  profilePtt.value = p.ratingPtt;
  profileError.value = '';
}

async function submitProfile() {
  if (!editingProfilePlayer.value) return;
  const trimmedName = profileName.value.trim();
  if (!trimmedName) {
    profileError.value = 'Nickname cannot be empty.';
    return;
  }
  if (editingProfilePlayer.value.isMockAccount) {
    if (typeof profilePtt.value !== 'number' || !Number.isFinite(profilePtt.value) || profilePtt.value < 0 || profilePtt.value > 15) {
      profileError.value = 'Potential must be between 0.000 and 15.000.';
      return;
    }
  }

  savingProfile.value = true;
  profileError.value = '';
  try {
    const payload: { userId: number; name: string; ratingPtt?: number } = {
      userId: editingProfilePlayer.value.userId,
      name: trimmedName,
    };
    if (editingProfilePlayer.value.isMockAccount) {
      payload.ratingPtt = profilePtt.value;
    }
    await $fetch('/api/admin/server/players/update-profile', {
      method: 'POST',
      body: payload,
    });
    await refresh();
    editingProfilePlayer.value = null;
  } catch (err: any) {
    profileError.value = err?.data?.statusMessage || 'Failed to update profile.';
  } finally {
    savingProfile.value = false;
  }
}

// Ban / Unban Toggle
async function toggleBan(p: PlayerItem) {
  const confirmMsg = p.isBanned
    ? `Unban player ${p.name}? A random temporary password will be shown once.`
    : `Ban player ${p.name}? Their active sessions will be terminated.`;
  if (!confirm(confirmMsg)) return;

  try {
    const res = await $fetch<{ message: string }>('/api/admin/server/players/toggle-ban', {
      method: 'POST',
      body: {
        userId: p.userId,
        ban: !p.isBanned,
      },
    });
    alert(res.message);
    await refresh();
  } catch (err: any) {
    alert(err?.data?.statusMessage || 'Failed to update ban status');
  }
}
</script>

<style scoped>
/* Smooth fadeout -> fadein animation for clear statistics */
.stat-fade-enter-active,
.stat-fade-leave-active {
  transition: opacity 0.18s cubic-bezier(0.4, 0, 0.2, 1), transform 0.18s cubic-bezier(0.4, 0, 0.2, 1);
}
.stat-fade-enter-from {
  opacity: 0;
  transform: translateY(3px);
}
.stat-fade-leave-to {
  opacity: 0;
  transform: translateY(-3px);
}
</style>
