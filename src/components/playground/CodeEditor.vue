<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef, watch } from 'vue'
import { basicSetup } from 'codemirror'
import { EditorView, keymap } from '@codemirror/view'
import { EditorState } from '@codemirror/state'
import { indentUnit } from '@codemirror/language'
import { html } from '@codemirror/lang-html'
import { css } from '@codemirror/lang-css'
import { javascript } from '@codemirror/lang-javascript'
import { editorTheme } from './editorTheme'
import type { FileKey } from '~/lib/runner'

const props = defineProps<{ lang: FileKey; label: string }>()
const model = defineModel<string>({ required: true })
const emit = defineEmits<{ run: [] }>()

const host = useTemplateRef('host')
let view: EditorView | undefined

const languages = { html, css, js: javascript }

onMounted(() => {
  view = new EditorView({
    parent: host.value!,
    state: EditorState.create({
      doc: model.value,
      extensions: [
        keymap.of([{ key: 'Mod-Enter', run: () => (emit('run'), true) }]),
        basicSetup,
        languages[props.lang](),
        indentUnit.of('  '),
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({ 'aria-label': props.label }),
        EditorView.updateListener.of((u) => {
          if (u.docChanged) model.value = u.state.doc.toString()
        }),
        editorTheme,
      ],
    }),
  })
})
onMounted(async () => {
  // CodeMirror measures line heights once; the code font may arrive after that.
  await document.fonts.load('15px "Atkinson Hyperlegible Mono Variable"')
  view?.requestMeasure()
})
onBeforeUnmount(() => view?.destroy())

watch(model, (text) => {
  if (view && text !== view.state.doc.toString()) {
    view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text } })
  }
})

function goToLine(n: number) {
  if (!view) return
  const line = view.state.doc.line(Math.min(Math.max(n, 1), view.state.doc.lines))
  view.dispatch({ selection: { anchor: line.from }, effects: EditorView.scrollIntoView(line.from, { y: 'center' }) })
  view.focus()
}
defineExpose({ goToLine })
</script>

<template>
  <div ref="host" class="h-full min-h-0 overflow-hidden bg-night" />
</template>
