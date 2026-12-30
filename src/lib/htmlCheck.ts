import type { Lang } from './i18n.ts'

/**
 * Browsers silently repair broken HTML, so beginners never learn what went wrong.
 * This reads the source itself and explains the first mistake it finds.
 */
export interface HtmlProblem {
  line: number
  text: string
}

const VOID = new Set('area base br col embed hr img input link meta source track wbr'.split(' '))
const HEADINGS = 'h1 h2 h3 h4 h5 h6'.split(' ')
const BLOCKS = new Set([...HEADINGS, ...'address article aside blockquote details dialog div dl fieldset figure footer form header hr main nav ol p pre section table ul li'.split(' ')])
/** These may only hold text and inline elements. */
const TEXT_ONLY = new Set(['p', ...HEADINGS, 'button', 'strong', 'em', 'b', 'i', 'span', 'small', 'label'])
const REPEATED = new Set(['p', ...HEADINGS, 'li', 'a', 'button', 'strong', 'em', 'title', 'option']) // never directly inside themselves
const OTHERS = 'a abbr audio b body button canvas caption cite code datalist dd dt em figcaption head html i iframe kbd label legend map mark meter noscript object optgroup option output picture progress q s samp script select small span strong style sub summary sup svg tbody td template textarea tfoot th thead time title tr u var video path circle rect g line polygon polyline ellipse text defs use'.split(' ')
const KNOWN = new Set([...VOID, ...BLOCKS, ...OTHERS])

const TEXTS = {
  de: {
    bracket: (n: string) => `Beim Tag <${n} fehlt am Ende das Zeichen >.`,
    quote: (n: string) => `Im Tag <${n}> fehlt ein Anführungszeichen. Attributwerte stehen zwischen zwei "-Zeichen.`,
    space: 'Zwischen < und dem Tag-Namen darf kein Leerzeichen stehen.',
    comment: 'Der Kommentar ist nicht geschlossen. Er endet mit -->.',
    unknown: (n: string, s?: string) => `Das Tag <${n}> gibt es in HTML nicht.${s ? ` Meinst du <${s}>?` : ''}`,
    noEnd: (n: string) => `<${n}> hat kein schließendes Tag. Lösch </${n}>.`,
    stray: (n: string) => `Zu </${n}> fehlt das öffnende Tag <${n}>.`,
    order: (open: string, close: string) => `<${open}> ist noch offen. Schreib </${open}> vor </${close}>.`,
    again: (n: string) => `<${n}> ist noch offen, und hier beginnt schon das nächste. Fehlt der Schrägstrich in </${n}>?`,
    open: (n: string) => `<${n}> ist noch nicht geschlossen. Es fehlt </${n}>.`,
    list: (n: string, l: string) => `<${n}> darf nicht direkt in <${l}> stehen, dort sind nur <li>-Elemente erlaubt. Gehört es nicht zur Liste, setz es hinter </${l}>.`,
    listText: (l: string) => `Text darf nicht direkt in <${l}> stehen. Setz ihn in ein <li>.`,
    item: '<li> gehört in eine Liste, also zwischen <ul> und </ul>.',
    inside: (n: string, p: string) => `<${n}> darf nicht in <${p}> stehen. Schließ vorher mit </${p}>.`,
  },
  en: {
    bracket: (n: string) => `The tag <${n} is missing its closing >.`,
    quote: (n: string) => `The tag <${n}> is missing a quotation mark. Attribute values go between two " marks.`,
    space: 'Don’t put a space between < and the tag name.',
    comment: 'This comment isn’t closed. Comments end with -->.',
    unknown: (n: string, s?: string) => `HTML has no <${n}> tag.${s ? ` Did you mean <${s}>?` : ''}`,
    noEnd: (n: string) => `<${n}> doesn’t have a closing tag. Delete </${n}>.`,
    stray: (n: string) => `</${n}> has no opening <${n}> tag.`,
    order: (open: string, close: string) => `<${open}> is still open. Put </${open}> before </${close}>.`,
    again: (n: string) => `<${n}> is still open, but another one starts here. Is the slash missing in </${n}>?`,
    open: (n: string) => `<${n}> isn’t closed yet. Add </${n}>.`,
    list: (n: string, l: string) => `<${n}> can’t go directly inside <${l}>, which can only contain <li> elements. If it isn’t part of the list, put it after </${l}>.`,
    listText: (l: string) => `Text can’t go directly inside <${l}>. Put it in an <li>.`,
    item: '<li> belongs in a list, so between <ul> and </ul>.',
    inside: (n: string, p: string) => `<${n}> can’t go inside <${p}>. Close it with </${p}> first.`,
  },
}

/** Number of letters to add, remove, change or swap to get from one word to the other. */
function distance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i ? (j ? 0 : i) : j)))
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i]![j] = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1))
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i]![j] = Math.min(d[i]![j]!, d[i - 2]![j - 2]! + 1)
    }
  }
  return d[a.length]![b.length]!
}
const COMMON = ['section', 'button', 'strong', 'img', 'header', 'footer', 'main', 'input', 'span', 'div', 'label', 'form', 'nav', 'ul', 'li', 'br']
const suggest = (name: string) => COMMON.find((k) => distance(name, k) === 1) ?? (name.length > 4 ? COMMON.find((k) => distance(name, k) === 2) : undefined)

export function checkHtml(src: string, lang: Lang): HtmlProblem | null {
  const t = TEXTS[lang]
  const open: { name: string; at: number }[] = []
  const problem = (at: number, text: string): HtmlProblem => ({ line: src.slice(0, at).split('\n').length, text })
  const isList = (name?: string) => name === 'ul' || name === 'ol'
  let i = 0
  while (i < src.length) {
    const parent = open.at(-1)
    if (src[i] !== '<') {
      const end = src.indexOf('<', i)
      const text = src.slice(i, end < 0 ? src.length : end)
      if (isList(parent?.name) && text.trim()) return problem(i + text.search(/\S/), t.listText(parent!.name))
      i += text.length
      continue
    }
    if (src.startsWith('<!--', i)) {
      const end = src.indexOf('-->', i)
      if (end < 0) return problem(i, t.comment)
      i = end + 3
      continue
    }
    if (src.startsWith('<!', i)) {
      const end = src.indexOf('>', i)
      i = end < 0 ? src.length : end + 1
      continue
    }
    if (/^<\/?\s+\/?[a-z][a-z0-9]*[^<]*>/i.test(src.slice(i))) return problem(i, t.space)
    const start = src.slice(i).match(/^<(\/?)([a-z][a-z0-9-]*)/i)
    if (!start) {
      i++ // a plain < in the text
      continue
    }
    const closing = !!start[1]
    const name = start[2]!.toLowerCase()
    let j = i + start[0].length
    for (let quote = ''; ; j++) {
      const c = src[j]
      if (quote) {
        if (c === undefined || c === '\n' || c === '<') return problem(i, t.quote(name))
        if (c === quote) quote = ''
      } else if (c === '>') break
      else if (c === undefined || c === '<') return problem(i, t.bracket(name))
      else if (c === '"' || c === "'") {
        if (!/=\s*$/.test(src.slice(i, j))) return problem(i, t.quote(name))
        quote = c
      }
    }
    const at = i
    i = j + 1
    if (!KNOWN.has(name) && !name.includes('-')) return problem(at, t.unknown(name, suggest(name)))
    if (closing) {
      if (VOID.has(name)) return problem(at, t.noEnd(name))
      if (parent?.name === name) open.pop()
      else return problem(at, open.some((o) => o.name === name) ? t.order(parent!.name, name) : t.stray(name))
      continue
    }
    if (parent?.name === name && REPEATED.has(name)) return problem(at, t.again(name))
    if (isList(parent?.name) && !['li', 'script', 'template'].includes(name)) return problem(at, t.list(name, parent!.name))
    if (name === 'li' && !isList(parent?.name)) return problem(at, parent && TEXT_ONLY.has(parent.name) ? t.open(parent.name) : t.item)
    const holder = open.findLast((o) => TEXT_ONLY.has(o.name))
    if (holder && BLOCKS.has(name)) return problem(at, t.inside(name, holder.name))
    const control = open.findLast((o) => o.name === 'a' || o.name === 'button')
    if (control && (name === 'a' || name === 'button')) return problem(at, t.inside(name, control.name))
    if (VOID.has(name)) continue
    if (src[j - 1] === '/' && open.some((o) => o.name === 'svg')) continue
    if (name === 'script' || name === 'style' || name === 'textarea') {
      const end = src.toLowerCase().indexOf(`</${name}`, i)
      if (end < 0) return problem(at, t.open(name))
      i = end
    }
    open.push({ name, at })
  }
  const last = open.at(-1)
  return last ? problem(last.at, t.open(last.name)) : null
}
