<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import BaseButton from '~/components/ui/BaseButton.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('secure', 'https')
const t = {
  de: { title: 'Was sieht jemand im selben WLAN?', task: 'Du loggst dich im WLAN eines Cafés ein. Vergleich die Mitschnitte für HTTP und HTTPS. Was kann jemand im WLAN mitlesen?', user: 'Name', pass: 'Passwort (nimm kein echtes!)', login: 'Einloggen', capture: 'Mitschnitt im WLAN', idle: 'Warte auf Daten …', plain: 'Name und Passwort im Klartext.', cipher: 'Man sieht noch, mit welchem Server du verbunden bist und wie viele Daten du sendest. Name und Passwort sind verschlüsselt.', stops: ['Du', 'WLAN im Café', 'Server'], both: 'Der Server konnte die Nachricht beide Male lesen. Unterwegs waren die Anmeldedaten nur bei HTTP lesbar.', data: 'Verschlüsselte Daten' },
  en: { title: 'What can someone on the same Wi-Fi see?', task: 'Try logging in over the café Wi-Fi with HTTP and HTTPS. Compare what an attacker can see each time.', user: 'Name', pass: 'Password (don’t use a real one)', login: 'Log in', capture: 'Captured on the Wi-Fi', idle: 'Waiting for data …', plain: 'Your name and password are visible in plain text.', cipher: 'Your name and password are encrypted. Someone watching can still see which server you connect to and how much data you send.', stops: ['You', 'Café Wi-Fi', 'Server'], both: 'The server received your login details both times. With HTTPS, someone watching the Wi-Fi couldn’t read them.', data: 'Encrypted data' },
}[props.lang]
const user = ref('mia')
const pass = ref('sommer2026')
const secure = ref(false)
const stop = ref(0) // where the message is: 0 you, 1 Wi-Fi, 2 server
const sending = ref(false)
const captured = ref<{ secure: boolean; lines: string[] }>()
const tried = ref(new Set<boolean>())
const timers: ReturnType<typeof setTimeout>[] = []
const later = (ms: number, fn: () => void) => timers.push(setTimeout(fn, ms))
onBeforeUnmount(() => timers.forEach(clearTimeout))
const left = computed(() => ['1%', '50%', '99%'][stop.value])

/** Looks like ciphertext; real HTTPS uses proper cryptography. */
const noise = (n: number) => Array.from({ length: n }, () => Math.floor(Math.random() * 256).toString(16).padStart(2, '0')).join(' ')

function send() {
  const mode = secure.value
  const body = `user=${encodeURIComponent(user.value)}&password=${encodeURIComponent(pass.value)}`
  sending.value = true
  captured.value = undefined
  stop.value = 0
  later(60, () => (stop.value = 1))
  later(1200, () => {
    captured.value = { secure: mode, lines: mode ? ['TLS 1.3  may-solutions.io:443', `${t.data}:`, noise(14), noise(14), noise(9)] : ['POST /login HTTP/1.1', 'Host: may-solutions.io', '', body] }
    mode ? sound.tap() : sound.bad()
  })
  later(2400, () => (stop.value = 2))
  later(3600, () => {
    sending.value = false
    tried.value.add(mode)
    if (tried.value.size === 2) complete()
  })
}
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="grid gap-5 md:grid-cols-[1fr_1.35fr]">
      <form class="rounded-2xl bg-white p-5" @submit.prevent="send">
        <div class="flex rounded-xl bg-panel p-1 font-mono font-bold" role="group"><button v-for="on in [false, true]" :key="String(on)" type="button" class="min-h-10 flex-1 rounded-lg" :class="secure === on && (on ? 'bg-leaf text-white' : 'bg-[#b3403c] text-white')" :aria-pressed="secure === on" :disabled="sending" @click="secure = on">{{ on ? 'https://' : 'http://' }}</button></div>
        <label class="mt-4 block font-semibold">{{ t.user }}<input v-model="user" maxlength="24" autocomplete="off" class="mt-1 block min-h-11 w-full rounded-lg px-3 font-normal ring-1 ring-ink/25 ring-inset" /></label>
        <label class="mt-3 block font-semibold">{{ t.pass }}<input v-model="pass" maxlength="24" autocomplete="off" class="mt-1 block min-h-11 w-full rounded-lg px-3 font-normal ring-1 ring-ink/25 ring-inset" /></label>
        <BaseButton class="mt-4 w-full" :disabled="sending" @click="send">{{ t.login }}</BaseButton>
      </form>
      <div class="flex min-h-72 flex-col rounded-2xl bg-night p-5 font-mono text-white">
        <p class="font-sans font-semibold">{{ t.capture }}</p>
        <div class="mt-3 flex-1 text-[0.95rem]" aria-live="polite">
          <p v-if="!captured" class="text-white/70">{{ t.idle }}</p>
          <template v-else><p v-for="(l, i) in captured.lines" :key="i" class="min-h-6 wrap-anywhere" :class="captured.secure ? (i > 1 ? 'text-white/55' : '') : i === 3 && 'mt-1 w-fit rounded bg-[#b3403c] px-2 font-bold'">{{ l }}</p><p class="mt-4 font-sans">{{ captured.secure ? t.cipher : t.plain }}</p></template>
        </div>
      </div>
    </div>
    <div class="relative mt-6" aria-hidden="true">
      <div class="h-1 rounded-full bg-ink/20" />
      <span class="absolute top-0.5 size-5 -translate-1/2 rounded-md transition-[left] duration-1000 ease-in-out" :class="secure ? 'bg-leaf' : 'bg-[#b3403c]'" :style="{ left }" />
    </div>
    <div class="mt-3 grid grid-cols-3 text-center text-sm font-semibold"><span v-for="s in t.stops" :key="s" class="first:text-left last:text-right">{{ s }}</span></div>
    <p v-if="tried.size === 2" class="mt-4">{{ t.both }}</p>
  </WidgetFrame>
</template>
