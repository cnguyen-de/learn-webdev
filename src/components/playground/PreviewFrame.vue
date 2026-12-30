<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import type { Lang } from '~/lib/i18n'
import { guardLoops } from '~/lib/loopGuard'
import { buildPreview, buildProject, type Code, type Engine, type ProjectFile, type RunnerMessage } from '~/lib/runner'

const props = defineProps<{ code: Code; engine?: Engine; /** Runs these complete files instead of `code`. */ files?: ProjectFile[]; lang: Lang; title: string; runOnMount?: boolean }>()
const emit = defineEmits<{ log: [text: string]; problem: [text: string, line: number | null, file?: string]; ready: []; run: [] }>()

const frame = useTemplateRef('frame')
const doc = ref('')
const runId = ref(0)
const results = new Map<string, (r: { ok: boolean; text: string }) => void>()
let evals = 0
const pending = new Map<string, (ok: boolean) => void>()
let last: string | undefined
/** What needs a fresh run when it changes. CSS does not. */
const running = () => JSON.stringify(props.files?.filter((f) => f.type !== 'css') ?? [props.code.html, props.code.js])

function run({ focus = false } = {}) {
  last = running()
  emit('run')
  doc.value = props.files ? buildProject(props.files) : buildPreview(props.code, props.engine, props.lang)
  runId.value++ // a new key means a fresh iframe: no leftovers from the old run
  if (focus) requestAnimationFrame(() => frame.value?.focus())
}

/** Swaps the CSS without restarting the page, so a running game keeps going. */
function updateCss() {
  const styles = props.files?.filter((f) => f.type === 'css') ?? [{ name: 'style.css', text: props.code.css }]
  for (const { name, text } of styles) frame.value?.contentWindow?.postMessage({ type: 'css', file: name, css: text }, '*')
}

function check(id: string, src: string): Promise<boolean> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => finish(false), 6000)
    const finish = (ok: boolean) => {
      clearTimeout(timer)
      pending.delete(id)
      resolve(ok)
    }
    pending.set(id, finish)
    frame.value?.contentWindow?.postMessage({ type: 'check', id, src, code: { ...props.code } }, '*')
  })
}

/** Runs one line of student code in the page and returns what it evaluates to. */
function evaluate(src: string): Promise<{ ok: boolean; text: string }> {
  return new Promise((resolve) => {
    const id = String(evals++)
    results.set(id, (r) => {
      results.delete(id)
      resolve(r)
    })
    frame.value?.contentWindow?.postMessage({ type: 'eval', id, src: guardLoops(src) }, '*')
  })
}

const isStale = () => last !== running()

function onMessage(e: MessageEvent) {
  if (!e.data?.www || e.source !== frame.value?.contentWindow) return
  const m = e.data as RunnerMessage
  if (m.type === 'log') emit('log', m.text)
  else if (m.type === 'error') emit('problem', m.text, m.line, m.file)
  else if (m.type === 'ready') emit('ready')
  else if (m.type === 'checked') pending.get(m.id)?.(m.ok)
  else if (m.type === 'result') results.get(m.id)?.(m)
}
onMounted(() => {
  addEventListener('message', onMessage)
  if (props.runOnMount) run()
})
onBeforeUnmount(() => removeEventListener('message', onMessage))

defineExpose({ run, updateCss, check, evaluate, isStale })
</script>

<template>
  <iframe
    v-if="doc"
    :key="runId"
    ref="frame"
    :srcdoc="doc"
    :title="title"
    sandbox="allow-scripts"
    class="block size-full border-0 bg-white"
  />
</template>
