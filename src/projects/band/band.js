// DE: Diese Datei bewegt die Tiere, hält den Takt und baut die Beat-Maschine. | EN: This file moves the animals, keeps time and builds the beat grid.
// DE: Hier stehen auch die Befehle für script.js, zum Beispiel play() und setSpeed(). | EN: The commands for script.js are here too, for example play() and setSpeed().

// DE: Alles zwischen (() => { und })() läuft einmal beim Start. Die Namen darin gelten nur in dieser Datei. | EN: Everything between (() => { and })() runs once at the start. The names inside only exist in this file.
;(() => {
  // DE: Das kommt aus animals.js und sounds.js. | EN: This comes from animals.js and sounds.js.
  const { ANIMALS, FANS, BOTTLES, bottleX, bottleTop, mystery, scenery, svg, say } = window.bandDrawings
  const sounds = window.bandSounds

  // DE: So viele Schritte hat eine Zeile im Beat. | EN: The number of steps in one line of the beat.
  const STEPS = 16
  // DE: Manche Menschen schalten Animationen auf ihrem Gerät ab. Dann bewegt sich hier weniger. | EN: Some people turn off animations on their device. Then less moves here.
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const stage = document.querySelector('.stage') || document.body
  // DE: Hier merkt sich die Band Tempo und Beat. | EN: The band remembers its speed and beat here.
  const info = (window.__band = { speed: 0, beat: {}, played: [] })

  // DE: Baut ein neues Element und hängt es in die Seite. | EN: Creates a new element and adds it to the page.
  const add = (parent, cls, html = '', first = false) => {
    const el = document.createElement('div')
    el.className = cls
    el.innerHTML = html
    el.setAttribute('aria-hidden', 'true')
    parent[first ? 'prepend' : 'append'](el)
    return el
  }

  /* DE: ========== Hintergrund ========== | EN: ========== Background ========== */
  add(stage, 'floor', '', true)
  add(stage, 'scenery', scenery, true)
  const bulbs = add(stage, 'bulbs', svg(700, 40, '<path d="M0 4Q87 46 175 4Q262 46 350 4Q437 46 525 4Q612 46 700 4" fill="none" stroke="#0a2c36" stroke-width="2.500" vector-effect="non-scaling-stroke"/>', 'preserveAspectRatio="none"'))
  for (let i = 0; i < STEPS; i++) {
    const u = ((i % 4) + 0.5) / 4
    add(bulbs, 'bulb').style.cssText = `left:${((i + 0.5) / STEPS) * 100}%;top:${10 + 2 * u * (1 - u) * 105}%`
  }
  for (const light of document.querySelectorAll('.light')) {
    light.innerHTML = `<div class="lamp" aria-hidden="true">${svg(60, 40, '<path d="M28 0h4v14h-4z" fill="#0a2c36"/><path d="M20 12h20l11 18H9z" fill="#12333d"/><path d="M34 12h6l11 18H38z" fill="#0a2430"/><path d="M12 30h36q-4 9 -18 9q-14 0 -18 -9z" fill="currentColor"/><path d="M16 30h28q-3 5 -14 5q-11 0 -14 -5z" fill="#fff" opacity=".7"/>')}</div>`
  }
  const fx = add(stage, 'fx')

  /* DE: ========== Publikum ========== | EN: ========== Crowd ========== */
  const kinds = ['cat', 'mouse', 'pigeon', 'rabbit', 'hedgehog', 'mouse', 'cat', 'rabbit', 'pigeon', 'hedgehog', 'cat', 'mouse', 'rabbit', 'pigeon', 'mouse', 'hedgehog', 'cat', 'rabbit', 'mouse', 'pigeon', 'cat']
  for (const crowd of document.querySelectorAll('.crowd')) {
    kinds.forEach((kind, i) => {
      const fan = document.createElement('span')
      fan.className = 'fan'
      fan.style.setProperty('--i', (i * 7) % 5)
      fan.innerHTML = svg(60, 66, `<g class="paws"><path d="M10 46Q0 28 4 14M50 46Q60 28 56 14" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/></g>${FANS[kind]}<path d="M2 80Q4 46 30 46Q56 46 58 80Z"/>`)
      crowd.append(fan)
    })
  }

  /* DE: ========== Die Tiere auf der Bühne ========== | EN: ========== The animals on stage ========== */
  const cast = {}
  const soundsOnStage = []
  for (const player of document.querySelectorAll('.player')) {
    const id = player.id || player.dataset.animal || ''
    const animal = ANIMALS[id.toLowerCase()]
    const w = animal ? animal.w : 150
    player.style.setProperty('--w', w)
    player.innerHTML = svg(w, 210, animal ? animal.draw : mystery(id.replace(/[<&"]/g, '').slice(0, 10)), 'preserveAspectRatio="xMidYMax meet"')
    if (!animal) continue
    if (!player.getAttribute('aria-label')) player.setAttribute('aria-label', animal.name)
    const parts = {}
    for (const el of player.querySelectorAll('[data-p]')) parts[el.dataset.p] = el
    parts.svg = player.firstChild
    const key = id.toLowerCase()
    ;(cast[key] = cast[key] || []).push({ player, parts })
    for (const s of animal.sounds) if (!soundsOnStage.includes(s)) soundsOnStage.push(s)
  }
  const ownerOf = (sound) => Object.keys(ANIMALS).find((a) => ANIMALS[a].sounds.includes(sound))

  /* DE: ========== Bewegungen ========== | EN: ========== Movement ========== */
  const SPRING = 'linear(0,.28 7%,.72 13%,1.02 18%,1.16 25%,1.13 31%,1.02 42%,.98 52%,1)'
  // DE: Bewegt ein Element. animate() funktioniert ähnlich wie @keyframes in CSS. | EN: Moves an element. animate() works much like @keyframes in CSS.
  const from = (el, transform, ms = 420) => { if (el && !calm) el.animate([{ transform }, {}], { duration: ms, easing: SPRING }) }
  const nod = (p, deg = 5) => from(p.head, `translateY(5px) rotate(${deg}deg)`, 380)
  let flip = 1

  // DE: So bewegen sich die Tiere bei jedem Ton. | EN: How the animals move on each sound.
  const ACTS = {
    boom(p) {
      from(p.bin, 'scale(1.1,.86)', 420)
      from(p.svg, 'translateY(-3%)', 260)
      nod(p, -3)
      puff(p.bin, 3)
    },
    clap(p) {
      from(p.armL, 'rotate(6deg)', 300)
      from(p.pot, 'scale(1.12,.8) rotate(-4deg)', 360)
      from(p.mouth, 'scale(1.1,1.9)', 420)
      nod(p, -7)
      spark(p.pot, '#ffb36b')
    },
    tick(p) {
      from(p.armR, 'rotate(3deg)', 200)
      from(p.lid, 'rotate(11deg)', 420)
      from(p.tail, 'rotate(5deg)', 380)
    },
    bass(p, note) {
      from(p.pluck, 'rotate(9deg) translateX(4px)', 300)
      if (p.pole) p.pole.style.transform = `rotate(${(note - 3) * 1.6}deg)`
      if (p.string && !calm) p.string.animate([{ d: 'path("M156 24Q162 100 128 176")' }, { d: 'path("M156 24Q124 100 128 176")' }, { d: 'path("M156 24Q154 100 128 176")' }, { d: 'path("M156 24Q134 100 128 176")' }, { d: 'path("M156 24Q142 100 128 176")' }], 300)
      flip = -flip
      from(p.head, `translate(${flip * 3}px,6px) rotate(${flip * 6}deg)`, 460)
      note8(p.pole, '#ffd067')
    },
    tune(p, note) {
      const i = note - 1
      const left = i < 4
      const arm = left ? p.armL : p.armR
      const sx = left ? 76 : 134
      const dx = bottleX(i) - sx
      const dy = bottleTop(i) - 118
      const angle = (-Math.atan2(dx, Math.max(dy, 6)) * 180) / Math.PI
      const reach = Math.min(1.35, Math.max(0.6, Math.hypot(dx, dy) / 40))
      from(arm, `rotate(${angle}deg) scaleY(${reach})`, 340)
      from(p[`bottle${note}`], `translateY(-9px) rotate(${left ? -9 : 9}deg) scale(1.08,1.12)`, 460)
      from(p.head, `translateY(4px) rotate(${(i - 3.5) * 2.4}deg)`, 420)
      from(p.tail, 'rotate(-7deg)', 460)
      note8(p[`bottle${note}`], BOTTLES[i])
    },
    frog(p) {
      if (calm) return
      p.throat.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.55,1.4)', offset: 0.2 }, { transform: 'scale(1.42,1.3)', offset: 0.6 }, {}], { duration: 460, easing: 'ease-out' })
      p.mouth.animate([{ transform: 'scale(.7,.2)', opacity: 1 }, { transform: 'scale(1,1)', opacity: 1, offset: 0.2 }, { transform: 'scale(.92,.9)', opacity: 1, offset: 0.65 }, { transform: 'scale(.7,.1)', opacity: 1 }], { duration: 420, easing: 'ease-out' })
      from(p.body, 'scale(1.06,.92)', 460)
      from(p.head, 'translateY(-7px) rotate(-5deg)', 500)
      from(p.arm, 'rotate(-7deg)', 420)
      note8(p.head, '#cde38a')
    },
    goose(p) {
      from(p.neck, 'scale(.94,1.16)', 420)
      from(p.head, 'rotate(-14deg)', 420)
      from(p.jaw, 'rotate(24deg)', 380)
      from(p.cone, 'scale(1.22)', 380)
      from(p.wing, 'rotate(-20deg)', 460)
      spark(p.cone, '#fff1d6')
    },
  }

  // DE: Findet heraus, wo ein Element auf der Bühne ist. | EN: Finds out where an element is on the stage.
  const spot = (el) => {
    const a = el.getBoundingClientRect()
    const b = stage.getBoundingClientRect()
    return [a.left - b.left + a.width / 2, a.top - b.top, a.width, a.height]
  }
  // DE: Lässt ein kleines Bild über die Bühne fliegen und löscht es danach. | EN: Lets a small image fly across the stage and removes it afterwards.
  function fly(html, x, y, frames, ms, cls = 'bit') {
    if (calm || fx.childElementCount > 110) return
    const el = add(fx, cls, html)
    el.style.left = `${x}px`
    el.style.top = `${y}px`
    el.animate(frames, { duration: ms, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' }).onfinish = () => el.remove()
  }
  // DE: Eine Zufallszahl zwischen a und b. | EN: A random number between a and b.
  const rnd = (a, b) => a + Math.random() * (b - a)
  // DE: Staub | EN: Dust
  function puff(el, n) {
    if (!el) return
    const [x, y, w, h] = spot(el)
    for (let i = 0; i < n * 2; i++) {
      const side = i % 2 ? 1 : -1
      fly('', x + side * w * 0.5, y + h - 4, [{ transform: 'translate(-50%,-50%) scale(.5)', opacity: 0.75 }, { transform: `translate(${side * rnd(10, 38)}px,${rnd(-24, -4)}px) scale(${rnd(1, 1.9)})`, opacity: 0 }], rnd(380, 620), 'dust')
    }
  }
  // DE: Funken | EN: Sparks
  function spark(el, color) {
    if (!el) return
    const [x, y] = spot(el)
    for (let i = -1; i < 2; i++) fly(`<i style="background:${color};rotate:${i * 38}deg"></i>`, x, y, [{ transform: `translate(${i * 10}px,0) scale(.5)`, opacity: 1 }, { transform: `translate(${i * 24}px,${-24 + Math.abs(i) * 9}px) scale(1)`, opacity: 0 }], 320, 'spark')
  }
  // DE: Musiknoten | EN: Music notes
  function note8(el, color) {
    if (!el) return
    const [x, y] = spot(el)
    const dx = rnd(-26, 26)
    const two = Math.random() > 0.5
    fly(svg(24, 26, two ? '<path d="M8 20V5l13 -3v15" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linejoin="round"/><ellipse cx="5" cy="21" rx="5" ry="4"/><ellipse cx="18" cy="18" rx="5" ry="4"/>' : '<path d="M11 20V3q8 2 8 9" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round"/><ellipse cx="7.500" cy="21" rx="6" ry="4.500"/>', `style="color:${color}"`), x, y, [
      { transform: 'translate(-50%,-50%) scale(.3) rotate(-15deg)', opacity: 1 },
      { transform: `translate(calc(-50% + ${dx * 0.5}px),-34px) scale(1.15) rotate(10deg)`, opacity: 1, offset: 0.35 },
      { transform: `translate(calc(-50% + ${dx}px),-78px) scale(.9) rotate(-10deg)`, opacity: 0 },
    ], 1000)
  }
  // DE: Bewegt das Tier, das zu einem Ton gehört. | EN: Moves the animal that belongs to a sound.
  function perform(sound, note = 1) {
    for (const { player, parts } of cast[ownerOf(sound)] || []) {
      ACTS[sound](parts, note)
      player.classList.add('hit')
      clearTimeout(player.__hit)
      player.__hit = setTimeout(() => player.classList.remove('hit'), 160)
    }
    if (sound === 'boom' && !calm) for (const l of document.querySelectorAll('.light')) l.animate([{ filter: 'brightness(1.5)' }, { filter: 'brightness(1)' }], 260)
  }

  /* DE: ========== Takt ========== | EN: ========== Timing ========== */
  let clockIsAudio = false
  const now = () => (clockIsAudio ? sounds.clock() : performance.now() / 1000)
  const lag = () => (clockIsAudio ? sounds.delay() : 0)
  let playing = false, step = 0, bar = 0, nextTime = 0, timer
  let queue = []
  const beatListeners = []
  const muted = {}
  // DE: So viele Sekunden dauert ein Schritt. | EN: How many seconds one step lasts.
  const stepTime = () => 60 / info.speed / 4

  // DE: Merkt sich, was gleich passieren soll. frame() führt es im richtigen Moment aus. | EN: Remembers what should happen soon. frame() does it at the right moment.
  const soon = (t, fn) => queue.push({ t, fn })
  function frame() {
    const t = now() - lag()
    const due = queue.filter((q) => q.t <= t)
    if (due.length) {
      queue = queue.filter((q) => q.t > t)
      for (const q of due) q.fn()
    }
    if (playing) requestAnimationFrame(frame)
  }
  function gapAfter(sound, s) {
    for (let i = 1; i < STEPS; i++) if (info.beat[sound][(s + i) % STEPS]) return i
    return STEPS
  }
  // DE: Plant alle Töne und Bewegungen für einen Schritt. | EN: Plans all sounds and movements for one step.
  function schedule(s, t0) {
    const d = stepTime()
    const t = t0 + (s % 2 ? d * 0.14 : 0) // DE: Jeder zweite Schritt kommt etwas später, das macht den Rhythmus lockerer. | EN: Every second step comes a little late, which loosens the rhythm.
    const here = bar
    sounds.setChord(here)
    for (const sound of soundsOnStage) {
      const note = info.beat[sound][s]
      if (!note || muted[sound]) continue
      const accent = sound === 'tick' ? (s % 4 === 2 ? 1 : s % 2 ? 0.5 : 0.72) : s % 4 === 0 ? 1 : 0.86
      sounds.sing(sound, t, accent, note, gapAfter(sound, s) * d)
      soon(t, () => perform(sound, note))
    }
    soon(t0, () => {
      sounds.setChord(here)
      paintStep(s)
      if (s % 4 === 0) for (const fn of beatListeners) fn(s / 4 + 1)
    })
  }
  // DE: Läuft 40-mal pro Sekunde und plant die nächsten Schritte. | EN: Runs 40 times a second and plans the next steps.
  function tick() {
    const ahead = document.hidden ? 1.4 : 0.14
    while (nextTime < now() + ahead) {
      schedule(step, nextTime)
      nextTime += stepTime()
      step = (step + 1) % STEPS
      if (step === 0) bar++
    }
  }
  // DE: Markiert den Schritt, der gerade läuft. | EN: Highlights the step that is playing.
  function paintStep(s) {
    for (const el of document.querySelectorAll('.step.now, .bulb.now')) el.classList.remove('now')
    if (s < 0) return
    bulbs.querySelectorAll('.bulb')[s].classList.add('now')
    for (const { cells } of rows) cells[s].classList.add('now')
  }
  // DE: Startet die Band. | EN: Starts the band.
  function startBand() {
    if (playing) return
    sounds.wake()
    playing = true
    step = bar = 0
    queue = []
    const go = () => {
      if (!playing || timer) return
      clockIsAudio = sounds.live()
      if (clockIsAudio) sounds.fullVolume()
      nextTime = now() + 0.06
      soon(nextTime, () => stage.classList.add('playing'))
      timer = setInterval(tick, 25)
      tick()
      requestAnimationFrame(frame)
    }
    if (sounds.live()) go()
    else {
      sounds.resume().then(go, go)
      setTimeout(go, 400) // DE: Ist kein Ton erlaubt, spielt die Band stumm weiter. | EN: If sound is not allowed, the band plays on silently.
    }
  }
  // DE: Hält die Band an. | EN: Stops the band.
  function stopBand() {
    playing = false
    clearInterval(timer)
    timer = undefined
    queue = []
    stage.classList.remove('playing', 'party')
    paintStep(-1)
    if (sounds.live()) sounds.fadeOut()
  }

  /* DE: ========== Beat-Maschine ========== | EN: ========== Beat grid ========== */
  // DE: Name und Farbe jeder Zeile. | EN: The name and colour of each row.
  const ROWS = {
    boom: ['boom', '#dd4f36'], clap: ['clap', '#d9803f'], tick: ['tick', '#e0a020'], bass: ['bass', '#91563a'],
    tune: ['tune', '#2b9384'], frog: ['frog', '#7aa836'], goose: ['goose', '#5f8496'],
  }
  const rows = []
  const grid = document.querySelector('.grid')
  // DE: Zeigt, ob ein Feld an oder aus ist. | EN: Shows whether a cell is on or off.
  function paintCell(row, i) {
    const note = info.beat[row.sound][i]
    const cell = row.cells[i]
    cell.classList.toggle('on', !!note)
    cell.setAttribute('aria-pressed', String(!!note))
    if (row.tall) {
      cell.style.setProperty('--note', note || 0)
      cell.setAttribute('aria-label', `tune, ${say('Schritt', 'step')} ${i + 1}, ${note ? `${say('Ton', 'note')} ${note}` : say('still', 'silent')}`)
    }
  }
  const paintGrid = () => rows.forEach((row) => row.cells.forEach((_, i) => paintCell(row, i)))
  // DE: Schaltet ein Feld an oder aus. | EN: Turns a cell on or off.
  function setCell(row, i, note, hear) {
    if (info.beat[row.sound][i] === note) return
    info.beat[row.sound][i] = note
    paintCell(row, i)
    if (note && hear && !playing) sound1(row.sound, note)
  }
  // DE: Baut alle Zeilen und Felder und reagiert auf Maus, Finger und Tastatur. | EN: Builds all rows and cells and reacts to mouse, touch and keyboard.
  function buildGrid() {
    if (!grid) return
    grid.innerHTML = ''
    for (const sound of Object.keys(ROWS)) {
      if (!soundsOnStage.includes(sound)) continue
      const [name, color] = ROWS[sound]
      const el = document.createElement('div')
      el.className = `row${sound === 'tune' ? ' tall' : ''}`
      el.style.setProperty('--row', color)
      const label = document.createElement('button')
      label.type = 'button'
      label.className = 'label'
      label.textContent = name
      label.title = say(`${name} stumm schalten`, `Mute ${name}`)
      label.setAttribute('aria-pressed', 'false')
      label.setAttribute('aria-label', label.title)
      label.addEventListener('click', () => {
        muted[sound] = !muted[sound]
        el.classList.toggle('muted', muted[sound])
        label.setAttribute('aria-pressed', String(muted[sound]))
      })
      el.append(label)
      const row = { sound, tall: sound === 'tune', cells: [] }
      for (let i = 0; i < STEPS; i++) {
        const cell = document.createElement('button')
        cell.type = 'button'
        cell.className = `step${i % 8 < 4 ? '' : ' alt'}`
        cell.tabIndex = i ? -1 : 0
        cell.setAttribute('aria-label', `${name}, ${say('Schritt', 'step')} ${i + 1}`)
        cell.addEventListener('keydown', (e) => {
          const r = rows.indexOf(row)
          const go = { ArrowRight: [r, i + 1], ArrowLeft: [r, i - 1], ArrowDown: [r + 1, i], ArrowUp: [r - 1, i] }[e.key]
          const note = info.beat[sound][i]
          if (e.key === ' ' || e.key === 'Enter') {
            setCell(row, i, note ? 0 : fresh(row, i), true)
          } else if (row.tall && note && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
            setCell(row, i, Math.min(8, Math.max(1, note + (e.key === 'ArrowUp' ? 1 : -1))), true)
          } else if (go) {
            const target = rows[go[0]] && rows[go[0]].cells[(go[1] + STEPS) % STEPS]
            if (target) {
              for (const c of rows[go[0]].cells) c.tabIndex = c === target ? 0 : -1
              target.focus()
            }
          } else return
          e.preventDefault()
        })
        row.cells.push(cell)
        el.append(cell)
      }
      rows.push(row)
      grid.append(el)
    }
    let paint = null
    const cellAt = (e) => {
      const el = document.elementFromPoint(e.clientX, e.clientY)
      const row = rows.find((r) => r.cells.includes(el))
      return row && { row, i: row.cells.indexOf(el), el }
    }
    const pitch = (el, y) => {
      const box = el.getBoundingClientRect()
      return Math.min(8, Math.max(1, 8 - Math.floor(((y - box.top) / box.height) * 8)))
    }
    grid.addEventListener('pointerdown', (e) => {
      const hit = cellAt(e)
      if (!hit || e.button) return
      const { row, i, el } = hit
      const old = info.beat[row.sound][i]
      const note = row.tall ? pitch(el, e.clientY) : fresh(row, i)
      const erase = row.tall ? old && Math.abs(old - note) <= 1 : old
      paint = { row, erase }
      sounds.wake()
      setCell(row, i, erase ? 0 : note, true)
    })
    addEventListener('pointermove', (e) => {
      if (!paint) return
      const hit = cellAt(e)
      if (!hit || hit.row !== paint.row) return
      if (paint.i === undefined && !paint.moved) paint.moved = true
      setCell(hit.row, hit.i, paint.erase ? 0 : hit.row.tall ? pitch(hit.el, e.clientY) : info.beat[hit.row.sound][hit.i] || fresh(hit.row, hit.i), true)
    })
    addEventListener('pointerup', () => (paint = null))
    addEventListener('pointercancel', () => (paint = null))
  }
  // DE: Der Ton für ein neu eingeschaltetes Feld. | EN: The note for a cell that was just turned on.
  function fresh(row, i) {
    if (row.sound !== 'bass' && !row.tall) return 1
    const line = info.beat[row.sound]
    for (let k = 1; k < STEPS; k++) if (line[(i - k + STEPS) % STEPS]) return line[(i - k + STEPS) % STEPS]
    return row.tall ? 4 : 1
  }

  /* DE: ========== Befehle für deinen Code ========== | EN: ========== Commands for your code ========== */
  const SOUNDS = Object.keys(ROWS)
  const EXTRA = { frog: '..x..x....x..x..', goose: '......x.......xx' }
  const quote = (v) => (typeof v === 'string' ? `"${v}"` : String(v))
  // DE: Hält das Programm an und zeigt eine Fehlermeldung. | EN: Stops the program and shows an error message.
  const oops = (text) => { throw new Error(text) }

  function sound1(sound, note, v = 1) {
    sounds.wake()
    const fire = () => sounds.sing(sound, sounds.clock() + 0.005, v, note, 0.3)
    const asked = performance.now()
    if (sounds.live()) fire()
    else sounds.resume().then(() => { if (sounds.live() && performance.now() - asked < 250) fire() }, () => {})
    perform(sound, note)
  }

  let drumTurn = 0
  let tuneTurn = 0
  const RUN = [4, 5, 6, 8, 6, 5, 3, 4, 6, 7, 8, 5]
  // DE: play('boom') spielt einen Ton. | EN: play('boom') plays a sound.
  function play(name, note) {
    const key = String(name).toLowerCase()
    let sound = SOUNDS.includes(key) ? key : null
    if (key === 'raccoon') sound = ['boom', 'tick', 'clap', 'tick'][drumTurn++ % 4]
    else if (ANIMALS[key]) sound = ANIMALS[key].sounds[0]
    if (!sound) oops(say(`Den Sound ${quote(name)} kenne ich nicht. Probier "boom", "clap", "tick", "bass" oder "tune".`, `I don't know a sound called ${quote(name)}. Try "boom", "clap", "tick", "bass" or "tune".`))
    let n = Math.round(Number(note))
    if (!n) n = sound === 'tune' ? RUN[tuneTurn++ % RUN.length] : 1
    n = Math.min(8, Math.max(1, n))
    info.played.push(sound)
    sound1(sound, n)
  }

  // DE: Macht aus 'x...x...' eine Liste mit 16 Zahlen. | EN: Turns 'x...x...' into a list of 16 numbers.
  function readLine(name, text) {
    if (typeof text !== 'string') oops(say(`Die Zeile ${name} braucht Anführungszeichen, so: ${name}: 'x...x...'`, `The ${name} line needs quote marks, like ${name}: 'x...x...'`))
    const chars = [...text.replace(/[\s|]/g, '')]
    if (!chars.length) return Array(STEPS).fill(0)
    return Array.from({ length: STEPS }, (_, i) => {
      const c = chars[i % chars.length]
      if ('.-_0'.includes(c)) return 0
      return Number(c) ? Math.min(8, Number(c)) : name === 'tune' ? 4 : 1
    })
  }
  // DE: setBeat(beat) übergibt der Band deinen Beat. | EN: setBeat(beat) gives your beat to the band.
  function setBeat(lines) {
    if (!lines || typeof lines !== 'object') oops(say('setBeat braucht deinen Beat, so: setBeat(beat).', 'setBeat needs your beat, like setBeat(beat).'))
    for (const name in lines) if (!SOUNDS.includes(name)) oops(say(`Den Sound "${name}" kenne ich nicht. Es gibt boom, clap, tick, bass, tune, frog und goose.`, `I don't know a sound called "${name}". Try boom, clap, tick, bass, tune, frog or goose.`))
    for (const s of SOUNDS) info.beat[s] = readLine(s, lines[s] ?? EXTRA[s] ?? '')
    paintGrid()
  }
  // DE: clearBeat() leert den ganzen Beat. | EN: clearBeat() empties the whole beat.
  function clearBeat() {
    for (const s of SOUNDS) info.beat[s] = Array(STEPS).fill(0)
    paintGrid()
  }
  // DE: setSpeed(150) ändert das Tempo. | EN: setSpeed(150) changes the speed.
  function setSpeed(bpm) {
    const n = Number(bpm)
    if (!n || n < 0) oops(say(`Das Tempo muss eine Zahl sein, zum Beispiel 104. Bekommen habe ich ${quote(bpm)}.`, `The speed must be a number, like 104. I got ${quote(bpm)}.`))
    info.speed = Math.min(240, Math.max(40, n))
    stage.style.setProperty('--beat', `${60 / info.speed}s`)
    sounds.setEcho((60 / info.speed) * 0.75)
  }
  // DE: onBeat(...) führt eine Funktion bei jedem Schlag aus. | EN: onBeat(...) runs a function on every beat.
  function onBeat(fn) {
    if (typeof fn !== 'function') oops(say('onBeat braucht eine Funktion, so: onBeat(function () { ... }).', 'onBeat needs a function, like onBeat(function () { ... }).'))
    beatListeners.push(fn)
  }
  // DE: randomBeat() erfindet einen zufälligen Beat. | EN: randomBeat() makes up a random beat.
  function randomBeat() {
    const line = (chance) => Array.from({ length: STEPS }, (_, i) => Math.random() < chance[i % 4])
    const x = (c) => line(c).map((h) => (h ? 'x' : '.')).join('')
    const notes = (c, list) => line(c).map((h) => (h ? list[Math.floor(Math.random() * list.length)] : '.')).join('')
    return {
      boom: 'x' + x([0.75, 0.08, 0.3, 0.18]).slice(1), clap: `....x..${Math.random() < 0.3 ? 'x' : '.'}....x...`, tick: x([0.9, 0.2, 0.95, 0.3]),
      bass: '1' + notes([0.6, 0.1, 0.45, 0.35], '1114566').slice(1), tune: notes([0.6, 0.12, 0.45, 0.35], '3445566778'),
      frog: x([0.05, 0.1, 0.35, 0.15]), goose: x([0, 0.02, 0.1, 0.12]),
    }
  }

  buildGrid()
  clearBeat()
  setSpeed(104)
  for (const type of ['pointerdown', 'pointerup', 'keydown']) addEventListener(type, sounds.wake, true)
  // DE: Macht die Befehle überall im Code verfügbar, auch in script.js. | EN: Makes the commands available everywhere, including script.js.
  Object.assign(window, { play, setBeat, clearBeat, randomBeat, setSpeed, startBand, stopBand, isPlaying: () => playing, onBeat })
})()
