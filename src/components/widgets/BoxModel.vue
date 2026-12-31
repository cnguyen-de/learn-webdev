<script setup lang="ts">
import { computed, reactive, ref, useTemplateRef, watch } from 'vue'
import { useElementSize } from '@vueuse/core'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import RichText from '~/components/ui/RichText.vue'

/** Hover or tap any part, in the drawing, the sum or the sliders, to see where it is and how big it is. */
const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('box', 'box')
type Layer = 'content' | 'padding' | 'border' | 'margin'
const t = {
  de: {
    title: 'Wie breit ist der Button?', task: 'Fahr mit der Maus über die Farben oder tipp sie an. Dann siehst du, wie groß jeder Teil ist. Stell danach die Regler so ein, dass alle Vorgaben erfüllt sind.', text: 'Anmelden', other: 'Nachbar',
    names: { content: 'Inhalt', padding: 'padding', border: 'border', margin: 'margin', width: 'Breite' },
    sliders: { padding: 'Abstand zwischen Text und Rand', border: 'Dicke des Rands', margin: 'Abstand zu anderen Elementen' },
    idle: 'Wähle einen Teil aus. So setzt sich die Breite des Buttons zusammen:',
    info: {
      content: () => 'Der Inhalt, also der Platz für den Text, ist hier `100px` breit.',
      padding: (n: number) => `Auf jeder Seite liegen \`${n}px\` zwischen Inhalt und Rand. Links und rechts sind das zusammen \`${2 * n}px\`.`,
      border: (n: number) => `Der Rand ist auf jeder Seite \`${n}px\` dick. Links und rechts sind das zusammen \`${2 * n}px\`.`,
      margin: (n: number) => `Außen bleiben auf jeder Seite \`${n}px\` frei. Dieser Abstand zählt nicht zur Breite des Buttons.`,
      width: (n: number) => `Von Rand zu Rand ist der Button \`${n}px\` breit. Der \`margin\` zählt dabei nicht mit.`,
    },
    goals: ['Der Text hat auf jeder Seite mindestens 20px Abstand zum Rand.', 'Der Rand ist genau 4px dick.', 'Der Button ist von Rand zu Rand genau 168px breit.'],
  },
  en: {
    title: 'How wide is the button?', task: 'Hover over the colours or tap them to see how big each part is. Then move the sliders to match the measurements below.', text: 'Sign up', other: 'Next item',
    names: { content: 'Content', padding: 'padding', border: 'border', margin: 'margin', width: 'Width' },
    sliders: { padding: 'Space between text and border', border: 'Thickness of the border', margin: 'Space to other elements' },
    idle: 'Pick a part. This is what makes up the width of the button:',
    info: {
      content: () => 'The content is the space for the text. Here, it’s `100px` wide.',
      padding: (n: number) => `There’s \`${n}px\` between the content and the border on every side. Left and right add up to \`${2 * n}px\`.`,
      border: (n: number) => `The border is \`${n}px\` thick on every side. Left and right add up to \`${2 * n}px\`.`,
      margin: (n: number) => `There’s \`${n}px\` of empty space outside the button on every side. It doesn’t count towards the button’s width.`,
      width: (n: number) => `The button is \`${n}px\` wide from edge to edge. The \`margin\` isn’t included.`,
    },
    goals: ['The text has at least 20px of space on every side.', 'The border is exactly 4px thick.', 'The button is exactly 168px wide from edge to edge.'],
  },
}[props.lang]

const CONTENT = 100
const COLORS: Record<Layer, string> = { content: '#9cc4ee', padding: '#a7dcb0', border: '#1b1722', margin: '#f7c08a' }
const SLIDERS = [{ key: 'padding' as const, max: 50 }, { key: 'border' as const, max: 12 }, { key: 'margin' as const, max: 50 }]
const SIDES = ['left', 'right', 'top', 'bottom'] as const
const box = reactive({ padding: 8, border: 1, margin: 8 })
const width = computed(() => CONTENT + 2 * (box.padding + box.border))
const goals = computed(() => [box.padding >= 20, box.border === 4, width.value === 168].map((ok, i) => ({ ok, text: t.goals[i] })))
watch(() => goals.value.every((g) => g.ok), (ok) => ok && complete())

const active = ref<Layer | 'width'>()
/** A finger leaves the screen after every tap; only a mouse really moves away. */
const leave = (e: PointerEvent) => e.pointerType === 'mouse' && (active.value = undefined)
const info = computed(() => {
  const part = active.value
  return part ? t.info[part](part === 'width' ? width.value : part === 'content' ? CONTENT : box[part]) : t.idle
})
const sum = computed(() => [
  { part: 'content' as const, value: String(CONTENT), before: '' },
  { part: 'padding' as const, value: `${box.padding} + ${box.padding}`, before: '+' },
  { part: 'border' as const, value: `${box.border} + ${box.border}`, before: '+' },
  { part: 'width' as const, value: `${width.value}px`, before: '=' },
])

/** Drawn a bit larger where there is room, so that thin parts are easier to hit. */
const { width: stage } = useElementSize(useTemplateRef('stage'))
const scale = computed(() => (stage.value > 480 ? 1.3 : 1))
const lit = (part: Layer) => !active.value || active.value === part || (active.value === 'width' && part !== 'margin')
const paint = (part: Layer) => ({ background: lit(part) ? COLORS[part] : `color-mix(in srgb, ${COLORS[part]} 22%, white)` })
const layer = (part: Exclude<Layer, 'content'>) => ({ ...paint(part), padding: `${box[part] * scale.value}px` })
/** Puts the number in the middle of the strip on one side. */
const badge = (part: Exclude<Layer, 'content'>, side: (typeof SIDES)[number]) => {
  const middle = `${(box[part] * scale.value) / 2}px`
  const across = side === 'left' || side === 'right'
  return { [side]: middle, [across ? 'top' : 'left']: '50%', translate: `${side === 'right' ? '50%' : '-50%'} ${side === 'bottom' ? '50%' : '-50%'}` }
}
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="grid gap-6 md:grid-cols-[1.25fr_1fr]">
      <div class="flex flex-col overflow-hidden rounded-2xl bg-white p-3 sm:p-4">
        <div ref="stage" class="flex min-h-64 flex-1 items-center justify-center overflow-hidden">
          <div class="relative cursor-pointer" :style="layer('margin')" data-layer="margin" @pointerover.stop="active = 'margin'" @pointerleave="leave">
            <div class="relative" :class="active === 'width' && 'outline-3 outline-offset-2 outline-ink'" :style="layer('border')" data-layer="border" @pointerover.stop="active = 'border'">
              <div class="relative" :style="layer('padding')" data-layer="padding" @pointerover.stop="active = 'padding'">
                <div class="relative grid h-12 place-items-center font-bold" :style="{ ...paint('content'), width: `${CONTENT * scale}px` }" data-layer="content" @pointerover.stop="active = 'content'">{{ t.text }}<span v-if="active === 'content'" class="absolute -bottom-3 rounded bg-ink px-1.5 font-mono text-sm text-white">{{ CONTENT }}</span></div>
                <template v-if="active === 'padding'"><span v-for="s in SIDES" :key="s" class="pointer-events-none absolute z-10 rounded bg-ink px-1.5 font-mono text-sm text-white" :style="badge('padding', s)">{{ box.padding }}</span></template>
              </div>
              <template v-if="active === 'border'"><span v-for="s in SIDES" :key="s" class="pointer-events-none absolute z-10 rounded bg-ink px-1.5 font-mono text-sm text-white" :style="badge('border', s)">{{ box.border }}</span></template>
            </div>
            <template v-if="active === 'margin'"><span v-for="s in SIDES" :key="s" class="pointer-events-none absolute z-10 rounded bg-ink px-1.5 font-mono text-sm text-white" :style="badge('margin', s)">{{ box.margin }}</span></template>
          </div>
          <div class="grid h-16 w-20 shrink-0 place-items-center rounded-lg bg-panel text-sm">{{ t.other }}</div>
        </div>
        <p class="mt-3 min-h-21" aria-live="polite"><RichText :text="info" /></p>
        <div class="mt-2 flex flex-wrap items-center gap-1.5">
          <span v-for="s in sum" :key="s.part" class="flex items-center gap-1.5">
            <span v-if="s.before" class="font-mono font-bold">{{ s.before }}</span>
            <button type="button" class="rounded-lg px-2 py-1 text-left" :class="[active === s.part && 'ring-3 ring-ink ring-offset-2', s.part === 'border' && 'text-white', s.part === 'width' && 'bg-panel']" :style="s.part === 'width' ? undefined : { background: COLORS[s.part] }" :aria-pressed="active === s.part" @pointerenter="active = s.part" @pointerleave="leave" @focus="active = s.part" @click="active = s.part"><span class="block text-xs">{{ t.names[s.part] }}</span><span class="block font-mono font-bold whitespace-nowrap">{{ s.value }}</span></button>
          </span>
        </div>
      </div>
      <div>
        <label v-for="s in SLIDERS" :key="s.key" class="mb-3 block" @pointerenter="active = s.key" @pointerleave="leave"><span class="flex items-center gap-2"><i class="size-4 rounded" :style="{ background: COLORS[s.key] }" /><code class="font-mono font-bold">{{ s.key }}: {{ box[s.key] }}px</code></span><span class="text-[0.95rem] text-ink-soft">{{ t.sliders[s.key] }}</span><input v-model.number="box[s.key]" type="range" min="0" :max="s.max" @focus="active = s.key" @input="active = s.key" /></label>
        <ul class="mt-3 grid gap-2"><li v-for="g in goals" :key="g.text" class="flex gap-3"><span class="grid size-6 shrink-0 place-items-center rounded-md text-sm font-bold" :class="g.ok ? 'bg-leaf text-white' : 'bg-white ring-1 ring-ink/20 ring-inset'">{{ g.ok ? '✓' : '' }}</span>{{ g.text }}</li></ul>
      </div>
    </div>
  </WidgetFrame>
</template>
