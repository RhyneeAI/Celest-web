<template>
  <div class="pill-group" role="group" aria-label="Players">
    <button type="button" class="pill !py-1.5" :class="friends ? '' : 'pill-on'" :aria-pressed="!friends" @click="friends = false">Everyone</button>
    <button type="button" class="pill gap-1.5 !py-1.5" :class="friends ? 'pill-on' : ''" :aria-pressed="friends" @click="friends = true"><Users class="h-4 w-4" aria-hidden="true" /> Friends</button>
  </div>
</template>

<script setup lang="ts">
import { Users } from '@lucide/vue';

const { friends } = useFriendsBoard();
</script>
