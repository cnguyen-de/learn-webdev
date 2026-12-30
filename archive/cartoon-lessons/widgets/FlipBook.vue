<script setup lang="ts">
import { computed, ref, useTemplateRef, watch } from 'vue'
import { useElementVisibility, useRafFn } from '@vueuse/core'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import AnimalHead from '~/components/animals/AnimalHead.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('motion', 'flipbook')
const t = {
  de: { title: 'Das Daumenkino', task: 'Ein Film besteht aus vielen Einzelbildern. Finde heraus, ab wann es flüssig aussieht. Und mach den Hasen schneller!', fps: 'Bilder pro Sekunde', speed: 'Schritt pro Bild', judge: ['Das ist eher eine Diashow.', 'Schon besser, aber es ruckelt.', 'Schön flüssig! So laufen echte Spiele.'], name: 'tempo', frame: 'Bild' },
  en: { title: 'The flip book', task: 'A film is made of many single pictures. Find out when it starts to look smooth. And make the rabbit faster!', fps: 'Pictures per second', speed: 'Step per picture', judge: ['That is more of a slide show.', 'Better, but it stutters.', 'Nice and smooth! This is how real games run.'], name: 'speed', frame: 'Picture' },
}[props.lang]
const fps = ref(2)
const speed = ref(4)
const x = ref(0)
const frame = ref(0)
const touched = ref(false)
const stage = useTemplateRef('stage')
const visible = useElementVisibility(stage)
const judge = computed(() => t.judge[fps.value < 10 ? 0 : fps.value < 26 ? 1 : 2])
let waited = 0
useRafFn(({ delta }) => {
  if (!visible.value) return
  waited += Math.min(delta, 1000)
  const step = 1000 / fps.value
  // Speed is scaled so the rabbit covers a similar distance at every frame rate.
  while (waited >= step) {
    waited -= step
    x.value = (x.value + speed.value * Math.min(1, 14 / fps.value)) % 115
    frame.value++
  }
})
watch(speed, () => (touched.value = true))
watch([fps, touched], () => fps.value >= 26 && touched.value && complete())
const hop = computed(() => Math.abs(Math.sin(x.value / 5)) * 26)
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div ref="stage" class="relative h-56 overflow-hidden rounded-3xl bg-[#bfe8f7]">
      <svg viewBox="0 0 800 220" preserveAspectRatio="xMidYMax slice" class="absolute inset-0 size-full" aria-hidden="true"><circle cx="680" cy="56" r="28" fill="#ffe08a" /><path d="M0 150Q200 90 420 140T800 120V220H0Z" fill="#9bd38a" /><path d="M0 188H800V220H0Z" fill="#66b35c" /></svg>
      <AnimalHead kind="rabbit" class="absolute bottom-6 w-24" :style="{ left: `${x - 12}%`, transform: `translateY(${-hop}px)` }" />
      <span class="absolute top-3 left-4 rounded-full bg-white px-3 font-mono text-sm tabular-nums">{{ t.frame }} {{ frame }}</span>
    </div>
    <div class="mt-4 grid gap-5 sm:grid-cols-2">
      <label class="font-semibold">{{ t.fps }}: {{ fps }}<input v-model.number="fps" type="range" min="1" max="60" /></label>
      <label class="font-semibold">{{ t.speed }}: {{ speed }}<input v-model.number="speed" type="range" min="1" max="12" /></label>
    </div>
    <pre class="mt-3 overflow-x-auto rounded-2xl bg-night p-4 font-mono text-white">x = x + {{ t.name }}   <span class="text-[#a394bd]">// {{ Math.round(x) }}</span></pre>
    <p class="mt-3 font-semibold" role="status">{{ judge }}</p>
  </WidgetFrame>
</template>
