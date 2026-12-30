<script setup lang="ts">
import { computed } from 'vue'
import type { Project } from '~/lib/projects'
import { buildPreview } from '~/lib/runner'

/** The finished version of a project, playable inside the gallery. */
const props = defineProps<{ project: Project }>()
const doc = computed(() => buildPreview(props.project.finished, props.project.engine, props.project.lang))
</script>

<template>
  <iframe :srcdoc="doc" :title="project.title" sandbox="allow-scripts" class="block h-[33rem] w-full rounded-2xl border-0 bg-white" />
</template>
