import type { Lang } from './i18n.ts'
import { guardLoops } from './loopGuard.ts'

export type FileKey = 'html' | 'css' | 'js'
export type Code = Record<FileKey, string>

export interface Engine {
  js?: string
  css?: string
}

/** One file of a complete project, as it would sit in a folder. The first one is index.html. */
export interface ProjectFile {
  name: string
  type: FileKey
  text: string
}

export type RunnerMessage =
  | { type: 'ready' }
  | { type: 'log'; text: string }
  | { type: 'error'; text: string; line: number | null; file?: string }
  | { type: 'checked'; id: string; ok: boolean }
  | { type: 'result'; id: string; ok: boolean; text: string }

/** Runs inside the sandboxed iframe, before any student code. */
const harness = (files: { name: string; start: number; end: number }[]) => `(() => {
  const FILES = ${JSON.stringify(files)}
  const send = (m) => parent.postMessage({ www: true, ...m }, '*')
  let loopStart = 0
  window.__tick = () => {
    if (!loopStart) { loopStart = performance.now(); setTimeout(() => (loopStart = 0)) }
    else if (performance.now() - loopStart > 1500) throw new Error('This loop never stops!')
  }
  const show = (v) => {
    if (typeof v === 'string') return v
    try { return JSON.stringify(v) ?? String(v) } catch { return String(v) }
  }
  const log = console.log
  console.log = (...a) => { log(...a); send({ type: 'log', text: a.map(show).join(' ') }) }
  addEventListener('error', (e) => {
    // The first stack frame inside script.js wins: errors thrown by helpers still point at the student's line.
    const places = [...(e.error?.stack ?? '').matchAll(/:(\\d+):\\d+/g)].map((m) => +m[1]).concat(e.lineno).flatMap((l) => {
      const f = FILES.find(({ start, end }) => l > start && l <= end)
      return f ? [{ file: f.name, line: l - f.start }] : []
    })
    const place = places.find((p) => p.file === 'script.js') ?? places[0]
    send({ type: 'error', text: e.message, line: place?.line ?? null, file: place?.file })
  })
  addEventListener('unhandledrejection', (e) => send({ type: 'error', text: String(e.reason?.message ?? e.reason), line: null }))
  addEventListener('message', async ({ data }) => {
    if (data?.type === 'css') {
      const style = document.getElementById(data.file)
      if (style) style.textContent = data.css
    }
    if (data?.type === 'check') {
      let ok = false
      try { ok = !!(await new Function('code', data.src)(data.code)) } catch {}
      send({ type: 'checked', id: data.id, ok })
    }
    if (data?.type === 'eval') {
      // Indirect eval runs in the global scope. Only var survives until the next line, so const and let become var.
      try {
        const v = (0, eval)(data.src.replace(/^\\s*(const|let)\\s/, 'var '))
        send({ type: 'result', id: data.id, ok: true, text: v instanceof Element ? v.outerHTML : show(v) })
      } catch (e) { send({ type: 'result', id: data.id, ok: false, text: String(e) }) }
    }
  })
  // A link would replace the student's page inside the preview.
  addEventListener('click', (e) => {
    const href = e.target.closest?.('a[href]')?.getAttribute('href')
    if (href && !href.startsWith('#')) e.preventDefault()
  })
  addEventListener('load', () => send({ type: 'ready' }))
})()`

const countLines = (s: string) => s.split('\n').length
const safeJs = (s: string) => s.replace(/<\/(script)/gi, '<\\/$1')
const safeCss = (s: string) => s.replace(/<\/(style)/gi, '<\\/$1')

const BASE_CSS = `*{box-sizing:border-box}body{margin:0;font-family:system-ui,sans-serif}`

/** The document shown in the preview iframe (sandbox="allow-scripts"). */
export function buildPreview(code: Code, engine: Engine = {}, lang: Lang = 'de'): string {
  const before = `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<style>${BASE_CSS}${safeCss(engine.css ?? '')}</style>
<style id="style.css">${safeCss(code.css)}</style>
<script>@@</script>
</head><body>
${code.html}
<script>${safeJs(engine.js ?? '')}</script>
<script>`
  const start = countLines(harness([])) + countLines(before) - 2
  return `${before.replace('@@', () => harness([{ name: 'script.js', start, end: 1e6 }]))}${safeJs(guardLoops(code.js))}\n</script></body></html>`
}

const linkTo = (name: string) => new RegExp(`<link\\b[^>]*href=["']?${name.replace('.', '\\.')}["']?[^>]*>`, 'i')
const scriptFrom = (name: string) => new RegExp(`<script\\b[^>]*src=["']?${name.replace('.', '\\.')}["']?[^>]*>\\s*</script>`, 'i')

/** Puts the CSS and JavaScript files into the page, in the places where index.html loads them. */
function inline([page, ...rest]: ProjectFile[], js = (f: ProjectFile) => f.text): string {
  return rest.reduce(
    (doc, f) =>
      f.type === 'css'
        ? doc.replace(linkTo(f.name), () => `<style id="${f.name}">\n${safeCss(f.text)}\n</style>`)
        : doc.replace(scriptFrom(f.name), () => `<script>\n${safeJs(js(f))}\n</script>`),
    page!.text,
  )
}

/** The preview of a complete project: only what the files themselves contain, plus the messages to the editor. */
export function buildProject(files: ProjectFile[]): string {
  const doc = inline(files, (f) => `/*@${f.name}*/${guardLoops(f.text)}`)
  const added = countLines(harness([])) - 1
  const places = files.flatMap(({ name, text }) => {
    const at = doc.indexOf(`/*@${name}*/`)
    const start = at < 0 ? 0 : countLines(doc.slice(0, at)) - 1 + added
    return at < 0 ? [] : [{ name, start, end: start + countLines(text) }]
  })
  const script = `<script>${harness(places)}</script>`
  const head = doc.match(/<head\b[^>]*>/i) ?? doc.match(/^\s*<!doctype[^>]*>/i)
  const at = head ? head.index! + head[0].length : 0
  return doc.slice(0, at) + script + doc.slice(at)
}

/** One HTML file a student can save as index.html and open anywhere. */
export const buildStandalone = (files: ProjectFile[]): string => inline(files)

const ERRORS = {
  de: {
    endless: 'Die Schleife läuft zu lange. Prüfe, ob sich in der Schleife etwas ändert, sodass sie irgendwann endet.',
    unknown: (name: string) => `Der Name „${name}“ ist hier unbekannt. Prüfe, ob du ihn überall gleich geschrieben hast.`,
    missing: 'Hier fehlt ein Wert. Das passiert oft, wenn querySelector kein Element findet. Prüfe den Namen und ob davor ein # oder ein Punkt stehen muss.',
    notFunction: (name: string) => `„${name}“ ist keine Funktion. Achte auf die Groß- und Kleinschreibung.`,
    constant: 'Einer mit const angelegten Variablen kannst du keinen neuen Wert zuweisen. Verwende dafür let.',
    quote: 'Hier fehlt wahrscheinlich ein Anführungszeichen am Anfang oder Ende eines Textes.',
    bracket: 'Prüfe diese Zeile und die Zeilen davor. Vielleicht fehlt eine Klammer, also ) oder }, oder ein Anführungszeichen.',
  },
  en: {
    endless: 'This loop is taking too long. Check that something changes inside it so the loop can end.',
    unknown: (name: string) => `“${name}” isn’t defined. Check that you’ve spelt it the same way everywhere.`,
    missing: 'Your code tried to use something it couldn’t find. If you used querySelector, check the name and whether you need a # or a dot.',
    notFunction: (name: string) => `“${name}” isn’t a function. Check the spelling, including capital letters.`,
    constant: 'You tried to give a const a new value. Use let if the value needs to change.',
    quote: 'You might be missing a quotation mark. Check both ends of the text.',
    bracket: 'Check this line and the one above for a missing closing parenthesis ), brace } or quotation mark.',
  },
}

/** Turns browser error-speak (Chrome, Safari, Firefox) into something a beginner can act on. */
export function friendlyError(text: string, lang: Lang): string {
  const msg = text.replace(/^Uncaught /, '').replace(/^\w*Error: /, '')
  const t = ERRORS[lang]
  if (/never stops/.test(msg)) return t.endless
  const unknown = msg.match(/find variable: (\S+)/) ?? msg.match(/^(\S+) is not defined/)
  if (unknown) return t.unknown(unknown[1])
  if (/(null|undefined).*(propert|evaluating)|(propert|evaluating).*(null|undefined)/.test(msg)) return t.missing
  const notFunction = msg.match(/^(\S+) is not a function/)
  if (notFunction) return t.notFunction(notFunction[1])
  if (/constant variable|readonly property|read-only|invalid assignment to const/i.test(msg)) return t.constant
  if (/Invalid or unexpected token|string literal|Unexpected EOF/i.test(msg)) return t.quote
  if (/end of input|end of script|missing|Unexpected|expected/i.test(msg)) return t.bracket
  return msg
}
