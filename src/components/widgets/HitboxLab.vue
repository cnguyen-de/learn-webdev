<script setup lang="ts">
import { computed, reactive, ref, useTemplateRef, watch } from 'vue'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('motion', 'hitbox')
const t = {
  de: { title: 'Kollision prüfen', task: 'Beweg die Figur mit dem Finger, der Maus oder den Pfeiltasten zur Kiste. Beobachte die vier Vergleiche, mit denen auch viele 2D-Spiele Treffer erkennen.', yes: 'true', no: 'false', hit: 'Kollision', miss: 'Keine Kollision', drag: 'Spielfigur, mit Pfeiltasten verschiebbar', names: ['spieler', 'kiste', 'links', 'rechts', 'oben', 'unten'] },
  en: { title: 'Checking for collisions', task: 'Move the player to the crate with your finger, mouse or arrow keys. Watch the four comparisons change as you move. Many 2D games check for collisions this way.', yes: 'true', no: 'false', hit: 'Collision', miss: 'No collision', drag: 'Move the player with the arrow keys', names: ['player', 'crate', 'left', 'right', 'top', 'bottom'] },
}[props.lang]

const W = 72 // player box, px
const HERO_H = 72
const CRATE = { w: 104, h: 88 }
const [P, C, L, R, T, B] = t.names
const TESTS = [`${P}.${R} > ${C}.${L}`, `${P}.${L} < ${C}.${R}`, `${P}.${B} > ${C}.${T}`, `${P}.${T} < ${C}.${B}`]
const stage = useTemplateRef<HTMLElement>('stage')
const hero = reactive({ x: 14, y: 14 })
const size = reactive({ w: 600, h: 300 })
const crate = computed(() => ({ x: size.w * 0.62, y: size.h - CRATE.h - 24 }))
const checks = computed(() => [hero.x + W > crate.value.x, hero.x < crate.value.x + CRATE.w, hero.y + HERO_H > crate.value.y, hero.y < crate.value.y + CRATE.h].map((ok, i) => ({ ok, text: TESTS[i] })))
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
      <div ref="stage" class="relative h-80 overflow-hidden rounded-2xl bg-night">
        <span class="absolute inset-x-0 bottom-0 h-6 bg-[#332d40]" />
        <span class="absolute bottom-6 left-[62%] outline-2 outline-dashed" :class="hit ? 'outline-coral' : 'outline-white/60'" :style="{ width: `${CRATE.w}px`, height: `${CRATE.h}px` }"><svg viewBox="0 0 104 88" preserveAspectRatio="none" class="size-full" aria-hidden="true"><rect width="104" height="88" fill="#b9793f" /><path d="M0 0H104V12H0ZM0 76H104V88H0ZM0 0H12V88H0ZM92 0H104V88H92Z" fill="#8a5527" /><path d="M14 74L88 12L92 17L18 78Z" fill="#8a5527" /></svg></span>
        <button type="button" class="absolute top-0 left-0 grid cursor-grab touch-none place-items-center outline-2 outline-dashed active:cursor-grabbing" :class="hit ? 'outline-coral' : 'outline-white/60'" :style="{ width: `${W}px`, height: `${HERO_H}px`, transform: `translate(${hero.x}px, ${hero.y}px)` }" :aria-label="t.drag" @pointerdown="down" @pointermove="drag" @pointerup="grab = undefined" @pointercancel="grab = undefined" @keydown="key"><span class="grid size-full place-items-center rounded-2xl bg-tone"><span class="flex gap-3"><i class="h-5 w-2.5 rounded-full bg-ink" /><i class="h-5 w-2.5 rounded-full bg-ink" /></span></span></button>
      </div>
      <div>
        <ul class="grid gap-2">
          <li v-for="c in checks" :key="c.text" class="flex items-center justify-between gap-3 rounded-lg px-4 py-2.5 font-mono text-[0.95rem] transition-colors" :class="c.ok ? 'bg-leaf text-white' : 'bg-white'"><span>{{ c.text }}</span><strong>{{ c.ok ? t.yes : t.no }}</strong></li>
        </ul>
        <p class="mt-4 font-display text-2xl font-bold" role="status">{{ hit ? t.hit : t.miss }}</p>
      </div>
    </div>
  </WidgetFrame>
</template>
