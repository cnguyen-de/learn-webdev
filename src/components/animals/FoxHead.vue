<script setup lang="ts">
import FoxFace, { type FoxMood } from './FoxFace.vue'
defineProps<{ mood?: FoxMood }>()
</script>

<template>
  <svg viewBox="6 -2 108 100" class="block" aria-hidden="true"><FoxFace :mood="mood" /></svg>
</template>
