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
const CLICK = "const b = document.querySelector('#like'), n = () => parseInt(document.querySelector('#count').textContent), red = () => b.classList.contains('liked'), msg = () => document.querySelector('#message').textContent;"

/** Keyed by lesson id. Lives here and not in the MDX, because MDX strips indentation from code strings. */
export const playgrounds: Record<string, L<Playground>> = {
  html: {
    de: {
      title: 'Deine eigene Link-Seite',
      task: 'So eine Seite steht oft im Profil bei Instagram oder TikTok. Hier baust du sie selbst.',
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
        { text: 'Bring die Liste auf mindestens drei Links. Jeder steckt in einem eigenen `<li>`.', check: "return [...document.querySelectorAll('ul li')].filter((l) => l.querySelector('a[href]')?.textContent.trim()).length >= 3" },
        { text: 'Ergänze unten eine `<section>` mit einer `<h2>` und einem `<p>` darin.', check: "return [...document.querySelectorAll('section')].some((s) => s.querySelector('h2')?.textContent.trim() && s.querySelector('p')?.textContent.trim())" },
      ],
      hint: 'Kopiere die ganze Zeile von `<li>` bis `</li>` und ändere dann `href` und Text. Bei der `<section>` kommen `<h2>…</h2>` und `<p>…</p>` zwischen `<section>` und `</section>`.',
    },
    en: {
      title: 'Your own link page',
      task: 'Pages like this are often linked in Instagram or TikTok profiles. Here you build one yourself.',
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
        { text: 'Extend the list to at least three links. Each one sits in its own `<li>`.', check: "return [...document.querySelectorAll('ul li')].filter((l) => l.querySelector('a[href]')?.textContent.trim()).length >= 3" },
        { text: 'Add a `<section>` at the bottom with an `<h2>` and a `<p>` inside.', check: "return [...document.querySelectorAll('section')].some((s) => s.querySelector('h2')?.textContent.trim() && s.querySelector('p')?.textContent.trim())" },
      ],
      hint: 'Copy the whole line from `<li>` to `</li>`, then change `href` and the text. For the `<section>`, put `<h2>…</h2>` and `<p>…</p>` between `<section>` and `</section>`.',
    },
  },
  js: {
    de: {
      title: 'Der Like-Button',
      task: 'Klick in der Vorschau mehrmals auf das Herz. Man kann unendlich oft liken. Reparier das.',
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
        { text: 'Der erste Klick macht aus 128 eine 129, der zweite wieder eine 128.', check: `${CLICK} const a = n(); b.click(); const c = n(); b.click(); const d = n(); b.click(); const e = n(); b.click(); return c === a + 1 && d === a && e === c && n() === a` },
        { text: 'Solange du likest, hat der Button die Klasse `liked`. Danach nicht mehr.', check: `${CLICK} const a = red(); b.click(); const c = red(); b.click(); return !a && c && !red()` },
        { text: 'Der Text in `message` wechselt mit.', check: `${CLICK} const a = msg(); b.click(); const c = msg(); b.click(); return !!c && a !== c && msg() !== c` },
      ],
      hint: 'Die Variable `liked` merkt sich den Zustand, wird aber noch nirgends benutzt. Prüfe sie im Klick mit `if (liked) { … } else { … }`. In jedem Zweig änderst du `likes`, setzt `liked` neu und benutzt `button.classList.add(\'liked\')` oder `.remove(\'liked\')`.',
    },
    en: {
      title: 'The like button',
      task: 'Click the heart in the preview a few times. You can like without end. Fix that.',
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
        { text: 'The first click turns 128 into 129, the second one back into 128.', check: `${CLICK} const a = n(); b.click(); const c = n(); b.click(); const d = n(); b.click(); const e = n(); b.click(); return c === a + 1 && d === a && e === c && n() === a` },
        { text: 'While you like it, the button has the class `liked`. Afterwards it does not.', check: `${CLICK} const a = red(); b.click(); const c = red(); b.click(); return !a && c && !red()` },
        { text: 'The text in `message` changes along with it.', check: `${CLICK} const a = msg(); b.click(); const c = msg(); b.click(); return !!c && a !== c && msg() !== c` },
      ],
      hint: 'The variable `liked` is meant to remember the state, but nothing uses it yet. Check it inside the click with `if (liked) { … } else { … }`. In each branch, change `likes`, set `liked` again and use `button.classList.add(\'liked\')` or `.remove(\'liked\')`.',
    },
  },
}
