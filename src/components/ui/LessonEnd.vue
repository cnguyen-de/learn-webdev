<script setup lang="ts">
import { computed } from 'vue'
import { useMounted } from '@vueuse/core'
import { href, type Lang } from '~/lib/i18n'
import { lessons } from '~/lib/lessons'
import { progress } from '~/lib/progress'
import BaseButton from './BaseButton.vue'
import FuchsiFox from '~/components/animals/FuchsiFox.vue'

const props = defineProps<{ lang: Lang; lesson: string }>()
const t = {
  de: { all: 'Lektion geschafft', allText: 'Du hast alle Aufgaben dieser Lektion erledigt.', some: 'Noch offen', someText: (n: number) => (n === 1 ? 'Eine Aufgabe ist noch offen. Du kannst sie auch später erledigen.' : `${n} Aufgaben sind noch offen. Du kannst sie auch später erledigen.`), next: 'Weiter:', project: 'Zum Projekt', map: 'Übersicht' },
  en: { all: 'Lesson complete', allText: 'You finished everything in this lesson.', some: 'Almost done', someText: (n: number) => (n === 1 ? 'You have one part left. You can come back to it later.' : `You have ${n} parts left. You can come back to them later.`), next: 'Next:', project: 'Go to the project', map: 'Overview' },
}[props.lang]
const index = lessons.findIndex((l) => l.id === props.lesson)
const next = lessons[index + 1]
const mounted = useMounted()
const missing = computed(() => {
  const got = mounted.value ? (progress.value.lessons[props.lesson] ?? []) : []
  return lessons[index].checkpoints.filter((c) => !got.includes(c)).length
})
</script>

<template>
  <section class="mt-24 bg-tone px-4 pt-12 sm:px-8">
    <div class="mx-auto flex max-w-5xl flex-col items-center gap-6 sm:flex-row sm:items-end sm:gap-12">
      <div class="flex-1 self-center pb-6 sm:pb-14">
        <h2 class="text-3xl sm:text-4xl">{{ missing ? t.some : t.all }}</h2>
        <p class="mt-3 text-lg">{{ missing ? t.someText(missing) : t.allText }}</p>
        <div class="mt-6 flex flex-wrap gap-3">
          <BaseButton v-if="next" :href="href(lang, `/lessons/${next.id}`)">{{ t.next }} {{ next.title[lang] }}</BaseButton>
          <BaseButton v-else :href="href(lang, '/projects')">{{ t.project }}</BaseButton>
          <BaseButton variant="quiet" :href="href(lang, '/')">{{ t.map }}</BaseButton>
        </div>
      </div>
      <FuchsiFox v-if="!missing" pose="wave" class="-mb-6 w-40" />
    </div>
  </section>
</template>
