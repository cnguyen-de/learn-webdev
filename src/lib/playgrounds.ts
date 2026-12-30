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
const TRIP_CSS = `body{min-height:100vh;padding:24px;background:#e4f1f8;color:#14304a;font-size:17px;line-height:1.5}
p{margin:0 0 10px}
h1{margin:0 0 12px;font-size:clamp(40px,15vw,76px);line-height:1;font-weight:900;overflow-wrap:anywhere;color:#0b5c8a}
img{display:block;width:100%;height:180px;margin:0 0 16px;object-fit:cover;border-radius:16px;background:#c4dfec}
ul{display:grid;gap:8px;margin:18px 0;padding:0;list-style:none}
li{padding:11px 16px;border-left:6px solid #f2803a;border-radius:10px;background:white;font-size:20px;font-weight:700}
a{display:inline-block;padding:12px 26px;border-radius:99px;background:#0b5c8a;color:white;font-weight:800;text-decoration:none}`
const tripHtml = (about: string, plan: string[], more: string) => `<p>Hamburg</p>
<p>${about}</p>

${plan.map((p) => `<p>${p}</p>`).join('\n')}

<p>${more}</p>
`
const TRIP_CHECKS = [
  "return !!document.querySelector('h1')?.textContent.trim()",
  "return [...document.images].some((i) => /^(\\/img\\/(harbour|city|mountains)\\.svg|https?:\\/\\/.+)$/.test(i.getAttribute('src')) && i.alt.trim())",
  "return [...document.querySelectorAll('ul')].some((ul) => new Set([...ul.children].filter((l) => l.tagName === 'LI').map((l) => l.textContent.trim()).filter(Boolean)).size >= 3)",
  "return [...document.querySelectorAll('a')].some((a) => /^(https?:\\/\\/|\\/|#)./.test(a.getAttribute('href')) && a.textContent.trim())",
]

const VOTE_CSS = `body {
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: #e4f1f8;
}
.card {
  width: 260px;
  padding: 14px;
  border-radius: 16px;
  background: white;
}
h2 {
  margin: 12px 0 0;
}
img {
  display: block;
  width: 100%;
  height: 140px;
  object-fit: cover;
  border-radius: 10px;
}
#vote {
  margin-top: 12px;
  padding: 10px 16px;
  border: 0;
  border-radius: 99px;
  font-size: 17px;
  cursor: pointer;
  background: #e9e6ee;
}
#vote.voted {
  background: #1d7a46;
  color: white;
}
`
const voteHtml = (place: string, alt: string, button: string, text: string) => `<div class="card">
  <img src="/img/mountains.svg" alt="${alt}">
  <h2>${place}</h2>
  <button id="vote">${button} <span id="count">12</span></button>
  <p id="message">${text}</p>
</div>
`
const VOTE_JS = `let votes = 12
let voted = false

const button = document.querySelector('#vote')
const count = document.querySelector('#count')
const message = document.querySelector('#message')

button.addEventListener('click', () => {
  votes = votes + 1
  count.textContent = votes
})
`
/** Clicks four times on a fresh page and remembers what was there before and after every click. */
const CLICKS = `const seen = (window.__clicks ??= (() => {
  const b = document.querySelector('#vote'), text = (id) => document.querySelector(id).textContent.trim()
  const look = () => ({ n: text('#count'), on: b.classList.contains('voted'), msg: text('#message') })
  const states = [look()]
  for (let i = 0; i < 4; i++) { b.click(); states.push(look()) }
  return states
})());`
const VOTE_CHECKS = [
  `${CLICKS} return seen.map((s) => s.n).join() === '12,13,12,13,12'`,
  `${CLICKS} return seen.map((s) => +s.on).join() === '0,1,0,1,0'`,
  `${CLICKS} const m = seen.map((s) => s.msg); return !!m[1] && m[1] !== m[0] && m[1] === m[3] && m[0] === m[2] && m[2] === m[4]`,
]

const PACK_CSS = `body {
  padding: 24px;
  background: white;
}

li {
  margin: 10px;
}
`
const packHtml = (title: string, important: string, items: string[], button: string) => `<h1>${title}</h1>
<ul>
${items.map((s, i) => `  <li${i ? '' : ` class="${important}"`}>${s}</li>`).join('\n')}
</ul>
<button>${button}</button>
`
/** Checks what the page looks like, so any CSS that leads there counts. */
const packChecks = (important: string) => {
  const bg = "const bg = (e) => getComputedStyle(e).backgroundColor, clear = 'rgba(0, 0, 0, 0)';"
  return [
    `${bg} return ![clear, 'rgb(255, 255, 255)'].includes(bg(document.body))`,
    `${bg} const all = [...document.querySelectorAll('li')]; return all.length > 0 && all.every((li) => { const s = getComputedStyle(li); return ['Top', 'Right', 'Bottom', 'Left'].every((d) => parseFloat(s['padding' + d]) >= 10) && ![clear, bg(document.body)].includes(bg(li)) })`,
    `${bg} const list = document.querySelector('ul'); const [a, b] = ['${important}', ''].map((c) => { const li = document.createElement('li'); li.className = c; list.append(li); return li }); const ok = bg(a) !== bg(b) && bg(a) !== clear; a.remove(); b.remove(); return ok`,
    `return document.querySelectorAll('li.${important}').length >= 2`,
    `return parseFloat(getComputedStyle(document.querySelector('button')).borderTopLeftRadius) >= 8`,
  ]
}

/** Keyed by lesson id. Lives here and not in the MDX, because MDX strips indentation from code strings. */
export const playgrounds: Record<string, L<Playground>> = {
  html: {
    de: {
      title: 'Eure Klassenfahrt',
      task: 'Das Design dieser Seite ist schon fertig. Es fehlen aber die passenden Tags, bisher ist alles ein Absatz. Probier aus, wie sich die Seite mit jedem Tag verändert. Reiseziel, Programm und Bild kannst du dir selbst aussuchen.',
      files: ['html'],
      start: { html: tripHtml('Klassenfahrt der 9b, 10. bis 14. Mai', ['Stadtrallye', 'Hafenrundfahrt', 'Planetarium'], 'Mehr über Hamburg'), css: TRIP_CSS },
      goals: [
        { text: 'Mach aus „Hamburg“ eine Hauptüberschrift. Ersetz `<p>` durch `<h1>` und `</p>` durch `</h1>`.', check: TRIP_CHECKS[0]! },
        { text: 'Füg darunter ein Bild ein. Als `src` kannst du `/img/harbour.svg`, `/img/city.svg` oder `/img/mountains.svg` verwenden. In `alt` beschreibst du, was darauf zu sehen ist.', check: TRIP_CHECKS[1]! },
        { text: 'Mach aus den drei Programmpunkten eine Liste mit `<ul>` und `<li>`.', check: TRIP_CHECKS[2]! },
        { text: 'Mach aus „Mehr über Hamburg“ einen Link mit `<a>` und `href`.', check: TRIP_CHECKS[3]! },
      ],
      hint: 'Ein Bild sieht so aus: `<img src="/img/city.svg" alt="Stadt bei Nacht">`. Bei der Liste schreibst du `<ul>` vor den ersten und `</ul>` hinter den letzten Programmpunkt. Jeder Programmpunkt steht dann zwischen `<li>` und `</li>`. Der Link beginnt mit `<a href="https://de.wikipedia.org/wiki/Hamburg">` und endet mit `</a>`.',
    },
    en: {
      title: 'Your class trip',
      task: 'The design of this page is ready, but everything is still a paragraph. Add the right tags and watch how each one changes the page. You can choose your own destination, activities and picture.',
      files: ['html'],
      start: { html: tripHtml('Class 9b trip, 10 to 14 May', ['City tour', 'Boat tour', 'Planetarium'], 'More about Hamburg'), css: TRIP_CSS },
      goals: [
        { text: 'Turn “Hamburg” into the main heading. Replace `<p>` with `<h1>` and `</p>` with `</h1>`.', check: TRIP_CHECKS[0]! },
        { text: 'Add a picture below it. For `src`, you can use `/img/harbour.svg`, `/img/city.svg` or `/img/mountains.svg`. In `alt`, describe what the picture shows.', check: TRIP_CHECKS[1]! },
        { text: 'Turn the three activities into a list with `<ul>` and `<li>`.', check: TRIP_CHECKS[2]! },
        { text: 'Turn “More about Hamburg” into a link with `<a>` and `href`.', check: TRIP_CHECKS[3]! },
      ],
      hint: 'A picture looks like this: `<img src="/img/city.svg" alt="City at night">`. For the list, write `<ul>` before the first activity and `</ul>` after the last one. Each activity goes between `<li>` and `</li>`. The link starts with `<a href="https://en.wikipedia.org/wiki/Hamburg">` and ends with `</a>`.',
    },
  },
  box: {
    de: {
      title: 'Packliste für Hamburg',
      task: 'Bisher sieht die Packliste noch ziemlich langweilig aus. Ändere die beiden vorhandenen Regeln und schreib danach eigene. Farben und Größen suchst du dir selbst aus.',
      files: ['css', 'html'],
      start: { html: packHtml('Packliste', 'wichtig', ['Gesundheitskarte', 'Regenjacke', 'Zahnbürste', 'Kopfhörer'], 'Alles eingepackt'), css: PACK_CSS },
      goals: [
        'Gib der Seite eine andere Hintergrundfarbe. Ändere dafür den Wert von `background` beim `body`.',
        'Ergänze in der Regel für `li` eine Hintergrundfarbe und mindestens `10px` Innenabstand (`padding`).',
        'Schreib eine Regel für die Klasse `wichtig`, damit wichtige Sachen eine andere Hintergrundfarbe haben.',
        'Gib im HTML einem zweiten Eintrag die Klasse `wichtig`.',
        'Schreib eine Regel für den `button` und runde seine Ecken mit mindestens `8px` ab (`border-radius`).',
      ].map((text, i) => ({ text, check: packChecks('wichtig')[i]! })),
      hint: 'Vor einen Klassennamen gehört im CSS ein Punkt. Eine neue Regel schreibst du unter die letzte schließende Klammer, zum Beispiel `.wichtig { background: gold; }`. Im HTML gibst du die Klasse ohne Punkt an, wie beim ersten Eintrag: `<li class="wichtig">`.',
    },
    en: {
      title: 'Packing list for Hamburg',
      task: 'The packing list looks pretty plain so far. Change the two rules that are already there, then write some of your own. You choose the colours and sizes.',
      files: ['css', 'html'],
      start: { html: packHtml('Packing list', 'important', ['Health insurance card', 'Rain jacket', 'Toothbrush', 'Headphones'], 'All packed'), css: PACK_CSS },
      goals: [
        'Give the page a different background colour. Change the value of `background` in the `body` rule.',
        'Add a background colour and at least `10px` of `padding` to the `li` rule.',
        'Write a rule for the class `important` to give important things a different background colour.',
        'In the HTML, give a second item the class `important`.',
        'Write a rule for the `button` and round its corners by at least `8px` (`border-radius`).',
      ].map((text, i) => ({ text, check: packChecks('important')[i]! })),
      hint: 'In CSS, a class name starts with a dot. Write a new rule below the last closing brace, for example `.important { background: gold; }`. In the HTML, leave out the dot, as in the first item: `<li class="important">`.',
    },
  },
  dom: {
    de: {
      title: 'Wohin geht der Wandertag?',
      task: 'Klick in der Vorschau mehrmals auf „Dafür“. Im Moment zählt jeder Klick als neue Stimme. Ändere den Code so, dass du nur einmal abstimmen und deine Stimme auch wieder zurücknehmen kannst.',
      files: ['js', 'css', 'html'],
      start: { html: voteHtml('Wandern in den Bergen', 'Berge und Wald', 'Dafür', 'Bist du dafür?'), css: VOTE_CSS, js: VOTE_JS },
      goals: [
        { text: 'Beim ersten Klick steigt die Zahl von 12 auf 13, beim zweiten sinkt sie wieder auf 12.', check: VOTE_CHECKS[0]! },
        { text: 'Nach dem ersten Klick hat der Button die Klasse `voted`, nach dem zweiten nicht mehr.', check: VOTE_CHECKS[1]! },
        { text: 'Nach dem ersten Klick steht in `message` ein anderer Text, nach dem zweiten wieder der ursprüngliche.', check: VOTE_CHECKS[2]! },
      ],
      hint: 'In `voted` kannst du speichern, ob du schon abgestimmt hast. Die Variable wird bisher noch nicht benutzt. Prüfe ihren Wert bei jedem Klick mit `if (voted) { … } else { … }`. In beiden Fällen änderst du `votes` und `voted`. Für die CSS-Klasse verwendest du `button.classList.add(\'voted\')` oder `.remove(\'voted\')`.',
    },
    en: {
      title: 'Where should the class go?',
      task: 'Click “Yes” in the preview a few times. Every click counts as a new vote. Change the code so you can only vote once, and a second click takes your vote back.',
      files: ['js', 'css', 'html'],
      start: { html: voteHtml('Hiking in the mountains', 'Mountains and forest', 'Yes', 'Do you want to go?'), css: VOTE_CSS, js: VOTE_JS },
      goals: [
        { text: 'The first click raises the count from 12 to 13. The second brings it back to 12.', check: VOTE_CHECKS[0]! },
        { text: 'The first click adds the class `voted` to the button and the second removes it.', check: VOTE_CHECKS[1]! },
        { text: 'The first click changes the text in `message` and the second restores the original text.', check: VOTE_CHECKS[2]! },
      ],
      hint: 'The code already has a variable called `voted` to track whether you’ve voted, but it doesn’t use it yet. Inside the click handler, check it with `if (voted) { … } else { … }`. In each branch, update `votes` and `voted`, then use `button.classList.add(\'voted\')` or `.remove(\'voted\')`.',
    },
  },
}
