import type { ProjectInfo } from '../../lib/projects.ts'

export default {
  id: 'quest',
  title: { de: 'Krümelinsel', en: 'Crumb Island' },
  tagline: {
    de: 'Tipp einen Buchstaben, und auf der Insel wächst ein Baum. Oder eine Brücke. Oder Lava.',
    en: 'Type a letter and a tree grows on the island. Or a bridge. Or lava.',
  },
  pitch: {
    de: 'Du baust dein eigenes kleines Abenteuerspiel: Die ganze Insel ist ein Text, den du umschreiben kannst. Erfinde Tiere mit frechen Sprüchen, lass es Nacht werden und bring den Leuchtturm zum Leuchten.',
    en: 'You build your own little adventure game: the whole island is a piece of text that you can rewrite. Invent animals with cheeky lines, make night fall and get the lighthouse shining again.',
  },
  color: '#7fd3c4',
  missions: [
    {
      id: 'bridge',
      title: { de: 'Bau eine Brücke', en: 'Build a bridge' },
      story: {
        de: 'Maus Pip sitzt auf der kleinen Insel fest und winkt. Zwei Zeichen von dir, und Pip ist gerettet.',
        en: 'Pip the mouse is stuck on the little island, waving. Two key presses from you, and Pip is saved.',
      },
      file: 'js',
      concept: { de: 'Eine Karte aus Text', en: 'A map made of text' },
      minutes: 5,
      steps: {
        de: [
          'Such in der Karte `map` die Zeile mit dem `P`. Das ist Pip.',
          'Links von Pip stehen zwei `~`. Das ist Wasser. Ersetze beide durch `=`.',
          'Starte neu und lauf rüber zu Pip! Der Knopf mit der Karte zeigt dir die ganze Insel.',
        ],
        en: [
          'In the `map`, find the line with the `P`. That is Pip.',
          'To the left of Pip there are two `~`. That is water. Replace both with `=`.',
          'Run it again and walk over to Pip! The map button shows you the whole island.',
        ],
      },
      hint: {
        de: 'Die Zeile soll so aussehen: `~,...@...*..,,==,P,~`. Lösch genau zwei `~` und tipp genau zwei `=`. Sonst verrutscht die Zeile.',
        en: 'The line should look like this: `~,...@...*..,,==,P,~`. Delete exactly two `~` and type exactly two `=`, or the line will slip sideways.',
      },
      solution: { de: `  '~,...@...*..,,==,P,~',`, en: `  '~,...@...*..,,==,P,~',` },
      check: `
        if (islandTest.cells('Pip').length) return islandTest.canReach('Pip')
        return islandTest.cells('bridge').length > 0`,
    },
    {
      id: 'night',
      title: { de: 'Lass es Nacht werden', en: 'Make night fall' },
      story: {
        de: 'Tagsüber schlafen die Glühwürmchen. Mach das Licht aus und schau, wer rauskommt.',
        en: 'The fireflies sleep all day. Turn off the light and see who comes out.',
      },
      file: 'css',
      concept: { de: 'Durchsichtige Farben', en: 'See-through colours' },
      minutes: 6,
      steps: {
        de: [
          'Such in `style.css` den Block `#sky`.',
          'Ersetze `transparent` durch `rgb(15 25 80 / 60%)`. Die ersten drei Zahlen mischen Rot, Grün und Blau. `60%` sagt, wie dicht die Farbe ist.',
          'Dreh an den Zahlen, bis dir deine Nacht gefällt.',
          'Bonus: Gib dir eine Laterne! Schreib stattdessen `background: radial-gradient(circle at var(--hero-x) var(--hero-y), transparent, rgb(15 25 80 / 80%) 260px);`',
        ],
        en: [
          'Find the `#sky` block in `style.css`.',
          'Replace `transparent` with `rgb(15 25 80 / 60%)`. The first three numbers mix red, green and blue. `60%` says how thick the colour is.',
          'Play with the numbers until you like your night.',
          'Bonus: carry a lantern! Write this instead: `background: radial-gradient(circle at var(--hero-x) var(--hero-y), transparent, rgb(15 25 80 / 80%) 260px);`',
        ],
      },
      hint: {
        de: 'Zwischen `background:` und dem Strichpunkt steht genau eine Farbe. Hast du beide Klammern und das `/` drin?',
        en: 'There is exactly one colour between `background:` and the semicolon. Do you have both brackets and the `/`?',
      },
      solution: {
        de: `#sky {
  background: radial-gradient(
    circle at var(--hero-x) var(--hero-y),
    transparent, rgb(15 25 80 / 80%) 260px
  );
}`,
        en: `#sky {
  background: radial-gradient(
    circle at var(--hero-x) var(--hero-y),
    transparent, rgb(15 25 80 / 80%) 260px
  );
}`,
      },
      check: `
        const s = getComputedStyle(document.querySelector('#sky'))
        const clear = /^transparent$|^rgba.*[, ]0\\)$/.test(s.backgroundColor)
        return !clear || s.backgroundImage !== 'none'`,
    },
    {
      id: 'neighbour',
      title: { de: 'Jemand zieht ein', en: 'Somebody moves in' },
      story: {
        de: 'Auf der Insel ist noch Platz. Wer zieht ein, und was für einen Spruch hat dein Tier drauf?',
        en: 'There is still room on the island. Who moves in, and what does your animal have to say?',
      },
      file: 'js',
      concept: { de: 'Objekte: Dinge mit Eigenschaften', en: 'Objects: things with properties' },
      minutes: 8,
      steps: {
        de: [
          'Such in `script.js` die Liste `neighbours`. Setz den Cursor ans Ende von Pips Eintrag, hinter `},`.',
          "Neue Zeile: `F: { animal: 'frog', name: 'Fred', says: 'Quak.' },`",
          'Tipp jetzt irgendwo in der Karte ein `F` über einen Punkt. Dort wohnt Fred.',
          'Nimm dein Lieblingstier und einen eigenen Spruch. Welche Tiere es gibt, steht ganz oben im Code.',
        ],
        en: [
          "In `script.js`, find the list `neighbours`. Put your cursor at the end of Pip's entry, after `},`.",
          "New line: `F: { animal: 'frog', name: 'Fred', says: 'Ribbit.' },`",
          'Now type an `F` over any dot in the map. That is where Fred lives.',
          'Pick your favourite animal and your own words. All the animals are listed at the top of the code.',
        ],
      },
      hint: {
        de: 'Der Buchstabe vorne in `neighbours` und der Buchstabe auf der Karte müssen gleich sein. `F` und `f` sind für den Computer zwei verschiedene.',
        en: 'The letter in `neighbours` and the letter on the map must be the same. To the computer, `F` and `f` are two different letters.',
      },
      solution: {
        de: `// in neighbours, unter Pip:
  F: { animal: 'frog', name: 'Fred', hat: 'party', says: 'Quak. Schicke Insel.' },

// in der Karte, die Zeile mit B wie Bruno:
  '~~...F.*..B..,~~~T,~',`,
        en: `// in neighbours, below Pip:
  F: { animal: 'frog', name: 'Fred', hat: 'party', says: 'Ribbit. Nice island.' },

// in the map, the line with B for Bruno:
  '~~...F.*..B..,~~~T,~',`,
      },
      check: `
        const names = islandTest.people().filter((p) => p.name && String(p.says || '').trim()).map((p) => p.name)
        return new Set(names).size >= 4`,
    },
    {
      id: 'dance',
      title: { de: 'Der Tanzknopf', en: 'The dance button' },
      story: {
        de: 'Die Insel braucht Disco. Ein Knopf, und alle tanzen, sogar Gerda.',
        en: 'This island needs a disco. One button, and everybody dances. Even Gerda.',
      },
      file: 'html',
      concept: { de: 'Button und Klick', en: 'Buttons and clicks' },
      minutes: 8,
      steps: {
        de: [
          'Schreib in `index.html` unter das `<h1>`: `<button id="dance">Tanzen!</button>`',
          'Wechsle zu `script.js`. Schreib ganz unten: `document.querySelector(\'#dance\').addEventListener(\'click\', function () {`',
          'Nächste Zeile: `document.querySelector(\'#game\').classList.toggle(\'dancing\')`',
          'Letzte Zeile: `})`. Starte neu und drück deinen Knopf!',
        ],
        en: [
          'In `index.html`, below the `<h1>`, write `<button id="dance">Dance!</button>`',
          'Switch to `script.js`. At the very bottom, write `document.querySelector(\'#dance\').addEventListener(\'click\', function () {`',
          'Next line: `document.querySelector(\'#game\').classList.toggle(\'dancing\')`',
          'Last line: `})`. Run it again and press your button!',
        ],
      },
      hint: {
        de: '`toggle` heißt umschalten: Ist die Klasse da, kommt sie weg. Fehlt sie, kommt sie dazu. Der Tanz selbst wartet schon ganz unten in `style.css`.',
        en: '`toggle` is like a light switch: if the class is there, it goes away. If it is missing, it gets added. The dance itself is already waiting at the bottom of `style.css`.',
      },
      solution: {
        de: `<!-- index.html, unter dem h1 -->
<button id="dance">Tanzen!</button>

// script.js, ganz unten
document.querySelector('#dance').addEventListener('click', function () {
  document.querySelector('#game').classList.toggle('dancing')
})`,
        en: `<!-- index.html, below the h1 -->
<button id="dance">Dance!</button>

// script.js, at the very bottom
document.querySelector('#dance').addEventListener('click', function () {
  document.querySelector('#game').classList.toggle('dancing')
})`,
      },
      check: `
        return (async () => {
          const animals = [...document.querySelectorAll('#hero, .neighbour')]
          const look = () => animals.map((a) => getComputedStyle(a).animationName + a.className).join() + document.querySelectorAll('.happy').length
          for (const button of document.querySelectorAll('button:not(.tool), input[type=button]')) {
            const before = look()
            button.click()
            await new Promise((r) => setTimeout(r, 60))
            if (look() !== before) return true
          }
          return false
        })()`,
    },
    {
      id: 'tile',
      title: { de: 'Der Boden ist Lava', en: 'The floor is lava' },
      story: {
        de: 'Wasser, Sand und Gras kennt jeder. Erfinde ein Feld, das es noch nie gab: Lava, Glibber, Schokopudding ...',
        en: 'Everyone knows water, sand and grass. Invent a tile nobody has seen before: lava, slime, chocolate pudding ...',
      },
      file: 'css',
      concept: { de: 'Eigene Klassen und Animation', en: 'Your own classes and animation' },
      minutes: 10,
      steps: {
        de: [
          "Fang in `script.js` an. Schreib in die Liste `tiles` eine neue Zeile: `'x': 'lava',`",
          'Tipp in der Karte ein paar `x` über die Punkte. Starte neu: Da liegen leere Felder!',
          'Jetzt kommt Farbe drauf. Schreib in `style.css`: `.lava { background: orangered; }`',
          'Lass es glühen: In den Block kommt noch `animation: glow 0.8s infinite alternate;` und darunter `@keyframes glow { to { background: gold; } }`',
        ],
        en: [
          "Start in `script.js`. Add a new line to the list `tiles`: `'x': 'lava',`",
          'Type a few `x` over the dots in the map. Run it again: there are your blank tiles!',
          'Now add colour. In `style.css`, write `.lava { background: orangered; }`',
          'Make it glow: add `animation: glow 0.8s infinite alternate;` to the block, and below it `@keyframes glow { to { background: gold; } }`',
        ],
      },
      hint: {
        de: 'Das Wort in `tiles` wird zur Klasse. Heißt dein Feld `pudding`, dann heißt der Block in CSS `.pudding`, mit Punkt davor.',
        en: 'The word in `tiles` becomes the class. If your tile is called `pudding`, the CSS block is `.pudding`, with a dot in front.',
      },
      solution: {
        de: `// script.js, in tiles:
  'x': 'lava',

// script.js, in der Karte die Zeile unter dem @:
  '~~..T..xx..o.,~~,,~~',

/* style.css */
.lava {
  background: orangered;
  animation: glow 0.8s infinite alternate;
}
@keyframes glow {
  to { background: gold; }
}`,
        en: `// script.js, in tiles:
  'x': 'lava',

// script.js, in the map, the line below the @:
  '~~..T..xx..o.,~~,,~~',

/* style.css */
.lava {
  background: orangered;
  animation: glow 0.8s infinite alternate;
}
@keyframes glow {
  to { background: gold; }
}`,
      },
      check: `
        return (async () => {
          await new Promise((r) => setTimeout(r, 700))
          return !!document.querySelector('.custom:not(.blank)')
        })()`,
    },
    {
      id: 'shells',
      title: { de: 'Muscheln zählen', en: 'Count the shells' },
      story: {
        de: 'Überall liegen Muscheln, aber niemand zählt mit. Bau eine Anzeige, die bei jedem Fund hochspringt.',
        en: 'There are shells everywhere, but nobody is counting. Build a counter that goes up with every find.',
      },
      file: 'html',
      concept: { de: 'Variable und Text auf der Seite', en: 'Variables and text on the page' },
      minutes: 10,
      steps: {
        de: [
          'Schreib in `index.html` unter das `<h1>`: `<p>Muscheln: <span id="count">0</span></p>`',
          'Schreib in `script.js` ganz unten: `let shells = 0`. Das ist dein Zähler.',
          "Darunter kommt eine neue Regel: `whenHeroMeets('shell', function () {` und am Ende `})`",
          "In die Regel kommen zwei Zeilen: `shells = shells + 1` und `document.querySelector('#count').textContent = shells`",
        ],
        en: [
          'In `index.html`, below the `<h1>`, write `<p>Shells: <span id="count">0</span></p>`',
          'At the bottom of `script.js`, write `let shells = 0`. That is your counter.',
          "Below it goes a new rule: `whenHeroMeets('shell', function () {` and at the end `})`",
          "Two lines go inside the rule: `shells = shells + 1` and `document.querySelector('#count').textContent = shells`",
        ],
      },
      hint: {
        de: '`let shells = 0` muss vor der Regel stehen, nicht darin. Sonst fängt der Zähler bei jeder Muschel wieder bei 0 an.',
        en: '`let shells = 0` goes before the rule, not inside it. Otherwise the counter starts at 0 again with every shell.',
      },
      solution: {
        de: `<!-- index.html, unter dem h1 -->
<p>Muscheln: <span id="count">0</span></p>

// script.js, ganz unten
let shells = 0
whenHeroMeets('shell', function () {
  shells = shells + 1
  document.querySelector('#count').textContent = shells
})`,
        en: `<!-- index.html, below the h1 -->
<p>Shells: <span id="count">0</span></p>

// script.js, at the very bottom
let shells = 0
whenHeroMeets('shell', function () {
  shells = shells + 1
  document.querySelector('#count').textContent = shells
})`,
      },
      check: `
        return (async () => {
          const read = () => {
            const copy = document.body.cloneNode(true)
            copy.querySelectorAll('#island, #dialogue, #bag, .lights, .fx, .hint, script, style').forEach((e) => e.remove())
            return copy.textContent
          }
          const seen = [read()]
          for (let i = 0; i < 2; i++) {
            if (!islandTest.meet('shell')) break
            await new Promise((r) => setTimeout(r, 60))
            seen.push(read())
          }
          return seen.length > 1 && new Set(seen).size === seen.length && /\\d/.test(seen.at(-1))
        })()`,
    },
    {
      id: 'gate',
      title: { de: 'Das Tor zum Leuchtturm', en: 'The gate to the lighthouse' },
      story: {
        de: 'Hinter dem Tor wartet das große Finale. Du versteckst den Schlüssel und bestimmst, wann das Tor aufgeht.',
        en: 'The grand finale is waiting behind the gate. You hide the key, and you decide when the gate opens.',
      },
      file: 'js',
      concept: { de: 'Wenn, dann, sonst: if und else', en: 'If this, then that: if and else' },
      minutes: 12,
      steps: {
        de: [
          'Versteck den Schlüssel: Tipp irgendwo in der Karte ein `k` über einen Punkt.',
          "Such unten die Regel `whenHeroMeets('door', ...)`. Darin steht eine Zeile mit `say`.",
          "Schreib über das `say`: `if (bag.includes('key')) {`, dann `openDoor()`, dann `} else {`",
          'Unter das `say` kommt noch ein `}`. Jetzt sagt das Tor seinen Spruch nur, wenn der Schlüssel fehlt.',
          'Hol den Schlüssel, geh durchs Tor und besuch den Leuchtturm. Augen auf!',
        ],
        en: [
          'Hide the key: type a `k` over any dot in the map.',
          "Further down, find the rule `whenHeroMeets('door', ...)`. It has one line with `say`.",
          "Above the `say`, write `if (bag.includes('key')) {`, then `openDoor()`, then `} else {`",
          'Below the `say`, add one more `}`. Now the gate only talks back when the key is missing.',
          'Fetch the key, walk through the gate and visit the lighthouse. Watch closely!',
        ],
      },
      hint: {
        de: '`bag` ist dein Rucksack. `bag.includes(\'key\')` fragt: Ist der Schlüssel drin? Schau dir Brunos Regel an, die macht es mit dem Löffel genauso.',
        en: "`bag` is your backpack. `bag.includes('key')` asks: is the key in there? Look at Bruno's rule, it does the same with the spoon.",
      },
      solution: {
        de: `// in der Karte, die Zeile mit G wie Gerda:
  '~,..G......k.,~~~o,~',

// die neue Regel für das Tor:
whenHeroMeets('door', function () {
  if (bag.includes('key')) {
    openDoor()
  } else {
    say('Tor', 'Ohne Schlüssel läuft hier gar nichts.')
  }
})`,
        en: `// in the map, the line with G for Gerda:
  '~,..G......k.,~~~o,~',

// the new rule for the gate:
whenHeroMeets('door', function () {
  if (bag.includes('key')) {
    openDoor()
  } else {
    say('Gate', 'No key, no entry.')
  }
})`,
      },
      check: `
        const push = /bag\\.push\\(\\s*['"\`](\\w+)/g
        const given = [...code.js.matchAll(push)].map((m) => m[1])
        const items = islandTest.items.filter((i) => islandTest.cells(i).length || given.includes(i))
        bag.length = 0
        islandTest.meet('door')
        if (islandTest.doorIsOpen()) return false
        bag.push(...items)
        islandTest.meet('door')
        return islandTest.doorIsOpen()`,
    },
  ],
  ideas: {
    de: [
      'Male eine ganz neue Insel: ein Herz, ein Labyrinth oder den ersten Buchstaben deines Namens.',
      "Lava, die dich hochschleudert: `whenHeroMeets('lava', jump)`",
      "Wer alle Muscheln findet, bekommt eine Krone: `if (shells === 5) { wearHat('crown') }`",
      'Gerda rückt den Schlüssel nur raus, wenn du ihr Brunos Brötchen bringst. Schau dir dafür Brunos Regel an.',
      'Ein geheimer Ort: Schreib eine zweite Karte `const secret = [ ... ]` und spring mit `drawMap(secret)` hinein.',
      'Mach Frühling: rosa Bäume, hellgrünes Gras und überall `*`.',
    ],
    en: [
      'Draw a brand new island: a heart, a maze or the first letter of your name.',
      "Lava that throws you in the air: `whenHeroMeets('lava', jump)`",
      "Whoever finds all the shells gets a crown: `if (shells === 5) { wearHat('crown') }`",
      "Gerda only hands over the key if you bring her Bruno's bun. Bruno's rule shows you how.",
      'A secret place: write a second map `const secret = [ ... ]` and jump into it with `drawMap(secret)`.',
      'Make it spring: pink trees, light green grass and `*` everywhere.',
    ],
  },
} satisfies ProjectInfo
