<script setup lang="ts">
import FoxHead from '~/components/animals/FoxHead.vue'
</script>

<template>
  <aside class="mx-auto my-8 flex w-full max-w-[42rem] items-start gap-4 rounded-2xl bg-tone-soft p-5"><FoxHead class="w-12 shrink-0" /><div><slot /></div></aside>
</template>
