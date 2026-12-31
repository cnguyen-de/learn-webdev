<script setup lang="ts">
import { computed, onMounted, ref, useTemplateRef, watch } from 'vue'
import { useDebounceFn } from '@vueuse/core'
import type { Lang } from '~/lib/i18n'
import { codeSteps, STEP_ENGINE } from '~/lib/codeSteps'
import { friendlyError, type Code } from '~/lib/runner'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import RichText from '~/components/ui/RichText.vue'
import CodeEditor from '~/components/playground/CodeEditor.vue'
import PreviewFrame from '~/components/playground/PreviewFrame.vue'

/** Short coding tasks, one after the other. Shows the console or, if the task has one, a page. */
const props = defineProps<{ lang: Lang; lesson: string; checkpoint: string }>()
const { done, complete } = useCheckpoint(props.lesson, props.checkpoint)
const { title, task, page, steps } = codeSteps[props.checkpoint][props.lang]
const t = {
  de: { count: 'Aufgabe', next: 'Weiter', again: 'Noch mal von vorn', end: `Du hast alle ${steps.length} Aufgaben gelöst.`, console: 'Konsole', empty: 'Hier steht noch nichts.', preview: 'Vorschau', html: 'Das HTML der Seite', line: 'Zeile', right: 'Richtig.', show: 'Lösung anzeigen', solution: 'Eine mögliche Lösung' },
  en: { count: 'Task', next: 'Next', again: 'Start over', end: `You’ve solved all ${steps.length} tasks.`, console: 'Console', empty: 'Nothing here yet.', preview: 'Preview', html: 'The page’s HTML', line: 'Line', right: 'Correct.', show: 'Show solution', solution: 'One possible solution' },
}[props.lang]

const round = ref(0)
const js = ref(steps[0]!.start)
const solved = ref(false)
const revealed = ref(false)
const problem = ref('')
const logs = ref<{ id: number; text: string }[]>([])
const finished = computed(() => round.value >= steps.length)
const current = computed(() => steps[Math.min(round.value, steps.length - 1)]!)
const code = computed<Code>(() => ({ html: page?.html ?? '', css: page?.css ?? '', js: js.value }))
const preview = useTemplateRef('preview')
/** The checks click the button, so they run in a hidden copy and not in the student's preview. */
const tester = useTemplateRef('tester')

const run = () => {
  logs.value = []
  problem.value = ''
  preview.value?.run()
  tester.value?.run()
}
const rerun = useDebounceFn(run, 600)
watch(js, () => {
  solved.value = false
  void rerun()
})
onMounted(run)

async function verify() {
  const tested = js.value
  const ok = !finished.value && !problem.value && tested !== current.value.start && (await tester.value!.check('step', current.value.check))
  if (tested !== js.value || ok === solved.value) return
  solved.value = ok
  if (ok) sound.good()
}
function onProblem(text: string, line: number | null) {
  problem.value ||= (line ? `${t.line} ${line}: ` : '') + friendlyError(text, props.lang)
}
function open(n: number) {
  round.value = n
  solved.value = revealed.value = false
  if (finished.value) complete()
  else js.value = current.value.start
}
</script>

<template>
  <WidgetFrame :title="title" :task="task" :done="done">
    <div v-if="finished"><p class="text-lg font-semibold" role="status">{{ t.end }}</p><BaseButton class="mt-4" size="sm" variant="quiet" @click="open(0)">{{ t.again }}</BaseButton></div>
    <div v-show="!finished">
      <p class="text-sm font-semibold text-tone-deep">{{ t.count }} {{ Math.min(round + 1, steps.length) }} / {{ steps.length }}</p>
      <p class="min-h-14 text-lg font-semibold" aria-live="polite"><RichText :text="current.ask" /></p>
      <div class="mt-3 grid gap-4 md:grid-cols-[1.4fr_1fr]">
        <div class="flex min-w-0 flex-col overflow-hidden rounded-2xl bg-night pt-3">
          <div class="h-72"><CodeEditor v-model="js" lang="js" label="script.js" @run="run" /></div>
          <p v-if="problem" class="bg-coral px-4 py-2.5" role="alert">{{ problem }}</p>
        </div>
        <div v-if="page" class="flex min-h-72 min-w-0 flex-col gap-4"><div class="relative min-h-56 flex-1 overflow-hidden rounded-2xl bg-white"><PreviewFrame ref="preview" class="absolute inset-0" :code="code" :lang="lang" :title="t.preview" /></div>
          <details class="rounded-xl bg-white px-4 py-3"><summary class="cursor-pointer font-semibold">{{ t.html }}</summary><pre class="mt-2 overflow-x-auto font-mono text-sm">{{ page.html }}</pre></details></div>
        <div v-else class="min-h-32 rounded-2xl bg-night p-4 text-white"><p class="text-sm font-semibold text-white/70">{{ t.console }}</p><p v-if="!logs.length" class="mt-2 text-white/70">{{ t.empty }}</p><p v-for="l in logs" :key="l.id" class="mt-2 font-mono wrap-anywhere">{{ l.text }}</p></div>
        <div class="pointer-events-none absolute size-px overflow-hidden opacity-0" aria-hidden="true" inert><PreviewFrame ref="tester" :code="code" :engine="STEP_ENGINE" :lang="lang" title="" @log="(text) => logs.push({ id: logs.length, text })" @problem="onProblem" @ready="verify" /></div>
      </div>
      <div class="mt-4 flex min-h-20 flex-wrap items-start justify-between gap-3">
        <div class="min-w-0 flex-[1_1_18rem]">
          <p role="status"><template v-if="solved"><strong>{{ t.right }}</strong> <RichText :text="current.why" /></template><RichText v-else :text="current.hint" /></p>
          <button v-if="!solved && !revealed" type="button" class="mt-1 min-h-8 text-sm text-ink-soft underline underline-offset-2" @click="revealed = true">{{ t.show }}</button>
          <div v-if="revealed" class="mt-3"><p class="text-sm font-semibold">{{ t.solution }}</p><pre class="mt-1 overflow-x-auto rounded-xl bg-white p-3 font-mono text-sm">{{ current.solution }}</pre></div>
        </div>
        <BaseButton :disabled="!solved" @click="open(round + 1)">{{ t.next }}</BaseButton>
      </div>
    </div>
  </WidgetFrame>
</template>
