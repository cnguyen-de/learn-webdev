<script setup lang="ts">
import { computed, reactive, ref, useTemplateRef, watch } from 'vue'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import AnimalHead from '~/components/animals/AnimalHead.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('motion', 'hitbox')
const t = {
  de: { title: 'Berühren sie sich?', task: 'Zieh den Hasen zum Igel, mit dem Finger, der Maus oder den Pfeiltasten. Erst wenn alle vier Fragen „ja“ sagen, ist es ein Treffer.', q: ['Ist der Hase weit genug rechts?', 'Ist er weit genug links?', 'Ist er tief genug?', 'Ist er hoch genug?'], yes: 'ja', no: 'nein', hit: 'Autsch! Treffer!', miss: 'Kein Treffer.', drag: 'Hase, verschiebbar mit Pfeiltasten' },
  en: { title: 'Are they touching?', task: 'Drag the rabbit to the hedgehog with your finger, the mouse or the arrow keys. Only when all four questions say “yes” is it a hit.', q: ['Is the rabbit far enough right?', 'Is it far enough left?', 'Is it low enough?', 'Is it high enough?'], yes: 'yes', no: 'no', hit: 'Ouch! A hit!', miss: 'No hit.', drag: 'Rabbit, move it with the arrow keys' },
}[props.lang]

const W = 100 // hero box, px
const HERO_H = 116
const HOG = { w: 104, h: 80 }
const stage = useTemplateRef<HTMLElement>('stage')
const hero = reactive({ x: 14, y: 14 })
const size = reactive({ w: 600, h: 300 })
const hog = computed(() => ({ x: size.w * 0.62, y: size.h - HOG.h - 26 }))
const checks = computed(() => [hero.x + W > hog.value.x, hero.x < hog.value.x + HOG.w, hero.y + HERO_H > hog.value.y, hero.y < hog.value.y + HOG.h].map((ok, i) => ({ ok, text: t.q[i] })))
const hit = computed(() => checks.value.every((c) => c.ok))
watch(hit, (h) => h && complete())

const grab = ref<{ dx: number; dy: number }>()
function move(x: number, y: number) {
  const box = stage.value!.getBoundingClientRect()
  Object.assign(size, { w: box.width, h: box.height })
  hero.x = Math.max(0, Math.min(box.width - W, x))
  hero.y = Math.max(0, Math.min(box.height - HERO_H, y))
}
function down(e: PointerEvent) {
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  grab.value = { dx: e.clientX - hero.x, dy: e.clientY - hero.y }
}
const drag = (e: PointerEvent) => grab.value && move(e.clientX - grab.value.dx, e.clientY - grab.value.dy)
const STEPS: Record<string, [number, number]> = { ArrowLeft: [-14, 0], ArrowRight: [14, 0], ArrowUp: [0, -14], ArrowDown: [0, 14] }
function key(e: KeyboardEvent) {
  const s = STEPS[e.key]
  if (!s) return
  e.preventDefault()
  move(hero.x + s[0], hero.y + s[1])
}
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="grid gap-5 md:grid-cols-[1.5fr_1fr]">
      <div ref="stage" class="relative h-80 overflow-hidden rounded-3xl bg-[#d9f0c0]">
        <span class="absolute inset-x-0 bottom-0 h-7 bg-[#7fbf5a]" />
        <div class="absolute left-[62%] bottom-[26px] rounded-lg outline-3 outline-dashed" :class="hit ? 'bg-coral/40 outline-coral' : 'outline-ink/50'" :style="{ width: `${HOG.w}px`, height: `${HOG.h}px` }">
          <svg viewBox="0 0 104 80" aria-hidden="true"><path d="M8 78L2 62L12 58L6 42L20 42L20 26L34 30L40 14L52 24L64 10L70 26L84 24L82 38C96 44 102 58 100 68L88 78Z" fill="#6d4a35" /><path d="M66 40C86 38 100 54 102 66C102 72 96 78 88 78H60C52 66 54 46 66 40Z" fill="#f0d0a5" /><circle cx="80" cy="56" r="4.500" fill="#231532" /><circle cx="78.500" cy="54.500" r="1.600" fill="#fff" /><circle cx="101" cy="66" r="4.500" fill="#33202c" /><path d="M84 69q5 4 9 0" fill="none" stroke="#33202c" stroke-width="2.500" stroke-linecap="round" /></svg>
        </div>
        <button type="button" class="absolute top-0 left-0 cursor-grab touch-none rounded-lg outline-3 outline-dashed active:cursor-grabbing" :class="hit ? 'bg-coral/40 outline-coral' : 'outline-ink/50'" :style="{ width: `${W}px`, height: `${HERO_H}px`, transform: `translate(${hero.x}px, ${hero.y}px)` }" :aria-label="t.drag" @pointerdown="down" @pointermove="drag" @pointerup="grab = undefined" @pointercancel="grab = undefined" @keydown="key">
          <AnimalHead kind="rabbit" :mood="hit ? 'wow' : 'happy'" class="pointer-events-none mt-5 w-full" />
        </button>
      </div>
      <div>
        <ul class="grid gap-2">
          <li v-for="c in checks" :key="c.text" class="flex items-center justify-between gap-3 rounded-2xl px-4 py-2.5 transition-colors" :class="c.ok ? 'bg-leaf text-white' : 'bg-white'"><span>{{ c.text }}</span><strong>{{ c.ok ? t.yes : t.no }}</strong></li>
        </ul>
        <p class="mt-4 font-display text-2xl font-extrabold" role="status">{{ hit ? t.hit : t.miss }}</p>
      </div>
    </div>
  </WidgetFrame>
</template>
