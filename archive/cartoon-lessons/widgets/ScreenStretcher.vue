<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import AnimalHead, { type AnimalKind } from '~/components/animals/AnimalHead.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('layout', 'resize')
const t = {
  de: { title: 'Handy oder Laptop?', task: 'Mach den Bildschirm schmal und breit. Schalte dann das Umbrechen ein und schau nochmal.', width: 'Breite vom Bildschirm', phone: 'Handy', tablet: 'Tablet', laptop: 'Laptop', squeezed: 'Aua! Hier passt nicht alles rein.', fits: 'Passt! Was keinen Platz hat, rutscht einfach in die nächste Reihe.', roomy: 'Viel Platz für alle.' },
  en: { title: 'Phone or laptop?', task: 'Make the screen narrow and wide. Then switch wrapping on and look again.', width: 'Width of the screen', phone: 'Phone', tablet: 'Tablet', laptop: 'Laptop', squeezed: 'Ouch! Not everything fits in here.', fits: 'It fits! Whatever has no room slips into the next row.', roomy: 'Plenty of room for everyone.' },
}[props.lang]
const size = ref(90)
const wrap = ref(false)
const device = computed(() => (size.value < 45 ? t.phone : size.value < 75 ? t.tablet : t.laptop))
const small = computed(() => size.value < 45)
const seen = ref(new Set<string>())
const ANIMALS: AnimalKind[] = ['cat', 'dog', 'bear', 'rabbit']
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
      <div class="mx-auto h-full rounded-[1.6rem] bg-ink p-2.5 transition-[width] duration-150" :style="{ width: `${size}%` }">
        <div class="h-full overflow-hidden rounded-2xl bg-white p-2.5">
          <div class="flex gap-2.5" :class="wrap ? 'flex-wrap' : 'flex-nowrap'">
            <div v-for="a in ANIMALS" :key="a" class="grid h-36 min-w-0 place-items-end justify-center overflow-hidden rounded-xl bg-tone-mid" :class="wrap ? 'flex-[1_1_6.5rem]' : 'flex-1'"><AnimalHead :kind="a" class="w-24" /></div>
          </div>
        </div>
      </div>
    </div>
    <p class="mt-4 font-semibold" role="status">{{ !small ? t.roomy : wrap ? t.fits : t.squeezed }}</p>
  </WidgetFrame>
</template>
