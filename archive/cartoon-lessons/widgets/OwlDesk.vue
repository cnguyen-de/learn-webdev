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
const { done, complete } = useCheckpoint('journey', 'owl-desk')
const t = {
  de: { title: 'Du bist die Eule!', task: 'Tauben fragen nach Namen, du gibst ihnen die richtige IP-Adresse. Schaffst du 8 in 40 Sekunden?', start: 'Schicht beginnen', again: 'Nochmal versuchen', ask: 'Wo wohnt', left: 'Sekunden', score: 'Tauben versorgt', win: (s: number) => `Super Schicht! Echte DNS-Server schaffen das übrigens in Millisekunden. Du hattest noch ${s} Sekunden übrig.`, lose: 'Die Tauben stehen Schlange! Gleich nochmal?' },
  en: { title: 'You are the owl!', task: 'Pigeons ask for names, you hand them the right IP address. Can you do 8 in 40 seconds?', start: 'Start your shift', again: 'Try again', ask: 'Where is', left: 'seconds', score: 'pigeons helped', win: (s: number) => `Great shift! Real DNS servers do this in milliseconds, by the way. You had ${s} seconds left.`, lose: 'The pigeons are queueing! One more go?' },
}[props.lang]

const BOOK = [
  { name: 'keks-katze.de', ip: '192.0.2.14' },
  { name: 'otter-zoo.de', ip: '203.0.113.7' },
  { name: 'ente-tv.de', ip: '198.51.100.23' },
  { name: 'pizza-panda.de', ip: '192.0.2.41' },
  { name: 'hasen-news.de', ip: '198.51.100.32' },
  { name: 'igel-spiele.de', ip: '203.0.113.70' },
]
const GOAL = 8
const state = ref<'idle' | 'play' | 'win' | 'lose'>('idle')
const score = ref(0)
const seconds = ref(40)
const asking = ref(BOOK[1])
const wrong = ref('')
const progressDots = computed(() => Array.from({ length: GOAL }, (_, i) => ({ id: i, full: i < score.value })))

let clock: ReturnType<typeof setInterval> | undefined
const stop = () => clearInterval(clock)
onBeforeUnmount(stop)

function nextPigeon() {
  const others = BOOK.filter((b) => b.name !== asking.value.name)
  asking.value = others[Math.floor(Math.random() * others.length)]
}
function start() {
  score.value = 0
  seconds.value = 40
  state.value = 'play'
  nextPigeon()
  stop()
  clock = setInterval(() => {
    if (--seconds.value <= 0) {
      state.value = 'lose'
      stop()
    }
  }, 1000)
}
function answer(ip: string) {
  if (state.value !== 'play') return
  if (ip !== asking.value.ip) {
    wrong.value = ip
    sound.bad()
    setTimeout(() => (wrong.value = ''), 450)
    return
  }
  score.value++
  if (score.value >= GOAL) {
    state.value = 'win'
    stop()
    complete()
  } else {
    sound.good()
    nextPigeon()
  }
}
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="grid gap-5 md:grid-cols-[1fr_1.1fr]">
      <div class="relative flex min-h-64 flex-col items-center justify-end overflow-hidden rounded-3xl bg-[#31406b] px-4 pt-4 text-white">
        <div v-if="state === 'play'" :key="score" class="mb-3 flex animate-pop items-center gap-3 self-stretch">
          <PigeonFlying class="w-20 shrink-0" />
          <p class="rounded-2xl bg-white px-4 py-2 font-semibold text-ink">{{ t.ask }} <span class="font-mono">{{ asking.name }}</span>?</p>
        </div>
        <p v-else-if="state !== 'idle'" class="mb-3 animate-pop rounded-2xl bg-white px-4 py-3 font-semibold text-ink" role="status">{{ state === 'win' ? t.win(seconds) : t.lose }}</p>
        <BaseButton v-if="state !== 'play'" variant="tone" class="mb-4" @click="start">{{ state === 'idle' ? t.start : t.again }}</BaseButton>
        <AnimalHead kind="owl" :mood="wrong || state === 'lose' ? 'sad' : state === 'win' ? 'wow' : 'happy'" class="w-32" />
        <span class="absolute inset-x-0 bottom-0 h-4 bg-[#8d5a3a]" />
      </div>
      <div>
        <ul class="overflow-hidden rounded-3xl bg-white">
          <li v-for="b in BOOK" :key="b.name" class="odd:bg-tone-soft">
            <button type="button" class="flex min-h-12 w-full items-center justify-between gap-3 px-4 font-mono text-[0.95rem] transition-colors enabled:hover:bg-sun sm:text-base" :class="wrong === b.ip && 'animate-wiggle bg-coral!'" :disabled="state !== 'play'" @click="answer(b.ip)">
              <span>{{ b.name }}</span><strong>{{ b.ip }}</strong>
            </button>
          </li>
        </ul>
        <div class="mt-4 flex items-center justify-between gap-4 font-semibold">
          <span class="flex gap-1.5" role="img" :aria-label="`${score} / ${GOAL} ${t.score}`"><span v-for="d in progressDots" :key="d.id" class="size-4 rounded-full transition-colors" :class="d.full ? 'bg-leaf' : 'bg-white'" /></span>
          <span class="tabular-nums">{{ seconds }} {{ t.left }}</span>
        </div>
      </div>
    </div>
  </WidgetFrame>
</template>
