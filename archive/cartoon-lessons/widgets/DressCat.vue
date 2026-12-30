<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import AnimalHead from '~/components/animals/AnimalHead.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('css', 'dress')
const t = {
  de: { title: 'Zieh Mika an', task: 'Tippe auf einen Wert und schau, was passiert. Ändere mindestens fünf Dinge.', hat: '.hut', shirt: '.pulli', party: 'Mika ist bereit für die Party!', left: (n: number) => `Noch ${n}-mal etwas Neues ausprobieren.` },
  en: { title: 'Dress up Mika', task: 'Tap a value and see what happens. Change at least five things.', hat: '.hat', shirt: '.jumper', party: 'Mika is ready for the party!', left: (n: number) => `Try ${n} more new things.` },
}[props.lang]

const OPTIONS = {
  hat: { background: ['tomato', 'gold', 'teal', 'hotpink'], width: ['60px', '90px', '140px'], rotate: ['0deg', '-15deg', '180deg'] },
  shirt: { background: ['mediumseagreen', 'royalblue', 'orange', 'pink'], 'border-radius': ['0px', '30px', '80px'], border: ['none', '8px solid white', '8px dotted gold'] },
} as const
type Item = keyof typeof OPTIONS
const styles = reactive<Record<Item, Record<string, string>>>({
  hat: { background: 'tomato', width: '90px', rotate: '0deg' },
  shirt: { background: 'mediumseagreen', 'border-radius': '30px', border: 'none' },
})
const tried = ref(new Set<string>())
const wow = ref(false)
const left = computed(() => Math.max(0, 5 - tried.value.size))

function set(item: Item, prop: string, value: string) {
  if (styles[item][prop] === value) return
  styles[item][prop] = value
  tried.value.add(`${item} ${prop} ${value}`)
  sound.tap()
  wow.value = true
  setTimeout(() => (wow.value = false), 900)
  if (tried.value.size >= 5) complete()
}
const RULES = [{ item: 'hat' as const, name: t.hat }, { item: 'shirt' as const, name: t.shirt }]
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="grid gap-5 md:grid-cols-[1fr_1.15fr]">
      <div class="relative flex min-h-96 flex-col items-center justify-end overflow-hidden rounded-3xl bg-[#ffc3da]">
        <span class="absolute bottom-0 h-64 w-64 rounded-t-full bg-[#ffdcea]" />
        <div class="relative z-20 -mb-7 transition-all duration-500 ease-spring" :style="{ width: styles.hat.width, rotate: styles.hat.rotate }">
          <div class="mx-auto h-14 w-[62%] rounded-t-xl transition-colors duration-300" :style="{ background: styles.hat.background }"><span class="block h-full rounded-t-xl border-b-8 border-ink/35" /></div>
          <div class="h-3.5 rounded-full transition-colors duration-300" :style="{ background: styles.hat.background }" />
        </div>
        <AnimalHead kind="cat" :mood="wow ? 'wow' : 'happy'" class="relative z-10 w-44" />
        <div class="relative z-10 -mt-9 h-28 w-56 transition-all duration-500 ease-spring" :style="{ background: styles.shirt.background, borderRadius: `${styles.shirt['border-radius']} ${styles.shirt['border-radius']} 0 0`, border: styles.shirt.border, borderBottom: 'none' }" />
      </div>
      <div class="rounded-3xl bg-night p-4 font-mono text-[0.95rem] text-white sm:p-5">
        <div v-for="rule in RULES" :key="rule.item" class="mb-5 last:mb-0">
          <p><span class="text-[#8fdcff]">{{ rule.name }}</span> {</p>
          <div v-for="(values, prop) in OPTIONS[rule.item]" :key="prop" class="my-2 pl-4">
            <p>{{ prop }}: <span class="text-[#b6ec8f]">{{ styles[rule.item][prop] }}</span>;</p>
            <div class="mt-1 flex flex-wrap gap-2 font-sans">
              <button v-for="v in values" :key="v" type="button" class="min-h-10 rounded-xl px-3 text-sm font-semibold transition-colors" :class="styles[rule.item][prop] === v ? 'bg-tone text-ink' : 'bg-white/12 hover:bg-white/25'" :aria-pressed="styles[rule.item][prop] === v" @click="set(rule.item, prop, v)">{{ v }}</button>
            </div>
          </div>
          <p>}</p>
        </div>
      </div>
    </div>
    <p class="mt-4 font-semibold" role="status">{{ left ? t.left(left) : t.party }}</p>
  </WidgetFrame>
</template>
