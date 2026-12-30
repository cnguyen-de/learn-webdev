import { computed } from 'vue'
import { useMounted } from '@vueuse/core'
import { markCheckpoint, progress } from './progress'
import { sound } from './sound'

/** One interactive part of a lesson that the student can complete. */
export function useCheckpoint(lesson: string, id: string) {
  const mounted = useMounted() // the prerendered HTML knows nothing about saved progress
  const done = computed(() => mounted.value && !!progress.value.lessons[lesson]?.includes(id))
  function complete() {
    if (!done.value) sound.win()
    markCheckpoint(lesson, id)
  }
  return { done, complete }
}
