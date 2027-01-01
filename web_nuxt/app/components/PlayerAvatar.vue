<template>
  <span
    aria-hidden="true"
    class="flex select-none items-center justify-center overflow-hidden font-semibold text-bg"
    :style="{ background: jacketGradient(name) }"
  >
    {{ initial }}
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { jacketGradient } from '~/utils/jacket';

// The game's partner icons are lowiro's art, so a player is shown by their initial.
const props = defineProps<{ name: string }>();
const initial = computed(() => ([...props.name.trim()][0] ?? '?').toUpperCase());
</script>
