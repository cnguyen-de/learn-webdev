<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import type { Lang } from '~/lib/i18n'
import { guardLoops } from '~/lib/loopGuard'
import { buildPreview, type Code, type Engine, type RunnerMessage } from '~/lib/runner'

const props = defineProps<{ code: Code; engine?: Engine; lang: Lang; title: string; runOnMount?: boolean }>()
const emit = defineEmits<{ log: [text: string]; problem: [text: string, line: number | null]; ready: []; run: [] }>()

const frame = useTemplateRef('frame')
const doc = ref('')
const runId = ref(0)
const results = new Map<string, (r: { ok: boolean; text: string }) => void>()
let evals = 0
const pending = new Map<string, (ok: boolean) => void>()
let last: Code | undefined

function run({ focus = false } = {}) {
  last = { ...props.code }
  emit('run')
  doc.value = buildPreview(props.code, props.engine, props.lang)
  runId.value++ // a new key means a fresh iframe: no leftovers from the old run
  if (focus) requestAnimationFrame(() => frame.value?.focus())
}

/** Swaps the CSS without restarting the page, so a running game keeps going. */
function updateCss() {
  if (last) last.css = props.code.css
  frame.value?.contentWindow?.postMessage({ type: 'css', css: props.code.css }, '*')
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

const isStale = () => !last || last.html !== props.code.html || last.js !== props.code.js

function onMessage(e: MessageEvent) {
  if (!e.data?.www || e.source !== frame.value?.contentWindow) return
  const m = e.data as RunnerMessage
  if (m.type === 'log') emit('log', m.text)
  else if (m.type === 'error') emit('problem', m.text, m.line)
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
