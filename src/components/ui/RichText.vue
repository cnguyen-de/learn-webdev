<script setup lang="ts">
import { computed } from 'vue'

/** Plain text where `backticks` become code. Never renders HTML. */
const props = defineProps<{ text: string }>()
const parts = computed(() => props.text.split('`').map((text, id) => ({ id, text, code: id % 2 === 1 })))
</script>

<template>
  <span>
    <template v-for="p in parts" :key="p.id">
      <code v-if="p.code" class="rounded bg-tone-soft px-1.5 py-0.5 font-mono text-ink text-[0.92em] wrap-anywhere">{{ p.text }}</code>
      <template v-else>{{ p.text }}</template>
    </template>
  </span>
</template>
