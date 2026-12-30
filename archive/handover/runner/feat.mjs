import { chromium } from '/Users/chi/Coding/Private/learn-web/node_modules/playwright/index.mjs'
import { buildPreview } from '/Users/chi/Coding/Private/learn-web/src/lib/runner.ts'
import { readFileSync as r } from 'node:fs'
const root = '/Users/chi/Coding/Private/learn-web/src/projects/runner/'
const engine = { js: r(root+'engine.js','utf8'), css: r(root+'engine.css','utf8') }
const code = (v) => ({ html: r(root+v+'/index.html','utf8'), css: r(root+v+'/style.css','utf8'), js: r(root+v+'/script.js','utf8') })
const b = await chromium.launch()
async function open(c, w, h, lang, touch) { const x = await b.newContext({ viewport: { width: w, height: h }, hasTouch: !!touch, deviceScaleFactor: 2 }); const p = await x.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); await p.setContent(buildPreview(c, engine, lang)); await p.waitForTimeout(400); return p }
// cast parade
{ const c = code('starter/en'); c.html = c.html.replace(/<div class="(obstacle|snack)[^>]*><\/div>\s*/g, '').replace('id="props" hidden>', 'id="props" hidden>' + ['cat','antenna','pigeon','robot'].map(n => `<div class="obstacle ${n}"></div>`).join('') + ['fish','dumpling','pizza','taco'].map(n => `<div class="snack ${n}"></div>`).join(''))
  c.js = c.js.replace('stopRunning()', 'if (score < 999) return')
  const p = await open(c, 700, 540, 'en'); await p.mouse.click(350, 235); console.log('click start', await p.evaluate(() => heist.running))
  for (let i = 0; i < 4; i++) { await p.waitForTimeout(2600); await p.screenshot({ path: `x-cast${i}.png` }) } }
// phone, touch, finished, crash twice
{ const p = await open(code('finished/en'), 340, 480, 'en', true); await p.screenshot({ path: 'x-p0.png' })
  const bt = await p.locator('#start button').boundingBox(); await p.touchscreen.tap(bt.x + 20, bt.y + 20); await p.waitForTimeout(500)
  await p.touchscreen.tap(200, 300); await p.waitForTimeout(260); await p.touchscreen.tap(200, 300); await p.waitForTimeout(130); await p.screenshot({ path: 'x-p1.png' }); console.log('leaps', await p.evaluate(() => heist.leaps))
  await p.waitForTimeout(6000); console.log('running?', await p.evaluate(() => heist.running)); await p.waitForTimeout(900); await p.screenshot({ path: 'x-p2.png' })
  await p.touchscreen.tap(20, 460); await p.waitForTimeout(100); const o = await p.locator('#over button').boundingBox(); await p.touchscreen.tap(o.x + 30, o.y + 20); await p.waitForTimeout(300); console.log('restarted', await p.evaluate(() => heist.running), 'fits', o.y + o.height) }
// silly numbers
{ const c = code('starter/de'); c.js = c.js.replace('jumpPower = 15', 'jumpPower = 45').replace('startSpeed = 5', 'startSpeed = 18'); c.css = c.css.replace('width: 124px', 'width: 260px')
  const p = await open(c, 760, 640, 'de'); await p.keyboard.press('Enter'); await p.waitForTimeout(500); await p.screenshot({ path: 'x-silly.png' }); await p.keyboard.press(' '); await p.waitForTimeout(3000); console.log('silly ok', await p.evaluate(() => heist.look().things.length)) }
// friendly errors
for (const lang of ['de', 'en']) { const c = code('starter/' + lang); c.js = c.js.replace("playSound('jump')", "playSound('pups')"); const p = await open(c, 700, 540, lang); await p.keyboard.press(' '); await p.keyboard.press(' '); await p.waitForTimeout(100)
  c.html = c.html.replace('<div id="hero"></div>', ''); await open(c, 700, 540, lang) }
await b.close()
