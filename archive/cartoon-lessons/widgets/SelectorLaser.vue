<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import RichText from '~/components/ui/RichText.vue'
import AnimalHead, { type AnimalKind } from '~/components/animals/AnimalHead.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('css', 'laser')
const de = props.lang === 'de'
const N = de ? { cat: 'katze', dog: 'hund', bear: 'baer', tired: 'muede', boss: 'chef' } : { cat: 'cat', dog: 'dog', bear: 'bear', tired: 'sleepy', boss: 'boss' }
const t = de
  ? {
      title: 'Das Scheinwerfer-Spiel', task: 'Tippe einen Selektor ein und leuchte genau die richtigen Tiere an.', label: 'Dein Selektor', next: 'Nächste Runde', end: 'Alle Runden geschafft! Du kannst jetzt jedes Element auf einer Seite treffen.', bad: 'Das versteht der Browser nicht. Prüf die Zeichen.', again: 'Nochmal',
      rounds: [
        { goal: 'Leuchte alle Hunde an.', hint: 'Der Name vom Tag allein reicht: `hund`', want: N.dog },
        { goal: 'Leuchte alle müden Tiere an.', hint: 'Eine Klasse beginnt mit einem Punkt: `.muede`', want: `.${N.tired}` },
        { goal: 'Leuchte nur den Chef an.', hint: 'Eine ID beginnt mit einer Raute: `#chef`', want: `#${N.boss}` },
        { goal: 'Leuchte nur die müden Katzen an.', hint: 'Schreib beides direkt aneinander: `katze.muede`', want: `${N.cat}.${N.tired}` },
      ],
    }
  : {
      title: 'The spotlight game', task: 'Type a selector and light up exactly the right animals.', label: 'Your selector', next: 'Next round', end: 'All rounds done! You can now hit any element on a page.', bad: 'The browser does not understand that. Check the characters.', again: 'Again',
      rounds: [
        { goal: 'Light up all the dogs.', hint: 'The tag name alone is enough: `dog`', want: N.dog },
        { goal: 'Light up all sleepy animals.', hint: 'A class starts with a dot: `.sleepy`', want: `.${N.tired}` },
        { goal: 'Light up only the boss.', hint: 'An ID starts with a hash: `#boss`', want: `#${N.boss}` },
        { goal: 'Light up only the sleepy cats.', hint: 'Write both right next to each other: `cat.sleepy`', want: `${N.cat}.${N.tired}` },
      ],
    }

const ANIMALS: { id: number; kind: AnimalKind; tag: string; tired?: boolean; boss?: boolean }[] = [
  { id: 0, kind: 'cat', tag: N.cat }, { id: 1, kind: 'dog', tag: N.dog, tired: true }, { id: 2, kind: 'bear', tag: N.bear, boss: true },
  { id: 3, kind: 'cat', tag: N.cat, tired: true }, { id: 4, kind: 'dog', tag: N.dog }, { id: 5, kind: 'bear', tag: N.bear, tired: true },
]
const markup = (a: (typeof ANIMALS)[number]) => `<${a.tag}${a.tired ? ` class="${N.tired}"` : ''}${a.boss ? ` id="${N.boss}"` : ''}>`

const typed = ref('')
const round = ref(0)
const finished = computed(() => round.value >= t.rounds.length)
const goal = computed(() => t.rounds[Math.min(round.value, t.rounds.length - 1)])

/** Asks the real browser engine, so any valid selector works. null = not valid CSS. */
function hits(selector: string): number[] | null {
  if (!selector.trim() || typeof document === 'undefined') return []
  const zoo = document.createElement('div')
  zoo.innerHTML = ANIMALS.map((a) => `${markup(a)}</${a.tag}>`).join('')
  try {
    const found = new Set(zoo.querySelectorAll(selector))
    return ANIMALS.filter((_, i) => found.has(zoo.children[i])).map((a) => a.id)
  } catch {
    return null
  }
}
const lit = computed(() => hits(typed.value.toLowerCase().trim()))
const solved = computed(() => !finished.value && !!lit.value?.length && String(lit.value) === String(hits(goal.value.want)))

function next() {
  round.value++
  typed.value = ''
  finished.value ? complete() : sound.good()
}
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <p class="font-display text-xl font-bold" role="status">{{ finished ? t.end : `${round + 1}. ${goal.goal}` }}</p>
    <p v-if="!finished" class="mt-1"><RichText :text="goal.hint" /></p>
    <form class="mt-3 flex flex-wrap items-end gap-3" @submit.prevent="solved && next()">
      <label class="flex-[1_1_14rem] font-semibold">{{ t.label }}
        <input v-model="typed" autocapitalize="none" autocomplete="off" spellcheck="false" :disabled="finished" class="mt-1 block min-h-12 w-full rounded-2xl bg-night px-4 font-mono text-lg text-[#8fdcff]" />
      </label>
      <BaseButton v-if="!finished" :disabled="!solved" @click="next">{{ t.next }}</BaseButton>
      <BaseButton v-else variant="quiet" @click="round = 0">{{ t.again }}</BaseButton>
    </form>
    <p class="mt-2 min-h-7">{{ lit === null ? t.bad : '' }}</p>
    <ul class="mt-1 grid grid-cols-2 gap-3 rounded-3xl bg-[#3a2440] p-4 text-white sm:grid-cols-3">
      <li v-for="a in ANIMALS" :key="a.id" class="flex flex-col items-center">
        <span class="relative grid aspect-square w-full max-w-36 place-items-end justify-center overflow-hidden rounded-full transition-colors duration-300" :class="lit?.includes(a.id) ? 'bg-[#ffe58a]' : 'bg-[#553559]'">
          <AnimalHead :kind="a.kind" :mood="lit?.includes(a.id) && !a.tired ? 'wow' : a.tired ? 'sleep' : 'happy'" class="w-[78%] transition-[filter] duration-300" :class="!lit?.includes(a.id) && 'brightness-60'">
            <path v-if="a.boss" d="M42 20L38 2L50 11L60 -2L70 11L82 2L78 20Z" fill="#ffcb3d" />
          </AnimalHead>
        </span>
        <code class="mt-1.5 text-center font-mono text-[0.82rem] wrap-anywhere sm:text-sm">{{ markup(a) }}</code>
      </li>
    </ul>
  </WidgetFrame>
</template>
