/**
 * Checks that the lesson exercises accept right solutions and reject wrong ones, in both languages.
 * Usage: node tests/playgrounds.mjs   (needs no server)
 */
import { chromium } from 'playwright'
import { playgrounds } from '../src/lib/playgrounds.ts'
import { buildPreview } from '../src/lib/runner.ts'

const like = (start, body) => `let likes = ${start}, liked = false
const button = document.querySelector('#like'), count = document.querySelector('#count'), message = document.querySelector('#message')
const before = message.textContent
count.textContent = likes
button.addEventListener('click', () => { liked = !liked; likes += liked ? 1 : -1; count.textContent = likes; ${body} })`
const link = '<a href="#">x</a>'
const CASES = {
  html: [
    ['starter', {}, '000'],
    ['right solution', { html: `<h1>Mia</h1><ul>${`<li>${link}</li>`.repeat(3)}</ul><section><h2>a</h2><p>b</p></section>` }, '111'],
    ['one link in nested items, section on top', { html: `<section><h2>a</h2><p>b</p></section><h1>Mia</h1><ul><li><ul><li><ul><li>${link}</li></ul></li></ul></li></ul>` }, '100'],
  ],
  js: [
    ['starter', {}, '000'],
    ['right solution', { js: like(128, "button.classList.toggle('liked', liked); message.textContent = liked ? 'Yes' : before") }, '111'],
    ['starts at 0', { js: like(0, "button.classList.toggle('liked', liked)") }, '010'],
    ['message keeps growing', { js: like(128, "message.textContent += '!'") }, '100'],
  ],
}
const browser = await chromium.launch()
let failed = 0
for (const [lesson, cases] of Object.entries(CASES)) {
  for (const lang of ['de', 'en']) {
    const { start, goals } = playgrounds[lesson][lang]
    for (const [name, code, want] of cases) {
      const page = await browser.newPage()
      await page.setContent(buildPreview({ html: '', css: '', js: '', ...start, ...code }))
      const got = (await page.evaluate((checks) => checks.map((c) => { try { return +!!new Function(c)() } catch { return 0 } }), goals.map((g) => g.check))).join('')
      await page.close()
      if (got !== want) failed++
      console.log(`${got === want ? 'ok  ' : 'FAIL'} ${lesson}/${lang}: ${name} (${got}${got === want ? '' : `, expected ${want}`})`)
    }
  }
}
await browser.close()
process.exit(failed ? 1 : 0)
