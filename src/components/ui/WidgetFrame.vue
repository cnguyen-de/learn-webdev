<script setup lang="ts">
defineProps<{ title: string; task?: string; done: boolean }>()
</script>

<template>
  <section class="mx-auto my-12 w-full max-w-5xl rounded-2xl bg-panel p-4 sm:p-7" :aria-label="title">
    <header class="relative mb-5">
      <h3 class="pr-12 text-xl sm:text-2xl">{{ title }}</h3>
      <p v-if="task" class="mt-1.5 max-w-2xl">{{ task }}</p>
      <span v-if="done" class="absolute -top-1 right-0 grid size-8 shrink-0 animate-pop place-items-center rounded-full bg-leaf font-bold text-white" role="img" aria-label="✓">✓</span>
    </header>
    <slot />
  </section>
</template>
