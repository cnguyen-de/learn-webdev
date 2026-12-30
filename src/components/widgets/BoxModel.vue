<script setup lang="ts">
import { computed, reactive, watch } from 'vue'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('css', 'box')
const t = {
  de: { title: 'Das Box-Modell', task: 'So zeigen auch die Entwicklertools im Browser ein Element an. Stell die Abstände und den Rand des Buttons so ein, dass alle Vorgaben erfüllt sind.', padding: 'Abstand zwischen Text und Rand', border: 'Dicke des Rands', margin: 'Abstand zu anderen Elementen', goals: ['Der Text hat auf jeder Seite mindestens 20px Abstand zum Rand', 'Der Rand ist genau 4px dick', 'Der Button ist von Rand zu Rand genau 168px breit'], text: 'Anmelden', width: 'Breite', other: 'Nachbar' },
  en: { title: 'The box model', task: "Your browser’s developer tools show the box model like this too. Adjust the button to match the measurements below.", padding: 'space between text and border', border: 'the border itself', margin: 'space outside the border', goals: ['The text has at least 20px of space on every side', 'The border is exactly 4px thick', 'The button is exactly 168px wide from edge to edge'], text: 'Sign up', width: 'Width', other: 'Next item' },
}[props.lang]
const CONTENT = 100
const box = reactive({ padding: 8, border: 1, margin: 8 })
const SLIDERS = [{ key: 'padding' as const, max: 50, color: '#a7dcb0' }, { key: 'border' as const, max: 12, color: '#1b1722' }, { key: 'margin' as const, max: 50, color: '#f7c08a' }]
const width = computed(() => CONTENT + 2 * (box.padding + box.border))
const goals = computed(() => [box.padding >= 20, box.border === 4, width.value === 168].map((ok, i) => ({ ok, text: t.goals[i] })))
watch(() => goals.value.every((g) => g.ok), (ok) => ok && complete())
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="grid gap-6 md:grid-cols-[1.25fr_1fr]">
      <div class="flex min-h-80 flex-col items-center justify-center overflow-hidden rounded-2xl bg-white p-3">
        <div class="flex items-center">
          <div class="bg-[#f7c08a]" :style="{ padding: `${box.margin}px` }"><div class="border-solid border-ink bg-[#a7dcb0]" :style="{ padding: `${box.padding}px`, borderWidth: `${box.border}px` }"><div class="grid h-10 place-items-center bg-[#9cc4ee] font-bold" :style="{ width: `${CONTENT}px` }">{{ t.text }}</div></div></div>
          <div class="grid h-16 w-20 shrink-0 place-items-center rounded-lg bg-panel text-sm">{{ t.other }}</div>
        </div>
        <p class="mt-5 text-center font-mono text-sm">{{ CONTENT }} + 2 × {{ box.padding }} + 2 × {{ box.border }} = <strong>{{ width }}px</strong></p>
      </div>
      <div>
        <label v-for="s in SLIDERS" :key="s.key" class="mb-3 block"><span class="flex items-center gap-2"><i class="size-4 rounded" :style="{ background: s.color }" /><code class="font-mono font-bold">{{ s.key }}: {{ box[s.key] }}px</code></span><span class="text-[0.95rem] text-ink-soft">{{ t[s.key] }}</span><input v-model.number="box[s.key]" type="range" min="0" :max="s.max" /></label>
        <ul class="mt-3 grid gap-2"><li v-for="g in goals" :key="g.text" class="flex gap-3"><span class="grid size-6 shrink-0 place-items-center rounded-md text-sm font-bold" :class="g.ok ? 'bg-leaf text-white' : 'bg-white ring-1 ring-ink/20 ring-inset'">{{ g.ok ? '✓' : '' }}</span>{{ g.text }}</li></ul>
      </div>
    </div>
  </WidgetFrame>
</template>
