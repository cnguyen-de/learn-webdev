<script setup lang="ts">
import { computed, ref, useTemplateRef, watch } from 'vue'
import { useElementSize } from '@vueuse/core'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('layout', 'resize')
const t = {
  de: { title: 'Handy oder Laptop?', task: 'Zieh die Breite klein und groß. Schalte dann flex-wrap ein und vergleiche.', width: 'Breite vom Bildschirm', phone: 'Handy', tablet: 'Tablet', laptop: 'Laptop', squeezed: 'Zu eng. Die Karten werden gequetscht und die Texte abgeschnitten.', fits: 'Was keinen Platz hat, rutscht in die nächste Zeile.', roomy: 'Genug Platz für eine Reihe.' },
  en: { title: 'Phone or laptop?', task: 'Drag the width small and large. Then switch flex-wrap on and compare.', width: 'Width of the screen', phone: 'Phone', tablet: 'Tablet', laptop: 'Laptop', squeezed: 'Too tight. The cards are squeezed and the texts cut off.', fits: 'Whatever has no room moves to the next line.', roomy: 'Enough room for one row.' },
}[props.lang]
const size = ref(90)
const wrap = ref(false)
/** Judged by real pixels: on a phone even the widest setting is still phone size. */
const { width } = useElementSize(useTemplateRef('screen'), { width: 880, height: 0 })
const device = computed(() => `${Math.round(width.value)} px (${width.value < 480 ? t.phone : width.value < 760 ? t.tablet : t.laptop})`)
const tight = computed(() => width.value < 470)
const small = computed(() => size.value < 45)
const seen = ref(new Set<string>())
const CARDS = [{ name: 'Night Shift', bg: '#1f6466', fg: '#ffc53d' }, { name: 'Glass City', bg: '#3c2a63', fg: '#ff8fb6' }, { name: 'Backyard', bg: '#c94f33', fg: '#ffe3b8' }, { name: 'Slow Rain', bg: '#24508a', fg: '#a8d5ff' }]
watch([size, wrap], () => {
  if (small.value) seen.value.add(wrap.value ? 'small-wrap' : 'small')
  if (wrap.value && size.value > 75) seen.value.add('big-wrap')
  if (seen.value.has('small-wrap') && seen.value.has('big-wrap')) complete()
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
        <div ref="screen" class="h-full overflow-hidden rounded-lg bg-white p-2.5">
          <div class="flex gap-2.5" :class="wrap ? 'flex-wrap' : 'flex-nowrap'">
            <div v-for="(c, i) in CARDS" :key="c.name" class="h-36 min-w-0 overflow-hidden rounded-lg text-white" :class="wrap ? 'flex-[1_1_6.5rem]' : 'flex-1'" :style="{ background: c.bg }"><svg viewBox="0 0 100 60" preserveAspectRatio="xMidYMid slice" class="h-24 w-full" aria-hidden="true"><circle v-if="i === 0" cx="50" cy="60" r="34" :fill="c.fg" /><path v-else-if="i === 1" d="M10 60L40 8L58 60ZM50 60L76 20L96 60Z" :fill="c.fg" /><path v-else-if="i === 2" d="M12 14H88V24H12ZM12 32H66V42H12ZM12 50H80V60H12Z" :fill="c.fg" /><path v-else d="M20 6V34M40 18V54M60 4V30M80 22V56" :stroke="c.fg" stroke-width="7" stroke-linecap="round" /></svg><p class="px-3 py-2 font-semibold whitespace-nowrap">{{ c.name }}</p></div>
          </div>
        </div>
      </div>
    </div>
    <p class="mt-4 font-semibold" role="status">{{ !tight ? t.roomy : wrap ? t.fits : t.squeezed }}</p>
  </WidgetFrame>
</template>
