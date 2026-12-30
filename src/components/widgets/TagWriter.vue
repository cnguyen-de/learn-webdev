<script setup lang="ts">
import { computed, ref, useTemplateRef, watch } from 'vue'
import { refDebounced, useMounted } from '@vueuse/core'
import type { Lang } from '~/lib/i18n'
import { checkHtml } from '~/lib/htmlCheck'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import RichText from '~/components/ui/RichText.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import PreviewFrame from '~/components/playground/PreviewFrame.vue'

/** Five one-line exercises: from fixing a missing closing tag to writing an element from scratch. */
const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('html', 'write')
type Round = { ask: string; start: string; hint: string; why: string; ok: (body: HTMLElement) => boolean }
const has = (selector: string) => (body: HTMLElement) => !!body.querySelector(selector)?.textContent?.trim()
const RULES = [has('p'), has('h1'), (b: HTMLElement) => !!b.querySelector('img'), (b: HTMLElement) => !!b.querySelector('p br'), has('button')]
const t = {
  de: {
    title: 'Öffnen und schließen', task: 'Verbessere oder ergänze das HTML im dunklen Feld. Das Ergebnis siehst du sofort in der Vorschau.', count: 'Aufgabe', label: 'Dein HTML', preview: 'Vorschau', next: 'Weiter', again: 'Noch mal von vorn', end: 'Du hast alle fünf Aufgaben gelöst.',
    rounds: [
      { ask: 'Der Absatz ist noch offen. Schließ ihn.', start: '<p>Treffpunkt um 8 Uhr', hint: 'Das schließende Tag hat einen Schrägstrich vor dem Namen.', why: 'Mit `</p>` weiß der Browser, wo der Absatz endet.' },
      { ask: 'Hier stimmt das Ende der Überschrift nicht. Verbessere es.', start: '<h1>Klassenfahrt<h1>', hint: 'Vergleich das erste und das letzte Tag. Eins davon soll schließen.', why: 'Ohne den Schrägstrich hätte eine zweite Überschrift begonnen.' },
      { ask: 'Ein Tag ist hier zu viel. Lösch es.', start: '<img src="/img/harbour.svg" alt="Schiff im Hafen"></img>', hint: 'In einem Bild steht kein Text. Braucht es ein schließendes Tag?', why: 'Das Bild steht komplett im Tag `<img>`. Ein `</img>` gibt es nicht.' },
      { ask: 'Setz mit `<br>` einen Zeilenumbruch vor „Hauptbahnhof“.', start: '<p>Montag, 8 Uhr Hauptbahnhof</p>', hint: 'Schreib `<br>` mitten in den Text des Absatzes.', why: 'Auch `<br>` hat keinen Inhalt und wird nicht geschlossen.' },
      { ask: 'Schreib einen Button mit dem Text „Anmelden“.', start: '', hint: 'Du brauchst ein öffnendes Tag, den Text und ein schließendes Tag.', why: 'Der Text steht zwischen `<button>` und `</button>`.' },
    ],
  },
  en: {
    title: 'Opening and closing', task: 'Fix or complete the HTML in the dark box. The preview shows the result right away.', count: 'Task', label: 'Your HTML', preview: 'Preview', next: 'Next', again: 'Start over', end: 'You’ve solved all five tasks.',
    rounds: [
      { ask: 'This paragraph is still open. Close it.', start: '<p>We meet at 8 am', hint: 'A closing tag has a slash before its name.', why: 'The `</p>` tells the browser where the paragraph ends.' },
      { ask: 'The end of this heading is wrong. Fix it.', start: '<h1>Class trip<h1>', hint: 'Compare the first and the last tag. One of them should be a closing tag.', why: 'Without the slash, a second heading would have started.' },
      { ask: 'There’s one tag too many here. Delete it.', start: '<img src="/img/harbour.svg" alt="Ship in the harbour"></img>', hint: 'There’s no text inside an image. Does it need a closing tag?', why: 'Everything about the image is in the `<img>` tag. There’s no `</img>`.' },
      { ask: 'Use `<br>` to start a new line before “Central Station”.', start: '<p>Monday, 8 am Central Station</p>', hint: 'Write `<br>` in the middle of the paragraph text.', why: 'Like `<img>`, `<br>` has no content, so you don’t close it.' },
      { ask: 'Write a button with the text “Sign up”.', start: '', hint: 'You need an opening tag, the text and a closing tag.', why: 'The text goes between `<button>` and `</button>`.' },
    ],
  },
}[props.lang]
const rounds: Round[] = t.rounds.map((r, i) => ({ ...r, ok: RULES[i]! }))
const CSS = 'body{padding:18px;font-size:19px;color:#1b1722}h1{margin:0}p{margin:0;line-height:1.5}img{display:block;height:130px;border-radius:10px}button{font-size:18px;padding:8px 18px}'

const round = ref(0)
const text = ref(rounds[0]!.start)
const settled = refDebounced(text, 500) // no complaints in the middle of a word
const mounted = useMounted()
const finished = computed(() => round.value >= rounds.length)
const current = computed(() => rounds[Math.min(round.value, rounds.length - 1)]!)
const changed = computed(() => settled.value.trim() !== current.value.start)
const problem = computed(() => (changed.value ? checkHtml(settled.value, props.lang) : null))
const solved = computed(() => mounted.value && changed.value && text.value === settled.value && !problem.value && current.value.ok(new DOMParser().parseFromString(settled.value, 'text/html').body))
const page = computed(() => ({ html: settled.value, css: CSS, js: '' }))
const preview = useTemplateRef('preview')
watch(settled, () => preview.value?.run(), { flush: 'post' })
watch(solved, (yes) => yes && sound.good())

function next() {
  round.value++
  if (finished.value) return complete()
  text.value = current.value.start
}
function restart() {
  round.value = 0
  text.value = rounds[0]!.start
}
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="min-h-16">
      <p v-if="!finished" class="text-sm font-semibold text-tone-deep">{{ t.count }} {{ round + 1 }} / {{ rounds.length }}</p>
      <p class="text-lg font-semibold" aria-live="polite"><RichText :text="finished ? t.end : current.ask" /></p>
    </div>
    <div class="mt-3 grid gap-4 md:grid-cols-2">
      <textarea v-model="text" :aria-label="t.label" :readonly="finished" rows="4" autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false" class="min-h-44 w-full resize-none rounded-2xl bg-night p-5 font-mono text-lg text-white" />
      <div class="h-44 overflow-hidden rounded-2xl bg-white"><PreviewFrame ref="preview" :code="page" :lang="lang" :title="t.preview" run-on-mount /></div>
    </div>
    <div class="mt-4 flex min-h-20 flex-wrap items-start justify-between gap-3">
      <p class="flex-[1_1_18rem]" role="status">
        <template v-if="finished" />
        <span v-else-if="problem" class="font-semibold text-[#a3342f]">{{ problem.text }}</span>
        <RichText v-else :text="solved ? current.why : current.hint" />
      </p>
      <BaseButton v-if="finished" size="sm" variant="quiet" @click="restart">{{ t.again }}</BaseButton>
      <BaseButton v-else :disabled="!solved" @click="next">{{ t.next }}</BaseButton>
    </div>
  </WidgetFrame>
</template>
