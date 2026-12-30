<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('journey', 'address')
const t = {
  de: {
    title: 'Eine URL zerlegen', task: 'Tippe auf jeden Teil.', empty: 'Fünf Teile, jeder hat eine eigene Aufgabe.',
    parts: [
      { id: 'https', text: 'https://', name: 'Protokoll', what: 'Legt fest, wie Browser und Server miteinander reden. Mit https ist die Verbindung verschlüsselt, mit http nicht.' },
      { id: 'domain', text: 'beats.example', name: 'Domain', what: 'Der Name der Webseite. Das DNS übersetzt ihn in eine IP-Adresse.' },
      { id: 'port', text: ':443', name: 'Port', what: 'Welches Programm auf dem Server gemeint ist. Bei https ist 443 der Standard, deshalb zeigt der Browser ihn nicht an.' },
      { id: 'path', text: '/songs/night', name: 'Pfad', what: 'Welche Seite oder Datei du von diesem Server haben willst.' },
      { id: 'query', text: '?speed=120', name: 'Parameter', what: 'Zusätzliche Angaben für die Seite. Achte bei einer Suchmaschine mal darauf: Dein Suchbegriff steht genau hier.' },
    ],
  },
  en: {
    title: 'Taking a URL apart', task: 'Tap each part.', empty: 'Five parts, each with its own job.',
    parts: [
      { id: 'https', text: 'https://', name: 'Protocol', what: 'Defines how browser and server talk to each other. With https the connection is encrypted, with http it is not.' },
      { id: 'domain', text: 'beats.example', name: 'Domain', what: 'The name of the website. DNS translates it into an IP address.' },
      { id: 'port', text: ':443', name: 'Port', what: 'Which program on the server you mean. 443 is the standard for https, so the browser does not show it.' },
      { id: 'path', text: '/songs/night', name: 'Path', what: 'Which page or file you want from that server.' },
      { id: 'query', text: '?speed=120', name: 'Parameters', what: 'Extra details for the page. Look at this part when you use a search engine: your search term is right there.' },
    ],
  },
}[props.lang]
const COLORS: Record<string, string> = { https: '#8fdcaa', domain: '#ffcb3d', port: '#ffa9c6', path: '#c9b3ff', query: '#8fd0ff' }
const open = ref('')
const seen = ref(new Set<string>())
const part = computed(() => t.parts.find((p) => p.id === open.value))
function show(id: string) {
  open.value = id
  seen.value.add(id)
  sound.tap()
  if (seen.value.size === t.parts.length) complete()
}
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="flex flex-wrap gap-1.5">
      <button v-for="p in t.parts" :key="p.id" type="button" class="rounded-xl px-3 pt-3 pb-2 text-left transition-transform duration-300 ease-spring hover:-translate-y-1 sm:px-4" :class="open === p.id && '-translate-y-1 ring-3 ring-ink'" :style="{ background: COLORS[p.id] }" :aria-label="p.text" :aria-pressed="open === p.id" @click="show(p.id)">
        <span class="block font-mono text-lg font-bold sm:text-2xl">{{ p.text }}</span>
        <span class="mt-0.5 block text-sm">{{ seen.has(p.id) ? p.name : '?' }}</span>
      </button>
    </div>
    <div class="mt-4 min-h-32 rounded-xl p-5 transition-colors duration-300" :style="{ background: part ? COLORS[part.id] : 'white' }" aria-live="polite"><template v-if="part"><h4 class="font-display text-xl font-bold">{{ part.name }}</h4><p class="mt-1 max-w-2xl">{{ part.what }}</p></template><p v-else>{{ t.empty }}</p></div>
  </WidgetFrame>
</template>
