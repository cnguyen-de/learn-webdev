<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue'
import { useClipboard, useMounted } from '@vueuse/core'
import type { Lang } from '~/lib/i18n'
import { exportProgress, parseProgress, progress, type Progress } from '~/lib/progress'
import { sound } from '~/lib/sound'
import BaseButton from './BaseButton.vue'

const props = defineProps<{ lang: Lang }>()
const t = {
  de: {
    open: 'Spielstand', title: 'Dein Spielstand', auto: 'Dein Spielstand wird automatisch gespeichert und bleibt in diesem Browser.',
    out: 'Mitnehmen', outText: 'Kopier den Code für deinen Spielstand und schick ihn dir selbst. Auf einem anderen Gerät kannst du ihn dann einfügen.', copy: 'Code kopieren', copied: 'Kopiert!', manual: 'Das automatische Kopieren hat nicht geklappt. Markier den Code und kopier ihn selbst.',
    in: 'Einfügen', inText: 'Füge hier den Code von einem anderen Gerät ein.', load: 'Code prüfen', bad: 'Der Code ist unvollständig. Kopier alles von WWW1 bis zum Ende.',
    found: (n: number, m: number) => `Erledigte Schritte: ${n}, abgeschlossene Missionen: ${m}. Möchtest du deinen bisherigen Spielstand durch diesen ersetzen?`, replace: 'Ja, ersetzen', cancel: 'Abbrechen', close: 'Schließen', soundOn: 'Ton ist an', soundOff: 'Ton ist aus',
  },
  en: {
    open: 'Progress', title: 'Your progress', auto: 'Your progress is saved automatically in this browser only.',
    out: 'Use another device', outText: 'Copy the code for your progress, send it to yourself and paste it on your other device.', copy: 'Copy code', copied: 'Copied!', manual: 'Couldn’t copy the code automatically. Select it below and copy it.',
    in: 'Load progress', inText: 'Paste the code from another device.', load: 'Check code', bad: 'The code looks incomplete. Check that you copied everything from WWW1 to the end.',
    found: (n: number, m: number) => `Completed steps: ${n}. Completed missions: ${m}. Loading this code will replace your progress in this browser.`, replace: 'Yes, replace it', cancel: 'Cancel', close: 'Close', soundOn: 'Sound is on', soundOff: 'Sound is off',
  },
}[props.lang]

const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const mounted = useMounted()
const { copy, copied } = useClipboard({ copiedDuring: 2500 })
const pasted = ref('')
const manualCode = ref('')
const error = ref(false)
const found = ref<Progress>()
const count = (group: Record<string, string[]>) => Object.values(group).reduce((n, ids) => n + ids.length, 0)
const soundOn = computed(() => !mounted.value || progress.value.sound)

function open() {
  pasted.value = manualCode.value = ''
  error.value = false
  found.value = undefined
  dialog.value?.showModal()
}
async function takeOut() {
  const code = await exportProgress()
  try {
    await copy(code)
    if (!copied.value) throw new Error('blocked')
    sound.good()
  } catch {
    manualCode.value = code
  }
}
async function inspect() {
  error.value = false
  try {
    found.value = await parseProgress(pasted.value)
  } catch {
    error.value = true
    sound.bad()
  }
}
function replace() {
  progress.value = found.value!
  // Editors hold their own copy of the code, so start the page fresh.
  setTimeout(() => location.reload(), 50)
}
function toggleSound() {
  progress.value.sound = !progress.value.sound
  sound.tap()
}
</script>

<template>
  <button type="button" class="min-h-11 rounded-xl bg-white/15 px-3 font-semibold hover:bg-white/25" @click="open">{{ t.open }}</button>
  <dialog ref="dialog" class="m-auto w-[min(34rem,calc(100vw-2rem))] rounded-2xl bg-white p-6 text-ink backdrop:bg-ink/60 sm:p-8" :aria-label="t.title" @click.self="dialog?.close()">
    <h2 class="text-3xl">{{ t.title }}</h2>
    <p class="mt-2">{{ t.auto }}</p>

    <h3 class="mt-6 text-xl">{{ t.out }}</h3>
    <p class="mt-1 mb-3">{{ t.outText }}</p>
    <BaseButton size="sm" variant="tone" @click="takeOut">{{ copied ? t.copied : t.copy }}</BaseButton>
    <label v-if="manualCode" class="mt-3 block">{{ t.manual }}
      <textarea readonly :value="manualCode" rows="3" class="mt-2 w-full rounded-xl bg-panel p-3 font-mono text-sm" @focus="($event.target as HTMLTextAreaElement).select()" />
    </label>

    <h3 class="mt-6 text-xl">{{ t.in }}</h3>
    <template v-if="!found">
      <label class="mt-1 block">{{ t.inText }}
        <textarea v-model="pasted" rows="3" spellcheck="false" placeholder="WWW1.…" class="mt-2 block w-full rounded-xl bg-panel p-3 font-mono text-sm" />
      </label>
      <p v-if="error" class="mt-2 font-semibold text-[#b3261e]" role="alert">{{ t.bad }}</p>
      <BaseButton class="mt-3" size="sm" variant="quiet" :disabled="!pasted.trim()" @click="inspect">{{ t.load }}</BaseButton>
    </template>
    <div v-else class="mt-2" role="status">
      <p>{{ t.found(count(found.lessons), count(found.missions)) }}</p>
      <div class="mt-3 flex gap-3"><BaseButton size="sm" @click="replace">{{ t.replace }}</BaseButton><BaseButton size="sm" variant="quiet" @click="found = undefined">{{ t.cancel }}</BaseButton></div>
    </div>

    <div class="mt-8 flex justify-between gap-3">
      <BaseButton size="sm" variant="quiet" :aria-pressed="soundOn" @click="toggleSound">{{ soundOn ? t.soundOn : t.soundOff }}</BaseButton>
      <BaseButton size="sm" variant="quiet" @click="dialog?.close()">{{ t.close }}</BaseButton>
    </div>
  </dialog>
</template>
