<script setup lang="ts">
import { computed, ref, useTemplateRef, watch } from 'vue'
import { useElementSize } from '@vueuse/core'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('layout', 'resize')
const t = {
  de: { title: 'Handy oder Laptop?', task: 'Stell die Breite auf Handyformat ein und schau dir die Karten an. Was ändert sich, wenn du flex-wrap einschaltest?', width: 'Bildschirmbreite', phone: 'Handy', tablet: 'Tablet', laptop: 'Laptop', squeezed: 'Die Karten sind zu schmal für den Text. Ein Teil davon fehlt.', fits: 'Karten, die nicht mehr in die Zeile passen, stehen in der nächsten.', roomy: 'Alle Karten passen in eine Reihe.' },
  en: { title: 'Phone or laptop?', task: 'Narrow the screen to the width of a phone. Watch the cards as you switch on flex-wrap. What changes?', width: 'Screen width', phone: 'Phone', tablet: 'Tablet', laptop: 'Laptop', squeezed: 'The cards are too narrow to show all the text.', fits: 'Cards that don’t fit move to the next row.', roomy: 'All the cards fit in one row.' },
}[props.lang]
const size = ref(90)
const wrap = ref(false)
/** Judged by real pixels: on a phone even the widest setting is still phone size. */
const { width } = useElementSize(useTemplateRef('screen'), { width: 880, height: 0 })
const device = computed(() => `${Math.round(width.value)} px (${width.value < 480 ? t.phone : width.value < 760 ? t.tablet : t.laptop})`)
const tight = computed(() => width.value < 470)
const small = computed(() => size.value < 45)
const seen = ref(new Set<string>())
const CARDS = [{ name: { de: 'Strandtag', en: 'Beach day' }, bg: '#1f6466', fg: '#ffc53d' }, { name: { de: 'Bergtour', en: 'Hill walk' }, bg: '#3c2a63', fg: '#ff8fb6' }, { name: { de: 'Museum', en: 'Museum' }, bg: '#c94f33', fg: '#ffe3b8' }, { name: { de: 'Stadttour', en: 'City tour' }, bg: '#24508a', fg: '#a8d5ff' }]
watch([size, wrap], () => {
  if (small.value) seen.value.add(wrap.value ? 'wrap' : 'nowrap')
  if (seen.value.size === 2) complete()
})
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
      <label class="flex-[1_1_16rem] font-semibold">{{ t.width }}: {{ device }}<input v-model.number="size" type="range" min="28" max="100" /></label>
      <button type="button" role="switch" :aria-checked="wrap" class="flex min-h-12 items-center gap-3 rounded-2xl bg-night px-4 font-mono text-white" @click="wrap = !wrap">
        <span class="relative h-7 w-12 rounded-full transition-colors" :class="wrap ? 'bg-leaf' : 'bg-white/30'"><span class="absolute top-1 left-1 size-5 rounded-full bg-white transition-transform duration-300 ease-spring" :class="wrap && 'translate-x-5'" /></span>
        flex-wrap: {{ wrap ? 'wrap' : 'nowrap' }}
      </button>
    </div>
    <div class="mt-5 h-[27rem]">
      <div class="mx-auto h-full rounded-2xl bg-ink p-2.5 transition-[width] duration-150" :style="{ width: `${size}%` }">
        <div ref="screen" class="h-full overflow-x-hidden overflow-y-auto rounded-lg bg-white p-2.5">
          <div class="flex gap-2.5" :class="wrap ? 'flex-wrap' : 'flex-nowrap'">
            <div v-for="(c, i) in CARDS" :key="c.name.en" class="h-36 min-w-0 overflow-hidden rounded-lg text-white" :class="wrap ? 'flex-[1_1_6.5rem]' : 'flex-1'" :style="{ background: c.bg }"><svg viewBox="0 0 100 60" preserveAspectRatio="xMidYMid slice" class="h-24 w-full" aria-hidden="true"><circle v-if="i === 0" cx="50" cy="60" r="34" :fill="c.fg" /><path v-else-if="i === 1" d="M10 60L40 8L58 60ZM50 60L76 20L96 60Z" :fill="c.fg" /><path v-else-if="i === 2" d="M50 4L86 20V26H14V20ZM20 30H28V50H20ZM38 30H46V50H38ZM54 30H62V50H54ZM72 30H80V50H72ZM14 53H86V60H14Z" :fill="c.fg" /><path v-else d="M8 60V28H28V60ZM32 60V12H50V60ZM54 60V34H70V60ZM74 60V20H92V60Z" :fill="c.fg" /></svg><p class="px-3 py-2 font-semibold whitespace-nowrap">{{ c.name[lang] }}</p></div>
          </div>
        </div>
      </div>
    </div>
    <p class="mt-4 font-semibold" role="status">{{ !tight ? t.roomy : wrap ? t.fits : t.squeezed }}</p>
  </WidgetFrame>
</template>
