// DIE SPASS-ZAHLEN. Ändere eine, starte neu und schau, was passiert!
let jumpPower = 15
let gravity = 0.8
let startSpeed = 5

let speed = startSpeed
let score = 0

// Diese Teile der Seite wollen wir verändern.
let game = document.querySelector('#game')
let startScreen = document.querySelector('#start')
let overScreen = document.querySelector('#over')
let scoreText = document.querySelector('#score')
let finalScore = document.querySelector('#final')

function startGame() {
  score = 0
  speed = startSpeed
  scoreText.textContent = score
  startScreen.hidden = true
  overScreen.hidden = true
  startRunning()
}

function jump() {
  if (isOnRoof()) {
    leap(jumpPower)
    playSound('jump')
  }
}

// event.snack ist der Name des Snacks, zum Beispiel 'donut'.
function eatSnack(event) {
  score = score + 1
  scoreText.textContent = score
  speed = speed + 0.05
  playSound('snack')
  say('Mampf!')
}

function crash() {
  stopRunning()
  shakeScreen()
  playSound('crash')
  finalScore.textContent = score
  overScreen.hidden = false
}

startScreen.querySelector('button').addEventListener('click', startGame)
overScreen.querySelector('button').addEventListener('click', startGame)

// 'press' heißt: Leertaste, Pfeil hoch, Klick oder Tippen.
game.addEventListener('press', jump)
game.addEventListener('snack', eatSnack)
game.addEventListener('crash', crash)
