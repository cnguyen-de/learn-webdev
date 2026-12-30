<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import RichText from '~/components/ui/RichText.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('secure', 'ports')
const t = {
  de: {
    title: 'Ein Server, fünf Programme', task: 'Anfragen kommen rein. Schick jede an den richtigen Port.', incoming: 'Eingehend', wrong: 'Verbindung abgelehnt. Dieses Programm versteht die Anfrage nicht.', end: 'Alle Anfragen sind angekommen. Eine IP-Adresse, viele Ports.', open: 'verbunden',
    asks: ['Browser öffnet `https://beats.example`', 'Minecraft möchte dem Server beitreten', 'Ein anderer Mailserver liefert eine E-Mail ab', 'Browser öffnet `http://beats.example`', 'Die Admin möchte den Server per Kommandozeile steuern'],
    names: { 22: 'SSH, Fernsteuerung', 25: 'SMTP, E-Mail', 80: 'HTTP, Web unverschlüsselt', 443: 'HTTPS, Web verschlüsselt', 25565: 'Minecraft-Server' } as Record<number, string>,
  },
  en: {
    title: 'One server, five programs', task: 'Requests are coming in. Send each one to the right port.', incoming: 'Incoming', wrong: 'Connection refused. This program does not understand the request.', end: 'All requests arrived. One IP address, many ports.', open: 'connected',
    asks: ['A browser opens `https://beats.example`', 'Minecraft wants to join the server', 'Another mail server delivers an email', 'A browser opens `http://beats.example`', 'The admin wants to control the server from the command line'],
    names: { 22: 'SSH, remote control', 25: 'SMTP, email', 80: 'HTTP, unencrypted web', 443: 'HTTPS, encrypted web', 25565: 'Minecraft server' } as Record<number, string>,
  },
}[props.lang]
const ORDER = [443, 25565, 25, 80, 22]
const PORTS = [22, 25, 80, 443, 25565]
const turn = ref(0)
const wrong = ref(0)
const finished = computed(() => turn.value >= ORDER.length)
const isOpen = (port: number) => ORDER.indexOf(port) < turn.value
function connect(port: number) {
  if (finished.value || isOpen(port)) return
  if (port !== ORDER[turn.value]) {
    wrong.value = port
    sound.bad()
    return
  }
  wrong.value = 0
  turn.value++
  finished.value ? complete() : sound.good()
}
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="rounded-2xl bg-night p-4 text-white sm:p-6">
      <div class="min-h-20" aria-live="polite">
        <p class="text-sm text-white/70">{{ t.incoming }} {{ Math.min(turn + 1, ORDER.length) }} / {{ ORDER.length }}</p>
        <p class="mt-1 text-lg font-semibold [&_code]:bg-white/15 [&_code]:text-white"><RichText :text="finished ? t.end : t.asks[turn]" /></p>
      </div>
      <p class="min-h-8 text-[#ff9b8f]" role="status">{{ wrong ? t.wrong : '' }}</p>
      <ul class="mt-1 grid gap-2">
        <li v-for="p in PORTS" :key="p"><button type="button" class="grid min-h-12 w-full grid-cols-[5.5rem_1fr_auto] items-center gap-3 rounded-lg px-4 text-left transition-colors" :class="isOpen(p) ? 'bg-tone text-ink' : wrong === p ? 'bg-[#6e2f2b]' : 'bg-white/10 hover:bg-white/20'" :aria-label="`Port ${p}, ${t.names[p]}`" @click="connect(p)"><strong class="font-mono">:{{ p }}</strong><span>{{ t.names[p] }}</span><span class="text-sm font-semibold max-sm:hidden">{{ isOpen(p) ? t.open : '' }}</span></button></li>
      </ul>
    </div>
  </WidgetFrame>
</template>
