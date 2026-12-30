// THE FUN NUMBERS. Change one, press run, and see what happens!
let jumpPower = 15
let gravity = 0.8
let startSpeed = 5

let speed = startSpeed
let score = 0
let best = 0
let jumpsLeft = 2

// These are the parts of the page we want to change.
let game = document.querySelector('#game')
let startScreen = document.querySelector('#start')
let overScreen = document.querySelector('#over')
let scoreText = document.querySelector('#score')
let finalScore = document.querySelector('#final')
let bestText = document.querySelector('#best')

function startGame() {
  score = 0
  speed = startSpeed
  scoreText.textContent = score
  startScreen.hidden = true
  overScreen.hidden = true
  game.classList.remove('night')
  startRunning()
}

function jump() {
  if (jumpsLeft > 0) {
    jumpsLeft = jumpsLeft - 1
    leap(jumpPower)
    playSound('jump')
  }
}

function land() {
  jumpsLeft = 2
}

// event.snack is the name of the snack, like 'donut'.
function eatSnack(event) {
  score = score + 1
  scoreText.textContent = score
  speed = speed + 0.05
  playSound('snack')
  say('Yum!')

  if (event.snack === 'cheese') {
    gravity = 0.4
    playSound('power')
    say('Moon cheese!')
    setTimeout(normalGravity, 4000)
  }

  if (score === 10) {
    game.classList.add('night')
    playSound('night')
  }
}

function normalGravity() {
  gravity = 0.8
}

function crash() {
  stopRunning()
  shakeScreen()
  playSound('crash')
  finalScore.textContent = score
  overScreen.hidden = false

  if (score > best) {
    best = score
    playSound('win')
  }
  bestText.textContent = best
}

startScreen.querySelector('button').addEventListener('click', startGame)
overScreen.querySelector('button').addEventListener('click', startGame)

// 'press' means space, arrow up, a click or a tap.
game.addEventListener('press', jump)
game.addEventListener('snack', eatSnack)
game.addEventListener('crash', crash)
game.addEventListener('land', land)
