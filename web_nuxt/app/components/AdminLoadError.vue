<template>
  <p v-if="message" role="alert" class="mb-4 rounded-lg border border-byd px-3 py-2 text-[13px] text-byd">
    Could not load data from the game server: {{ message }}
  </p>
</template>

<script setup lang="ts">
import { computed } from 'vue';

// Without this, a failed request looks the same as an empty list.
// Takes the `error` of every `useFetch` on the page and shows the first one.
const props = defineProps<{ errors: Array<any> }>();

const message = computed(() => {
  const error = props.errors.find(Boolean);
  if (!error) return '';
  return typeof error === 'string' ? error : error.data?.message || error.statusMessage || error.message;
});
</script>
