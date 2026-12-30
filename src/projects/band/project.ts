import type { ProjectInfo } from '../../lib/projects.ts'

export default {
  id: 'band',
  title: { de: 'Die Tonnentrommler', en: 'Bin Street Band' },
  tagline: {
    de: 'Ein Waschbär, ein paar Mülltonnen und dein Beat. Drück Play!',
    en: 'A raccoon, some old bins and your beat. Press Play!',
  },
  pitch: {
    de: 'Eine Tierband im Hinterhof spielt den Beat, den du antippst. Du baust Bühne, Tanz, neue Bandmitglieder und den großen Drop.',
    en: 'An animal band in a back alley plays the beat you tap. You build the stage, the dance, new members and the big drop.',
  },
  color: '#ffb648',
  missions: [
    {
      id: 'night',
      title: { de: 'Mal die Nacht an', en: 'Paint the night' },
      story: {
        de: 'Türkis kann jeder. Welche Farbe hat der Himmel bei deinem Konzert?',
        en: 'Everyone has seen a green night. What colour is the sky at your concert?',
      },
      file: 'css',
      concept: { de: 'CSS-Farben', en: 'CSS colours' },
      minutes: 5,
      steps: {
        de: [
          'Drück in der Vorschau auf Play und lass die Band laufen.',
          'Such in `style.css` ganz oben `.stage`. Das ist die Bühne.',
          'Ändere die Farbe bei `background-color`. Zum Beispiel `#8a3f5c` oder `darkorange`.',
          'Extra: Gib auch den Lampen bei `.light` eine neue Farbe.',
        ],
        en: [
          'Press Play in the preview and keep the band running.',
          'Find `.stage` at the top of `style.css`. That is the stage.',
          'Change the colour next to `background-color`. Try `#8a3f5c` or `darkorange`.',
          'Extra: give the lamps at `.light` a new colour too.',
        ],
      },
      hint: {
        de: 'Eine Farbe ist ein englischer Name wie `tomato` oder ein Code mit `#` und sechs Zeichen. Der Strichpunkt am Ende bleibt stehen.',
        en: 'A colour is a name like `tomato`, or a code with `#` and six characters. Keep the semicolon at the end.',
      },
      solution: {
        de: '.stage {\n  background-color: #8a3f5c;\n}',
        en: '.stage {\n  background-color: #8a3f5c;\n}',
      },
      check: `
        const color = getComputedStyle(document.querySelector('.stage')).backgroundColor
        return color !== 'rgb(31, 100, 102)' && color !== 'rgba(0, 0, 0, 0)'`,
    },
    {
      id: 'groove',
      title: { de: 'Dein eigener Beat', en: 'Your own groove' },
      story: {
        de: 'Rocco haut auf die Tonne, wann du willst. Mach es langsam und schwer oder schnell und wild.',
        en: 'Rocco hits the bin whenever you say so. Make it slow and heavy, or fast and wild.',
      },
      file: 'js',
      concept: { de: 'Variablen und Text', en: 'Variables and text' },
      minutes: 6,
      steps: {
        de: [
          'Ändere oben in `script.js` die Zahl bei `speed`. 80 ist gemütlich, 140 ist Party.',
          'Tipp dir in der Beat-Maschine einen Rhythmus zusammen, bis er dir gefällt.',
          'Schreib ihn in die Zeile `boom`: ein `x` für jeden Schlag, ein Punkt für jede Pause.',
          'Drück auf „Änderungen starten“ und dann auf Play.',
        ],
        en: [
          'Change the number at `speed` at the top of `script.js`. 80 is cosy, 140 is a party.',
          'Tap a rhythm in the beat machine until you like it.',
          'Write it into the `boom` line: an `x` for every hit, a dot for every pause.',
          'Press “Run my changes”, then press Play.',
        ],
      },
      hint: {
        de: 'Vier gleichmäßige Schläge klingen immer gut: `x...x...x...x...`. Die Zeile braucht die Anführungszeichen und das Komma am Ende.',
        en: 'Four steady hits always sound good: `x...x...x...x...`. Keep the quote marks and the comma at the end.',
      },
      solution: {
        de: "let speed = 118\n\n  boom: 'x...x...x...x.x.',",
        en: "let speed = 118\n\n  boom: 'x...x...x...x.x.',",
      },
      check: `
        const old = { boom: '3 6 10 12', clap: '4 12', tick: '2 4 6 8 10 12 14 15', bass: '3 6 10 12', tune: '3 6 8 10 12' }
        const { speed, beat } = window.__band
        const steps = (line) => line.map((note, i) => (note ? i : 0)).filter(Boolean).join(' ')
        const isNew = Object.keys(old).some((name) => steps(beat[name]) !== old[name] && beat[name].some(Boolean))
        return speed !== 104 && isNew`,
    },
    {
      id: 'frog',
      title: { de: 'Der Frosch will mitsingen', en: 'The frog wants to sing' },
      story: {
        de: 'Fritz sitzt seit Wochen hinter der Tonne und übt. Eine Zeile HTML und er steht auf der Bühne.',
        en: 'Fritz has been practising behind the bins for weeks. One line of HTML puts him on stage.',
      },
      file: 'html',
      concept: { de: 'HTML-Elemente und id', en: 'HTML elements and id' },
      minutes: 5,
      steps: {
        de: [
          'Such in `index.html` die Band. Jedes Tier ist ein `<button>` mit einer eigenen `id`.',
          'Kopier die Zeile mit dem Fuchs und füge sie darunter noch einmal ein.',
          'Mach aus `fox` in der neuen Zeile `frog`.',
          'Drück auf „Änderungen starten“. Der Frosch hat jetzt auch eine Zeile in der Beat-Maschine!',
        ],
        en: [
          'Find the band in `index.html`. Every animal is a `<button>` with its own `id`.',
          'Copy the line with the fox and paste it again right below.',
          'Turn `fox` into `frog` in the new line.',
          'Press “Run my changes”. The frog now has a row in the beat machine too!',
        ],
      },
      hint: {
        de: 'Die neue Zeile muss vor dem `</div>` der Band stehen. Übrigens wartet da noch jemand: `goose`.',
        en: 'The new line belongs before the `</div>` of the band. By the way, someone else is waiting: `goose`.',
      },
      solution: {
        de: '<button class="player" id="frog"></button>',
        en: '<button class="player" id="frog"></button>',
      },
      check: `
        return ['frog', 'goose'].some((id) => {
          const animal = document.getElementById(id)
          return animal && animal.querySelector('svg') && animal.getBoundingClientRect().width > 20
        })`,
    },
    {
      id: 'dance',
      title: { de: 'Alle tanzen!', en: 'Everybody dance!' },
      story: {
        de: 'Die Band spielt super, steht aber da wie eingeschlafen. Bring ihr einen Tanz bei, genau im Takt.',
        en: 'The band plays well but stands there like a row of lampposts. Teach them a dance, right on the beat.',
      },
      file: 'css',
      concept: { de: 'CSS-Animation', en: 'CSS animation' },
      minutes: 8,
      steps: {
        de: [
          'Geh in `style.css` ganz nach unten. Schreib `@keyframes dance { }`. So heißt dein Tanz.',
          'In die Klammern kommt, was in der Mitte passiert: `50% { transform: translateY(-14px); }`. Das ist ein Hüpfer.',
          'Darunter kommt eine neue Regel für `.playing .player`. Sie gilt nur, wenn die Musik läuft.',
          'Schreib hinein: `animation: dance var(--beat) infinite;`. `--beat` ist genau ein Schlag deiner Musik.',
          'Jetzt du: Probier `rotate(5deg)` oder `scale(1.1)` dazu.',
        ],
        en: [
          'Go to the very bottom of `style.css`. Write `@keyframes dance { }`. That is the name of your dance.',
          'Inside the brackets, say what happens halfway: `50% { transform: translateY(-14px); }`. That is a hop.',
          'Below it, add a new rule for `.playing .player`. It only counts while the music plays.',
          'Write this inside: `animation: dance var(--beat) infinite;`. `--beat` is exactly one beat of your music.',
          'Your turn: add `rotate(5deg)` or `scale(1.1)` as well.',
        ],
      },
      hint: {
        de: 'Zähl die Klammern: `@keyframes` braucht am Ende zwei, eine für `50%` und eine für den ganzen Tanz. Zwischen `.playing` und `.player` ist ein Leerzeichen.',
        en: 'Count the brackets: `@keyframes` needs two at the end, one for `50%` and one for the whole dance. There is a space between `.playing` and `.player`.',
      },
      solution: {
        de: '/* Der Tanz: hoch und ein bisschen schräg */\n@keyframes dance {\n  50% {\n    transform: translateY(-14px) rotate(4deg);\n  }\n}\n\n.playing .player {\n  animation: dance var(--beat) infinite;\n}',
        en: '/* The dance: up and a little crooked */\n@keyframes dance {\n  50% {\n    transform: translateY(-14px) rotate(4deg);\n  }\n}\n\n.playing .player {\n  animation: dance var(--beat) infinite;\n}',
      },
      check: `
        document.querySelector('.stage').classList.add('playing')
        const dancers = [...document.querySelectorAll('.player')]
        return dancers.some((p) => p.getAnimations().some((a) => a.animationName && a.effect.getKeyframes().length))`,
    },
    {
      id: 'keys',
      title: { de: 'Trommeln auf der Tastatur', en: 'Drum on your keyboard' },
      story: {
        de: 'Ab jetzt spielst du live mit. Deine Tastatur wird zum Schlagzeug.',
        en: 'Time to play along live. Your keyboard becomes a drum kit.',
      },
      file: 'js',
      concept: { de: 'Tastatur-Events und if', en: 'Key events and if' },
      minutes: 8,
      steps: {
        de: [
          'Schreib unten in `script.js`: `document.addEventListener(\'keydown\', function (event) { })`. So hört die Seite auf deine Tasten.',
          'Zwischen die geschweiften Klammern kommt ein `if`: Wenn `event.key === \'a\'` ist, dann `play(\'boom\')`.',
          'Mach dasselbe mit zwei weiteren Tasten für `\'clap\'` und `\'tick\'`.',
          'Drück auf „Änderungen starten“, klick einmal in die Vorschau und hau in die Tasten.',
        ],
        en: [
          'At the bottom of `script.js`, write `document.addEventListener(\'keydown\', function (event) { })`. Now the page listens to your keys.',
          'Put an `if` between the curly brackets: if `event.key === \'a\'`, then `play(\'boom\')`.',
          'Do the same with two more keys for `\'clap\'` and `\'tick\'`.',
          'Press “Run my changes”, click into the preview once and start drumming.',
        ],
      },
      hint: {
        de: 'Ein `if` sieht so aus: `if (event.key === \'a\') { play(\'boom\') }`. Du brauchst drei davon, untereinander. Nimm kleine Buchstaben.',
        en: 'An `if` looks like this: `if (event.key === \'a\') { play(\'boom\') }`. You need three of them, one below the other. Use small letters.',
      },
      solution: {
        de: "// Trommeln mit den Tasten a, s und d\ndocument.addEventListener('keydown', function (event) {\n  if (event.key === 'a') {\n    play('boom')\n  }\n  if (event.key === 's') {\n    play('clap')\n  }\n  if (event.key === 'd') {\n    play('tick')\n  }\n})",
        en: "// Drum with the keys a, s and d\ndocument.addEventListener('keydown', function (event) {\n  if (event.key === 'a') {\n    play('boom')\n  }\n  if (event.key === 's') {\n    play('clap')\n  }\n  if (event.key === 'd') {\n    play('tick')\n  }\n})",
      },
      check: `
        const heard = new Set()
        const press = (key, code) => {
          const before = window.__band.played.length
          document.body.dispatchEvent(new KeyboardEvent('keydown', { key, code, bubbles: true, cancelable: true }))
          for (const sound of window.__band.played.slice(before)) heard.add(key + sound)
        }
        for (const c of 'abcdefghijklmnopqrstuvwxyzäöü') press(c, 'Key' + c.toUpperCase())
        for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') press(c, 'Key' + c)
        for (const c of '0123456789') press(c, 'Digit' + c)
        for (const c of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter']) press(c, c)
        press(' ', 'Space')
        return heard.size >= 2`,
    },
    {
      id: 'drop',
      title: { de: 'Der große Drop', en: 'The big drop' },
      story: {
        de: 'Unter der Bühne ist ein roter Button. Niemand hat ihn angeschlossen. Trau dich.',
        en: 'There is a red button below the stage. Nobody has plugged it in yet. Go on.',
      },
      file: 'js',
      concept: { de: 'Klick-Events', en: 'Click events' },
      minutes: 6,
      steps: {
        de: [
          'Schau dir in `script.js` an, wie `clearButton` gemacht ist. Du brauchst fast dasselbe noch einmal.',
          'Hol dir den roten Button: `const dropButton = document.querySelector(\'#drop\')`.',
          'Gib ihm einen `addEventListener` für `\'click\'`.',
          'In die Funktion kommt `dropTheBeat()`.',
          'Starte deine Änderungen, drück Play, warte kurz und dann: roter Button!',
        ],
        en: [
          'Look at how `clearButton` is made in `script.js`. You need almost the same thing again.',
          'Get the red button: `const dropButton = document.querySelector(\'#drop\')`.',
          'Give it an `addEventListener` for `\'click\'`.',
          'Put `dropTheBeat()` inside the function.',
          'Run your changes, press Play, wait a moment and then: red button!',
        ],
      },
      hint: {
        de: 'Kopier den Block von `clearButton`, füge ihn ganz unten ein und tausche zwei Dinge: den Namen vorne und den Befehl in der Mitte.',
        en: 'Copy the `clearButton` block, paste it at the bottom and swap two things: the name at the front and the command in the middle.',
      },
      solution: {
        de: "// Der rote Button lässt es krachen\nconst dropButton = document.querySelector('#drop')\n\ndropButton.addEventListener('click', function () {\n  dropTheBeat()\n})",
        en: "// The red button makes it go boom\nconst dropButton = document.querySelector('#drop')\n\ndropButton.addEventListener('click', function () {\n  dropTheBeat()\n})",
      },
      check: `
        const before = window.__band.drops
        document.querySelector('#drop').click()
        return before === 0 && window.__band.drops > 0`,
    },
    {
      id: 'crowd',
      title: { de: 'Bring das Publikum zum Ausrasten', en: 'Make the crowd go wild' },
      story: {
        de: 'Das Publikum ist noch schüchtern. Stups es fünfmal an, dann gibt es kein Halten mehr.',
        en: 'The crowd is still shy. Poke them five times and there is no stopping them.',
      },
      file: 'js',
      concept: { de: 'Zählen mit let und if', en: 'Counting with let and if' },
      minutes: 10,
      steps: {
        de: [
          'Hol dir das Publikum: `const crowd = document.querySelector(\'.crowd\')`.',
          'Leg einen Zähler für die Stimmung an: `let hype = 0`.',
          'Gib `crowd` einen `addEventListener` für `\'click\'`. In der Funktion wächst die Stimmung: `hype = hype + 1`.',
          'Darunter kommt ein `if`: Wenn `hype === 5` ist, dann `cheer()` und `crowd.classList.add(\'wild\')`.',
          'Starte deine Änderungen und tipp auf die Tiere ganz vorne.',
        ],
        en: [
          'Get the crowd: `const crowd = document.querySelector(\'.crowd\')`.',
          'Make a counter for the mood: `let hype = 0`.',
          'Give `crowd` an `addEventListener` for `\'click\'`. Inside, the mood grows: `hype = hype + 1`.',
          'Below that comes an `if`: if `hype === 5`, then `cheer()` and `crowd.classList.add(\'wild\')`.',
          'Run your changes and tap the animals at the very front.',
        ],
      },
      hint: {
        de: '`let hype = 0` muss außerhalb der Funktion stehen, sonst fängt der Zähler jedes Mal neu an. Das `if` steht innen, direkt nach dem Zählen.',
        en: '`let hype = 0` must be outside the function, or the counter starts again every time. The `if` goes inside, right after counting.',
      },
      solution: {
        de: "// Fünfmal antippen, dann rastet das Publikum aus\nconst crowd = document.querySelector('.crowd')\nlet hype = 0\n\ncrowd.addEventListener('click', function () {\n  hype = hype + 1\n  if (hype === 5) {\n    cheer()\n    crowd.classList.add('wild')\n  }\n})",
        en: "// Tap five times and the crowd goes wild\nconst crowd = document.querySelector('.crowd')\nlet hype = 0\n\ncrowd.addEventListener('click', function () {\n  hype = hype + 1\n  if (hype === 5) {\n    cheer()\n    crowd.classList.add('wild')\n  }\n})",
      },
      check: `
        const crowd = document.querySelector('.crowd')
        const wild = () => window.__band.cheers > 0 || crowd.classList.contains('wild')
        const poke = () => (crowd.querySelector('.fan') || crowd).dispatchEvent(new MouseEvent('click', { bubbles: true }))
        poke()
        if (wild()) return false
        for (let i = 0; i < 100 && !wild(); i++) poke()
        return wild()`,
    },
  ],
  ideas: {
    de: [
      'Gib der Band einen neuen Namen. Er steht im `<h1>` in `index.html`.',
      'Hol Greta auf die Bühne: Ihre `id` ist `goose`. Schreib ihr dann eine eigene Zeile in den Beat: `goose: \'....x...\'`.',
      'Bau einen Zufalls-Button. `setBeat(randomBeat())` würfelt einen neuen Beat.',
      'Spiel die Melodie auf den Tasten 1 bis 8: `play(\'tune\', 1)` ist der tiefste Ton.',
      'Gib jeder Lampe eine eigene Farbe: `.light:nth-child(2)` ist die mittlere.',
      'Mach die Band schneller, solange sie spielt: `speed = speed + 10` und danach `setSpeed(speed)`.',
    ],
    en: [
      'Give the band a new name. It is in the `<h1>` in `index.html`.',
      'Bring Greta on stage: her `id` is `goose`. Then write her own line in the beat: `goose: \'....x...\'`.',
      'Build a surprise button. `setBeat(randomBeat())` rolls a new beat.',
      'Play the tune on keys 1 to 8: `play(\'tune\', 1)` is the lowest note.',
      'Give every lamp its own colour: `.light:nth-child(2)` is the middle one.',
      'Speed the band up while it plays: `speed = speed + 10`, then `setSpeed(speed)`.',
    ],
  },
} satisfies ProjectInfo
