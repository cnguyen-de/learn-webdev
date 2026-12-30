// Writes starter/finished in both languages from one template, so the pairs never drift.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
const out = '/Users/chi/Coding/Private/learn-web/src/projects/band'
const { default: project } = await import(`${out}/project.ts`)
const tpl = (f) => readFileSync(new URL(`tpl/${f}`, import.meta.url), 'utf8')
export function make(lang, done) {
  const sol = (id) => project.missions.find((m) => m.id === id).solution[lang]
  const has = (id) => done.includes(id)
  const [speed, , boom] = [...sol('groove').split('\n')].filter((l) => l.trim()).reduce((a, l) => (l.startsWith('let') ? [l, a[1], a[2]] : l.includes('boom') ? [a[0], a[1], l] : a), [])
  const fill = {
    frog: has('frog') ? `    ${sol('frog')}\n` : '',
    night: has('night') ? sol('night').match(/#\w+/)[0] : '#1f6466',
    dance: has('dance') ? `\n${sol('dance')}` : '',
    speed: has('groove') ? speed : 'let speed = 104',
    boom: has('groove') ? boom : "  boom: 'x..x..x...x.x...',",
    js: ['keys', 'drop', 'crowd'].filter(has).map((id) => `\n${sol(id)}`).join('\n'),
  }
  const render = (f) => tpl(f).replace(/<<(\w+)>>/g, (_, k) => fill[k]).replace(/\[\[(.*?)\|(.*?)\]\]/g, (_, de, en) => (lang === 'de' ? de : en)).trimEnd() + '\n'
  return { html: render('index.html'), css: render('style.css'), js: render('script.js') }
}
if (process.argv[1].endsWith('build.mjs')) for (const lang of ['de', 'en']) for (const v of ['starter', 'finished']) {
  const c = make(lang, v === 'finished' ? project.missions.map((m) => m.id) : [])
  const dir = `${out}/${v}/${lang}`
  mkdirSync(dir, { recursive: true })
  writeFileSync(`${dir}/index.html`, c.html); writeFileSync(`${dir}/style.css`, c.css); writeFileSync(`${dir}/script.js`, c.js)
}
