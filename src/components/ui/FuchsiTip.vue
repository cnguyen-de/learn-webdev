<script setup lang="ts">
import FoxFace from '~/components/animals/FoxFace.vue'

/** `plain` leaves Fuchsi out: a lesson shows him at most twice, the lesson end included (checked in tests/lessons.mjs). */
defineProps<{ plain?: boolean }>()
</script>

<template>
  <!-- Fuchsi stands behind the card: feet are drawn before it, head and paws after it. -->
  <aside class="relative mx-auto my-10 w-full max-w-[36rem]" :class="!plain && 'pt-[5.5rem] pb-5'">
    <svg v-if="!plain" viewBox="0 0 200 40" class="absolute bottom-0 left-1/2 w-[200px] -translate-x-1/2" aria-hidden="true">
      <path d="M76 0V28M124 0V28" stroke="#3a2320" stroke-width="22" stroke-linecap="round" />
      <ellipse cx="71" cy="30" rx="18" ry="10" fill="#3a2320" /><ellipse cx="129" cy="30" rx="18" ry="10" fill="#3a2320" />
    </svg>
    <div class="relative rounded-2xl border-2 border-ink bg-tone-soft px-5 pb-5 sm:px-7 [&_code]:bg-white!" :class="plain ? 'pt-5' : 'pt-8'"><slot /></div>
    <svg v-if="!plain" viewBox="0 0 200 108" class="absolute top-0 left-1/2 w-[200px] -translate-x-1/2 overflow-visible" aria-hidden="true">
      <g transform="translate(40 2)"><FoxFace /></g>
      <g v-for="x in [22, 178]" :key="x" :transform="`translate(${x} 0)`">
        <rect x="-17" y="76" width="34" height="29" rx="14" fill="#3a2320" />
        <path d="M-5.500 94V103M5.500 94V103" stroke="#7d5a50" stroke-width="2.500" stroke-linecap="round" />
      </g>
    </svg>
  </aside>
</template>
