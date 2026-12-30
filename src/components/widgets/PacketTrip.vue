<script setup lang="ts">
import { computed, nextTick, onScopeDispose, ref, useTemplateRef } from 'vue'
import { usePreferredReducedMotion } from '@vueuse/core'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import PacketPiece from '~/components/widgets/PacketPiece.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('secure', 'packets')
const t = {
  de: {
    title: 'Wozu haben Pakete Nummern?', task: 'Der Server schickt dir ein Foto in neun Paketen. Schick es erst ohne und dann mit Nummern. Was kommt bei dir an?',
    server: 'Server', computer: 'Dein Computer', plain: 'Ohne Nummern schicken', numbered: 'Mit Nummern schicken', flying: 'Die Pakete sind unterwegs.', packet: 'Paket', again: 'Noch mal von vorn',
    mixed: 'Die Pakete sind in einer anderen Reihenfolge angekommen und eins fehlt. Ohne Nummern weiß dein Computer nicht, wohin die Teile gehören und welches Teil fehlt.',
    gap: 'Dank der Nummern liegt jedes Teil an der richtigen Stelle. Ein Paket ist aber wieder verloren gegangen.', question: 'Welches Paket muss der Server noch einmal schicken?', here: 'ist schon angekommen. Schau, welche Nummer im Bild fehlt.',
    end: 'Das Foto ist vollständig. In echt übernimmt das TCP. Es sortiert die Daten und sorgt dafür, dass fehlende noch einmal geschickt werden.',
  },
  en: {
    title: 'Why do packets have numbers?', task: 'The server is sending you a photo in nine packets. Send it without numbers first, then with numbers. What arrives on your side?',
    server: 'Server', computer: 'Your computer', plain: 'Send without numbers', numbered: 'Send with numbers', flying: 'The packets are on their way.', packet: 'Packet', again: 'Start over',
    mixed: 'The packets arrived in a different order and one is missing. Without numbers, your computer can’t tell where the pieces go or which one is missing.',
    gap: 'Thanks to the numbers, every piece is in the right place. But one packet got lost again.', question: 'Which packet does the server need to send again?', here: 'has already arrived. Check which number is missing from the picture.',
    end: 'The photo is complete. In real life, TCP does this for you. It sorts the data and makes sure anything missing is sent again.',
  },
}[props.lang]

const LOST = 7
const ARRIVAL = [4, 9, 2, 6, 1, 8, 3, 5] // packets leave as 1 to 9 but arrive like this
const CHOICES = [3, LOST, 9]
const BENDS = [-70, 45, -30, 60, 80, -55, 35, -80, 50] // how far each route swings up or down, in % of a piece
type Step = 'start' | 'mixed' | 'gap' | 'end'
type Flight = { piece: number; slot: number; launch: number; land: number }

const step = ref<Step>('start')
const slots = ref<number[]>(Array(9).fill(0)) // which piece lies where, 0 is empty
const numbered = ref(false)
const flights = ref<Flight[]>([])
const wrong = ref(0)
const flying = computed(() => flights.value.length > 0)
const stage = useTemplateRef('stage')
const motion = usePreferredReducedMotion()
let running: Animation[] = []
onScopeDispose(() => running.forEach((a) => a.cancel()))

/** Lets the pieces travel from the server to their slots. Lost ones vanish halfway. */
async function fly(list: Flight[], next: Step) {
  const place = (f: Flight) => f.slot && (slots.value[f.slot - 1] = f.piece)
  if (motion.value !== 'reduce') {
    flights.value = list
    await nextTick()
    const cell = (side: string, n: number) => stage.value!.querySelector(`[data-${side}="${n}"]`)!.getBoundingClientRect()
    running = list.map((f) => {
      const from = cell('from', f.piece)
      const to = cell('to', f.slot || f.piece)
      const [x, y] = [to.x - from.x, to.y - from.y]
      const half = `translate(${x / 2}px, ${y / 2 + (from.height * BENDS[f.piece - 1]!) / 100}px)`
      const el = stage.value!.querySelector<HTMLElement>(`[data-flight="${f.piece}"]`)!
      const base = stage.value!.getBoundingClientRect()
      Object.assign(el.style, { left: `${from.x - base.x}px`, top: `${from.y - base.y}px`, width: `${from.width}px`, height: `${from.height}px` })
      const path = f.slot ? [{ transform: 'none' }, { transform: half }, { transform: `translate(${x}px, ${y}px)` }] : [{ transform: 'none', opacity: 1 }, { transform: half, opacity: 1, offset: 0.7 }, { transform: `${half} scale(0.4)`, opacity: 0 }]
      const animation = el.animate(path, { delay: f.launch, duration: f.land - f.launch, easing: 'ease-in-out', fill: 'both' })
      animation.onfinish = () => {
        place(f)
        el.style.visibility = 'hidden'
      }
      return animation
    })
    try {
      await Promise.all(running.map((a) => a.finished))
    } catch {
      return // left the page
    }
    flights.value = []
  }
  list.forEach(place)
  step.value = next
}
function send(withNumbers: boolean) {
  numbered.value = withNumbers
  slots.value = Array(9).fill(0)
  sound.tap()
  const list = Array.from({ length: 9 }, (_, i) => {
    const piece = i + 1
    const order = ARRIVAL.indexOf(piece)
    return { piece, slot: piece === LOST ? 0 : withNumbers ? piece : order + 1, launch: i * 150, land: piece === LOST ? 2200 : 1400 + order * 300 }
  })
  fly(list, withNumbers ? 'gap' : 'mixed')
}
async function resend(n: number) {
  if (n !== LOST) {
    wrong.value = n
    sound.bad()
    return
  }
  wrong.value = 0
  await fly([{ piece: LOST, slot: LOST, launch: 0, land: 1100 }], 'end')
  if (step.value === 'end') complete()
}
function restart() {
  step.value = 'start'
  numbered.value = false
  slots.value = Array(9).fill(0)
}
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <svg class="absolute size-0" aria-hidden="true">
      <defs><linearGradient id="packet-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3c2a63" /><stop offset="1" stop-color="#ff8a5c" /></linearGradient>
        <g id="packet-photo" transform="scale(.75)"><rect width="400" height="300" fill="url(#packet-sky)" /><circle cx="270" cy="150" r="52" fill="#ffd57a" /><path d="M0 210L70 150L120 190L190 110L260 190L320 150L400 205V300H0Z" fill="#6b3a63" /><path d="M0 240L90 195L170 235L250 200L400 245V300H0Z" fill="#33203f" /><path d="M60 300V150M44 178V214Q44 222 60 222M76 190V230Q76 238 60 238" fill="none" stroke="#1b1020" stroke-width="11" stroke-linecap="round" /><path d="M0 285Q200 262 400 285V300H0Z" fill="#1b1020" /></g></defs>
    </svg>
    <div ref="stage" class="relative grid grid-cols-2 gap-6 overflow-hidden rounded-2xl bg-night px-3 pt-4 pb-10 text-white sm:gap-24 sm:px-8 sm:pt-6 sm:pb-14">
      <figure v-for="side in ['from', 'to']" :key="side">
        <figcaption class="mb-2 font-semibold max-sm:text-[0.95rem]">{{ side === 'from' ? t.server : t.computer }}</figcaption>
        <div class="grid aspect-[4/3] grid-cols-3 grid-rows-3 gap-0.5">
          <template v-if="side === 'from'"><span v-for="n in 9" :key="n" :data-from="n"><PacketPiece :n="n" :numbered="numbered" /></span></template>
          <template v-else><span v-for="(piece, i) in slots" :key="i" :data-to="i + 1" class="grid place-items-center bg-white/10"><PacketPiece v-if="piece" :n="piece" :numbered="numbered" /><span v-else-if="step === 'gap' && !flying" class="text-2xl font-bold text-sun" aria-hidden="true">?</span></span></template>
        </div>
      </figure>
      <span v-for="f in flights" :key="f.piece" :data-flight="f.piece" class="absolute z-10 rounded-sm ring-2 ring-white" aria-hidden="true"><PacketPiece :n="f.piece" :numbered="numbered" /></span>
    </div>
    <div class="mt-5 min-h-44 sm:min-h-36">
      <div role="status">
        <p v-if="flying">{{ t.flying }}</p>
        <p v-else-if="step !== 'start'">{{ t[step] }}</p>
        <p v-if="step === 'gap' && !flying" class="mt-2 text-lg font-semibold">{{ t.question }}</p>
      </div>
      <div v-if="!flying" class="mt-4 flex flex-wrap gap-2.5">
        <BaseButton v-if="step === 'start'" @click="send(false)">{{ t.plain }}</BaseButton>
        <BaseButton v-else-if="step === 'mixed'" @click="send(true)">{{ t.numbered }}</BaseButton>
        <template v-else-if="step === 'gap'"><BaseButton v-for="n in CHOICES" :key="n" variant="quiet" @click="resend(n)">{{ t.packet }} {{ n }}</BaseButton></template>
        <BaseButton v-else variant="quiet" size="sm" @click="restart">{{ t.again }}</BaseButton>
      </div>
      <p v-if="wrong && step === 'gap' && !flying" class="mt-3 font-semibold text-[#a3342f]" role="alert">{{ t.packet }} {{ wrong }} {{ t.here }}</p>
    </div>
  </WidgetFrame>
</template>
