<template>
  <section class="panel grid overflow-hidden" :class="stacked ? '' : 'items-start lg:grid-cols-[1.15fr_1fr]'">
    <!-- The figure. Tap it, drag it sideways, or use the arrows. -->
    <div
      ref="stage"
      class="stage relative isolate touch-pan-y select-none overflow-hidden"
      :class="stacked ? 'h-96' : 'h-[26rem] sm:h-[32rem] lg:h-[38rem]'"
      @pointermove="onMove"
      @pointerleave="resetTilt"
      @pointerdown="onDown"
      @pointerup="onUp"
      @pointercancel="downX = null"
    >
      <svg viewBox="0 0 400 400" aria-hidden="true" preserveAspectRatio="xMidYMid slice" class="backdrop absolute inset-0 -z-10 h-full w-full" fill="none" stroke="#fffafa">
        <path d="M200 20 380 200 200 380 20 200Z" stroke-opacity=".1" />
        <path d="M200 62 338 200 200 338 62 200Z" fill="rgb(var(--c-lav))" fill-opacity=".55" stroke-opacity=".18" />
        <path d="M200 -40 440 200 200 440 -40 200Z" stroke-opacity=".05" />
        <path d="M0 292 108 400M400 108 292 0" stroke="#7b5d85" stroke-opacity=".6" />
      </svg>

      <Transition :name="forward ? 'next' : 'previous'">
        <div :key="shownKey" ref="figure" class="absolute inset-0">
          <div class="tilt h-full w-full">
            <img v-if="look.art" :src="look.art" :alt="partner.name" draggable="false" class="idle h-full w-full object-contain px-4 py-5" />
            <PartnerIcon v-else :src="look.icon" :name="partner.name" class="idle absolute left-[calc(50%-5rem)] top-[calc(50%-5rem)] h-40 w-40" />
          </div>
        </div>
      </Transition>
      <span v-if="tap" :key="tap.id" aria-hidden="true" class="burst" :style="{ left: `${tap.x}px`, top: `${tap.y}px` }" />

      <button type="button" aria-label="Previous partner" class="arrow left-2" @click="step(-1)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8" /></svg></button>
      <button type="button" aria-label="Next partner" class="arrow right-2" @click="step(1)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4 8 8-8 8" /></svg></button>
    </div>

    <div class="flex min-w-0 flex-col gap-5 p-4 sm:p-6">
      <slot />

      <div>
        <div class="flex flex-wrap items-baseline justify-between gap-x-3">
          <h2 class="min-w-0 truncate text-xl font-bold tracking-tight" aria-live="polite">{{ partner.name }}</h2>
          <p class="text-sm tabular-nums text-muted">Partner Lv. {{ partner.level }}</p>
        </div>
        <dl class="mt-2 grid grid-cols-3 text-center">
          <div v-for="[label, value] in stats" :key="label" class="bg-bg/50 py-2 first:rounded-l-lg last:rounded-r-lg">
            <dt class="text-xs text-muted">{{ label }}</dt>
            <dd class="text-lg font-semibold tabular-nums">{{ Math.round(value) }}</dd>
          </div>
        </dl>
        <p v-if="look.skill" class="mt-3 text-sm">
          <span class="font-semibold">{{ look.skill.name }}</span>
          <span v-if="look.skill.description" class="block text-muted">{{ look.skill.description }}</span>
        </p>
        <p v-else class="mt-3 text-sm text-muted">No skill</p>
      </div>

      <div class="flex flex-wrap gap-2 text-[13px] font-semibold">
        <template v-if="changed">
          <button type="button" :disabled="saving" class="btn-main !py-2" @click="save">
            {{ saving ? 'Saving…' : 'Use this partner' }}
          </button>
          <button type="button" :disabled="saving" class="rounded-md px-3 py-2 text-muted hover:text-text" @click="reset">Cancel</button>
        </template>
        <button v-if="!alwaysOpen" type="button" :aria-expanded="picking" class="btn-soft !px-3.5 !py-2" @click="picking = !picking">
          {{ picking ? 'Close list' : 'Change partner' }}
        </button>
        <button v-if="partner.uncapped" type="button" class="btn-soft !px-3.5 !py-2" @click="choose(partner, !uncapped)">
          {{ uncapped ? 'Show first look' : 'Show uncapped look' }}
        </button>
      </div>
      <p v-if="message" role="status" class="-mt-2 text-sm" :class="failed ? 'text-byd' : 'text-prs'">{{ message }}</p>

      <div v-if="picking || alwaysOpen">
        <input v-model="query" type="search" placeholder="Find a partner" aria-label="Find a partner" class="field w-full !bg-bg/70 !py-2" />
        <ul class="mt-2 grid max-h-64 grid-cols-[repeat(auto-fill,minmax(3.5rem,1fr))] gap-1 overflow-y-auto overscroll-contain">
          <li v-for="p in found" :key="p.id">
            <button
              type="button"
              :title="p.name"
              :aria-label="p.name"
              :aria-pressed="p.id === partner.id"
              class="w-full rounded-md p-0.5"
              :class="p.id === partner.id ? 'bg-lav' : 'hover:bg-bg/60'"
              @click="choose(p)"
            >
              <PartnerIcon :src="(p.isUncapped && p.uncapped ? p.uncapped : p.normal).icon" :name="p.name" class="mx-auto h-12 w-12" />
            </button>
          </li>
        </ul>
        <p v-if="!found.length" class="py-3 text-sm text-muted">No partner has this name.</p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import type { Partner } from '~/types/account';

const props = defineProps<{ partners: Partner[]; currentId: number; stacked?: boolean; alwaysOpen?: boolean }>();
const emit = defineEmits<{ changed: [partner: Partner] }>();

const inUse = ref(props.partners.find((p) => p.id === props.currentId) ?? props.partners[0]!);
const inUseUncapped = ref(inUse.value.isUncapped);

const partner = ref(inUse.value);
const uncapped = ref(inUseUncapped.value);
const look = computed(() => (uncapped.value && partner.value.uncapped) || partner.value.normal);
const shownKey = computed(() => `${partner.value.id}${uncapped.value ? 'u' : ''}`);
const changed = computed(() => partner.value.id !== inUse.value.id || uncapped.value !== inUseUncapped.value);
const stats = computed<[string, number][]>(() => [['Frag', partner.value.frag], ['Step', partner.value.step], ['Over', partner.value.over]]);

const picking = ref(false);
const query = ref('');
const found = computed(() => {
  const q = query.value.trim().toLowerCase();
  return props.partners.filter((p) => p.name.toLowerCase().includes(q));
});

const forward = ref(true);
let target = partner.value;
let wanted = 0;
/** Shows a partner once the picture is here, so the stage is never empty. */
async function choose(next: Partner, nextUncapped = next.isUncapped) {
  message.value = '';
  target = next;
  const ticket = ++wanted;
  const { art } = (nextUncapped && next.uncapped) || next.normal;
  if (art) {
    const image = new Image();
    image.src = art;
    await image.decode().catch(() => null);
    if (ticket !== wanted) return; // another one was chosen meanwhile
  }
  forward.value = props.partners.indexOf(next) >= props.partners.indexOf(partner.value);
  partner.value = next;
  uncapped.value = nextUncapped;
}

/** Counts from the partner asked for last, so that quick clicks all count. */
function step(by: number) {
  choose(props.partners.at((props.partners.indexOf(target) + by) % props.partners.length)!);
}

function reset() {
  choose(inUse.value, inUseUncapped.value);
}

const saving = ref(false);
const failed = ref(false);
const message = ref('');
async function save() {
  const [chosen, chosenUncapped] = [partner.value, uncapped.value];
  saving.value = true;
  try {
    await $fetch('/api/account/partner', { method: 'PUT', body: { partnerId: chosen.id, uncapped: chosenUncapped } });
    chosen.isUncapped = chosenUncapped;
    inUse.value = chosen;
    inUseUncapped.value = chosenUncapped;
    picking.value = false;
    failed.value = false;
    message.value = `${chosen.name} is now your partner. The game shows it after a restart.`;
    hop();
    emit('changed', chosen);
  } catch (err: any) {
    failed.value = true;
    message.value = err?.data?.statusMessage || 'Could not reach the server. Try again.';
  } finally {
    saving.value = false;
  }
}

const stage = ref<HTMLElement>();
const figure = ref<HTMLElement>();
const tap = ref<{ id: number; x: number; y: number } | null>(null);
const downX = ref<number | null>(null);

function hop() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  figure.value?.animate(
    [{ transform: 'none' }, { transform: 'translateY(-16px)', offset: 0.35 }, { transform: 'translateY(3px)', offset: 0.7 }, { transform: 'none' }],
    { duration: 450, easing: 'ease-out' },
  );
}

function onMove(e: PointerEvent) {
  if (e.pointerType !== 'mouse') return;
  const box = stage.value!.getBoundingClientRect();
  stage.value!.style.setProperty('--x', ((e.clientX - box.left) / box.width * 2 - 1).toFixed(3));
  stage.value!.style.setProperty('--y', ((e.clientY - box.top) / box.height * 2 - 1).toFixed(3));
}
function resetTilt() {
  stage.value?.style.setProperty('--x', '0');
  stage.value?.style.setProperty('--y', '0');
}
function onDown(e: PointerEvent) {
  downX.value = (e.target as Element).closest('button') ? null : e.clientX;
}
function onUp(e: PointerEvent) {
  if (downX.value === null) return;
  const moved = e.clientX - downX.value;
  downX.value = null;
  if (Math.abs(moved) > 50) return step(moved < 0 ? 1 : -1);
  const box = stage.value!.getBoundingClientRect();
  tap.value = { id: (tap.value?.id ?? 0) + 1, x: e.clientX - box.left, y: e.clientY - box.top };
  hop();
}
</script>

<style scoped>
.stage { --x: 0; --y: 0; cursor: grab; }
.stage:active { cursor: grabbing; }
.backdrop { transform: translate(calc(var(--x) * 10px), calc(var(--y) * 6px)) scale(1.06); transition: transform 0.25s ease-out; }
.tilt { transform: translate(calc(var(--x) * -12px), calc(var(--y) * -5px)); transition: transform 0.25s ease-out; }
.idle { animation: idle 6s ease-in-out infinite alternate; }
.burst {
  position: absolute;
  width: 5rem;
  height: 5rem;
  margin: -2.5rem;
  border: 2px solid #fffafa;
  pointer-events: none;
  animation: burst 0.5s ease-out both;
}
.arrow { position: absolute; top: 50%; z-index: 1; margin-top: -1.5rem; display: grid; height: 3rem; width: 3rem; place-items: center; color: #fffafa; opacity: 0.65; }
.arrow:hover, .arrow:focus-visible { opacity: 1; }
.arrow svg { width: 2rem; fill: none; stroke: currentColor; stroke-width: 1.5; }

.next-enter-active, .next-leave-active, .previous-enter-active, .previous-leave-active { transition: transform 0.35s ease-out, opacity 0.25s; }
.next-enter-from, .previous-leave-to { transform: translateX(18%); opacity: 0; }
.next-leave-to, .previous-enter-from { transform: translateX(-18%); opacity: 0; }

@keyframes idle { to { transform: translateY(-7px); } }
@keyframes burst { from { transform: rotate(45deg) scale(0.2); } to { transform: rotate(45deg) scale(1); opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .idle, .burst { animation: none; }
  .burst { display: none; }
  .tilt, .backdrop { transform: none; }
  .next-enter-active, .next-leave-active, .previous-enter-active, .previous-leave-active { transition: none; }
}
</style>
