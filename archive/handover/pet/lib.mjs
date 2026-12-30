import { chromium } from '/Users/chi/Coding/Private/learn-web/node_modules/playwright/index.mjs'
import { readFileSync } from 'node:fs'
import { buildPreview } from '/Users/chi/Coding/Private/learn-web/src/lib/runner.ts'
const P = '/Users/chi/Coding/Private/learn-web/src/projects/pet/'
export const r = (f) => readFileSync(P + f, 'utf8')
export const load = (v) => ({ html: r(v + '/index.html'), css: r(v + '/style.css'), js: r(v + '/script.js') })
export const browser = await chromium.launch()
export async function open(code, w, h, lang = 'de', opts = {}) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, ...opts })
  page.on('pageerror', (e) => console.log('ERR', e.message)); page.on('console', (m) => m.type() == 'error' && console.log('CON', m.text()))
  await page.setContent(buildPreview(code, { js: r('engine.js'), css: r('engine.css') }, lang))
  await page.waitForTimeout(500)
  return page
}
