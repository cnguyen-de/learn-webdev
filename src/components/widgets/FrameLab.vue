<script setup lang="ts">
import { computed, ref, useTemplateRef, watch } from 'vue'
import { useElementVisibility, useRafFn } from '@vueuse/core'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('motion', 'frames')
const t = {
  de: { title: 'Frames pro Sekunde', task: 'Jeder Kreis zeigt die Position des Balls in einem Frame. Ab wie vielen Frames pro Sekunde wirkt die Bewegung für dich flüssig? Achte auf das Tempo und pass die Schrittweite an.', fps: 'Frames pro Sekunde (fps)', speed: 'Schrittweite (tempo)', judge: ['Du kannst die einzelnen Frames gut erkennen.', 'Die Bewegung kann noch ruckeln. Kinofilme laufen oft mit 24 fps.', 'Die Bewegung wirkt meist flüssiger. Die meisten Bildschirme zeigen 60 Frames pro Sekunde, manche 120 oder mehr.'], name: 'tempo', frame: 'Frame', perSecond: 'Strecke pro Sekunde' },
  en: { title: 'Frames per second', task: 'Each outline shows where the ball was in an earlier frame. Try different frame rates. When does the movement look smooth to you? Watch the ball’s speed as you adjust the step size too.', fps: 'Frames per second (fps)', speed: 'Step size (speed)', judge: ['You can see each frame separately.', 'The movement may still look jerky. Most films run at 24 fps.', 'The movement usually looks smoother now. Most screens show 60 frames per second, and some show 120 or more.'], name: 'speed', frame: 'Frame', perSecond: 'Distance per second' },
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
