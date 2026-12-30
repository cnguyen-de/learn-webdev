<script setup lang="ts">
withDefaults(defineProps<{ color?: string }>(), { color: '#ffd23f' })
</script>

<template>
  <svg viewBox="0 0 100 90" class="block overflow-visible" aria-hidden="true">
    <path d="M10 48C4 40 6 34 12 38C20 46 34 46 44 44C40 20 52 8 66 8C82 8 90 22 86 36C84 44 80 48 80 54C84 74 66 84 44 84C22 84 6 70 10 48Z" :fill="color" />
    <path d="M14 66C30 80 66 80 80 56C82 76 64 84 44 84C30 84 20 78 14 66Z" fill="#2a1b3d" opacity=".14" />
    <path d="M28 54C40 48 56 52 60 60C54 74 32 74 28 54Z" fill="#2a1b3d" opacity=".12" /><path d="M27 52C39 46 55 50 59 58C53 71 31 71 27 52Z" fill="#fff" opacity=".35" />
    <path d="M84 24C94 22 100 26 98 30C96 35 88 36 83 34Z" fill="#f2762e" />
    <circle cx="70" cy="24" r="4.600" fill="#231532" /><circle cx="68.600" cy="22.300" r="1.700" fill="#fff" />
    <ellipse cx="74" cy="34" rx="5" ry="3" fill="#ff7d8e" opacity=".5" />
  </svg>
</template>
