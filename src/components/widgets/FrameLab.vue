<script setup lang="ts">
import { computed, ref, useTemplateRef, watch } from 'vue'
import { useElementVisibility, useRafFn } from '@vueuse/core'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('motion', 'frames')
const t = {
  de: { title: 'Bilder pro Sekunde', task: 'Jeder Abdruck ist ein gezeichnetes Bild. Ab welcher Bildrate wirkt die Bewegung flüssig? Achte auch darauf, wie schnell der Ball dabei wird, und passe die Schrittweite an.', fps: 'Bilder pro Sekunde (fps)', speed: 'Schrittweite (tempo)', judge: ['Du siehst jedes Bild einzeln.', 'Bewegung ist erkennbar, ruckelt aber. Kinofilme laufen mit 24.', 'Flüssig. Die meisten Bildschirme zeigen 60 Bilder pro Sekunde, manche 120 oder mehr.'], name: 'tempo', frame: 'Bild', perSecond: 'Strecke pro Sekunde' },
  en: { title: 'Frames per second', task: 'Every print is one drawn frame. At which frame rate does the movement look smooth? Watch how fast the ball gets as well, and adjust the step size.', fps: 'Frames per second (fps)', speed: 'Step size (speed)', judge: ['You see every single frame.', 'You can tell it moves, but it stutters. Cinema films run at 24.', 'Smooth. Most screens show 60 frames per second, some 120 or more.'], name: 'speed', frame: 'Frame', perSecond: 'Distance per second' },
}[props.lang]
const fps = ref(2)
const speed = ref(10)
const x = ref(0)
const TRACK = 300 // width of the stage in steps
const frame = ref(0)
const trail = ref<{ id: number; x: number }[]>([])
const touched = ref(false)
const stage = useTemplateRef('stage')
const visible = useElementVisibility(stage)
const judge = computed(() => t.judge[fps.value < 10 ? 0 : fps.value < 26 ? 1 : 2])
let waited = 0
useRafFn(({ delta }) => {
  if (!visible.value) return
  waited += Math.min(delta, 1000)
  const step = 1000 / fps.value
  while (waited >= step) {
    waited -= step
    trail.value = [...trail.value, { id: frame.value, x: x.value }].slice(-14)
    x.value += speed.value
    if (x.value > TRACK) {
      x.value = 0
      trail.value = []
    }
    frame.value++
  }
})
watch(speed, () => (touched.value = true))
watch([fps, touched], () => fps.value >= 26 && touched.value && complete())
/** The ball bounces while it travels. */
const height = (at: number) => 24 + Math.abs(Math.sin(at / 33)) * 110
const left = (at: number) => `${(at / TRACK) * 100}%`
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div ref="stage" class="relative h-56 overflow-hidden rounded-2xl bg-night">
      <span class="absolute inset-x-0 bottom-0 h-6 bg-[#332d40]" />
      <span v-for="(p, i) in trail" :key="p.id" class="absolute size-10 -translate-x-1/2 rounded-full border-2 border-tone" :style="{ left: left(p.x), bottom: `${height(p.x)}px`, opacity: (i + 1) / 20 }" />
      <span class="absolute size-10 -translate-x-1/2 rounded-full bg-tone" :style="{ left: left(x), bottom: `${height(x)}px` }" />
      <span class="absolute top-3 left-4 font-mono text-sm text-white tabular-nums">{{ t.frame }} {{ frame }}</span>
    </div>
    <div class="mt-4 grid gap-5 sm:grid-cols-2">
      <label class="font-semibold">{{ t.fps }}: {{ fps }}<input v-model.number="fps" type="range" min="1" max="60" /></label>
      <label class="font-semibold">{{ t.speed }}: {{ speed }}<input v-model.number="speed" type="range" min="1" max="20" /></label>
    </div>
    <pre class="mt-3 overflow-x-auto rounded-2xl bg-night p-4 font-mono text-white">x = x + {{ t.name }}   <span class="text-[#a394bd]">// {{ Math.round(x) }}</span></pre>
    <p class="mt-3 tabular-nums">{{ t.perSecond }}: {{ fps }} × {{ speed }} = <strong>{{ fps * speed }}</strong></p>
    <p class="mt-1 font-semibold" role="status">{{ judge }}</p>
  </WidgetFrame>
</template>
