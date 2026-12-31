<script setup lang="ts">
import { nextTick, onMounted, ref, useTemplateRef } from 'vue'
import type { Lang } from '~/lib/i18n'
import { friendlyError, type Code } from '~/lib/runner'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import RichText from '~/components/ui/RichText.vue'
import PreviewFrame from '~/components/playground/PreviewFrame.vue'

/** A real console: every line runs in the sandboxed page next to it. */
const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('dom', 'dom')
const t = {
  de: { title: 'Verändere eine fertige Seite', task: 'In der JavaScript-Konsole unten kannst du die Klassenseite ändern. Lös die vier Aufgaben mit jeweils einer Zeile Code.', label: 'JavaScript-Zeile', run: 'Ausführen', reset: 'Seite neu laden', page: 'Klassenseite', show: 'Lösung anzeigen', name: 'Klasse 9b', intro: 'Willkommen auf unserer Seite', ad: 'WERBUNG: Rucksäcke, jetzt 70 % günstiger!', days: 'Tage bis zu den Ferien', html: 'Das HTML der Seite',
    goals: ['Ändere den Namen der Klasse im `h1`.', 'Entferne die Werbung. Sie hat die Klasse `ad`.', 'Gib dem `body` die Klasse `dark`.', 'Lass die Ferien heute anfangen. Ändere die Zahl der Tage von 87 auf 0. Die Zahl hat die ID `countdown`.'] },
  en: { title: 'Change a finished page', task: 'Use the JavaScript console below to edit the class page. Write one line of code for each of the four tasks.', label: 'Line of JavaScript', run: 'Run', reset: 'Reload page', page: 'Class page', show: 'Show solution', name: 'Class 9b', intro: 'Welcome to our page', ad: 'AD: backpacks, now 70% off!', days: 'days until the holidays', html: 'Page HTML',
    goals: ['Change the class name in the `h1`.', 'Remove the ad. It has the class `ad`.', 'Add the class `dark` to the `body`.', 'Start the holidays today. Change the number of days from 87 to 0. The number has the ID `countdown`.'] },
}[props.lang]

const page: Code = {
  html: `<h1>${t.name}</h1>\n<p>${t.intro}</p>\n<p><strong id="countdown">87</strong> ${t.days}</p>\n<p class="ad">${t.ad}</p>`,
  css: 'body{padding:24px;font-size:17px;color:#1b1722;transition:background .4s,color .4s}h1{margin:0}#countdown{font-size:30px}.ad{padding:14px;border-radius:10px;background:#ffc53d;color:#1b1722;font-weight:bold}.dark{background:#16131d;color:white}',
  js: '',
}
const GOALS = [
  { check: `const h = document.querySelector('h1')?.textContent.trim(); return !!h && h !== '${t.name}'`, solution: "document.querySelector('h1').textContent = '10a'" },
  { check: "return !document.querySelector('.ad')", solution: "document.querySelector('.ad').remove()" },
  { check: "return document.body.classList.contains('dark')", solution: "document.body.classList.add('dark')" },
  { check: "return document.querySelector('#countdown')?.textContent.trim() === '0'", solution: "document.querySelector('#countdown').textContent = 0" },
]
const typed = ref("document.querySelector('h1').textContent = ''")
const log = ref<{ id: number; code: string; out: string; ok: boolean }[]>([])
const passed = ref(GOALS.map(() => false))
const revealed = ref(new Set<number>())
const preview = useTemplateRef('preview')
const screen = useTemplateRef('screen')
const history: string[] = []
let at = 0

onMounted(() => preview.value?.run())

async function run() {
  const code = typed.value.trim()
  if (!code) return
  history.push(code)
  at = history.length
  const result = await preview.value!.evaluate(code)
  log.value.push({ id: log.value.length, code, out: result.ok ? result.text : friendlyError(result.text, props.lang), ok: result.ok })
  typed.value = ''
  const now = await Promise.all(GOALS.map((g, i) => preview.value!.check(`dom${i}`, g.check)))
  if (now.some((ok, i) => ok && !passed.value[i])) sound.good()
  // Solved tasks stay solved, even after reloading the page.
  passed.value = passed.value.map((was, i) => was || now[i])
  if (passed.value.every(Boolean)) complete()
  await nextTick()
  screen.value?.scrollTo({ top: screen.value.scrollHeight })
}
function recall(step: number) {
  at = Math.max(0, Math.min(history.length, at + step))
  typed.value = history[at] ?? ''
}
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="grid gap-5 md:grid-cols-2">
      <div class="grid content-start gap-3">
        <div class="h-72 overflow-hidden rounded-2xl bg-white"><PreviewFrame ref="preview" :code="page" :lang="lang" :title="t.page" /></div>
        <details class="rounded-xl bg-white px-4 py-3"><summary class="cursor-pointer font-semibold">{{ t.html }}</summary><pre class="mt-2 overflow-x-auto font-mono text-sm">{{ page.html }}</pre></details>
      </div>
      <ol class="grid content-start gap-3">
        <li v-for="(g, i) in GOALS" :key="g.solution" class="flex gap-3">
          <span class="grid size-6 shrink-0 place-items-center rounded-md text-sm font-bold" :class="passed[i] ? 'bg-leaf text-white' : 'bg-white ring-1 ring-ink/20 ring-inset'">{{ passed[i] ? '✓' : i + 1 }}</span>
          <div class="min-w-0"><RichText :text="t.goals[i]" /><code v-if="revealed.has(i)" class="mt-1 block font-mono text-sm wrap-anywhere">{{ g.solution }}</code><button v-else-if="!passed[i]" type="button" class="block min-h-8 text-sm text-ink-soft underline underline-offset-2" @click="revealed.add(i)">{{ t.show }}</button></div>
        </li>
      </ol>
    </div>
    <div class="mt-5 overflow-hidden rounded-2xl bg-night font-mono text-[0.95rem] text-white">
      <div ref="screen" class="max-h-52 overflow-y-auto px-4" :class="log.length && 'pt-3'" aria-live="polite">
        <div v-for="l in log" :key="l.id" class="mb-2 wrap-anywhere"><p><span class="text-tone">&gt;</span> {{ l.code }}</p><p :class="l.ok ? 'text-white/60' : 'font-sans text-[#ff9b8f]'">{{ l.out }}</p></div>
      </div>
      <form class="flex flex-wrap items-center gap-2 p-3" @submit.prevent="run">
        <label class="flex min-w-0 flex-[1_1_18rem] items-center gap-2"><span class="text-tone">&gt;</span><input v-model="typed" :aria-label="t.label" autocapitalize="none" autocomplete="off" spellcheck="false" class="min-h-11 w-full min-w-0 rounded-lg bg-white/10 px-3" @keydown.up.prevent="recall(-1)" @keydown.down.prevent="recall(1)" /></label>
        <BaseButton size="sm" variant="tone" @click="run">{{ t.run }}</BaseButton>
        <BaseButton size="sm" variant="quiet" @click="preview?.run()">{{ t.reset }}</BaseButton>
      </form>
    </div>
  </WidgetFrame>
</template>
