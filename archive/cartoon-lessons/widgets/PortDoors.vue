<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import AnimalHead, { type AnimalKind } from '~/components/animals/AnimalHead.vue'
import PigeonFlying from '~/components/animals/PigeonFlying.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('secure', 'doors')
const t = {
  de: {
    title: 'Welche Tür ist es?',
    task: 'Vier Tauben, vier Türen. Lies den Wunsch und tippe auf die passende Tür.',
    asks: ['Ich will eine sichere Webseite sehen, bitte mit Schloss!', 'Ich möchte in die Minecraft-Runde!', 'Ich habe eine E-Mail dabei.', 'Ich will eine alte Webseite sehen, ganz ohne Schloss.'],
    signs: { 443: 'HTTPS', 80: 'HTTP', 25: 'E-Mail', 25565: 'Minecraft' }, no: 'Falsche Tür, hier wohnt jemand anderes!', end: 'Alle sind drin! Ein Haus (IP-Adresse), viele Türen (Ports).', house: 'Server 203.0.113.7',
  },
  en: {
    title: 'Which door is it?',
    task: 'Four pigeons, four doors. Read the wish and tap the matching door.',
    asks: ['I want to see a safe website, with a lock please!', 'I want to join the Minecraft game!', 'I am carrying an email.', 'I want to see an old website, no lock at all.'],
    signs: { 443: 'HTTPS', 80: 'HTTP', 25: 'Email', 25565: 'Minecraft' }, no: 'Wrong door, someone else lives here!', end: 'Everyone is in! One house (IP address), many doors (ports).', house: 'Server 203.0.113.7',
  },
}[props.lang]

type Port = keyof typeof t.signs
const ORDER: Port[] = [443, 25565, 25, 80]
const DOORS: { port: Port; animal: AnimalKind; color: string }[] = [
  { port: 80, animal: 'rabbit', color: '#7cc8f5' },
  { port: 443, animal: 'bear', color: '#5fcb8a' },
  { port: 25, animal: 'cat', color: '#ff94bd' },
  { port: 25565, animal: 'frog', color: '#ffcb3d' },
]
const turn = ref(0)
const wrong = ref<Port>()
const finished = computed(() => turn.value >= ORDER.length)
const isOpen = (port: Port) => ORDER.indexOf(port) < turn.value

function knock(port: Port) {
  if (finished.value || isOpen(port)) return
  if (port !== ORDER[turn.value]) {
    wrong.value = port
    sound.bad()
    setTimeout(() => (wrong.value = undefined), 900)
    return
  }
  turn.value++
  finished.value ? complete() : sound.good()
}
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="flex min-h-24 items-center gap-4" aria-live="polite">
      <PigeonFlying class="w-24 shrink-0 animate-bob" :cargo="turn === 2 ? 'letter' : turn === 0 ? 'chest' : 'none'" />
      <p :key="`${turn}-${wrong}`" class="animate-pop rounded-2xl bg-white px-5 py-3 text-lg font-semibold">{{ finished ? t.end : wrong ? t.no : t.asks[turn] }}</p>
    </div>
    <div class="mt-4 rounded-t-[2.5rem] bg-[#8d4b3a] px-3 pt-4 sm:px-8">
      <p class="mx-auto w-fit rounded-lg bg-[#fff3df] px-4 py-1 font-mono font-bold">{{ t.house }}</p>
      <div class="mt-5 grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4 sm:gap-6">
        <button v-for="d in DOORS" :key="d.port" type="button" class="group flex flex-col items-center" :class="wrong === d.port && 'animate-wiggle'" :aria-label="`Port ${d.port}, ${t.signs[d.port]}`" @click="knock(d.port)">
          <span class="mb-2 rounded-lg bg-[#fff3df] px-3 py-1 text-center font-semibold">{{ t.signs[d.port] }}</span>
          <span class="relative block h-40 w-full max-w-32 overflow-hidden rounded-t-full bg-[#3a1b16] [perspective:500px]">
            <AnimalHead :kind="d.animal" mood="wow" class="absolute -bottom-1 left-[12%] w-[76%] transition-transform delay-200 duration-500 ease-spring" :class="isOpen(d.port) ? 'translate-y-0' : 'translate-y-full'" />
            <span class="absolute inset-0 grid origin-left place-items-center font-mono text-2xl font-bold transition-transform duration-500 group-hover:brightness-110" :style="{ background: d.color }" :class="isOpen(d.port) && '[transform:rotateY(-100deg)]'">
              {{ d.port }}<span class="absolute top-1/2 right-3 size-3 rounded-full bg-ink/60" />
            </span>
          </span>
        </button>
      </div>
    </div>
  </WidgetFrame>
</template>
