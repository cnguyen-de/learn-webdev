// Gustav's brain! Change a number and press run.
let food = 70
let energy = 80
let joy = 60
let hungerSpeed = 1   // Dare you: 10

// What he says when you poke him
const sayings = [
  'I am basically an eagle.',
  'Careful, wild predator!',
  'Is that a cookie in your pocket?',
  'I only eat organic cookies.',
  'Knock knock. Hoo is there? Me!',
]

const room = document.querySelector('.room')
const pet = document.querySelector('.pet')
const bubble = document.querySelector('.bubble')

function say(words) {
  bubble.textContent = words
}

function update() {
  document.querySelector('#food').value = food
  document.querySelector('#energy').value = energy
  document.querySelector('#joy').value = joy

  if (food < 30) {
    face('sad')
  } else if (joy > 80) {
    face('love')
  } else {
    face('calm')
  }
}

document.querySelector('#feed').addEventListener('click', function () {
  eat('cookie')   // or: donut, pizza, apple, strawberry, fish, carrot, sushi
  food = limit(food + 15)
  say('Crunchy! My compliments to the chef.')
})

document.querySelector('#play').addEventListener('click', function () {
  trick('hop')
  joy = limit(joy + 15)
  say('Did you see that? I FLEW!')
})

document.querySelector('#sleep').addEventListener('click', function () {
  pet.classList.toggle('asleep')
  room.classList.toggle('night')
  energy = 100
})

pet.addEventListener('click', function () {
  say(pick(sayings))
})

pet.addEventListener('stroke', function () {
  joy = limit(joy + 10)
})

// This happens every second (1000 milliseconds)
setInterval(function () {
  food = limit(food - hungerSpeed)
  energy = limit(energy - 1)
  joy = limit(joy - 1)
  update()
}, 1000)

update()
document.addEventListener('click', update)   // After every click: refresh the bars

document.querySelector('#spin').addEventListener('click', function () {
  trick('spin')
  say('I feel sick.')
})

let caught = 0

document.querySelector('#rain').addEventListener('click', function () {
  caught = 0
  snackRain('cookie', 15)
})

pet.addEventListener('catch', function () {
  caught = caught + 1
  food = limit(food + 5)
  say('Caught: ' + caught)
})
