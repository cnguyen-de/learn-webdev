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
    title: { de: 'Webseiten mit CSS gestalten', en: 'Styling a page with CSS' },
    promise: { de: 'Du gestaltest eine Karte für die Klassenfahrt mit CSS-Regeln und probierst aus, wie Selektoren und das Box-Modell funktionieren.', en: 'Use CSS rules and selectors to style elements and explore the box model.' },
    minutes: 18, tone: '#ff8fb6', glyph: '{ }',
    checkpoints: ['rule', 'style', 'select', 'box', 'practice', 'quiz'],
  },
  {
    id: 'layout',
    title: { de: 'Elemente mit Flexbox anordnen', en: 'Page layouts with flexbox' },
    promise: { de: 'Mit wenigen Zeilen CSS passt du dein Layout an Handys und Laptops an.', en: 'Write a few lines of CSS to arrange elements on screens from phones to laptops.' },
    minutes: 12, tone: '#4fcfb0', glyph: 'flex',
    checkpoints: ['flex', 'resize', 'quiz'],
  },
  {
    id: 'js',
    title: { de: 'Wie JavaScript auf Eingaben reagiert', en: 'Making a page interactive with JavaScript' },
    promise: { de: 'Du nutzt deine Programmierkenntnisse, um eine Webseite auf Klicks reagieren zu lassen.', en: 'Use what you already know about programming to make a page respond to clicks.' },
    minutes: 15, tone: '#b19cff', glyph: '() =>',
    checkpoints: ['events', 'dom', 'vote', 'quiz'],
  },
  {
    id: 'motion',
    title: { de: 'Bewegung im Game Loop', en: 'Movement and the game loop' },
    promise: { de: 'Du probierst aus, wie Frames das Tempo beeinflussen, wie eine Figur springt und wie ein Spiel Treffer erkennt.', en: 'See how games use frames, gravity and hitboxes to handle jumps and collisions.' },
    minutes: 14, tone: '#a4d65e', glyph: '60 fps',
    checkpoints: ['frames', 'jump', 'hitbox', 'quiz'],
  },
]
