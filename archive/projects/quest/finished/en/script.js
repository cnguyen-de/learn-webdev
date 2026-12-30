// Welcome to Crumb Island! Change something, then run it again.

const hero = 'fox' // or bear, bunny, cat, frog, goose, mouse, owl, panda, penguin, pig
const speed = 5    // steps in one second. Try 12!

// This text IS the island. One letter is one tile. You start at the @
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

// What does each letter mean?
const tiles = {
  '~': 'water', '.': 'grass', ',': 'sand', '=': 'bridge',
  'T': 'tree', '#': 'rock', '*': 'flower', 'H': 'house',
  'D': 'door', 'L': 'lighthouse',
  's': 'spoon', 'k': 'key', 'o': 'shell',
  'x': 'lava',
}

// Who lives here? Their letter must be on the map too.
const neighbours = {
  B: { animal: 'bear', name: 'Bruno', hat: 'chef',
       says: ['My spoon is gone! I bet it is on the beach.', 'I am stirring the soup with my ELBOW.'] },
  G: { animal: 'goose', name: 'Gerda',
       says: ['HONK. The lighthouse is dark. I blame the gate.', 'I am not bossy. I am a goose.'] },
  P: { animal: 'mouse', name: 'Pip', shouts: 'Over here!',
       says: ['You built a BRIDGE? With a KEYBOARD?', 'My boat went home without me.'] },
  F: { animal: 'frog', name: 'Fred', hat: 'party', says: 'Ribbit. That is not lava. That is my hot tub.' },
}

startGame(hero, speed, map, tiles, neighbours)

// THE RULES: what happens when you meet someone or something?
whenHeroMeets('Bruno', function () {
  if (bag.includes('spoon')) {
    takeFromBag('spoon')
    bag.push('bun')
    say('Bruno', 'HEIDI! My best spoon! Here, have a warm bun.')
    neighbours.B.says = 'Heidi and I are happy again.'
    party()
  }
})

whenHeroMeets('door', function () {
  if (bag.includes('key')) {
    say('Gate', 'Oh. A key. Fine, come in.')
    openDoor()
  } else {
    say('Gate', 'No key, no entry.')
  }
})

whenHeroMeets('lighthouse', function () {
  say('Lighthouse', 'A visitor! Quick, cover your eyes ...')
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
