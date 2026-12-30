import { javascriptLanguage } from '@codemirror/lang-javascript'

const LOOPS = new Set(['ForStatement', 'WhileStatement', 'DoStatement'])

/**
 * Adds a `__tick();` call inside every loop body so a `while (true)` typed by a
 * student throws a friendly error instead of freezing the whole tab.
 * Never adds a newline, so error line numbers still match the editor.
 */
export function guardLoops(code: string): string {
  const inserts: { at: number; text: string }[] = []
  javascriptLanguage.parser.parse(code).iterate({
    enter({ name, node }) {
      if (!LOOPS.has(name)) return
      const body = name === 'DoStatement' ? node.firstChild?.nextSibling : node.lastChild
      if (!body || body.type.isError) return
      if (body.name === 'Block') {
        inserts.push({ at: body.from + 1, text: '__tick();' })
      } else if (body.name.endsWith('Statement')) {
        inserts.push({ at: body.from, text: '{__tick();' }, { at: body.to, text: '}' })
      }
    },
  })
  return inserts
    .sort((a, b) => b.at - a.at)
    .reduce((out, { at, text }) => out.slice(0, at) + text + out.slice(at), code)
}
