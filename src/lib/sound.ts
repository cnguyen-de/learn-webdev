import { progress } from './progress'

let ctx: AudioContext | undefined

/** Tiny synthesised blips: no audio files to download. */
function blip(notes: number[], type: OscillatorType = 'sine', step = 0.07) {
  if (!progress.value.sound) return
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  notes.forEach((hz, i) => {
    const at = ctx!.currentTime + i * step
    const osc = ctx!.createOscillator()
    const gain = ctx!.createGain()
    osc.type = type
    osc.frequency.value = hz
    gain.gain.setValueAtTime(0.0001, at)
    gain.gain.exponentialRampToValueAtTime(0.12, at + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.16)
    osc.connect(gain).connect(ctx!.destination)
    osc.start(at)
    osc.stop(at + 0.18)
  })
}

/** A short drum: a falling tone (kick) or filtered noise (clap). */
function drum(kind: 'kick' | 'clap') {
  if (!progress.value.sound) return
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  const at = ctx.currentTime
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(kind === 'kick' ? 0.5 : 0.25, at)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + (kind === 'kick' ? 0.35 : 0.16))
  gain.connect(ctx.destination)
  if (kind === 'kick') {
    const osc = ctx.createOscillator()
    osc.frequency.setValueAtTime(150, at)
    osc.frequency.exponentialRampToValueAtTime(45, at + 0.12)
    osc.connect(gain)
    osc.start(at)
    osc.stop(at + 0.36)
    return
  }
  const noise = ctx.createBuffer(1, ctx.sampleRate * 0.16, ctx.sampleRate)
  noise.getChannelData(0).forEach((_, i, data) => (data[i] = Math.random() * 2 - 1))
  const source = ctx.createBufferSource()
  source.buffer = noise
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = 1500
  source.connect(filter).connect(gain)
  source.start(at)
}

export const sound = {
  kick: () => drum('kick'),
  clap: () => drum('clap'),
  tap: () => blip([520], 'triangle'),
  good: () => blip([523, 659, 784], 'triangle'),
  bad: () => blip([220, 180], 'triangle', 0.1),
  win: () => blip([523, 659, 784, 1047, 1319], 'triangle', 0.09),
}
