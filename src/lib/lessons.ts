import type { L } from './i18n.ts'

export interface Lesson {
  id: string
  title: L
  /** What you can do afterwards, one line. */
  promise: L
  minutes: number
  tone: string
  /** A bit of real code or protocol that stands for the topic. */
  glyph: string
  /** Interactive parts that count towards finishing the lesson. */
  checkpoints: string[]
}

export const lessons: Lesson[] = [
  {
    id: 'journey',
    title: { de: 'Was passiert, wenn du eine Webseite öffnest?', en: 'What happens when you open a website?' },
    promise: { de: 'Du siehst, wie der Browser über das DNS die IP-Adresse findet, eine Anfrage schickt und die Antwort verarbeitet.', en: 'Follow your browser as it looks up an IP address with DNS, sends a request and gets a response.' },
    minutes: 13, tone: '#78b4ff', glyph: 'GET /',
    checkpoints: ['journey', 'dns', 'address', 'quiz'],
  },
  {
    id: 'secure',
    title: { de: 'Ports, HTTPS und wer mitliest', en: 'Ports, HTTPS and who can see your data' },
    promise: { de: 'Probier aus, welche Daten jemand in einem offenen WLAN mitlesen kann.', en: 'Find out what someone on the same open Wi-Fi network can see when you log in.' },
    minutes: 12, tone: '#ff9468', glyph: ':443',
    checkpoints: ['ports', 'https', 'packets', 'quiz'],
  },
  {
    id: 'html',
    title: { de: 'Der Aufbau einer HTML-Seite', en: 'Structuring a page with HTML' },
    promise: { de: 'Du schreibst das HTML für deine erste eigene Seite und lernst dabei, wie die Elemente zusammengehören.', en: 'Write the HTML for your first page and see how the elements fit together.' },
    minutes: 16, tone: '#f5bd41', glyph: '<h1>',
    checkpoints: ['tags', 'write', 'nesting', 'trip', 'quiz'],
  },
  {
    id: 'css',
    title: { de: 'CSS, Teil 1: Regeln und Selektoren', en: 'CSS part 1: rules and selectors' },
    promise: { de: 'Du gestaltest eine Karte für die Klassenfahrt und wählst mit Selektoren genau die richtigen Elemente aus.', en: 'Design a card for the class trip and use selectors to pick exactly the right elements.' },
    minutes: 12, tone: '#ff8fb6', glyph: '{ }',
    checkpoints: ['rule', 'style', 'select', 'quiz'],
  },
  {
    id: 'box',
    title: { de: 'CSS, Teil 2: Größen und Abstände', en: 'CSS part 2: sizes and spacing' },
    promise: { de: 'Du lernst das Box-Modell kennen und schreibst eigene CSS-Regeln für eine Packliste.', en: 'Get to know the box model and write your own CSS rules for a packing list.' },
    minutes: 13, tone: '#4fcfb0', glyph: 'px',
    checkpoints: ['box', 'practice', 'quiz'],
  },
  {
    id: 'js',
    title: { de: 'JavaScript, Teil 1: So denkt ein Programm', en: 'JavaScript part 1: how a program runs' },
    promise: { de: 'Du gehst Programme Zeile für Zeile durch und schreibst selbst Variablen, Bedingungen und eine Funktion.', en: 'Follow programs line by line, then write variables, conditions and a function yourself.' },
    minutes: 16, tone: '#b19cff', glyph: 'if ()',
    checkpoints: ['trace', 'calls', 'write', 'quiz'],
  },
  {
    id: 'dom',
    title: { de: 'JavaScript, Teil 2: Auf Klicks reagieren', en: 'JavaScript part 2: responding to clicks' },
    promise: { de: 'Du veränderst eine fertige Seite und programmierst Buttons, die zählen, umschalten und Stimmen sammeln.', en: 'Change a finished page and program buttons that count, switch and collect votes.' },
    minutes: 18, tone: '#67d3ea', glyph: '() =>',
    checkpoints: ['events', 'dom', 'clicks', 'vote', 'quiz'],
  },
  {
    id: 'motion',
    title: { de: 'Bewegung im Game Loop', en: 'Movement and the game loop' },
    promise: { de: 'Du probierst aus, wie Frames das Tempo beeinflussen, wie eine Figur springt und wie ein Spiel Treffer erkennt.', en: 'See how games use frames, gravity and hitboxes to handle jumps and collisions.' },
    minutes: 14, tone: '#a4d65e', glyph: '60 fps',
    checkpoints: ['frames', 'jump', 'hitbox', 'quiz'],
  },
]
