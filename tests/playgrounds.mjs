/**
 * Checks that the lesson exercises accept right solutions and reject wrong ones, in both languages.
 * Usage: node tests/playgrounds.mjs   (needs no server)
 */
import { chromium } from 'playwright'
import { playgrounds } from '../src/lib/playgrounds.ts'
import { buildPreview } from '../src/lib/runner.ts'
import { checkHtml } from '../src/lib/htmlCheck.ts'
import { readFile } from 'node:fs/promises'

const vote = (start, body) => `let votes = ${start}, voted = false
const button = document.querySelector('#vote'), count = document.querySelector('#count'), message = document.querySelector('#message')
const before = message.textContent
count.textContent = votes
button.addEventListener('click', () => { voted = !voted; votes += voted ? 1 : -1; count.textContent = votes; ${body} })`
const item = (s) => `<li>${s}</li>`
const CASES = {
  html: [
    ['starter', {}, '0000'],
    ['right solution', { html: `<h1>Hamburg</h1><img src="/img/city.svg" alt="City"><ul>${['a', 'b', 'c'].map(item).join('')}</ul><a href="https://www.google.com">Go</a>` }, '1111'],
    ['no alt text, same item three times, link without address', { html: `<h1>Hamburg</h1><img src="/img/city.svg"><ul>${item('a').repeat(3)}</ul><a>Go</a>` }, '1000'],
  ],
  js: [
    ['starter', {}, '000'],
    ['right solution', { js: vote(12, "button.classList.toggle('voted', voted); message.textContent = voted ? 'Yes' : before") }, '111'],
    ['starts at 0', { js: vote(0, "button.classList.toggle('voted', voted)") }, '010'],
    ['message keeps growing', { js: vote(12, "message.textContent += '!'") }, '100'],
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

/** Broken HTML and the line plus a word of the message it should lead to. An empty message means: no complaint. */
const HTML = [
  ['<h1>Hi</h1>\n<p>a <strong>b</strong><br>c</p>\n<img src="a.svg" alt="x > y">\n<ul>\n  <li><a href="#">x</a></li>\n</ul>\n<!-- <p> -->', ''],
  ['<p>3 < 4 and 5 > 2</p>', ''], ['<IMG src="a"/><hr />', ''], ['<li>a</li>', '1 belongs in a list'],
  ['<ul>\n<li>a</li>\n<section><h2>x</h2></section>\n</ul>', '3 can’t go directly inside <ul>'], ['<ul>\nText</ul>', '2 Text can’t go'],
  ['<p>open', '1 Add </p>'], ['<h1>a<h1>', '1 slash missing in </h1>'], ['<img src="a"></img>', '1 Delete </img>'], ['<br></br>', '1 Delete </br>'],
  ['<p><strong>a</p></strong>', '1 Put </strong> before </p>'], ['<p>a</p></section>', '1 no opening <section>'], ['<p>a\n<ul><li>b</li></ul></p>', '2 can’t go inside <p>'],
  ['<setcion>a</setcion>', '1 mean <section>'], ['<imge src="a">', '1 mean <img>'], ['<a href="x>y</a>', '1 quotation mark'], ['<a href=x">y</a>', '1 quotation mark'],
  ['<h1\n<p>a</p>', '1 missing its closing >'], ['< p>a</p>', '1 space'], ['<a href="#"><button>x</button></a>', '1 can’t go inside <a>'], ['<!-- a', '1 -->'],
]
const files = ['starter', 'finished'].flatMap((v) => ['de', 'en'].map((l) => `src/projects/band/${v}/${l}/index.html`))
for (const f of files) HTML.push([await readFile(new URL(`../${f}`, import.meta.url), 'utf8').catch(() => ''), ''])
for (const lang of ['de', 'en']) for (const p of [playgrounds.html, playgrounds.js]) HTML.push([p[lang].start.html, ''])
for (const [html, want] of HTML) {
  const p = checkHtml(html, 'en')
  const [line, ...words] = want.split(' ')
  const ok = want ? p?.line === +line && p.text.includes(words.join(' ')) : !p
  if (!ok) failed++
  if (!ok) console.log('FAIL html check:', JSON.stringify(html.slice(0, 80)), '→', p, 'expected', want || 'no complaint')
}
console.log(`html checker: ${HTML.length} cases`)
process.exit(failed ? 1 : 0)
