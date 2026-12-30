<script setup lang="ts">
import { computed } from 'vue'
import { useMounted } from '@vueuse/core'
import type { Lang } from '~/lib/i18n'
import { lessons } from '~/lib/lessons'
import { progress } from '~/lib/progress'

/** One segment per checkpoint of a lesson; they fill in as the student finishes them. */
const props = defineProps<{ lang: Lang; lesson: string }>()
const mounted = useMounted()
const parts = computed(() => {
  const got = mounted.value ? (progress.value.lessons[props.lesson] ?? []) : []
  return lessons.find((l) => l.id === props.lesson)!.checkpoints.map((id) => ({ id, full: got.includes(id) }))
})
const count = computed(() => parts.value.filter((p) => p.full).length)
const label = computed(() => `${count.value} / ${parts.value.length} ${props.lang === 'de' ? 'erledigt' : 'done'}`)
</script>

<template>
  <span class="flex items-center gap-1.5" role="img" :aria-label="label">
    <span v-for="p in parts" :key="p.id" class="h-2 w-8 rounded-full transition-colors duration-500" :class="p.full ? 'bg-ink' : 'bg-ink/20'" />
  </span>
</template>
