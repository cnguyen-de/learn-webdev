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
  de: { title: 'Teste dich', next: 'Nächste Frage', again: 'Nochmal', right: 'Richtig.', wrong: 'Das stimmt leider nicht. Probier eine andere Antwort.', score: (n: number, all: number) => (n === all ? `Alle ${all} beim ersten Versuch richtig.` : `${n} von ${all} beim ersten Versuch richtig.`), count: 'Frage' },
  en: { title: 'Test yourself', next: 'Next question', again: 'Again', right: 'Correct.', wrong: 'That’s not right. Try another answer.', score: (n: number, all: number) => (n === all ? `All ${all} right on the first try.` : `${n} of ${all} right on the first try.`), count: 'Question' },
}[props.lang]

const { done, complete } = useCheckpoint(props.lesson, 'quiz')
const index = ref(0)
const tried = ref<string[]>([])
const firstTry = ref(0)
const question = computed(() => questions[index.value])
const answer = computed(() => question.value?.options[0])
const solved = computed(() => tried.value.includes(answer.value))
/** 283 is the seed that spreads the right answers evenly over the four places. */
const options = computed(() => {
  return question.value ? shuffled(question.value.options, `283${props.lesson}${index.value}`) : []
})

function choose(option: string) {
  if (solved.value || tried.value.includes(option)) return
  if (option === answer.value && !tried.value.length) firstTry.value++
  tried.value = [...tried.value, option]
  option === answer.value ? sound.good() : sound.bad()
}
function next() {
  index.value++
  tried.value = []
  if (index.value >= questions.length) complete()
}
function restart() {
  index.value = firstTry.value = 0
  tried.value = []
}
const look = (option: string) => {
  if (!tried.value.includes(option)) return 'bg-white ring-1 ring-inset ring-ink/10 hover:ring-2 hover:ring-ink'
  return option === answer.value ? 'bg-leaf text-white' : 'bg-white/50 text-ink-soft line-through'
}
</script>

<template>
  <WidgetFrame :title="t.title" :done="done">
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
          <BaseButton class="mt-3" size="sm" @click="next">{{ index < questions.length - 1 ? t.next : 'OK' }}</BaseButton>
        </template>
      </div>
    </div>
    <div v-else class="flex flex-wrap items-center gap-5">
      <p class="font-display text-xl font-bold">{{ t.score(firstTry, questions.length) }}</p>
      <BaseButton size="sm" variant="quiet" @click="restart">{{ t.again }}</BaseButton>
    </div>
  </WidgetFrame>
</template>
