<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'

/** The general pattern of a CSS rule next to a real one, with the same colour for the same kind of part. */
const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('css', 'rule')
type Part = 'selector' | 'braces' | 'property' | 'value' | 'marks'
const t = {
  de: {
    title: 'Eine CSS-Regel zerlegen', task: 'Gleiche Farben stehen für gleiche Teile. Tippe auf jede Farbe.', empty: 'Eine Regel besteht aus fünf Teilen.', pattern: 'So ist jede Regel aufgebaut', example: 'Beispiel',
    words: ['selektor', 'eigenschaft', 'wert', '.pfeil'],
    parts: {
      selector: ['Selektor', 'Der Selektor bestimmt, für welche Elemente die Regel gilt. Hier sind es alle Elemente mit der Klasse pfeil.'],
      braces: ['Geschweifte Klammern', 'Zwischen { und } steht alles, was zur Regel gehört. Vergiss die schließende Klammer am Ende nicht.'],
      property: ['Eigenschaft', 'Die Eigenschaft sagt, was du ändern willst, zum Beispiel die Hintergrundfarbe (background) oder die runden Ecken (border-radius).'],
      value: ['Wert', 'Der Wert legt fest, wie es aussehen soll. Bei Größen gehört meistens eine Einheit dazu, zum Beispiel px oder %.'],
      marks: ['Doppelpunkt und Semikolon', 'Der Doppelpunkt trennt die Eigenschaft vom Wert. Das Semikolon beendet die Angabe, danach kann die nächste folgen.'],
    } as Record<Part, [string, string]>,
  },
  en: {
    title: 'Taking a CSS rule apart', task: 'Matching colours mark the same kind of part. Tap each colour.', empty: 'A rule has five kinds of parts.', pattern: 'The pattern for every rule', example: 'Example',
    words: ['selector', 'property', 'value', '.arrow'],
    parts: {
      selector: ['Selector', 'The selector decides which elements the rule applies to. Here, that’s every element with the class arrow.'],
      braces: ['Curly braces', 'Everything that belongs to the rule goes between { and }. Remember the closing brace at the end.'],
      property: ['Property', 'The property is what you want to change, such as the background colour (background) or the rounded corners (border-radius).'],
      value: ['Value', 'The value is what you change it to. Sizes usually need a unit, such as px or %.'],
      marks: ['Colon and semicolon', 'The colon separates the property from its value. The semicolon ends the declaration, so you can add another one after it.'],
    } as Record<Part, [string, string]>,
  },
}[props.lang]
const COLORS: Record<Part, string> = { selector: '#ffcb3d', braces: '#ffa9c6', property: '#c9b3ff', value: '#8fdcaa', marks: '#8fd0ff' }

const line = (property: string, value: string): [Part, string][] => [['property', property], ['marks', ':'], ['value', value], ['marks', ';']]
const rule = (selector: string, ...lines: [Part, string][][]) => [[['selector', selector], ['braces', '{']] as [Part, string][], ...lines, [['braces', '}']] as [Part, string][]]
const [selector, property, value, name] = t.words
const BLOCKS = [
  { title: t.pattern, lines: rule(selector, line(property, value), line(property, value)) },
  { title: t.example, lines: rule(name, line('background', 'tomato'), line('border-radius', '50%')) },
]

const open = ref<Part>()
const seen = ref(new Set<Part>())
const info = computed(() => (open.value ? t.parts[open.value] : null))
function show(part: Part) {
  open.value = part
  seen.value.add(part)
  sound.tap()
  if (seen.value.size === Object.keys(COLORS).length) complete()
}
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="grid gap-4 md:grid-cols-2">
      <div v-for="b in BLOCKS" :key="b.title" class="rounded-2xl bg-night p-4 sm:p-5">
        <p class="font-semibold text-white">{{ b.title }}</p>
        <div v-for="(parts, row) in b.lines" :key="row" class="mt-2 flex gap-1" :class="row && row < b.lines.length - 1 && 'pl-5 sm:pl-8'">
          <button v-for="([part, text], i) in parts" :key="i" type="button" class="min-h-10 min-w-7 rounded-lg px-1.5 font-mono font-bold text-ink sm:px-2.5 sm:text-lg" :class="open === part && 'ring-3 ring-white'" :style="{ background: COLORS[part] }" :aria-label="`${text} (${t.parts[part][0]})`" :aria-pressed="open === part" @click="show(part)">{{ text }}</button>
        </div>
      </div>
    </div>
    <div class="mt-4 min-h-32 rounded-2xl p-5 transition-colors duration-300" :style="{ background: open ? COLORS[open] : 'white' }" aria-live="polite"><template v-if="info"><h4 class="font-display text-xl font-bold">{{ info[0] }}</h4><p class="mt-1 max-w-2xl">{{ info[1] }}</p></template><p v-else>{{ t.empty }}</p></div>
  </WidgetFrame>
</template>
