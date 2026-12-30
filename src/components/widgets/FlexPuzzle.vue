<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useTemplateRef, watch } from 'vue'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import BaseButton from '~/components/ui/BaseButton.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('layout', 'flex')
type Style = Record<string, string>

const t = {
  de: {
    title: 'Flexbox-Puzzle', task: 'Ändere die Einstellungen des Containers, bis die Kacheln in den gestrichelten Feldern liegen.', next: 'Nächstes Level', level: 'Level', end: 'Du hast alle Level gelöst. Für viele Layouts reichen diese drei Eigenschaften aus.', again: 'Nochmal von vorn', back: 'Voriges Level',
    tips: ['`justify-content` verteilt die Kacheln entlang der Reihe.', 'Schieb alle drei Kacheln ans Ende der Reihe.', 'Verteil die Kacheln wie in vielen Kopfzeilen gleichmäßig zwischen dem linken und dem rechten Rand.', 'Mit `align-items` richtest du die Kacheln quer zur Reihe aus.', 'Mit beiden Eigenschaften zusammen bekommst du die Kachel genau in die Mitte.', 'Mit `column` stehen die Kacheln untereinander. In welche Richtung wirkt `align-items` jetzt?'],
  },
  en: {
    title: 'Flexbox puzzle', task: 'Change the container’s CSS to move the tiles into the dashed outlines.', next: 'Next level', level: 'Level', end: 'You’ve finished all the levels. You can use these three properties in most layouts.', again: 'Start again', back: 'Previous level',
    tips: ['`justify-content` controls how the tiles are spaced along the row.', 'Move all three tiles to the end of the row.', 'Many page headers have an item at each end with the rest spaced evenly between them.', '`align-items` moves the tiles up or down in the row.', 'Use both properties to put the tile in the centre.', 'With `column`, the tiles run from top to bottom. What does `align-items` control now?'],
  },
}[props.lang]

const VALUES: Record<string, string[]> = {
  'justify-content': ['start', 'center', 'end', 'space-between'],
  'align-items': ['start', 'center', 'end'],
  'flex-direction': ['row', 'column'],
}
const LEVELS: { want: Style; tiles: number }[] = [
  { want: { 'justify-content': 'center' }, tiles: 2 },
  { want: { 'justify-content': 'end' }, tiles: 3 },
  { want: { 'justify-content': 'space-between' }, tiles: 3 },
  { want: { 'align-items': 'end' }, tiles: 2 },
  { want: { 'justify-content': 'center', 'align-items': 'center' }, tiles: 1 },
  { want: { 'flex-direction': 'column', 'align-items': 'end' }, tiles: 3 },
]
const DEFAULTS: Style = { 'justify-content': 'start', 'align-items': 'start', 'flex-direction': 'row' }

const level = ref(0)
const mine = ref<Style>({ ...DEFAULTS })
const solved = ref(false)
const finished = ref(false)
const current = computed(() => LEVELS[level.value])
const shown = computed(() => Object.keys(current.value.want))
const wanted = computed(() => ({ ...DEFAULTS, ...current.value.want }))
const tipParts = computed(() => t.tips[level.value].split('`'))
const pads = useTemplateRef<HTMLElement[]>('pads')
const tiles = useTemplateRef<HTMLElement[]>('tiles')

/** Tiles glide to their new spot: measure, change, then animate from the old position (FLIP). */
async function glide(change: () => void) {
  const before = tiles.value?.map((d) => [d.offsetLeft, d.offsetTop]) ?? []
  change()
  await nextTick()
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  tiles.value?.forEach((d, i) => {
    if (!before[i] || calm) return
    d.animate([{ transform: `translate(${before[i][0] - d.offsetLeft}px, ${before[i][1] - d.offsetTop}px)` }, { transform: 'none' }], { duration: 700, delay: i * 50, easing: 'cubic-bezier(.3,1.2,.4,1)', fill: 'backwards' })
  })
}
/** Compares real positions, so every CSS value that looks right is right. */
function look() {
  const was = solved.value
  solved.value = !!tiles.value?.length && tiles.value.every((d, i) => Math.abs(d.offsetLeft - pads.value![i].offsetLeft) < 4 && Math.abs(d.offsetTop - pads.value![i].offsetTop) < 4)
  if (solved.value && !was) sound.good()
}
async function pick(prop: string, value: string) {
  await glide(() => (mine.value = { ...mine.value, [prop]: value }))
  look()
}
async function goTo(to: number) {
  finished.value = false
  level.value = to
  mine.value = { ...DEFAULTS }
  await nextTick()
  look()
}
function next() {
  if (level.value < LEVELS.length - 1) return void goTo(level.value + 1)
  finished.value = true
  complete()
}
onMounted(look)
watch(finished, (f) => f && sound.win())
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="grid gap-5 md:grid-cols-[1.3fr_1fr]">
      <div class="relative h-80 rounded-2xl bg-white sm:h-96">
        <div class="absolute inset-4 flex" :style="wanted" aria-hidden="true"><span v-for="n in current.tiles" :key="n" ref="pads" class="size-[4.5rem] p-1 sm:size-24"><span class="block size-full rounded-xl border-2 border-dashed border-ink/45" /></span></div>
        <div class="absolute inset-4 flex" :style="mine" aria-hidden="true"><span v-for="n in current.tiles" :key="n" ref="tiles" class="size-[4.5rem] p-2 sm:size-24"><span class="grid size-full place-items-center rounded-lg font-display text-2xl font-bold transition-colors" :class="solved ? 'bg-tone' : 'bg-ink text-white'">{{ n }}</span></span></div>
      </div>
      <div class="flex flex-col">
        <p class="text-sm font-semibold text-tone-deep">{{ t.level }} {{ level + 1 }} / {{ LEVELS.length }}</p>
        <p class="mt-1 min-h-14" role="status"><template v-if="finished">{{ t.end }}</template><template v-else v-for="(part, i) in tipParts" :key="i"><code v-if="i % 2" class="rounded bg-tone-mid px-1.5 font-mono text-[0.92em]">{{ part }}</code><template v-else>{{ part }}</template></template></p>
        <div class="mt-3 rounded-2xl bg-night p-4 font-mono text-white">
          <p><span class="text-[#8fdcff]">{{ '.container' }}</span> {</p>
          <p class="pl-4">display: <span class="text-[#b6ec8f]">flex</span>;</p>
          <div v-for="prop in shown" :key="prop" class="my-2 pl-4">
            <p>{{ prop }}: <span class="text-[#b6ec8f]">{{ mine[prop] }}</span>;</p>
            <div class="mt-1 flex flex-wrap gap-2 font-sans"><button v-for="v in VALUES[prop]" :key="v" type="button" class="min-h-10 rounded-xl px-3 text-sm font-semibold" :class="mine[prop] === v ? 'bg-tone text-ink' : 'bg-white/12 hover:bg-white/25'" :aria-pressed="mine[prop] === v" @click="pick(prop, v)">{{ v }}</button></div>
          </div>
          <p>}</p>
        </div>
        <div class="mt-4 flex flex-wrap gap-3">
          <BaseButton v-if="finished" variant="quiet" @click="goTo(0)">{{ t.again }}</BaseButton>
          <template v-else><BaseButton :disabled="!solved" @click="next">{{ level < LEVELS.length - 1 ? t.next : 'OK' }}</BaseButton><BaseButton v-if="level" variant="quiet" @click="goTo(level - 1)">{{ t.back }}</BaseButton></template>
        </div>
      </div>
    </div>
  </WidgetFrame>
</template>
