<script setup lang="ts">
import { computed, onMounted, reactive, ref, useTemplateRef, watch } from 'vue'
import { useClipboard, useDebounceFn } from '@vueuse/core'
import BaseButton from '~/components/ui/BaseButton.vue'
import FuchsiTip from '~/components/ui/FuchsiTip.vue'
import RichText from '~/components/ui/RichText.vue'
import CodeEditor from './CodeEditor.vue'
import PreviewFrame from './PreviewFrame.vue'
import { buildStandalone, friendlyError, type Code, type FileKey } from '~/lib/runner'
import type { Project } from '~/lib/projects'
import { markMission, progress } from '~/lib/progress'
import { sound } from '~/lib/sound'
import { upgradeProject } from '~/lib/upgradeProject'

const props = defineProps<{ project: Project }>()
const { lang } = props.project
const t = {
  de: {
    missions: 'Alle Missionen', mission: 'Mission', done: 'geschafft', about: 'etwa', no: 'Lies die Schritte noch mal durch oder lass dir einen Tipp anzeigen.', yes: 'Mission geschafft!', next: 'Nächste Mission', bonus: 'Bonus', toBonus: 'Zur Bonusmission', finished: 'Dein Projekt ist fertig. Die Bonusmissionen und die Ideen hier sind freiwillig.', check: 'Code prüfen', checking: 'Prüfe …', hint: 'Tipp', answer: 'Lösung zeigen',
    page: 'Deine Seite', run: 'Code ausführen', restart: 'Neu starten', stale: 'Führ den Code aus, um deine Änderungen zu sehen.', editor: 'Code-Editor', line: 'Zeile', show: 'Zur Zeile', copied: 'Kopiert. Speichere den Code als index.html.', copy: 'Projektcode kopieren', sure: 'Zum Zurücksetzen noch mal drücken', reset: 'Von vorn anfangen', ideas: 'Ideen für deine Version', yours: 'deine Version', where: 'Hier arbeitest du:',
  },
  en: {
    missions: 'All missions', mission: 'Mission', done: 'done', about: 'about', no: 'Check the steps again or try a hint.', yes: 'Mission complete!', next: 'Next mission', bonus: 'Bonus', toBonus: 'Go to the bonus mission', finished: 'Your project is finished. The bonus missions and these ideas are optional.', check: 'Check my code', checking: 'Checking …', hint: 'Hint', answer: 'Show the answer',
    page: 'Your page', run: 'Run my changes', restart: 'Restart', stale: 'Select “Run my changes” to update the preview.', editor: 'Code editor', line: 'Line', show: 'Show me', copied: 'Copied! Save it as index.html', copy: 'Copy my project as one file', sure: 'Press again to reset', reset: 'Start over', ideas: 'Ideas to try next', yours: 'your version', where: 'Edit',
  },
}[lang]
// German and English starters differ in their texts, so each keeps its own code.
const storeKey = `project-${props.project.id}-${lang}`
const FILES: { key: FileKey; name: string }[] = [
  { key: 'html', name: 'index.html' },
  { key: 'css', name: 'style.css' },
  { key: 'js', name: 'script.js' },
]

const saved = progress.value.code[storeKey]
const code = reactive<Code>(saved ? upgradeProject(saved, props.project.starter, props.project.finished) : { ...props.project.starter })
const done = computed(() => progress.value.missions[props.project.id] ?? [])
const firstOpen = props.project.missions.findIndex((m) => !done.value.includes(m.id))
const current = ref(Math.max(firstOpen, 0))
const mission = computed(() => props.project.missions[current.value])
const fileName = computed(() => FILES.find((f) => f.key === mission.value.file)?.name)
const allDone = computed(() => props.project.missions.every((m) => m.bonus || done.value.includes(m.id)))

const tab = ref<FileKey>(mission.value.file)
const problem = ref<{ text: string; line: number | null } | null>(null)
const logs = ref<string[]>([])
const stale = ref(false)
const showHint = ref(false)
const showSolution = ref(false)
const verdict = ref<'idle' | 'checking' | 'yes' | 'no'>('idle')
const confirmReset = ref(false)

const preview = useTemplateRef('preview')
const editor = useTemplateRef('editor')
const { copy, copied } = useClipboard({ legacy: true, copiedDuring: 2500 })

const save = useDebounceFn(() => (progress.value.code[storeKey] = { ...code }), 400)

watch(code, () => {
  void save()
  verdict.value = 'idle'
  stale.value = preview.value?.isStale() ?? false
})
watch(() => code.css, () => preview.value?.updateCss())

function goTo(i: number) {
  current.value = i
  tab.value = mission.value.file
  showHint.value = showSolution.value = false
  verdict.value = 'idle'
}

function run() {
  preview.value?.run({ focus: true })
}
function onRun() {
  problem.value = null
  logs.value = []
  stale.value = false
}
function onProblem(text: string, line: number | null) {
  problem.value ??= { text: friendlyError(text, lang), line }
}

let onReady: (() => void) | undefined
function onFrameReady() {
  onReady?.()
  onReady = undefined
}

/** Always checks a fresh run, so what is checked is what is written. */
async function check() {
  verdict.value = 'checking'
  const { id, check: src } = mission.value
  await new Promise<void>((resolve) => {
    onReady = resolve
    setTimeout(resolve, 3000)
    preview.value?.run()
  })
  const ok = (await preview.value?.check(id, src)) ?? false
  if (mission.value.id !== id) return
  verdict.value = ok ? 'yes' : 'no'
  if (ok) {
    markMission(props.project.id, id)
    sound.win()
  } else sound.bad()
}

function reset() {
  if (!confirmReset.value) {
    confirmReset.value = true
    setTimeout(() => (confirmReset.value = false), 3000)
    return
  }
  Object.assign(code, props.project.starter)
  confirmReset.value = false
  preview.value?.run()
}

async function showLine() {
  if (!problem.value?.line) return
  tab.value = 'js'
  await new Promise((r) => setTimeout(r, 30))
  editor.value?.[0]?.goToLine(problem.value!.line!)
}

const copyGame = () => copy(buildStandalone(props.project.title, code, props.project.engine, lang))
onMounted(() => preview.value?.run())
</script>

<template>
  <div>
    <div class="grid items-start gap-5 lg:grid-cols-2">
      <div class="grid min-w-0 gap-5">
        <!-- Mission -->
        <section class="rounded-2xl bg-white p-5 sm:p-7" :aria-label="t.mission">
          <nav class="flex flex-wrap items-center gap-2" :aria-label="t.missions">
            <template v-for="(m, i) in project.missions" :key="m.id">
              <span v-if="m.bonus && !project.missions[i - 1]?.bonus" class="ml-2 text-sm font-semibold text-ink-soft">{{ t.bonus }}</span>
              <button
                type="button"
                class="grid size-10 place-items-center rounded-full font-display font-bold transition-transform hover:scale-110"
                :class="[done.includes(m.id) ? 'bg-leaf text-white' : 'bg-tone-mid', i === current && 'outline-3 outline-offset-2 outline-ink']"
                :aria-current="i === current ? 'step' : undefined"
                :aria-label="`${m.bonus ? t.bonus : t.mission} ${i + 1}: ${m.title}${done.includes(m.id) ? ` (${t.done})` : ''}`"
                @click="goTo(i)"
              >
                {{ done.includes(m.id) ? '✓' : i + 1 }}
              </button>
            </template>
          </nav>

          <h2 class="mt-5 text-2xl sm:text-3xl">{{ mission.title }}</h2>
          <p class="mt-1 text-[0.95rem] text-ink-soft"><strong v-if="mission.bonus">{{ t.bonus }}: </strong>{{ mission.concept }}, {{ t.about }} {{ mission.minutes }} min. {{ t.where }} <span class="font-mono">{{ fileName }}</span></p>
          <p class="mt-3">{{ mission.story }}</p>
          <ol class="mt-3 list-decimal space-y-1.5 pl-6 marker:font-bold">
            <li v-for="step in mission.steps" :key="step"><RichText :text="step" /></li>
          </ol>

          <FuchsiTip v-if="showHint" class="mt-5 mb-2 animate-pop"><RichText :text="mission.hint" /></FuchsiTip>
          <pre v-if="showSolution" class="mt-4 overflow-x-auto rounded-2xl bg-night p-4 font-mono text-sm text-white">{{ mission.solution }}</pre>

          <p v-if="verdict === 'no'" class="mt-4 font-semibold text-[#b3261e]" role="status">{{ t.no }}</p>
          <p v-if="verdict === 'yes'" class="mt-4 animate-pop font-display text-2xl font-bold text-[#1f7a41]" role="status">{{ t.yes }}</p>

          <div class="mt-5 flex flex-wrap items-center gap-3">
            <BaseButton v-if="verdict === 'yes' && current < project.missions.length - 1" @click="goTo(current + 1)">{{ project.missions[current + 1]!.bonus ? t.toBonus : t.next }}</BaseButton>
            <BaseButton v-else :disabled="verdict === 'checking'" @click="check">{{ verdict === 'checking' ? t.checking : t.check }}</BaseButton>
            <BaseButton v-if="!showHint" variant="quiet" size="sm" @click="showHint = true">{{ t.hint }}</BaseButton>
            <BaseButton v-else-if="!showSolution" variant="quiet" size="sm" @click="showSolution = true">{{ t.answer }}</BaseButton>
          </div>
        </section>

        <!-- Editor -->
        <section class="min-w-0 overflow-hidden rounded-2xl bg-night text-white" :aria-label="t.editor">
          <div class="flex flex-wrap items-center gap-1 px-3 pt-3">
            <button v-for="f in FILES" :key="f.key" type="button" class="min-h-11 rounded-t-xl px-3 font-mono text-[0.95rem] sm:px-4" :class="tab === f.key ? 'bg-white/15 font-bold' : 'text-white/75 hover:text-white'" :aria-pressed="tab === f.key" @click="tab = f.key">{{ f.name }}</button>
          </div>
          <div v-if="problem" class="flex flex-wrap items-center gap-3 bg-coral px-5 py-3 text-ink" role="alert">
            <p class="flex-1"><strong v-if="problem.line">{{ t.line }} {{ problem.line }}: </strong>{{ problem.text }}</p>
            <button v-if="problem.line" type="button" class="font-bold underline" @click="showLine">{{ t.show }}</button>
          </div>
          <div class="h-[28rem]">
            <template v-for="f in FILES" :key="f.key">
              <CodeEditor v-if="tab === f.key" ref="editor" v-model="code[f.key]" :lang="f.key" :label="f.name" @run="run" />
            </template>
          </div>
          <div v-if="logs.length" class="border-t border-white/15 px-5 py-3 font-mono text-sm">
            <p v-for="(l, i) in logs" :key="`${i}-${l}`">› {{ l }}</p>
          </div>
          <div class="flex flex-wrap gap-3 p-4">
            <BaseButton size="sm" variant="tone" @click="copyGame">{{ copied ? t.copied : t.copy }}</BaseButton>
            <BaseButton size="sm" variant="quiet" @click="reset">{{ confirmReset ? t.sure : t.reset }}</BaseButton>
          </div>
        </section>
      </div>

      <!-- Preview: stays in view while you code -->
      <section class="flex h-[36rem] flex-col overflow-hidden rounded-2xl bg-white max-lg:order-first lg:sticky lg:top-4 lg:h-[clamp(30rem,calc(100vh-13.5rem),46rem)]" :aria-label="t.page">
        <div class="flex flex-wrap items-center gap-x-3 px-4 pt-3 pb-2">
          <BaseButton size="sm" variant="tone" @click="run">{{ stale ? t.run : t.restart }}</BaseButton>
          <span v-if="stale" class="text-sm text-ink-soft">{{ t.stale }}</span>
        </div>
        <PreviewFrame
          ref="preview"
          class="min-h-0 flex-1"
          :code="code"
          :engine="project.engine"
          :lang="lang"
          :title="`${project.title}, ${t.yours}`"
          @run="onRun"
          @ready="onFrameReady"
          @log="(line) => (logs = [...logs, line].slice(-5))"
          @problem="onProblem"
        />
      </section>
    </div>

    <!-- Outside the grid, so that the sticky preview cannot slide over it -->
    <section v-if="allDone" class="mt-5 rounded-2xl bg-white p-6 sm:p-8">
      <h2 class="text-3xl">{{ t.ideas }}</h2>
      <p class="mt-3">{{ t.finished }}</p>
      <ul class="mt-4 grid list-disc gap-x-10 gap-y-2 pl-6 sm:grid-cols-2">
        <li v-for="idea in project.ideas" :key="idea"><RichText :text="idea" /></li>
      </ul>
    </section>
  </div>
</template>
