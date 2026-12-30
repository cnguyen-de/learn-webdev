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
    title: 'Eine Adresse auseinandernehmen',
    task: 'Tippe jedes Stück an und finde heraus, was es bedeutet.',
    empty: 'Vier Stücke, vier Geheimnisse.',
    parts: [
      { id: 'https', text: 'https://', name: 'Das Protokoll', what: 'Die Sprache, in der Browser und Server reden. Das s steht für sicher.', like: 'Wie ein verschlossener Umschlag statt einer Postkarte.' },
      { id: 'domain', text: 'otter-zoo.de', name: 'Die Domain', what: 'Der Name der Webseite. Den schlägt die Eule nach, um die IP-Adresse zu finden.', like: 'Wie ein Name in deinen Kontakten. Du merkst dir ja auch keine Nummern.' },
      { id: 'port', text: ':443', name: 'Der Port', what: 'Die Tür am Server. Weil 443 bei https normal ist, lässt der Browser sie weg.', like: 'Wie die Klingel an einem Haus mit vielen Wohnungen.' },
      { id: 'path', text: '/tiere/otto', name: 'Der Pfad', what: 'Welche Seite du auf diesem Server haben willst.', like: 'Wie Ordner auf deinem Computer: erst Tiere, dann Otto.' },
    ],
  },
  en: {
    title: 'Take an address apart',
    task: 'Tap every piece and find out what it means.',
    empty: 'Four pieces, four secrets.',
    parts: [
      { id: 'https', text: 'https://', name: 'The protocol', what: 'The language browser and server speak. The s stands for secure.', like: 'Like a sealed envelope instead of a postcard.' },
      { id: 'domain', text: 'otter-zoo.de', name: 'The domain', what: 'The name of the website. The owl looks it up to find the IP address.', like: 'Like a name in your contacts. You do not memorise numbers either.' },
      { id: 'port', text: ':443', name: 'The port', what: 'The door on the server. 443 is normal for https, so the browser hides it.', like: 'Like the doorbell on a building with many flats.' },
      { id: 'path', text: '/animals/otto', name: 'The path', what: 'Which page you want from that server.', like: 'Like folders on your computer: first animals, then Otto.' },
    ],
  },
}[props.lang]

const COLORS: Record<string, string> = { https: '#8fdcaa', domain: '#ffcb3d', port: '#ffa9c6', path: '#c9b3ff' }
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
    <div class="flex flex-wrap gap-1.5 font-mono text-lg font-bold sm:text-3xl">
      <button
        v-for="p in t.parts"
        :key="p.id"
        type="button"
        class="min-h-14 rounded-xl px-3 transition-transform duration-300 ease-spring hover:-translate-y-1 sm:min-h-20 sm:px-4"
        :class="open === p.id ? '-translate-y-2 rotate-[-1.5deg]' : seen.has(p.id) ? 'opacity-70' : ''"
        :style="{ background: COLORS[p.id] }"
        :aria-pressed="open === p.id"
        @click="show(p.id)"
      >
        {{ p.text }}
      </button>
    </div>
    <div class="mt-5 min-h-40 rounded-3xl bg-white p-5 sm:min-h-32" aria-live="polite">
      <div v-if="part" :key="part.id" class="animate-pop">
        <h4 class="font-display text-xl font-bold">{{ part.name }}</h4>
        <p class="mt-1">{{ part.what }}</p>
        <p class="mt-1 text-ink-soft">{{ part.like }}</p>
      </div>
      <p v-else class="text-ink-soft">{{ t.empty }}</p>
    </div>
  </WidgetFrame>
</template>
