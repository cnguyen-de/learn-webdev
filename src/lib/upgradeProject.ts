import type { Code } from './runner.ts'

/** What the newer band starter brings along, by file. Each part starts with its own comment. */
const PARTS = { css: ['@keyframes dance', '.playing .player'], js: ['dropButton', 'crowd', 'keydown'] } as const

/**
 * Projects saved before 30 December 2026 lack the prepared parts that the missions now mention.
 * Adds the missing ones at the end and keeps everything the student wrote.
 * The old starter wrote `function () {`; replacing it also marks the code as upgraded.
 */
export function upgradeProject(saved: Code, starter: Code): Code {
  if (!/addEventListener\('click', function \(\)/.test(saved.js)) return { ...saved }
  const add = (file: 'css' | 'js') => {
    const parts = starter[file].split(/\n(?=\/\*|\/\/)/)
    const missing = PARTS[file].filter((key) => !saved[file].includes(key)).map((key) => parts.find((p) => p.includes(key))?.trimEnd())
    return `${[saved[file].trimEnd(), ...missing.filter(Boolean)].join('\n\n')}\n`
  }
  return { html: saved.html, css: add('css'), js: add('js').replace(/function \((event)?\) \{/g, (_, arg = '') => `(${arg}) => {`) }
}
