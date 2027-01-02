<template>
  <svg viewBox="0 0 120 120" role="img" :aria-label="`Potential ${value.toFixed(3)}`">
    <defs>
      <linearGradient :id="id" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" :stop-color="tier.light" />
        <stop offset="1" :stop-color="tier.dark" />
      </linearGradient>
    </defs>
    <path d="M60 3 117 60 60 117 3 60Z" :fill="`url(#${id})`" stroke="#fffafa" stroke-width="3" />
    <path d="M60 12 108 60 60 108 12 60Z" fill="none" stroke="#fffafa" stroke-opacity=".3" />
    <text x="60" y="69" text-anchor="middle" fill="#fffafa" font-size="27" font-weight="700" letter-spacing="-.5">
      {{ whole }}.<tspan font-size="19">{{ decimals }}</tspan>
    </text>
    <text v-if="tier.stars" x="60" y="90" text-anchor="middle" fill="#ffd76a" font-size="13">{{ '★'.repeat(tier.stars) }}</text>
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
