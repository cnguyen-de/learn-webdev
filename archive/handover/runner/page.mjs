import { chromium } from '/Users/chi/Coding/Private/learn-web/node_modules/playwright/index.mjs'
import { buildPreview } from '/Users/chi/Coding/Private/learn-web/src/lib/runner.ts'
import { readFileSync as r } from 'node:fs'
const root = '/Users/chi/Coding/Private/learn-web/src/projects/runner/'
const b = await chromium.launch()
{ const p = await b.newPage({ viewport: { width: 700, height: 540 }, deviceScaleFactor: 2 }); const v = root + 'finished/de/'
  const html = r(v+'index.html','utf8').replace(/<div class="obstacle (chimney|flowerpot|pigeon)"><\/div>/g, '')
  await p.setContent(buildPreview({ html, css: r(v+'style.css','utf8'), js: r(v+'script.js','utf8') }, { js: r(root+'engine.js','utf8'), css: r(root+'engine.css','utf8') }, 'de'))
  await p.waitForTimeout(300); await p.keyboard.press(' '); await p.evaluate(() => { for (let i = 0; i < 9; i++) heist.feed('donut') })
  for (let i = 0; i < 400; i++) { const s = await p.evaluate(() => heist.look()); const o = s.things.find(t => t.x > s.heroX); if (o && o.x < s.heroX + 175) break; await p.waitForTimeout(10) }
  await p.screenshot({ path: 'cat1.png' }); await p.keyboard.press(' '); await p.waitForTimeout(200); await p.screenshot({ path: 'cat2.png' }) }
for (const [url, name, w] of [['projects/runner', 'page-de', 1280], ['en/projects/runner', 'page-en', 390]]) {
  const p = await b.newPage({ viewport: { width: w, height: 1000 } }); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log('CON', m.text()))
  await p.goto('http://localhost:4321/' + url); await p.waitForSelector('.cm-content', { timeout: 30000 }); await p.waitForTimeout(1500)
  if (w > 1000) { await p.locator('.cm-content').click(); const t = r(root + 'finished/de/style.css', 'utf8'); await p.locator('.cm-content').fill(t); await p.getByRole('button', { name: /prüf|check/i }).first().click(); await p.waitForTimeout(1500); console.log(await p.getByRole('status').first().textContent())
    const f = p.frameLocator('iframe'); await f.locator('#start button').click(); await p.waitForTimeout(1500) }
  await p.screenshot({ path: name + '.png', fullPage: true }) }
await b.close()
