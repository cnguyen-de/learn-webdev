<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import BaseButton from '~/components/ui/BaseButton.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('js', 'jar')
const t = {
  de: { title: 'Das Keksglas', name: 'kekse', task: 'Tippe auf eine Zeile, um sie auszuführen. Schaffst du genau 10 Kekse in höchstens 5 Zügen?', moves: 'Züge', win: 'Genau 10! Du denkst schon wie ein Computer.', late: '10 Kekse, aber mit mehr als 5 Zügen. Geht es kürzer?', over: 'Das waren 5 Züge. Fang nochmal an und denk ans Verdoppeln!', reset: 'Glas ausleeren', jar: (n: number) => `Im Glas sind ${n} Kekse` },
  en: { title: 'The cookie jar', name: 'cookies', task: 'Tap a line to run it. Can you get exactly 10 cookies in 5 moves or fewer?', moves: 'Moves', win: 'Exactly 10! You already think like a computer.', late: '10 cookies, but in more than 5 moves. Is there a shorter way?', over: 'That was 5 moves. Start again and think about doubling!', reset: 'Empty the jar', jar: (n: number) => `There are ${n} cookies in the jar` },
}[props.lang]

const LINES = [
  { id: 'add', op: '+ 1', run: (n: number) => n + 1 },
  { id: 'double', op: '* 2', run: (n: number) => Math.min(n * 2, 999) },
  { id: 'eat', op: '- 1', run: (n: number) => Math.max(n - 1, 0) },
]
const amount = ref(0)
const history = ref<{ id: number; text: string }[]>([])
const moves = computed(() => history.value.length)
const won = computed(() => amount.value === 10 && moves.value <= 5)
const message = computed(() => (won.value ? t.win : amount.value === 10 ? t.late : moves.value >= 5 ? t.over : `${t.moves}: ${moves.value}`))
const cookies = computed(() => Array.from({ length: Math.min(amount.value, 24) }, (_, i) => ({ id: i, x: 26 + (i % 6) * 26 + ((i * 7) % 9), y: 196 - Math.floor(i / 6) * 24 - ((i * 5) % 7), turn: (i * 47) % 360 })))

function run(line: (typeof LINES)[number]) {
  const before = amount.value
  amount.value = line.run(before)
  history.value.push({ id: moves.value, text: `${before} ${line.op} = ${amount.value}` })
  won.value ? complete() : sound.tap()
}
function reset() {
  amount.value = 0
  history.value = []
}
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="grid gap-6 md:grid-cols-2">
      <div class="flex items-end justify-center gap-4 rounded-3xl bg-white p-4">
        <svg viewBox="0 0 200 230" class="w-48" role="img" :aria-label="t.jar(amount)">
          <path d="M30 40H170Q188 52 188 74V200Q188 220 168 220H32Q12 220 12 200V74Q12 52 30 40Z" fill="#dff1fb" />
          <g v-for="c in cookies" :key="c.id" :transform="`translate(${c.x} ${c.y})`"><g class="animate-pop [transform-box:fill-box] origin-center"><g :transform="`rotate(${c.turn})`"><circle r="15" fill="#d9954e" /><path d="M-15 0a15 15 0 0 0 30 0 17 12 0 0 1-30 0z" fill="#a9652b" opacity=".45" /><circle cx="-5" cy="-4" r="2.800" fill="#5b2f1a" /><circle cx="5" cy="-1" r="2.800" fill="#5b2f1a" /><circle cx="-1" cy="6" r="2.800" fill="#5b2f1a" /></g></g></g>
          <path d="M28 72Q26 60 38 54" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" /><path d="M26 90V170" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8" />
          <rect x="22" y="18" width="156" height="26" rx="10" fill="#8b6fd1" /><rect x="22" y="33" width="156" height="11" rx="5" fill="#2a1b3d" opacity=".2" />
          <rect x="44" y="104" width="112" height="46" rx="8" fill="#fff" /><text x="100" y="123" text-anchor="middle" font-size="15" class="fill-ink-soft font-mono">{{ t.name }}</text><text x="100" y="144" text-anchor="middle" font-size="21" font-weight="800" class="fill-ink font-mono">{{ amount }}</text>
        </svg>
      </div>
      <div>
        <div class="rounded-3xl bg-night p-4 font-mono text-white">
          <p class="px-3 pb-2 text-white/80"><span class="text-[#ff9ecb]">let</span> {{ t.name }} = 0</p>
          <button v-for="line in LINES" :key="line.id" type="button" class="mb-2 block min-h-11 w-full rounded-xl bg-white/10 px-3 text-left transition-transform hover:bg-white/20 active:scale-98" @click="run(line)">{{ t.name }} = {{ t.name }} <span class="text-tone">{{ line.op }}</span></button>
        </div>
        <p class="mt-3 font-semibold" role="status">{{ message }}</p>
        <p class="mt-1 min-h-6 font-mono text-sm text-ink-soft">{{ history.slice(-3).map((h) => h.text).join(', ') }}</p>
        <BaseButton class="mt-2" size="sm" variant="quiet" @click="reset">{{ t.reset }}</BaseButton>
      </div>
    </div>
  </WidgetFrame>
</template>
