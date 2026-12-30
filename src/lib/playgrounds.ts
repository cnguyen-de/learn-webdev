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

/** Reacts to the tags: every element the student gets right visibly changes the page. */
const CONCERT_CSS = `body{min-height:100vh;padding:24px;background:#16131d;color:#f4efff;font-size:17px;line-height:1.5}
p{margin:0 0 10px;color:#c3b8d3}
h1{margin:0 0 14px;font-size:clamp(46px,17vw,84px);line-height:.9;font-weight:900;text-transform:uppercase;overflow-wrap:anywhere;color:#f5bd41}
img{display:block;width:100%;height:180px;margin:0 0 16px;object-fit:cover;border-radius:16px;background:#2a2436}
ul{display:grid;gap:8px;margin:18px 0;padding:0;list-style:none}
li{padding:11px 16px;border-left:6px solid #ff8a5c;border-radius:10px;background:#2a2436;font-size:20px;font-weight:700}
a{display:inline-block;padding:12px 26px;border-radius:99px;background:#f5bd41;color:#16131d;font-weight:800;text-decoration:none}`
const concertHtml = (place: string, tickets: string) => `<p>Night Shift</p>
<p>${place}</p>

<p>Mia</p>
<p>Low Tide</p>
<p>DJ Kilo</p>

<p>${tickets}</p>
`
const CONCERT_CHECKS = [
  "return !!document.querySelector('h1')?.textContent.trim()",
  "return [...document.images].some((i) => /^(\\/img\\/(stage|city|desert)\\.svg|https?:\\/\\/.+)$/.test(i.getAttribute('src')) && i.alt.trim())",
  "return [...document.querySelectorAll('ul')].some((ul) => new Set([...ul.children].filter((l) => l.tagName === 'LI').map((l) => l.textContent.trim()).filter(Boolean)).size >= 3)",
  "return [...document.querySelectorAll('a')].some((a) => /^(https?:\\/\\/|\\/|#)./.test(a.getAttribute('href')) && a.textContent.trim())",
]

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
      title: 'Deine Konzertseite',
      task: 'Das Design dieser Seite ist schon fertig. Es fehlen aber die passenden Tags, bisher ist alles ein Absatz. Probier aus, wie sich die Seite mit jedem Tag verändert. Band, Acts und Bild kannst du dir selbst aussuchen.',
      files: ['html'],
      start: { html: concertHtml('Freitag, 19 Uhr, Jugendzentrum Nord', 'Tickets holen'), css: CONCERT_CSS },
      goals: [
        { text: 'Mach aus dem Bandnamen eine Hauptüberschrift. Ersetz `<p>` durch `<h1>` und `</p>` durch `</h1>`.', check: CONCERT_CHECKS[0]! },
        { text: 'Füg darunter ein Bild ein. Als `src` kannst du `/img/stage.svg`, `/img/city.svg` oder `/img/desert.svg` verwenden. In `alt` beschreibst du, was darauf zu sehen ist.', check: CONCERT_CHECKS[1]! },
        { text: 'Mach aus den drei Acts eine Liste mit `<ul>` und `<li>`.', check: CONCERT_CHECKS[2]! },
        { text: 'Mach aus „Tickets holen“ einen Link mit `<a>` und `href`.', check: CONCERT_CHECKS[3]! },
      ],
      hint: 'Ein Bild sieht so aus: `<img src="/img/city.svg" alt="Stadt bei Nacht">`. Bei der Liste schreibst du `<ul>` vor den ersten und `</ul>` hinter den letzten Act. Jeder Act steht dann zwischen `<li>` und `</li>`. Der Link beginnt mit `<a href="https://tickets.example">` und endet mit `</a>`.',
    },
    en: {
      title: 'Your concert page',
      task: 'The design of this page is ready, but everything is still a paragraph. Add the right tags and watch how each one changes the page. You can choose your own band, acts and picture.',
      files: ['html'],
      start: { html: concertHtml('Friday, 7 pm, Youth Centre North', 'Get tickets'), css: CONCERT_CSS },
      goals: [
        { text: 'Turn the band name into the main heading. Replace `<p>` with `<h1>` and `</p>` with `</h1>`.', check: CONCERT_CHECKS[0]! },
        { text: 'Add a picture below it. For `src`, you can use `/img/stage.svg`, `/img/city.svg` or `/img/desert.svg`. In `alt`, describe what the picture shows.', check: CONCERT_CHECKS[1]! },
        { text: 'Turn the three acts into a list with `<ul>` and `<li>`.', check: CONCERT_CHECKS[2]! },
        { text: 'Turn “Get tickets” into a link with `<a>` and `href`.', check: CONCERT_CHECKS[3]! },
      ],
      hint: 'A picture looks like this: `<img src="/img/city.svg" alt="City at night">`. For the list, write `<ul>` before the first act and `</ul>` after the last one. Each act goes between `<li>` and `</li>`. The link starts with `<a href="https://tickets.example">` and ends with `</a>`.',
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
