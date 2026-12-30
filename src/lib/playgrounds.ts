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
  /** Shown when the student asks for it. */
  hint: string
}

const PAGE_CSS = 'body{padding:22px;max-width:30rem;font-size:17px;line-height:1.5;color:#1b1722}h1{margin-top:0;line-height:1.1}a{color:#1a5fb4}'

const LIKE_CSS = `body {
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: #16131d;
}
.post {
  width: 260px;
  padding: 14px;
  border-radius: 16px;
  background: white;
}
.photo {
  height: 160px;
  border-radius: 10px;
  background: linear-gradient(#3c2a63, #ff8a5c);
}
#like {
  margin-top: 12px;
  padding: 10px 16px;
  border: 0;
  border-radius: 99px;
  font-size: 17px;
  cursor: pointer;
  background: #e9e6ee;
}
#like.liked {
  background: #d6304a;
  color: white;
}
`
const likeHtml = (text: string) => `<div class="post">
  <div class="photo"></div>
  <button id="like">♥ <span id="count">128</span></button>
  <p id="message">${text}</p>
</div>
`
/** Clicks four times on a fresh page and remembers what was there before and after every click. */
const LIKES = `const seen = (window.__likes ??= (() => {
  const b = document.querySelector('#like'), text = (id) => document.querySelector(id).textContent.trim()
  const look = () => ({ n: text('#count'), red: b.classList.contains('liked'), msg: text('#message') })
  const states = [look()]
  for (let i = 0; i < 4; i++) { b.click(); states.push(look()) }
  return states
})());`

/** Keyed by lesson id. Lives here and not in the MDX, because MDX strips indentation from code strings. */
export const playgrounds: Record<string, L<Playground>> = {
  html: {
    de: {
      title: 'Deine eigene Link-Seite',
      task: 'In Instagram- oder TikTok-Profilen findest du oft einen Link zu so einer Seite. Hier erstellst du deine eigene.',
      files: ['html'],
      start: {
        html: `<h1>Dein Name</h1>
<p>Ein Satz über dich.</p>

<ul>
  <li><a href="https://beats.example">Meine Playlist</a></li>
</ul>
`,
        css: PAGE_CSS,
      },
      goals: [
        { text: 'Ersetze den Text im `h1` durch deinen Namen oder einen Nickname.', check: "const h = document.querySelector('h1')?.textContent.trim(); return !!h && h !== 'Dein Name'" },
        { text: 'Ergänze die Liste, bis sie mindestens drei Links enthält. Setz jeden Link in ein eigenes `<li>`.', check: "return [...document.querySelectorAll('ul')].some((ul) => [...ul.children].filter((l) => l.tagName === 'LI' && l.querySelector('a[href]')?.textContent.trim()).length >= 3)" },
        { text: 'Füg unter der Liste eine `<section>` mit einer Überschrift `<h2>` und einem Absatz `<p>` ein.', check: "const ul = document.querySelector('ul'); return [...document.querySelectorAll('section')].some((s) => s.querySelector('h2')?.textContent.trim() && s.querySelector('p')?.textContent.trim() && !!ul && !!(ul.compareDocumentPosition(s) & 4) && !ul.contains(s))" },
      ],
      hint: 'Kopier die ganze Zeile von `<li>` bis `</li>` und ändere den Wert von `href` und den Linktext. Für die `<section>` schreibst du `<h2>…</h2>` und `<p>…</p>` zwischen `<section>` und `</section>`.',
    },
    en: {
      title: 'Your own link page',
      task: 'Build a page of links like the ones you often see in Instagram or TikTok bios.',
      files: ['html'],
      start: {
        html: `<h1>Your name</h1>
<p>One sentence about you.</p>

<ul>
  <li><a href="https://beats.example">My playlist</a></li>
</ul>
`,
        css: PAGE_CSS,
      },
      goals: [
        { text: 'Replace the text in the `h1` with your name or a nickname.', check: "const h = document.querySelector('h1')?.textContent.trim(); return !!h && h !== 'Your name'" },
        { text: 'Add links until you have at least three in the list. Put each one in its own `<li>`.', check: "return [...document.querySelectorAll('ul')].some((ul) => [...ul.children].filter((l) => l.tagName === 'LI' && l.querySelector('a[href]')?.textContent.trim()).length >= 3)" },
        { text: 'Add a `<section>` below the list with an `<h2>` and a `<p>` inside.', check: "const ul = document.querySelector('ul'); return [...document.querySelectorAll('section')].some((s) => s.querySelector('h2')?.textContent.trim() && s.querySelector('p')?.textContent.trim() && !!ul && !!(ul.compareDocumentPosition(s) & 4) && !ul.contains(s))" },
      ],
      hint: 'Copy the whole line from `<li>` to `</li>`, then change `href` and the text. In your new `<section>`, put `<h2>…</h2>` and `<p>…</p>` between the opening `<section>` and closing `</section>` tags.',
    },
  },
  js: {
    de: {
      title: 'Der Like-Button',
      task: 'Klick in der Vorschau mehrmals auf das Herz. Im Moment zählt jeder Klick als neues Like. Ändere den Code so, dass du dein Like auch wieder zurücknehmen kannst.',
      files: ['js', 'css', 'html'],
      start: {
        html: likeHtml('Gefällt dir das?'),
        css: LIKE_CSS,
        js: `let likes = 128
let liked = false

const button = document.querySelector('#like')
const count = document.querySelector('#count')
const message = document.querySelector('#message')

button.addEventListener('click', () => {
  likes = likes + 1
  count.textContent = likes
})
`,
      },
      goals: [
        { text: 'Beim ersten Klick steigt die Zahl von 128 auf 129, beim zweiten sinkt sie wieder auf 128.', check: `${LIKES} return seen.map((s) => s.n).join() === '128,129,128,129,128'` },
        { text: 'Nach dem ersten Klick hat der Button die Klasse `liked`, nach dem zweiten nicht mehr.', check: `${LIKES} return seen.map((s) => +s.red).join() === '0,1,0,1,0'` },
        { text: 'Nach dem ersten Klick steht in `message` ein anderer Text, nach dem zweiten wieder der ursprüngliche.', check: `${LIKES} const m = seen.map((s) => s.msg); return !!m[1] && m[1] !== m[0] && m[1] === m[3] && m[0] === m[2] && m[2] === m[4]` },
      ],
      hint: 'In `liked` kannst du speichern, ob du schon ein Like gegeben hast. Die Variable wird bisher noch nicht benutzt. Prüfe ihren Wert bei jedem Klick mit `if (liked) { … } else { … }`. In beiden Fällen änderst du `likes` und `liked`. Für die CSS-Klasse verwendest du `button.classList.add(\'liked\')` oder `.remove(\'liked\')`.',
    },
    en: {
      title: 'The like button',
      task: 'Click the heart in the preview a few times. The count keeps going up. Change the button so a second click removes your like.',
      files: ['js', 'css', 'html'],
      start: {
        html: likeHtml('Do you like this?'),
        css: LIKE_CSS,
        js: `let likes = 128
let liked = false

const button = document.querySelector('#like')
const count = document.querySelector('#count')
const message = document.querySelector('#message')

button.addEventListener('click', () => {
  likes = likes + 1
  count.textContent = likes
})
`,
      },
      goals: [
        { text: 'The first click raises the count from 128 to 129. The second brings it back to 128.', check: `${LIKES} return seen.map((s) => s.n).join() === '128,129,128,129,128'` },
        { text: 'The first click adds the class `liked` to the button and the second removes it.', check: `${LIKES} return seen.map((s) => +s.red).join() === '0,1,0,1,0'` },
        { text: 'The first click changes the text in `message` and the second restores the original text.', check: `${LIKES} const m = seen.map((s) => s.msg); return !!m[1] && m[1] !== m[0] && m[1] === m[3] && m[0] === m[2] && m[2] === m[4]` },
      ],
      hint: 'The code already has a variable called `liked` to track whether you’ve liked the post, but it doesn’t use it yet. Inside the click handler, check it with `if (liked) { … } else { … }`. In each branch, update `likes` and `liked`, then use `button.classList.add(\'liked\')` or `.remove(\'liked\')`.',
    },
  },
}
