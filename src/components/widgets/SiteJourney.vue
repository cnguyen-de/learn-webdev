<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useTemplateRef } from 'vue'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import BaseButton from '~/components/ui/BaseButton.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('journey', 'journey')

/** Centre points of the three computers, in % of the stage. */
const SPOT = { browser: [19, 58], dns: [50, 17], server: [81, 58] } as const
type Place = keyof typeof SPOT
interface Leg { from: Place; to: Place; text: string }
interface Step { id: string; ms: number; legs: Leg[]; title: string; text: string }

const t = {
  de: {
    title: 'Einmal Enter drücken, in Zeitlupe', task: 'Öffne beats.example Schritt für Schritt. Wechsle dann zu http und schau, welcher Schritt wegfällt.',
    start: 'Enter drücken', next: 'Nächster Schritt', back: 'Zurück', again: 'Nochmal', auto: 'Automatisch', stop: 'Anhalten', step: 'Schritt', total: 'Gesamt', server: 'Webserver', dns: 'DNS-Server', page: 'Beats', sub: 'Dein Beat in 16 Schritten', waiting: 'wartet auf Antwort', note: 'Die Zeiten hier sind Beispiele.', time: 'Was wie lange dauert',
    names: { url: 'Adresse', dns: 'DNS', tcp: 'Verbindung', tls: 'Verschlüsselung', req: 'Anfrage', res: 'Antwort', files: 'CSS und JS', render: 'Aufbau' } as Record<string, string>,
    s: {
      url: ['Die Adresse eingeben', 'Du gibst beats.example ein. Um den Server zu erreichen, braucht der Browser dessen IP-Adresse. Er muss herausfinden, welche IP-Adresse zu diesem Namen gehört.'],
      dns: ['Die IP-Adresse abfragen', 'Der Browser fragt einen DNS-Server nach der IP-Adresse von beats.example. DNS steht für Domain Name System. Der Browser bekommt die Antwort 203.0.113.7 und speichert sie eine Weile.'],
      tcp: ['Verbindung aufbauen', 'Browser und Server prüfen mit drei kurzen Nachrichten, ob beide bereit sind. Über die Portnummer erreicht der Browser den passenden Dienst auf dem Server.'],
      tls: ['Verschlüsselung aushandeln', 'Der Server weist sich mit einem Zertifikat aus. Browser und Server schicken sich gegenseitig je einen öffentlichen Wert. Damit können beide denselben geheimen Schlüssel berechnen, ohne ihn zu verschicken. Für diese abgesicherte Verbindung steht das S in HTTPS.'],
      req: ['Die Anfrage', 'Mit GET / fordert der Browser die Startseite an. Eine solche Anfrage heißt auf Englisch „Request“.'],
      res: ['Die Antwort', 'Die Antwort des Servers heißt auf Englisch „Response“. Sie enthält hier den Statuscode 200 (alles in Ordnung) und das HTML der Startseite.'],
      files: ['Weitere Dateien holen', 'Im HTML steht, welche CSS- und JavaScript-Dateien zur Seite gehören. Für jede Datei schickt der Browser eine eigene Anfrage.'],
      render: ['Der Browser baut die Seite', 'Aus den drei Dateien baut der Browser die Seite auf. Wie lange das insgesamt dauert, siehst du für dieses Beispiel in der Zeitleiste.'],
    } as Record<string, [string, string]>,
    leg: { cert: 'Zertifikat', value: 'Wert', key: 'Schlüssel' },
  },
  en: {
    title: 'Pressing Enter, in slow motion', task: 'Open beats.example step by step, then switch to HTTP. Which step disappears?',
    start: 'Press Enter', next: 'Next step', back: 'Back', again: 'Again', auto: 'Autoplay', stop: 'Pause', step: 'Step', total: 'Total', server: 'Web server', dns: 'DNS server', page: 'Beats', sub: 'Your beat in 16 steps', waiting: 'waiting for a response', note: 'These times are examples. Loading times vary.', time: 'Time per step',
    names: { url: 'Address', dns: 'DNS', tcp: 'Connection', tls: 'Encryption', req: 'Request', res: 'Response', files: 'CSS and JS', render: 'Rendering' } as Record<string, string>,
    s: {
      url: ['The web address', 'You type beats.example. Computers use numbers called IP addresses to reach each other, so your browser needs to find the IP address for that name.'],
      dns: ['Looking up the IP address', 'Your browser asks a DNS server for the IP address. DNS stands for Domain Name System. The server replies with 203.0.113.7, and your browser saves that answer for a while.'],
      tcp: ['Opening a connection', 'Your browser connects to a port on the server to reach the right service. The browser and server exchange three short messages to check that both are ready.'],
      tls: ['Setting up encryption', 'The S in HTTPS stands for secure. The server identifies itself with a certificate. The browser and server exchange public values so each can work out the same secret key without sending the key itself.'],
      req: ['The request', 'Your browser sends a request to the server. Here, GET / asks for the home page.'],
      res: ['The response', 'The server’s response includes the HTML for the home page and the status code 200, which means the request worked.'],
      files: ['Fetching more files', 'The HTML tells the browser which CSS and JavaScript files the page needs. The browser sends a separate request for each one.'],
      render: ['The browser builds the page', 'Your browser uses the code in all three files to display the page. In this example, loading the page took just over a tenth of a second.'],
    } as Record<string, [string, string]>,
    leg: { cert: 'certificate', value: 'value', key: 'secret key' },
  },
}[props.lang]

const secure = ref(true)
const index = ref(-1)
const auto = ref(false)
const label = ref('')
const packet = useTemplateRef<HTMLElement>('packet')

const steps = computed<Step[]>(() => {
  const port = secure.value ? 443 : 80
  const leg = (from: Place, to: Place, text: string): Leg => ({ from, to, text })
  const list: [string, number, Leg[]][] = [
    ['url', 0, []],
    ['dns', 24, [leg('browser', 'dns', 'beats.example?'), leg('dns', 'browser', '203.0.113.7')]],
    ['tcp', 18, [leg('browser', 'server', `SYN :${port}`), leg('server', 'browser', 'SYN-ACK'), leg('browser', 'server', 'ACK')]],
    ['tls', 31, [leg('browser', 'server', `${t.leg.value} A`), leg('server', 'browser', `${t.leg.value} B`), leg('server', 'browser', t.leg.cert)]],
    ['req', 9, [leg('browser', 'server', 'GET /')]],
    ['res', 27, [leg('server', 'browser', '200 OK'), leg('server', 'browser', 'HTML')]],
    ['files', 35, [leg('browser', 'server', 'GET /style.css'), leg('server', 'browser', 'CSS'), leg('browser', 'server', 'GET /script.js'), leg('server', 'browser', 'JavaScript')]],
    ['render', 20, []],
  ]
  return list.filter(([id]) => id !== 'tls' || secure.value).map(([id, ms, legs]) => ({ id, ms, legs, title: t.s[id][0], text: t.s[id][1] }))
})
const step = computed(() => steps.value[index.value])
const last = computed(() => steps.value.length - 1)
const built = computed(() => index.value === last.value)
const reached = (id: string) => index.value >= steps.value.findIndex((s) => s.id === id)
const rows = computed(() => {
  let start = 0
  const total = steps.value.reduce((n, s) => n + s.ms, 0)
  return steps.value.filter((s) => s.ms).map((s) => {
    const row = { id: s.id, ms: s.ms, left: (start / total) * 100, width: (s.ms / total) * 100, shown: reached(s.id) }
    start += s.ms
    return row
  })
})
/** Both ends work out the key themselves, so it appears there and never travels. */
const hasKey = computed(() => secure.value && reached('tls') && !(step.value?.id === 'tls' && label.value))
const elapsed = computed(() => rows.value.filter((r) => r.shown).reduce((n, r) => n + r.ms, 0))

let run = 0 // a newer step cancels the animation of the older one
async function send(legs: Leg[]) {
  const mine = ++run
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  for (const l of legs) {
    label.value = l.text
    const [a, b] = [SPOT[l.from], SPOT[l.to]]
    const at = (p: readonly [number, number]) => ({ left: `${p[0]}%`, top: `${p[1]}%` })
    const move = packet.value?.animate([at(a), at(b)], { duration: calm ? 700 : 1000, easing: calm ? 'steps(1, start)' : 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' })
    await move?.finished.catch(() => {})
    if (mine !== run) return
  }
  label.value = ''
}

let timer: ReturnType<typeof setTimeout> | undefined
function go(to: number) {
  clearTimeout(timer)
  index.value = to
  sound.tap()
  void send(steps.value[to].legs)
  if (to === last.value) {
    auto.value = false
    if (secure.value) complete()
  }
  if (auto.value) timer = setTimeout(() => go(index.value + 1), 2600 + steps.value[to].legs.length * 1000)
}
function toggleAuto() {
  auto.value = !auto.value
  if (auto.value) go(Math.min(index.value + 1, last.value))
  else clearTimeout(timer)
}
function setSecure(on: boolean) {
  clearTimeout(timer)
  secure.value = on
  auto.value = false
  index.value = -1
  run++
  label.value = ''
}
onBeforeUnmount(() => { clearTimeout(timer); run++ })
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="mb-4 inline-flex rounded-xl bg-white p-1 font-mono font-bold" role="group">
      <button v-for="on in [true, false]" :key="String(on)" type="button" class="min-h-10 rounded-lg px-4" :class="secure === on && 'bg-ink text-white'" :aria-pressed="secure === on" @click="setSecure(on)">{{ on ? 'https://' : 'http://' }}</button>
    </div>

    <div class="relative h-80 overflow-hidden rounded-2xl bg-night text-white sm:h-96">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="absolute inset-0 size-full" aria-hidden="true">
        <g fill="none" stroke-width="2" stroke-dasharray="5 6"><path d="M19 58L50 17" vector-effect="non-scaling-stroke" class="transition-[stroke]" :stroke="step?.id === 'dns' ? 'var(--color-tone)' : '#ffffff40'" /><path d="M19 58H81" vector-effect="non-scaling-stroke" :stroke="reached('tcp') ? (secure && reached('tls') ? '#5fd38d' : 'var(--color-tone)') : '#ffffff40'" /></g>
      </svg>

      <div class="absolute top-[17%] left-1/2 w-32 -translate-1/2 rounded-xl bg-[#332d40] px-2 py-3 text-center sm:w-44" :class="step?.id === 'dns' && 'ring-2 ring-tone'">
        <p class="text-sm font-semibold sm:text-base">{{ t.dns }}</p><p class="font-mono text-[0.8rem] text-white/75">198.51.100.53</p>
      </div>

      <div class="absolute top-[58%] left-[19%] w-[34%] -translate-1/2 overflow-hidden rounded-xl bg-white text-ink" >
        <div class="flex items-center gap-1.5 bg-[#dcd8e4] p-1.5 sm:p-2">
          <span v-for="n in 3" :key="n" class="size-2 rounded-full bg-ink/25 max-sm:hidden" />
          <span class="flex-1 truncate rounded-md bg-white px-2 py-0.5 text-[0.72rem] sm:text-sm">{{ secure ? 'https' : 'http' }}://beats.example</span>
        </div>
        <div class="grid h-24 place-items-center sm:h-36">
          <div v-if="built" class="grid size-full animate-pop place-content-center justify-items-center bg-[#1f6466] p-2 text-center text-white">
            <p class="font-display text-lg leading-none font-bold sm:text-3xl">{{ t.page }}</p><p class="mt-1 text-[0.72rem] max-sm:hidden sm:text-sm">{{ t.sub }}</p>
            <span class="mt-2 grid grid-cols-8 gap-1"><i v-for="n in 8" :key="n" class="size-2.5 rounded-[3px] sm:size-3.5" :class="[1, 4, 7].includes(n) ? 'bg-sun' : 'bg-white/25'" /></span>
          </div>
          <span v-else-if="index >= 0" class="size-6 animate-spin rounded-full border-3 border-ink/15 border-t-ink" />
        </div>
      </div>

      <div class="absolute top-[58%] left-[81%] w-[32%] -translate-1/2 rounded-xl bg-[#332d40] p-2.5 sm:w-[28%] sm:p-4">
        <p class="text-sm font-semibold sm:text-base">{{ t.server }}</p><p class="font-mono text-[0.75rem] text-white/75 sm:text-sm">{{ reached('dns') ? '203.0.113.7' : '?' }}</p>
        <ul class="mt-2 grid gap-1 font-mono text-[0.75rem] sm:text-sm">
          <li v-for="p in [[443, 'https'], [80, 'http'], [22, 'ssh']]" :key="p[0]" class="flex justify-between rounded-md px-2 py-0.5 transition-colors duration-500 sm:py-1" :class="reached('tcp') && p[0] === (secure ? 443 : 80) ? 'bg-tone font-bold text-ink' : 'bg-white/10'"><span>:{{ p[0] }}</span><span class="max-sm:hidden">{{ p[1] }}</span></li>
        </ul>
      </div>

      <template v-if="hasKey"><span v-for="x in [19, 81]" :key="x" class="absolute top-[87%] -translate-x-1/2 animate-pop rounded-md bg-[#5fd38d] px-2 py-0.5 text-sm font-semibold whitespace-nowrap text-ink" :style="{ left: `${x}%` }">{{ t.leg.key }}</span></template>

      <span ref="packet" class="absolute -translate-1/2 rounded-lg px-2.5 py-1 font-mono text-[0.8rem] font-bold whitespace-nowrap text-ink sm:text-base" :class="[label ? 'opacity-100' : 'opacity-0', secure && index > steps.findIndex((s) => s.id === 'tls') ? 'bg-[#5fd38d]' : 'bg-tone']">{{ label }}</span>
    </div>

    <div class="mt-5 grid gap-6 md:grid-cols-2">
      <div aria-live="polite" class="md:min-h-52">
        <template v-if="step">
          <p class="text-sm font-semibold text-ink-soft">{{ t.step }} {{ index + 1 }} / {{ steps.length }}</p>
          <h4 class="font-display text-xl font-bold">{{ step.title }}</h4>
          <p class="mt-1">{{ step.text }}</p>
        </template>
        <div class="mt-4 flex flex-wrap gap-2.5">
          <BaseButton v-if="index < last" size="sm" @click="go(index + 1)">{{ index < 0 ? t.start : t.next }}</BaseButton>
          <BaseButton v-else size="sm" @click="setSecure(secure)">{{ t.again }}</BaseButton>
          <BaseButton v-if="index > 0" size="sm" variant="quiet" @click="go(index - 1)">{{ t.back }}</BaseButton>
          <BaseButton v-if="index < last" size="sm" variant="quiet" @click="toggleAuto">{{ auto ? t.stop : t.auto }}</BaseButton>
        </div>
      </div>
      <div class="rounded-xl bg-white p-4">
        <p class="flex justify-between font-semibold"><span>{{ t.time }}</span><span class="tabular-nums">{{ elapsed }} ms</span></p>
        <ul class="mt-2 grid gap-1.5 text-sm">
          <li v-for="r in rows" :key="r.id" class="grid grid-cols-[7.5rem_1fr_3rem] items-center gap-2"><span>{{ t.names[r.id] }}</span><span class="relative h-4 rounded bg-panel"><span class="absolute inset-y-0 rounded transition-[width] duration-700" :class="r.id === 'tls' ? 'bg-[#2e9e5f]' : 'bg-tone-deep'" :style="{ left: `${r.left}%`, width: r.shown ? `${r.width}%` : '0' }" /></span><span class="text-right tabular-nums">{{ r.shown ? `${r.ms} ms` : '' }}</span></li>
        </ul>
        <p class="mt-2 text-sm text-ink-soft">{{ t.note }}</p>
      </div>
    </div>
  </WidgetFrame>
</template>
