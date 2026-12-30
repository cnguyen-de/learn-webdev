import type { Lang } from './i18n.ts'
import type { Code, Engine, ProjectFile } from './runner.ts'

/** Comments in the prepared files hold both languages: `DE: Bühne | EN: Stage`. Keeps one of them. */
export const inLanguage = (text: string, lang: Lang) =>
  text.replace(/DE: (.*?) \| EN: (.*?)(?=(?: \*\/| -->)?$)/gm, (_, de: string, en: string) => (lang === 'de' ? de : en))

/** The prepared files as the missions load them, before the student's own code. */
export const engineOf = (extras: ProjectFile[]): Engine => ({
  css: extras.filter((f) => f.type === 'css').map((f) => f.text).join('\n'),
  js: extras.filter((f) => f.type === 'js').map((f) => f.text).join('\n'),
})

/** Every file of the project, ready to run from a folder. */
export const allFiles = (page: string, code: Code, extras: ProjectFile[]): ProjectFile[] => [
  { name: 'index.html', type: 'html', text: page.replace('{{code}}', () => code.html) },
  { name: 'style.css', type: 'css', text: code.css },
  { name: 'script.js', type: 'js', text: code.js },
  ...extras,
]

/** Splits an edited index.html back into the page around it and the part the missions work with. */
export function splitPage(page: string, own: string, next: string): { page: string; own: string } {
  const [before = '', after = ''] = page.split('{{code}}')
  const old = before + own + after
  const most = Math.min(old.length, next.length)
  let from = 0
  while (from < most && old[from] === next[from]) from++
  let same = 0
  while (same < most - from && old[old.length - 1 - same] === next[next.length - 1 - same]) same++
  const to = old.length - same
  const grown = next.length - old.length
  const a = before.length
  const b = a + own.length
  const start = to <= a && from < a ? a + grown : Math.min(from, a)
  const end = from >= b && to > b ? b : Math.max(to, b) + grown
  return { page: `${next.slice(0, start)}{{code}}${next.slice(end)}`, own: next.slice(start, end) }
}
