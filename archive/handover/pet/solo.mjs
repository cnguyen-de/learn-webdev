import { open, load, browser } from './lib.mjs'
import { project, starter, paste } from './build.mjs'
for (const l of ['de', 'en']) for (const m of project.missions) {
  const c = paste(starter(l), m, l), p = await open(c, 700, 540, l)
  const res = []
  for (const o of project.missions) { const q = await open(c, 700, 540, l); if (await q.evaluate(([s, c]) => new Function('code', s)(c), [o.check, c])) res.push(o.id); await q.close() }
  console.log(l, m.id, '->', res.join(','), res.join() === m.id ? 'ok' : 'PROBLEM'); await p.close()
}
// variations a student might try
const s = starter('de'), chk = async (id, c) => { const p = await open(c, 700, 540); const r = await p.evaluate(([s, c]) => new Function('code', s)(c), [project.missions.find((m) => m.id === id).check, c]); await p.close(); return r }
const js = (a, b) => ({ ...s, js: s.js.replace(a, b) })
console.log('fur hex', await chk('fur', { ...s, css: s.css.replace('darkcyan', '#ff00aa') }), 'typo (want false)', await chk('fur', { ...s, css: s.css.replace('darkcyan', 'blurple') }), 'deleted (false)', await chk('fur', { ...s, css: s.css.replace(/--fur.*/, '') }))
console.log('hat beside head', await chk('hat', { ...s, html: s.html.replace('<div class="head">', '<div class="hat party"></div><div class="head">') }), 'one saying (false)', await chk('sayings', js("Keks?',", "Keks?',\n'x',")))
console.log('night bg', await chk('night', { ...s, css: s.css + '.night{filter:brightness(.5)}' }), 'mood single if', await chk('mood', js('value = joy', "value = joy\n if (energy < 20) face('sleepy')")))
console.log('mood in interval', await chk('mood', js("joy = limit(joy - 1)", "joy = limit(joy - 1)\n if (food < 20) { face('angry') } else { face('happy') }")))
await browser.close()
