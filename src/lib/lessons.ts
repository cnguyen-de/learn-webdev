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
    promise: { de: 'DNS, IP-Adressen, Anfrage und Antwort: alles, was in einer Zehntelsekunde passiert.', en: 'DNS, IP addresses, request and response: everything that happens in a tenth of a second.' },
    minutes: 13, tone: '#78b4ff', glyph: 'GET /',
    checkpoints: ['journey', 'dns', 'address', 'quiz'],
  },
  {
    id: 'secure',
    title: { de: 'Ports, HTTPS und wer mitliest', en: 'Ports, HTTPS and who is listening' },
    promise: { de: 'Sieh dir an, was ein Angreifer im offenen WLAN von dir sehen kann.', en: 'See what an attacker on open Wi-Fi can find out about you.' },
    minutes: 12, tone: '#ff9468', glyph: ':443',
    checkpoints: ['ports', 'https', 'packets', 'quiz'],
  },
  {
    id: 'html',
    title: { de: 'HTML: die Struktur', en: 'HTML: the structure' },
    promise: { de: 'Schreib deine erste Seite von Hand und versteh, wie sie aufgebaut ist.', en: 'Write your first page by hand and understand how it is built.' },
    minutes: 13, tone: '#f5bd41', glyph: '<h1>',
    checkpoints: ['tags', 'nesting', 'page', 'quiz'],
  },
  {
    id: 'css',
    title: { de: 'CSS: das Aussehen', en: 'CSS: the look' },
    promise: { de: 'Regeln, Selektoren und das Box-Modell, auf dem jede Seite beruht.', en: 'Rules, selectors and the box model behind every page.' },
    minutes: 14, tone: '#ff8fb6', glyph: '{ }',
    checkpoints: ['style', 'select', 'box', 'quiz'],
  },
  {
    id: 'layout',
    title: { de: 'Flexbox: alles an seinen Platz', en: 'Flexbox: everything in its place' },
    promise: { de: 'Ordne Elemente mit wenigen Zeilen, am Handy genauso wie am Laptop.', en: 'Arrange elements in a few lines, on a phone as well as on a laptop.' },
    minutes: 12, tone: '#4fcfb0', glyph: 'flex',
    checkpoints: ['flex', 'resize', 'quiz'],
  },
  {
    id: 'js',
    title: { de: 'JavaScript: die Seite reagiert', en: 'JavaScript: the page reacts' },
    promise: { de: 'Verbinde das, was du schon programmieren kannst, mit einer echten Seite.', en: 'Connect what you can already program with a real page.' },
    minutes: 15, tone: '#b19cff', glyph: '() =>',
    checkpoints: ['events', 'dom', 'like', 'quiz'],
  },
  {
    id: 'motion',
    title: { de: 'Bewegung: der Game Loop', en: 'Motion: the game loop' },
    promise: { de: 'Frames, Schwerkraft und Hitboxen: So funktionieren Spiele.', en: 'Frames, gravity and hitboxes: how games work.' },
    minutes: 14, tone: '#a4d65e', glyph: '60 fps',
    checkpoints: ['frames', 'jump', 'hitbox', 'quiz'],
  },
]
