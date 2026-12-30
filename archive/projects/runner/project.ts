import type { ProjectInfo } from '../../lib/projects.ts'

export default {
  id: 'runner',
  title: { de: 'Snackräuber', en: 'Snack Heist' },
  tagline: {
    de: 'Ein Waschbär, ein Sack und eine Stadt voller Donuts.',
    en: 'One raccoon, one sack and a town full of donuts.',
  },
  pitch: {
    de: 'Krümel, der Waschbär, rennt über die Dächer und klaut Snacks. Du bestimmst, wie hoch er springt, was ihm im Weg liegt und was der Mondkäse mit ihm macht.',
    en: 'Crumbs the raccoon races over the rooftops and steals snacks. You decide how high he jumps, what gets in his way and what the moon cheese does to him.',
  },
  color: '#ffad7a',
  missions: [
    {
      id: 'sky',
      title: { de: 'Deine Himmelsfarbe', en: 'Pick your sky' },
      story: {
        de: 'Orange ist hübsch, aber das hier ist jetzt deine Stadt. Giftgrün? Rosa? Mach mal!',
        en: 'Orange is nice, but this is your town now. Slime green? Pink? Go for it!',
      },
      file: 'css',
      concept: { de: 'Farben in CSS', en: 'CSS colors' },
      minutes: 5,
      steps: {
        de: [
          'Ganz oben in `style.css` steht `background: #f98e5c;`. Das ist der Himmel.',
          'Ersetze `#f98e5c` durch eine andere Farbe, zum Beispiel `skyblue`, `pink` oder `gold`.',
          'Noch Lust? Weiter unten warten die Häuser und das Fell von Krümel (`--fur`).',
        ],
        en: [
          'At the very top of `style.css` you see `background: #f98e5c;`. That is the sky.',
          'Swap `#f98e5c` for another color, like `skyblue`, `pink` or `gold`.',
          'Want more? Further down you can paint the houses and the fur of Crumbs (`--fur`).',
        ],
      },
      hint: {
        de: 'Der Strichpunkt am Ende muss stehen bleiben. Zwischen `background:` und `;` steht nur die Farbe.',
        en: 'Keep the semicolon at the end. Only the color goes between `background:` and `;`.',
      },
      solution: {
        de: '#game {\n  background: skyblue;\n  transition: background 2s;\n}',
        en: '#game {\n  background: skyblue;\n  transition: background 2s;\n}',
      },
      check: `
        const s = getComputedStyle(document.querySelector('#game'))
        const clear = s.backgroundColor === 'rgba(0, 0, 0, 0)'
        return s.backgroundImage !== 'none' || (!clear && s.backgroundColor !== 'rgb(249, 142, 92)')`,
    },
    {
      id: 'cat',
      title: { de: 'Katze auf dem Dach', en: 'Cat on the roof' },
      story: {
        de: 'Auf dem Dach ist zu wenig los. Eine schlafende Katze wäre gut. Wecken ist keine gute Idee.',
        en: 'The roof is too quiet. It needs a sleeping cat. Waking it up is a bad idea.',
      },
      file: 'html',
      concept: { de: 'HTML-Elemente und Klassen', en: 'HTML elements and classes' },
      minutes: 5,
      steps: {
        de: [
          'Such in `index.html` die Zeile `<div class="obstacle flowerpot"></div>`. „Obstacle“ heißt Hindernis.',
          'Kopier die Zeile, füg sie darunter ein und mach aus `flowerpot` das Wort `cat`.',
          'Es gibt auch `pigeon` und `antenna`. Neue Snacks: `pizza`, `fish` und `dumpling`.',
          'Erfinde ein eigenes Wort, zum Beispiel `robot`. Was taucht wohl auf?',
        ],
        en: [
          'In `index.html`, find the line `<div class="obstacle flowerpot"></div>`. An obstacle is something in the way.',
          'Copy that line, paste it below and change `flowerpot` to `cat`.',
          'There is also `pigeon` and `antenna`. New snacks: `pizza`, `fish` and `dumpling`.',
          'Make up your own word, like `robot`. What do you think shows up?',
        ],
      },
      hint: {
        de: 'Die neue Zeile muss innerhalb von `<div id="props" hidden>` stehen. Das Wort `obstacle` bleibt.',
        en: 'The new line belongs inside `<div id="props" hidden>`. Keep the word `obstacle`.',
      },
      solution: {
        de: '<div class="obstacle cat"></div>\n<div class="snack pizza"></div>',
        en: '<div class="obstacle cat"></div>\n<div class="snack pizza"></div>',
      },
      check: `
        const old = ['chimney', 'flowerpot', 'obstacle']
        return [...document.querySelectorAll('#props .obstacle')].some((el) =>
          [...el.classList].some((c) => !old.includes(c) && c !== 'drawn') || el.textContent.trim() || el.id)`,
    },
    {
      id: 'dance',
      title: { de: 'Tanzende Snacks', en: 'Dancing snacks' },
      story: {
        de: 'Im Moment hängen die Donuts nur so rum. Bring ihnen Tanzen bei!',
        en: 'Right now the donuts just hang around. Teach them to dance!',
      },
      file: 'css',
      concept: { de: 'CSS-Animation', en: 'CSS animation' },
      minutes: 8,
      steps: {
        de: [
          'Erfinde in `style.css` ganz unten eine Bewegung. Sie startet mit `@keyframes dance { }`.',
          'In die Klammern kommen zwei Posen: `from { transform: rotate(-14deg); }` und `to { transform: rotate(14deg); }`.',
          'Darunter sagst du den Snacks, dass sie tanzen sollen: `.snack { animation: dance 0.4s infinite alternate; }`',
          'Spiel mit den Zahlen. Bei `0.1s` drehen sie komplett durch.',
        ],
        en: [
          'At the bottom of `style.css`, invent a move. It starts with `@keyframes dance { }`.',
          'Put two poses inside the brackets: `from { transform: rotate(-14deg); }` and `to { transform: rotate(14deg); }`.',
          'Below that, tell the snacks to dance: `.snack { animation: dance 0.4s infinite alternate; }`',
          'Play with the numbers. At `0.1s` they go totally wild.',
        ],
      },
      hint: {
        de: 'Der Name hinter `@keyframes` und der Name hinter `animation:` müssen genau gleich sein. Und zähl die Klammern: Jede `{` braucht eine `}`.',
        en: 'The name after `@keyframes` and the name after `animation:` must match exactly. And count the brackets: every `{` needs a `}`.',
      },
      solution: {
        de: '@keyframes dance {\n  from { transform: rotate(-14deg); }\n  to   { transform: rotate(14deg); }\n}\n.snack { animation: dance 0.4s infinite alternate; }',
        en: '@keyframes dance {\n  from { transform: rotate(-14deg); }\n  to   { transform: rotate(14deg); }\n}\n.snack { animation: dance 0.4s infinite alternate; }',
      },
      check: `
        const rules = [...document.getElementById('student-css').sheet.cssRules]
        const moves = rules.filter((r) => r.type === CSSRule.KEYFRAMES_RULE && r.cssRules.length).map((r) => r.name)
        return [...document.querySelectorAll('#props .snack')].some((el) => {
          const s = getComputedStyle(el)
          return s.animationName.split(', ').some((n) => moves.includes(n)) && s.animationDuration.split(', ').some((d) => parseFloat(d) > 0)
        })`,
    },
    {
      id: 'cheese',
      title: { de: 'Mondkäse', en: 'Moon cheese' },
      story: {
        de: 'Alle wissen: Der Mond ist aus Käse. Wer davon nascht, schwebt. Und hüpft sogar über Schornsteine!',
        en: 'Everyone knows the moon is made of cheese. Take a bite and you float. You even bounce off chimneys!',
      },
      file: 'js',
      concept: { de: 'if und Timer', en: 'if and timers' },
      minutes: 10,
      steps: {
        de: [
          'Such in `script.js` die Funktion `eatSnack`. Sie läuft bei jedem Snack.',
          'Frag vor der letzten Klammer `}`, ob es Käse war: `if (event.snack === \'cheese\') { }`',
          'In die neuen Klammern kommt `gravity = 0.4`. Weniger Schwerkraft heißt: Krümel schwebt.',
          'Nach 4 Sekunden ist Schluss. Schreib darunter: `setTimeout(normalGravity, 4000)`',
          'Diese Funktion fehlt noch. Schreib sie ganz unten hin: `function normalGravity() { gravity = 0.8 }`',
        ],
        en: [
          'In `script.js`, find the function `eatSnack`. It runs for every snack.',
          'Before its last bracket `}`, ask if it was cheese: `if (event.snack === \'cheese\') { }`',
          'Inside the new brackets, write `gravity = 0.4`. Less gravity means Crumbs floats.',
          'It should end after 4 seconds. Below that, write `setTimeout(normalGravity, 4000)`',
          'That function does not exist yet. Add it at the very bottom: `function normalGravity() { gravity = 0.8 }`',
        ],
      },
      hint: {
        de: 'Beim Vergleichen brauchst du drei Gleichzeichen: `===`. Und `cheese` steht in Anführungszeichen.',
        en: 'To compare, you need three equals signs: `===`. And `cheese` needs quote marks.',
      },
      solution: {
        de: `// In eatSnack, vor der letzten Klammer:
  if (event.snack === 'cheese') {
    gravity = 0.4
    playSound('power')
    say('Mondkäse!')
    setTimeout(normalGravity, 4000)
  }

// Ganz unten:
function normalGravity() {
  gravity = 0.8
}`,
        en: `// In eatSnack, before the last bracket:
  if (event.snack === 'cheese') {
    gravity = 0.4
    playSound('power')
    say('Moon cheese!')
    setTimeout(normalGravity, 4000)
  }

// At the very bottom:
function normalGravity() {
  gravity = 0.8
}`,
      },
      check: `
        document.querySelector('#start button').click()
        heist.calm()
        for (const name of heist.names()) {
          const a = heist.look()
          heist.feed(name)
          const b = heist.look()
          if (a.gravity !== b.gravity || a.power !== b.power || Math.abs(a.speed - b.speed) > 0.9) return true
        }
        return false`,
    },
    {
      id: 'double-jump',
      title: { de: 'Doppelsprung mit Salto', en: 'Double jump with a flip' },
      story: {
        de: 'Einmal springen kann jeder Waschbär. Krümel will in der Luft noch mal. Den Salto gibt es gratis dazu.',
        en: 'Any raccoon can jump once. Crumbs wants to jump again in mid-air. The flip comes for free.',
      },
      file: 'js',
      concept: { de: 'Variablen als Zähler', en: 'Variables that count' },
      minutes: 10,
      steps: {
        de: [
          'Leg oben bei den Zahlen einen Zähler an: `let jumpsLeft = 2`. So viele Sprünge sind noch übrig.',
          'Ändere in der Funktion `jump` die Frage `isOnRoof()` zu `jumpsLeft > 0`.',
          'Jeder Sprung kostet einen. Schreib vor `leap(jumpPower)` die Zeile `jumpsLeft = jumpsLeft - 1`.',
          'Bei der Landung gibt es zwei neue. Schreib ganz unten: `game.addEventListener(\'land\', land)`',
          'Und darunter: `function land() { jumpsLeft = 2 }`',
        ],
        en: [
          'At the top, next to the numbers, add a counter: `let jumpsLeft = 2`. That is how many jumps are left.',
          'In the function `jump`, change the question `isOnRoof()` to `jumpsLeft > 0`.',
          'Every jump costs one. Before `leap(jumpPower)`, write `jumpsLeft = jumpsLeft - 1`.',
          'Landing gives you two new ones. At the very bottom, write `game.addEventListener(\'land\', land)`',
          'And below that: `function land() { jumpsLeft = 2 }`',
        ],
      },
      hint: {
        de: 'Klappt nur einmal? Dann wird `jumpsLeft` bei der Landung nicht wieder 2. Schau dir die letzten zwei Zeilen an.',
        en: 'Works only once? Then `jumpsLeft` does not go back to 2 when he lands. Check your last two lines.',
      },
      solution: {
        de: `// Oben bei den Zahlen:
let jumpsLeft = 2

// Die neue Funktion jump:
function jump() {
  if (jumpsLeft > 0) {
    jumpsLeft = jumpsLeft - 1
    leap(jumpPower)
    playSound('jump')
  }
}

// Ganz unten:
game.addEventListener('land', land)
function land() {
  jumpsLeft = 2
}`,
        en: `// At the top, next to the numbers:
let jumpsLeft = 2

// The new jump function:
function jump() {
  if (jumpsLeft > 0) {
    jumpsLeft = jumpsLeft - 1
    leap(jumpPower)
    playSound('jump')
  }
}

// At the very bottom:
game.addEventListener('land', land)
function land() {
  jumpsLeft = 2
}`,
      },
      check: `
        document.querySelector('#start button').click()
        heist.calm()
        for (let round = 0; round < 2; round++) {
          const before = heist.leaps
          heist.press()
          heist.step(8)
          if (!(heist.height > 0)) return false
          heist.press()
          if (heist.leaps !== before + 2) return false
          for (let i = 0; i < 40 && heist.height > 0; i++) heist.step(30)
        }
        return true`,
    },
    {
      id: 'night',
      title: { de: 'Es wird Nacht', en: 'Night falls' },
      story: {
        de: 'Echte Snackräuber arbeiten nachts. Ab 10 Snacks geht der Mond auf und in den Fenstern brennt Licht.',
        en: 'Real snack thieves work at night. At 10 snacks the moon comes up and the windows light up.',
      },
      file: 'js',
      concept: { de: 'Klassen mit JavaScript setzen', en: 'Adding a class with JavaScript' },
      minutes: 10,
      steps: {
        de: [
          'Such in `script.js` die Funktion `eatSnack`. Frag vor ihrer letzten Klammer: `if (score === 10) { }`',
          'In die neuen Klammern kommt `game.classList.add(\'night\')`. Mond und Sterne kennen diese Klasse schon.',
          'Der Himmel noch nicht. Schreib in `style.css` ganz unten: `#game.night { background: midnightblue; }`',
          'Neues Spiel, neuer Tag: Schreib in `startGame` die Zeile `game.classList.remove(\'night\')`.',
        ],
        en: [
          'In `script.js`, find the function `eatSnack`. Before its last bracket, ask: `if (score === 10) { }`',
          'Inside the new brackets, write `game.classList.add(\'night\')`. The moon and stars already know this class.',
          'The sky does not. At the bottom of `style.css`, write `#game.night { background: midnightblue; }`',
          'New game, new day: in `startGame`, add the line `game.classList.remove(\'night\')`.',
        ],
      },
      hint: {
        de: 'Du willst nicht so lange warten? Nimm zum Testen `score === 1`. In CSS steht zwischen `#game` und `.night` kein Leerzeichen.',
        en: 'Do not want to wait? Use `score === 1` while testing. In CSS there is no space between `#game` and `.night`.',
      },
      solution: {
        de: `// script.js, in eatSnack vor der letzten Klammer:
  if (score === 10) {
    game.classList.add('night')
    playSound('night')
  }

// script.js, in startGame:
  game.classList.remove('night')

/* style.css, ganz unten: */
#game.night { background: midnightblue; }`,
        en: `// script.js, in eatSnack before the last bracket:
  if (score === 10) {
    game.classList.add('night')
    playSound('night')
  }

// script.js, in startGame:
  game.classList.remove('night')

/* style.css, at the very bottom: */
#game.night { background: midnightblue; }`,
      },
      check: `
        const game = document.querySelector('#game')
        const sky = () => getComputedStyle(game).backgroundColor + getComputedStyle(game).backgroundImage
        game.style.transition = 'none'
        document.querySelector('#start button').click()
        heist.calm()
        const day = sky()
        let dark = false
        for (let i = 0; i < 60 && !dark; i++) {
          heist.feed('donut')
          dark = sky() !== day
        }
        game.style.transition = ''
        return dark`,
    },
    {
      id: 'best',
      title: { de: 'Dein Rekord', en: 'Beat your best' },
      story: {
        de: 'Kein Steckbrief ohne Rekord. Dann gib das Gerät weiter: Wer klaut mehr?',
        en: 'Every wanted poster needs a record. Then pass it on: who can steal more?',
      },
      file: 'js',
      concept: { de: 'Merken und vergleichen', en: 'Remember and compare' },
      minutes: 12,
      steps: {
        de: [
          'Erst der Platz dafür: Schreib in `index.html` über den Button `Nochmal!` die Zeile `<p>Rekord: <b id="best">0</b></p>`.',
          'Jetzt `script.js`: Leg oben bei den Zahlen `let best = 0` an.',
          'In der Funktion `crash`, vor der letzten Klammer: `if (score > best) { best = score }`',
          'Direkt darunter zeigst du den Rekord an: `document.querySelector(\'#best\').textContent = best`',
        ],
        en: [
          'First, make room for it: in `index.html`, above the button `Run again!`, add `<p>Best heist: <b id="best">0</b></p>`.',
          'Now `script.js`: at the top, next to the numbers, add `let best = 0`.',
          'In the function `crash`, before the last bracket: `if (score > best) { best = score }`',
          'Right below, show the record: `document.querySelector(\'#best\').textContent = best`',
        ],
      },
      hint: {
        de: 'Die Anzeige gehört hinter die Klammern vom `if`, nicht hinein. In HTML heißt es `id="best"`, in JavaScript `#best`.',
        en: 'The line that shows the record goes after the brackets of the `if`, not inside. HTML says `id="best"`, JavaScript says `#best`.',
      },
      solution: {
        de: `<!-- index.html, über dem Button: -->
<p>Rekord: <b id="best">0</b></p>

// script.js, oben bei den Zahlen:
let best = 0

// script.js, in crash vor der letzten Klammer:
  if (score > best) {
    best = score
  }
  document.querySelector('#best').textContent = best`,
        en: `<!-- index.html, above the button: -->
<p>Best heist: <b id="best">0</b></p>

// script.js, at the top next to the numbers:
let best = 0

// script.js, in crash before the last bracket:
  if (score > best) {
    best = score
  }
  document.querySelector('#best').textContent = best`,
      },
      check: `
        const play = (snacks) => {
          document.querySelector(snacks > 1 ? '#start button' : '#over button').click()
          heist.calm()
          for (let i = 0; i < snacks; i++) heist.feed('donut')
          for (let i = 0; i < 9 && heist.running; i++) heist.crash()
        }
        play(7)
        const record = document.querySelector('#score').textContent.trim()
        play(1)
        const now = document.querySelector('#score').textContent.trim()
        const numbers = document.querySelector('#game').innerText.match(/\\d+/g) ?? []
        return record !== now && numbers.includes(record)`,
    },
  ],
  ideas: {
    de: [
      'Ändere die Sprüche: Was sagt Krümel bei `say()`? Und was nach einem Crash?',
      'Drei Leben: Zähl in `crash` mit und ruf `stopRunning()` erst beim letzten auf. Vorher stolpert Krümel nur.',
      'Zeichne dein eigenes Hindernis: `<div class="obstacle robot"></div>` in HTML, dann `.robot` mit `width`, `height` und `background` in CSS.',
      'Pizza zählt fünffach: noch ein `if` in `eatSnack`.',
      'Ein Snack, der den Turbo zündet: Setz `speed` für drei Sekunden auf 12.',
      'Baue eine Schneestadt, eine Wüstenstadt oder eine Stadt auf dem Mars. Dafür brauchst du nur Farben.',
    ],
    en: [
      'Change the lines: what does Crumbs shout in `say()`? And what after a crash?',
      'Three lives: count in `crash` and call `stopRunning()` only for the last one. Before that, Crumbs just stumbles.',
      'Draw your own obstacle: `<div class="obstacle robot"></div>` in HTML, then `.robot` with `width`, `height` and `background` in CSS.',
      'Pizza counts five times: add another `if` in `eatSnack`.',
      'A turbo snack: set `speed` to 12 for three seconds.',
      'Build a snow town, a desert town or a town on Mars. All you need is colors.',
    ],
  },
} satisfies ProjectInfo
