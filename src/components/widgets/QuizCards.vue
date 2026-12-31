<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Lang } from '~/lib/i18n'
import { quizzes, shuffled } from '~/lib/quizzes'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import RichText from '~/components/ui/RichText.vue'

const props = defineProps<{ lang: Lang; lesson: string }>()
const questions = quizzes[props.lesson][props.lang]

const t = {
  de: { title: 'Teste dich', next: 'Nächste Frage', again: 'Noch mal von vorn', result: 'Ergebnis anzeigen', solved: 'gelöst', right: 'Richtig.', wrong: 'Das stimmt leider nicht. Probier eine andere Antwort.', score: (n: number, all: number) => (n === all ? `Alle ${all} beim ersten Versuch richtig.` : `${n} von ${all} beim ersten Versuch richtig.`), count: 'Frage' },
  en: { title: 'Test yourself', next: 'Next question', again: 'Start over', result: 'Show result', solved: 'solved', right: 'Correct.', wrong: 'That’s not right. Try another answer.', score: (n: number, all: number) => (n === all ? `All ${all} right on the first try.` : `${n} of ${all} right on the first try.`), count: 'Question' },
}[props.lang]

const { done, complete } = useCheckpoint(props.lesson, 'quiz')
const index = ref(0)
/** The options picked so far, per question, so nothing is lost when jumping between questions. */
const picks = ref<string[][]>(questions.map(() => []))
const isSolved = (i: number) => !!picks.value[i]?.includes(questions[i].options[0])
const allSolved = computed(() => questions.every((_, i) => isSolved(i)))
const firstTry = computed(() => questions.filter((q, i) => picks.value[i][0] === q.options[0]).length)
const tried = computed(() => picks.value[index.value] ?? [])
const question = computed(() => questions[index.value])
const answer = computed(() => question.value?.options[0])
const solved = computed(() => isSolved(index.value))
/** 1188 is the seed that spreads the right answers evenly over the four places. */
const options = computed(() => {
  return question.value ? shuffled(question.value.options, `1188${props.lesson}${index.value}`) : []
})

function choose(option: string) {
  if (solved.value || tried.value.includes(option)) return
  picks.value[index.value].push(option)
  option === answer.value ? sound.good() : sound.bad()
  if (allSolved.value) complete()
}
/** The next open question, going round to skipped ones; the result once there are none left. */
function next() {
  const order = questions.map((_, i) => (index.value + 1 + i) % questions.length)
  index.value = order.find((i) => !isSolved(i)) ?? questions.length
}
function restart() {
  index.value = 0
  picks.value = questions.map(() => [])
}
const look = (option: string) => {
  if (!tried.value.includes(option)) return 'bg-white ring-1 ring-inset ring-ink/10 hover:ring-2 hover:ring-ink'
  return option === answer.value ? 'bg-leaf text-white' : 'bg-white/50 text-ink-soft line-through'
}
</script>

<template>
  <WidgetFrame :title="t.title" :done="done">
    <div class="mb-4 flex flex-wrap gap-2">
      <button
        v-for="(q, i) in questions"
        :key="q.q"
        type="button"
        class="size-11 rounded-lg font-bold tabular-nums"
        :class="[isSolved(i) ? 'bg-leaf text-white' : 'bg-white ring-1 ring-ink/15 ring-inset', i === index ? 'outline-3 outline-offset-2 outline-ink' : 'hover:outline-2 hover:outline-ink']"
        :aria-label="`${t.count} ${i + 1}${isSolved(i) ? `, ${t.solved}` : ''}`"
        :aria-current="i === index ? 'step' : undefined"
        @click="index = i"
      >
        {{ i + 1 }}
      </button>
    </div>
    <div v-if="question">
      <p class="text-sm font-semibold text-tone-deep">{{ t.count }} {{ index + 1 }} / {{ questions.length }}</p>
      <p class="mt-1 text-xl font-semibold"><RichText :text="question.q" /></p>
      <pre v-if="question.code" class="mt-4 overflow-x-auto rounded-2xl bg-night p-4 font-mono text-[0.95rem] leading-relaxed text-white">{{ question.code }}</pre>
      <div class="mt-4 grid gap-3 md:grid-cols-2">
        <button
          v-for="o in options"
          :key="o"
          type="button"
          class="min-h-14 rounded-xl px-5 py-3 text-left transition-transform"
          :class="look(o)"
          @click="choose(o)"
        >
          <RichText :text="o" />
        </button>
      </div>
      <div class="mt-4 min-h-24" aria-live="polite">
        <p v-if="tried.length && !solved" class="font-semibold">{{ t.wrong }}</p>
        <template v-if="solved">
          <p><strong>{{ t.right }}</strong> <RichText :text="question.why" /></p>
          <BaseButton class="mt-3" size="sm" @click="next">{{ allSolved ? t.result : t.next }}</BaseButton>
        </template>
      </div>
    </div>
    <div v-else class="flex flex-wrap items-center gap-5">
      <p class="font-display text-xl font-bold">{{ t.score(firstTry, questions.length) }}</p>
      <BaseButton size="sm" variant="quiet" @click="restart">{{ t.again }}</BaseButton>
    </div>
  </WidgetFrame>
</template>
