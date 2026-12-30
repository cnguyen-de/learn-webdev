import { defineConfig } from 'astro/config'
import vue from '@astrojs/vue'
import mdx from '@astrojs/mdx'
import tailwindcss from '@tailwindcss/vite'

/**
 * Dev server only: Astro blocks requests from other origins, and the sandboxed previews count as one.
 * Without this, pictures in the exercises stay empty in `pnpm dev`. The built site is not affected.
 */
const previewImages = {
  name: 'preview-images',
  configureServer: (server) => () => {
    const handle = (req, _res, next) => {
      if (/^\/img\/[\w-]+\.svg$/.test(req.url)) delete req.headers['sec-fetch-site']
      next()
    }
    server.middlewares.stack.unshift({ route: '', handle })
  },
}

export default defineConfig({
  output: 'static',
  markdown: { shikiConfig: { theme: 'github-dark-default' } },
  integrations: [vue(), mdx()],
  vite: { plugins: [tailwindcss(), previewImages] },
  devToolbar: { enabled: false },
})
