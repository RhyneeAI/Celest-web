<template>
  <div class="space-y-6">
    <AdminLoadError :errors="[error]" />
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold sm:text-3xl flex flex-wrap items-center gap-3">
          <span>Partners & Characters</span>
          <span class="text-xs px-2.5 py-0.5 rounded-md font-mono font-bold bg-card-alt text-text border border-lav">
            {{ charactersData?.total ?? 0 }} PARTNERS
          </span>
        </h1>
        <p class="text-xs sm:text-[13px] text-muted mt-1">
          Skill mechanics, stat progression curves (Frag, Step, Overdrive), and live user equip assignments.
        </p>
      </div>

      <div class="flex items-center gap-2">
        <button
          type="button"
          @click="() => refresh()"
          :disabled="pending"
          class="btn-soft px-3.5 py-2 text-xs"
        >
          <!-- FontAwesome fa-arrows-rotate -->
          <svg class="size-3.5" :class="{ 'animate-spin': pending }" viewBox="0 0 512 512" fill="currentColor">
            <path d="M105.1 202.6c7.7-21.8 20.2-42.3 37.8-59.8c62.5-62.5 163.8-62.5 226.3 0L386.3 160 352 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l112 0c17.7 0 32-14.3 32-32l0-112c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 35.2L414.4 68.6C336.3-.5 209.7-.5 131.6 68.6C107.5 92.7 89.9 121.5 78.8 153.2c-5.9 16.7 2.8 34.9 19.5 40.8s34.9-2.8 40.8-19.5zM406.9 309.4c-7.7 21.8-20.2 42.3-37.8 59.8c-62.5 62.5-163.8 62.5-226.3 0l-17.1-17.1L160 352c17.7 0 32-14.3 32-32s-14.3-32-32-32L48 288c-17.7 0-32 14.3-32 32l0 112c0 17.7 14.3 32 32 32s32-14.3 32-32l0-35.2L97.6 443.4c78.1 69.1 204.7 69.1 282.8 0c24.1-24.1 41.7-52.9 52.8-84.6c5.9-16.7-2.8-34.9-19.5-40.8s-34.9 2.8-40.8 19.5z"/>
          </svg>
          <span>Refresh</span>
        </button>
      </div>
    </div>

    <!-- Quick Stats Bar -->
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
      <div class="panel p-4 relative overflow-hidden">
        <div class="text-xs font-bold text-dim">Total Partners</div>
        <div class="text-2xl font-semibold text-text mt-1">{{ charactersData?.total ?? 0 }}</div>
        <div class="text-[11px] text-muted mt-1">Registered in Arcaea roster</div>
      </div>

      <div class="panel p-4 relative overflow-hidden">
        <div class="text-xs font-bold text-dim">Awakened / Uncapped</div>
        <div class="text-2xl font-semibold text-text mt-1">{{ charactersData?.uncappedCount ?? 0 }}</div>
        <div class="text-[11px] text-text mt-1">Has Awakened artwork</div>
      </div>

      <div class="panel p-4 relative overflow-hidden">
        <div class="text-xs font-bold text-dim">Currently In Use</div>
        <div class="text-2xl font-semibold text-prs mt-1">{{ inUseCount }}</div>
        <div class="text-[11px] text-prs/80 mt-1">Equipped by active players</div>
      </div>

      <div class="panel p-4 relative overflow-hidden">
        <div class="text-xs font-bold text-dim">Max Cap Lv.30</div>
        <div class="text-2xl font-semibold text-warn mt-1">{{ lv30Count }}</div>
        <div class="text-[11px] text-warn/80 mt-1">Max tier level ceiling</div>
      </div>
    </div>

    <!-- Filter & Search Toolbar -->
    <div class="panel flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 p-3">
      <div class="relative flex-1">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search partner name, ID, skill, or alias (e.g. Hikari, Tairitsu, Grievous, 0, 10, 光)…"
          class="field w-full px-4 py-2.5 text-xs placeholder-dim"
        />
        <button
          v-if="searchQuery"
          @click="searchQuery = ''"
          class="absolute right-3 top-2.5 text-xs text-dim hover:text-text"
        >
          ✕
        </button>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <!-- Filter Tabs -->
        <div class="flex items-center rounded-xl bg-bg p-1 border border-accent/10 overflow-x-auto max-w-full">
          <button
            v-for="f in filterTabs"
            :key="f.id"
            @click="activeFilter = f.id"
            :class="[
              'px-2.5 py-1 text-xs font-bold rounded-lg transition-colors shrink-0',
              activeFilter === f.id
                ? 'bg-card text-text'
                : 'text-dim hover:text-muted'
            ]"
          >
            {{ f.label }}
          </button>
        </div>

        <!-- Sort Select -->
        <select
          v-model="sortBy"
          class="field px-3 py-2 text-xs"
        >
          <option value="id_asc">Sort: ID (Asc)</option>
          <option value="id_desc">Sort: ID (Desc)</option>
          <option value="users_desc">Sort: Most Users</option>
          <option value="name">Sort: Name (A-Z)</option>
          <option value="step_desc">Sort: Highest Step (Lv.20)</option>
          <option value="frag_desc">Sort: Highest Frag (Lv.20)</option>
          <option value="over_desc">Sort: Highest Overdrive (Lv.20)</option>
        </select>

        <!-- Per-Page Select -->
        <select
          v-model.number="perPage"
          class="field px-3 py-2 text-xs"
          title="Partners per page"
        >
          <option :value="12">12 / page</option>
          <option :value="24">24 / page</option>
          <option :value="48">48 / page</option>
          <option :value="104">All partners</option>
        </select>
      </div>
    </div>

    <!-- Loading / Empty States -->
    <div v-if="pending" class="py-20 text-center text-xs text-muted">
      <svg class="h-7 w-7 animate-spin mx-auto text-text mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
      </svg>
      <span>Loading partners…</span>
    </div>

    <div v-else-if="filteredCharacters.length === 0" class="panel py-16 text-center text-xs text-muted">
      No partner character matching "{{ searchQuery }}".
    </div>

    <!-- Character Cards Grid -->
    <div v-else class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
      <div
        v-for="c in paginatedCharacters"
        :key="c.characterId"
        class="rounded-xl bg-bg/50 border border-accent/10 shadow-2xl p-4 flex flex-col justify-between space-y-4 hover:border-lav group"
      >
        <!-- Banner -->
        <div class="relative h-32 w-full overflow-hidden rounded-xl border border-accent/10 bg-card-alt">
          <!-- Background Ambient Glow based on charType -->
          <div
            class="absolute inset-0 opacity-20 pointer-events-none blur-2xl"
            :style="{
              background: `radial-gradient(circle at 50% 35%, ${c.charTypeInfo.color} 0%, transparent 70%)`
            }"
          ></div>

          <PartnerIcon :src="c.icon" :name="c.displayName" class="absolute left-1/2 top-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2 text-2xl" />

          <!-- Top-Left Badges (ID & Character Type) -->
          <div class="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 z-10">
            <span class="px-2 py-0.5 rounded-lg font-mono font-semibold text-xs bg-bg/85 text-white/90 border border-accent/10">
              #{{ c.characterId }}
            </span>
            <span
              class="px-2 py-0.5 rounded-lg font-bold text-[11px] border"
              :class="[c.charTypeInfo.bgClass, c.charTypeInfo.textClass, c.charTypeInfo.borderClass]"
            >
              {{ c.charTypeInfo.label }}
            </span>
          </div>

          <!-- Top-Right Badges (Active Users & Max Level) -->
          <div class="absolute top-3 right-3 flex flex-col items-end gap-1.5 z-10">
            <span
              v-if="c.activeUsersCount > 0"
              class="px-2 py-0.5 rounded-md text-[11px] font-bold font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1.5"
              title="Equipped by players on server"
            >
              <!-- FontAwesome fa-users -->
              <svg class="size-3 text-emerald-400" viewBox="0 0 640 512" fill="currentColor">
                <path d="M144 0a80 80 0 1 1 0 160A80 80 0 1 1 144 0zM512 0a80 80 0 1 1 0 160A80 80 0 1 1 512 0zM0 298.7C0 239.8 47.8 192 106.7 192l74.7 0c58.9 0 106.7 47.8 106.7 106.7L288 320l0 128c0 35.3-28.7 64-64 64L64 512c-35.3 0-64-28.7-64-64L0 298.7zM352 320l0-21.3c0-58.9 47.8-106.7 106.7-106.7l74.7 0c58.9 0 106.7 47.8 106.7 106.7l0 21.3 0 128c0 35.3-28.7 64-64 64l-160 0c-35.3 0-64-28.7-64-64l0-128z"/>
              </svg>
              <span>{{ c.activeUsersCount }} in use</span>
            </span>

            <span
              class="px-2 py-0.5 rounded-lg text-[11px] font-mono font-semibold border"
              :class="c.maxLevel >= 30 ? 'bg-warn/20 text-warn border-warn/40' : 'bg-bg/85 text-muted border-accent/10'"
            >
              Lv.{{ c.maxLevel }}
            </span>
          </div>
        </div>

        <!-- Identity Section (Name & Subtitle) -->
        <div class="px-1">
          <div class="flex items-start justify-between gap-2">
            <div>
              <h2 class="text-base font-semibold text-text truncate" :title="c.displayName">
                {{ c.displayName }}
              </h2>
              <p class="text-xs text-dim font-mono truncate" :title="c.name">
                {{ c.name }}
                <span v-if="c.searchStrings && c.searchStrings.length > 0" class="text-dim ml-1">
                  · {{ c.searchStrings[0] }}
                </span>
              </p>
            </div>

            <!-- Awakened State Pill -->
            <span
              v-if="c.isUncapped"
              class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-card-alt text-text border border-lav shrink-0"
            >
              Awakened
            </span>
            <span
              v-else
              class="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-white/5 text-dim border border-accent/10 shrink-0"
            >
              Standard
            </span>
          </div>

          <!-- Uncap Cores Required (if available) -->
          <div v-if="c.uncapCores && c.uncapCores.length > 0" class="flex flex-wrap items-center gap-1.5 mt-2">
            <span class="text-[11px] text-dim font-medium">Uncap Cores:</span>
            <span
              v-for="core in c.uncapCores"
              :key="core.coreType"
              class="text-[11px] font-mono font-bold px-1.5 py-0.5 rounded bg-purple-950/40 text-purple-300 border border-purple-500/30"
            >
              {{ core.amount }}× {{ core.coreName }}
            </span>
          </div>
        </div>

        <!-- Skill Details Section -->
        <div class="rounded-xl bg-bg/80 p-3 border border-accent/10 space-y-2">
          <!-- Primary Skill -->
          <div>
            <div class="flex items-center justify-between gap-1">
              <div class="flex items-center gap-1.5">
                <!-- FontAwesome fa-bolt -->
                <svg class="size-3 text-pst" viewBox="0 0 384 512" fill="currentColor">
                  <path d="M0 256L240 0l-48 192h192L144 512l48-192H0z"/>
                </svg>
                <span class="text-xs font-bold text-text truncate" :title="c.skillInfo.name">
                  {{ c.skillInfo.name }}
                </span>
              </div>
              <span
                class="text-[11px] font-mono px-1.5 py-0.5 rounded bg-white/5 text-muted border border-accent/10 shrink-0"
              >
                {{ c.skillUnlockLevel > 0 ? `Lv.${c.skillUnlockLevel}` : 'Default' }}
              </span>
            </div>
            <p class="text-xs text-muted leading-relaxed mt-1">
              {{ c.skillInfo.description }}
            </p>
          </div>

          <!-- Awakened Skill (if available) -->
          <div v-if="c.skillIdUncap && c.skillIdUncap !== 'none'" class="pt-2 border-t border-accent/10">
            <div class="flex items-center justify-between gap-1">
              <div class="flex items-center gap-1.5">
                <!-- FontAwesome fa-star -->
                <svg class="size-3 text-text" viewBox="0 0 576 512" fill="currentColor">
                  <path d="M316.9 18C311.6 7 300.4 0 288.1 0s-23.6 7-28.8 18L195 150.3 51.4 171.5c-12 1.8-22 10.2-25.7 21.7s-.7 24.2 7.9 32.7L137.8 329 113.2 474.7c-2 12 3 24.2 12.9 31.3s23 8 33.8 2.3l128.3-68.5 128.3 68.5c10.8 5.7 23.9 4.9 33.8-2.3s14.9-19.3 12.9-31.3L438.5 329 542.7 225.9c8.6-8.5 11.7-21.2 7.9-32.7s-13.7-19.9-25.7-21.7L381.2 150.3 316.9 18z"/>
                </svg>
                <span class="text-xs font-bold text-text truncate" :title="c.skillUncapInfo.name">
                  {{ c.skillUncapInfo.name }}
                </span>
              </div>
              <span class="text-[11px] font-mono font-bold px-1.5 py-0.5 rounded bg-card-alt text-text border border-lav shrink-0">
                Awakened Skill
              </span>
            </div>
            <p class="text-xs text-muted leading-relaxed mt-1">
              {{ c.skillUncapInfo.description }}
            </p>
          </div>
        </div>

        <!-- Stats Matrix (Frag, Step, Overdrive) -->
        <div class="rounded-xl bg-bg/80 p-3 border border-accent/10 space-y-1.5 text-xs font-mono">
          <div class="grid grid-cols-4 text-[11px] text-dim font-bold text-center pb-1 border-b border-accent/10">
            <span class="text-left">Stat</span>
            <span>Lv.1</span>
            <span>Lv.20</span>
            <span :class="c.maxLevel >= 30 ? 'text-warn font-semibold' : 'text-dim'">Lv.30</span>
          </div>

          <!-- Frag Row -->
          <div class="grid grid-cols-4 items-center text-center">
            <div class="flex items-center gap-1 text-left">
              <span class="size-2 rounded-full bg-pst"></span>
              <span class="text-pst font-bold text-xs">Frag</span>
            </div>
            <span class="text-muted">{{ c.stats.frag1 }}</span>
            <span class="text-text font-semibold">{{ c.stats.frag20 }}</span>
            <span :class="c.maxLevel >= 30 ? 'text-warn font-bold' : 'text-dim'">{{ c.stats.frag30 }}</span>
          </div>

          <!-- Step (Prog) Row -->
          <div class="grid grid-cols-4 items-center text-center">
            <div class="flex items-center gap-1 text-left">
              <span class="size-2 rounded-full bg-ftr"></span>
              <span class="text-ftr font-bold text-xs">Step</span>
            </div>
            <span class="text-muted">{{ c.stats.prog1 }}</span>
            <span class="text-text font-semibold">{{ c.stats.prog20 }}</span>
            <span :class="c.maxLevel >= 30 ? 'text-warn font-bold' : 'text-dim'">{{ c.stats.prog30 }}</span>
          </div>

          <!-- Overdrive Row -->
          <div class="grid grid-cols-4 items-center text-center">
            <div class="flex items-center gap-1 text-left">
              <span class="size-2 rounded-full bg-prs"></span>
              <span class="text-prs font-bold text-xs">Over</span>
            </div>
            <span class="text-muted">{{ c.stats.overdrive1 }}</span>
            <span class="text-text font-semibold">{{ c.stats.overdrive20 }}</span>
            <span :class="c.maxLevel >= 30 ? 'text-warn font-bold' : 'text-dim'">{{ c.stats.overdrive30 }}</span>
          </div>
        </div>

        <!-- Footer / Action Buttons -->
        <div class="pt-2 border-t border-accent/10 flex items-center gap-2">
          <button
            type="button"
            @click="openEditModal(c)"
            class="btn-soft flex-1 py-2 px-3 text-xs"
          >
            <!-- FontAwesome fa-pen-to-square -->
            <svg class="size-3.5 text-text" viewBox="0 0 512 512" fill="currentColor">
              <path d="M471.6 21.7c-21.9-21.9-57.3-21.9-79.2 0L362.3 51.7l97.9 97.9 30.1-30.1c21.9-21.9 21.9-57.3 0-79.2L471.6 21.7zm-299.2 220c-6.1 6.1-10.8 13.6-13.5 21.9l-29.6 88.8c-2.9 8.6-.6 18.1 5.8 24.6s15.9 8.7 24.6 5.8l88.8-29.6c8.2-2.7 15.7-7.4 21.9-13.5L437.7 172.3 339.7 74.3 172.4 241.7zM96 64C43 64 0 107 0 160L0 416c0 53 43 96 96 96l256 0c53 0 96-43 96-96l0-96c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 96c0 17.7-14.3 32-32 32L96 448c-17.7 0-32-14.3-32-32l0-256c0-17.7 14.3-32 32-32l96 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L96 64z"/>
            </svg>
            <span>Edit Stats & Cap</span>
          </button>

          <button
            type="button"
            :disabled="!c.art.normal && !c.art.awakened"
            @click="openArtworkModal(c)"
            class="p-2 rounded-xl bg-card-alt hover:bg-lav text-text transition-colors border border-accent/10 disabled:opacity-30"
            title="Show the whole picture"
            :aria-label="`Show the whole picture of ${c.displayName}`"
          >
            <!-- FontAwesome fa-expand -->
            <svg class="size-3.5 text-muted" viewBox="0 0 448 512" fill="currentColor">
              <path d="M32 32C14.3 32 0 46.3 0 64l0 96c0 17.7 14.3 32 32 32s32-14.3 32-32l0-64 64 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L32 32zM64 352c-17.7 0-32 14.3-32 32l0 96c0 17.7 14.3 32 32 32l96 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-64 0 0-64c0-17.7-14.3-32-32-32zM320 32c-17.7 0-32 14.3-32 32s14.3 32 32 32l64 0 0 64c0 17.7 14.3 32 32 32s32-14.3 32-32l0-96c0-17.7-14.3-32-32-32l-96 0zM448 384c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 64-64 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l96 0c17.7 0 32-14.3 32-32l0-96z"/>
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Pagination Controls -->
    <div
      v-if="totalPages > 1"
      class="panel flex flex-col sm:flex-row items-center justify-between gap-4 px-5 py-3.5 select-none"
    >
      <div class="text-xs text-muted font-mono flex items-center gap-1.5">
        <span>Showing</span>
        <span class="font-bold text-text">{{ (currentPage - 1) * perPage + 1 }}</span>
        <span>–</span>
        <span class="font-bold text-text">{{ Math.min(currentPage * perPage, filteredCharacters.length) }}</span>
        <span>of</span>
        <span class="font-bold text-text">{{ filteredCharacters.length }}</span>
        <span>partners</span>
        <span class="text-dim ml-1">(Page {{ currentPage }} of {{ totalPages }})</span>
      </div>

      <div class="flex items-center gap-1.5 flex-wrap justify-center">
        <!-- Previous Page Button -->
        <button
          type="button"
          :disabled="currentPage === 1"
          @click="goToPage(currentPage - 1)"
          class="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-bg hover:bg-violet text-xs font-bold text-text border border-accent/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          title="Previous page"
        >
          <span>‹</span>
          <span>Prev</span>
        </button>

        <!-- Page Numbers with Ellipsis -->
        <template v-for="(p, idx) in displayedPages" :key="idx">
          <span v-if="p === 'ellipsis'" class="px-2 text-xs text-dim font-mono select-none">
            …
          </span>
          <button
            v-else
            type="button"
            @click="goToPage(p)"
            :class="[
              'min-w-8 h-8 px-2 rounded-xl text-xs font-mono font-bold border flex items-center justify-center',
              currentPage === p
                ? 'bg-text text-bg border-lav font-semibold'
                : 'bg-bg text-muted hover:text-text border-accent/10 hover:bg-violet'
            ]"
          >
            {{ p }}
          </button>
        </template>

        <!-- Next Page Button -->
        <button
          type="button"
          :disabled="currentPage === totalPages"
          @click="goToPage(currentPage + 1)"
          class="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-bg hover:bg-violet text-xs font-bold text-text border border-accent/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          title="Next page"
        >
          <span>Next</span>
          <span>›</span>
        </button>
      </div>
    </div>

    <!-- The whole picture -->
    <dialog
      ref="artDialog"
      class="w-full max-w-2xl rounded-xl bg-card p-0 text-text ring-1 ring-accent/20 backdrop:bg-bg/80 backdrop:backdrop-blur-sm"
      :aria-label="artOf?.displayName"
      @click.self="artDialog?.close()"
      @close="artOf = null"
    >
      <div v-if="artOf" class="p-4 sm:p-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h3 class="text-lg font-bold">{{ artOf.displayName }}</h3>
          <div class="flex items-center gap-2">
            <div v-if="artOf.art.normal && artOf.art.awakened" class="pill-group" role="group" aria-label="Picture">
              <button type="button" class="pill !py-1.5" :class="awakened ? '' : 'pill-on'" :aria-pressed="!awakened" @click="awakened = false">Normal</button>
              <button type="button" class="pill !py-1.5" :class="awakened ? 'pill-on' : ''" :aria-pressed="awakened" @click="awakened = true">Awakened</button>
            </div>
            <button type="button" class="btn-soft !py-2" @click="artDialog?.close()">Close</button>
          </div>
        </div>
        <img :src="(awakened ? artOf.art.awakened : artOf.art.normal) ?? undefined" :alt="artOf.displayName" class="mt-4 h-[min(70vh,40rem)] w-full object-contain" />
      </div>
    </dialog>

    <!-- Edit Character Modal -->
    <div
      v-if="editingCharacter"
      class="fixed inset-0 z-50 flex items-center justify-center bg-bg/80 backdrop-blur-sm p-4 overflow-y-auto"
      @click.self="editingCharacter = null"
    >
      <div class="rounded-xl bg-card ring-1 ring-accent/20 w-full max-w-lg p-6 space-y-5 my-8">
        <!-- Modal Header -->
        <div class="flex items-start justify-between border-b border-accent/10 pb-4">
          <div class="flex items-center gap-3">
            <PartnerIcon :src="editingCharacter.icon" :name="editingCharacter.displayName" class="h-16 w-16 shrink-0" />
            <div>
              <h3 class="text-base font-bold text-text">
                Edit Partner: {{ editingCharacter.displayName }}
              </h3>
              <p class="text-xs text-muted font-mono">
                ID {{ editingCharacter.characterId }} · {{ editingCharacter.name }}
              </p>
            </div>
          </div>
          <button
            @click="editingCharacter = null"
            class="rounded-lg p-1.5 text-dim hover:text-text transition-colors"
          >
            ✕
          </button>
        </div>

        <!-- Form Body -->
        <form @submit.prevent="submitEdit" class="space-y-4">
          <!-- Level Cap & Uncap Toggle -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-semibold text-muted mb-1.5">Max Level Cap</label>
              <select
                v-model.number="editForm.maxLevel"
                class="field w-full px-3 py-2 text-xs"
              >
                <option :value="20">Level 20 (Standard)</option>
                <option :value="30">Level 30 (Awakened)</option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-semibold text-muted mb-1.5">Awakened Uncap State</label>
              <label class="flex items-center gap-2 mt-2">
                <input
                  v-model="editForm.isUncapped"
                  type="checkbox"
                  class="size-4 rounded accent-ftr"
                />
                <span class="text-xs font-bold" :class="editForm.isUncapped ? 'text-text' : 'text-dim'">
                  {{ editForm.isUncapped ? 'Awakened (Uncapped)' : 'Sealed (Standard)' }}
                </span>
              </label>
            </div>
          </div>

          <!-- Stats Matrix Inputs -->
          <div class="space-y-3 pt-2 border-t border-accent/10">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-text">Stat Progression Multipliers</span>
              <button
                type="button"
                @click="resetStatsToDefaults"
                class="text-xs text-dim hover:text-muted underline"
              >
                Revert Changes
              </button>
            </div>

            <!-- Level 1 Stats -->
            <div class="rounded-xl bg-bg p-3 border border-accent/10 space-y-2">
              <span class="text-xs font-bold text-dim">Level 1 Stats</span>
              <div class="grid grid-cols-3 gap-2">
                <div>
                  <label class="block text-[11px] font-mono text-pst">Frag</label>
                  <input
                    v-model.number="editForm.frag1"
                    type="number"
                    step="0.1"
                    class="field w-full px-2 py-1.5 text-xs font-mono"
                  />
                </div>
                <div>
                  <label class="block text-[11px] font-mono text-ftr">Step (Prog)</label>
                  <input
                    v-model.number="editForm.prog1"
                    type="number"
                    step="0.1"
                    class="field w-full px-2 py-1.5 text-xs font-mono"
                  />
                </div>
                <div>
                  <label class="block text-[11px] font-mono text-prs">Overdrive</label>
                  <input
                    v-model.number="editForm.overdrive1"
                    type="number"
                    step="0.1"
                    class="field w-full px-2 py-1.5 text-xs font-mono"
                  />
                </div>
              </div>
            </div>

            <!-- Level 20 Stats -->
            <div class="rounded-xl bg-bg p-3 border border-accent/10 space-y-2">
              <span class="text-xs font-bold text-dim">Level 20 Stats</span>
              <div class="grid grid-cols-3 gap-2">
                <div>
                  <label class="block text-[11px] font-mono text-pst">Frag</label>
                  <input
                    v-model.number="editForm.frag20"
                    type="number"
                    step="0.1"
                    class="field w-full px-2 py-1.5 text-xs font-mono"
                  />
                </div>
                <div>
                  <label class="block text-[11px] font-mono text-ftr">Step (Prog)</label>
                  <input
                    v-model.number="editForm.prog20"
                    type="number"
                    step="0.1"
                    class="field w-full px-2 py-1.5 text-xs font-mono"
                  />
                </div>
                <div>
                  <label class="block text-[11px] font-mono text-prs">Overdrive</label>
                  <input
                    v-model.number="editForm.overdrive20"
                    type="number"
                    step="0.1"
                    class="field w-full px-2 py-1.5 text-xs font-mono"
                  />
                </div>
              </div>
            </div>

            <!-- Level 30 Stats -->
            <div class="rounded-xl bg-bg p-3 border border-accent/10 space-y-2">
              <span class="text-xs font-bold text-warn">Level 30 Stats</span>
              <div class="grid grid-cols-3 gap-2">
                <div>
                  <label class="block text-[11px] font-mono text-pst">Frag</label>
                  <input
                    v-model.number="editForm.frag30"
                    type="number"
                    step="0.1"
                    class="field w-full px-2 py-1.5 text-xs font-mono"
                  />
                </div>
                <div>
                  <label class="block text-[11px] font-mono text-ftr">Step (Prog)</label>
                  <input
                    v-model.number="editForm.prog30"
                    type="number"
                    step="0.1"
                    class="field w-full px-2 py-1.5 text-xs font-mono"
                  />
                </div>
                <div>
                  <label class="block text-[11px] font-mono text-prs">Overdrive</label>
                  <input
                    v-model.number="editForm.overdrive30"
                    type="number"
                    step="0.1"
                    class="field w-full px-2 py-1.5 text-xs font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- Notification Feedback -->
          <div v-if="saveMessage" class="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-400 font-semibold">
            {{ saveMessage }}
          </div>
          <div v-if="saveError" class="p-3 rounded-xl bg-byd/15 border border-byd/30 text-xs text-byd font-semibold">
            {{ saveError }}
          </div>

          <!-- Modal Actions -->
          <div class="flex items-center justify-end gap-2 pt-4 border-t border-accent/10">
            <button
              type="button"
              @click="editingCharacter = null"
              class="btn-soft px-4 py-2 text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="saving"
              class="btn-main px-5 py-2 text-xs"
            >
              {{ saving ? 'Saving…' : 'Save Changes' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, watch } from 'vue';
import type { AdminCharacterItem } from '~~/server/api/admin/server/characters/index.get';

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
});

const { data: charactersData, pending, refresh, error } = await useFetch<{
  success: boolean;
  total: number;
  uncappedCount: number;
  characters: AdminCharacterItem[];
}>('/api/admin/server/characters');

const searchQuery = ref('');
const activeFilter = ref<'all' | 'conflict' | 'light' | 'special' | 'uncapped'>('all');
const sortBy = ref<'id_asc' | 'id_desc' | 'users_desc' | 'name' | 'step_desc' | 'frag_desc' | 'over_desc'>('id_asc');

const filterTabs = [
  { id: 'all' as const, label: 'All Partners' },
  { id: 'uncapped' as const, label: 'Awakened' },
  { id: 'conflict' as const, label: 'Conflict' },
  { id: 'light' as const, label: 'Light' },
  { id: 'special' as const, label: 'Special' },
];

// Quick stats
const inUseCount = computed(() => {
  if (!charactersData.value?.characters) return 0;
  return charactersData.value.characters.filter(c => c.activeUsersCount > 0).length;
});

const lv30Count = computed(() => {
  if (!charactersData.value?.characters) return 0;
  return charactersData.value.characters.filter(c => c.maxLevel >= 30).length;
});

// Filter & Sort
const filteredCharacters = computed(() => {
  let list = (charactersData.value?.characters || []).slice();

  // Search filter
  const q = searchQuery.value.trim().toLowerCase();
  if (q) {
    list = list.filter(c => {
      const matchName = c.displayName.toLowerCase().includes(q) || c.name.toLowerCase().includes(q);
      const matchId = String(c.characterId) === q || `#${c.characterId}` === q;
      const matchSkill = c.skillId.toLowerCase().includes(q) || c.skillInfo.name.toLowerCase().includes(q);
      const matchAliases = (c.searchStrings || []).some(s => s.toLowerCase().includes(q));
      return matchName || matchId || matchSkill || matchAliases;
    });
  }

  // Active filter tab
  if (activeFilter.value === 'uncapped') {
    list = list.filter(c => c.isUncapped);
  } else if (activeFilter.value === 'conflict') {
    list = list.filter(c => c.charType === 0);
  } else if (activeFilter.value === 'light') {
    list = list.filter(c => c.charType === 1);
  } else if (activeFilter.value === 'special') {
    list = list.filter(c => c.charType >= 2);
  }

  // Sort
  if (sortBy.value === 'id_asc') {
    list.sort((a, b) => a.characterId - b.characterId);
  } else if (sortBy.value === 'id_desc') {
    list.sort((a, b) => b.characterId - a.characterId);
  } else if (sortBy.value === 'users_desc') {
    list.sort((a, b) => b.activeUsersCount - a.activeUsersCount || a.characterId - b.characterId);
  } else if (sortBy.value === 'name') {
    list.sort((a, b) => a.displayName.localeCompare(b.displayName));
  } else if (sortBy.value === 'step_desc') {
    list.sort((a, b) => b.stats.prog20 - a.stats.prog20 || a.characterId - b.characterId);
  } else if (sortBy.value === 'frag_desc') {
    list.sort((a, b) => b.stats.frag20 - a.stats.frag20 || a.characterId - b.characterId);
  } else if (sortBy.value === 'over_desc') {
    list.sort((a, b) => b.stats.overdrive20 - a.stats.overdrive20 || a.characterId - b.characterId);
  }

  return list;
});

// Pagination State
const currentPage = ref(1);
const perPage = ref(12);

watch([searchQuery, activeFilter, sortBy, perPage], () => {
  currentPage.value = 1;
});

const totalPages = computed(() => {
  if (perPage.value <= 0) return 1;
  return Math.ceil(filteredCharacters.value.length / perPage.value) || 1;
});

const paginatedCharacters = computed(() => {
  if (perPage.value <= 0) return filteredCharacters.value;
  const start = (currentPage.value - 1) * perPage.value;
  return filteredCharacters.value.slice(start, start + perPage.value);
});

const displayedPages = computed(() => {
  const total = totalPages.value;
  const current = currentPage.value;
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: (number | 'ellipsis')[] = [1];
  if (current > 3) {
    pages.push('ellipsis');
  }
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i++) {
    pages.push(i);
  }
  if (current < total - 2) {
    pages.push('ellipsis');
  }
  pages.push(total);
  return pages;
});

function goToPage(page: number) {
  if (page < 1 || page > totalPages.value) return;
  currentPage.value = page;
  if (typeof window !== 'undefined') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

// Edit Modal State
const artDialog = ref<HTMLDialogElement>();
const artOf = ref<AdminCharacterItem | null>(null);
const awakened = ref(false);
function openArtworkModal(c: AdminCharacterItem) {
  artOf.value = c;
  // The same look as on the card.
  awakened.value = !c.art.normal || (c.isUncapped && Boolean(c.art.awakened));
  artDialog.value?.showModal();
}

const editingCharacter = ref<AdminCharacterItem | null>(null);
const saving = ref(false);
const saveMessage = ref<string | null>(null);
const saveError = ref<string | null>(null);

const editForm = reactive({
  characterId: 0,
  maxLevel: 20,
  isUncapped: false,
  frag1: 0,
  prog1: 0,
  overdrive1: 0,
  frag20: 0,
  prog20: 0,
  overdrive20: 0,
  frag30: 0,
  prog30: 0,
  overdrive30: 0,
});

function openEditModal(c: AdminCharacterItem) {
  editingCharacter.value = c;
  saveMessage.value = null;
  saveError.value = null;

  editForm.characterId = c.characterId;
  editForm.maxLevel = c.maxLevel;
  editForm.isUncapped = c.isUncapped;
  editForm.frag1 = c.stats.frag1;
  editForm.prog1 = c.stats.prog1;
  editForm.overdrive1 = c.stats.overdrive1;
  editForm.frag20 = c.stats.frag20;
  editForm.prog20 = c.stats.prog20;
  editForm.overdrive20 = c.stats.overdrive20;
  editForm.frag30 = c.stats.frag30;
  editForm.prog30 = c.stats.prog30;
  editForm.overdrive30 = c.stats.overdrive30;
}

function resetStatsToDefaults() {
  if (!editingCharacter.value) return;
  const c = editingCharacter.value;
  editForm.maxLevel = c.maxLevel;
  editForm.isUncapped = c.isUncapped;
  editForm.frag1 = c.stats.frag1;
  editForm.prog1 = c.stats.prog1;
  editForm.overdrive1 = c.stats.overdrive1;
  editForm.frag20 = c.stats.frag20;
  editForm.prog20 = c.stats.prog20;
  editForm.overdrive20 = c.stats.overdrive20;
  editForm.frag30 = c.stats.frag30;
  editForm.prog30 = c.stats.prog30;
  editForm.overdrive30 = c.stats.overdrive30;
}

async function submitEdit() {
  saving.value = true;
  saveMessage.value = null;
  saveError.value = null;

  try {
    const res = await $fetch<{ success: boolean; message: string }>('/api/admin/server/characters/update', {
      method: 'POST',
      body: {
        characterId: editForm.characterId,
        maxLevel: editForm.maxLevel,
        isUncapped: editForm.isUncapped,
        frag1: editForm.frag1,
        prog1: editForm.prog1,
        overdrive1: editForm.overdrive1,
        frag20: editForm.frag20,
        prog20: editForm.prog20,
        overdrive20: editForm.overdrive20,
        frag30: editForm.frag30,
        prog30: editForm.prog30,
        overdrive30: editForm.overdrive30,
      },
    });

    saveMessage.value = res.message || 'Updated successfully!';
    await refresh();
    setTimeout(() => {
      editingCharacter.value = null;
    }, 900);
  } catch (err: any) {
    saveError.value = err?.data?.statusMessage || err?.message || 'Failed to save character updates';
  } finally {
    saving.value = false;
  }
}
</script>
