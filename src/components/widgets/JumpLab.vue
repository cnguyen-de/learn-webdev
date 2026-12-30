<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRafFn } from '@vueuse/core'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import BaseButton from '~/components/ui/BaseButton.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('motion', 'jump')
const t = {
  de: { title: 'Sprung-Physik', task: 'Stell den Sprung so ein, dass die Figur die Münze trifft. Die Kurve zeigt deinen Sprung, die graue den davor.', power: 'Sprungkraft', gravity: 'Schwerkraft', jump: 'Springen!', height: 'Höhe', time: 'Zeit', low: 'Zu niedrig. Mehr Sprungkraft oder weniger Schwerkraft?', high: 'Zu hoch. Die Figur fliegt über die Münze hinaus.', coin: 'Getroffen. Zweite Aufgabe: Bleib länger als 2 Sekunden in der Luft, ohne aus dem Bild zu fliegen.', floaty: 'Geschafft. Wenig Schwerkraft macht Sprünge lang und schwebend, viel macht sie knackig. Genau damit stimmen Spieleentwickler das Spielgefühl ab.', short: 'Noch keine 2 Sekunden, oder zu hoch. Tipp: Fang bei der Schwerkraft an.', names: ['tempo', 'schwerkraft', 'y'] },
  en: { title: 'Jump physics', task: 'Tune the jump so that the character hits the coin. The curve shows your jump, the grey one shows the one before.', power: 'Jump power', gravity: 'Gravity', jump: 'Jump!', height: 'Height', time: 'Time', low: 'Too low. More jump power or less gravity?', high: 'Too high. The character flies past the coin.', coin: 'Hit. Second task: stay in the air for more than 2 seconds without leaving the picture.', floaty: 'Done. Little gravity makes jumps long and floaty, a lot makes them snappy. This is exactly how game developers tune how a game feels.', short: 'Not 2 seconds yet, or too high. Tip: start with gravity.', names: ['speed', 'gravity', 'y'] },
}[props.lang]

const COIN = 160
const MAX_Y = 260
const MAX_T = 180 // ticks shown in the graph, 60 per second
const power = ref(9)
const gravity = ref(0.5)
const y = ref(0)
const curve = ref<{ t: number; y: number }[]>([])
const old = ref<{ t: number; y: number }[]>([])
const coinTaken = ref(false)
const message = ref('')
let speed = 0
let tick = 0
let carry = 0

const { pause, resume, isActive } = useRafFn(({ delta }) => {
  carry += Math.min(delta, 50)
  while (carry >= 1000 / 60 && isActive.value) {
    carry -= 1000 / 60
    tick++
    speed -= gravity.value
    y.value = Math.max(0, y.value + speed)
    curve.value.push({ t: tick, y: y.value })
    if (y.value === 0) land()
  }
}, { immediate: false })

function jump() {
  if (isActive.value) return
  old.value = curve.value
  curve.value = [{ t: 0, y: 0 }]
  tick = carry = 0
  speed = power.value
  message.value = ''
  sound.tap()
  resume()
}
function land() {
  pause()
  const top = Math.max(...curve.value.map((p) => p.y))
  if (!coinTaken.value) {
    if (Math.abs(top - COIN) <= 18) {
      coinTaken.value = true
      message.value = t.coin
      sound.good()
    } else message.value = top < COIN ? t.low : t.high
  } else if (tick > 120 && top <= MAX_Y) {
    message.value = t.floaty
    complete()
  } else message.value = t.short
}
const line = (points: { t: number; y: number }[]) => points.map((p) => `${(p.t / MAX_T) * 300},${200 - (p.y / MAX_Y) * 200}`).join(' ')
const GH = computed(() => 200 - (COIN / MAX_Y) * 200)
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="grid gap-4 md:grid-cols-2">
      <div class="relative h-80 overflow-hidden rounded-2xl bg-night">
        <span class="absolute inset-x-0 bottom-0 h-6 bg-[#332d40]" />
        <span v-if="!coinTaken" class="absolute bottom-[189px] left-1/2 size-9 -translate-x-1/2 rounded-full border-4 border-[#e09b18] bg-sun" />
        <span class="absolute bottom-6 left-1/2 grid size-11 -translate-x-1/2 place-items-center rounded-lg bg-tone" :style="{ marginBottom: `${y}px` }"><span class="flex gap-2"><i class="h-3 w-1.5 rounded-full bg-ink" /><i class="h-3 w-1.5 rounded-full bg-ink" /></span></span>
      </div>
      <figure class="rounded-2xl bg-white p-3">
        <svg viewBox="-24 -8 334 236" class="size-full" role="img" :aria-label="`${t.height} / ${t.time}`">
          <path v-for="s in 3" :key="s" :d="`M${(s * 60 / MAX_T) * 300} 0V200`" stroke="#e6e0ee" stroke-width="1.500" /><path d="M0 0V200H300" fill="none" stroke="#5f5470" stroke-width="2.500" stroke-linecap="round" />
          <path v-if="!coinTaken" :d="`M0 ${GH}H300`" stroke="#d98a10" stroke-width="2.500" stroke-dasharray="3 7" stroke-linecap="round" />
          <polyline :points="line(old)" fill="none" stroke="#d3cbdf" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" /><polyline :points="line(curve)" fill="none" stroke="#5a8f1c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
          <text v-for="s in 3" :key="s" :x="(s * 60 / MAX_T) * 300" y="218" text-anchor="middle" font-size="13" class="fill-ink-soft">{{ s }} s</text><text x="-10" y="100" font-size="13" text-anchor="middle" transform="rotate(-90 -10 100)" class="fill-ink-soft">{{ t.height }}</text>
        </svg>
      </figure>
    </div>
    <div class="mt-4 grid items-end gap-5 sm:grid-cols-[1fr_1fr_auto]">
      <label class="font-semibold">{{ t.power }}: {{ power }}<input v-model.number="power" type="range" min="4" max="16" step="0.5" :disabled="isActive" /></label>
      <label class="font-semibold">{{ t.gravity }}: {{ gravity }}<input v-model.number="gravity" type="range" min="0.1" max="1" step="0.05" :disabled="isActive" /></label>
      <BaseButton :disabled="isActive" @click="jump">{{ t.jump }}</BaseButton>
    </div>
    <pre class="mt-4 overflow-x-auto rounded-2xl bg-night p-4 font-mono text-white">{{ t.names[0] }} = {{ t.names[0] }} - {{ t.names[1] }}
{{ t.names[2] }} = {{ t.names[2] }} + {{ t.names[0] }}</pre>
    <p class="mt-3 min-h-14 font-semibold" role="status">{{ message }}</p>
  </WidgetFrame>
</template>
