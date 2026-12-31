import type { L } from './i18n.ts'
import type { Code, Engine } from './runner.ts'

export interface CodeStep {
  ask: string
  start: string
  hint: string
  /** Shown once the step is solved. */
  why: string
  solution: string
  /** Function body run in the page. Gets `code` and can read everything the student logged from `window.logs`. */
  check: string
}
export interface CodeSteps {
  title: string
  task: string
  /** The page the code belongs to. Without one, only the console is shown. */
  page?: Pick<Code, 'html' | 'css'>
  steps: CodeStep[]
}

/** Keeps what the student logs, so that the checks can read it. */
export const STEP_ENGINE: Engine = {
  js: 'window.logs = []; { const log = console.log; console.log = (...a) => { window.logs.push(a.join(" ")); log(...a) } }',
}

const logged = (...lines: string[]) => `return JSON.stringify(window.logs) === ${JSON.stringify(JSON.stringify(lines))}`
/** Clicks the button and compares the text of the paragraph before the first and after every click. */
const texts = (...want: (string | null)[]) => `const p = document.querySelector('p'), b = document.querySelector('button'), want = ${JSON.stringify(want)}
return want.every((w, i) => { if (i) b.click(); return w === null || p.textContent.trim() === w })`

const PAGE_CSS = 'body{padding:24px;font-size:18px;color:#1b1722}h1{margin:0 0 16px}p{width:fit-content;margin:16px 0 0;padding:8px 14px;border-radius:10px;background:#eceaf1}button{padding:10px 20px;border:0;border-radius:10px;background:#1b1722;color:white;font-size:18px}'

/** Every click step starts with the same three lines; only the variables and the function body differ. */
const onClick = (before: string, body: string) => `const button = document.querySelector('button')
const text = document.querySelector('p')
${before}
button.addEventListener('click', () => {
${body}
})
`

/** Short coding tasks that get harder one step at a time. Keyed by checkpoint. */
export const codeSteps: Record<string, L<CodeSteps>> = {
  write: {
    de: {
      title: 'Jetzt schreibst du',
      task: 'Ändere oder ergänze den Code. Er läuft von selbst, sobald du kurz aufhörst zu tippen.',
      steps: [
        { ask: 'Ändere das Ziel. In der Konsole soll „Wir fahren nach Hamburg“ stehen.', start: "const ziel = 'Berlin'\nconsole.log('Wir fahren nach ' + ziel)\n", hint: 'Du musst nur den Text in Zeile 1 ändern. Die Anführungszeichen bleiben stehen.', why: 'In Zeile 2 setzt der Computer den Wert von `ziel` ein.', solution: "const ziel = 'Hamburg'\nconsole.log('Wir fahren nach ' + ziel)\n", check: logged('Wir fahren nach Hamburg') },
        { ask: 'Vier Plätze im Bus werden gebucht. Zieh in Zeile 2 die Zahl 4 von `plaetze` ab.', start: 'let plaetze = 30\n\nconsole.log(plaetze)\n', hint: 'Links vom `=` steht die Variable, rechts die Rechnung. Auch rechts darf `plaetze` vorkommen.', why: 'Rechts wird mit dem alten Wert gerechnet, links wird das Ergebnis gespeichert.', solution: 'let plaetze = 30\nplaetze = plaetze - 4\nconsole.log(plaetze)\n', check: "return window.logs.at(-1) === '26' && plaetze === 26 && /plaetze\\s*=\\s*30/.test(code.js)" },
        { ask: 'Es ist kein Platz mehr frei, aber „Ausgebucht“ erscheint nicht. Finde den Fehler.', start: "let plaetze = 0\n\nif (plaetze = 0) {\n  console.log('Ausgebucht')\n}\n", hint: 'Schau dir die Bedingung in Zeile 3 an. Womit vergleichst du zwei Werte?', why: 'Ein einzelnes `=` speichert einen Wert. Zum Vergleichen brauchst du `===`.', solution: "let plaetze = 0\n\nif (plaetze === 0) {\n  console.log('Ausgebucht')\n}\n", check: `${logged('Ausgebucht')} && plaetze === 0` },
        { ask: 'Gibt es noch Plätze, soll „Noch frei“ in der Konsole stehen. Ergänze dafür ein `else`.', start: "let plaetze = 3\n\nif (plaetze === 0) {\n  console.log('Ausgebucht')\n}\n", hint: 'Hinter die letzte Klammer kommt `else {`, dann der Befehl und am Ende wieder `}`.', why: 'Der Code hinter `else` läuft nur, wenn die Bedingung nicht stimmt.', solution: "let plaetze = 3\n\nif (plaetze === 0) {\n  console.log('Ausgebucht')\n} else {\n  console.log('Noch frei')\n}\n", check: `${logged('Noch frei')} && plaetze === 3 && /else/.test(code.js)` },
        { ask: 'Ruf die Funktion `begruessen` zweimal auf, zuerst mit `Mia` und dann mit `Ali`.', start: "function begruessen(name) {\n  console.log('Hallo ' + name)\n}\n\n", hint: "Der Wert für `name` steht beim Aufruf in den Klammern. Mia ist ein Text, also schreibst du `'Mia'`.", why: 'Bei jedem Aufruf bekommt `name` einen anderen Wert.', solution: "function begruessen(name) {\n  console.log('Hallo ' + name)\n}\n\nbegruessen('Mia')\nbegruessen('Ali')\n", check: `${logged('Hallo Mia', 'Hallo Ali')} && typeof begruessen === 'function'` },
        { ask: 'Unten wird dreimal `buchen` aufgerufen, aber die Funktion fehlt noch. Schreib sie. Jeder Aufruf soll `plaetze` um 1 verringern.', start: 'let plaetze = 30\n\n\n\nbuchen()\nbuchen()\nbuchen()\nconsole.log(plaetze)\n', hint: 'Diese Funktion braucht keinen Wert, die runden Klammern bleiben also leer: `function buchen() { … }`.', why: 'Du hast eine eigene Funktion geschrieben. Die Rechnung steht nur einmal im Code und läuft trotzdem dreimal.', solution: 'let plaetze = 30\n\nfunction buchen() {\n  plaetze = plaetze - 1\n}\n\nbuchen()\nbuchen()\nbuchen()\nconsole.log(plaetze)\n', check: "return window.logs.at(-1) === '27' && plaetze === 27 && typeof buchen === 'function' && (buchen(), plaetze === 26)" },
      ],
    },
    en: {
      title: 'Now you write the code',
      task: 'Change or complete the code. It runs by itself as soon as you stop typing for a moment.',
      steps: [
        { ask: 'Change the destination. The console should say “We’re going to Hamburg”.', start: 'const place = "Berlin"\nconsole.log("We’re going to " + place)\n', hint: 'You only need to change the text in line 1. Keep the quote marks.', why: 'In line 2, the computer puts in the value of `place`.', solution: 'const place = "Hamburg"\nconsole.log("We’re going to " + place)\n', check: logged('We’re going to Hamburg') },
        { ask: 'Four seats on the bus get booked. In line 2, subtract 4 from `seats`.', start: 'let seats = 30\n\nconsole.log(seats)\n', hint: 'The variable goes on the left of the `=` and the calculation on the right. You can use `seats` on the right too.', why: 'The right side uses the old value. The result is stored on the left.', solution: 'let seats = 30\nseats = seats - 4\nconsole.log(seats)\n', check: "return window.logs.at(-1) === '26' && seats === 26 && /seats\\s*=\\s*30/.test(code.js)" },
        { ask: 'There are no seats left, but “Fully booked” doesn’t show up. Find the mistake.', start: "let seats = 0\n\nif (seats = 0) {\n  console.log('Fully booked')\n}\n", hint: 'Look at the condition in line 3. How do you compare two values?', why: 'A single `=` stores a value. Use `===` to compare.', solution: "let seats = 0\n\nif (seats === 0) {\n  console.log('Fully booked')\n}\n", check: `${logged('Fully booked')} && seats === 0` },
        { ask: 'If there are seats left, the console should say “Seats available”. Add an `else` to do this.', start: "let seats = 3\n\nif (seats === 0) {\n  console.log('Fully booked')\n}\n", hint: 'After the last brace, write `else {`, then the command, then another `}`.', why: 'The code after `else` only runs if the condition isn’t true.', solution: "let seats = 3\n\nif (seats === 0) {\n  console.log('Fully booked')\n} else {\n  console.log('Seats available')\n}\n", check: `${logged('Seats available')} && seats === 3 && /else/.test(code.js)` },
        { ask: 'Call the function `greet` twice, first with `Mia` and then with `Ali`.', start: "function greet(name) {\n  console.log('Hello ' + name)\n}\n\n", hint: "When you call the function, put the value for `name` in the parentheses. Mia is text, so write `'Mia'`.", why: 'Each call gives `name` a different value.', solution: "function greet(name) {\n  console.log('Hello ' + name)\n}\n\ngreet('Mia')\ngreet('Ali')\n", check: `${logged('Hello Mia', 'Hello Ali')} && typeof greet === 'function'` },
        { ask: 'The code below calls `book` three times, but the function is missing. Write it. Each call should lower `seats` by 1.', start: 'let seats = 30\n\n\n\nbook()\nbook()\nbook()\nconsole.log(seats)\n', hint: 'This function doesn’t need a value, so leave the parentheses empty: `function book() { … }`.', why: 'You’ve written your own function. The calculation is in the code once but runs three times.', solution: 'let seats = 30\n\nfunction book() {\n  seats = seats - 1\n}\n\nbook()\nbook()\nbook()\nconsole.log(seats)\n', check: "return window.logs.at(-1) === '27' && seats === 27 && typeof book === 'function' && (book(), seats === 26)" },
      ],
    },
  },
  clicks: {
    de: {
      title: 'Klick für Klick',
      task: 'Der Button auf dieser Seite macht noch nichts. In fünf Schritten bringst du ihm immer mehr bei. Probier ihn in der Vorschau aus.',
      page: { html: '<h1>Klassenfahrt</h1>\n<button>Ich bin dabei</button>\n<p>Noch niemand</p>', css: `${PAGE_CSS}.dabei{background:#bfe8c8}` },
      steps: [
        { ask: 'Beim Klick soll im Absatz „Mia kommt mit“ stehen.', start: onClick('', '  '), hint: 'Der Absatz steckt schon in der Variablen `text`. Mit `text.textContent = \'…\'` änderst du seinen Inhalt.', why: 'Der Code zwischen den geschweiften Klammern läuft erst, wenn jemand klickt.', solution: onClick('', "  text.textContent = 'Mia kommt mit'"), check: texts('Noch niemand', 'Mia kommt mit') },
        { ask: 'Zusätzlich soll der Absatz beim Klick grün werden. Gib ihm dafür die CSS-Klasse `dabei`.', start: onClick('', "  text.textContent = 'Mia kommt mit'\n  "), hint: 'Neue Klassen vergibst du mit `classList.add(\'…\')`. Den Punkt lässt du hier weg.', why: 'Das Aussehen steht im CSS. JavaScript schaltet nur die Klasse ein.', solution: onClick('', "  text.textContent = 'Mia kommt mit'\n  text.classList.add('dabei')"), check: "const p = document.querySelector('p'), was = p.classList.contains('dabei'); document.querySelector('button').click(); return !was && p.classList.contains('dabei')" },
        { ask: 'Jetzt soll der Button zählen. Erhöhe `anzahl` bei jedem Klick um 1.', start: onClick('let anzahl = 0\n', "  \n  text.textContent = anzahl + ' kommen mit'"), hint: 'Die neue Zeile gehört vor `text.textContent`, damit gleich die neue Zahl erscheint.', why: '`anzahl` steht außerhalb der Funktion. Deshalb merkt sich die Seite den Wert von Klick zu Klick.', solution: onClick('let anzahl = 0\n', "  anzahl = anzahl + 1\n  text.textContent = anzahl + ' kommen mit'"), check: texts('Noch niemand', '1 kommen mit', '2 kommen mit', '3 kommen mit') },
        { ask: 'Im Bus sind nur 3 Plätze frei. Beim dritten Klick soll „Der Bus ist voll“ im Absatz stehen.', start: onClick('let anzahl = 0\n', "  anzahl = anzahl + 1\n  text.textContent = anzahl + ' kommen mit'\n  "), hint: 'Prüf nach dem Zählen mit `if (anzahl === 3) { … }`, ob der Bus voll ist.', why: 'Der Button zählt mit und vergleicht nach jedem Klick, ob 3 erreicht ist.', solution: onClick('let anzahl = 0\n', "  anzahl = anzahl + 1\n  text.textContent = anzahl + ' kommen mit'\n  if (anzahl === 3) {\n    text.textContent = 'Der Bus ist voll'\n  }"), check: texts('Noch niemand', '1 kommen mit', '2 kommen mit', 'Der Bus ist voll') },
        { ask: 'Hier steht nach jedem Klick „Ich komme mit“. Ändere `dabei` in beiden Fällen, damit der Text bei jedem Klick wechselt.', start: onClick('let dabei = false\n', "  if (dabei) {\n    text.textContent = 'Ich bleibe hier'\n  } else {\n    text.textContent = 'Ich komme mit'\n  }"), hint: 'Im `else` meldest du dich an, also wird `dabei` dort `true`. Im anderen Fall wird es wieder `false`.', why: '`dabei` ist entweder `true` oder `false`. So weiß der Button, was beim nächsten Klick zu tun ist.', solution: onClick('let dabei = false\n', "  if (dabei) {\n    text.textContent = 'Ich bleibe hier'\n    dabei = false\n  } else {\n    text.textContent = 'Ich komme mit'\n    dabei = true\n  }"), check: texts('Noch niemand', 'Ich komme mit', 'Ich bleibe hier', 'Ich komme mit', 'Ich bleibe hier') },
      ],
    },
    en: {
      title: 'Click by click',
      task: 'The button on this page doesn’t do anything yet. In five steps, you’ll teach it more and more. Try it out in the preview.',
      page: { html: '<h1>Class trip</h1>\n<button>I’m in</button>\n<p>Nobody yet</p>', css: `${PAGE_CSS}.going{background:#bfe8c8}` },
      steps: [
        { ask: 'When you click, the paragraph should say “Mia is coming”.', start: onClick('', '  '), hint: 'The paragraph is already stored in the variable `text`. Use `text.textContent = \'…\'` to change what it says.', why: 'The code between the braces doesn’t run until someone clicks.', solution: onClick('', "  text.textContent = 'Mia is coming'"), check: texts('Nobody yet', 'Mia is coming') },
        { ask: 'The paragraph should also turn green when you click. Give it the CSS class `going`.', start: onClick('', "  text.textContent = 'Mia is coming'\n  "), hint: 'Add a class with `classList.add(\'…\')`. Leave out the dot here.', why: 'The look is defined in the CSS. JavaScript only switches the class on.', solution: onClick('', "  text.textContent = 'Mia is coming'\n  text.classList.add('going')"), check: "const p = document.querySelector('p'), was = p.classList.contains('going'); document.querySelector('button').click(); return !was && p.classList.contains('going')" },
        { ask: 'Now make the button count. Raise `count` by 1 on every click.', start: onClick('let count = 0\n', "  \n  text.textContent = count + ' coming'"), hint: 'Put the new line before `text.textContent` so the new number shows up right away.', why: '`count` is outside the function, so the page remembers its value from one click to the next.', solution: onClick('let count = 0\n', "  count = count + 1\n  text.textContent = count + ' coming'"), check: texts('Nobody yet', '1 coming', '2 coming', '3 coming') },
        { ask: 'There are only 3 seats left on the bus. On the third click, the paragraph should say “The bus is full”.', start: onClick('let count = 0\n', "  count = count + 1\n  text.textContent = count + ' coming'\n  "), hint: 'After counting, use `if (count === 3) { … }` to check whether the bus is full.', why: 'The button keeps count and checks after each click whether it has reached 3.', solution: onClick('let count = 0\n', "  count = count + 1\n  text.textContent = count + ' coming'\n  if (count === 3) {\n    text.textContent = 'The bus is full'\n  }"), check: texts('Nobody yet', '1 coming', '2 coming', 'The bus is full') },
        { ask: 'This button says “I’m coming” after every click. Change `going` in both cases so the text switches on each click.', start: onClick('let going = false\n', "  if (going) {\n    text.textContent = 'I’m staying'\n  } else {\n    text.textContent = 'I’m coming'\n  }"), hint: 'In the `else` part you sign up, so `going` becomes `true` there. In the other part it goes back to `false`.', why: '`going` is either `true` or `false`. That’s how the button knows what to do on the next click.', solution: onClick('let going = false\n', "  if (going) {\n    text.textContent = 'I’m staying'\n    going = false\n  } else {\n    text.textContent = 'I’m coming'\n    going = true\n  }"), check: texts('Nobody yet', 'I’m coming', 'I’m staying', 'I’m coming', 'I’m staying') },
      ],
    },
  },
}
