<script setup lang="ts">
import { computed, onMounted, reactive, ref, useTemplateRef, watch } from 'vue'
import { useDebounceFn } from '@vueuse/core'
import type { Lang } from '~/lib/i18n'
import { playgrounds } from '~/lib/playgrounds'
import { friendlyError, type Code, type FileKey } from '~/lib/runner'
import { checkHtml } from '~/lib/htmlCheck'
import { checkCss } from '~/lib/cssCheck'
import { progress } from '~/lib/progress'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import RichText from '~/components/ui/RichText.vue'
import FuchsiTip from '~/components/ui/FuchsiTip.vue'
import CodeEditor from './CodeEditor.vue'
import PreviewFrame from './PreviewFrame.vue'

/** A small live editor with a to-do list that ticks itself off while the student types. */
const props = defineProps<{ lang: Lang; lesson: string; checkpoint: string; plainHint?: boolean }>()
const { title, task, files, start, goals, hint } = playgrounds[props.lesson][props.lang]
const t = {
  de: { reset: 'Code zurücksetzen', done: 'Alle Aufgaben erledigt', fix: 'Fast geschafft. Behebe noch den Fehler im Code.', goals: 'Aufgaben', hint: 'Tipp anzeigen', line: 'Zeile', preview: 'Vorschau' },
  en: { reset: 'Reset code', done: 'All tasks done', fix: 'Almost there. Fix the mistake in your code.', goals: 'Tasks', hint: 'Show a hint', line: 'Line', preview: 'Preview' },
}[props.lang]
const NAMES = { html: 'index.html', css: 'style.css', js: 'script.js' }

const { done, complete } = useCheckpoint(props.lesson, props.checkpoint)
const key = `${props.lesson}-${props.checkpoint}-${props.lang}`
const original: Code = { html: '', css: '', js: '', ...start }
const saved = progress.value.code[key]
const code = reactive<Code>({ ...original })
if (saved) for (const f of files) code[f] = saved[f]

const tab = ref<FileKey>(files[0])
const passed = ref<boolean[]>(goals.map(() => false))
const problem = ref('')
/** The first mistake in the HTML or CSS. The browser would not report it. */
const mistake = ref('')
const message = computed(() => problem.value || mistake.value)
const allPassed = computed(() => passed.value.every(Boolean))
const preview = useTemplateRef('preview')
/** Checks click buttons and change the page, so they run in a hidden copy and not in the student's preview. */
const tester = useTemplateRef('tester')

const run = () => {
  preview.value?.run()
  tester.value?.run()
}
const rerun = useDebounceFn(run, 600)
watch(code, () => {
  progress.value.code[key] = { ...code }
  void rerun()
})
onMounted(run)

async function verify() {
  const results = await Promise.all(goals.map((g, i) => tester.value!.check(String(i), g.check)))
  if (results.filter(Boolean).length > passed.value.filter(Boolean).length) sound.good()
  passed.value = results
  if (allPassed.value && !mistake.value) complete()
}
function findMistake() {
  for (const f of files) {
    const found = f === 'html' ? checkHtml(code.html, props.lang) : f === 'css' ? checkCss(code.css, props.lang) : null
    if (found) return `${files.length > 1 ? `${NAMES[f]}, ` : ''}${t.line} ${found.line}: ${found.text}`
  }
  return ''
}
function onRun() {
  problem.value = ''
  mistake.value = findMistake()
}
function onProblem(text: string, line: number | null) {
  problem.value ||= (line ? `${t.line} ${line}: ` : '') + friendlyError(text, props.lang)
}
</script>

<template>
  <WidgetFrame :title="title" :task="task" :done="done">
    <div class="grid gap-4 md:grid-cols-2">
      <div class="flex flex-col overflow-hidden rounded-2xl bg-night">
        <div class="flex gap-1 px-3 pt-2">
          <button v-for="f in files" :key="f" type="button" class="min-h-10 rounded-t-lg px-2 font-mono sm:px-3 text-sm text-white" :class="tab === f ? 'bg-white/15' : 'opacity-70'" :aria-pressed="tab === f" @click="tab = f">{{ NAMES[f] }}</button>
        </div>
        <div class="h-80 md:h-[28rem]">
          <template v-for="f in files" :key="f"><CodeEditor v-if="tab === f" v-model="code[f]" :lang="f" :label="NAMES[f]" @run="run" /></template>
        </div>
        <p v-if="message" class="bg-coral px-4 py-2.5" role="alert">{{ message }}</p>
      </div>
      <div class="relative min-h-96 overflow-hidden rounded-2xl bg-white">
        <PreviewFrame ref="preview" class="absolute inset-0" :code="code" :lang="lang" :title="t.preview" @run="onRun" @problem="onProblem" />
        <div class="pointer-events-none absolute size-px overflow-hidden opacity-0" aria-hidden="true" inert><PreviewFrame ref="tester" :code="code" :lang="lang" title="" @ready="verify" /></div>
      </div>
    </div>
    <h4 class="mt-5 font-display text-lg font-bold">{{ !allPassed ? t.goals : mistake ? t.fix : t.done }}</h4>
    <ul class="mt-2 grid gap-2">
      <li v-for="(g, i) in goals" :key="g.text" class="flex items-start gap-3">
        <span class="mt-0.5 grid size-6 shrink-0 place-items-center rounded-md text-sm font-bold transition-colors" :class="passed[i] ? 'animate-pop bg-leaf text-white' : 'bg-white ring-1 ring-ink/20 ring-inset'">{{ passed[i] ? '✓' : '' }}</span>
        <RichText :text="g.text" />
      </li>
    </ul>
    <details class="mt-4"><summary class="w-fit cursor-pointer font-semibold">{{ t.hint }}</summary><FuchsiTip :plain="plainHint" class="mt-4 mb-2"><RichText :text="hint" /></FuchsiTip></details>
    <BaseButton class="mt-4" size="sm" variant="quiet" @click="Object.assign(code, original)">{{ t.reset }}</BaseButton>
  </WidgetFrame>
</template>
