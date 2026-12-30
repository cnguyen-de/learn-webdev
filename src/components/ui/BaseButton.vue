<script setup lang="ts">
withDefaults(defineProps<{ variant?: 'solid' | 'tone' | 'quiet'; size?: 'sm' | 'md'; href?: string }>(), {
  variant: 'solid',
  size: 'md',
})
const variants = {
  solid: 'bg-ink text-white hover:bg-[#3a3346]',
  tone: 'bg-tone text-ink hover:brightness-95',
  quiet: 'bg-white text-ink ring-1 ring-inset ring-ink/20 hover:bg-[#e6e3ec]',
}
const sizes = { sm: 'min-h-10 px-4 text-[0.95rem]', md: 'min-h-12 px-6 text-[1.0625rem]' }
</script>

<template>
  <component
    :is="href ? 'a' : 'button'"
    :href="href"
    :type="href ? undefined : 'button'"
    class="inline-flex items-center justify-center gap-2 rounded-xl font-sans font-semibold transition-[scale,background-color,filter] duration-150 select-none enabled:active:scale-97 disabled:opacity-40"
    :class="[variants[variant], sizes[size]]"
  >
    <slot />
  </component>
</template>
