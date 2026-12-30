import { open, load, browser } from './lib.mjs'
const sheet = async (name, imgs, w, cols) => { const s = await browser.newPage({ viewport: { width: w * cols, height: 100 } }); await s.setContent('<body style="margin:0;display:flex;flex-wrap:wrap">' + imgs.map((i) => `<img width=${w} src="data:image/png;base64,${i}">`).join('')); await s.screenshot({ path: name, fullPage: true }); await s.close() }
const snap = async (p) => (await p.screenshot()).toString('base64')
const c = await open(load('finished/de'), 700, 540); let im = []
await c.click('#feed'); await c.waitForTimeout(250); im.push(await snap(c)); await c.waitForTimeout(500); im.push(await snap(c)); await c.waitForTimeout(700); im.push(await snap(c))
await c.click('#play'); await c.waitForTimeout(300); im.push(await snap(c)); await c.waitForTimeout(900)
await c.click('#spin'); await c.waitForTimeout(450); im.push(await snap(c)); await c.waitForTimeout(900)
await c.mouse.move(300, 300); for (let i = 0; i < 30; i++) { await c.mouse.move(300 + (i % 2) * 90, 290, { steps: 4 }); await c.waitForTimeout(12) } await c.waitForTimeout(250); im.push(await snap(c)); await c.waitForTimeout(1500)
await c.mouse.click(350, 430); await c.waitForTimeout(150); im.push(await snap(c))
for (let i = 0; i < 7; i++) await c.mouse.click(350, 270); await c.waitForTimeout(400); im.push(await snap(c)); await c.waitForTimeout(2200)
await c.click('#rain'); for (const x of [200, 500, 350]) { await c.mouse.move(x, 300); await c.waitForTimeout(1400); im.push(await snap(c)) }
await sheet('play1.png', im, 460, 3)
// play the rain well: chase the lowest snack, desktop and touch-size
for (const [w, h] of [[700, 540], [340, 480]]) {
  const p = await open(load('finished/en'), w, h, 'en'); await p.click('#rain'); let mid
  for (let i = 0; i < 160; i++) { const x = await p.evaluate(() => { const f = [...document.querySelectorAll('.falling')].map((e) => e.getBoundingClientRect()).sort((a, b) => b.top - a.top)[0]; return f ? f.left + f.width / 2 : null }); if (x != null) await p.mouse.move(x, h / 2); await p.waitForTimeout(70); if (i == 50) mid = await snap(p) }
  console.log(w, await p.textContent('.bubble')); await sheet(`rain-${w}.png`, [mid, await snap(p)], w, 2)
}
// keyboard only
const k = await open(load('finished/de'), 700, 540); await k.keyboard.press('Tab'); await k.keyboard.press('Enter'); console.log('poke by key:', await k.textContent('.bubble'))
await k.focus('#rain'); await k.keyboard.press('Enter'); await k.keyboard.down('ArrowRight'); await k.waitForTimeout(900); console.log('moved', await k.evaluate(() => document.querySelector('.pet').style.translate))
await browser.close()
