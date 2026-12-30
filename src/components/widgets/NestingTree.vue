<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import RichText from '~/components/ui/RichText.vue'
import BaseButton from '~/components/ui/BaseButton.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('html', 'nesting')
const t = {
  de: { title: 'Code und Elemente', task: 'Der Code und die Elemente, die daraus entstehen. Fahr über eine Zeile oder tippe sie an. Beantworte dann die drei Fragen, indem du auf die richtige Zeile tippst.', h1: 'Night Shift', p: 'Neues Album ab Freitag', button: 'Vorhören', yes: 'Richtig.', no: 'Das ist es nicht. Achte auf die Einrückung.', end: 'Alle drei richtig. Diese Verwandtschaft (Eltern, Kinder, Geschwister) brauchst du später für CSS und JavaScript.', next: 'Weiter', q: ['In welchem Element liegt der `button` direkt? Das ist sein Elternelement.', 'Welches Element hat dasselbe Elternelement wie das `p`? Solche Elemente heißen Geschwister.', 'Welches Element enthält alle anderen?'] },
  en: { title: 'Code and elements', task: 'The code and the elements it creates. Hover over a line or tap it. Then answer the three questions by tapping the right line.', h1: 'Night Shift', p: 'New album out on Friday', button: 'Listen', yes: 'Correct.', no: 'Not that one. Look at the indentation.', end: 'All three correct. You will need these relations (parents, children, siblings) for CSS and JavaScript.', next: 'Next', q: ['Which element directly contains the `button`? That is its parent.', 'Which element has the same parent as the `p`? Such elements are called siblings.', 'Which element contains all the others?'] },
}[props.lang]
interface Line { id: string; box: string; indent: number; code: string; text?: string; end?: string }
const LINES: Line[] = [
  { id: 'a', box: 'main', indent: 0, code: '<main>' }, { id: 'b', box: 'h1', indent: 1, code: '<h1>', text: t.h1, end: '</h1>' },
  { id: 'c', box: 'section', indent: 1, code: '<section>' }, { id: 'd', box: 'p', indent: 2, code: '<p>', text: t.p, end: '</p>' }, { id: 'e', box: 'button', indent: 2, code: '<button>', text: t.button, end: '</button>' },
  { id: 'f', box: 'section', indent: 1, code: '</section>' }, { id: 'g', box: 'main', indent: 0, code: '</main>' },
]
const ANSWERS = ['section', 'button', 'main']
const active = ref('')
const round = ref(0)
const verdict = ref<'' | 'yes' | 'no'>('')
const finished = computed(() => round.value >= ANSWERS.length)
function tap(box: string) {
  active.value = box
  if (finished.value || verdict.value === 'yes') return
  verdict.value = box === ANSWERS[round.value] ? 'yes' : 'no'
  verdict.value === 'yes' ? sound.good() : sound.bad()
}
function next() {
  round.value++
  verdict.value = ''
  if (finished.value) complete()
}
const lit = (box: string) => (active.value === box ? 'bg-tone-mid outline-ink' : 'bg-white outline-ink/20')
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="mb-4 flex min-h-16 flex-wrap items-center justify-between gap-3" aria-live="polite">
      <div class="flex-[1_1_18rem]"><p class="text-lg font-semibold"><RichText :text="finished ? t.end : `${round + 1}. ${t.q[round]}`" /></p><p class="min-h-7">{{ verdict ? t[verdict] : '' }}</p></div>
      <BaseButton v-if="verdict === 'yes'" size="sm" @click="next">{{ t.next }}</BaseButton>
    </div>
    <div class="grid gap-5 md:grid-cols-2">
      <div class="rounded-2xl bg-night p-3 font-mono text-[0.85rem] text-white sm:p-4 sm:text-base"><button v-for="l in LINES" :key="l.id" type="button" class="block min-h-9 w-full rounded-md pr-2 text-left" :class="active === l.box && 'bg-white/20'" :style="{ paddingLeft: `${0.5 + l.indent * 1.25}rem` }" @mouseenter="active = l.box" @focus="active = l.box" @click="tap(l.box)"><span class="text-tone">{{ l.code }}</span>{{ l.text }}<span class="text-tone">{{ l.end }}</span></button></div>
      <div class="rounded-2xl p-4 outline-2 -outline-offset-2" :class="lit('main')">
        <span class="font-mono text-sm">main</span>
        <div class="mt-1 rounded-xl px-3 py-2 outline-2 -outline-offset-2" :class="lit('h1')"><span class="font-mono text-sm">h1</span><p class="text-xl font-bold">{{ t.h1 }}</p></div>
        <div class="mt-3 rounded-xl p-3 outline-2 -outline-offset-2" :class="lit('section')"><span class="font-mono text-sm">section</span>
          <div class="mt-2 grid gap-3 sm:grid-cols-2"><div class="rounded-lg px-3 py-2 outline-2 -outline-offset-2" :class="lit('p')"><span class="font-mono text-sm">p</span><p>{{ t.p }}</p></div><div class="rounded-lg px-3 py-2 outline-2 -outline-offset-2" :class="lit('button')"><span class="font-mono text-sm">button</span><p>{{ t.button }}</p></div></div>
        </div>
      </div>
    </div>
  </WidgetFrame>
</template>
