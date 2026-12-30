<script setup lang="ts">
import { computed, reactive, watchEffect } from 'vue'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'

/** Three values of one CSS animation. The arrow and the code follow the sliders. */
const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('box', 'animate')
const t = {
  de: { title: 'Den Pfeil bewegen', task: 'Verändere die Animation mit den Reglern, bis alle drei Punkte erfüllt sind.', place: 'Treffpunkt: Haupteingang', name: 'huepfen', cls: 'pfeil', y: 'So weit bewegt sich der Pfeil. Bei Minus geht es nach oben.', r: 'So weit dreht sich der Pfeil.', s: 'So lange dauert ein Durchlauf.', goals: ['Der Pfeil hüpft mindestens 20px nach oben.', 'Ein Durchlauf dauert höchstens 1 Sekunde.', 'Der Pfeil dreht sich dabei um mindestens 10 Grad.'] },
  en: { title: 'Move the arrow', task: 'Change the animation with the sliders until all three points are ticked.', place: 'Meeting point: main entrance', name: 'hop', cls: 'arrow', y: 'How far the arrow moves. A minus sign means up.', r: 'How far the arrow turns.', s: 'How long one round takes.', goals: ['The arrow hops up by at least 20px.', 'One round takes 1 second at most.', 'The arrow turns by at least 10 degrees.'] },
}[props.lang]

const move = reactive({ y: 0, r: 0, s: 2 })
const SLIDERS = [
  { key: 'y', name: 'translateY', unit: 'px', min: -40, max: 40, step: 1 },
  { key: 'r', name: 'rotate', unit: 'deg', min: 0, max: 45, step: 1 },
  { key: 's', name: 'animation', unit: 's', min: 0.2, max: 3, step: 0.1 },
] as const
const goals = computed(() => [move.y <= -20, move.s <= 1, move.r >= 10].map((ok, i) => ({ ok, text: t.goals[i]! })))
watchEffect(() => goals.value.every((g) => g.ok) && complete())
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="grid gap-5 md:grid-cols-2">
      <div class="grid min-w-0 content-start gap-4">
        <div class="grid h-52 place-content-center justify-items-center gap-3 rounded-2xl bg-white">
          <svg viewBox="0 0 40 48" class="h-16 animate-[arrow_var(--s)_infinite]" :style="{ '--y': `${move.y}px`, '--r': `${move.r}deg`, '--s': `${move.s}s` }" aria-hidden="true"><path d="M14 2h12v22h12L20 46 2 24h12z" class="fill-tone stroke-ink" stroke-width="2.5" stroke-linejoin="round" /></svg>
          <strong class="rounded-lg bg-panel px-3 py-1.5">{{ t.place }}</strong>
        </div>
        <pre class="overflow-x-auto rounded-2xl bg-night p-4 font-mono text-sm leading-relaxed text-white">@keyframes {{ t.name }} {
  50% {
    transform: translateY(<b class="text-tone">{{ move.y }}px</b>)
               rotate(<b class="text-tone">{{ move.r }}deg</b>);
  }
}

.{{ t.cls }} {
  animation: {{ t.name }} <b class="text-tone">{{ move.s }}s</b> infinite;
}</pre>
      </div>
      <div>
        <label v-for="s in SLIDERS" :key="s.key" class="mb-3 block"><code class="font-mono font-bold">{{ s.name }}: {{ move[s.key] }}{{ s.unit }}</code><span class="block text-[0.95rem] text-ink-soft">{{ t[s.key] }}</span><input v-model.number="move[s.key]" type="range" :min="s.min" :max="s.max" :step="s.step" /></label>
        <ul class="mt-3 grid gap-2"><li v-for="g in goals" :key="g.text" class="flex gap-3"><span class="grid size-6 shrink-0 place-items-center rounded-md text-sm font-bold" :class="g.ok ? 'bg-leaf text-white' : 'bg-white ring-1 ring-ink/20 ring-inset'">{{ g.ok ? '✓' : '' }}</span>{{ g.text }}</li></ul>
      </div>
    </div>
  </WidgetFrame>
</template>
