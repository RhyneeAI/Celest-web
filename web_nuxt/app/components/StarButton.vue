<template>
  <button type="button" class="btn-soft whitespace-nowrap" :aria-pressed="starred" :disabled="busy" :title="failed ? 'Could not save the star. Try again.' : undefined" @click="press">
    <Star class="h-4 w-4 transition-transform duration-200" :class="[starred ? 'fill-gold text-gold' : '', popping ? 'scale-150' : '']" aria-hidden="true" />
    {{ failed ? 'Try again' : starred ? 'Starred' : 'Star' }}
    <span v-if="stars" class="tabular-nums text-muted" :aria-label="`${stars} ${stars === 1 ? 'star' : 'stars'}`">{{ formatCount(stars) }}</span>
  </button>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { Star } from '@lucide/vue';
import { formatCount } from '~/utils/count';

const props = defineProps<{ songId: string }>();
const { starsOf, isStarred, toggleStar } = useStars();
const starred = computed(() => isStarred(props.songId));
const stars = computed(() => starsOf(props.songId));

const busy = ref(false);
const failed = ref(false);
const popping = ref(false);
async function press() {
  busy.value = true;
  failed.value = false;
  if (!starred.value) {
    popping.value = true;
    setTimeout(() => (popping.value = false), 200);
  }
  try {
    await toggleStar(props.songId);
  } catch {
    failed.value = true;
  } finally {
    busy.value = false;
  }
}
</script>
