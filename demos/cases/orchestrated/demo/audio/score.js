import { coarse } from '../shared.js'
import { delaySend, filter, gain, hz, noise, note, param, random, source, take } from './synth.js'

export const stems = ['ground', 'pad', 'bells', 'pulse']
export const minor = [0, 2, 3, 5, 7, 8, 10]
export const renderRate = coarse ? 16000 : 32000
export const pitchClass = (m) => ((Math.round(m) % 12) + 12) % 12
export const names = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']
export const idle = () =>
  new Promise((resolve) => {
    if (window.requestIdleCallback) requestIdleCallback(resolve, { timeout: 100 })
    else setTimeout(resolve, 0)
  })

function bass(out, p, root, beat, length) {
  const ctx = out.context
  const amp = gain(ctx, 1 - p.breathe)
  const breath = new OscillatorNode(ctx, { frequency: p.cycles / length })
  breath.connect(gain(ctx, p.breathe)).connect(amp.gain)
  breath.start()
  breath.stop(length)
  amp.connect(out)
  const base = 12 * (p.oct + 1) + root + p.offset
  note(amp, p, base, 0, length, 1, { beat, drone: true, trim: 0.25 })
  for (const [n, level] of [
    [7, p.fifth],
    [12, p.octave],
  ]) {
    if (!level) continue
    const f = Math.round(hz(base + n) * length) / length
    const osc = new OscillatorNode(ctx, { frequency: f })
    osc
      .connect(gain(ctx, 0.075 * level * p['out.level']))
      .connect(filter(ctx, 'lowpass', p['flt.cut'], 1))
      .connect(amp)
    osc.start()
    osc.stop(length)
  }
}

function chords(out, p, song, beat) {
  const rng = random(11)
  let start = 0
  for (const chord of song.chords) {
    const notes = chord.custom
    const duration = 4 * chord.bars * beat
    const trim = 0.045 * Math.sqrt(4 / notes.length)
    notes.forEach((m, i) => {
      const position = ((2 * i) / (notes.length - 1) - 1) * p.spread
      note(out, p, m, start + (i * p.strum) / 1000, duration * p.gate, 1 - rng() * p.vel, {
        beat,
        trim,
        position,
      })
    })
    start += duration
  }
}

function melody(out, p, root, list, beat, low) {
  const options = low
    ? { octave: p.moct, res: p.mres, gate: p.mgate, swing: p.mswing, vel: p.mvel, human: 0, width: 0 }
    : p
  const rng = random(19)
  const step = beat / [2, 4, 3, 1][options.res]
  for (const { s, r, v, l } of list) {
    const midi = 12 * (3 + options.octave + Math.floor(r / 7)) + root + minor[r % 7]
    const at = step * (s + (s % 2) * options.swing) + ((2 * rng() - 1) * options.human) / 1000
    const power = v * (1 - rng() * options.vel)
    note(out, p, midi, Math.max(0, at), step * ((l || 1) - 1 + options.gate), power, {
      beat,
      trim: low ? 0.22 : 0.05,
      position: options.width * (2 * rng() - 1),
    })
  }
}

function breaths(out, p, seq, beat, length) {
  const ctx = out.context
  const air = noise(ctx, 1, 5, false)
  const period = 16 * [1, 2, 4][p['pulse.bars']]
  for (let i = 0; i < Math.round((4 * length) / beat); i++) {
    const velocity = seq.breath[i % period]
    if (!velocity) continue
    const src = source(ctx, air)
    const tone = filter(ctx, 'bandpass', p['breath.color'], p['breath.q'])
    const at = ((i + (i % 2) * p['pulse.swing']) * beat) / 4
    const attack = p['breath.attack'],
      decay = p['breath.decay']
    const amp = gain(ctx, 0)
    amp.gain.setValueAtTime(0, at)
    amp.gain.linearRampToValueAtTime(0.1 * velocity * p['breath.level'], at + attack)
    param(amp.gain, 0, at + attack, decay / 4)
    src.connect(tone).connect(amp).connect(out)
    src.start(at, ((i % 16) * 0.13) % 0.4)
    src.stop(at + attack + 2 * decay + 0.1)
  }
}

export class Score {
  constructor(project, ctx, mixer, event) {
    this.project = project
    this.ctx = ctx
    this.mixer = mixer
    this.event = event
    this.beat = 60 / project.harmony.tempo
    this.length = this.beat * project.harmony.chords.reduce((sum, chord) => sum + chord.bars * 4, 0)
    this.voices = new Map()
    this.cache = new Map()
    this.part = 1
    this.requested = 1
  }

  song(part = this.part) {
    return this.project.harmony.parts[part - 1] || this.project.harmony
  }

  location(now = this.ctx.currentTime) {
    const pos = ((((now - (this.origin ?? now)) % this.length) + this.length) % this.length) / this.beat
    const song = this.song()
    let end = 0
    const chord = song.chords.find((c) => pos < (end += c.bars * 4)) || song.chords[0]
    return { chord, beat: pos, key: song.key, notes: chord.custom }
  }

  async render(part, stem, onProgress) {
    const { project, length, beat } = this
    const which = project.arrange.parts[part - 1][stem]
    if (!which && !onProgress) return null
    const letter = 'ABCD'[(which || 1) - 1]
    const section = project.sections[stem][letter]
    const song = this.song(part)
    const values = { ...project.values, ...section.values }
    const p = take(values, stem)
    const seconds =
      stem === 'pulse'
        ? 2
        : Math.max(stem === 'ground' ? 1.5 : 2, p['env1.r'] * 1.8, stem === 'bells' ? p['env1.d'] * 2.5 : 0)
    const frames = Math.round(length * renderRate)
    const ctx = new OfflineAudioContext(2, frames + Math.round(seconds * renderRate), renderRate)
    const output = gain(ctx)
    const bus = gain(ctx, p.secLevel)
    bus.connect(output)
    delaySend(output, ctx.destination, p, beat)
    if (stem === 'ground') {
      if (p.mode === 3) melody(bus, p, song.key, section.notes, beat, true)
      else bass(bus, p, song.key, beat, length)
    }
    if (stem === 'pad') chords(bus, p, song, beat)
    if (stem === 'bells') melody(bus, p, song.key, project.melody.slots[letter], beat, false)
    if (stem === 'pulse' && which) breaths(bus, values, section.seq, beat, length)
    if (onProgress && ctx.suspend) {
      for (let i = 1; i < 10; i++) {
        ctx.suspend(((ctx.length / renderRate) * i) / 10).then(() => {
          onProgress(i / 10)
          ctx.resume()
        })
      }
    }
    const buffer = await ctx.startRendering()
    onProgress?.(1)
    // 将越过循环边界的释放段折回开头，每条声部都保留相同的拍点。
    const loop = this.ctx.createBuffer(2, frames, renderRate)
    for (let channel = 0; channel < 2; channel++) {
      const all = buffer.getChannelData(channel)
      const samples = loop.getChannelData(channel)
      samples.set(all.subarray(0, frames))
      for (let i = frames; i < all.length; i++) samples[i - frames] += all[i]
    }
    return loop
  }

  track(part, stem, progress) {
    const id = part + '.' + stem
    if (!this.cache.has(id)) this.cache.set(id, this.render(part, stem, progress))
    return this.cache.get(id)
  }

  async prepare(part, progress) {
    const levels = [0, 0, 0, 0]
    await Promise.all(
      stems.map((name, i) =>
        this.track(
          part,
          name,
          progress &&
            ((ratio) => {
              levels[i] = ratio
              progress(levels.reduce((sum, v) => sum + v, 0) / stems.length)
            }),
        ),
      ),
    )
  }

  async switchTo(part) {
    this.requested = part
    const tracks = await Promise.all(stems.map((name) => this.track(part, name)))
    if (this.requested !== part) return
    const { ctx, beat } = this,
      now = ctx.currentTime
    const fade = this.origin === undefined ? 0 : this.project.values['arr.partFade']
    this.origin ??= now + 0.025
    const next = this.origin + Math.ceil((now + 0.025 + fade - this.origin) / (beat * 4)) * beat * 4
    const start = next - fade
    this.part = part
    stems.forEach((key, i) => {
      const previous = this.voices.get(key)
      if (previous?.part === part) return
      if (previous) {
        const { amp, src } = previous
        amp.gain.cancelScheduledValues(now)
        amp.gain.setValueAtTime(amp.gain.value, now)
        amp.gain.setValueAtTime(amp.gain.value, start)
        amp.gain.linearRampToValueAtTime(0, next)
        src.stop(next + 0.05)
        this.voices.delete(key)
      }
      if (!tracks[i]) return
      const src = source(ctx, tracks[i], true)
      const amp = gain(ctx, 0)
      src.connect(amp).connect(this.mixer.tracks[key].input)
      const offset = (((start - this.origin) % src.buffer.duration) + src.buffer.duration) % src.buffer.duration
      src.start(start, offset)
      if (fade) {
        amp.gain.setValueAtTime(0, start)
        amp.gain.linearRampToValueAtTime(1, next)
      } else param(amp.gain, 1, start)
      this.voices.set(key, { part, src, amp })
      this.event({ kind: 'swap', stem: i, at: next, xf: fade })
    })
  }

  follow(zone) {
    const part = this.project.arrange.zoneParts[zone]
    if (this.target === part) return
    this.target = part
    clearTimeout(this.timer)
    this.timer = setTimeout(() => {
      if (part && this.part !== part) this.switchTo(part)
    }, 90)
  }
}
