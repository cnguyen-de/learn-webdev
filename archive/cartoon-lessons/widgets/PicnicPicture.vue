<script setup lang="ts">
import AnimalHead from '~/components/animals/AnimalHead.vue'
</script>

<template>
  <div class="relative bg-[#8fd6f5]" aria-hidden="true">
    <svg viewBox="0 0 300 300" class="absolute inset-0 size-full">
      <circle cx="245" cy="52" r="26" fill="#ffcb3d" /><path d="M30 62a20 20 0 0 1 38-8 16 16 0 0 1 26 12 12 12 0 0 1-3 22H36a14 14 0 0 1-6-26z" fill="#fff" />
      <path d="M0 170Q80 120 160 160T300 145V300H0Z" fill="#6cbf6a" /><path d="M0 225Q120 195 300 215V300H0Z" fill="#ff7f7f" /><path d="M0 250Q120 220 300 240M0 280Q120 250 300 270" stroke="#fff" stroke-width="9" opacity=".6" fill="none" />
    </svg>
    <AnimalHead kind="rabbit" class="absolute bottom-[20%] left-[6%] w-[42%]" /><AnimalHead kind="bear" mood="wow" class="absolute right-[6%] bottom-[18%] w-[46%]" />
    <svg viewBox="0 0 300 300" class="absolute inset-0 size-full"><ellipse cx="150" cy="262" rx="56" ry="14" fill="#fff" /><path d="M108 258q4-40 42-40t42 40z" fill="#e8a24e" /><path d="M112 244q38-22 76 0" stroke="#fff5e0" stroke-width="9" fill="none" stroke-linecap="round" /><circle cx="150" cy="212" r="9" fill="#e0344c" /></svg>
  </div>
</template>
