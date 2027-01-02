<template>
  <!-- A pulsing tile until the picture is there. Size and corners come from the parent. -->
  <span class="relative block overflow-hidden" :class="loaded ? 'bg-card-alt' : 'skeleton !rounded-none'">
    <img ref="image" :loading="eager ? undefined : 'lazy'" :src="src" alt="" decoding="async" class="h-full w-full object-cover transition-opacity duration-500" :class="loaded ? '' : 'opacity-0'" @load="loaded = true" @error="loaded = true" />
  </span>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';

const props = defineProps<{ src: string; eager?: boolean }>();
const image = ref<HTMLImageElement>();
// Visible in the server-rendered page, so a picture is never hidden without the script that shows it.
const loaded = ref(true);
onMounted(() => (loaded.value = image.value!.complete));
watch(() => props.src, () => (loaded.value = false));
</script>
