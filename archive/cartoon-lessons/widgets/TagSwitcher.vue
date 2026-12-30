<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('html', 'tags')
const t = {
  de: {
    title: 'Etiketten kleben', task: 'Tippe auf ein Etikett und schau, was der Browser aus dem Text macht. Probier alle fünf!', text: 'Hunde sind super', browser: 'Der Browser zeigt', code: 'Du schreibst',
    tags: { h1: 'Eine große Überschrift. Davon gibt es meistens nur eine pro Seite.', p: 'Ein Absatz für ganz normalen Text. Das p kommt von „paragraph“.', button: 'Ein Knopf zum Drücken. Was er tut, bringst du ihm später mit JavaScript bei.', li: 'Ein Punkt in einer Liste, wie auf einem Einkaufszettel.', strong: 'Wichtiger Text. Der Browser macht ihn fett.' },
  },
  en: {
    title: 'Stick on the labels', task: 'Tap a label and see what the browser makes of the text. Try all five!', text: 'Dogs are great', browser: 'The browser shows', code: 'You write',
    tags: { h1: 'A big heading. There is usually only one per page.', p: 'A paragraph for ordinary text.', button: 'A button to press. Later you will teach it what to do with JavaScript.', li: 'One item in a list, like on a shopping list.', strong: 'Important text. The browser makes it bold.' },
  },
}[props.lang]
type Tag = keyof typeof t.tags
const TAGS = Object.keys(t.tags) as Tag[]
const LOOKS: Record<Tag, string> = {
  h1: 'text-4xl font-bold font-[system-ui]', p: 'font-[system-ui]', button: 'rounded border border-[#777] bg-[#efefef] px-2 py-0.5 text-sm font-[system-ui]', li: 'ml-6 list-item list-disc font-[system-ui]', strong: 'font-bold font-[system-ui]',
}
const tag = ref<Tag>()
const seen = ref(new Set<Tag>())
const look = computed(() => (tag.value ? LOOKS[tag.value] : 'font-[system-ui]'))
function stick(next: Tag) {
  tag.value = next
  seen.value.add(next)
  sound.tap()
  if (seen.value.size === TAGS.length) complete()
}
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="flex flex-wrap gap-3">
      <button v-for="name in TAGS" :key="name" type="button" class="relative min-h-12 rounded-r-xl rounded-l-3xl py-2 pr-4 pl-9 font-mono text-lg font-bold transition-transform duration-300 ease-spring hover:-rotate-3" :class="tag === name ? 'bg-ink text-white' : seen.has(name) ? 'bg-tone-mid' : 'bg-white'" :aria-pressed="tag === name" @click="stick(name)">
        <span class="absolute top-1/2 left-3.5 size-3 -translate-y-1/2 rounded-full bg-tone-soft ring-2 ring-ink/40" />{{ name }}
      </button>
    </div>
    <div class="mt-5 grid gap-4 md:grid-cols-2">
      <div class="rounded-3xl bg-night p-5 text-white">
        <p class="text-sm text-white/75">{{ t.code }}</p>
        <p class="mt-3 font-mono text-lg wrap-anywhere"><span v-if="tag" :key="tag" class="inline-block animate-pop text-[#ff9ecb]">&lt;{{ tag }}&gt;</span>{{ t.text }}<span v-if="tag" :key="`${tag}-end`" class="inline-block animate-pop text-[#ff9ecb]">&lt;/{{ tag }}&gt;</span></p>
      </div>
      <div class="min-h-32 rounded-3xl bg-white p-5">
        <p class="text-sm text-ink-soft">{{ t.browser }}</p>
        <div class="mt-3"><span :key="tag" class="inline-block" :class="look">{{ t.text }}</span></div>
      </div>
    </div>
    <p class="mt-4 min-h-14" aria-live="polite">{{ tag ? t.tags[tag] : '' }}</p>
  </WidgetFrame>
</template>
