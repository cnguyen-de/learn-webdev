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
          'Ändere oben in `script.js` die Zahl bei `speed`. 80 ist langsam, 140 ist schnell.',
          'Darunter steht der Beat. In der Zeile `boom` ist jedes `x` ein Trommelschlag und jeder Punkt eine Pause. Mach aus ein paar Punkten ein `x`.',
          'Drück auf „Code ausführen“. Deine neuen Schläge siehst du jetzt in der Beat-Maschine. Mit Play hörst du sie.',
          'Extra: Ändere auch die Zeile `clap` oder `tick`.',
        ],
        en: [
          'Change the number at `speed` at the top of `script.js`. 80 is slow, 140 is fast.',
          'The beat is just below. In the `boom` line, every `x` is a drum hit and every dot is a pause. Turn a few dots into an `x`.',
          'Press “Run my changes”. You can now see your new hits in the beat machine. Press Play to hear them.',
          'Extra: change the `clap` or `tick` line too.',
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
          'Drück auf „Code ausführen“. Der Frosch hat jetzt auch eine Zeile in der Beat-Maschine!',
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
        de: 'Die Band spielt, bewegt sich aber noch nicht. Bring ihr einen Tanz bei, der zum Takt passt.',
        en: 'The band is playing but not moving yet. Teach it a dance that fits the beat.',
      },
      file: 'css',
      concept: { de: 'CSS-Animation', en: 'CSS animation' },
      minutes: 6,
      steps: {
        de: [
          'Such in `style.css` weiter unten `@keyframes dance`. Dort steht, wie sich die Tiere bewegen. Bei `0px` bleiben sie noch stehen.',
          'Mach aus `translateY(0px)` zum Beispiel `translateY(-14px)`. Damit hüpfen die Tiere nach oben.',
          'Jetzt schaltest du den Tanz ein. Schreib in die leere Regel darunter: `animation: dance var(--beat) infinite;`',
          'Drück auf Play. `var(--beat)` ist genau so lang wie ein Schlag deiner Musik.',
          'Extra: Schreib hinter `translateY(-14px)` noch `rotate(5deg)`.',
        ],
        en: [
          'Further down in `style.css`, find `@keyframes dance`. It says how the animals move. At `0px`, they stay where they are.',
          'Change `translateY(0px)` to `translateY(-14px)`, for example. That makes the animals hop up.',
          'Now switch the dance on. Write this in the empty rule below: `animation: dance var(--beat) infinite;`',
          'Press Play. `var(--beat)` lasts exactly as long as one beat of your music.',
          'Extra: add `rotate(5deg)` after `translateY(-14px)`.',
        ],
      },
      hint: {
        de: 'Die Zeile mit `animation` gehört zwischen die Klammern von `.playing .player`. Minuszeichen und Semikolon sind wichtig.',
        en: 'The `animation` line goes between the braces of `.playing .player`. Don’t forget the minus sign and the semicolon.',
      },
      solution: {
        de: '@keyframes dance {\n  50% {\n    transform: translateY(-14px) rotate(4deg);\n  }\n}\n\n/* Diese Regel gilt nur, solange die Musik läuft */\n.playing .player {\n  animation: dance var(--beat) infinite;\n}',
        en: '@keyframes dance {\n  50% {\n    transform: translateY(-14px) rotate(4deg);\n  }\n}\n\n/* This rule only applies while the music is playing */\n.playing .player {\n  animation: dance var(--beat) infinite;\n}',
      },
      check: `
        document.querySelector('.stage').classList.add('playing')
        const still = ['offset', 'computedOffset', 'easing', 'composite', 'transform']
        const moves = (frame) => {
          if (Object.keys(frame).some((key) => !still.includes(key))) return true
          try { return !new DOMMatrix(frame.transform).isIdentity } catch { return true }
        }
        const dancers = [...document.querySelectorAll('.player')]
        return dancers.some((p) => p.getAnimations().some((a) => a.animationName && a.effect.getKeyframes().some(moves)))`,
    },
    {
      id: 'drop',
      title: { de: 'Der große Drop', en: 'The big drop' },
      story: {
        de: 'Der rote Button unter der Bühne kann noch nicht viel. Bau einen richtigen Drop ein.',
        en: 'The red button below the stage doesn’t do much yet. Give it a proper drop.',
      },
      file: 'js',
      concept: { de: 'Eine Funktion erweitern', en: 'Extending a function' },
      minutes: 4,
      steps: {
        de: [
          'Such in `script.js` die Funktion `dropTheBeat`. Sie läuft bei jedem Klick auf den roten Button und spielt bisher nur einen Ton.',
          'Die Band soll beim Drop schneller werden. Schreib dafür `setSpeed(150)` unter `play(\'boom\')`. Das Tempo kannst du selbst aussuchen.',
          'Schalte in der nächsten Zeile das Partylicht ein. Gib `stage` dafür mit `classList.add` die Klasse `party`. Die Regel dazu steht schon in `style.css`.',
          'Drück auf „Code ausführen“ und auf Play. Klick dann auf den roten Button.',
          'Extra: Ändere in `style.css` die Farbe bei `.stage.party`.',
        ],
        en: [
          'In `script.js`, find the function `dropTheBeat`. It runs every time you click the red button. So far, it only plays one sound.',
          'The band should speed up at the drop. To do this, write `setSpeed(150)` below `play(\'boom\')`. You can pick the speed yourself.',
          'In the next line, switch on the party light. Use `classList.add` to give `stage` the class `party`. The rule for it is already in `style.css`.',
          'Press “Run my changes” and press Play. Then click the red button.',
          'Extra: change the colour of `.stage.party` in `style.css`.',
        ],
      },
      hint: {
        de: 'Beide Zeilen gehören zwischen die geschweiften Klammern von `dropTheBeat`. Eine Klasse fügst du so hinzu: `element.classList.add(\'…\')`. Statt `element` schreibst du hier `stage`.',
        en: 'Both lines go between the braces of `dropTheBeat`. This is how you add a class: `element.classList.add(\'…\')`. Here, write `stage` instead of `element`.',
      },
      solution: {
        de: 'function dropTheBeat() {\n  play(\'boom\')\n  setSpeed(150)\n  stage.classList.add(\'party\')\n}',
        en: 'function dropTheBeat() {\n  play(\'boom\')\n  setSpeed(150)\n  stage.classList.add(\'party\')\n}',
      },
      check: `
        const stage = document.querySelector('.stage'), before = window.__band.speed
        if (stage.classList.contains('party')) return false
        document.querySelector('#drop').click()
        // Projects saved with the older starter call the band's own drop.
        return window.__band.drops > 0 || (stage.classList.contains('party') && window.__band.speed !== before)`,
    },
    {
      id: 'crowd',
      bonus: true,
      title: { de: 'Bring das Publikum zum Ausrasten', en: 'Make the crowd go wild' },
      story: {
        de: 'Das Publikum ist noch schüchtern. Stups es fünfmal an, dann gibt es kein Halten mehr.',
        en: 'The crowd is still shy. Poke them five times and there is no stopping them.',
      },
      file: 'js',
      concept: { de: 'Zählen und if', en: 'Counting and if' },
      minutes: 8,
      steps: {
        de: [
          'Such in `script.js` die Funktion `cheer`. Sie lässt das Publikum tanzen und klatschen, wird aber noch nirgends aufgerufen.',
          'Darunter zählt `hype`, wie oft jemand auf das Publikum klickt. Schreib unter `hype = hype + 1` ein `if`, das prüft, ob `hype === 5` ist.',
          'Wenn das stimmt, ruf `cheer()` auf.',
          'Drück auf „Code ausführen“ und klick fünfmal auf die Tiere ganz vorne.',
          'Extra: Ruf `cheer()` auch in `dropTheBeat` auf. Dann jubelt das Publikum auch beim Drop.',
        ],
        en: [
          'In `script.js`, find the function `cheer`. It makes the crowd dance and clap, but nothing calls it yet.',
          'Below it, `hype` counts the clicks on the crowd. Under `hype = hype + 1`, write an `if` that checks whether `hype === 5`.',
          'If it is, call `cheer()`.',
          'Press “Run my changes” and click the animals at the very front five times.',
          'Extra: call `cheer()` in `dropTheBeat` too. Then the crowd also cheers at the drop.',
        ],
      },
      hint: {
        de: 'So fängst du an: `if (hype === 5) {`. Darunter kommt `cheer()` und dann `}`. Alles steht noch vor `})`.',
        en: 'Start like this: `if (hype === 5) {`. Then comes `cheer()`, followed by a `}`. All of it goes before the `})`.',
      },
      solution: {
        de: 'crowd.addEventListener(\'click\', () => {\n  hype = hype + 1\n  if (hype === 5) {\n    cheer()\n  }\n})',
        en: 'crowd.addEventListener(\'click\', () => {\n  hype = hype + 1\n  if (hype === 5) {\n    cheer()\n  }\n})',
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
    {
      id: 'keys',
      bonus: true,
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
          'Such in `script.js` den Teil mit `keydown`. In `event.key` steht, welche Taste gedrückt wurde. Mit der Taste A spielst du schon `boom`.',
          'Kopier das ganze `if` mit seinen Klammern und füge es darunter zweimal ein.',
          'Ändere in den Kopien die Taste und den Sound, zum Beispiel `\'s\'` für `\'clap\'` und `\'d\'` für `\'tick\'`.',
          'Drück auf „Code ausführen“, klick einmal in die Vorschau und spiel mit den drei Tasten.',
        ],
        en: [
          'In `script.js`, find the part with `keydown`. `event.key` tells you which key was pressed. The A key already plays `boom`.',
          'Copy the whole `if` including its braces and paste it twice below.',
          'Change the key and the sound in your copies, for example `\'s\'` for `\'clap\'` and `\'d\'` for `\'tick\'`.',
          'Press “Run my changes”, click into the preview once and play with the three keys.',
        ],
      },
      hint: {
        de: 'Ein kopiertes `if` ist drei Zeilen lang und endet mit `}`. Die Zeile `})` ganz unten gibt es nur einmal. Nimm kleine Buchstaben.',
        en: 'Each copied `if` is three lines long and ends with `}`. The `})` line at the very bottom only appears once. Use small letters.',
      },
      solution: {
        de: 'document.addEventListener(\'keydown\', (event) => {\n  if (event.key === \'a\') {\n    play(\'boom\')\n  }\n  if (event.key === \'s\') {\n    play(\'clap\')\n  }\n  if (event.key === \'d\') {\n    play(\'tick\')\n  }\n})',
        en: 'document.addEventListener(\'keydown\', (event) => {\n  if (event.key === \'a\') {\n    play(\'boom\')\n  }\n  if (event.key === \'s\') {\n    play(\'clap\')\n  }\n  if (event.key === \'d\') {\n    play(\'tick\')\n  }\n})',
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
        return heard.size >= 3`,
    },
  ],
  ideas: {
    de: [
      'Gib der Band einen neuen Namen. Er steht im `<h1>` in `index.html`.',
      'Hol Greta auf die Bühne: Ihre `id` ist `goose`. Schreib ihr dann eine eigene Zeile in den Beat: `goose: \'....x...\'`.',
      'Bau in `index.html` einen neuen Button. Beim Klick soll `cheer()` laufen.',
      'Spiel die Melodie auf den Tasten 1 bis 8: `play(\'tune\', 1)` ist der tiefste Ton.',
      'Gib jeder Lampe eine eigene Farbe: `.light:nth-child(2)` ist die mittlere.',
      'Mach die Band schneller, solange sie spielt: `speed = speed + 10` und danach `setSpeed(speed)`.',
    ],
    en: [
      'Give the band a new name. It is in the `<h1>` in `index.html`.',
      'Bring Greta on stage: her `id` is `goose`. Then write her own line in the beat: `goose: \'....x...\'`.',
      'Add a new button in `index.html`. Clicking it should run `cheer()`.',
      'Play the tune on keys 1 to 8: `play(\'tune\', 1)` is the lowest note.',
      'Give every lamp its own colour: `.light:nth-child(2)` is the middle one.',
      'Speed the band up while it plays: `speed = speed + 10`, then `setSpeed(speed)`.',
    ],
  },
} satisfies ProjectInfo
