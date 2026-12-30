import { open, load, browser } from './lib.mjs'
const c = await open(load('finished/de'), 700, 540); await c.waitForTimeout(300); await c.click('#sleep'); await c.waitForTimeout(3600); await c.screenshot({ path: 'f-700n.png' })
// face sheet
const f = await open(load('starter/de'), 700, 540); await f.waitForTimeout(4000)
const { writeFileSync } = await import('node:fs'); const im = []
for (const n of ['calm', 'happy', 'sad', 'angry', 'sleepy', 'surprised', 'love', 'joy', 'boop']) {
  await f.evaluate((n) => { const p = document.querySelector('.pet'); if (['joy','boop'].includes(n)) p.dataset.look = n; else face(n) }, n)
  await f.waitForTimeout(450); im.push((await f.screenshot({ clip: { x: 215, y: 215, width: 270, height: 280 } })).toString('base64'))
}
const s = await browser.newPage({ viewport: { width: 1000, height: 640 } }); await s.setContent('<body style="margin:0">' + im.map((i) => `<img width=199 src="data:image/png;base64,${i}">`).join('')); await s.screenshot({ path: 'faces.png' })
await browser.close()
