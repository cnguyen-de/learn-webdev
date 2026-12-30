import type { L } from './i18n.ts'
import type { Code, FileKey } from './runner.ts'

export interface Playground {
  title: string
  task: string
  /** Which files are editable; the rest still runs. */
  files: FileKey[]
  start: Partial<Code>
  /** `check` is a function body run in the preview, see Mission.check in projects.ts. */
  goals: { text: string; check: string }[]
}

/** Keyed by lesson id. Lives here and not in the MDX, because MDX strips indentation from code strings. */
export const playgrounds: Record<string, L<Playground>> = {
  html: {
    de: {
      title: 'Ein Steckbrief für dein Lieblingstier',
      task: 'Das Skelett ist noch ziemlich mager. Füttere es!',
      files: ['html'],
      start: {
    html: `<h1>Hier kommt ein Tiername hin</h1>

<p>Schreib hier, was dein Tier besonders macht.</p>

<h2>Es frisst gern:</h2>
<ul>
  <li>Kekse</li>
</ul>
`,
    css: 'body{padding:20px;font-size:17px;line-height:1.5;color:#2a1b3d;background:#fff8e6}h1{margin-top:0;line-height:1.1}button{font-size:17px;padding:8px 16px}',
  },
      goals: [
    { text: 'Schreib in das `h1` den Namen deines Tieres.', check: "const h = document.querySelector('h1')?.textContent.trim(); return !!h && h !== 'Hier kommt ein Tiername hin'" },
    { text: 'Gib der Liste mindestens drei `<li>` mit Essen.', check: "return [...document.querySelectorAll('ul li')].filter(l => l.textContent.trim()).length >= 3" },
    { text: 'Füge ganz unten einen `<button>` mit Text hinzu.', check: "return [...document.querySelectorAll('button')].some(b => b.textContent.trim())" },
  ],
    },
    en: {
      title: 'A profile for your favourite animal',
      task: 'This skeleton is still rather skinny. Feed it!',
      files: ['html'],
      start: {
    html: `<h1>Put an animal name here</h1>

<p>Write what makes your animal special.</p>

<h2>It likes to eat:</h2>
<ul>
  <li>Cookies</li>
</ul>
`,
    css: 'body{padding:20px;font-size:17px;line-height:1.5;color:#2a1b3d;background:#fff8e6}h1{margin-top:0;line-height:1.1}button{font-size:17px;padding:8px 16px}',
  },
      goals: [
    { text: 'Write the name of your animal in the `h1`.', check: "const h = document.querySelector('h1')?.textContent.trim(); return !!h && h !== 'Put an animal name here'" },
    { text: 'Give the list at least three `<li>` with food.', check: "return [...document.querySelectorAll('ul li')].filter(l => l.textContent.trim()).length >= 3" },
    { text: 'Add a `<button>` with some text at the very bottom.', check: "return [...document.querySelectorAll('button')].some(b => b.textContent.trim())" },
  ],
    },
  },
  js: {
    de: {
      title: 'Der kaputte Keks',
      task: 'Klick rechts auf den Keks. Da stimmt doch was nicht! Schau dir Zeile 8 an.',
      files: ['js', 'html'],
      start: {
    html: `<h1 id="count">0 Kekse</h1>
<button id="cookie" aria-label="Keks"></button>
<p id="message">Klick den Keks!</p>
`,
    css: 'body{min-height:100vh;display:grid;place-content:center;justify-items:center;text-align:center;background:#efe8ff;color:#2a1b3d;font-size:18px}h1{margin:0 0 14px}#cookie{width:130px;height:130px;border:0;border-radius:50%;cursor:pointer;background:radial-gradient(circle at 35% 35%,#5b2f1a 9px,transparent 10px),radial-gradient(circle at 65% 45%,#5b2f1a 8px,transparent 9px),radial-gradient(circle at 45% 70%,#5b2f1a 9px,transparent 10px),#d9954e;box-shadow:inset -10px -12px 0 #b87434;transition:scale .15s}#cookie:active{scale:.88}',
    js: `let kekse = 0

const cookie = document.querySelector('#cookie')
const count = document.querySelector('#count')
const message = document.querySelector('#message')

cookie.addEventListener('click', () => {
  kekse = kekse + 0
  count.textContent = kekse + ' Kekse'

  if (kekse === 10) {
    message.textContent = 'Schreib hier etwas Lustiges!'
  }
})
`,
  },
      goals: [
    { text: 'Finde den Bug: Jeder Klick soll die Zahl größer machen.', check: "const c = document.querySelector('#cookie'), n = () => parseInt(document.querySelector('#count').textContent); const before = n(); c.click(); const one = n(); c.click(); return one > before && n() > one" },
    { text: 'Ändere den Text, der bei 10 Keksen kommt.', check: "const m = document.querySelector('#message'); const seen = new Set([m.textContent]); for (let i = 0; i < 40; i++) { document.querySelector('#cookie').click(); seen.add(m.textContent) } return seen.size > 1 && ![...seen].some(s => s.includes('Schreib hier'))" },
  ],
    },
    en: {
      title: 'The broken cookie',
      task: 'Click the cookie on the right. Something is wrong! Have a look at line 8.',
      files: ['js', 'html'],
      start: {
    html: `<h1 id="count">0 cookies</h1>
<button id="cookie" aria-label="Cookie"></button>
<p id="message">Click the cookie!</p>
`,
    css: 'body{min-height:100vh;display:grid;place-content:center;justify-items:center;text-align:center;background:#efe8ff;color:#2a1b3d;font-size:18px}h1{margin:0 0 14px}#cookie{width:130px;height:130px;border:0;border-radius:50%;cursor:pointer;background:radial-gradient(circle at 35% 35%,#5b2f1a 9px,transparent 10px),radial-gradient(circle at 65% 45%,#5b2f1a 8px,transparent 9px),radial-gradient(circle at 45% 70%,#5b2f1a 9px,transparent 10px),#d9954e;box-shadow:inset -10px -12px 0 #b87434;transition:scale .15s}#cookie:active{scale:.88}',
    js: `let cookies = 0

const cookie = document.querySelector('#cookie')
const count = document.querySelector('#count')
const message = document.querySelector('#message')

cookie.addEventListener('click', () => {
  cookies = cookies + 0
  count.textContent = cookies + ' cookies'

  if (cookies === 10) {
    message.textContent = 'Write something funny here!'
  }
})
`,
  },
      goals: [
    { text: 'Find the bug: every click should make the number bigger.', check: "const c = document.querySelector('#cookie'), n = () => parseInt(document.querySelector('#count').textContent); const before = n(); c.click(); const one = n(); c.click(); return one > before && n() > one" },
    { text: 'Change the message that appears at 10 cookies.', check: "const m = document.querySelector('#message'); const seen = new Set([m.textContent]); for (let i = 0; i < 40; i++) { document.querySelector('#cookie').click(); seen.add(m.textContent) } return seen.size > 1 && ![...seen].some(s => s.includes('Write something'))" },
  ],
    },
  },
}
