<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue'
import { onKeyDown } from '@vueuse/core'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('dom', 'events')
const t = {
  de: {
    title: 'Event und Funktion verbinden', task: 'Wähle ein Event und eine Funktion aus und löse das Event am Pad aus. Probier drei verschiedene Kombinationen.', when: 'Event', then: 'Funktion', count: (n: number) => (n < 3 ? `${n} von 3 Kombinationen ausprobiert` : 'Drei Kombinationen ausprobiert.'), pad: 'Pad zum Auslösen des Events',
    events: { click: 'click: Klick oder Tippen', dblclick: 'dblclick: Doppelklick', keydown: 'keydown: Taste gedrückt' }, tricks: { ringBell: 'ringBell: Schulgong', playClap: 'playClap: Klatschen', turn: 'turn: drehen', paint: 'paint: Farbe wechseln' },
  },
  en: {
    title: 'Connect an event to a function', task: 'Pick an event and a function, then trigger the event on the pad. Try three different combinations.', when: 'Event', then: 'Function', count: (n: number) => (n < 3 ? `${n} of 3 combinations tried` : 'You’ve tried three combinations.'), pad: 'Pad. Trigger your event here.',
    events: { click: 'click: click or tap', dblclick: 'dblclick: double-click', keydown: 'keydown: key pressed' }, tricks: { ringBell: 'ringBell: school bell', playClap: 'playClap: clap', turn: 'turn: rotate', paint: 'paint: change colour' },
  },
}[props.lang]
type EventName = keyof typeof t.events
type Trick = keyof typeof t.tricks
const COLORS = ['var(--color-tone)', '#ffc53d', '#5fd38d', '#ff8a5c', '#78b4ff']

const event = ref<EventName>('click')
const trick = ref<Trick>('ringBell')
const color = ref(0)
const tried = ref(new Set<string>())
const pad = useTemplateRef<HTMLElement>('pad')
const target = computed(() => (event.value === 'keydown' ? 'document' : 'pad'))

function perform(fired: EventName) {
  if (fired !== event.value) return
  pad.value?.animate([{ scale: 1 }, { scale: 0.92 }, { scale: 1 }], { duration: 220 })
  if (trick.value === 'ringBell') sound.bell()
  if (trick.value === 'playClap') sound.clap()
  if (trick.value === 'turn') pad.value?.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(90deg)' }], { duration: 400, easing: 'cubic-bezier(.3,1.4,.5,1)' })
  if (trick.value === 'paint') color.value = (color.value + 1) % COLORS.length
  tried.value.add(`${event.value} ${trick.value}`)
  if (tried.value.size === 3) complete()
}
onKeyDown(true, (e) => {
  // Keys that operate the page itself should not trigger the pad.
  if (['Tab', 'Shift', 'Meta', 'Control', 'Alt'].includes(e.key) || (e.target as HTMLElement).closest('input, select, .cm-editor')) return
  perform('keydown')
})
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="grid gap-5 md:grid-cols-2">
      <div class="grid h-80 place-items-center rounded-2xl bg-night">
        <button type="button" class="touch-manipulation rounded-3xl" :aria-label="t.pad" @click="perform('click')" @dblclick="perform('dblclick')"><span ref="pad" class="grid size-44 place-items-center rounded-3xl font-mono text-2xl font-bold shadow-[inset_0_-10px_0_#0003] transition-colors" :style="{ background: COLORS[color] }">pad</span></button>
      </div>
      <div>
        <label class="block font-semibold">{{ t.when }}
          <select v-model="event" class="mt-1 block min-h-12 w-full rounded-2xl border-r-12 border-transparent bg-white pl-4 text-lg"><option v-for="(label, key) in t.events" :key="key" :value="key">{{ label }}</option></select>
        </label>
        <label class="mt-3 block font-semibold">{{ t.then }}
          <select v-model="trick" class="mt-1 block min-h-12 w-full rounded-2xl border-r-12 border-transparent bg-white pl-4 text-lg"><option v-for="(label, key) in t.tricks" :key="key" :value="key">{{ label }}</option></select>
        </label>
        <pre class="mt-4 overflow-x-auto rounded-2xl bg-night p-4 font-mono text-[0.95rem] text-white"><span class="text-[#c9b3ff]">{{ target }}</span>.addEventListener(<span class="text-[#b6ec8f]">'{{ event }}'</span>, <span class="text-tone">{{ trick }}</span>)</pre>
        <p class="mt-3 font-semibold" role="status">{{ t.count(Math.min(tried.size, 3)) }}</p>
      </div>
    </div>
  </WidgetFrame>
</template>
