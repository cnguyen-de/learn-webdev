<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('html', 'tags')
const t = {
  de: { title: 'Ein Text, fünf Tags', task: 'Wähle ein Tag. Der Text bleibt gleich, aber der Browser behandelt ihn anders. Probier alle fünf.', text: 'Konzert am Freitag', browser: 'Browser', code: 'HTML',
    tags: { h1: 'Die Hauptüberschrift. Suchmaschinen lesen sie, um zu verstehen, worum es auf der Seite geht.', p: 'Ein Absatz (paragraph) mit normalem Text.', button: 'Etwas zum Drücken. Funktioniert automatisch auch mit der Tastatur.', li: 'Ein Eintrag in einer Liste (list item). Er gehört immer in ein ul oder ol.', strong: 'Wichtiger Text. Der Browser zeigt ihn fett, Vorleseprogramme können ihn betonen.' } },
  en: { title: 'One text, five tags', task: 'Pick a tag. The text stays the same, but the browser treats it differently. Try all five.', text: 'Concert on Friday', browser: 'Browser', code: 'HTML',
    tags: { h1: 'The main heading. Search engines read it to understand what the page is about.', p: 'A paragraph of normal text.', button: 'Something to press. It works with the keyboard automatically, too.', li: 'An entry in a list (list item). It always belongs inside a ul or ol.', strong: 'Important text. The browser shows it in bold, screen readers can stress it.' } },
}[props.lang]
type Tag = keyof typeof t.tags
const TAGS = Object.keys(t.tags) as Tag[]
const LOOKS: Record<Tag, string> = { h1: 'text-4xl font-bold', p: '', button: 'rounded border border-[#777] bg-[#efefef] px-2 py-0.5 text-sm', li: 'ml-6 list-item list-disc', strong: 'font-bold' }
const tag = ref<Tag>()
const seen = ref(new Set<Tag>())
const look = computed(() => (tag.value ? LOOKS[tag.value] : ''))
function pick(next: Tag) {
  tag.value = next
  seen.value.add(next)
  sound.tap()
  if (seen.value.size === TAGS.length) complete()
}
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="flex flex-wrap gap-2"><button v-for="name in TAGS" :key="name" type="button" class="min-h-11 rounded-lg px-4 font-mono font-bold ring-1 ring-ink/15 ring-inset" :class="tag === name ? 'bg-ink text-white' : seen.has(name) ? 'bg-tone-mid' : 'bg-white'" :aria-pressed="tag === name" @click="pick(name)">{{ name }}</button></div>
    <div class="mt-4 grid gap-4 md:grid-cols-2">
      <div class="rounded-2xl bg-night p-5 text-white"><p class="text-sm text-white/70">{{ t.code }}</p><p class="mt-3 font-mono text-lg wrap-anywhere"><span v-if="tag" class="text-tone">&lt;{{ tag }}&gt;</span>{{ t.text }}<span v-if="tag" class="text-tone">&lt;/{{ tag }}&gt;</span></p></div>
      <div class="min-h-32 rounded-2xl bg-white p-5"><p class="text-sm text-ink-soft">{{ t.browser }}</p><div class="mt-3 font-[system-ui]"><span class="inline-block" :class="look">{{ t.text }}</span></div></div>
    </div>
    <p class="mt-4 min-h-14" aria-live="polite">{{ tag ? t.tags[tag] : '' }}</p>
  </WidgetFrame>
</template>
