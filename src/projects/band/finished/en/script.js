// Commands for the band. You can use them anywhere in your code:
// play('boom')   plays a sound, 'clap' and 'tick' work too
// setSpeed(150)  changes the speed

// How fast is the band? Try 80 or 140!
let speed = 118

// Your beat. Every line has 16 steps.
// x means play, a dot means quiet.
// bass and tune take notes: 1 is low, 8 is high.
const beat = {
  boom: 'x...x...x...x.x.',
  clap: '....x.......x...',
  tick: 'x.x.x.x.x.x.x.xx',
  bass: '1..1..6...5.6...',
  tune: '6..5..4.3.4.5...',
}

setSpeed(speed)
setBeat(beat)

// Find things on the page
const playButton = document.querySelector('#play')
const clearButton = document.querySelector('#clear')
const sign = document.querySelector('.sign')
const players = document.querySelectorAll('.player')

// Play starts and stops the band
playButton.addEventListener('click', () => {
  if (isPlaying()) {
    stopBand()
    playButton.textContent = 'Play'
  } else {
    startBand()
    playButton.textContent = 'Stop'
  }
})

// This button empties the beat machine
clearButton.addEventListener('click', () => {
  clearBeat()
})

// Tap an animal and it plays for you
for (const player of players) {
  player.addEventListener('click', () => {
    play(player.id)
  })
}

// This happens on every beat of the music
onBeat(() => {
  sign.classList.toggle('tilt')
})

// The drop: this function runs when you click the red button
const stage = document.querySelector('.stage')
const dropButton = document.querySelector('#drop')

function dropTheBeat() {
  play('boom')
  setSpeed(150)
  stage.classList.add('party')
}

dropButton.addEventListener('click', dropTheBeat)

// Bonus: the crowd
const crowd = document.querySelector('.crowd')
let hype = 0

function cheer() {
  // This makes the crowd cheer
  crowd.classList.add('wild')
  play('clap')
}

crowd.addEventListener('click', () => {
  hype = hype + 1
  if (hype === 5) {
    cheer()
  }
})

// Bonus: drum on your keyboard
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
