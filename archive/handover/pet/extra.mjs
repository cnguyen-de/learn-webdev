import { open, load, browser } from './lib.mjs'
// touch: stroke, catch; reduced motion; odd student edits
const t = await open(load('finished/de'), 360, 520, 'de', { hasTouch: true, isMobile: true })
await t.tap('.pet'); console.log('tap:', await t.textContent('.bubble'))
await t.tap('#rain'); await t.waitForTimeout(500)
const cdp = await t.context().newCDPSession(t)
await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 100, y: 300 }] })
for (let x = 100; x < 330; x += 15) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: 300 }] }); await t.waitForTimeout(30) }
await t.waitForTimeout(300); console.log('touch drag moved', await t.evaluate(() => document.querySelector('.pet').style.translate))
console.log('scrolls', await t.evaluate(() => [document.documentElement.scrollHeight - innerHeight, document.documentElement.scrollWidth - innerWidth]))
const q = await open(load('finished/de'), 700, 540, 'de', { reducedMotion: 'reduce' }); await q.click('#spin'); console.log('reduced ok')
const s = load('starter/de')
s.html = s.html.replace('<div class="thing plant"></div>', '<div class="thing cactus"></div><div class="thing guitar"></div><div class="thing wurst"></div><div class="thing pc">🎸</div>').replace('<div class="head">', '<div class="head two"></div><div class="head"><div class="hat propeller"></div>')
s.css += '.two{left:-60%} .cactus{left:4%} .guitar{left:22%} .wurst{left:60%} .pc{left:88%;bottom:5%}'; s.js = s.js.replace("eat('cookie')", "eat('🥨')")
const o = await open(s, 760, 640); await o.click('#feed'); await o.waitForTimeout(300); await o.screenshot({ path: 'odd.png' })
await browser.close()
