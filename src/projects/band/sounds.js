// DE: Diese Datei macht alle Töne. Dafür gibt es im Browser die Web Audio API. | EN: This file makes all the sounds. Browsers offer the Web Audio API for that.

// DE: Alles zwischen (() => { und })() läuft einmal beim Start. Die Namen darin gelten nur in dieser Datei. | EN: Everything between (() => { and })() runs once at the start. The names inside only exist in this file.
;(() => {
  let ctx, bus, music, wet, echo, noiseBuf
  let echoTime = 0.4
  const live = () => !!ctx && ctx.state === 'running'
  // DE: Browser erlauben Töne erst nach einem Klick. wake() schaltet den Ton dann ein. | EN: Browsers only allow sound after a click. wake() then turns it on.
  function wake() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {})
      return
    }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)()
      buildDesk(ctx)
      if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    } catch { ctx = undefined }
  }
  // DE: Verbindet Lautstärke, Hall und Echo. | EN: Connects volume, reverb and echo.
  function buildDesk(c) {
    const squeeze = c.createDynamicsCompressor()
    squeeze.threshold.value = -16
    squeeze.ratio.value = 4
    squeeze.attack.value = 0.004
    squeeze.release.value = 0.15
    const master = c.createGain()
    master.gain.value = 0.58
    squeeze.connect(master).connect(c.destination)
    bus = c.createGain()
    bus.connect(squeeze)
    music = c.createGain() // DE: wird bei jedem boom kurz leiser | EN: gets quieter for a moment on every boom
    music.connect(bus)

    noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
    const n = noiseBuf.getChannelData(0)
    for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1

    const len = c.sampleRate * 1.1
    const room = c.createBuffer(2, len, c.sampleRate)
    for (let ch = 0; ch < 2; ch++) {
      const d = room.getChannelData(ch)
      let low = 0
      for (let i = 0; i < len; i++) {
        low += (Math.random() * 2 - 1 - low) * 0.45
        d[i] = low * Math.pow(1 - i / len, 3.2)
      }
    }
    const alley = c.createConvolver()
    alley.buffer = room
    wet = c.createGain()
    wet.gain.value = 0.55
    wet.connect(alley).connect(bus)

    echo = c.createDelay(1)
    const back = c.createGain()
    back.gain.value = 0.32
    const soft = c.createBiquadFilter()
    soft.type = 'lowpass'
    soft.frequency.value = 2400
    echo.connect(soft).connect(back).connect(echo)
    const echoOut = c.createGain()
    echoOut.gain.value = 0.3
    soft.connect(echoOut).connect(bus)
    echo.delayTime.value = echoTime
  }
  // DE: Lautstärke: Der Ton startet schnell und wird dann leiser. | EN: Volume: the sound starts quickly and then fades.
  const env = (t, peak, decay, attack = 0.002) => {
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + attack)
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay)
    return g
  }
  // DE: Erzeugt einen Ton. f ist die Tonhöhe. | EN: Creates a tone. f is the pitch.
  const osc = (t, type, f, dur, f2, glide = dur) => {
    const o = ctx.createOscillator()
    o.type = type
    o.frequency.setValueAtTime(f, t)
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + glide)
    o.start(t)
    o.stop(t + dur)
    return o
  }
  // DE: Erzeugt Rauschen, zum Beispiel für die Becken. | EN: Creates noise, for example for the cymbals.
  const noise = (t, dur) => {
    const s = ctx.createBufferSource()
    s.buffer = noiseBuf
    s.start(t, Math.random(), dur)
    return s
  }
  // DE: Lässt nur hohe, mittlere oder tiefe Töne durch. | EN: Only lets high, middle or low tones through.
  const filter = (type, f, q = 0.7) => {
    const b = ctx.createBiquadFilter()
    b.type = type
    b.frequency.value = f
    b.Q.value = q
    return b
  }
  const pan = (x, to) => {
    if (!ctx.createStereoPanner) return to
    const p = ctx.createStereoPanner()
    p.pan.value = x
    p.connect(to)
    return p
  }
  const send = (node, amount, to = wet) => {
    const g = ctx.createGain()
    g.gain.value = amount
    node.connect(g).connect(to)
  }

  // DE: Rechnet die Nummer einer Note in ihre Tonhöhe um. | EN: Turns the number of a note into its pitch.
  const hz = (midi) => 440 * 2 ** ((midi - 69) / 12)
  // DE: Diese Töne passen alle zusammen, deshalb klingt keine Melodie schief. | EN: These notes all fit together, so no melody sounds wrong.
  const TUNE = [69, 72, 74, 76, 79, 81, 84, 86]
  const CHORDS = [
    { bass: [33, 36, 38, 40, 43, 45, 48, 50], sing: [57, 60, 64], honk: 64 },
    { bass: [29, 31, 33, 36, 38, 41, 43, 45], sing: [57, 60, 65], honk: 65 },
    { bass: [36, 38, 40, 43, 45, 48, 50, 52], sing: [55, 60, 64], honk: 67 },
    { bass: [31, 33, 36, 38, 40, 43, 45, 48], sing: [55, 59, 62], honk: 62 },
  ]
  let chord = CHORDS[0]

  // DE: So klingt jeder Sound. Es gibt keine Audiodateien, alle Töne werden berechnet. | EN: How each sound is made. There are no audio files, every sound is calculated.
  const VOICES = {
    boom(t, v) {
      const g = env(t, 1.05 * v, 0.34)
      osc(t, 'sine', 172, 0.4, 47, 0.1).connect(g).connect(bus)
      const can = env(t, 0.55 * v, 0.1)
      noise(t, 0.14).connect(filter('bandpass', 240, 5)).connect(can).connect(bus)
      send(can, 0.35)
      const click = env(t, 0.22 * v, 0.012, 0.001)
      noise(t, 0.03).connect(filter('highpass', 2200)).connect(click).connect(bus)
      music.gain.cancelScheduledValues(t)
      music.gain.setValueAtTime(0.62, t)
      music.gain.linearRampToValueAtTime(1, t + 0.17)
    },
    clap(t, v) {
      const g = ctx.createGain()
      g.gain.setValueAtTime(0, t)
      for (const d of [0, 0.011, 0.021]) {
        g.gain.setValueAtTime(1.05 * v, t + d)
        g.gain.exponentialRampToValueAtTime(0.12 * v, t + d + 0.009)
      }
      g.gain.setValueAtTime(0.88 * v, t + 0.031)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.21)
      const f = filter('bandpass', 1750, 0.8)
      noise(t, 0.25).connect(f).connect(g)
      g.connect(pan(-0.15, bus))
      send(g, 0.5)
      osc(t, 'triangle', 330, 0.12, 185, 0.05).connect(env(t, 0.42 * v, 0.1)).connect(bus)
      osc(t, 'sine', 912, 0.12).connect(env(t, 0.07 * v, 0.09)).connect(bus) // DE: der Topf klingt nach | EN: the pot keeps ringing
    },
    tick(t, v) {
      const g = env(t, 0.5 * v, v > 0.9 ? 0.09 : 0.04, 0.001)
      noise(t, 0.14).connect(filter('highpass', 7200)).connect(g)
      const ring = env(t, 0.035 * v, 0.06, 0.001)
      osc(t, 'square', 5340, 0.09).connect(ring)
      osc(t, 'square', 7910, 0.09).connect(ring)
      const to = pan(0.3, bus)
      g.connect(to)
      ring.connect(to)
    },
    bass(t, v, note, dur) {
      const f = hz(chord.bass[note - 1])
      const len = Math.min(Math.max(dur * 0.95, 0.18), 0.5)
      const lp = filter('lowpass', 900, 3)
      lp.frequency.setValueAtTime(1500, t)
      lp.frequency.exponentialRampToValueAtTime(420, t + 0.18)
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(0.4 * v, t + 0.006)
      g.gain.exponentialRampToValueAtTime(0.23 * v, t + 0.12)
      g.gain.setValueAtTime(0.23 * v, t + Math.max(len - 0.05, 0.121))
      g.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.03)
      const saw = ctx.createGain()
      saw.gain.value = 0.5
      osc(t, 'sawtooth', f * 1.05, len + 0.05, f, 0.03).connect(saw).connect(lp)
      osc(t, 'triangle', f * 2, len + 0.05).connect(saw)
      osc(t, 'sine', f, len + 0.05).connect(lp)
      lp.connect(g).connect(pan(-0.12, music))
    },
    tune(t, v, note) {
      const f = hz(TUNE[note - 1])
      const g = env(t, 0.56 * v, 0.6, 0.003)
      osc(t, 'sine', f, 0.6).connect(g)
      const g2 = env(t, 0.1 * v, 0.22)
      osc(t, 'triangle', f * 2, 0.26).connect(g2).connect(g)
      const bar = env(t, 0.17 * v, 0.07, 0.001)
      osc(t, 'sine', f * 3.93, 0.1).connect(bar)
      const glass = env(t, 0.4 * v, 0.03, 0.001)
      noise(t, 0.05).connect(filter('bandpass', f * 2.2, 5)).connect(glass)
      const to = pan((note - 4.5) * 0.09, music)
      for (const node of [g, bar, glass]) node.connect(to)
      send(g, 0.3)
      send(g, 0.55, echo)
    },
    frog(t, v, note, dur) {
      const len = Math.min(Math.max(dur * 0.92, 0.2), 0.5)
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(1.5 * v, t + 0.035)
      g.gain.setValueAtTime(1.5 * v, t + len - 0.08)
      g.gain.exponentialRampToValueAtTime(0.0001, t + len)
      const mouth = ctx.createGain() // DE: Der Klang geht von „u“ zu „a“ über, wie bei einer Stimme. | EN: The sound moves from "oo" to "ah", like a voice.
      ;[[330, 760, 1], [820, 1180, 0.7], [2300, 2600, 0.16]].forEach(([a, b, level]) => {
        const bp = filter('bandpass', a, 6)
        bp.frequency.setValueAtTime(a, t)
        bp.frequency.exponentialRampToValueAtTime(b, t + 0.12)
        const l = ctx.createGain()
        l.gain.value = level
        mouth.connect(bp).connect(l).connect(g)
      })
      chord.sing.forEach((m, i) => {
        const o = osc(t, 'sawtooth', hz(m) * 0.97, len + 0.02, hz(m), 0.05)
        o.detune.value = (i - 1) * 7
        const l = ctx.createGain()
        l.gain.value = 0.42
        o.connect(l).connect(mouth)
      })
      g.connect(pan(0.22, music))
      send(g, 0.4)
    },
    goose(t, v) {
      const f = hz(chord.honk)
      const g = env(t, 0.95 * v, 0.2, 0.012)
      const o = osc(t, 'sawtooth', f * 0.86, 0.26, f, 0.045)
      o.frequency.exponentialRampToValueAtTime(f * 0.82, t + 0.24)
      const mix = ctx.createGain()
      for (const [freq, q] of [[720, 4], [1650, 5]]) o.connect(filter('bandpass', freq, q)).connect(mix)
      mix.connect(g).connect(pan(-0.3, music))
      send(g, 0.45)
    },
  }
  // DE: Spielt einen Ton zu einer bestimmten Zeit. | EN: Plays a sound at a certain time.
  function sing(sound, t, v, note, dur) {
    if (!live()) return
    try { VOICES[sound](t, v, note, dur) } catch (e) { console.warn(e) }
  }

  // DE: Diese Funktionen kann band.js benutzen. | EN: band.js can use these functions.
  window.bandSounds = {
    wake,
    live,
    sing,
    // DE: Wartet, bis der Browser Töne erlaubt. | EN: Waits until the browser allows sound.
    resume: () => (ctx ? ctx.resume() : Promise.resolve()),
    clock: () => ctx.currentTime,
    // DE: So viel später kommt der Ton aus dem Lautsprecher. | EN: How much later the sound leaves the speaker.
    delay: () => Math.min(ctx.outputLatency || ctx.baseLatency || 0, 0.25),
    // DE: Jeder Takt hat andere Töne, die zusammenpassen. | EN: Every bar has other notes that fit together.
    setChord: (bar) => (chord = CHORDS[bar % CHORDS.length]),
    setEcho(seconds) {
      echoTime = Math.min(1, seconds)
      if (echo) echo.delayTime.value = echoTime
    },
    fullVolume() {
      bus.gain.cancelScheduledValues(0)
      bus.gain.value = 1
    },
    fadeOut() {
      bus.gain.setTargetAtTime(0, ctx.currentTime, 0.02)
      setTimeout(this.fullVolume, 300)
    },
  }
})()
