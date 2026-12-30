<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import AnimalHead from '~/components/animals/AnimalHead.vue'
import PigeonFlying from '~/components/animals/PigeonFlying.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('secure', 'https')
const t = {
  de: { title: 'Wer liest mit?', task: 'Schreib eine geheime Nachricht. Schick sie einmal mit HTTP und einmal mit HTTPS. Was sieht der Fuchs?', label: 'Deine Nachricht', first: 'Mein Passwort ist Keks123', send: 'Losschicken', foxWaits: 'Hehe, mal sehen, was da kommt …', foxReads: 'Haha! Ich lese:', foxFails: 'Hä? Das ist ja nur Quatsch:', arrived: 'Angekommen:', card: 'Postkarte', chest: 'Verschlossene Kiste', both: 'Gesehen? Mit HTTPS kommt dieselbe Nachricht an, aber unterwegs kann sie niemand lesen.' },
  en: { title: 'Who is reading along?', task: 'Write a secret message. Send it once with HTTP and once with HTTPS. What does the fox see?', label: 'Your message', first: 'My password is Cookie123', send: 'Send it', foxWaits: 'Hehe, let us see what comes by …', foxReads: 'Haha! It says:', foxFails: 'Huh? This is just gibberish:', arrived: 'Arrived:', card: 'Postcard', chest: 'Locked chest', both: 'See? With HTTPS the same message arrives, but nobody can read it on the way.' },
}[props.lang]

const text = ref(t.first)
const mode = ref<'http' | 'https'>('http')
const phase = ref<'home' | 'fox' | 'there'>('home')
const flying = ref(false)
const sent = ref('')
const sentMode = ref<'http' | 'https'>('http')
const tried = ref(new Set<string>())

/** Only looks like encryption; real HTTPS uses much stronger maths. */
const scrambled = computed(() => {
  const abc = 'x7Kq9$mZ2#vR8pL4&wT6'
  return [...sent.value].map((c, i) => abc[(c.charCodeAt(0) * 7 + i * 13) % abc.length]).join('')
})
const foxSays = computed(() => (phase.value === 'home' ? t.foxWaits : sentMode.value === 'http' ? t.foxReads : t.foxFails))

const timers: ReturnType<typeof setTimeout>[] = []
const later = (ms: number, fn: () => void) => timers.push(setTimeout(fn, ms))
onBeforeUnmount(() => timers.forEach(clearTimeout))

function send() {
  if (!text.value.trim()) return
  sent.value = text.value.trim()
  sentMode.value = mode.value
  flying.value = true
  phase.value = 'home'
  later(50, () => (phase.value = 'fox'))
  later(1300, () => (sentMode.value === 'http' ? sound.bad() : sound.tap()))
  later(3300, () => (phase.value = 'there'))
  later(4600, () => {
    flying.value = false
    tried.value.add(sentMode.value)
    tried.value.size === 2 ? complete() : sound.good()
  })
}
const X = { home: '12%', fox: '50%', there: '88%' }
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="flex flex-wrap items-end gap-3">
      <label class="min-w-0 flex-[1_1_16rem] font-semibold">{{ t.label }}
        <input v-model="text" maxlength="40" class="mt-1 block min-h-12 w-full rounded-2xl bg-white px-4 font-normal" />
      </label>
      <div class="flex rounded-2xl bg-white p-1" role="group">
        <button v-for="m in (['http', 'https'] as const)" :key="m" type="button" class="min-h-10 rounded-xl px-4 font-mono font-bold transition-colors" :class="mode === m && (m === 'https' ? 'bg-leaf text-white' : 'bg-coral')" :aria-pressed="mode === m" @click="mode = m">{{ m }}://</button>
      </div>
      <BaseButton :disabled="flying" @click="send">{{ t.send }}</BaseButton>
    </div>
    <p class="mt-2 text-ink-soft">{{ mode === 'http' ? t.card : t.chest }}</p>

    <div class="relative mt-4 h-80 overflow-hidden rounded-3xl bg-[#ffd9a8]">
      <svg viewBox="0 0 800 320" preserveAspectRatio="xMidYMax slice" class="absolute inset-0 size-full" aria-hidden="true">
        <circle cx="400" cy="150" r="90" fill="#ffedc2" />
        <path d="M0 230Q200 170 400 220T800 200V320H0Z" fill="#e8995a" /><path d="M0 275Q220 235 430 268T800 255V320H0Z" fill="#c26f38" />
        <g fill="#8d4a28"><path d="M330 290q14-52 30-8q16-40 26 14zM440 290q12-44 28-6q18-46 30 12z" /></g>
      </svg>
      <AnimalHead kind="cat" class="absolute bottom-0 left-[3%] w-[17%] max-w-28" />
      <AnimalHead kind="fox" :mood="phase === 'home' ? 'sly' : sentMode === 'http' ? 'sly' : 'sad'" class="absolute -bottom-2 left-1/2 w-[24%] max-w-36 -translate-x-1/2 transition-transform duration-500 ease-spring" :class="phase === 'fox' ? 'translate-y-0' : 'translate-y-6'" />
      <AnimalHead kind="bear" :mood="phase === 'there' ? 'wow' : 'happy'" class="absolute right-[3%] bottom-0 w-[17%] max-w-28" />
      <div class="absolute top-[42%] w-[15%] max-w-28 -translate-x-1/2" :class="flying && phase !== 'home' && 'transition-[left] duration-[1200ms] ease-in-out'" :style="{ left: X[phase] }">
        <PigeonFlying :cargo="(flying || phase === 'there' ? sentMode : mode) === 'https' ? 'chest' : 'letter'" class="animate-bob" />
      </div>
      <div class="absolute inset-x-0 top-3 mx-auto w-fit max-w-[88%] rounded-2xl bg-white px-4 py-2 text-center" aria-live="polite">
        <p class="font-semibold">{{ phase === 'there' ? t.arrived : foxSays }}</p>
        <p v-if="phase !== 'home'" class="font-mono wrap-anywhere">{{ phase === 'there' || sentMode === 'http' ? sent : scrambled }}</p>
      </div>
    </div>
    <p v-if="tried.size === 2" class="mt-4 animate-pop font-semibold">{{ t.both }}</p>
  </WidgetFrame>
</template>
