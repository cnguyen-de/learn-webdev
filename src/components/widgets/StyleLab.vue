<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('css', 'style')
const t = {
  de: { title: 'Gestalte eine Karte für die Klassenfahrt', task: 'Ändere mindestens fünf CSS-Werte und schau, wie sich das Aussehen der Karte verändert. Im HTML steht, welches Element zu welcher Klasse gehört.', alt: 'Hafen', card: '.karte', button: '.pfeil', place: 'Hamburg', date: '10. bis 14. Mai', left: (n: number) => `Noch zu ändern: ${n}`, end: 'Du hast fünf Werte geändert und kannst noch weitere ausprobieren.' },
  en: { title: 'Design a card for the class trip', task: 'Try at least five different CSS settings to change how the card looks. The HTML shows which element has which class.', alt: 'Harbour', card: '.card', button: '.arrow', place: 'Hamburg', date: '10 to 14 May', left: (n: number) => `Changes left: ${n}`, end: 'You’ve made five changes. You can keep experimenting.' },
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
/** The HTML of the card. Class names have the colour of their selectors in the CSS. */
const HTML = [
  ['<section class="', t.card.slice(1), '">'],
  ['  <img src="/img/harbour.svg" alt="', '', `${t.alt}">`],
  ['  <h2>', '', `${t.place}</h2>`],
  ['  <p>', '', `${t.date}</p>`],
  ['  <button class="', t.button.slice(1), '">→</button>'],
  ['</section>', '', ''],
]
const RULES = [{ item: 'card' as const, name: t.card }, { item: 'button' as const, name: t.button }]
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="grid gap-5 md:grid-cols-[1fr_1.15fr]">
      <div class="flex min-w-0 flex-col gap-5">
      <div class="grid min-h-80 flex-1 place-items-center rounded-2xl bg-tone p-6">
        <div class="w-full max-w-64 p-4 transition-all duration-300" :class="dark ? 'text-white' : 'text-ink'" :style="styles.card">
          <img src="/img/harbour.svg" :alt="t.alt" class="aspect-[4/3] w-full object-cover" />
          <div class="mt-4 flex items-center justify-between gap-3"><div><p class="text-lg leading-tight font-bold">{{ t.place }}</p><p class="text-sm opacity-80">{{ t.date }}</p></div>
            <span class="grid size-12 shrink-0 place-items-center transition-all duration-300 text-2xl leading-none font-bold" :class="styles.button.background === 'aquamarine' ? 'text-black' : 'text-white'" :style="styles.button">→</span></div>
        </div>
      </div>
      <div class="rounded-2xl bg-night p-4 text-white sm:p-5"><p class="text-sm font-semibold text-white/70">HTML</p><pre class="mt-2 font-mono text-[0.85rem] leading-relaxed whitespace-pre-wrap"><template v-for="(l, i) in HTML" :key="i">{{ l[0] }}<span class="font-bold text-tone">{{ l[1] }}</span>{{ l[2] }}{{ '\n' }}</template></pre></div>
      </div>
      <div class="rounded-2xl bg-night p-4 font-mono text-[0.95rem] text-white sm:p-5">
        <p class="mb-2 font-sans text-sm font-semibold text-white/70">CSS</p>
        <div v-for="rule in RULES" :key="rule.item" class="mb-5 last:mb-0"><p><span class="text-tone">{{ rule.name }}</span> {</p>
          <div v-for="(values, prop) in OPTIONS[rule.item]" :key="prop" class="my-2 pl-4"><p>{{ prop }}: <span class="text-[#b6ec8f]">{{ styles[rule.item][prop] }}</span>;</p>
            <div class="mt-1 flex flex-wrap gap-1.5"><button v-for="v in values" :key="v" type="button" class="min-h-9 rounded-md px-2.5 text-sm" :class="styles[rule.item][prop] === v ? 'bg-tone text-ink' : 'bg-white/12 hover:bg-white/25'" :aria-pressed="styles[rule.item][prop] === v" @click="set(rule.item, prop, v)">{{ v }}</button></div></div><p>}</p></div>
      </div>
    </div>
    <p class="mt-4 font-semibold" role="status">{{ left ? t.left(left) : t.end }}</p>
  </WidgetFrame>
</template>
