<script setup lang="ts">
import { ref } from 'vue'
import { useRafFn } from '@vueuse/core'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import BaseButton from '~/components/ui/BaseButton.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('motion', 'jump')
const t = {
  de: { title: 'Sprung-Physik', task: 'Am höchsten Punkt des Sprungs soll der Kopf der Figur im markierten Bereich sein. Die grüne Kurve zeigt deinen aktuellen Sprung, die graue den vorherigen.', power: 'Sprungkraft', gravity: 'Schwerkraft', jump: 'Springen!', height: 'Höhe', time: 'Zeit', low: 'Zu niedrig. Versuch es mit mehr Sprungkraft oder weniger Schwerkraft.', high: 'Zu hoch. Versuch es mit weniger Sprungkraft oder mehr Schwerkraft.', hit: 'Die Höhe stimmt. Bleib jetzt mindestens 1,5 Sekunden in der Luft, ohne oben anzustoßen.', result: (h: number, s: string) => `Höhe ${h}, ${s.replace('.', ',')} s in der Luft`, bump: 'Du warst lange genug in der Luft, bist aber oben angestoßen. Versuch es mit weniger Sprungkraft.', bumpShort: 'Der Sprung war zu hoch und zu kurz. Stell beide Werte niedriger ein.', floaty: 'Du hast beide Aufgaben gelöst. Bei geringer Schwerkraft bleibt die Figur länger in der Luft, bei stärkerer landet sie schneller. So lässt sich beim Programmieren beeinflussen, wie sich das Springen anfühlt.', short: 'Der Sprung dauert noch zu kurz. Mit weniger Schwerkraft fällt die Figur langsamer.', names: ['tempo', 'schwerkraft', 'y'] },
  en: { title: 'Jump physics', task: 'Adjust the jump so the character’s head is in the marked area at the top of the jump. The green curve shows your latest jump and the grey one shows the previous jump.', power: 'Jump power', gravity: 'Gravity', jump: 'Jump!', height: 'Height', time: 'Time', low: 'Too low. Try more jump power or less gravity.', high: 'Too high. Try less jump power or more gravity.', hit: 'You hit the target. Now stay in the air for at least 1.5 seconds without touching the top.', result: (h: number, s: string) => `Height ${h}, ${s} s in the air`, bump: 'You stayed up long enough, but jumped too high. Try less jump power.', bumpShort: 'Too high and too short. Reduce both settings.', floaty: 'You’ve done both jumps. Game developers adjust gravity to make jumps feel different. Less gravity keeps you in the air longer, while more brings you down faster.', short: 'Too short. Try less gravity so the character falls more slowly.', names: ['speed', 'gravity', 'y'] },
}[props.lang]

const TARGET = 160
const BAND = 18 // how far off the top may be
const MAX_Y = 250
const AIRTIME = 1.5 // seconds, for the second task
const MAX_T = 180 // ticks shown in the graph, 60 per second
const power = ref(9)
const gravity = ref(0.5)
const y = ref(0)
const curve = ref<{ t: number; y: number }[]>([])
const old = ref<{ t: number; y: number }[]>([])
const reached = ref(false)
const message = ref('')
const result = ref('')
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
  message.value = result.value = ''
  sound.tap()
  resume()
}
function land() {
  pause()
  const top = Math.max(...curve.value.map((p) => p.y))
  const seconds = Math.round(tick / 6) / 10 // rounded, so the check agrees with what is shown
  result.value = t.result(Math.round(top), seconds.toFixed(1))
  if (!reached.value) {
    if (Math.abs(top - TARGET) <= BAND) {
      reached.value = true
      message.value = t.hit
      sound.good()
    } else message.value = top < TARGET ? t.low : t.high
  } else if (seconds >= AIRTIME && top <= MAX_Y) {
    message.value = t.floaty
    complete()
  } else message.value = top > MAX_Y ? (seconds >= AIRTIME ? t.bump : t.bumpShort) : t.short
}
const line = (points: { t: number; y: number }[]) => points.map((p) => `${(p.t / MAX_T) * 300},${200 - (p.y / MAX_Y) * 200}`).join(' ')
const GH = 200 - ((TARGET + BAND) / MAX_Y) * 200
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="grid gap-4 md:grid-cols-2">
      <div class="relative h-80 overflow-hidden rounded-2xl bg-night">
        <span class="absolute inset-x-0 bottom-0 h-6 bg-[#332d40]" />
        <span v-if="!reached" class="absolute inset-x-0 border-y-2 border-dashed border-sun bg-sun/25" :style="{ bottom: `${68 + TARGET - BAND}px`, height: `${BAND * 2}px` }" />
        <span class="absolute bottom-6 left-1/2 grid size-11 -translate-x-1/2 place-items-center rounded-lg bg-tone" :style="{ marginBottom: `${y}px` }"><span class="flex gap-2"><i class="h-3 w-1.5 rounded-full bg-ink" /><i class="h-3 w-1.5 rounded-full bg-ink" /></span></span>
      </div>
      <figure class="rounded-2xl bg-white p-3">
        <svg viewBox="-24 -8 334 236" class="size-full" role="img" :aria-label="`${t.height} / ${t.time}`">
          <path v-for="s in 3" :key="s" :d="`M${(s * 60 / MAX_T) * 300} 0V200`" stroke="#e6e0ee" stroke-width="1.500" /><path d="M0 0V200H300" fill="none" stroke="#5f5470" stroke-width="2.500" stroke-linecap="round" />
          <rect v-if="!reached" x="0" :y="GH" width="300" :height="(BAND * 2 / MAX_Y) * 200" fill="#ffc53d" opacity=".5" />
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
    <div class="mt-3 min-h-20" role="status"><p class="tabular-nums">{{ result }}</p><p class="font-semibold">{{ message }}</p></div>
  </WidgetFrame>
</template>
