<script setup lang="ts">
import { useId } from 'vue'

export type FoxMood = 'happy' | 'wow' | 'sleep' | 'sly' | 'sad'
/** Fuchsi's head as an SVG group, about 100 wide, centred on x = 60, chin at y = 95. */
withDefaults(defineProps<{ mood?: FoxMood; lookX?: number; lookY?: number }>(), { mood: 'happy', lookX: 0, lookY: 0 })
const id = useId()
const EYES = [37, 83]
</script>

<template>
  <g data-fuchsi>
    <defs>
      <clipPath :id="id"><path d="M60 96C50 90 26 80 11 59C9 52 16 38 25 31C35 22 48 20 60 20C72 20 85 22 95 31C104 38 111 52 109 59C94 80 70 90 60 96Z" /></clipPath>
    </defs>
    <path d="M16 46L17 5Q18 -1 24 3L54 24Z" fill="#3a2320" /><path d="M23 44L23 11Q24 7 28 10L50 26Z" fill="#fff3e4" />
    <path d="M104 46L103 5Q102 -1 96 3L66 24Z" fill="#3a2320" /><path d="M97 44L97 11Q96 7 92 10L70 26Z" fill="#f3dfcb" />
    <g :clip-path="`url(#${id})`">
      <rect width="120" height="120" fill="#f07a32" />
      <path d="M0 62C16 40 38 38 49 48C56 55 57 66 60 72C63 66 64 55 71 48C82 38 104 40 120 62V120H0Z" fill="#fff6ea" />
      <path d="M86 14C112 44 100 82 58 100H124V14Z" fill="#7a2c12" opacity=".13" />
      <ellipse cx="38" cy="29" rx="14" ry="4.500" fill="#fff" opacity=".25" transform="rotate(-20 38 29)" />
    </g>
    <g v-if="mood !== 'sleep'" class="animate-[blink_4.6s_infinite] [transform-box:fill-box] origin-center">
      <g v-for="x in EYES" :key="x" :transform="`translate(${lookX * 2.4} ${lookY * 2})`">
        <circle :cx="x" cy="54" :r="mood === 'wow' ? 6.8 : 5" fill="#2b1713" /><circle :cx="x - 1.700" cy="52" :r="mood === 'wow' ? 2.500 : 1.800" fill="#fff" />
      </g>
    </g>
    <g v-else fill="none" stroke="#2b1713" stroke-width="3" stroke-linecap="round"><path v-for="x in EYES" :key="x" :d="`M${x - 6} 54q6 5 12 0`" /></g>
    <g fill="none" stroke="#3a2320" stroke-linecap="round">
      <g v-if="mood === 'sly'" stroke-width="3.400"><path d="M28 43L43 48M92 43L77 48" /></g>
      <g v-if="mood === 'sad'" stroke-width="3"><path d="M29 47L41 42M91 47L79 42" /></g>
      <path d="M20 64L31 66M23 71L32 70M100 64L89 66M97 71L88 70" stroke-width="1.600" opacity=".55" />
      <path v-if="mood === 'sad'" d="M54 89Q60 85 66 89" stroke-width="2.400" />
      <path v-else-if="mood !== 'wow'" d="M51 83Q56 88 60 82Q64 88 69 83" stroke-width="2.400" />
    </g>
    <ellipse v-if="mood === 'wow'" cx="60" cy="87" rx="4" ry="4.500" fill="#7a2433" />
    <path d="M51 70Q60 65 69 70Q70 76 60 81Q50 76 51 70Z" fill="#4a2520" /><ellipse cx="57" cy="70.500" rx="3" ry="1.400" fill="#fff" opacity=".45" />
    <g fill="#ff7d6e" opacity=".32"><ellipse cx="31" cy="77" rx="6" ry="3.600" transform="rotate(24 31 77)" /><ellipse cx="89" cy="77" rx="6" ry="3.600" transform="rotate(-24 89 77)" /></g>
  </g>
</template>
