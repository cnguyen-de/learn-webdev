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
    title: 'Eine URL zerlegen', task: 'Tippe auf jeden Teil.', empty: 'Diese URL besteht aus fünf Teilen.',
    parts: [
      { id: 'https', text: 'https://', name: 'Protokoll', what: 'Das Protokoll legt fest, wie Browser und Server Daten austauschen. Bei https ist die Verbindung verschlüsselt, bei http nicht.' },
      { id: 'domain', text: 'beats.example', name: 'Domain', what: 'Über das DNS findet der Browser die IP-Adresse zu diesem Namen.' },
      { id: 'port', text: ':443', name: 'Port', what: 'Über den Port erreicht der Browser den passenden Dienst auf dem Server. Bei https ist Port 443 voreingestellt und wird meist nicht angezeigt.' },
      { id: 'path', text: '/songs/night', name: 'Pfad', what: 'Der Pfad gibt an, welche Seite oder Datei du vom Server abrufen willst.' },
      { id: 'query', text: '?speed=120', name: 'Parameter', what: 'Hier stehen zusätzliche Angaben für die Seite. Bei Suchmaschinen findest du hier oft deinen Suchbegriff.' },
    ],
  },
  en: {
    title: 'Taking a URL apart', task: 'Tap each part.', empty: 'This URL has five parts to explore.',
    parts: [
      { id: 'https', text: 'https://', name: 'Protocol', what: 'The protocol sets the rules for how your browser and the server communicate. HTTPS encrypts the connection. HTTP doesn’t.' },
      { id: 'domain', text: 'beats.example', name: 'Domain', what: 'Your browser uses DNS to look up the IP address for this website’s name.' },
      { id: 'port', text: ':443', name: 'Port', what: 'The port tells the server which service you want. Your browser usually leaves out 443 because it’s the default for HTTPS.' },
      { id: 'path', text: '/songs/night', name: 'Path', what: 'The path tells the server which page or file you want.' },
      { id: 'query', text: '?speed=120', name: 'Parameters', what: 'Parameters give the page extra information. Next time you use a search engine, look for your search term in this part of the URL.' },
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
