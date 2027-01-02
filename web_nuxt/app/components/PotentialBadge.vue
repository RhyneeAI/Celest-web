<template>
  <svg viewBox="0 0 120 120" role="img" :aria-label="`Potential ${value.toFixed(3)}`">
    <defs>
      <linearGradient :id="id" x1="0" y1="0" x2="0" y2="1">
        <stop offset=".25" :stop-color="tier.dark" />
        <stop offset="1" :stop-color="tier.color" />
      </linearGradient>
      <linearGradient :id="`${id}-edge`" x1="0" y1="0" x2="0" y2="1">
        <stop offset=".35" stop-color="#fffafa" />
        <stop offset=".7" :stop-color="tier.color" />
      </linearGradient>
    </defs>
    <path d="M60 3 117 60 60 117 3 60Z" :fill="`url(#${id})`" :stroke="`url(#${id}-edge)`" stroke-width="4" />
    <path d="M60 12 108 60 60 108 12 60Z" fill="none" stroke="#fffafa" stroke-opacity=".3" />
    <text x="60" y="69" text-anchor="middle" fill="#fffafa" font-size="27" font-weight="700" letter-spacing="-.5">
      {{ whole }}.<tspan font-size="19">{{ decimals }}</tspan>
    </text>
    <text v-if="tier.stars" x="60" y="87" text-anchor="middle" fill="#fffafa" :font-size="tier.stars > 3 ? 11 : 13">{{ '★'.repeat(tier.stars) }}</text>
  </svg>
</template>

<script setup lang="ts">
import { computed, useId } from 'vue';
import { potentialTier } from '~/utils/potential';

const props = defineProps<{ value: number }>();
const id = useId();
const tier = computed(() => potentialTier(props.value));
const whole = computed(() => props.value.toFixed(3).split('.')[0]);
const decimals = computed(() => props.value.toFixed(3).split('.')[1]);
</script>
