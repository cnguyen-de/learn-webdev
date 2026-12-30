<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('css', 'style')
const t = {
  de: { title: 'Gestalte eine Karte für die Klassenfahrt', task: 'Ändere mindestens fünf CSS-Werte und schau, wie sich das Aussehen der Karte verändert.', card: '.karte', button: '.pfeil', place: 'Hamburg', date: '10. bis 14. Mai', left: (n: number) => `Noch zu ändern: ${n}`, end: 'Du hast fünf Werte geändert und kannst noch weitere ausprobieren.' },
  en: { title: 'Design a card for the class trip', task: 'Try at least five different CSS settings to change how the card looks.', card: '.card', button: '.arrow', place: 'Hamburg', date: '10 to 14 May', left: (n: number) => `Changes left: ${n}`, end: 'You’ve made five changes. You can keep experimenting.' },
}[props.lang]
const OPTIONS = {
  card: { background: ['white', '#16131d', 'gold', 'slateblue'], 'border-radius': ['0px', '16px', '40px'], 'box-shadow': ['none', '0 12px 30px #0005', '8px 8px 0 black'] },
  button: { background: ['tomato', 'black', 'aquamarine'], 'border-radius': ['8px', '50%'], scale: ['1', '1.3'] },
} as const
type Item = keyof typeof OPTIONS
const styles = reactive<Record<Item, Record<string, string>>>({ card: { background: 'white', 'border-radius': '0px', 'box-shadow': 'none' }, button: { background: 'tomato', 'border-radius': '8px', scale: '1' } })
const dark = computed(() => ['#16131d', 'slateblue'].includes(styles.card.background))
const tried = ref(new Set<string>())
const left = computed(() => Math.max(0, 5 - tried.value.size))
function set(item: Item, prop: string, value: string) {
  if (styles[item][prop] === value) return
  styles[item][prop] = value
  tried.value.add(`${item} ${prop} ${value}`)
  sound.tap()
  if (tried.value.size >= 5) complete()
}
const RULES = [{ item: 'card' as const, name: t.card }, { item: 'button' as const, name: t.button }]
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="grid gap-5 md:grid-cols-[1fr_1.15fr]">
      <div class="grid min-h-80 place-items-center rounded-2xl bg-tone p-6">
        <div class="w-full max-w-64 p-4 transition-all duration-300" :class="dark ? 'text-white' : 'text-ink'" :style="styles.card">
          <svg viewBox="0 0 200 150" class="w-full" aria-hidden="true"><rect width="200" height="150" fill="#1f6466" /><circle cx="140" cy="55" r="30" fill="#ffc53d" /><path d="M0 105H30V70H62V95H84V50H120V88H150V66H176V105H200V150H0Z" fill="#12383a" /><g fill="#ffc53d"><path d="M94 62h7v7h-7zM106 74h7v7h-7zM40 82h7v7h-7zM158 78h7v7h-7z" /></g></svg>
          <div class="mt-4 flex items-center justify-between gap-3"><div><p class="text-lg leading-tight font-bold">{{ t.place }}</p><p class="text-sm opacity-80">{{ t.date }}</p></div>
            <span class="grid size-12 shrink-0 place-items-center transition-all duration-300" :style="styles.button"><svg viewBox="0 0 20 20" class="size-5" aria-hidden="true"><path d="M3 10H16M10.5 4.5L16 10L10.5 15.5" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" :stroke="styles.button.background === 'aquamarine' ? 'black' : 'white'" /></svg></span></div>
        </div>
      </div>
      <div class="rounded-2xl bg-night p-4 font-mono text-[0.95rem] text-white sm:p-5">
        <div v-for="rule in RULES" :key="rule.item" class="mb-5 last:mb-0"><p><span class="text-tone">{{ rule.name }}</span> {</p>
          <div v-for="(values, prop) in OPTIONS[rule.item]" :key="prop" class="my-2 pl-4"><p>{{ prop }}: <span class="text-[#b6ec8f]">{{ styles[rule.item][prop] }}</span>;</p>
            <div class="mt-1 flex flex-wrap gap-1.5"><button v-for="v in values" :key="v" type="button" class="min-h-9 rounded-md px-2.5 text-sm" :class="styles[rule.item][prop] === v ? 'bg-tone text-ink' : 'bg-white/12 hover:bg-white/25'" :aria-pressed="styles[rule.item][prop] === v" @click="set(rule.item, prop, v)">{{ v }}</button></div></div><p>}</p></div>
      </div>
    </div>
    <p class="mt-4 font-semibold" role="status">{{ left ? t.left(left) : t.end }}</p>
  </WidgetFrame>
</template>
