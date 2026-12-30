import type { Lang } from './i18n.ts'
import type { HtmlProblem } from './htmlCheck.ts'

const TEXT = {
  de: {
    open: (s: string) => `Die Regel „${s}“ ist noch offen. Am Ende fehlt }.`,
    extra: 'Diese schließende Klammer } ist zu viel.',
    noSelector: 'Vor { fehlt der Selektor.',
    selector: (s: string) => `„${s}“ ist kein gültiger Selektor.`,
    tag: (s: string) => `Ein Element „${s}“ gibt es in HTML nicht. Meinst du die Klasse .${s}?`,
    noBrace: (s: string) => `Hinter „${s}“ fehlt {.`,
    outside: 'Diese Angabe steht außerhalb einer Regel. Sie gehört zwischen { und }.',
    equals: (s: string) => `Hinter „${s}“ gehört ein Doppelpunkt statt =.`,
    noColon: (s: string) => `Bei „${s}“ fehlt ein Doppelpunkt zwischen Eigenschaft und Wert.`,
    noSemicolon: 'Am Ende dieser Zeile fehlt ein Semikolon.',
    noValue: (s: string) => `Hinter „${s}:“ fehlt der Wert.`,
    property: (s: string) => `Die Eigenschaft „${s}“ gibt es nicht. Ist sie richtig geschrieben?`,
    unit: (p: string, v: string) => `Bei „${p}“ braucht die Zahl eine Einheit, zum Beispiel ${v}px.`,
    value: (p: string, v: string) => `„${v}“ ist kein gültiger Wert für „${p}“.`,
  },
  en: {
    open: (s: string) => `The rule “${s}” is still open. It needs a } at the end.`,
    extra: 'There’s one closing brace } too many here.',
    noSelector: 'The selector before { is missing.',
    selector: (s: string) => `“${s}” isn’t a valid selector.`,
    tag: (s: string) => `HTML has no element called “${s}”. Do you mean the class .${s}?`,
    noBrace: (s: string) => `There’s a { missing after “${s}”.`,
    outside: 'This declaration is outside a rule. Put it between { and }.',
    equals: (s: string) => `Use a colon instead of = after “${s}”.`,
    noColon: (s: string) => `“${s}” needs a colon between the property and the value.`,
    noSemicolon: 'There’s a semicolon missing at the end of this line.',
    noValue: (s: string) => `The value after “${s}:” is missing.`,
    property: (s: string) => `There’s no property called “${s}”. Is it spelled correctly?`,
    unit: (p: string, v: string) => `The number for “${p}” needs a unit, for example ${v}px.`,
    value: (p: string, v: string) => `“${v}” isn’t a valid value for “${p}”.`,
  },
}

/** Explains the first mistake in the CSS. Browsers skip broken CSS silently. Runs in the browser only, because it asks the browser what is valid. */
export function checkCss(source: string, lang: Lang): HtmlProblem | null {
  const t = TEXT[lang]
  const css = source.replace(/\/\*[\s\S]*?(\*\/|$)/g, (c) => c.replace(/[^\n]/g, ' '))
  // Same length as css, but nothing inside quotes or url() can look like CSS punctuation.
  const plain = css.replace(/"[^"\n]*"|'[^'\n]*'|url\([^)]*\)/g, (s) => 'x'.repeat(s.length))
  const at = (pos: number, text: string): HtmlProblem => ({ line: css.slice(0, pos).split('\n').length, text })
  /** Rules and at-rules around the current position. `list` ones contain rules instead of declarations. */
  const stack: { name: string; pos: number; list: boolean; frames: boolean }[] = []

  function declaration(text: string, pos: number): HtmlProblem | null {
    const colon = text.indexOf(':')
    const first = text.split('\n')[0]!.trim()
    if (colon < 0 || first.search(/[:=]/) === first.indexOf('=') && first.includes('=')) return first.includes('=') ? at(pos, t.equals(first.split('=')[0]!.trim())) : at(pos, t.noColon(first))
    if (!first.includes(':')) return at(pos, t.noColon(first))
    const property = text.slice(0, colon).trim()
    const value = text.slice(colon + 1).replace(/!important\s*$/, '').trim()
    if (!value) return at(pos, t.noValue(property))
    const swallowed = /\n\s*[\w-]+\s*[:=]/.exec(value)
    if (swallowed) return at(pos + css.slice(pos).indexOf(value) + value.slice(0, swallowed.index).trimEnd().length, t.noSemicolon)
    if (property.startsWith('--')) return null
    if (!CSS.supports(property, 'inherit')) return at(pos, t.property(property))
    if (CSS.supports(property, value)) return null
    return at(pos, /^-?[\d.]+$/.test(value) && CSS.supports(property, `${value}px`) ? t.unit(property, value) : t.value(property, value))
  }
  function selector(text: string, pos: number): HtmlProblem | null {
    if (!text) return at(pos, t.noSelector)
    if (text.startsWith('@') || stack.at(-1)?.frames) return null
    try {
      document.createDocumentFragment().querySelector(text)
    } catch {
      return at(pos, t.selector(text))
    }
    const unknown = /^[a-z][a-z0-9]*$/i.test(text) && document.createElement(text) instanceof HTMLUnknownElement
    return unknown ? at(pos, t.tag(text)) : null
  }

  let from = 0
  for (let i = 0; i <= plain.length; i++) {
    const char = plain[i]
    if (i < plain.length && char !== '{' && char !== '}' && char !== ';') continue
    const raw = css.slice(from, i)
    const text = raw.trim()
    const pos = from + raw.length - raw.trimStart().length
    const rule = stack.at(-1)
    from = i + 1
    let problem: HtmlProblem | null = null
    if (char === '{') {
      if (rule && !rule.list) return at(rule.pos, t.open(rule.name))
      problem = selector(text, text ? pos : i)
      stack.push({ name: text, pos, list: /^@(media|supports|keyframes|layer|container)/.test(text), frames: text.startsWith('@keyframes') })
    } else if (i === plain.length) {
      if (rule) return at(rule.pos, t.open(rule.name))
      if (text) problem = at(pos, text.includes(':') && /\s/.test(text) ? t.outside : t.noBrace(text.split('\n')[0]!))
    } else if (char === ';') {
      if (rule && !rule.list) problem = text ? declaration(text, pos) : null
      else if (text && !text.startsWith('@')) problem = at(pos, t.outside)
    } else {
      if (!rule) return at(i, t.extra)
      if (text) problem = rule.list ? at(pos, t.noBrace(text.split('\n')[0]!)) : declaration(text, pos)
      stack.pop()
    }
    if (problem) return problem
  }
  return null
}
