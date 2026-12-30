// Befehle für die Band. Du kannst sie überall in deinem Code benutzen:
// play('boom')   spielt einen Ton, auch 'clap' oder 'tick'
// setSpeed(150)  ändert das Tempo

// Wie schnell ist die Band? Probier 80 oder 140!
let speed = 118

// Dein Beat. Jede Zeile hat 16 Schritte.
// x heißt spielen, ein Punkt heißt Pause.
// bass und tune (die Melodie) nehmen Töne: 1 ist tief, 8 ist hoch.
const beat = {
  boom: 'x...x...x...x.x.',
  clap: '....x.......x...',
  tick: 'x.x.x.x.x.x.x.xx',
  bass: '1..1..6...5.6...',
  tune: '6..5..4.3.4.5...',
}

setSpeed(speed)
setBeat(beat)

// Sachen auf der Seite finden
const playButton = document.querySelector('#play')
const clearButton = document.querySelector('#clear')
const sign = document.querySelector('.sign')
const players = document.querySelectorAll('.player')

// Play startet und stoppt die Band
playButton.addEventListener('click', () => {
  if (isPlaying()) {
    stopBand()
    playButton.textContent = 'Play'
  } else {
    startBand()
    playButton.textContent = 'Stop'
  }
})

// Dieser Button leert die Beat-Maschine
clearButton.addEventListener('click', () => {
  clearBeat()
})

// Tipp ein Tier an und es spielt für dich
for (const player of players) {
  player.addEventListener('click', () => {
    play(player.id)
  })
}

// Das passiert bei jedem Schlag der Musik
onBeat(() => {
  sign.classList.toggle('tilt')
})

// Der Drop: Diese Funktion läuft, wenn du auf den roten Button klickst
const stage = document.querySelector('.stage')
const dropButton = document.querySelector('#drop')

function dropTheBeat() {
  play('boom')
  setSpeed(150)
  stage.classList.add('party')
}

dropButton.addEventListener('click', dropTheBeat)

// Bonus: Das Publikum
const crowd = document.querySelector('.crowd')
let hype = 0

function cheer() {
  // So jubelt das Publikum
  crowd.classList.add('wild')
  play('clap')
}

crowd.addEventListener('click', () => {
  hype = hype + 1
  if (hype === 5) {
    cheer()
  }
})

// Bonus: Trommeln auf der Tastatur
document.addEventListener('keydown', (event) => {
  if (event.key === 'a') {
    play('boom')
  }
  if (event.key === 's') {
    play('clap')
  }
  if (event.key === 'd') {
    play('tick')
  }
})
