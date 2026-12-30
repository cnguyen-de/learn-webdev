/**
 * Checks that the lesson exercises accept right solutions and reject wrong ones, in both languages.
 * Usage: node tests/playgrounds.mjs   (needs no server)
 */
import { chromium } from 'playwright'
import { playgrounds } from '../src/lib/playgrounds.ts'
import { buildPreview } from '../src/lib/runner.ts'
import { codeSteps, STEP_ENGINE } from '../src/lib/codeSteps.ts'
import { traces } from '../src/lib/traces.ts'
import { checkHtml } from '../src/lib/htmlCheck.ts'
import { readFile } from 'node:fs/promises'
import { stripTypeScriptTypes } from 'node:module'

const vote = (start, body) => `let votes = ${start}, voted = false
const button = document.querySelector('#vote'), count = document.querySelector('#count'), message = document.querySelector('#message')
const before = message.textContent
count.textContent = votes
button.addEventListener('click', () => { voted = !voted; votes += voted ? 1 : -1; count.textContent = votes; ${body} })`
const item = (s) => `<li>${s}</li>`
/** `KEY` stands for the class name, which differs between the languages. */
const packed = (css) => ({ css: `body { background: lightblue } li { padding: 10px; background: white } ${css}` })
const CASES = {
  box: [
    ['starter', {}, '00000'],
    ['right solution', { ...packed('.KEY { background: gold } button { border-radius: 50% }'), html: '<ul><li class="KEY">a</li><li class="KEY">b</li><li>c</li></ul><button>x</button>' }, '11111'],
    ['class without a dot, padding on two sides, same colour as the page', { css: 'body { background: pink } li { padding: 0 10px; background: pink } KEY { background: gold }' }, '10000'],
  ],
  html: [
    ['starter', {}, '0000'],
    ['right solution', { html: `<h1>Hamburg</h1><img src="/img/city.svg" alt="City"><ul>${['a', 'b', 'c'].map(item).join('')}</ul><a href="https://www.google.com">Go</a>` }, '1111'],
    ['no alt text, same item three times, link without address', { html: `<h1>Hamburg</h1><img src="/img/city.svg"><ul>${item('a').repeat(3)}</ul><a>Go</a>` }, '1000'],
  ],
  dom: [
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
      await page.setContent(buildPreview(JSON.parse(JSON.stringify({ html: '', css: '', js: '', ...start, ...code }).replaceAll('KEY', lang === 'de' ? 'wichtig' : 'important'))))
      const got = (await page.evaluate((checks) => checks.map((c) => { try { return +!!new Function(c)() } catch { return 0 } }), goals.map((g) => g.check))).join('')
      await page.close()
      if (got !== want) failed++
      console.log(`${got === want ? 'ok  ' : 'FAIL'} ${lesson}/${lang}: ${name} (${got}${got === want ? '' : `, expected ${want}`})`)
    }
  }
}

/** Every coding step: its solution passes, its starting code does not. */
let stepCount = 0
for (const [id, byLang] of Object.entries(codeSteps)) for (const [lang, { page: base, steps }] of Object.entries(byLang)) for (const [i, step] of steps.entries()) {
  for (const [js, want] of [[step.start, false], [step.solution, true]]) {
    const page = await browser.newPage()
    const code = { html: '', css: '', ...base, js }
    await page.setContent(buildPreview(code, STEP_ENGINE))
    const got = await page.evaluate(([check, c]) => { try { return !!new Function('code', check)(c) } catch { return false } }, [step.check, code])
    await page.close()
    stepCount++
    if (got !== want) { failed++; console.log(`FAIL step ${id}/${lang} ${i + 1}: ${want ? 'solution rejected' : 'starting code accepted'}`) }
  }
}
console.log(`${stepCount} coding step cases`)

/** The line-by-line programs: following the steps must give what the program really logs. */
for (const byLang of Object.values(traces)) for (const { programs } of Object.values(byLang)) for (const { code, steps } of programs) {
  const names = Object.keys(steps.at(-1).vars), logs = []
  const values = new Function('console', `${code}\nreturn [${names.join()}]`)({ log: (x) => logs.push(String(x)) })
  const shown = Object.values(steps.at(-1).vars).join(), real = values.map((v) => (typeof v === 'string' ? `'${v}'` : String(v))).join()
  if (shown !== real || steps.flatMap((s) => s.out ?? []).join() !== logs.join()) { failed++; console.log(`FAIL trace: ${shown} instead of ${real}, console ${logs}`) }
}

/** Broken CSS and the line plus a word of the message it should lead to. An empty message means: no complaint. */
const CSS_CASES = [
  ['', ''], ['/* a { */\nli {\n  color: red;\n  background: url(data:image/png;base64,a{b)\n}\n', ''],
  ['@import "a.css";\n@media (max-width: 400px) {\n  li { margin: 0 }\n}\n@keyframes hop {\n  50% { transform: none }\n}', ''],
  ['a:hover, li > p { --gap: 4px; padding: var(--gap) !important; content: "}" }', ''], ['li { margin: 0; line-height: 1.5; }', ''],
  ['li {\n  color: red;\n\np {\n  color: blue;\n}', '1 still open'], ['li {\n  color: red;', '1 still open'], ['li { color: red; }\n}', '2 too many'],
  ['{ color: red }', '1 selector before'], ['..a { color: red }', '1 valid selector'], ['important { color: red }', '1 class .important'],
  ['li { color: red }\n.a', '2 missing after'], ['color: red;', '1 outside'], ['li {\n  color = red;\n}', '2 instead of ='], ['li {\n  color red;\n}', '2 needs a colon'],
  ['li {\n  color = red;\n  margin: 0;\n}', '2 instead of ='], ['li {\n  color red\n  margin: 0;\n}', '2 needs a colon'],
  ['li {\n  color: red\n  margin: 0;\n}', '2 semicolon'], ['li {\n  color:;\n}', '2 value after'], ['li {\n  colr: red;\n}', '2 no property'],
  ['li {\n  padding: 10;\n}', '2 10px'], ['li {\n  color: tomatoe;\n}', '2 valid value'],
]
for (const lang of ['de', 'en']) for (const p of [playgrounds.box, playgrounds.html, playgrounds.dom]) CSS_CASES.push([p[lang].start.css, ''])
const lab = await browser.newPage()
await lab.addScriptTag({ content: stripTypeScriptTypes(await readFile(new URL('../src/lib/cssCheck.ts', import.meta.url), 'utf8')).replace(/^import.*$/gm, '').replace('export ', '') })
for (const [css, want] of CSS_CASES) {
  const p = await lab.evaluate((text) => checkCss(text, 'en'), css)
  const [line, ...words] = want.split(' ')
  const ok = want ? p?.line === +line && p.text.includes(words.join(' ')) : !p
  if (!ok) failed++
  if (!ok) console.log(`FAIL css ${JSON.stringify(css.slice(0, 60))}: ${JSON.stringify(p)}, expected ${want || 'nothing'}`)
}
console.log(`${CSS_CASES.length} CSS checker cases`)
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
for (const lang of ['de', 'en']) for (const p of [playgrounds.box, playgrounds.html, playgrounds.dom]) HTML.push([p[lang].start.html, ''])
for (const [html, want] of HTML) {
  const p = checkHtml(html, 'en')
  const [line, ...words] = want.split(' ')
  const ok = want ? p?.line === +line && p.text.includes(words.join(' ')) : !p
  if (!ok) failed++
  if (!ok) console.log('FAIL html check:', JSON.stringify(html.slice(0, 80)), '→', p, 'expected', want || 'no complaint')
}
console.log(`html checker: ${HTML.length} cases`)
process.exit(failed ? 1 : 0)
