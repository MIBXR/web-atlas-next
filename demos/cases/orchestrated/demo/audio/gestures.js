import { clamp, coarse, damp, mix } from '../shared.js'
import { filter, gain, hz, note, pan, param, source, take } from './synth.js'
import { pitchClass } from './score.js'
import { pitches } from './banks.js'

function choose(items) {
  return items[Math.floor(Math.random() * items.length)]
}
function arrivals(rate) {
  let product = 1,
    n = 0
  const stop = Math.exp(-rate)
  while (n < 10 && (product *= Math.random()) > stop) n++
  return n
}

export function whoosh(mixer, direction, emit) {
  const { ctx, values } = mixer,
    v = take(values, 'whoosh')
  const start = ctx.currentTime + 0.02
  const out = direction > 0,
    duration = v.dur * (out ? 1 : 0.8)
  const level = v.peak * (out ? 1 : v.ret)
  const sweep = source(ctx, mixer.noise)
  const air = filter(ctx, 'bandpass', v.f0, v.q)
  const amp = gain(ctx, 0)
  const field = new PannerNode(ctx, {
    panningModel: 'HRTF',
    distanceModel: 'inverse',
    maxDistance: 50,
    rolloffFactor: 0.6,
  })
  field.positionX.setValueAtTime(0.4 * direction, start)
  field.positionX.linearRampToValueAtTime(-0.4 * direction, start + duration)
  field.positionY.setValueAtTime(0.2, start)
  field.positionZ.setValueAtTime(-v.dist * direction, start)
  field.positionZ.linearRampToValueAtTime(out ? v.dist : -1.5, start + duration)
  air.frequency.setValueAtTime(out ? v.f0 : v.f1, start)
  air.frequency.exponentialRampToValueAtTime(out ? v.f1 : v.f0, start + duration * 0.85)
  const curve = Float32Array.from({ length: 32 }, (_, i) => level * (i / 31) ** v.curve)
  amp.gain.setValueCurveAtTime(curve, start, duration * 0.5)
  param(amp.gain, 0, start + 0.5 * duration + 0.01, 0.22 * duration)
  sweep.connect(air).connect(amp).connect(field).connect(mixer.strips.whoosh.input)
  sweep.start(start, 2 * Math.random())
  sweep.stop(start + duration + 1.5)
  sweep.onended = () => field.disconnect()
  emit({ kind: 'whoosh', direction, level, dur: duration })
}

export class Sparks {
  constructor(mixer, score, emit) {
    this.mixer = mixer
    this.emit = emit
    this.voices = []
    this.count = 0
    this.burst = 0
    this.p = take(mixer.values, 'part')
    const p = this.p
    this.notes = pitches(score.song().key, p.sparkLo, p.sparkHi)
    this.shimmer = pitches(score.song().key, 12 * (p.shimOct + 1), 12 * (p.shimOct + 2))
  }

  update(dt, signals) {
    if (coarse) return
    const { p, mixer, voices } = this
    const { ctx, part, values } = mixer
    const t = ctx.currentTime,
      audible = values['part.level'] > 0.0005
    const count = audible ? p.shimVoices : 0
    while (voices.length > count) {
      const { osc, amp } = voices.pop()
      param(amp.gain, 0, t, 0.25)
      osc.stop(t + 1.5)
    }
    while (voices.length < count) {
      const osc = new OscillatorNode(ctx, {
        frequency: hz(choose(this.shimmer)),
        detune: (2 * Math.random() - 1) * p.shimDetune,
      })
      const amp = gain(ctx, 0),
        place = pan(ctx, (2 * Math.random() - 1) * p.shimWidth)
      osc.connect(amp).connect(place).connect(part)
      osc.onended = () => place.disconnect()
      osc.start()
      voices.push({ osc, amp, level: 0 })
    }
    for (const voice of voices) {
      if (Math.random() >= dt * p.shimRate) continue
      const volume = p.shim * 0.13 * Math.random() ** 2.2
      if (volume < 0.02 * p.shim) {
        param(voice.osc.frequency, hz(choose(this.shimmer)), t + 0.35, 0.04)
        param(voice.osc.detune, (Math.random() * 2 - 1) * p.shimDetune, t + 0.35, 0.04)
      }
      param(voice.amp.gain, volume, t, (volume > voice.level ? p.shimRise : p.shimFall) / 3)
      voice.level = volume
    }
    this.burst = Math.max(0, this.burst - 0.9 * dt)
    if (!audible) return
    const intensity = 1 + 2 * p.react * signals.cursorSpeed * signals.cursorIn
    const spark = arrivals(dt * p.sparkRate * (intensity + 10 * this.burst))
    const crackle = arrivals(dt * p.elecRate * (intensity + 8 * this.burst))
    for (let i = 0; i < spark && this.count < 48; i++) this.spark(t + 0.03 + Math.random() * dt)
    for (let i = 0; i < crackle && this.count < 48; i++) this.crackle(t + 0.03 + Math.random() * dt)
  }

  play(osc, filter, at, level, attack, decay, stop, position) {
    const { ctx, part } = this.mixer
    const amp = gain(ctx, 0),
      place = pan(ctx, position)
    amp.gain.setValueAtTime(0, at)
    amp.gain.linearRampToValueAtTime(level, at + attack)
    param(amp.gain, 0, at + attack, decay)
    ;(filter ? osc.connect(filter) : osc).connect(amp).connect(place).connect(part)
    if (osc.buffer) osc.start(at, Math.random() * 1.5)
    else osc.start(at)
    osc.stop(at + stop)
    this.count++
    osc.onended = () => {
      place.disconnect()
      this.count--
    }
  }

  spark(at) {
    const { mixer, p } = this
    const midi = choose(this.notes)
    const decay = p.sparkDecay * (0.6 + 0.8 * Math.random())
    const from = new OscillatorNode(mixer.ctx, { frequency: hz(midi) })
    const level = p.spark * 0.26 * (0.35 + 0.65 * Math.random())
    const x = (2 * Math.random() - 1) * p.sparkWidth
    this.play(from, null, at, level, p.sparkAttack, decay / 4, p.sparkAttack + 1.3 * decay + 0.05, x)
    this.emit({ kind: 'spark', midi, level: level * mixer.particleGain.gain.value, pan: x, at })
  }

  crackle(at) {
    const { mixer, p } = this,
      { ctx } = mixer
    const clicks = 1 + Math.floor(Math.random() * p.elecClicks)
    for (let k = 0; k < clicks; k++) {
      const f = filter(
        ctx,
        'bandpass',
        p.elecColor * (0.6 + Math.random()),
        (3 + 6 * Math.random()) * p.elecRes,
      )
      const level = 0.45 * p.elec * (0.3 + 0.7 * Math.random())
      this.play(
        source(ctx, mixer.white),
        f,
        at + k * (0.004 + 0.02 * Math.random()),
        level,
        p.elecAttack,
        p.elecSnap / 3,
        p.elecAttack + 2 * p.elecSnap + 0.02,
        1.6 * Math.random() - 0.8,
      )
    }
    if (Math.random() < p.elecZap) {
      const saw = new OscillatorNode(ctx, { type: 'sawtooth' })
      const len = p.zapLen * (0.5 + Math.random())
      saw.frequency.setValueAtTime(5000 + 4000 * Math.random(), at)
      saw.frequency.exponentialRampToValueAtTime(300 + 500 * Math.random(), at + len)
      this.play(
        saw,
        filter(ctx, 'highpass', 600, 1),
        at,
        0.14 * p.elec,
        0.001,
        len / 3,
        2 * len + 0.05,
        1.4 * Math.random() - 0.7,
      )
    }
    this.emit({ kind: 'crackle', clicks, level: 0.45 * p.elec * mixer.particleGain.gain.value, at })
  }
}

export class Strings {
  constructor(mixer, score, emit) {
    const { ctx } = mixer
    this.mixer = mixer
    this.score = score
    this.emit = emit
    this.settings = take(mixer.values, 'string')
    const v = this.settings
    this.output = gain(ctx, 0)
    this.cut = [filter(ctx, 'lowpass', v.cutRest, 0.6), filter(ctx, 'lowpass', v.cutRest, 0.6)]
    this.cut[0].connect(this.cut[1]).connect(this.output).connect(mixer.air)
    const osc = new OscillatorNode(ctx, { frequency: v.vibRate })
    const vib = osc.connect(gain(ctx, v.vibrato))
    osc.start()
    this.notes = []
    this.check = -1
    this.activity = 0
    this.voices = Array.from({ length: 3 }, () => {
      const mod = new OscillatorNode(ctx)
      const depth = mod.connect(gain(ctx, 0))
      vib.connect(mod.detune)
      mod.start()
      const level = gain(ctx, 1 / Math.sqrt(6))
      level.connect(this.cut[0])
      const carriers = [-1, 1].map((sign) => {
        const o = new OscillatorNode(ctx, { detune: (sign * v.detune) / 2 })
        depth.connect(o.frequency)
        vib.connect(o.detune)
        o.connect(level)
        o.start()
        return o
      })
      return { mod, depth, carriers }
    })
  }
  update(dt, src) {
    const { mixer, settings: v } = this
    const now = mixer.ctx.currentTime
    if (now - this.check > 0.1) {
      const { chord, notes } = this.score.location()
      const intervals = notes.map((m) => pitchClass(m - chord.root))
      const find = (arr) => arr.find((n) => intervals.includes(n))
      const midi = [0, find([4, 3, 2, 5]), find([7, 6, 8]) ?? 7]
        .filter((n) => n !== undefined)
        .map((i) => 12 * (4 + v.oct) + chord.root + i)
      this.check = now
      if (midi.join() !== this.notes.join()) {
        const tau = this.notes.length ? v.glide / 3 : 0.005
        this.notes = midi
        this.voices.forEach(({ mod, carriers }, i) => {
          const f = hz(midi[i % midi.length])
          param(mod.frequency, f * v.ratio, now, tau)
          for (const o of carriers) param(o.frequency, f, now, tau)
        })
        this.emit({ kind: 'string', notes: midi })
      }
    }
    const intensity = src.cursorSpeed * src.cursorIn
    this.activity = damp(this.activity, intensity, dt, (intensity > this.activity ? v.rise : v.fall) / 3)
    const p = this.activity
    mixer.set(this.output.gain, 0.08 * v.level * mix(v.rest, 1, p), 0.05)
    for (const f of this.cut) mixer.set(f.frequency, v.cutRest * (v.cutMove / v.cutRest) ** p, 0.05)
    this.voices.forEach(({ depth }, i) =>
      mixer.set(
        depth.gain,
        hz(this.notes[i % this.notes.length]) * v.ratio * v.index * (0.25 + 0.75 * p),
        0.05,
      ),
    )
  }
}

const pluck = {
  'oscA.wave': 1.6,
  'oscA.on': 1,
  'oscA.oct': 0,
  'oscA.semi': 0,
  'oscA.fine': 0,
  'oscA.level': 0.8,
  'oscA.uni': 1,
  'oscA.width': 0.5,
  'oscA.det': 12,
  'flt.on': 1,
  'flt.key': 0,
  'flt.type': 1,
  'flt.res': 1,
  'flt.env': 2.5,
  'env2.a': 0.001,
  'env2.d': 0.18,
  'env2.s': 0,
  'env2.r': 0.3,
  'env1.a': 0.002,
  'env1.d': 0.45,
  'env1.s': 0,
  'env1.r': 0.3,
  'pitch.drift': 5,
  'out.level': 1,
  'out.pan': 0,
}

export class Arpeggio {
  constructor(mixer, score, emit) {
    this.mixer = mixer
    this.score = score
    this.emit = emit
    this.p = take(mixer.values, 'fnote')
    this.output = gain(mixer.ctx, 0.5 * this.p.level)
    this.output.connect(mixer.strips.notes.input)
    this.energy = this.last = 0
    this.index = -1
    this.flip = false
  }
  update(dt, src, zone) {
    const { p, mixer, score } = this
    if (zone < 0.05) {
      this.energy = 0
      return
    }
    const s = src.cursorSpeed
    if (s >= p.from)
      this.energy = Math.min(
        1.5,
        this.energy + dt * p.rate * (0.25 + 0.75 * Math.sqrt((s - p.from) / (1 - p.from))),
      )
    if (this.energy < 1) return
    const step = score.beat / [1, 2, 4, 8][p.grid]
    const now = mixer.ctx.currentTime
    const time = Math.max(this.last + step, score.origin + Math.ceil((now + 0.02 - score.origin) / step) * step)
    if (time - now > 0.35) return
    this.last = time
    this.energy -= 1
    const notes = [...new Set(score.location().notes.map(pitchClass))].sort((a, b) => a - b)
    const span = p.range * notes.length
    const i = Math.floor(clamp(src.cursorX, 0, 0.999) * span)
    let k = i
    if (this.index === i) {
      this.flip = !this.flip
      if (this.flip) k += i + 1 < span ? 1 : -1
    }
    this.index = i
    const midi = 12 * (p.oct + 1 + Math.floor(k / notes.length)) + notes[k % notes.length]
    const cut = p.dark * (p.bright / p.dark) ** (1 - src.cursorY)
    const vel = (0.55 + 0.45 * s) * zone
    const patch = {
      ...pluck,
      'flt.cut': cut,
      'env1.d': (0.45 * p.decay) / 0.6,
      'env1.r': (0.3 * p.decay) / 0.6,
    }
    note(this.output, patch, midi, time, 0.08, vel, { trim: 0.14, beat: score.beat })
    this.emit({ kind: 'note', midi, level: 0.14 * vel * this.output.gain.value, cut, at: time })
  }
}
