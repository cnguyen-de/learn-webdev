// node play.mjs <starter|finished> <w> <h> <tag> [maxSeconds]
import { chromium } from '/Users/chi/Coding/Private/learn-web/node_modules/playwright/index.mjs'
import { buildPreview } from '/Users/chi/Coding/Private/learn-web/src/lib/runner.ts'
import { readFileSync as r } from 'node:fs'
const [,, ver, w, h, tag, secs = '25', lang = 'de'] = process.argv
const root = '/Users/chi/Coding/Private/learn-web/src/projects/runner/'
const out = new URL('./', import.meta.url).pathname
const doc = buildPreview({ html: r(root+ver+'/'+lang+'/index.html','utf8'), css: r(root+ver+'/'+lang+'/style.css','utf8'), js: r(root+ver+'/'+lang+'/script.js','utf8') }, { js: r(root+'engine.js','utf8'), css: r(root+'engine.css','utf8') }, lang)
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 2 })
p.on('pageerror', e => console.log('PAGEERR', e.message))
await p.setContent(doc); await p.waitForTimeout(700)
await p.screenshot({ path: `${out}${tag}-0start.png` })
await p.keyboard.press(' ')
const t0 = Date.now(); let shots = 0, nextShot = 2500, jumps = 0, aired = false, frames = 0
await p.evaluate(() => { window.__f = 0; const f = () => { window.__f++; requestAnimationFrame(f) }; f() })
while (Date.now() - t0 < secs * 1000) {
  const s = await p.evaluate(() => { const l = heist.look(); return { ...l, run: heist.running } })
  if (!s.run) break
  const front = s.heroX + 124 * .76, o = s.things.filter(t => t.x + t.w > s.heroX + 40).sort((a, b) => a.x - b.x)[0]
  if (o && s.y === 0 && o.x - front < s.speed * 9 && Date.now() - t0 < secs * 1000 - 4000) { await p.keyboard.press(' '); jumps++; if (shots < 4 && jumps % 3 === 1) { await p.waitForTimeout(190); await p.screenshot({ path: `${out}${tag}-1jump${shots++}.png` }) } }
  if (Date.now() - t0 > nextShot) { nextShot += 7000; await p.screenshot({ path: `${out}${tag}-2run${Math.round(nextShot/7000)}.png` }) }
  await p.waitForTimeout(12)
}
console.log('survived', ((Date.now() - t0) / 1000).toFixed(1), 's jumps', jumps, 'score', await p.textContent('#score'), 'fps', ((await p.evaluate(() => __f)) / ((Date.now() - t0) / 1000)).toFixed(0), 'speed', await p.evaluate(() => speed))
await p.waitForTimeout(350); await p.screenshot({ path: `${out}${tag}-3crash.png` })
await p.waitForTimeout(1100); await p.screenshot({ path: `${out}${tag}-4over.png` })
await b.close()
