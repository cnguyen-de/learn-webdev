<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { Lang } from '~/lib/i18n'
import { useCheckpoint } from '~/lib/checkpoint'
import { sound } from '~/lib/sound'
import WidgetFrame from '~/components/ui/WidgetFrame.vue'
import BaseButton from '~/components/ui/BaseButton.vue'
import PicnicPicture from './PicnicPicture.vue'

const props = defineProps<{ lang: Lang }>()
const { done, complete } = useCheckpoint('secure', 'packets')
const t = {
  de: { title: 'Paket-Salat', task: 'Ein Bild ist zu groß für eine Taube. Also reist es in 9 Paketen, und die kommen durcheinander an. Tippe sie in der richtigen Reihenfolge an, von 1 bis 9.', lost: 'Mist, Paket 7 ist unterwegs verloren gegangen!', ask: 'Paket 7 nochmal schicken, bitte!', wrong: 'Noch nicht dran. Welche Nummer fehlt als Nächstes?', end: 'Bild komplett! Genau so lädt dein Handy jedes Foto und jedes Video.', next: 'Als Nächstes:', again: 'Neu mischen', packet: 'Paket' },
  en: { title: 'Packet salad', task: 'One picture is too big for one pigeon. So it travels in 9 packets, and they arrive all mixed up. Tap them in the right order, 1 to 9.', lost: 'Oh no, packet 7 got lost on the way!', ask: 'Please send packet 7 again!', wrong: 'Not yet. Which number comes next?', end: 'Picture complete! This is how your phone loads every photo and every video.', next: 'Next up:', again: 'Shuffle again', packet: 'Packet' },
}[props.lang]

const ORDER = [4, 9, 2, 6, 1, 8, 3, 5]
const waiting = ref<number[]>([...ORDER])
const placed = ref(0)
const oops = ref(0)
const reached7 = computed(() => placed.value === 6 && !waiting.value.includes(7))
const finished = computed(() => placed.value === 9)
const message = computed(() => (finished.value ? t.end : reached7.value ? t.lost : oops.value ? t.wrong : `${t.next} ${placed.value + 1}`))
onMounted(() => (waiting.value = [...ORDER]))

function take(n: number) {
  if (n !== placed.value + 1) {
    oops.value = n
    sound.bad()
    setTimeout(() => (oops.value = 0), 900)
    return
  }
  placed.value = n
  waiting.value = waiting.value.filter((w) => w !== n)
  finished.value ? complete() : sound.tap()
}
function askAgain() {
  waiting.value = [7, ...waiting.value]
  sound.good()
}
function reset() {
  waiting.value = [...ORDER].sort(() => Math.random() - 0.5)
  placed.value = 0
}
</script>

<template>
  <WidgetFrame :title="t.title" :task="t.task" :done="done">
    <div class="grid items-start gap-6 md:grid-cols-2">
      <div class="relative aspect-square w-full max-w-md overflow-hidden rounded-3xl bg-white">
        <PicnicPicture class="absolute inset-0 size-full" />
        <div class="absolute inset-0 grid grid-cols-3">
          <span v-for="n in 9" :key="n" class="grid place-items-center bg-tone-mid font-display text-3xl font-bold text-tone-deep outline-2 -outline-offset-1 outline-tone-soft transition-[opacity,scale] duration-500" :class="n <= placed && 'scale-110 opacity-0'">{{ n }}</span>
        </div>
      </div>
      <div>
        <p class="min-h-14 text-lg font-semibold" role="status">{{ message }}</p>
        <div class="mt-2 grid grid-cols-3 gap-3 sm:max-w-sm">
          <button v-for="n in waiting" :key="n" type="button" class="relative aspect-square animate-pop rounded-2xl bg-[#d79a5b] font-display text-3xl font-bold shadow-[0_5px_0_#96602f] transition-transform hover:-translate-y-1" :class="oops === n && 'animate-wiggle'" :aria-label="`${t.packet} ${n}`" @click="take(n)">
            <span class="absolute inset-y-0 left-[42%] w-[16%] bg-[#f0c998]" /><span class="relative rounded-lg bg-white px-2.5">{{ n }}</span>
          </button>
        </div>
        <BaseButton v-if="reached7" class="mt-5 animate-pop" @click="askAgain">{{ t.ask }}</BaseButton>
        <BaseButton v-if="finished" class="mt-2" variant="quiet" size="sm" @click="reset">{{ t.again }}</BaseButton>
      </div>
    </div>
  </WidgetFrame>
</template>
