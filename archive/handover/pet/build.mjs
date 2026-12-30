// Renders templates to de/en, derives finished by pasting every solution; also exports paste() for solo checks.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
const P = '/Users/chi/Coding/Private/learn-web/src/projects/pet/'
const { default: project } = await import(P + 'project.ts')
const T = new URL('./tpl/', import.meta.url)
const names = { html: 'index.html', css: 'style.css', js: 'script.js' }
const pickLang = (s, l) => s.replace(/\[\[([\s\S]*?)\|\|([\s\S]*?)\]\]/g, (_, d, e) => (l === 'de' ? d : e))
export const starter = (l) => Object.fromEntries(Object.entries(names).map(([k, n]) => [k, pickLang(readFileSync(new URL(n, T), 'utf8'), l)]))
const indent = (s, n) => s.split('\n').map((x) => (x ? ' '.repeat(n) + x : x)).join('\n')
function swap(s, a, b) { if (!s.match(a)) throw new Error('no match ' + a); return s.replace(a, b) }
export function paste(code, m, l) {
  const c = { ...code }
  for (const chunk of m.solution[l].split(/\n\n(?=<!-- |\/\* style|\/\/ script)/)) {
    const [head, ...rest] = chunk.split('\n'); const body = rest.join('\n')
    if (head.includes('index.html')) {
      if (m.id === 'hat') c.html = swap(c.html, /    <div class="head">\n    <\/div>/, () => indent(body, 4))
      else c.html = swap(c.html, /\n  <\/nav>/, () => '\n' + indent(body, 4) + '\n  </nav>')
    } else if (head.includes('style.css')) {
      if (m.id === 'fur') c.css = swap(c.css, /--fur: darkcyan;  /, () => body + '    ')
      else c.css += '\n' + body + '\n'
    } else {
      if (m.id === 'sayings') c.js = swap(c.js, /const sayings = \[[\s\S]*?\n\]/, () => body)
      else if (m.id === 'mood') c.js = swap(c.js, /(value = joy\n)/, (x) => x + '\n' + indent(body, 2) + '\n')
      else c.js += '\n' + body + '\n'
    }
  }
  return c
}
export { project }
const write = (dir, c) => { mkdirSync(P + dir, { recursive: true }); for (const k in names) writeFileSync(P + dir + '/' + names[k], c[k]) }
if (process.argv[1]?.endsWith('build.mjs')) for (const l of ['de', 'en']) {
  let c = starter(l); write('starter/' + l, c)
  for (const m of project.missions) c = paste(c, m, l)
  write('finished/' + l, c)
}
