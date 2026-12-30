<script setup lang="ts">
import { computed } from 'vue'

/** One of nine pieces of the photo that PacketTrip defines as #packet-photo. */
const props = defineProps<{ n: number; numbered?: boolean }>()
const crop = computed(() => `${((props.n - 1) % 3) * 100} ${Math.floor((props.n - 1) / 3) * 75} 100 75`)
</script>

<template>
  <span class="relative block size-full overflow-hidden">
    <svg :viewBox="crop" class="size-full" preserveAspectRatio="none" aria-hidden="true"><use href="#packet-photo" /></svg>
    <span v-if="numbered" class="absolute top-1 left-1 grid size-5 place-items-center rounded bg-white font-mono text-sm leading-none font-bold text-ink sm:size-7 sm:text-lg">{{ n }}</span>
  </span>
</template>
