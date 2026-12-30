<script setup lang="ts">
import { computed, reactive, watch } from 'vue'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import AnimalHead from '~/components/animals/AnimalHead.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('css', 'box')
const t = {
  de: { title: 'Mika im Karton', task: 'Mika hat drei Wünsche. Schieb die Regler, bis alle erfüllt sind.', padding: 'Kissen innen', border: 'Dicke vom Karton', margin: 'Abstand nach außen', wishes: ['Mindestens 30px weiches Kissen', 'Ein Karton, genau 10px dick', 'Mindestens 40px Abstand zum schnarchenden Bären'] },
  en: { title: 'Mika in a box', task: 'Mika has three wishes. Move the sliders until all of them come true.', padding: 'Cushion inside', border: 'Thickness of the box', margin: 'Distance to others', wishes: ['At least 30px of soft cushion', 'A box that is exactly 10px thick', 'At least 40px away from the snoring bear'] },
}[props.lang]
const box = reactive({ padding: 0, border: 2, margin: 0 })
const SLIDERS = [
  { key: 'padding' as const, max: 50, color: '#8fdcaa' },
  { key: 'border' as const, max: 20, color: '#d79a5b' },
  { key: 'margin' as const, max: 60, color: '#ffcb3d' },
]
const wishes = computed(() => [box.padding >= 30, box.border === 10, box.margin >= 40].map((ok, i) => ({ ok, text: t.wishes[i] })))
const happy = computed(() => wishes.value.every((w) => w.ok))
watch(happy, (ok) => ok && complete())
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="grid gap-6 md:grid-cols-[1.25fr_1fr]">
      <div class="flex min-h-80 items-center justify-center overflow-hidden rounded-3xl bg-white p-2">
        <div class="bg-[repeating-linear-gradient(45deg,#ffcb3d_0_8px,#ffe08a_8px_16px)]" :style="{ padding: `${box.margin}px` }">
          <div class="border-solid border-[#c58446] bg-[#8fdcaa]" :style="{ padding: `${box.padding}px`, borderWidth: `${box.border}px` }">
            <AnimalHead kind="cat" :mood="happy ? 'wow' : box.padding < 10 ? 'sad' : 'happy'" class="w-20 bg-white pt-2 sm:w-24" />
          </div>
        </div>
        <AnimalHead kind="bear" mood="sleep" class="w-20 shrink-0 sm:w-24" />
      </div>
      <div>
        <label v-for="s in SLIDERS" :key="s.key" class="mb-3 block">
          <span class="flex items-center gap-2"><i class="size-4 rounded" :style="{ background: s.color }" /><code class="font-mono font-bold">{{ s.key }}: {{ box[s.key] }}px</code></span>
          <span class="text-[0.95rem] text-ink-soft">{{ t[s.key] }}</span>
          <input v-model.number="box[s.key]" type="range" min="0" :max="s.max" />
        </label>
        <ul class="mt-3 grid gap-2">
          <li v-for="w in wishes" :key="w.text" class="flex gap-3"><span class="grid size-6 shrink-0 place-items-center rounded-lg text-sm font-bold" :class="w.ok ? 'bg-leaf text-white' : 'bg-white'">{{ w.ok ? '✓' : '' }}</span>{{ w.text }}</li>
        </ul>
      </div>
    </div>
  </WidgetFrame>
</template>
