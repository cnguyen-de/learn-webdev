<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import AnimalHead from '~/components/animals/AnimalHead.vue'
import PigeonFlying from '~/components/animals/PigeonFlying.vue'

const props = defineProps<{ lang: Lang }>()

interface Step {
  /** Pigeon position in % of the scene. */
  x: number
  y: number
  flip?: boolean
  cargo: 'none' | 'letter' | 'box' | 'chest'
  title: string
  story: string
  real: string
  /** Speech bubble and who says it. */
  bubble?: { who: 'cat' | 'owl' | 'bear'; text: string }
}

const HOME = { x: 30, y: 27 }
const OWL = { x: 40, y: 20 }
const SERVER = { x: 70, y: 30 }

const t = {
  de: {
    title: 'Einmal Webseite, bitte!',
    task: 'Mika die Katze möchte otter-zoo.de öffnen. Drück auf Start und begleite die Taube.',
    start: 'Start', next: 'Weiter', back: 'Zurück', again: 'Nochmal', auto: 'Von allein abspielen', stop: 'Anhalten',
    real: 'In echt', step: 'Schritt', phone: 'Mikas Browser', owl: 'DNS-Eule', server: 'Server', enter: 'Adresse', page: 'Otter-Zoo', sub: '12 Otter online',
    steps: [
      { ...HOME, cargo: 'none', title: 'Enter gedrückt', story: 'Mika tippt otter-zoo.de ein. Der Browser kennt den Namen, aber nicht den Weg dorthin.', real: 'Computer finden sich nicht über Namen, sondern über Nummern: IP-Adressen.', bubble: { who: 'cat', text: 'Wo wohnt otter-zoo.de?' } },
      { ...OWL, cargo: 'letter', title: 'Die Eule fragen', story: 'Zuerst fliegt die Taube zur Eule. Sie hat das Adressbuch des ganzen Internets.', real: 'Das Adressbuch heißt DNS: Domain Name System. Es macht aus einem Namen eine IP-Adresse.', bubble: { who: 'owl', text: '203.0.113.7' } },
      { ...HOME, flip: true, cargo: 'letter', title: 'Adresse gefunden', story: 'Die Taube bringt die Nummer zurück. Der Browser merkt sie sich, damit er beim nächsten Mal nicht fragen muss.', real: 'Dieses Merken heißt Cache. Deshalb laden Seiten beim zweiten Besuch oft schneller.', bubble: { who: 'cat', text: 'Ah, 203.0.113.7!' } },
      { ...SERVER, cargo: 'none', title: 'An Tür 443 klopfen', story: 'Jetzt fliegt die Taube zum Haus mit dieser Nummer. Es hat viele Türen. Für sichere Webseiten ist es immer Tür 443.', real: 'Die Türen heißen Ports. 443 gehört zu HTTPS, der sicheren Sprache des Webs.', bubble: { who: 'bear', text: 'Port 443, komm rein!' } },
      { ...SERVER, cargo: 'chest', title: 'Geheimcode ausmachen', story: 'Taube und Bär tauschen Schlüssel aus. Ab jetzt reist alles in einer verschlossenen Kiste.', real: 'Das ist das S in HTTPS: secure. Niemand unterwegs kann mitlesen.', bubble: { who: 'bear', text: 'Hier ist mein Ausweis.' } },
      { ...SERVER, cargo: 'chest', title: 'Die Bestellung', story: 'Die Taube sagt, was Mika sehen möchte: bitte die Startseite.', real: 'Das ist eine Anfrage (Request). Sie sieht ungefähr so aus: GET / HTTP/1.1', bubble: { who: 'bear', text: 'Startseite? 200, OK!' } },
      { ...HOME, flip: true, cargo: 'chest', title: 'Die Lieferung', story: 'Die Taube bringt die Kiste mit HTML, CSS, JavaScript und Bildern nach Hause.', real: 'Das ist die Antwort (Response). 200 heißt: alles gut. 404 heißt: nicht gefunden.', bubble: { who: 'cat', text: 'Meine Seite ist da!' } },
      { ...HOME, cargo: 'none', title: 'Der Browser baut', story: 'Aus dem Text baut der Browser die Seite: erst das Skelett, dann das Outfit, dann das Gehirn.', real: 'Alles zusammen dauert meist weniger als eine Sekunde. Bei jedem einzelnen Klick.' },
    ] as Step[],
  },
  en: {
    title: 'One website, please!',
    task: 'Mika the cat wants to open otter-zoo.de. Press start and follow the pigeon.',
    start: 'Start', next: 'Next', back: 'Back', again: 'Again', auto: 'Play by itself', stop: 'Pause',
    real: 'For real', step: 'Step', phone: "Mika's browser", owl: 'DNS owl', server: 'Server', enter: 'Address', page: 'Otter Zoo', sub: '12 otters online',
    steps: [
      { ...HOME, cargo: 'none', title: 'Enter pressed', story: 'Mika types otter-zoo.de. The browser knows the name, but not the way there.', real: 'Computers find each other by numbers, not names. Those numbers are IP addresses.', bubble: { who: 'cat', text: 'Where does otter-zoo.de live?' } },
      { ...OWL, cargo: 'letter', title: 'Ask the owl', story: 'First the pigeon flies to the owl. She keeps the address book of the whole internet.', real: 'The address book is called DNS: Domain Name System. It turns a name into an IP address.', bubble: { who: 'owl', text: '203.0.113.7' } },
      { ...HOME, flip: true, cargo: 'letter', title: 'Address found', story: 'The pigeon brings the number back. The browser remembers it, so it need not ask next time.', real: 'Remembering like this is called a cache. It is why a second visit often loads faster.', bubble: { who: 'cat', text: 'Ah, 203.0.113.7!' } },
      { ...SERVER, cargo: 'none', title: 'Knock on door 443', story: 'Now the pigeon flies to the house with that number. It has many doors. Safe websites always use door 443.', real: 'The doors are called ports. 443 belongs to HTTPS, the safe language of the web.', bubble: { who: 'bear', text: 'Port 443, come in!' } },
      { ...SERVER, cargo: 'chest', title: 'Agree on a secret code', story: 'Pigeon and bear swap keys. From now on everything travels in a locked chest.', real: 'That is the S in HTTPS: secure. Nobody along the way can read it.', bubble: { who: 'bear', text: 'Here is my ID card.' } },
      { ...SERVER, cargo: 'chest', title: 'The order', story: 'The pigeon says what Mika wants to see: the start page, please.', real: 'This is a request. It looks roughly like this: GET / HTTP/1.1', bubble: { who: 'bear', text: 'Start page? 200, OK!' } },
      { ...HOME, flip: true, cargo: 'chest', title: 'The delivery', story: 'The pigeon carries the chest home, full of HTML, CSS, JavaScript and pictures.', real: 'This is the response. 200 means all good. 404 means not found.', bubble: { who: 'cat', text: 'My page is here!' } },
      { ...HOME, cargo: 'none', title: 'The browser builds', story: 'The browser turns the text into a page: first the skeleton, then the outfit, then the brain.', real: 'All of this usually takes less than a second. On every single click.' },
    ] as Step[],
  },
}[props.lang]

const { done, complete } = useCheckpoint('journey', 'journey')
const index = ref(-1)
const auto = ref(false)
const last = t.steps.length - 1
const step = computed(() => t.steps[Math.max(index.value, 0)])
const started = computed(() => index.value >= 0)
const built = computed(() => index.value === last)
const bubble = computed(() => (started.value ? step.value.bubble : undefined))
const secure = computed(() => index.value >= 4)

function go(to: number) {
  index.value = to
  sound.tap()
  if (to === last) {
    auto.value = false
    complete()
  }
}
let timer: ReturnType<typeof setTimeout> | undefined
watch([auto, index], () => {
  clearTimeout(timer)
  if (auto.value && index.value < last) timer = setTimeout(() => go(index.value + 1), index.value < 0 ? 300 : 5200)
})
onBeforeUnmount(() => clearTimeout(timer))

const BUBBLE = { cat: 'left-[2%] top-[5%]', owl: 'left-[58%] top-[3%]', bear: 'right-[2%] top-[12%]' }
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="relative aspect-[4/3.4] overflow-hidden rounded-3xl bg-[#a9ddf7] sm:aspect-[16/9]">
      <!-- landscape -->
      <svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMax slice" class="absolute inset-0 size-full" aria-hidden="true">
        <circle cx="690" cy="70" r="36" fill="#fff3b8" />
        <g fill="#fff"><path d="M90 90a22 22 0 0 1 42-9 18 18 0 0 1 30 13 14 14 0 0 1-4 27H96a16 16 0 0 1-6-31z" opacity=".9" /><path d="M560 128a18 18 0 0 1 34-8 15 15 0 0 1 25 11 11 11 0 0 1-3 22h-51a13 13 0 0 1-5-25z" opacity=".75" /></g>
        <path d="M0 300C120 230 220 250 330 290S560 230 800 280V450H0Z" fill="#8fd0a4" />
        <path d="M0 350C160 300 290 340 420 340S660 310 800 350V450H0Z" fill="#5fb583" />
        <path d="M0 400C200 370 380 410 800 385V450H0Z" fill="#3f9768" />
        <!-- owl tree -->
        <path d="M388 340C394 280 386 240 398 190L414 190C420 250 412 290 426 340Z" fill="#7a5236" /><path d="M406 190h8c6 60-2 100 12 150h-14z" fill="#5b3b26" />
        <ellipse cx="406" cy="176" rx="86" ry="22" fill="#4d9e6d" /><ellipse cx="356" cy="196" rx="44" ry="20" fill="#5fb583" /><ellipse cx="462" cy="192" rx="46" ry="21" fill="#3f8a5c" />
        <path v-if="started" d="M150 215Q250 60 390 95" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="2 12" stroke-linecap="round" :opacity="index <= 2 ? 0.9 : 0.25" />
        <path v-if="index >= 3" d="M170 215Q400 330 625 215" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="2 12" stroke-linecap="round" opacity=".9" />
      </svg>

      <!-- owl -->
      <AnimalHead kind="owl" :mood="index === 1 ? 'wow' : 'happy'" class="absolute top-[13%] left-[43%] w-[14%]" />
      <span class="absolute top-[45%] left-1/2 -translate-x-1/2 rounded-full bg-ink px-2.5 py-0.5 text-[0.8rem] font-semibold whitespace-nowrap text-white">{{ t.owl }}</span>

      <!-- browser -->
      <div class="absolute bottom-[7%] left-[3%] w-[31%]">
        <AnimalHead kind="cat" :mood="built ? 'wow' : 'happy'" class="mx-auto -mb-[8%] w-[46%]" />
        <div class="relative overflow-hidden rounded-xl bg-ink p-1.5 sm:p-2">
          <div class="mb-1 truncate rounded-md bg-white px-2 py-0.5 text-[0.7rem] sm:text-sm"><span v-if="secure" class="mr-1 font-bold text-leaf">https</span>otter-zoo.de</div>
          <div class="relative grid h-16 place-items-center overflow-hidden rounded-md bg-white sm:h-28">
            <div v-if="built" class="absolute inset-0 grid animate-pop place-content-center bg-[#bdeaf2] text-center">
              <p class="font-display text-base leading-tight font-extrabold sm:text-2xl">{{ t.page }}</p><p class="text-[0.7rem] sm:text-sm">{{ t.sub }}</p>
            </div>
            <span v-else class="size-6 rounded-full border-4 border-tone-mid border-t-ink" :class="started && 'animate-spin'" />
          </div>
        </div>
        <p class="mt-1 text-center text-[0.8rem] font-semibold">{{ t.phone }}</p>
      </div>

      <!-- server house -->
      <div class="absolute right-[3%] bottom-[7%] w-[31%]">
        <AnimalHead kind="bear" :mood="index >= 3 && index <= 5 ? 'wow' : 'happy'" class="mx-auto -mb-[8%] w-[46%]" />
        <div class="relative rounded-xl bg-[#8d4b3a] px-2 pt-2 sm:px-3 sm:pt-3">
          <p class="rounded bg-[#fff3df] text-center font-mono text-[0.7rem] font-bold sm:text-sm">203.0.113.7</p>
          <div class="mt-2 flex items-end justify-around gap-1">
            <div v-for="port in [80, 443, 25]" :key="port" class="grid h-14 w-[28%] place-items-start justify-center rounded-t-lg pt-1 font-mono text-[0.7rem] font-bold transition-colors duration-500 sm:h-20 sm:text-sm" :class="port === 443 && index >= 3 ? 'bg-sun' : 'bg-[#6b3527] text-[#f7d9c4]'">{{ port }}</div>
          </div>
        </div>
        <p class="mt-1 text-center text-[0.8rem] font-semibold">{{ t.server }}</p>
      </div>

      <!-- pigeon -->
      <div class="absolute w-[13%] -translate-x-1/2 -translate-y-1/2 transition-[left,top] duration-[1400ms] ease-in-out" :style="{ left: `${started ? step.x : HOME.x}%`, top: `${started ? step.y : HOME.y}%` }">
        <div class="animate-bob"><PigeonFlying :cargo="started ? step.cargo : 'none'" :class="step.flip && started && '-scale-x-100'" /></div>
      </div>

      <p v-if="bubble" :key="index" class="absolute max-w-[40%] animate-pop rounded-2xl bg-white px-3 py-1.5 text-[0.8rem] leading-snug font-semibold shadow-[0_3px_0_#2a1b3d26] sm:text-base" :class="BUBBLE[bubble.who]">{{ bubble.text }}</p>
    </div>

    <div class="mt-5 grid items-start gap-5 md:grid-cols-[1fr_auto]">
      <div :class="started && 'min-h-44'" aria-live="polite">
        <template v-if="started">
          <p class="text-sm font-semibold text-tone-deep">{{ t.step }} {{ index + 1 }} / {{ t.steps.length }}</p>
          <h4 class="font-display text-xl font-bold">{{ step.title }}</h4>
          <p class="mt-1">{{ step.story }}</p>
          <p class="mt-2 text-ink-soft"><strong class="text-ink">{{ t.real }}:</strong> {{ step.real }}</p>
        </template>
      </div>
      <div class="flex flex-wrap gap-3">
        <BaseButton v-if="index > 0" variant="quiet" @click="go(index - 1)">{{ t.back }}</BaseButton>
        <BaseButton v-if="index < last" @click="go(index + 1)">{{ started ? t.next : t.start }}</BaseButton>
        <BaseButton v-else variant="tone" @click="go(0)">{{ t.again }}</BaseButton>
        <BaseButton v-if="index < last" variant="quiet" @click="auto = !auto">{{ auto ? t.stop : t.auto }}</BaseButton>
      </div>
    </div>
  </WidgetFrame>
</template>
