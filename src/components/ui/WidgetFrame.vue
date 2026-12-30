<script setup lang="ts">
defineProps<{ title: string; task?: string; done: boolean }>()
</script>

<template>
  <section class="mx-auto my-12 w-full max-w-5xl rounded-2xl bg-panel p-4 sm:p-7" :aria-label="title">
    <header class="mb-5 flex items-start justify-between gap-4">
      <div class="max-w-2xl">
        <h3 class="text-xl sm:text-2xl">{{ title }}</h3>
        <p v-if="task" class="mt-1.5">{{ task }}</p>
      </div>
      <span v-if="done" class="grid size-8 shrink-0 animate-pop place-items-center rounded-full bg-leaf font-bold text-white" role="img" aria-label="✓">✓</span>
    </header>
    <slot />
  </section>
</template>
