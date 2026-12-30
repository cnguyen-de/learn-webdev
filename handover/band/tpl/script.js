// [[Wie schnell ist die Band? Probier 80 oder 140!|How fast is the band? Try 80 or 140!]]
<<speed>>

// [[Dein Beat. Jede Zeile hat 16 Schritte.|Your beat. Every line has 16 steps.]]
// [[x heißt spielen, ein Punkt heißt Pause.|x means play, a dot means quiet.]]
// [[bass und tune (die Melodie) nehmen Töne: 1 ist tief, 8 ist hoch.|bass and tune take notes: 1 is low, 8 is high.]]
const beat = {
<<boom>>
  clap: '....x.......x...',
  tick: 'x.x.x.x.x.x.x.xx',
  bass: '1..1..6...5.6...',
  tune: '6..5..4.3.4.5...',
}

setSpeed(speed)
setBeat(beat)

// [[Sachen auf der Seite finden|Find things on the page]]
const playButton = document.querySelector('#play')
const clearButton = document.querySelector('#clear')
const sign = document.querySelector('.sign')
const players = document.querySelectorAll('.player')

// [[Play startet und stoppt die Band|Play starts and stops the band]]
playButton.addEventListener('click', function () {
  if (isPlaying()) {
    stopBand()
    playButton.textContent = 'Play'
  } else {
    startBand()
    playButton.textContent = 'Stop'
  }
})

// [[Dieser Button leert die Beat-Maschine|This button empties the beat machine]]
clearButton.addEventListener('click', function () {
  clearBeat()
})

// [[Tipp ein Tier an und es spielt für dich|Tap an animal and it plays for you]]
for (const player of players) {
  player.addEventListener('click', function () {
    play(player.id)
  })
}

// [[Das passiert bei jedem Schlag der Musik|This happens on every beat of the music]]
onBeat(function () {
  sign.classList.toggle('tilt')
})
<<js>>
