// Applies each mission's change alone (built from its solution text) and runs its check + looks for errors.
import { chromium } from '/Users/chi/Coding/Private/learn-web/node_modules/playwright/index.mjs'
import { buildPreview } from '/Users/chi/Coding/Private/learn-web/src/lib/runner.ts'
import { readFileSync as r } from 'node:fs'
const root = '/Users/chi/Coding/Private/learn-web/src/projects/runner/'
const { default: project } = await import(root + 'project.ts')
const engine = { js: r(root+'engine.js','utf8'), css: r(root+'engine.css','utf8') }
const b = await chromium.launch()
const block = (sol, start, end) => { const a = sol.split(start)[1]; if (a === undefined) throw Error('no block ' + start); return end ? a.split(end)[0] : a }
const into = (js, fn, add) => { const i = js.indexOf(`function ${fn}(`), e = js.indexOf('\n}', i); return js.slice(0, e) + '\n' + add + js.slice(e) }
for (const lang of ['de', 'en']) for (const m of project.missions) {
  const c = { html: r(`${root}starter/${lang}/index.html`,'utf8'), css: r(`${root}starter/${lang}/style.css`,'utf8'), js: r(`${root}starter/${lang}/script.js`,'utf8') }
  const parts = m.solution[lang].split(/^(?:\/\/|<!--|\/\*).*$/m).slice(1).map(s => s.replace(/^\n+|\s+$/g, ''))
  const top = (js, add) => js.replace('let score = 0', 'let score = 0\n' + add)
  if (m.id === 'sky') c.css = c.css.replace(/#game \{[^}]*\}/, m.solution[lang])
  if (m.id === 'cat') c.html = c.html.replace('<div class="snack donut">', m.solution[lang] + '\n<div class="snack donut">')
  if (m.id === 'dance') c.css += m.solution[lang]
  if (m.id === 'cheese') { c.js = into(c.js, 'eatSnack', parts[0]) + parts[1] }
  if (m.id === 'double-jump') { c.js = top(c.js, parts[0]).replace(/function jump\(\) \{[\s\S]*?\n\}/, parts[1]) + parts[2] }
  if (m.id === 'night') { c.js = into(into(c.js, 'eatSnack', parts[0]), 'startGame', parts[1]); c.css += parts[2] }
  if (m.id === 'best') { c.html = c.html.replace(/(<button>[^<]*<\/button>\s*<\/section>\s*<\/div>)/, parts[0] + '\n$1'); c.js = into(top(c.js, parts[1]), 'crash', parts[2]) }
  const p = await b.newPage({ viewport: { width: 700, height: 540 } }); const errs = []
  p.on('pageerror', e => errs.push(e.message)); await p.setContent(buildPreview(c, engine, lang)); await p.waitForTimeout(100)
  const ok = await p.evaluate(([src, code]) => new Function('code', src)(code), [m.check, c])
  const others = []
  for (const o of project.missions) if (o !== m) { const q = await b.newPage({ viewport: { width: 700, height: 540 } }); q.on('pageerror', e => errs.push(e.message)); await q.setContent(buildPreview(c, engine, lang)); if (await q.evaluate(([src, code]) => new Function('code', src)(code), [o.check, c])) others.push(o.id); await q.close() }
  console.log(ok ? 'ok  ' : 'FAIL', lang, m.id, errs.join('|'), others.length ? 'ALSO PASSES ' + others : ''); await p.close()
}
await b.close()
