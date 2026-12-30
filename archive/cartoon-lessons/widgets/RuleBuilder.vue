<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue'
import { onKeyDown } from '@vueuse/core'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import AnimalHead from '~/components/animals/AnimalHead.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('js', 'rules')
const t = {
  de: {
    title: 'Wenn … dann …', task: 'Bau eine Regel und probier sie am Bären aus. Schaffst du drei verschiedene?', when: 'Wenn', then: 'dann', count: (n: number) => (n < 3 ? `${n} von 3 Regeln ausprobiert` : 'Der Bär ist jetzt gut erzogen!'), bear: 'Der Bär. Probier deine Regel aus!',
    events: { click: 'jemand klickt', dblclick: 'jemand doppelt klickt', keydown: 'eine Taste gedrückt wird' }, tricks: { jump: 'hüpf', spin: 'dreh dich', paint: 'wechsle die Farbe', roar: 'brüll' }, roar: 'ROAAAR!',
  },
  en: {
    title: 'When … then …', task: 'Build a rule and try it on the bear. Can you do three different ones?', when: 'When', then: 'then', count: (n: number) => (n < 3 ? `${n} of 3 rules tried` : 'The bear is well trained now!'), bear: 'The bear. Try your rule!',
    events: { click: 'someone clicks', dblclick: 'someone double-clicks', keydown: 'a key is pressed' }, tricks: { jump: 'jump', spin: 'spin around', paint: 'change colour', roar: 'roar' }, roar: 'ROAAAR!',
  },
}[props.lang]
type EventName = keyof typeof t.events
type Trick = keyof typeof t.tricks
const FURS = ['#a9683f', '#5aa9d6', '#d976a8', '#7bbf5e', '#e8a33d']

const event = ref<EventName>('click')
const trick = ref<Trick>('jump')
const fur = ref(0)
const loud = ref(false)
const tried = ref(new Set<string>())
const bear = useTemplateRef<HTMLElement>('bear')
const target = computed(() => (event.value === 'keydown' ? 'document' : 'bear'))

function perform(fired: EventName) {
  if (fired !== event.value) return
  sound.tap()
  if (trick.value === 'jump') bear.value?.animate([{ transform: 'none' }, { transform: 'scale(1.1,.85)', offset: 0.15 }, { transform: 'translateY(-90px) scale(.94,1.08)', offset: 0.5 }, { transform: 'scale(1.08,.9)', offset: 0.88 }, { transform: 'none' }], { duration: 700, easing: 'ease-in-out' })
  if (trick.value === 'spin') bear.value?.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 700, easing: 'cubic-bezier(.3,1.4,.5,1)' })
  if (trick.value === 'paint') fur.value = (fur.value + 1) % FURS.length
  if (trick.value === 'roar') {
    loud.value = true
    sound.bad()
    setTimeout(() => (loud.value = false), 1000)
  }
  tried.value.add(`${event.value} ${trick.value}`)
  if (tried.value.size === 3) complete()
}
onKeyDown(true, (e) => {
  // Keys that operate the page itself should not make the bear jump.
  if (['Tab', 'Shift', 'Meta', 'Control', 'Alt'].includes(e.key) || (e.target as HTMLElement).closest('input, select, .cm-editor')) return
  perform('keydown')
})
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="grid gap-5 md:grid-cols-2">
      <div class="relative flex h-80 items-end justify-center overflow-hidden rounded-3xl bg-[#cfe9b8]">
        <span class="absolute inset-x-0 bottom-0 h-14 bg-[#86c26a]" />
        <button type="button" class="relative mb-3 touch-manipulation rounded-3xl" :aria-label="t.bear" @click="perform('click')" @dblclick="perform('dblclick')">
          <span ref="bear" class="block"><AnimalHead kind="bear" :fur="FURS[fur]" :mood="loud ? 'wow' : 'happy'" class="w-44" /></span>
        </button>
        <p v-if="loud" class="absolute top-6 right-6 animate-pop rounded-2xl bg-white px-4 py-2 font-display text-2xl font-extrabold">{{ t.roar }}</p>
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
