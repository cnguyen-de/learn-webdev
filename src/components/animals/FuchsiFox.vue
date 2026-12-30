<script setup lang="ts">
import { computed, onMounted, useTemplateRef } from 'vue'
import { useElementBounding, useMouse } from '@vueuse/core'
import FoxFace, { type FoxMood } from './FoxFace.vue'

/** The mascot: a sitting plush fox with long noodle arms and legs. */
const props = withDefaults(defineProps<{ pose?: 'sit' | 'wave' | 'point' | 'cheer'; mood?: FoxMood; follow?: boolean }>(), { pose: 'sit', mood: 'happy' })

// Each limb: orange upper part, then dark sock.
const ARMS = {
  rest: { up: 'M66 128C50 144 44 160 48 172', low: 'M48 172C52 186 66 194 82 196' },
  restR: { up: 'M134 128C150 144 156 160 152 172', low: 'M152 172C148 186 134 194 118 196' },
  high: { up: 'M64 130C48 134 34 124 28 108', low: 'M28 108C22 92 20 78 24 62' },
  highR: { up: 'M136 130C152 134 166 124 172 108', low: 'M172 108C178 92 180 78 176 62' },
  pointR: { up: 'M136 130C150 142 164 144 176 138', low: 'M176 138C190 132 200 126 212 122' },
}
const left = computed(() => (props.pose === 'cheer' ? ARMS.high : ARMS.rest))
const right = computed(() => ({ sit: ARMS.restR, wave: ARMS.highR, point: ARMS.pointR, cheer: ARMS.highR })[props.pose])

const root = useTemplateRef<SVGSVGElement>('root')
const { x, y } = useMouse({ type: 'client', touch: true })
const { left: bx, top: by, width, height, update } = useElementBounding(root)
onMounted(update)
const clamp = (n: number) => Math.max(-1, Math.min(1, n))
const lookX = computed(() => (props.follow && x.value ? clamp((x.value - bx.value - width.value / 2) / 220) : 0))
const lookY = computed(() => (props.follow && y.value ? clamp((y.value - by.value - height.value / 4) / 220) : 0))
</script>

<template>
  <svg ref="root" viewBox="0 0 220 290" class="block overflow-visible" aria-hidden="true">
    <!-- tail -->
    <g class="origin-[140px_225px] animate-[sway_3.200s_ease-in-out_infinite_alternate]">
      <path d="M130 222C160 236 196 222 204 190C208 172 200 158 192 152C188 172 172 184 146 190Z" fill="#e0672a" />
      <path d="M204 190C208 172 200 158 192 152C189 166 181 176 168 183C178 194 192 198 202 197Z" fill="#fff6ea" />
    </g>
    <!-- body -->
    <path d="M100 104C70 104 54 146 50 186C46 226 66 240 100 240S154 226 150 186C146 146 130 104 100 104Z" fill="#f07a32" />
    <path d="M100 108C82 112 74 146 72 178C70 210 80 226 100 226S130 210 128 178C126 146 118 112 100 108Z" fill="#fff6ea" />
    <path d="M118 108C140 130 148 200 116 239C144 236 154 220 150 186C146 146 134 112 118 108Z" fill="#7a2c12" opacity=".14" />
    <!-- legs -->
    <g fill="none" stroke-linecap="round" stroke-width="24">
      <path d="M76 226C66 234 60 240 58 248" stroke="#f07a32" /><path d="M58 248C55 258 54 266 55 274" stroke="#3a2320" />
      <path d="M124 226C134 234 140 240 142 248" stroke="#d9642a" /><path d="M142 248C145 258 146 266 145 274" stroke="#2f1b19" />
    </g>
    <ellipse cx="50" cy="278" rx="18" ry="11" fill="#3a2320" /><ellipse cx="150" cy="278" rx="18" ry="11" fill="#2f1b19" />
    <!-- arms -->
    <g fill="none" stroke-linecap="round" stroke-width="20">
      <g><path :d="left.low" stroke="#3a2320" /><path :d="left.up" stroke="#f07a32" /></g>
      <g :class="pose === 'wave' && 'origin-[138px_130px] animate-[wave_.7s_ease-in-out_infinite_alternate]'"><path :d="right.low" stroke="#2f1b19" /><path :d="right.up" stroke="#e0672a" /></g>
    </g>
    <!-- head -->
    <g class="origin-[100px_110px] animate-[nod_4s_ease-in-out_infinite_alternate]"><g transform="translate(28 -2) scale(1.2)"><FoxFace :mood="mood" :look-x="lookX" :look-y="lookY" /></g></g>
  </svg>
</template>
