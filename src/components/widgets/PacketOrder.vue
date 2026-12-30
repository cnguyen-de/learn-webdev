<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import BaseButton from '~/components/ui/BaseButton.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('secure', 'packets')
const t = {
  de: { title: 'Setz den Download zusammen', task: 'In diesem Modell stehen die 9 nummerierten Kacheln für die Pakete eines Bildes. Sie kommen auf verschiedenen Wegen in anderer Reihenfolge an. Sortier sie nach Nummern.', lost: 'Paket 7 ist unterwegs verloren gegangen.', ask: 'Paket 7 neu anfordern', wrong: 'Welche Nummer kommt als Nächstes?', end: 'Das Bild ist vollständig. Die fehlenden Daten wurden noch einmal gesendet. Bei Bildern und Videos kann dein Computer Tausende Pakete pro Sekunde verarbeiten.', next: 'Als Nächstes:', again: 'Neu mischen', packet: 'Paket' },
  en: { title: 'Put the download together', task: 'These numbered tiles are a model of a photo download. The packets took different routes and arrived out of order. Put the nine tiles in order.', lost: 'Packet 7 got lost on the way. Ask the sender to send it again.', ask: 'Request packet 7 again', wrong: 'Check which number comes next.', end: 'The photo is complete. When you download photos or videos, your computer can put data from thousands of packets in order every second.', next: 'Next:', again: 'Shuffle again', packet: 'Packet' },
}[props.lang]
const ORDER = [4, 9, 2, 6, 1, 8, 3, 5]
const waiting = ref([...ORDER])
const placed = ref(0)
const oops = ref(0)
const gap = computed(() => placed.value === 6 && !waiting.value.includes(7))
const finished = computed(() => placed.value === 9)
const message = computed(() => (finished.value ? t.end : gap.value ? t.lost : oops.value ? t.wrong : `${t.next} ${placed.value + 1}`))
function take(n: number) {
  if (n !== placed.value + 1) {
    oops.value = n
    sound.bad()
    return
  }
  oops.value = 0
  placed.value = n
  waiting.value = waiting.value.filter((w) => w !== n)
  finished.value ? complete() : sound.tap()
}
function reset() {
  waiting.value = [...ORDER].sort(() => Math.random() - 0.5)
  placed.value = 0
}
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="grid items-start gap-6 md:grid-cols-2">
      <div class="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-night">
        <svg viewBox="0 0 400 300" class="absolute inset-0 size-full" aria-hidden="true">
          <defs><linearGradient id="packet-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3c2a63" /><stop offset="1" stop-color="#ff8a5c" /></linearGradient></defs>
          <rect width="400" height="300" fill="url(#packet-sky)" /><circle cx="270" cy="150" r="52" fill="#ffd57a" /><path d="M0 210L70 150L120 190L190 110L260 190L320 150L400 205V300H0Z" fill="#6b3a63" /><path d="M0 240L90 195L170 235L250 200L400 245V300H0Z" fill="#33203f" />
          <path d="M60 300V150M44 178V214Q44 222 60 222M76 190V230Q76 238 60 238" fill="none" stroke="#1b1020" stroke-width="11" stroke-linecap="round" /><path d="M0 285Q200 262 400 285V300H0Z" fill="#1b1020" />
        </svg>
        <div class="absolute inset-0 grid grid-cols-3"><span v-for="n in 9" :key="n" class="grid place-items-center bg-[#2a2436] font-mono text-2xl font-bold text-white/50 outline-1 outline-white/15 transition-opacity duration-500" :class="n <= placed && 'opacity-0'">{{ n }}</span></div>
      </div>
      <div>
        <p class="min-h-14 text-lg font-semibold" role="status">{{ message }}</p>
        <div class="mt-2 grid grid-cols-3 gap-2.5"><button v-for="n in waiting" :key="n" type="button" class="min-h-16 animate-pop rounded-lg bg-ink px-3 py-2 text-left font-mono text-white hover:bg-[#3a3346]" :class="oops === n && 'ring-3 ring-coral'" :aria-label="`${t.packet} ${n}`" @click="take(n)"><strong class="block text-xl">{{ n }}</strong><span class="text-[0.8rem] text-white/70">1460 B</span></button></div>
        <BaseButton v-if="gap" class="mt-5" @click="waiting = [7, ...waiting]">{{ t.ask }}</BaseButton>
        <BaseButton v-if="finished" class="mt-2" variant="quiet" size="sm" @click="reset">{{ t.again }}</BaseButton>
      </div>
    </div>
  </WidgetFrame>
</template>
