import { chromium } from '/Users/chi/Coding/Private/learn-web/node_modules/playwright/index.mjs'
import { starter, paste, project } from './build.mjs'
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 1000 } })
p.on('pageerror', (e) => console.log('PAGEERR', e.message)); p.on('console', (m) => m.type() == 'error' && console.log('CONSOLE', m.text()))
await p.goto('http://localhost:4321/projects/pet'); await p.waitForSelector('.cm-content', { timeout: 20000 }); await p.waitForTimeout(2500)
await p.screenshot({ path: 'studio-de.png', fullPage: true })
const frame = () => p.frameLocator('iframe')
const tab = (n) => p.locator('button', { hasText: n }).last().click()
const s = starter('de')
await tab('script.js')
const tries = [
  s.js.replace("eat('cookie')", "eat('kecks')"), s.js.replace("trick('hop')", "trick('salto')"),
  s.js + "\nface('bored')\n", s.js + "\npick('hallo')\n", s.js + "\nsound('muh')\n", s.js.replace('pick(sayings)', 'pick(sayings'), s.js.replace("'#feed'", "'#fed'"),
]
for (const t of tries) {
  await p.locator('.cm-content').fill(t); await p.getByRole('button', { name: 'Änderungen starten' }).click(); await p.waitForTimeout(900)
  if (await p.getByRole('alert').count() === 0) { await frame().locator('#feed').click(); await frame().locator('#play').click(); await p.waitForTimeout(300) }
  console.log(await p.getByRole('alert').count() ? (await p.getByRole('alert').textContent()).trim() : 'NO ALERT')
}
// solve mission 1 like a student
await p.locator('.cm-content').fill(s.js)
await tab('style.css'); await p.locator('.cm-content').fill(s.css.replace('darkcyan', 'hotpink'))
await p.getByRole('button', { name: 'Code prüfen' }).click(); await p.waitForTimeout(2500)
await p.waitForTimeout(2500); console.log('status', await p.getByRole('status').allTextContents())
await p.screenshot({ path: 'studio-solved.png' })
const m = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); await m.goto('http://localhost:4321/en/projects/pet'); await m.waitForTimeout(3000); await m.screenshot({ path: 'studio-m.png', fullPage: true })
await b.close()
