import type { L } from './i18n.ts'

export interface Lesson {
  id: string
  title: L
  /** What you can do afterwards, one line. */
  promise: L
  minutes: number
  tone: string
  animal: 'cat' | 'bear' | 'owl' | 'fox' | 'rabbit' | 'frog' | 'dog'
  /** Interactive parts that count towards the sticker. */
  checkpoints: string[]
}

export const lessons: Lesson[] = [
  {
    id: 'journey',
    title: { de: 'Die Reise einer Webseite', en: 'The journey of a website' },
    promise: { de: 'Du siehst, was nach dem Enter-Drücken wirklich passiert.', en: 'See what really happens after you press Enter.' },
    minutes: 12,
    tone: '#7cc8f5',
    animal: 'owl',
    checkpoints: ['journey', 'address', 'owl-desk', 'quiz'],
  },
  {
    id: 'secure',
    title: { de: 'Achtung, Fuchs liest mit!', en: 'Careful, the fox is reading!' },
    promise: { de: 'Du schickst geheime Nachrichten und findest die richtige Tür.', en: 'Send secret messages and find the right door.' },
    minutes: 12,
    tone: '#ff9d5c',
    animal: 'fox',
    checkpoints: ['doors', 'https', 'packets', 'quiz'],
  },
  {
    id: 'html',
    title: { de: 'HTML ist das Skelett', en: 'HTML is the skeleton' },
    promise: { de: 'Du baust deine erste eigene Seite.', en: 'Build your very first page.' },
    minutes: 13,
    tone: '#f4c95d',
    animal: 'dog',
    checkpoints: ['tags', 'nesting', 'page', 'quiz'],
  },
  {
    id: 'css',
    title: { de: 'CSS ist der Kleiderschrank', en: 'CSS is the wardrobe' },
    promise: { de: 'Du ziehst eine Katze an. Mit Code.', en: 'Dress up a cat. With code.' },
    minutes: 14,
    tone: '#ff94bd',
    animal: 'cat',
    checkpoints: ['dress', 'laser', 'box', 'quiz'],
  },
  {
    id: 'layout',
    title: { de: 'Ordnung im Ententeich', en: 'Order in the duck pond' },
    promise: { de: 'Du schickst Enten mit Flexbox an ihren Platz.', en: 'Send ducks to their spots with flexbox.' },
    minutes: 12,
    tone: '#5fcbb5',
    animal: 'frog',
    checkpoints: ['pond', 'resize', 'quiz'],
  },
  {
    id: 'js',
    title: { de: 'JavaScript ist das Gehirn', en: 'JavaScript is the brain' },
    promise: { de: 'Du bringst deiner Seite Tricks bei.', en: 'Teach your page some tricks.' },
    minutes: 15,
    tone: '#b9a2f2',
    animal: 'bear',
    checkpoints: ['rules', 'jar', 'gate', 'clicker', 'quiz'],
  },
  {
    id: 'motion',
    title: { de: 'Springen wie ein Hase', en: 'Jump like a rabbit' },
    promise: { de: 'Du lernst den Trick, der jedes Spiel antreibt.', en: 'Learn the trick that powers every game.' },
    minutes: 14,
    tone: '#a5d66b',
    animal: 'rabbit',
    checkpoints: ['flipbook', 'jump', 'hitbox', 'quiz'],
  },
]
