<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import AnimalHead, { type AnimalKind } from '~/components/animals/AnimalHead.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('js', 'gate')
const t = {
  de: { title: 'Fuchsis Party-Tür', task: 'Fuchsi passt auf, wer reindarf. Aber nur du kannst die Regel einstellen.', name: 'kekse', open: 'tuerAuf()', shut: 'tuerZu()', go: 'Gäste kommen lassen', next: 'Nächste Party', party: 'Party', goals: ['Nur wer mindestens 3 Kekse mitbringt, darf rein.', 'Diät-Party! Nur wer gar keinen Keks dabei hat, darf rein.', 'Nur Tiere mit weniger als 4 Keksen, der Tisch ist voll.'], good: 'Perfekt, genau die richtigen Gäste sind drin!', bad: 'Ups, da stimmt etwas nicht. Schau, wer rein- und wer rausgekommen ist.', in: 'drin', out: 'draußen' },
  en: { title: "Fuchsi's party door", task: 'Fuchsi watches who may come in. But only you can set the rule.', name: 'cookies', open: 'openDoor()', shut: 'closeDoor()', go: 'Let the guests come', next: 'Next party', party: 'Party', goals: ['Only guests with at least 3 cookies may come in.', 'Diet party! Only guests with no cookies at all may come in.', 'Only animals with fewer than 4 cookies, the table is full.'], good: 'Perfect, exactly the right guests are in!', bad: 'Oops, something is off. Look who got in and who did not.', in: 'inside', out: 'outside' },
}[props.lang]

const OPS = { '>': (a: number, b: number) => a > b, '<': (a: number, b: number) => a < b, '>=': (a: number, b: number) => a >= b, '===': (a: number, b: number) => a === b }
type Op = keyof typeof OPS
const GUESTS: { kind: AnimalKind; cookies: number }[] = [{ kind: 'cat', cookies: 0 }, { kind: 'frog', cookies: 2 }, { kind: 'rabbit', cookies: 3 }, { kind: 'dog', cookies: 5 }]
const WANTED = [(n: number) => n >= 3, (n: number) => n === 0, (n: number) => n < 4]

const round = ref(0)
const op = ref<Op>('>')
const limit = ref(4)
const judged = ref(0) // how many guests have reached the door
const walking = ref(false)
const verdict = ref<'' | 'good' | 'bad'>('')
const passes = (n: number) => OPS[op.value](n, limit.value)
const guests = computed(() => GUESTS.map((g, i) => ({ ...g, state: i >= judged.value ? 'waiting' : passes(g.cookies) ? 'in' : 'out' })))
const active = computed(() => (walking.value ? guests.value[judged.value - 1] : undefined))

let timer: ReturnType<typeof setTimeout> | undefined
onBeforeUnmount(() => clearTimeout(timer))
function clear() {
  clearTimeout(timer)
  judged.value = 0
  verdict.value = ''
  walking.value = false
}
function step() {
  judged.value++
  passes(GUESTS[judged.value - 1].cookies) ? sound.good() : sound.tap()
  timer = setTimeout(judged.value < GUESTS.length ? step : finish, 900)
}
function finish() {
  walking.value = false
  const ok = GUESTS.every((g) => passes(g.cookies) === WANTED[round.value](g.cookies))
  verdict.value = ok ? 'good' : 'bad'
  if (!ok) sound.bad()
  else if (round.value === WANTED.length - 1) complete()
}
function start() {
  clear()
  walking.value = true
  timer = setTimeout(step, 300)
}
function next() {
  clear()
  round.value++
}
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <p class="font-display text-xl font-bold">{{ t.party }} {{ round + 1 }}: {{ t.goals[round] }}</p>
    <div class="mt-4 rounded-3xl bg-night p-4 font-mono text-white sm:p-5 sm:text-lg">
      <p class="flex flex-wrap items-center gap-2 rounded-lg px-2 py-1"><span class="text-[#ff9ecb]">if</span> ({{ t.name }}
        <select v-model="op" class="min-h-10 rounded-xl bg-tone px-2 font-bold text-ink" :aria-label="t.task" @change="clear"><option v-for="(_, k) in OPS" :key="k">{{ k }}</option></select>
        <select v-model.number="limit" class="min-h-10 rounded-xl bg-tone px-2 font-bold text-ink" :aria-label="t.name" @change="clear"><option v-for="n in 7" :key="n" :value="n - 1">{{ n - 1 }}</option></select>) {</p>
      <p class="rounded-lg px-8 transition-colors" :class="active?.state === 'in' && 'bg-leaf'">{{ t.open }}</p>
      <p class="px-2">} <span class="text-[#ff9ecb]">else</span> {</p>
      <p class="rounded-lg px-8 transition-colors" :class="active?.state === 'out' && 'bg-[#b3403c]'">{{ t.shut }}</p>
      <p class="px-2">}</p>
    </div>
    <div class="mt-4 flex items-stretch gap-3 rounded-3xl bg-[#6f5aa8] p-3 sm:p-5">
      <div class="flex w-20 shrink-0 flex-col items-center justify-end sm:w-32"><AnimalHead kind="fox" :mood="active?.state === 'out' ? 'sly' : active ? 'wow' : 'happy'" class="w-full" /></div>
      <ul class="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-4">
        <li v-for="g in guests" :key="g.kind" class="flex flex-col items-center rounded-2xl px-2 pt-2 transition-all duration-500 ease-spring" :class="{ waiting: 'bg-white/15 text-white', in: '-translate-y-1.5 bg-[#ffe58a]', out: 'translate-y-1 bg-ink/50 text-white' }[g.state]">
          <span class="font-mono text-sm">{{ t.name }}: <strong class="text-base">{{ g.cookies }}</strong></span>
          <span class="min-h-6 text-sm font-semibold">{{ g.state === 'waiting' ? '' : g.state === 'in' ? t.in : t.out }}</span>
          <AnimalHead :kind="g.kind" :mood="g.state === 'in' ? 'wow' : g.state === 'out' ? 'sad' : 'happy'" class="mt-3 w-20" />
        </li>
      </ul>
    </div>
    <div class="mt-4 flex min-h-14 flex-wrap items-center gap-4">
      <BaseButton v-if="verdict !== 'good'" :disabled="walking" @click="start">{{ t.go }}</BaseButton>
      <BaseButton v-else-if="round < 2" @click="next">{{ t.next }}</BaseButton>
      <p class="font-semibold" role="status">{{ verdict ? t[verdict] : '' }}</p>
    </div>
  </WidgetFrame>
</template>
