// Gustavs Gehirn! Ändere eine Zahl und drück auf Run.
let food = 70
let energy = 80
let joy = 60
let hungerSpeed = 1   // Trau dich: 10

// Das sagt er, wenn du ihn anstupst
const sayings = [
  'Ich bin quasi ein Adler.',
  'Vorsicht, wildes Raubtier!',
  'Hast du da etwa einen Keks?',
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
}

document.querySelector('#feed').addEventListener('click', function () {
  eat('cookie')   // oder: donut, pizza, apple, strawberry, fish, carrot, sushi
  food = limit(food + 15)
  say('Knusprig! Mein Kompliment an die Küche.')
})

document.querySelector('#play').addEventListener('click', function () {
  trick('hop')
  joy = limit(joy + 15)
  say('Hast du das gesehen? Ich bin GEFLOGEN!')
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

// Das passiert jede Sekunde (1000 Millisekunden)
setInterval(function () {
  food = limit(food - hungerSpeed)
  energy = limit(energy - 1)
  joy = limit(joy - 1)
  update()
}, 1000)

update()
document.addEventListener('click', update)   // Nach jedem Klick: Balken auffrischen
