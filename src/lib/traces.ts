import type { L } from './i18n.ts'

export interface TraceStep {
  /** The line that runs now, counted from 1. */
  line: number
  /** All variables after this line. */
  vars: Record<string, string>
  /** Text this line writes to the console. */
  out?: string
  /** Asked before the result is shown. The first option is right. */
  ask?: { q: string; options: [string, string, ...string[]]; why: string }
}
export interface Trace {
  code: string
  steps: TraceStep[]
}

/** Programs to run line by line. Keyed by checkpoint of the first JavaScript lesson. */
export const traces: Record<string, L<{ title: string; task: string; programs: Trace[] }>> = {
  trace: {
    de: {
      title: 'Code Zeile für Zeile',
      task: 'Führ die beiden Programme Schritt für Schritt aus. An manchen Stellen sagst du voraus, was passiert.',
      programs: [
        {
          code: "let plaetze = 30\nplaetze = plaetze - 2\nconst ziel = 'Hamburg'\nconsole.log(ziel + ': ' + plaetze)",
          steps: [
            { line: 1, vars: { plaetze: '30' } },
            { line: 2, vars: { plaetze: '28' }, ask: { q: 'Welchen Wert hat `plaetze` nach dieser Zeile?', options: ['`28`', '`30`', '`-2`'], why: 'Der Computer rechnet zuerst rechts vom `=`. Das Ergebnis ersetzt den alten Wert.' } },
            { line: 3, vars: { plaetze: '28', ziel: "'Hamburg'" } },
            { line: 4, vars: { plaetze: '28', ziel: "'Hamburg'" }, out: 'Hamburg: 28', ask: { q: 'Was steht gleich in der Konsole?', options: ['`Hamburg: 28`', '`ziel: plaetze`', '`Hamburg: 30`'], why: 'Bei `ziel` und `plaetze` setzt der Computer die Werte ein. Text in Anführungszeichen bleibt, wie er ist.' } },
          ],
        },
        {
          code: "let punkte = 12\n\nif (punkte >= 12) {\n  console.log('Geschafft')\n} else {\n  console.log('Noch mal üben')\n}\n\npunkte = '12' + 1",
          steps: [
            { line: 1, vars: { punkte: '12' } },
            { line: 3, vars: { punkte: '12' }, ask: { q: 'Welche Zeile läuft als Nächstes?', options: ['Zeile 4', 'Zeile 6', 'Erst Zeile 4, dann Zeile 6'], why: '`>=` heißt „mindestens“. 12 ist mindestens 12, also ist die Bedingung wahr. Der Teil hinter `else` wird übersprungen.' } },
            { line: 4, vars: { punkte: '12' }, out: 'Geschafft' },
            { line: 9, vars: { punkte: "'121'" }, ask: { q: 'Welchen Wert hat `punkte` nach dieser Zeile?', options: ["`'121'`", '`13`', "`'13'`"], why: "`'12'` steht in Anführungszeichen und ist deshalb ein Text. Mit `+` hängt der Computer die 1 hinten an." } },
          ],
        },
      ],
    },
    en: {
      title: 'Code line by line',
      task: 'Run both programs step by step. At some points, you’ll predict what happens next.',
      programs: [
        {
          code: "let seats = 30\nseats = seats - 2\nconst place = 'Hamburg'\nconsole.log(place + ': ' + seats)",
          steps: [
            { line: 1, vars: { seats: '30' } },
            { line: 2, vars: { seats: '28' }, ask: { q: 'What’s the value of `seats` after this line?', options: ['`28`', '`30`', '`-2`'], why: 'The computer works out the right side of the `=` first. The result replaces the old value.' } },
            { line: 3, vars: { seats: '28', place: "'Hamburg'" } },
            { line: 4, vars: { seats: '28', place: "'Hamburg'" }, out: 'Hamburg: 28', ask: { q: 'What will this line write to the console?', options: ['`Hamburg: 28`', '`place: seats`', '`Hamburg: 30`'], why: 'The computer replaces `place` and `seats` with their values. Text in quotes stays as it is.' } },
          ],
        },
        {
          code: "let points = 12\n\nif (points >= 12) {\n  console.log('You passed')\n} else {\n  console.log('Practise again')\n}\n\npoints = '12' + 1",
          steps: [
            { line: 1, vars: { points: '12' } },
            { line: 3, vars: { points: '12' }, ask: { q: 'Which line runs next?', options: ['Line 4', 'Line 6', 'Line 4, then line 6'], why: '`>=` means “at least”. 12 is at least 12, so the condition is true. The part after `else` is skipped.' } },
            { line: 4, vars: { points: '12' }, out: 'You passed' },
            { line: 9, vars: { points: "'121'" }, ask: { q: 'What’s the value of `points` after this line?', options: ["`'121'`", '`13`', "`'13'`"], why: "`'12'` is in quotes, so it’s text. The `+` sticks the 1 on the end." } },
          ],
        },
      ],
    },
  },
  calls: {
    de: {
      title: 'Wann läuft eine Funktion?',
      task: 'Führ auch dieses Programm Schritt für Schritt aus. Achte darauf, wann der Code in der Funktion an der Reihe ist.',
      programs: [
        {
          code: 'let stimmen = 5\n\nfunction abstimmen() {\n  stimmen = stimmen + 1\n}\n\nabstimmen()\nabstimmen()\nconsole.log(stimmen)',
          steps: [
            { line: 1, vars: { stimmen: '5' } },
            { line: 3, vars: { stimmen: '5' }, ask: { q: 'Hier wird die Funktion angelegt. Welchen Wert hat `stimmen` danach?', options: ['`5`', '`6`', '`1`'], why: 'Beim Anlegen merkt sich der Computer die Funktion nur. Zeile 4 läuft erst, wenn du die Funktion aufrufst.' } },
            { line: 7, vars: { stimmen: '5' }, ask: { q: 'Wo geht es jetzt weiter?', options: ['In Zeile 4', 'In Zeile 8', 'In Zeile 1'], why: 'Der Aufruf springt in die Funktion. Danach geht es hinter dem Aufruf weiter.' } },
            { line: 4, vars: { stimmen: '6' } },
            { line: 8, vars: { stimmen: '6' } },
            { line: 4, vars: { stimmen: '7' }, ask: { q: 'Die Funktion läuft zum zweiten Mal. Welchen Wert hat `stimmen` danach?', options: ['`7`', '`6`', '`5`'], why: 'Die Variable steht außerhalb der Funktion. Deshalb bleibt ihr Wert zwischen den Aufrufen erhalten.' } },
            { line: 9, vars: { stimmen: '7' }, out: '7' },
          ],
        },
      ],
    },
    en: {
      title: 'When does a function run?',
      task: 'Run this program step by step too. Watch when it’s the turn of the code inside the function.',
      programs: [
        {
          code: 'let votes = 5\n\nfunction vote() {\n  votes = votes + 1\n}\n\nvote()\nvote()\nconsole.log(votes)',
          steps: [
            { line: 1, vars: { votes: '5' } },
            { line: 3, vars: { votes: '5' }, ask: { q: 'This is where the function is created. What’s the value of `votes` afterwards?', options: ['`5`', '`6`', '`1`'], why: 'For now, the computer only remembers the function. Line 4 doesn’t run until you call it.' } },
            { line: 7, vars: { votes: '5' }, ask: { q: 'Where does the program go next?', options: ['To line 4', 'To line 8', 'To line 1'], why: 'The call jumps into the function. After that, the program carries on behind the call.' } },
            { line: 4, vars: { votes: '6' } },
            { line: 8, vars: { votes: '6' } },
            { line: 4, vars: { votes: '7' }, ask: { q: 'The function is running for the second time. What’s the value of `votes` afterwards?', options: ['`7`', '`6`', '`5`'], why: 'The variable is outside the function, so it keeps its value between calls.' } },
            { line: 9, vars: { votes: '7' }, out: '7' },
          ],
        },
      ],
    },
  },
}
