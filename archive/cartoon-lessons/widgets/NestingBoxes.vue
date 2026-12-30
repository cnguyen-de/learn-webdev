<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import BaseButton from '~/components/ui/BaseButton.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('html', 'nesting')
const t = {
  de: { title: 'Kisten in Kisten', task: 'Jede Zeile Code gehört zu einer Kiste. Fahr über eine Zeile oder tippe sie an, dann leuchtet ihre Kiste. Danach: Finde den Knochen!', find: 'Tippe im Code auf das Tag, in dem der Knochen direkt drin liegt.', yes: 'Gefunden! Der Knochen liegt im section, und das section liegt im main.', no: 'Nicht ganz. Welche Kiste ist direkt um den Knochen herum?', h1: 'Bellos Haus', p: 'Willkommen!', button: 'Klingeln', bone: 'Knochen', start: 'Knochen verstecken' },
  en: { title: 'Boxes inside boxes', task: 'Every line of code belongs to a box. Hover over a line or tap it and its box lights up. After that: find the bone!', find: 'In the code, tap the tag that directly holds the bone.', yes: 'Found it! The bone is in the section, and the section is in the main.', no: 'Not quite. Which box is directly around the bone?', h1: "Rex's house", p: 'Welcome!', button: 'Ring the bell', bone: 'Bone', start: 'Hide the bone' },
}[props.lang]

interface Line { id: string; box: string; indent: number; code: string; text?: string; end?: string }
const LINES: Line[] = [
  { id: 'a', box: 'main', indent: 0, code: '<main>' },
  { id: 'b', box: 'h1', indent: 1, code: '<h1>', text: t.h1, end: '</h1>' },
  { id: 'c', box: 'section', indent: 1, code: '<section>' },
  { id: 'd', box: 'p', indent: 2, code: '<p>', text: t.p, end: '</p>' },
  { id: 'e', box: 'button', indent: 2, code: '<button>', text: t.button, end: '</button>' },
  { id: 'f', box: 'section', indent: 1, code: '</section>' },
  { id: 'g', box: 'main', indent: 0, code: '</main>' },
]
const active = ref('')
const state = ref<'look' | 'hunt' | 'found' | 'missed'>('look')
const message = computed(() => ({ look: '', hunt: t.find, found: t.yes, missed: t.no })[state.value])
const hidden = computed(() => state.value !== 'look')

function tap(box: string) {
  active.value = box
  if (state.value !== 'hunt' && state.value !== 'missed') return
  if (box === 'section') {
    state.value = 'found'
    complete()
  } else {
    state.value = 'missed'
    sound.bad()
  }
}
const lit = (box: string) => (active.value === box ? 'bg-sun outline-ink -translate-y-0.5' : 'outline-ink/25')
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="grid gap-5 md:grid-cols-2">
      <div class="rounded-3xl bg-night p-4 font-mono text-white">
        <button v-for="l in LINES" :key="l.id" type="button" class="block min-h-9 w-full rounded-lg pr-2 text-left transition-colors" :class="active === l.box && 'bg-white/20'" :style="{ paddingLeft: `${0.5 + l.indent * 1.5}rem` }" @mouseenter="active = l.box" @focus="active = l.box" @click="tap(l.box)">
          <span class="text-[#ff9ecb]">{{ l.code }}</span>{{ l.text }}<span class="text-[#ff9ecb]">{{ l.end }}</span>
        </button>
      </div>
      <div class="rounded-3xl bg-white p-4 outline-3 -outline-offset-3 transition-[background-color,translate] duration-200" :class="lit('main')">
        <span class="font-mono text-sm">main</span>
        <div class="mt-1 rounded-2xl bg-white px-3 py-2 outline-3 -outline-offset-3 transition-[background-color,translate] duration-200" :class="lit('h1')"><span class="font-mono text-sm">h1</span><p class="text-xl font-bold">{{ t.h1 }}</p></div>
        <div class="mt-3 rounded-2xl bg-white p-3 outline-3 -outline-offset-3 transition-[background-color,translate] duration-200" :class="lit('section')">
          <div class="flex items-center justify-between"><span class="font-mono text-sm">section</span>
            <svg v-if="hidden" viewBox="0 0 80 40" class="w-16 animate-pop" role="img" :aria-label="t.bone"><path d="M16 14a9 9 0 1 0-8 10 9 9 0 1 0 10 8h44a9 9 0 1 0 10-8 9 9 0 1 0-8-10z" transform="translate(2 -3)" fill="#fff6e6" stroke="#b99a75" stroke-width="3" /></svg>
          </div>
          <div class="mt-2 grid grid-cols-2 gap-3">
            <div class="rounded-xl bg-white px-3 py-2 outline-3 -outline-offset-3 transition-[background-color,translate] duration-200" :class="lit('p')"><span class="font-mono text-sm">p</span><p>{{ t.p }}</p></div>
            <div class="rounded-xl bg-white px-3 py-2 outline-3 -outline-offset-3 transition-[background-color,translate] duration-200" :class="lit('button')"><span class="font-mono text-sm">button</span><p>{{ t.button }}</p></div>
          </div>
        </div>
      </div>
    </div>
    <div class="mt-4 flex min-h-14 items-center">
      <BaseButton v-if="state === 'look'" size="sm" @click="state = 'hunt'">{{ t.start }}</BaseButton>
      <p v-else class="text-lg font-semibold" role="status">{{ message }}</p>
    </div>
  </WidgetFrame>
</template>
