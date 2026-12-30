import type { Code } from './runner.ts'

/** What the newer band starter brings along, by file. Each part starts with its own comment. */
const PARTS = { css: ['.stage.party', '@keyframes dance', '.playing .player', '.wild .fan'], js: ['dropButton', '.crowd', 'keydown'] } as const
/** Prepared parts of earlier versions. They are only replaced if the student has not touched them. */
const UNTOUCHED = [
  /\n\/\/[^\n]*\nconst dropButton = [^\n]*\n\ndropButton\.addEventListener\('click', \(\) => \{\s*\}\)\n/,
  /\n\/\/[^\n]*\nconst crowd = [^\n]*\nlet hype = 0\n\ncrowd\.addEventListener\('click', \(\) => \{\n  hype = hype \+ 1\s*\}\)\n/,
]

/**
 * Projects saved before 31 December 2026 lack the prepared parts that the missions now mention.
 * Adds the missing ones at the end and keeps everything the student wrote.
 * Missions solved back then call functions that were hidden. Those are put above the student's own code.
 */
export function upgradeProject(saved: Code, starter: Code, finished: Code): Code {
  if (saved.js.includes('function cheer') && saved.js.includes('function dropTheBeat')) return { ...saved }
  const add = (file: 'css' | 'js', text: string) => {
    const parts = starter[file].split(/\n(?=\/\*|\/\/)/)
    const missing = PARTS[file].filter((key) => !text.includes(key)).map((key) => parts.find((p) => p.includes(key))?.trimEnd())
    return `${[text.trimEnd(), ...missing.filter(Boolean)].join('\n\n')}\n`
  }
  const js = UNTOUCHED.reduce((text, part) => text.replace(part, ''), saved.js).replace(/function \((event)?\) \{/g, (_, arg = '') => `(${arg}) => {`)
  const commands = js.includes('setSpeed(150)') ? '' : `${starter.js.split('\n\n')[0]}\n\n`
  let full = commands + add('js', js)
  for (const [name, button, needs] of [['dropTheBeat', 'dropButton', 'stage'], ['cheer', 'crowd', 'crowd']] as const) {
    const source = finished.js.match(new RegExp(`function ${name}\\(\\) \\{[^]*?\\n\\}\\n`))?.[0]
    if (!source || full.includes(`function ${name}`)) continue
    const known = new RegExp(`(const|let|var) ${needs}\\b`).test(full)
    const part = `${known ? '' : `const ${needs} = document.querySelector('.${needs}')\n\n`}${source}`
    const listener = `${button}.addEventListener(`
    full = full.includes(listener) ? full.replace(listener, () => `${part}\n${listener}`) : `${full}\n${part}`
  }
  return { html: saved.html, css: add('css', saved.css), js: full }
}
