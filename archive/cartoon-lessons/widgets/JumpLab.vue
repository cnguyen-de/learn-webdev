<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRafFn } from '@vueuse/core'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import AnimalHead from '~/components/animals/AnimalHead.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('motion', 'jump')
const t = {
  de: { title: 'Das Sprung-Labor', task: 'Hol dir die Möhre! Stell Sprungkraft und Schwerkraft ein und drück auf Springen. Rechts siehst du deinen Sprung als Kurve.', power: 'Sprungkraft', gravity: 'Schwerkraft', jump: 'Springen!', height: 'Höhe', time: 'Zeit', low: 'Zu niedrig. Mehr Kraft oder weniger Schwerkraft?', high: 'Drübergesprungen! Etwas weniger.', carrot: 'Möhre geschnappt! Jetzt ein Mondsprung: Bleib länger als 2 Sekunden in der Luft.', moon: 'Der Hase ist auf dem Mond! Weniger Schwerkraft macht jeden Sprung weich und lang.', short: 'Noch zu kurz in der Luft. Wie ist wohl die Schwerkraft auf dem Mond?', names: ['tempo', 'schwerkraft', 'y'] },
  en: { title: 'The jump lab', task: 'Get that carrot! Set jump power and gravity, then press jump. On the right you see your jump as a curve.', power: 'Jump power', gravity: 'Gravity', jump: 'Jump!', height: 'Height', time: 'Time', low: 'Too low. More power or less gravity?', high: 'Jumped right over it! A bit less.', carrot: 'Got the carrot! Now a moon jump: stay in the air for more than 2 seconds.', moon: 'The rabbit is on the moon! Less gravity makes every jump soft and long.', short: 'Not long enough in the air. What is gravity like on the moon?', names: ['speed', 'gravity', 'y'] },
}[props.lang]

const CARROT = 160
const MAX_Y = 260
const MAX_T = 180 // ticks shown in the graph, 60 per second
const power = ref(9)
const gravity = ref(0.5)
const y = ref(0)
const curve = ref<{ t: number; y: number }[]>([])
const old = ref<{ t: number; y: number }[]>([])
const carrotGone = ref(false)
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
  if (!carrotGone.value) {
    if (Math.abs(top - CARROT) <= 18) {
      carrotGone.value = true
      message.value = t.carrot
      sound.good()
    } else message.value = top < CARROT ? t.low : t.high
  } else if (tick > 120) {
    message.value = t.moon
    complete()
  } else message.value = t.short
}
const line = (points: { t: number; y: number }[]) => points.map((p) => `${(p.t / MAX_T) * 300},${200 - (p.y / MAX_Y) * 200}`).join(' ')
const GH = computed(() => 200 - (CARROT / MAX_Y) * 200)
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="grid gap-4 md:grid-cols-2">
      <div class="relative h-80 overflow-hidden rounded-3xl bg-[#bfe8f7]">
        <span class="absolute inset-x-0 bottom-0 h-8 bg-[#66b35c]" />
        <svg v-if="!carrotGone" viewBox="0 0 60 60" class="absolute left-1/2 w-12 -translate-x-1/2 animate-bob" style="bottom: 252px" aria-hidden="true"><path d="M30 60C18 44 18 28 30 24C42 28 42 44 30 60Z" fill="#f28a2e" /><path d="M30 60C36 46 40 32 32 24C42 28 42 44 30 60Z" fill="#c9651b" opacity=".5" /><path d="M30 25C24 16 22 8 25 3C29 8 30 14 30 20C31 12 35 6 39 5C39 13 36 20 30 25Z" fill="#4c9f45" /></svg>
        <AnimalHead kind="rabbit" :mood="isActive ? 'wow' : 'happy'" class="absolute bottom-6 left-1/2 w-20 -translate-x-1/2" :style="{ marginBottom: `${y}px` }" />
      </div>
      <figure class="rounded-3xl bg-white p-3">
        <svg viewBox="-24 -8 334 236" class="size-full" role="img" :aria-label="`${t.height} / ${t.time}`">
          <path v-for="s in 3" :key="s" :d="`M${(s * 60 / MAX_T) * 300} 0V200`" stroke="#e6e0ee" stroke-width="1.500" /><path d="M0 0V200H300" fill="none" stroke="#5f5470" stroke-width="2.500" stroke-linecap="round" />
          <path v-if="!carrotGone" :d="`M0 ${GH}H300`" stroke="#f28a2e" stroke-width="2.500" stroke-dasharray="3 7" stroke-linecap="round" />
          <polyline :points="line(old)" fill="none" stroke="#d3cbdf" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" /><polyline :points="line(curve)" fill="none" stroke="#5a9a26" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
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
