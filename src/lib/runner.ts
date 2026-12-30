import type { Lang } from './i18n.ts'
import { guardLoops } from './loopGuard.ts'

export type FileKey = 'html' | 'css' | 'js'
export type Code = Record<FileKey, string>

export interface Engine {
  js?: string
  css?: string
}

export type RunnerMessage =
  | { type: 'ready' }
  | { type: 'log'; text: string }
  | { type: 'error'; text: string; line: number | null }
  | { type: 'checked'; id: string; ok: boolean }
  | { type: 'result'; id: string; ok: boolean; text: string }

/** Runs inside the sandboxed iframe, before any student code. */
const HARNESS = `(() => {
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
    const lines = [...(e.error?.stack ?? '').matchAll(/:(\\d+):\\d+/g)].map((m) => +m[1])
    const line = (lines.find((l) => l > window.__jsLine) ?? e.lineno) - (window.__jsLine || 0)
    send({ type: 'error', text: e.message, line: line > 0 ? line : null })
  })
  addEventListener('unhandledrejection', (e) => send({ type: 'error', text: String(e.reason?.message ?? e.reason), line: null }))
  addEventListener('message', async ({ data }) => {
    if (data?.type === 'css') document.getElementById('student-css').textContent = data.css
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

const safeJs = (s: string) => s.replace(/<\/(script)/gi, '<\\/$1')
const safeCss = (s: string) => s.replace(/<\/(style)/gi, '<\\/$1')

const BASE_CSS = `*{box-sizing:border-box}body{margin:0;font-family:system-ui,sans-serif}`

/** The document shown in the preview iframe (sandbox="allow-scripts"). */
export function buildPreview(code: Code, engine: Engine = {}, lang: Lang = 'de'): string {
  const before = `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<style>${BASE_CSS}${safeCss(engine.css ?? '')}</style>
<style id="student-css">${safeCss(code.css)}</style>
<script>${HARNESS}</script>
</head><body>
${code.html}
<script>${safeJs(engine.js ?? '')}</script>
<script>window.__jsLine=@@</script>
<script>`
  const jsStart = before.split('\n').length - 1
  return `${before.replace('@@', () => String(jsStart))}${safeJs(guardLoops(code.js))}\n</script></body></html>`
}

/** One tidy HTML file a student can save as index.html and open anywhere. */
export function buildStandalone(title: string, code: Code, engine: Engine = {}, lang: Lang = 'de'): string {
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>${title}</title>
<style>
${BASE_CSS}
${safeCss(engine.css ?? '')}
</style>
<style>
${safeCss(code.css)}
</style>
</head>
<body>
${code.html}
${engine.js ? `<script>\n${safeJs(engine.js)}\n</script>\n` : ''}<script>
${safeJs(code.js)}
</script>
</body>
</html>
`
}

const ERRORS = {
  de: {
    endless: 'Diese Schleife hört nie auf! Prüfe, ob sich darin etwas ändert, damit sie enden kann.',
    unknown: (name: string) => `Ich kenne „${name}“ nicht. Ist es genau so geschrieben wie dort, wo du es erstellt hast?`,
    missing: 'Du benutzt etwas, das es nicht gibt. Oft hat querySelector nichts gefunden. Prüfe den Namen und das # oder den Punkt.',
    notFunction: (name: string) => `„${name}“ ist keine Funktion. Prüfe die Schreibweise: Groß und klein ist wichtig!`,
    constant: 'Ein const darf sich nicht ändern. Nimm let, wenn sich der Wert ändern soll.',
    quote: 'Hier fehlt wahrscheinlich ein Anführungszeichen. Text braucht vorne und hinten eins.',
    bracket: 'Hier stimmt etwas nicht. Fehlt eine Klammer ) oder } oder ein Anführungszeichen, in dieser Zeile oder kurz davor?',
  },
  en: {
    endless: 'This loop never stops! Check that something inside it changes, so it can end.',
    unknown: (name: string) => `I don't know what “${name}” is. Is it spelled exactly like where you created it?`,
    missing: 'You used something that does not exist. Often this means querySelector found nothing. Check the name, and the # or the dot.',
    notFunction: (name: string) => `“${name}” is not a function. Check the spelling: capital letters count!`,
    constant: 'You tried to change a const. Use let if the value should change.',
    quote: 'A quote mark is probably missing. Text needs one at both ends.',
    bracket: 'Something is off here. Is a bracket ) or } or a quote mark missing, on this line or just above?',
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
