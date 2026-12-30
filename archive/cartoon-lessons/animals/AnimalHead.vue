<script setup lang="ts">
import { computed, useId } from 'vue'
import FoxFace from './FoxFace.vue'

export type AnimalKind = 'cat' | 'bear' | 'owl' | 'fox' | 'rabbit' | 'frog' | 'dog'
const props = withDefaults(
  defineProps<{ kind: AnimalKind; mood?: 'happy' | 'wow' | 'sleep' | 'sly' | 'sad'; fur?: string }>(),
  { mood: 'happy' },
)

const id = useId()
const LOOK: Record<AnimalKind, { fur: string; light: string; dark: string }> = {
  cat: { fur: '#6d5a86', light: '#f7e9dc', dark: '#4d3d63' },
  bear: { fur: '#a9683f', light: '#f0c998', dark: '#7d4727' },
  owl: { fur: '#8a6a4f', light: '#f6e3c1', dark: '#5f4632' },
  fox: { fur: '#f07a32', light: '#fff6ea', dark: '#b84f16' },
  rabbit: { fur: '#efe6f0', light: '#ffffff', dark: '#cbb8d1' },
  frog: { fur: '#6cbf58', light: '#e6f5b0', dark: '#3f8a3a' },
  dog: { fur: '#f3e2c7', light: '#ffffff', dark: '#b97b49' },
}
const c = computed(() => ({ ...LOOK[props.kind], ...(props.fur && { fur: props.fur }) }))
const eyeY = computed(() => (props.kind === 'frog' ? 27 : 54))
const eyeX = computed(() => (props.kind === 'owl' ? [45, 75] : props.kind === 'frog' ? [38, 82] : [46, 74]))
const open = computed(() => props.mood !== 'sleep')
</script>

<template>
  <svg viewBox="0 0 120 120" class="block overflow-visible" aria-hidden="true">
    <defs>
      <clipPath :id="`${id}-head`"><path d="M60 20C86 20 98 36 98 56C98 76 82 87 60 87C38 87 22 76 22 56C22 36 34 20 60 20Z" /></clipPath>
      <clipPath :id="`${id}-body`"><path d="M24 120C22 94 38 78 60 78C82 78 98 94 96 120Z" /></clipPath>
    </defs>

    <!-- body -->
    <g :clip-path="`url(#${id}-body)`">
      <rect y="74" width="120" height="50" :fill="c.fur" />
      <ellipse cx="60" cy="122" rx="22" ry="30" :fill="c.light" />
      <path d="M74 74C96 88 92 108 84 122H122V74Z" :fill="c.dark" opacity=".28" />
    </g>

    <FoxFace v-if="kind === 'fox'" :mood="mood" />
    <template v-else>
    <!-- ears -->
    <g v-if="kind === 'cat'">
      <path d="M26 48L25 12Q26 7 31 10L56 27Z" :fill="c.fur" /><path d="M94 48L95 12Q94 7 89 10L64 27Z" :fill="c.dark" />
      <path d="M32 36L31 19L44 28Z" fill="#ffb3c6" /><path d="M88 36L89 19L76 28Z" fill="#f08fab" />
    </g>
    <g v-else-if="kind === 'bear'">
      <circle cx="33" cy="26" r="13" :fill="c.fur" /><circle cx="87" cy="26" r="13" :fill="c.dark" />
      <circle cx="33" cy="27" r="6.5" :fill="c.light" /><circle cx="87" cy="27" r="6.5" :fill="c.light" opacity=".8" />
    </g>
    <g v-else-if="kind === 'rabbit'">
      <ellipse cx="44" cy="8" rx="10" ry="30" :fill="c.fur" transform="rotate(-8 44 8)" /><ellipse cx="77" cy="8" rx="10" ry="30" :fill="c.dark" transform="rotate(10 77 8)" />
      <ellipse cx="44" cy="8" rx="4.5" ry="21" fill="#ffb3c6" transform="rotate(-8 44 8)" /><ellipse cx="77" cy="8" rx="4.5" ry="21" fill="#f08fab" transform="rotate(10 77 8)" />
    </g>
    <g v-else-if="kind === 'owl'">
      <path d="M27 42L22 10Q40 14 52 26Z" :fill="c.fur" /><path d="M93 42L98 10Q80 14 68 26Z" :fill="c.dark" />
    </g>
    <g v-else-if="kind === 'frog'">
      <circle cx="38" cy="26" r="16" :fill="c.fur" /><circle cx="82" cy="26" r="16" :fill="c.dark" /><circle cx="81" cy="27" r="14.5" :fill="c.fur" />
      <circle cx="38" cy="26" r="10.5" fill="#fff" /><circle cx="82" cy="26" r="10.5" fill="#fff" />
    </g>

    <!-- head -->
    <g :clip-path="`url(#${id}-head)`">
      <rect width="120" height="120" :fill="c.fur" />
      <template v-if="kind === 'cat'">
        <path d="M60 18L53 34H67Z M43 22L42 34L49 32Z M77 22L78 34L71 32Z" :fill="c.dark" />
        <ellipse cx="60" cy="76" rx="20" ry="13" :fill="c.light" />
      </template>
      <ellipse v-else-if="kind === 'bear'" cx="60" cy="71" rx="17" ry="13" :fill="c.light" />
      <template v-else-if="kind === 'dog'">
        <path d="M60 18C86 18 104 34 98 58C86 64 68 60 66 42Z" :fill="c.dark" />
        <ellipse cx="60" cy="74" rx="18" ry="13" :fill="c.light" />
      </template>
      <template v-else-if="kind === 'owl'">
        <circle cx="44" cy="54" r="18" :fill="c.light" /><circle cx="76" cy="54" r="18" :fill="c.light" />
      </template>
      <ellipse v-else-if="kind === 'frog'" cx="60" cy="82" rx="30" ry="14" :fill="c.light" />
      <path d="M78 14C98 40 92 74 68 92H124V14Z" fill="#2a1b3d" opacity=".13" />
      <ellipse cx="42" cy="28" rx="13" ry="5" fill="#fff" opacity=".28" transform="rotate(-24 42 28)" />
    </g>
    <g v-if="kind === 'dog'">
      <path d="M34 28C16 26 12 48 18 66C22 74 32 70 32 58Z" :fill="c.dark" /><path d="M86 28C104 26 108 48 102 66C98 74 88 70 88 58Z" fill="#96602f" />
    </g>

    <!-- eyes -->
    <g v-if="open" class="origin-center animate-[blink_4.6s_infinite] [transform-box:fill-box]">
      <g v-for="x in eyeX" :key="x">
        <circle :cx="x" :cy="eyeY" :r="mood === 'wow' ? 7.5 : 5.6" fill="#231532" />
        <circle :cx="x - 1.9" :cy="eyeY - 2.2" :r="mood === 'wow' ? 2.7 : 2" fill="#fff" />
      </g>
    </g>
    <g v-else fill="none" stroke="#231532" stroke-width="3" stroke-linecap="round">
      <path v-for="x in eyeX" :key="x" :d="`M${x - 6} ${eyeY}q6 5 12 0`" />
    </g>
    <g v-if="mood === 'sly'" fill="none" stroke="#231532" stroke-width="3.4" stroke-linecap="round"><path d="M37 44L53 49" /><path d="M83 44L67 49" /></g>
    <g v-if="mood === 'sad'" fill="none" stroke="#231532" stroke-width="3" stroke-linecap="round"><path d="M38 46L50 42" /><path d="M82 46L70 42" /></g>

    <!-- nose and mouth -->
    <path v-if="kind === 'owl'" d="M54 60Q60 56 66 60L60 72Z" fill="#f2a73b" />
    <template v-else>
      <ellipse v-if="kind !== 'frog'" cx="60" cy="66" :rx="kind === 'rabbit' ? 4 : 5.6" :ry="kind === 'rabbit' ? 3 : 4" :fill="['cat', 'rabbit'].includes(kind) ? '#f07f9d' : '#33202c'" />
      <ellipse v-if="mood === 'wow'" cx="60" cy="77" rx="5" ry="6" fill="#5b2333" />
      <path v-else-if="mood === 'sad'" d="M53 79Q60 73 67 79" fill="none" stroke="#33202c" stroke-width="2.8" stroke-linecap="round" />
      <path v-else-if="kind === 'frog'" d="M38 62Q60 82 82 62" fill="none" stroke="#2b5a2a" stroke-width="3.2" stroke-linecap="round" />
      <path v-else d="M50 72Q55 79 60 72Q65 79 70 72" fill="none" stroke="#33202c" stroke-width="2.8" stroke-linecap="round" />
      <path v-if="kind === 'rabbit' && mood !== 'wow'" d="M56.500 76h7v6q-3.500 2.500-7 0z" fill="#fff" stroke="#cbb8d1" stroke-width="1" />
    </template>
    <g fill="#ff7d8e" opacity=".42"><ellipse cx="33" cy="67" rx="6.500" ry="4.200" /><ellipse cx="87" cy="67" rx="6.500" ry="4.200" /></g>
    <g v-if="kind === 'cat'" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".75"><path d="M31 74L15 71M31 79L16 82M89 74L105 71M89 79L104 82" /></g>
    </template>
    <slot />
  </svg>
</template>
