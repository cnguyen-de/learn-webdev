<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useTemplateRef, watch } from 'vue'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import DuckSwimming from '~/components/animals/DuckSwimming.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('layout', 'pond')
type Style = Record<string, string>

const t = {
  de: {
    title: 'Ab auf die Seerosen!', task: 'Jede Ente will auf eine Seerose. Wähle die richtigen Werte für den Teich.', next: 'Nächster Teich', level: 'Teich', end: 'Alle Enten sind glücklich. Du kannst Flexbox!', again: 'Nochmal von vorn', back: 'Voriger Teich',
    tips: ['`justify-content` schiebt nach links und rechts.', 'Jetzt ganz ans Ende.', 'Enten brauchen Platz! `space-between` verteilt sie.', '`align-items` schiebt nach oben und unten.', 'Genau in die Mitte. Dafür brauchst du beides.', '`flex-direction: column` stapelt die Enten übereinander.'],
  },
  en: {
    title: 'Off to the lily pads!', task: 'Every duck wants a lily pad. Pick the right values for the pond.', next: 'Next pond', level: 'Pond', end: 'All ducks are happy. You know flexbox!', again: 'Start again', back: 'Previous pond',
    tips: ['`justify-content` pushes left and right.', 'Now all the way to the end.', 'Ducks need space! `space-between` spreads them out.', '`align-items` pushes up and down.', 'Right in the middle. You need both for this one.', '`flex-direction: column` stacks the ducks.'],
  },
}[props.lang]

const VALUES: Record<string, string[]> = {
  'justify-content': ['start', 'center', 'end', 'space-between'],
  'align-items': ['start', 'center', 'end'],
  'flex-direction': ['row', 'column'],
}
const LEVELS: { want: Style; ducks: string[] }[] = [
  { want: { 'justify-content': 'center' }, ducks: ['#ffd23f', '#ffd23f'] },
  { want: { 'justify-content': 'end' }, ducks: ['#ffd23f', '#ff9f68', '#ffd23f'] },
  { want: { 'justify-content': 'space-between' }, ducks: ['#ffd23f', '#ff9f68', '#ffd23f'] },
  { want: { 'align-items': 'end' }, ducks: ['#ffd23f', '#f7a8c8'] },
  { want: { 'justify-content': 'center', 'align-items': 'center' }, ducks: ['#ff9f68'] },
  { want: { 'flex-direction': 'column', 'align-items': 'end' }, ducks: ['#ffd23f', '#ff9f68', '#f7a8c8'] },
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
const ducks = useTemplateRef<HTMLElement[]>('ducks')

/** Ducks glide to their new spot: measure, change, then animate from the old position (FLIP). */
async function glide(change: () => void) {
  const before = ducks.value?.map((d) => [d.offsetLeft, d.offsetTop]) ?? []
  change()
  await nextTick()
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  ducks.value?.forEach((d, i) => {
    if (!before[i] || calm) return
    d.animate([{ transform: `translate(${before[i][0] - d.offsetLeft}px, ${before[i][1] - d.offsetTop}px)` }, { transform: 'none' }], { duration: 700, delay: i * 50, easing: 'cubic-bezier(.3,1.2,.4,1)', fill: 'backwards' })
  })
}
/** Compares real positions, so every CSS value that looks right is right. */
function look() {
  const was = solved.value
  solved.value = !!ducks.value?.length && ducks.value.every((d, i) => Math.abs(d.offsetLeft - pads.value![i].offsetLeft) < 4 && Math.abs(d.offsetTop - pads.value![i].offsetTop) < 4)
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
      <div class="relative h-80 overflow-hidden rounded-3xl bg-[#4db6d6] sm:h-96">
        <svg viewBox="0 0 400 300" preserveAspectRatio="none" class="absolute inset-0 size-full" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35"><path d="M40 60q14-9 28 0t28 0M250 40q14-9 28 0t28 0M160 150q14-9 28 0t28 0M50 230q14-9 28 0t28 0M290 215q14-9 28 0t28 0" /></g><path d="M0 0H400V300H0Z" fill="none" stroke="#3f9f5a" stroke-width="16" /></svg>
        <div class="absolute inset-4 flex" :style="wanted" aria-hidden="true">
          <span v-for="(d, i) in current.ducks" :key="i" ref="pads" class="grid size-[4.5rem] place-items-center sm:size-24"><svg viewBox="0 0 100 100" class="size-full"><path d="M50 52L74 12A46 46 0 1 0 90 30Z" fill="#3c9a57" /><path d="M50 52L90 30A46 46 0 0 1 24 90Z" fill="#2f8049" opacity=".6" /><circle cx="22" cy="74" r="9" fill="#ff9ecb" /><circle cx="22" cy="74" r="4" fill="#ffe08a" /></svg></span>
        </div>
        <div class="absolute inset-4 flex" :style="mine" aria-hidden="true">
          <span v-for="(d, i) in current.ducks" :key="i" ref="ducks" class="grid size-[4.5rem] place-items-center sm:size-24"><DuckSwimming :color="d" class="w-[78%] animate-bob" :style="{ animationDelay: `${i * -0.7}s` }" /></span>
        </div>
      </div>
      <div class="flex flex-col">
        <p class="text-sm font-semibold text-tone-deep">{{ t.level }} {{ level + 1 }} / {{ LEVELS.length }}</p>
        <p class="mt-1 min-h-14" role="status"><template v-if="finished">{{ t.end }}</template><template v-else v-for="(part, i) in tipParts" :key="i"><code v-if="i % 2" class="rounded bg-white px-1.5 font-mono text-[0.92em]">{{ part }}</code><template v-else>{{ part }}</template></template></p>
        <div class="mt-3 rounded-3xl bg-night p-4 font-mono text-white">
          <p><span class="text-[#8fdcff]">{{ lang === 'de' ? '.teich' : '.pond' }}</span> {</p>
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
