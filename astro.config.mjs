import { defineConfig } from 'astro/config'
import vue from '@astrojs/vue'
import mdx from '@astrojs/mdx'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  output: 'static',
  markdown: { shikiConfig: { theme: 'github-dark-default' } },
  integrations: [vue(), mdx()],
  vite: { plugins: [tailwindcss()] },
  devToolbar: { enabled: false },
})
