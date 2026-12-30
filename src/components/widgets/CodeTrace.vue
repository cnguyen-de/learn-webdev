<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Lang } from '~/lib/i18n'
import { traces } from '~/lib/traces'
import { shuffled } from '~/lib/quizzes'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import RichText from '~/components/ui/RichText.vue'

/** Runs a small program line by line and asks for a prediction before it shows the result. */
const props = defineProps<{ lang: Lang; checkpoint: string }>()
const { done, complete } = useCheckpoint('js', props.checkpoint)
const { title, task, programs } = traces[props.checkpoint][props.lang]
const t = {
  de: { program: 'Programm', start: 'Erste Zeile ausführen', next: 'Nächste Zeile', change: 'Nächstes Programm', again: 'Noch mal von vorn', vars: 'Variablen', none: 'Noch keine', console: 'Konsole', line: 'Zeile', wrong: 'Das stimmt nicht. Schau dir die markierte Zeile noch mal an.', right: 'Richtig.', ran: 'ist gelaufen.', end: 'Das Programm ist zu Ende.', idle: 'Das Programm läuft von oben nach unten.' },
  en: { program: 'Program', start: 'Run the first line', next: 'Next line', change: 'Next program', again: 'Start over', vars: 'Variables', none: 'None yet', console: 'Console', line: 'Line', wrong: 'That’s not right. Take another look at the highlighted line.', right: 'Correct.', ran: 'has run.', end: 'The program has finished.', idle: 'The program runs from top to bottom.' },
}[props.lang]

const program = ref(0)
const index = ref(-1)
const tried = ref<string[]>([])
const current = computed(() => programs[program.value]!)
const lines = computed(() => current.value.code.split('\n').map((text, i) => ({ text, n: i + 1 })))
const step = computed(() => current.value.steps[index.value])
const ask = computed(() => step.value?.ask)
const solved = computed(() => !ask.value || tried.value.includes(ask.value.options[0]))
const options = computed(() => (ask.value ? shuffled(ask.value.options, `${props.checkpoint}${program.value}${index.value}`) : []))
const last = computed(() => index.value === current.value.steps.length - 1)
const finished = computed(() => last.value && solved.value)
/** The result of a line stays hidden until the prediction is right. */
const shown = computed(() => current.value.steps.slice(0, solved.value ? index.value + 1 : index.value))
const vars = computed(() => Object.entries(shown.value.at(-1)?.vars ?? {}).map(([name, value]) => ({ name, value, fresh: solved.value && shown.value.at(-2)?.vars[name] !== value })))
const output = computed(() => shown.value.flatMap((s, id) => (s.out === undefined ? [] : [{ id, text: s.out }])))

function check() {
  if (finished.value && program.value === programs.length - 1) complete()
}
function next() {
  index.value++
  tried.value = []
  sound.tap()
  check()
}
function choose(option: string) {
  if (solved.value || tried.value.includes(option)) return
  tried.value.push(option)
  solved.value ? sound.good() : sound.bad()
  check()
}
function open(n: number) {
  program.value = n
  index.value = -1
  tried.value = []
}
const look = (option: string) => {
  if (!tried.value.includes(option)) return 'bg-white ring-1 ring-ink/10 ring-inset hover:ring-2 hover:ring-ink'
  return option === ask.value?.options[0] ? 'bg-leaf text-white' : 'bg-white/50 text-ink-soft line-through'
}
</script>

<template>
  <WidgetFrame :title="title" :task="task" :done="done">
    <p v-if="programs.length > 1" class="mb-2 text-sm font-semibold text-tone-deep">{{ t.program }} {{ program + 1 }} / {{ programs.length }}</p>
    <div class="grid gap-4 md:grid-cols-[1.5fr_1fr]">
      <ol class="space-y-0.5 overflow-x-auto rounded-2xl bg-night p-3 font-mono text-[0.85rem] text-white sm:p-4 sm:text-base">
        <li v-for="l in lines" :key="l.n" class="flex min-h-8 items-center gap-3 rounded-md px-2 whitespace-pre transition-colors" :class="step?.line === l.n && 'bg-tone font-bold text-ink'" :aria-current="step?.line === l.n ? 'step' : undefined"><span class="w-4 shrink-0 text-right text-sm opacity-60">{{ l.n }}</span>{{ l.text }}</li>
      </ol>
      <div class="grid content-start gap-4">
        <div class="min-h-28 rounded-2xl bg-white p-4"><p class="text-sm font-semibold text-ink-soft">{{ t.vars }}</p>
          <p v-if="!vars.length" class="mt-2 text-ink-soft">{{ t.none }}</p>
          <p v-for="v in vars" :key="`${v.name} ${v.value}`" class="mt-2 flex items-center gap-2 font-mono"><span>{{ v.name }}</span><strong class="rounded-md px-2 py-0.5" :class="v.fresh ? 'animate-pop bg-tone' : 'bg-panel'">{{ v.value }}</strong></p></div>
        <div class="min-h-24 rounded-2xl bg-night p-4 text-white"><p class="text-sm font-semibold text-white/70">{{ t.console }}</p><p v-for="o in output" :key="o.id" class="mt-1 font-mono">{{ o.text }}</p></div>
      </div>
    </div>
    <div class="mt-5 min-h-44">
      <div aria-live="polite">
        <p v-if="ask" class="text-lg font-semibold"><RichText :text="ask.q" /></p>
        <p v-else>{{ step ? `${t.line} ${step.line} ${t.ran}` : t.idle }}</p>
      </div>
      <div v-if="ask" class="mt-3 flex flex-wrap gap-2.5"><button v-for="o in options" :key="o" type="button" class="min-h-11 rounded-xl px-4 py-2 text-left" :class="look(o)" @click="choose(o)"><RichText :text="o" /></button></div>
      <p class="mt-3" role="status"><template v-if="ask && solved"><strong>{{ t.right }}</strong> <RichText :text="ask.why" /></template><template v-else-if="tried.length">{{ t.wrong }}</template><template v-if="finished"> {{ t.end }}</template></p>
      <div class="mt-3">
        <BaseButton v-if="!last" size="sm" :disabled="!solved" @click="next">{{ index < 0 ? t.start : t.next }}</BaseButton>
        <BaseButton v-else-if="program < programs.length - 1" size="sm" :disabled="!solved" @click="open(program + 1)">{{ t.change }}</BaseButton>
        <BaseButton v-else-if="finished" size="sm" variant="quiet" @click="open(0)">{{ t.again }}</BaseButton>
      </div>
    </div>
  </WidgetFrame>
</template>
