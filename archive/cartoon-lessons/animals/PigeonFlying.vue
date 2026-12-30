<script setup lang="ts">
withDefaults(defineProps<{ cargo?: 'none' | 'letter' | 'box' | 'chest'; flying?: boolean }>(), { cargo: 'letter', flying: true })
</script>

<template>
  <svg viewBox="0 0 140 110" class="block overflow-visible" aria-hidden="true">
    <path d="M34 48L4 36Q2 46 12 52Q2 56 6 64L40 62Z" fill="#6f7d96" />
    <g class="origin-[60px_44px]" :class="flying && 'animate-[flap_.36s_ease-in-out_infinite_alternate]'"><path d="M50 46C52 20 40 6 22 2C24 22 34 40 58 54Z" fill="#7d8ca7" /></g>
    <path d="M28 54C34 36 64 34 80 40C84 24 98 18 108 24C120 30 118 44 112 52C108 72 88 80 66 78C46 76 32 68 28 54Z" fill="#9fb0cb" />
    <path d="M36 62C54 76 92 74 113 48C110 72 88 80 66 78C50 76.500 40 71 36 62Z" fill="#6f7d96" opacity=".55" />
    <path d="M82 38C88 52 104 56 113 50C111 60 98 64 88 58C82 54 80 46 82 38Z" fill="#4fb9a8" />
    <g class="origin-[66px_46px]" :class="flying && 'animate-[flap_.36s_ease-in-out_infinite_alternate]'"><path d="M56 50C64 24 56 8 40 -2C36 20 32 40 44 56C52 64 74 62 80 54Z" fill="#c3d0e4" /><path d="M44 56C52 64 74 62 80 54C68 56 54 54 46 44Z" fill="#7d8ca7" /></g>
    <path d="M116 34L130 39L115 43Z" fill="#f2a73b" />
    <circle cx="103" cy="33" r="5" fill="#231532" /><circle cx="101.500" cy="31" r="1.800" fill="#fff" />
    <g v-if="cargo !== 'none'" stroke="#e0862f" stroke-width="3" stroke-linecap="round"><path d="M62 76L64 86M76 76L74 86" /></g>
    <g v-if="cargo === 'letter'"><rect x="50" y="84" width="38" height="25" rx="3" fill="#fffaf0" /><path d="M51 86L69 99L87 86" fill="none" stroke="#d9c7ae" stroke-width="2.500" /></g>
    <g v-else-if="cargo === 'box'"><rect x="48" y="84" width="42" height="30" rx="4" fill="#d79a5b" /><rect x="65" y="84" width="8" height="30" fill="#f0c998" /><path d="M78 84h8a4 4 0 0 1 4 4v22a4 4 0 0 1-4 4h-8z" fill="#8a5427" opacity=".3" /></g>
    <g v-else-if="cargo === 'chest'"><rect x="48" y="88" width="42" height="27" rx="4" fill="#3d8f6a" /><path d="M48 98V94a10 10 0 0 1 10-10h22a10 10 0 0 1 10 10v4z" fill="#4fae83" /><rect x="63" y="93" width="12" height="13" rx="3" fill="#ffcb3d" /><circle cx="69" cy="99" r="2.400" fill="#2a1b3d" /></g>
  </svg>
</template>
