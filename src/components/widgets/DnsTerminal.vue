<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from 'vue'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import BaseButton from '~/components/ui/BaseButton.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('journey', 'dns')
const t = {
  de: { title: 'Frag das DNS selbst', task: 'Den Befehl nslookup kannst du auch auf deinem Computer ausführen. Hier wird er simuliert. Gib eine Domain ein oder wähle einen Vorschlag.', label: 'Domain', run: 'Ausführen', answer: 'Adresse', cache: 'aus dem Cache', missing: 'NXDOMAIN: Diesen Namen gibt es nicht.', unknown: 'Diese Domain kennt die Simulation nicht. Mit nslookup auf deinem Computer bekommst du die echte Antwort.', nowhere: 'diese-klasse-gibt-es-nicht.de', goals: ['Finde die IP-Adresse einer Domain heraus.', 'Frag dieselbe Domain noch mal ab. Was hat sich geändert?', 'Frag nach einer Domain, die es nicht gibt.'] },
  en: { title: 'Ask DNS yourself', task: 'This simulates nslookup, a command you can run on your computer. Type a domain name or pick one of the suggestions.', label: 'Domain', run: 'Run', answer: 'Address', cache: 'from cache', missing: 'NXDOMAIN: domain not found.', unknown: 'This simulation doesn’t know that domain. Run nslookup on your computer to get the real answer.', nowhere: 'this-class-does-not-exist.com', goals: ['Find a domain’s IP address.', 'Look up the same domain again. What’s different?', 'Look up a domain that doesn’t exist.'] },
}[props.lang]

/** Real answers from December 2026. Large sites hand out different addresses depending on where you ask. */
const RECORDS: Record<string, { ip: string; ms: number }> = {
  'google.com': { ip: '192.178.183.100', ms: 24 },
  'wikipedia.org': { ip: '185.15.59.224', ms: 31 },
  'may-solutions.io': { ip: '64.29.17.65', ms: 19 },
}
const typed = ref('google.com')
const cache = new Set<string>()
const log = ref<{ id: number; name: string; ip?: string; info: string }[]>([])
const passed = ref([false, false, false])
const screen = useTemplateRef('screen')
const goals = computed(() => t.goals.map((text, i) => ({ text, ok: passed.value[i] })))

async function run() {
  const name = typed.value.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '')
  if (!name) return
  const record = RECORDS[name]
  const cached = cache.has(name)
  if (record || name === t.nowhere) passed.value[record ? (cached ? 1 : 0) : 2] = true
  if (record) cache.add(name)
  log.value.push({ id: log.value.length, name, ip: record?.ip, info: !record ? (name === t.nowhere ? t.missing : t.unknown) : cached ? `0 ms, ${t.cache}` : `${record.ms} ms` })
  sound.tap()
  if (passed.value.every(Boolean)) complete()
  await nextTick()
  screen.value?.scrollTo({ top: screen.value.scrollHeight })
}
function pick(name: string) {
  typed.value = name
  void run()
}
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="grid gap-5 md:grid-cols-[1.4fr_1fr]">
      <div class="overflow-hidden rounded-2xl bg-night font-mono text-white">
        <div ref="screen" class="h-60 overflow-y-auto p-4 text-[0.95rem]" aria-live="polite">
          <div v-for="l in log" :key="l.id" class="mb-3"><p><span class="text-tone">$</span> nslookup {{ l.name }}</p><p v-if="l.ip">{{ t.answer }}: <strong class="text-tone">{{ l.ip }}</strong></p><p :class="l.ip ? 'text-white/70' : 'text-[#ff9b8f]'">{{ l.info }}</p></div>
        </div>
        <form class="flex gap-2 border-t border-white/15 p-3" @submit.prevent="run">
          <label class="flex min-w-0 flex-1 items-center gap-2"><span class="text-tone">$</span><span class="max-sm:sr-only">nslookup</span><input v-model="typed" :aria-label="t.label" autocapitalize="none" autocomplete="off" spellcheck="false" class="min-h-10 w-full min-w-0 rounded-lg bg-white/10 px-3" /></label>
          <BaseButton size="sm" variant="tone" @click="run">{{ t.run }}</BaseButton>
        </form>
      </div>
      <div>
        <div class="flex flex-wrap gap-2 font-mono text-sm"><button v-for="name in [...Object.keys(RECORDS), t.nowhere]" :key="name" type="button" class="min-h-10 rounded-lg bg-white px-3 ring-1 ring-ink/15 ring-inset hover:ring-2 hover:ring-ink" @click="pick(name)">{{ name }}</button></div>
        <ul class="mt-5 grid gap-3"><li v-for="g in goals" :key="g.text" class="flex gap-3"><span class="grid size-6 shrink-0 place-items-center rounded-md text-sm font-bold" :class="g.ok ? 'bg-leaf text-white' : 'bg-white ring-1 ring-ink/20 ring-inset'">{{ g.ok ? '✓' : '' }}</span>{{ g.text }}</li></ul>
      </div>
    </div>
  </WidgetFrame>
</template>
