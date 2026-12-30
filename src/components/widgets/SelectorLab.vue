<script setup lang="ts">
import { computed, ref } from 'vue'
import { useMounted } from '@vueuse/core'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import RichText from '~/components/ui/RichText.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('css', 'select')
const n = { de: { fresh: 'neu', plan: 'programm', pack: 'packliste', title: 'Klassenfahrt', items: ['Stadtrallye', 'Hafenrundfahrt', 'Planetarium', 'Kletterpark', 'Regenjacke', 'Taschenlampe'] }, en: { fresh: 'new', plan: 'plan', pack: 'packing', title: 'Class trip', items: ['City tour', 'Boat tour', 'Planetarium', 'Climbing park', 'Rain jacket', 'Torch'] } }[props.lang]
const t = {
  de: { title: 'Triff die richtigen Elemente', task: 'Gib einen Selektor ein. Die ausgewählten Zeilen leuchten auf. Wähle alle Zeilen mit einem Punkt links aus und nur diese.', label: 'Dein Selektor', next: 'Nächste Runde', end: 'Alle fünf Runden geschafft.', bad: 'Das ist kein gültiger Selektor.', again: 'Nochmal', hits: (h: number) => `${h} ausgewählt`,
    rounds: [['Alle Listeneinträge, also alle `li`.', 'Vor dem Tag-Namen steht kein zusätzliches Zeichen.', 'li'], ['Alles, was neu ist.', 'Setz vor den Klassennamen einen Punkt.', '.neu'], ['Nur das Highlight.', 'Schreib vor die ID ein `#`.', '#highlight'], ['Nur die `li` mit der Klasse `neu`.', 'Mit `.neu` wäre auch die Überschrift dabei. Häng die Klasse deshalb direkt an das Tag. `p.rot` wählt zum Beispiel nur Absätze mit der Klasse `rot` aus.', 'li.neu'], ['Alle `li` in der Liste mit der Klasse `programm`.', 'Mit `li` wäre auch die Packliste dabei. Ein Leerzeichen bedeutet „innerhalb von“. `section p` wählt zum Beispiel nur Absätze in einer `section` aus.', '.programm li']] },
  en: { title: 'Match the right elements', task: 'Type a selector to highlight the lines it matches. Aim for the lines with a dot on the left.', label: 'Your selector', next: 'Next round', end: 'All five rounds done.', bad: 'That’s not a valid selector.', again: 'Again', hits: (h: number) => `${h} matched`,
    rounds: [['Select every list item (every `li`).', 'Use the tag name on its own.', 'li'], ['Select everything marked as new.', 'Start a class selector with a dot.', '.new'], ['Select just the highlight.', 'Start an ID selector with `#`.', '#highlight'], ['Select only the `li` elements with the class `new`.', '`.new` would select the heading too, so add the class straight after the tag name. For example, `p.red` only matches paragraphs with the class `red`.', 'li.new'], ['Select every `li` in the list with the class `plan`.', '`li` would select the packing list too. A space means “inside”. For example, `section p` only matches paragraphs inside a `section`.', '.plan li']] },
}[props.lang]

const LINES = [
  { tag: 'h2', attrs: ` class="${n.fresh}"`, text: n.title },
  { open: `<ul class="${n.plan}">` },
  { tag: 'li', attrs: '', text: n.items[0] }, { tag: 'li', attrs: ` class="${n.fresh}"`, text: n.items[1] }, { tag: 'li', attrs: ' id="highlight"', text: n.items[2] }, { tag: 'li', attrs: ` class="${n.fresh}"`, text: n.items[3] },
  { open: '</ul>' }, { open: `<ul class="${n.pack}">` },
  { tag: 'li', attrs: '', text: n.items[4] }, { tag: 'li', attrs: ` class="${n.fresh}"`, text: n.items[5] },
  { open: '</ul>' },
].map((l, id) => ({ ...l, id }))
const HTML = LINES.map((l) => l.open?.replace('<ul', `<ul data-line="${l.id}"`) ?? `<${l.tag}${l.attrs} data-line="${l.id}">${l.text}</${l.tag}>`).join('')

const mounted = useMounted()
const typed = ref('')
const round = ref(0)
const finished = computed(() => round.value >= t.rounds.length)
const current = computed(() => t.rounds[Math.min(round.value, t.rounds.length - 1)])
/** Asks the real browser engine, so any valid selector works. null = not valid CSS. */
function hits(selector: string): number[] | null {
  if (!selector.trim() || !mounted.value) return []
  const page = document.createElement('div')
  page.innerHTML = HTML
  try {
    return [...page.querySelectorAll<HTMLElement>(selector)].filter((e) => e.dataset.line).map((e) => Number(e.dataset.line))
  } catch {
    return null
  }
}
const lit = computed(() => hits(typed.value.trim()))
const wanted = computed(() => (finished.value ? [] : (hits(current.value[2]) ?? [])))
const solved = computed(() => !!lit.value?.length && String(lit.value) === String(wanted.value))
function next() {
  round.value++
  typed.value = ''
  finished.value ? complete() : sound.good()
}
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="grid gap-6 md:grid-cols-[1fr_1.2fr]">
      <div>
        <p class="font-display text-xl font-bold" role="status"><RichText :text="finished ? t.end : `${round + 1}. ${current[0]}`" /></p>
        <p v-if="!finished" class="mt-2"><RichText :text="current[1]" /></p>
        <form class="mt-5" @submit.prevent="solved && next()">
          <label class="block font-semibold">{{ t.label }}<input v-model="typed" autocapitalize="none" autocomplete="off" spellcheck="false" :disabled="finished" class="mt-1 block min-h-12 w-full rounded-lg bg-night px-4 font-mono text-lg text-tone" /></label>
          <p class="mt-2 min-h-7">{{ lit === null ? t.bad : typed ? t.hits(lit.length) : '' }}</p>
          <BaseButton v-if="!finished" class="mt-2" :disabled="!solved" @click="next">{{ t.next }}</BaseButton><BaseButton v-else class="mt-2" variant="quiet" @click="round = 0">{{ t.again }}</BaseButton>
        </form>
      </div>
      <div class="space-y-1 overflow-x-auto rounded-2xl bg-night p-4 font-mono text-[0.9rem] text-white sm:text-[0.95rem]">
        <p v-for="l in LINES" :key="l.id" class="relative min-h-8 rounded-md py-1 pr-2 whitespace-nowrap transition-colors" :class="[lit?.includes(l.id) && 'bg-tone text-ink', l.tag === 'li' ? 'pl-11' : 'pl-6', l.open && !lit?.includes(l.id) && 'text-white/65']"><span v-if="wanted.includes(l.id)" class="absolute top-1/2 left-1.5 size-2 -translate-y-1/2 rounded-full" :class="lit?.includes(l.id) ? 'bg-ink' : 'bg-tone'" />{{ l.open ?? `<${l.tag}${l.attrs}>${l.text}</${l.tag}>` }}</p>
      </div>
    </div>
  </WidgetFrame>
</template>
