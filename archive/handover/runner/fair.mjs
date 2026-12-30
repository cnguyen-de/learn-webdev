// Simulates runs tick by tick: is every pattern survivable, and how forgiving is the timing?
import { chromium } from '/Users/chi/Coding/Private/learn-web/node_modules/playwright/index.mjs'
import { buildPreview } from '/Users/chi/Coding/Private/learn-web/src/lib/runner.ts'
import { readFileSync as r } from 'node:fs'
const root = '/Users/chi/Coding/Private/learn-web/src/projects/runner/'
const engine = { js: r(root+'engine.js','utf8'), css: r(root+'engine.css','utf8') }
const b = await chromium.launch()
for (const v of ['starter/de', 'finished/de']) for (const [w, h] of [[700, 540], [340, 480]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } })
  await p.setContent(buildPreview({ html: r(root+v+'/index.html','utf8'), css: r(root+v+'/style.css','utf8'), js: r(root+v+'/script.js','utf8') }, engine, 'de'))
  for (const wobble of [0, 5, 9]) console.log(v, w, 'timing error +-' + wobble + ' ticks', await p.evaluate((wobble) => {
    const out = []
    for (let g = 0; g < 8; g++) {
      ;(document.querySelector('#over').hidden ? document.querySelector('#start button') : document.querySelector('#over button')).click()
      gravity = 0.8 // timers do not run inside this loop
      let n = 0, aim = 12, moon = 0
      while (heist.running && n < 5400) {
        if (gravity < 0.8 && ++moon > 240) { gravity = 0.8; moon = 0 }
        const s = heist.look(), o = s.things.filter((t) => t.x + t.w > s.heroX + 54).sort((a, b) => a.x - b.x)[0]
        // best moment: middle of the jump over the middle of the thing
        if (o && s.y === 0 && (o.x + o.w / 2 - (s.heroX + 74)) / s.speed < s.power / s.gravity + aim - 12) { heist.press(); aim = 12 + (Math.random() * 2 - 1) * wobble }
        heist.step(1); n++
      }
      out.push(Math.round(n / 60) + 's/' + document.querySelector('#score').textContent)
      if (heist.running) stopRunning(), document.querySelector('#over').hidden = false
    }
    return out.join(' ')
  }, wobble))
  await p.close()
}
await b.close()
