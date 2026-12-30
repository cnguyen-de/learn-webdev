// Willkommen auf der Krümelinsel! Ändere etwas und starte dann neu.

const hero = 'fox' // oder bear, bunny, cat, frog, goose, mouse, owl, panda, penguin, pig
const speed = 5    // Schritte pro Sekunde. Probier mal 12!

// Dieser Text IST die Insel. Ein Zeichen ist ein Feld. Du startest beim @
const map = [
  '~~~~~~~~~~~~~~~~~~~~',
  '~~~~~#..L..#~~~~~~~~',
  '~~~~T#o...o#T~~~~~~~',
  '~~~T.###D###.T~~~~~~',
  '~~T.*.......H*T~~~~~',
  '~~.....*..B..,~~~T,~',
  '~,..G........,~~ko,~',
  '~,...@...*..,,==,P,~',
  '~~..T..xx.Fo.,~~,,~~',
  '~~,,..Txxx,,,~~~~~~~',
  '~~~,s,..,,T~~~~~~~~~',
  '~~~~,,o,~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~',
]

// Was bedeutet welches Zeichen?
const tiles = {
  '~': 'water', '.': 'grass', ',': 'sand', '=': 'bridge',
  'T': 'tree', '#': 'rock', '*': 'flower', 'H': 'house',
  'D': 'door', 'L': 'lighthouse',
  's': 'spoon', 'k': 'key', 'o': 'shell',
  'x': 'lava',
}

// Wer wohnt hier? Der Buchstabe muss auch auf der Karte stehen.
const neighbours = {
  B: { animal: 'bear', name: 'Bruno', hat: 'chef',
       says: ['Mein Löffel ist weg! Bestimmt liegt er am Strand.', 'Ich rühre die Suppe schon mit dem ELLENBOGEN.'] },
  G: { animal: 'goose', name: 'Gerda',
       says: ['HONK. Der Leuchtturm ist dunkel. Ich verdächtige das Tor.', 'Ich bin nicht zickig. Ich bin eine Gans.'] },
  P: { animal: 'mouse', name: 'Pip', shouts: 'Huhu, hier drüben!',
       says: ['Du hast eine BRÜCKE gebaut? Mit der TASTATUR?', 'Mein Boot ist ohne mich nach Hause gefahren.'] },
  F: { animal: 'frog', name: 'Fred', hat: 'party', says: 'Quak. Das ist keine Lava. Das ist mein Whirlpool.' },
}

startGame(hero, speed, map, tiles, neighbours)

// DIE REGELN: Was passiert, wenn du jemanden oder etwas triffst?
whenHeroMeets('Bruno', function () {
  if (bag.includes('spoon')) {
    takeFromBag('spoon')
    bag.push('bun')
    say('Bruno', 'HEIDI! Mein bester Löffel! Hier, ein warmes Brötchen für dich.')
    neighbours.B.says = 'Heidi und ich sind wieder glücklich.'
    party()
  }
})

whenHeroMeets('door', function () {
  if (bag.includes('key')) {
    say('Tor', 'Oh. Ein Schlüssel. Na gut, komm rein.')
    openDoor()
  } else {
    say('Tor', 'Ohne Schlüssel läuft hier gar nichts.')
  }
})

whenHeroMeets('lighthouse', function () {
  say('Leuchtturm', 'Besuch! Schnell, Augen zu, es wird hell ...')
  lightLamp()
})

let shells = 0
whenHeroMeets('shell', function () {
  shells = shells + 1
  document.querySelector('#count').textContent = shells
})

document.querySelector('#dance').addEventListener('click', function () {
  document.querySelector('#game').classList.toggle('dancing')
})
