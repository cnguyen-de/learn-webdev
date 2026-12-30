import type { ProjectInfo } from '../../lib/projects.ts'

export default {
  id: 'pet',
  title: { de: 'Gustav der Große', en: 'Gustav the Great' },
  tagline: {
    de: '14 Zentimeter Eule, 100 Prozent Adler. Findet er jedenfalls.',
    en: '14 centimetres of owl, 100 percent eagle. At least he thinks so.',
  },
  pitch: {
    de: 'Gustav zieht bei dir ein: eine winzige Eule mit riesigem Ego, Hunger auf Kekse und Angst im Dunkeln. Du bestimmst, wie er aussieht, was er sagt und welche Tricks er kann.',
    en: 'Gustav is moving in with you: a tiny owl with a huge ego, a cookie problem and a fear of the dark. You decide what he looks like, what he says and which tricks he can do.',
  },
  color: '#8fd3c6',
  missions: [
    {
      id: 'fur',
      title: { de: 'Neue Federn, bitte', en: 'New feathers, please' },
      story: {
        de: 'Gustav findet Blaugrün „ganz okay“. Ganz okay reicht ihm aber nicht. Gib ihm einen Look, den man sich merkt!',
        en: 'Gustav thinks teal is “quite all right”. Quite all right is not good enough for him. Give him a look nobody forgets!',
      },
      file: 'css',
      concept: { de: 'Farben in CSS', en: 'Colours in CSS' },
      minutes: 5,
      steps: {
        de: [
          'Such ganz oben in `style.css` die Zeile mit `--fur`. Das ist die Farbe seiner Federn.',
          'Schreib statt `darkcyan` eine andere Farbe, zum Beispiel `tomato`, `hotpink`, `slateblue` oder `yellowgreen`.',
          'Weiter so: Bauch, Schnabel und Augen stehen direkt darunter.',
        ],
        en: [
          'Find the line with `--fur` at the very top of `style.css`. That is the colour of his feathers.',
          'Replace `darkcyan` with another colour, for example `tomato`, `hotpink`, `slateblue` or `yellowgreen`.',
          'Keep going: belly, beak and eyes are right below.',
        ],
      },
      hint: {
        de: 'Farbnamen sind immer englisch und ohne Leerzeichen. Der Strichpunkt am Ende muss stehen bleiben: `--fur: tomato;`',
        en: 'Colour names have no spaces, like `hotpink`. Keep the semicolon at the end: `--fur: tomato;`',
      },
      solution: { de: '/* style.css */\n--fur: tomato;', en: '/* style.css */\n--fur: tomato;' },
      check: `
        const probe = document.createElement('i')
        probe.style.color = 'darkcyan'
        document.body.append(probe)
        const old = getComputedStyle(probe).color
        const now = getComputedStyle(document.querySelector('.pet .body')).getPropertyValue('--fur').trim()
        probe.style.color = now
        const color = getComputedStyle(probe).color
        probe.remove()
        return now !== '' && color !== old && color !== 'rgb(23, 138, 138)'`,
    },
    {
      id: 'hat',
      title: { de: 'Krone auf!', en: 'Crown time!' },
      story: {
        de: 'Ein Herrscher ohne Krone? Peinlich. Setz Gustav etwas auf den Kopf, das zu seinem Ego passt.',
        en: 'A ruler without a crown? Embarrassing. Put something on his head that fits his ego.',
      },
      file: 'html',
      concept: { de: 'HTML-Elemente verschachteln', en: 'Nesting HTML elements' },
      minutes: 5,
      steps: {
        de: [
          'Such in `index.html` den Kopf: `<div class="head">`.',
          'Schreib in die Zeile darunter, also noch vor `</div>`: `<div class="hat crown"></div>`',
          'Drück auf den Knopf über der Vorschau. Sitzt?',
          'Probier statt `crown` auch `wizard`, `party`, `beanie`, `cowboy` oder `propeller`.',
        ],
        en: [
          'Find the head in `index.html`: `<div class="head">`.',
          'On the line below it, before its `</div>`, write: `<div class="hat crown"></div>`',
          'Press the button above the preview. Does it fit?',
          'Instead of `crown`, also try `wizard`, `party`, `beanie`, `cowboy` or `propeller`.',
        ],
      },
      hint: {
        de: 'Der Hut muss IN den Kopf, also zwischen `<div class="head">` und das nächste `</div>`. Dann wackelt er auch mit.',
        en: 'The hat goes INSIDE the head, between `<div class="head">` and the next `</div>`. That way it wobbles along.',
      },
      solution: {
        de: '<!-- index.html -->\n<div class="head">\n  <div class="hat crown"></div>\n</div>',
        en: '<!-- index.html -->\n<div class="head">\n  <div class="hat crown"></div>\n</div>',
      },
      check: `
        const hat = document.querySelector('.pet .hat')
        return !!hat && hat.getBoundingClientRect().width > 5`,
    },
    {
      id: 'sayings',
      title: { de: 'Große Klappe', en: 'Big mouth' },
      story: {
        de: 'Stups Gustav an und er gibt an. Leider kennt er nur drei Sprüche. Bring ihm deine bei: Witze, Insider, Unsinn.',
        en: 'Poke Gustav and he starts to brag. Sadly he only knows three lines. Teach him yours: jokes, inside jokes, nonsense.',
      },
      file: 'js',
      concept: { de: 'Listen (Arrays) in JavaScript', en: 'Lists (arrays) in JavaScript' },
      minutes: 5,
      steps: {
        de: [
          'Such in `script.js` die Liste `sayings`. Das ist englisch für Sprüche.',
          'Schreib mindestens zwei eigene Sprüche dazu, jeden in eine neue Zeile vor der Klammer `]`.',
          'Jeder Spruch braucht Anführungszeichen drumherum und ein Komma dahinter: `\'Ich esse nur Bio-Kekse.\',`',
          'Starte neu und stups Gustav ein paar Mal an.',
        ],
        en: [
          'Find the list `sayings` in `script.js`.',
          'Add at least two lines of your own, each on a new line before the bracket `]`.',
          'Each one needs quote marks around it and a comma after it: `\'I only eat organic cookies.\',`',
          'Restart and poke Gustav a few times.',
        ],
      },
      hint: {
        de: 'Fehlermeldung? Meist fehlt ein Komma oder ein Anführungszeichen. Steckt ein \' in deinem Spruch, nimm außen doppelte: `"So geht\'s!"`',
        en: 'Got an error? Usually a comma or a quote mark is missing. If your line has a \' in it, use double quotes outside: `"I\'m the boss!"`',
      },
      solution: {
        de: "// script.js\nconst sayings = [\n  'Ich bin quasi ein Adler.',\n  'Vorsicht, wildes Raubtier!',\n  'Hast du da etwa einen Keks?',\n  'Ich esse nur Bio-Kekse.',\n  'Was macht eine Eule im Supermarkt? Uhu kaufen!',\n]",
        en: "// script.js\nconst sayings = [\n  'I am basically an eagle.',\n  'Careful, wild predator!',\n  'Is that a cookie in your pocket?',\n  'I only eat organic cookies.',\n  'Knock knock. Hoo is there? Me!',\n]",
      },
      check: `
        const old = ['Ich bin quasi ein Adler.', 'Vorsicht, wildes Raubtier!', 'Hast du da etwa einen Keks?',
          'I am basically an eagle.', 'Careful, wild predator!', 'Is that a cookie in your pocket?']
        const heard = new Set()
        for (let i = 0; i < 40; i++) {
          document.querySelector('.pet').click()
          heard.add(document.querySelector('.bubble').textContent.trim())
        }
        return [...heard].filter((words) => words && !old.includes(words)).length >= 2`,
    },
    {
      id: 'night',
      title: { de: 'Licht aus, Sterne an', en: 'Lights out, stars on' },
      story: {
        de: 'Drück auf „Schlafen“: Gustav schnarcht am helllichten Tag. Mach ihm eine richtige Nacht. Die Lampe bleibt an, er hat nämlich Angst im Dunkeln. (Pssst!)',
        en: 'Press “Sleep”: Gustav snores in broad daylight. Give him a proper night. The lamp stays on, because he is afraid of the dark. (Shhh!)',
      },
      file: 'css',
      concept: { de: 'Eine eigene CSS-Klasse', en: 'Your own CSS class' },
      minutes: 7,
      steps: {
        de: [
          'Wenn Gustav schläft, bekommt das Baumhaus die Klasse `night`. Nur gibt es dafür noch keine Regel.',
          'Schreib ganz unten in `style.css` eine neue Regel: `.night { }`',
          'In die geschweiften Klammern kommen drei Zeilen: `--darkness: 0.8;` und `--sky: midnightblue;` und `--wall: rosybrown;`',
          'Drück auf „Schlafen“. Zu gruselig? Dann ändere die Zahl. `0` ist hell, `1` ist stockdunkel.',
        ],
        en: [
          'When Gustav sleeps, the tree house gets the class `night`. There is just no rule for it yet.',
          'At the very bottom of `style.css`, write a new rule: `.night { }`',
          'Three lines go inside the curly brackets: `--darkness: 0.8;` and `--sky: midnightblue;` and `--wall: rosybrown;`',
          'Press “Sleep”. Too spooky? Change the number. `0` is bright, `1` is pitch dark.',
        ],
      },
      hint: {
        de: 'Vergiss den Punkt vor `night` nicht. Und die Regel muss unter `.room` stehen, denn in CSS gewinnt, was weiter unten steht.',
        en: 'Don\'t forget the dot before `night`. And the rule must be below `.room`, because in CSS the later rule wins.',
      },
      solution: {
        de: '/* style.css, ganz unten */\n.night {\n  --darkness: 0.8;\n  --sky: midnightblue;\n  --wall: rosybrown;\n}',
        en: '/* style.css, at the bottom */\n.night {\n  --darkness: 0.8;\n  --sky: midnightblue;\n  --wall: rosybrown;\n}',
      },
      check: `
        return (async () => {
          const room = document.querySelector('.room')
          const names = ['--darkness', '--sky', '--wall', '--floor', '--rug', 'background-color', 'background-image', 'filter', 'opacity']
          const look = () => names.map((name) => getComputedStyle(room).getPropertyValue(name)).join()
          room.classList.remove('night')
          const day = look()
          room.classList.add('night')
          await new Promise((r) => setTimeout(r, 500))
          return look() !== day
        })()`,
    },
    {
      id: 'mood',
      title: { de: 'Drama, Baby!', en: 'Drama, baby!' },
      story: {
        de: 'Egal ob satt oder halb verhungert: Gustav guckt immer gleich. Dabei ist er eine echte Dramaqueen. Lass ihn zeigen, was er fühlt.',
        en: 'Full or half starved, Gustav always looks the same. But deep down he is a total drama queen. Let him show his feelings.',
      },
      file: 'js',
      concept: { de: 'Entscheiden mit if und else', en: 'Deciding with if and else' },
      minutes: 8,
      steps: {
        de: [
          'Such in `script.js` die Funktion `update`. Sie läuft jede Sekunde.',
          'Schreib in die Funktion, vor ihre letzte `}`: Wenn `food < 30` ist, dann `face(\'sad\')`.',
          'Häng ein `else if` an: Wenn `joy > 80` ist, dann `face(\'love\')`.',
          'Am Ende kommt `else` mit `face(\'calm\')`, damit er sich wieder beruhigt.',
          'Zum Testen: Setz ganz oben `food` auf `20`. Danach füttern!',
        ],
        en: [
          'Find the function `update` in `script.js`. It runs every second.',
          'Inside the function, before its last `}`, write: if `food < 30`, then `face(\'sad\')`.',
          'Add an `else if`: if `joy > 80`, then `face(\'love\')`.',
          'Finish with an `else` and `face(\'calm\')`, so he can calm down again.',
          'To test it, set `food` to `20` at the very top. Then feed him!',
        ],
      },
      hint: {
        de: 'So fängt es an: `if (food < 30) { face(\'sad\') } else if (…) { … } else { … }`. Es gibt auch `happy`, `angry`, `sleepy` und `surprised`.',
        en: 'It starts like this: `if (food < 30) { face(\'sad\') } else if (…) { … } else { … }`. There are also `happy`, `angry`, `sleepy` and `surprised`.',
      },
      solution: {
        de: "// script.js, in der Funktion update\nif (food < 30) {\n  face('sad')\n} else if (joy > 80) {\n  face('love')\n} else {\n  face('calm')\n}",
        en: "// script.js, inside the function update\nif (food < 30) {\n  face('sad')\n} else if (joy > 80) {\n  face('love')\n} else {\n  face('calm')\n}",
      },
      check: `
        return (async () => {
          const pet = document.querySelector('.pet')
          const seen = new Set([pet.className])
          const levels = [100, 50, 5]
          for (const f of levels) for (const e of levels) for (const j of levels) {
            food = f; energy = e; joy = j
            update()
            seen.add(pet.className)
          }
          if (seen.size > 1) return true
          for (const level of [8, 97]) {
            food = energy = joy = level
            await new Promise((r) => setTimeout(r, 1150))
            seen.add(pet.className)
          }
          return seen.size > 1
        })()`,
    },
    {
      id: 'trick',
      title: { de: 'Kopf-Karussell', en: 'Head carousel' },
      story: {
        de: 'Echte Eulen drehen den Kopf um 270 Grad. Gustav sagt: „Anfänger!“ Bring ihm die volle Runde bei, mit eigenem Button.',
        en: 'Real owls can turn their head by 270 degrees. Gustav says: “Beginners!” Teach him the full spin, with its own button.',
      },
      file: 'html',
      concept: { de: 'HTML, CSS und JavaScript im Team', en: 'HTML, CSS and JavaScript as a team' },
      minutes: 10,
      steps: {
        de: [
          '`index.html`: Schreib unter den Schlafen-Button einen neuen: `<button id="spin">Drehen</button>`',
          '`style.css`, ganz unten: `.spin .head { animation: spin 1s; }`',
          'Direkt darunter kommt die Bewegung: `@keyframes spin { 100% { transform: rotate(360deg); } }`',
          '`script.js`, ganz unten: Hol dir den Button mit `querySelector(\'#spin\')` und starte bei einem Klick `trick(\'spin\')`. Schau dir ab, wie es bei `#play` geht.',
        ],
        en: [
          '`index.html`: below the Sleep button, add a new one: `<button id="spin">Spin</button>`',
          '`style.css`, at the bottom: `.spin .head { animation: spin 1s; }`',
          'The movement goes right below it: `@keyframes spin { 100% { transform: rotate(360deg); } }`',
          '`script.js`, at the bottom: get the button with `querySelector(\'#spin\')` and start `trick(\'spin\')` on a click. Peek at how `#play` does it.',
        ],
      },
      hint: {
        de: 'Das Wort `spin` muss überall gleich geschrieben sein: im Button, in der CSS-Regel, bei `@keyframes` und in `trick(\'spin\')`.',
        en: 'The word `spin` must be spelled the same everywhere: in the button, the CSS rule, `@keyframes` and `trick(\'spin\')`.',
      },
      solution: {
        de: "<!-- index.html, unter dem Schlafen-Button -->\n<button id=\"spin\">Drehen</button>\n\n/* style.css, ganz unten */\n.spin .head { animation: spin 1s; }\n\n@keyframes spin {\n  100% { transform: rotate(360deg); }\n}\n\n// script.js, ganz unten\ndocument.querySelector('#spin').addEventListener('click', function () {\n  trick('spin')\n  say('Mir ist schlecht.')\n})",
        en: "<!-- index.html, below the Sleep button -->\n<button id=\"spin\">Spin</button>\n\n/* style.css, at the bottom */\n.spin .head { animation: spin 1s; }\n\n@keyframes spin {\n  100% { transform: rotate(360deg); }\n}\n\n// script.js, at the bottom\ndocument.querySelector('#spin').addEventListener('click', function () {\n  trick('spin')\n  say('I feel sick.')\n})",
      },
      check: `
        return (async () => {
          const pet = document.querySelector('.pet')
          const buttons = [...document.querySelectorAll('button')].filter((b) => !['feed', 'play', 'sleep'].includes(b.id))
          for (const button of buttons) {
            button.click()
            await new Promise((r) => setTimeout(r, 80))
            const moves = pet.getAnimations({ subtree: true }).map((a) => a.animationName).filter((n) => n && !n.startsWith('g-') && n !== 'hop')
            if (moves.length) return true
          }
          return false
        })()`,
    },
    {
      id: 'rain',
      title: { de: 'Es regnet Kekse!', en: 'It is raining cookies!' },
      story: {
        de: 'Finale! Bau ein Minispiel: Kekse fallen vom Himmel und Gustav rennt deiner Maus hinterher (oder deinem Finger, oder den Pfeiltasten). Wie viele schnappt ihr?',
        en: 'The finale! Build a mini game: cookies fall from the sky and Gustav runs after your mouse (or your finger, or the arrow keys). How many can you two catch?',
      },
      file: 'html',
      concept: { de: 'Punkte zählen mit Events', en: 'Counting points with events' },
      minutes: 12,
      steps: {
        de: [
          '`index.html`: Bau noch einen Button: `<button id="rain">Keksregen</button>`',
          '`script.js`, ganz unten: Leg einen Zähler an: `let caught = 0`',
          'Bei einem Klick auf `#rain` setzt du `caught` auf `0` und startest `snackRain(\'cookie\', 15)`. Die 15 ist die Anzahl.',
          'Schnappt Gustav einen Keks, meldet er das Event `catch`. Hör mit `pet.addEventListener(\'catch\', function () { })` darauf.',
          'Zähl darin `caught` um 1 hoch und lass ihn den Punktestand sagen: `say(\'Gefangen: \' + caught)`',
        ],
        en: [
          '`index.html`: add one more button: `<button id="rain">Cookie rain</button>`',
          '`script.js`, at the bottom: create a counter: `let caught = 0`',
          'On a click on `#rain`, set `caught` to `0` and start `snackRain(\'cookie\', 15)`. The 15 is how many fall.',
          'When Gustav catches one, he sends the event `catch`. Listen for it with `pet.addEventListener(\'catch\', function () { })`.',
          'Inside, add 1 to `caught` and let him say the score: `say(\'Caught: \' + caught)`',
        ],
      },
      hint: {
        de: 'Hochzählen geht so: `caught = caught + 1`. Und die Kekse machen auch satt, wenn du noch `food = limit(food + 5)` dazuschreibst.',
        en: 'Counting up works like this: `caught = caught + 1`. The cookies also fill him up if you add `food = limit(food + 5)`.',
      },
      solution: {
        de: "<!-- index.html, unter dem Schlafen-Button -->\n<button id=\"rain\">Keksregen</button>\n\n// script.js, ganz unten\nlet caught = 0\n\ndocument.querySelector('#rain').addEventListener('click', function () {\n  caught = 0\n  snackRain('cookie', 15)\n})\n\npet.addEventListener('catch', function () {\n  caught = caught + 1\n  food = limit(food + 5)\n  say('Gefangen: ' + caught)\n})",
        en: "<!-- index.html, below the Sleep button -->\n<button id=\"rain\">Cookie rain</button>\n\n// script.js, at the bottom\nlet caught = 0\n\ndocument.querySelector('#rain').addEventListener('click', function () {\n  caught = 0\n  snackRain('cookie', 15)\n})\n\npet.addEventListener('catch', function () {\n  caught = caught + 1\n  food = limit(food + 5)\n  say('Caught: ' + caught)\n})",
      },
      check: `
        return (async () => {
          const pet = document.querySelector('.pet')
          const bubble = document.querySelector('.bubble')
          const pause = (ms) => new Promise((r) => setTimeout(r, ms))
          const buttons = [...document.querySelectorAll('button')].filter((b) => !['play', 'sleep'].includes(b.id))
          for (const button of buttons) button.click()
          for (let i = 0; i < 20 && !document.querySelector('.falling'); i++) await pause(100)
          if (!document.querySelector('.falling')) return false
          food = 40
          const before = bubble.textContent + food
          pet.dispatchEvent(new CustomEvent('catch', { bubbles: true }))
          pet.dispatchEvent(new CustomEvent('catch', { bubbles: true }))
          await pause(50)
          return bubble.textContent + food !== before
        })()`,
    },
  ],
  ideas: {
    de: [
      'Neue Möbel: Schreib in `index.html` noch ein `<div class="thing guitar"></div>` und schieb es in `style.css` mit `left` und `bottom` an seinen Platz. Ein Emoji im `div` geht auch!',
      'Spezialmenü: `eat()` nimmt auch Emojis. Bau einen Button für dein Lieblingsessen.',
      'Zwei Köpfe? Kopier den ganzen `head`, gib der Kopie eine eigene Klasse und schieb sie mit CSS zur Seite. Willkommen, Gustav und Gustav.',
      'Noch ein Trick: Mit `scale(0.2)` wird Gustav winzig, mit `translateY(-200px)` hebt er ab. Was passiert bei `skew(30deg)`?',
      'Beim Streicheln meldet Gustav das Event `stroke`. Lass ihn dabei schnurren, rot werden oder peinliche Geheimnisse verraten.',
      'Rekordjagd: Merk dir in einer Variable `best` die meisten gefangenen Kekse und zeig den Rekord an.',
    ],
    en: [
      'New furniture: add another `<div class="thing guitar"></div>` in `index.html` and move it with `left` and `bottom` in `style.css`. An emoji inside the `div` works too!',
      'Special menu: `eat()` also takes emoji. Build a button for your favourite food.',
      'Two heads? Copy the whole `head`, give the copy its own class and move it aside with CSS. Welcome, Gustav and Gustav.',
      'One more trick: `scale(0.2)` makes Gustav tiny, `translateY(-200px)` makes him take off. What does `skew(30deg)` do?',
      'When you stroke Gustav, he sends the event `stroke`. Make him purr, blush or spill embarrassing secrets.',
      'Record hunt: keep the most cookies ever caught in a variable called `best` and show the record.',
    ],
  },
} satisfies ProjectInfo
