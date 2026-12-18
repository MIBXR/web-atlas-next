import { clamp, mix } from '../shared.js'

export const hz = (note) => 440 * 2 ** ((note - 69) / 12)
export const gain = (ctx, amount = 1) => new GainNode(ctx, { gain: amount })
export const pan = (ctx, x = 0) => new StereoPannerNode(ctx, { pan: clamp(x, -1, 1) })
export const filter = (ctx, type, frequency, Q = 0.5, level = 0) =>
  new BiquadFilterNode(ctx, { type, frequency: Math.min(ctx.sampleRate / 2, frequency), Q, gain: level })
export const source = (ctx, buffer, loop = false) => new AudioBufferSourceNode(ctx, { buffer, loop })
export const param = (p, value, at, rate = 0.03) => p.setTargetAtTime(value, at, rate)
export const take = (values, name) =>
  Object.fromEntries(
    Object.entries(values)
      .filter(([key]) => key.startsWith(name + '.'))
      .map(([key, v]) => [key.slice(name.length + 1), v]),
  )

export function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let n = Math.imul(seed ^ (seed >>> 15), seed | 1)
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61)
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296
  }
}

export function noise(ctx, seconds, seed, pink = true) {
  const length = Math.round(ctx.sampleRate * seconds)
  const overlap = Math.min(Math.floor(length * 0.25), Math.round(ctx.sampleRate * 0.05))
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const samples = buffer.getChannelData(0),
    next = random(seed)
  let low = 0,
    mid = 0,
    high = 0
  for (let i = 0; i < length + overlap; i++) {
    const x = next() * 2 - 1
    let sample = x * 0.5
    if (pink) {
      low = low * 0.99765 + x * 0.099046
      mid = mid * 0.963 + x * 0.2965164
      high = high * 0.57 + x * 1.0526913
      sample = 0.16 * (low + mid + high + x * 0.1848)
    }
    if (i < length) samples[i] = sample
    else samples[i - length] = mix(sample, samples[i - length], (i - length) / overlap)
  }
  return buffer
}

export function impulse(ctx, room) {
  const count = Math.round(ctx.sampleRate * room.size)
  const pre = Math.round(ctx.sampleRate * room.pre)
  const ir = ctx.createBuffer(2, count + pre, ctx.sampleRate)
  for (let i = 0; i < 2; i++) {
    const channel = ir.getChannelData(i),
      r = random(17 + 7 * i)
    let amplitude = 0
    for (let n = 0; n < count; n++) {
      const fraction = 1 - n / count
      const damping = (1 - room.damp) * (0.9 * fraction ** 1.5 + 0.05) + 0.03
      amplitude = mix(amplitude, r() * 2 - 1, damping)
      channel[pre + n] = amplitude * fraction ** room.decay
    }
  }
  return ir
}

// 自动化包络从静音起算，零偏移设在节点创建与参数排程之间。
function control(ctx) {
  const node = ctx.createConstantSource()
  node.offset.value = 0
  return node
}

const waves = new WeakMap()
function spectrum(ctx, wave) {
  const key = Math.round(clamp(wave, 0, 3) * 40) / 40
  if (!waves.has(ctx)) waves.set(ctx, new Map())
  const table = waves.get(ctx)
  if (!table.has(key)) {
    const sine = new Float32Array(48)
    for (let i = 1; i < 48; i++) {
      const a = i * Math.PI
      const odd = i % 2
      const partials = [
        +(i === 1),
        odd ? (i % 4 === 1 ? 8 : -8) / (a * a) : 0,
        (odd ? 2 : -2) / a,
        (odd * 4) / a,
      ]
      sine[i] = mix(partials[Math.floor(key)], partials[Math.ceil(key)], key % 1)
    }
    table.set(key, ctx.createPeriodicWave(new Float32Array(48), sine))
  }
  return table.get(key)
}

export function envelope(p, patch, number, level, time, length) {
  const prefix = 'env' + number + '.'
  const [attack, decay, sustain, release] = ['a', 'd', 's', 'r'].map((name) => patch[prefix + name])
  p.setValueAtTime(0, time)
  if (length > 0 && length < attack) {
    p.linearRampToValueAtTime((level * length) / attack, time + length)
    param(p, 0, time + length, Math.max(0.0004, release / 4))
    return
  }
  p.linearRampToValueAtTime(level, time + attack)
  param(p, level * sustain, time + attack, Math.max(0.0004, decay / 4))
  if (length > 0) param(p, 0, time + Math.max(length, attack + 0.001), Math.max(0.0004, release / 4))
}

export function delaySend(input, output, patch, beat) {
  input.connect(output)
  if (!patch['fx.dly']) return
  const ctx = input.context
  const line = new DelayNode(ctx, { maxDelayTime: 5, delayTime: patch['fx.dlyBeats'] * beat })
  const tone = filter(ctx, 'lowpass', patch['fx.dlyCut'], 1)
  input.connect(line).connect(tone).connect(gain(ctx, patch['fx.dlyFb'])).connect(line)
  tone.connect(gain(ctx, patch['fx.dly'])).connect(output)
}

const filterModes = [['lowpass'], ['lowpass', 'lowpass'], ['highpass'], ['bandpass'], ['notch']]
export function tone(input, p, note, start, duration, end, lfo = null, drone = false) {
  if (!p['flt.on']) return input
  const ctx = input.context,
    stages = filterModes[p['flt.type']]
  const cut = clamp(p['flt.cut'] * 2 ** ((p['flt.key'] * (note - 60)) / 12), 20, 20000)
  const q = p['flt.res'] * (stages.length === 2 ? 0.75 : 1)
  let shape, modulation
  if (!drone && p['flt.env']) {
    shape = control(ctx)
    envelope(shape.offset, p, 2, 1200 * p['flt.env'], start, duration)
    shape.start(start)
    shape.stop(end)
  }
  if (lfo && p['flt.lfo']) {
    modulation = gain(ctx, 1200 * p['flt.lfo'])
    lfo.connect(modulation)
  }
  let node = input
  for (const mode of stages) {
    const section = filter(ctx, mode, cut, q)
    shape?.connect(section.detune)
    modulation?.connect(section.detune)
    if (
      (shape || modulation) &&
      (!shape || Math.min(p['env2.a'], p['env2.d']) >= 0.05) &&
      (!modulation || p['lfo.rate'] <= 10)
    )
      section.detune.automationRate = 'k-rate'
    node = node.connect(section)
  }
  return node
}

function driftSignal(ctx, amount, start, stop, note, velocity) {
  const rng = random(
    Math.imul(Math.round(note * 100), 0x9e3779b1) ^
      Math.imul(Math.round(start * 1000), 40503) ^
      Math.round(997 * velocity),
  )
  const base = (rng() - 0.5) * amount
  const slow = 0.25 + 0.45 * rng(),
    fast = slow * (1.5 + 0.6 * rng())
  const a = 6.2832 * rng(),
    b = 6.2832 * rng()
  const duration = stop - start
  const curve = new Float32Array(Math.max(2, Math.ceil(24 * duration)))
  for (let i = 0; i < curve.length; i++) {
    const phase = (6.2832 * i * duration) / (curve.length - 1)
    curve[i] = base + amount * (0.4 * Math.sin(phase * slow + a) + 0.2 * Math.sin(phase * fast + b))
  }
  const mod = control(ctx)
  mod.offset.setValueCurveAtTime(curve, start, duration)
  mod.start(start)
  mod.stop(stop)
  return mod
}

const noiseCache = new WeakMap()
export function note(
  output,
  p,
  midi,
  start,
  length,
  velocity,
  { trim, beat, position = 0, drone = false, noiseBuffer },
) {
  const ctx = output.context
  const attack = p['env1.a'],
    decay = p['env1.d'],
    release = p['env1.r']
  const stop = drone
    ? start + length
    : length
      ? start + length + 1.6 * release + 0.05
      : start + attack + 2.2 * decay + 0.05
  const mixer = gain(ctx)
  const amplitude = gain(ctx)
  const target = velocity * trim * p['out.level']
  if (drone) amplitude.gain.value = target
  else envelope(amplitude.gain, p, 1, target, start, length)
  amplitude.connect(pan(ctx, position + p['out.pan'])).connect(output)
  let input = mixer
  const drive = p['flt.drive']
  if (drive > 0) {
    const k = 1 + 1.2 * Math.round(drive * 20)
    const shape = Float32Array.from({ length: 1024 }, (_, i) => Math.tanh(k * (i / 511.5 - 1)) / Math.tanh(k))
    const distortion = new WaveShaperNode(ctx, { curve: shape, oversample: '2x' })
    input = mixer.connect(distortion).connect(gain(ctx, 1 / (1 + drive * 1.5)))
  }
  let lfo
  if (!drone && (p['flt.lfo'] || p['pitch.lfo'] || p['lfo.amp'])) {
    const type = ['sine', 'triangle', 'square', 'sawtooth'][p['lfo.shape']]
    const frequency = p['lfo.sync']
      ? 1 / (beat * [16, 8, 4, 2, 1, 0.5, 0.25, 0.125][p['lfo.div']])
      : p['lfo.rate']
    const osc = new OscillatorNode(ctx, { type, frequency })
    osc.start(start)
    osc.stop(stop)
    lfo = osc
    if (p['lfo.delay'] > 0) {
      lfo = gain(ctx, 0)
      lfo.gain.setValueAtTime(0, start)
      lfo.gain.linearRampToValueAtTime(1, start + p['lfo.delay'])
      osc.connect(lfo)
    }
  }
  tone(input, p, midi, start, length, stop, lfo, drone).connect(amplitude)
  const modulators = []
  if (!drone && p['pitch.env']) {
    const pitch = control(ctx)
    envelope(pitch.offset, p, 2, p['pitch.env'] * 100, start, length)
    pitch.start(start)
    pitch.stop(stop)
    modulators.push(pitch)
  }
  if (lfo && p['pitch.lfo']) modulators.push(lfo.connect(gain(ctx, p['pitch.lfo'])))
  if (!drone && p['pitch.drift'] > 0.01)
    modulators.push(driftSignal(ctx, p['pitch.drift'], start, stop, midi, velocity))
  const tune = (f) => (drone ? Math.max(1, Math.round(f * length)) / length : f)
  const frequency = (id) => hz(midi + 12 * p[id + '.oct'] + p[id + '.semi'])
  const oscillator = (id, fine, base = frequency(id)) => {
    const f = drone ? tune(base * 2 ** (fine / 1200)) : base
    const osc = new OscillatorNode(ctx, { frequency: f, detune: drone ? 0 : fine })
    osc.setPeriodicWave(spectrum(ctx, p[id + '.wave']))
    for (const mod of modulators) mod.connect(osc.detune)
    osc.start(start)
    osc.stop(stop)
    return osc
  }
  let fm
  if (p['oscA.fm'] && p['oscA.on']) {
    const f = frequency('oscB') * 2 ** (p['oscB.fine'] / 1200)
    const depth = p['oscA.fm'] * tune(f),
      ratio = drone ? 0 : p['oscA.fmEnv']
    fm = gain(ctx, depth * (1 - ratio))
    if (ratio > 0) {
      const mod = control(ctx)
      envelope(mod.offset, p, 2, depth * ratio, start, length)
      mod.start(start)
      mod.stop(stop)
      mod.connect(fm.gain)
    }
    oscillator('oscB', 0, f).connect(fm)
  }
  for (const id of ['oscA', 'oscB']) {
    if (!p[id + '.on']) continue
    const count = p[id + '.uni']
    for (let i = 0; i < count; i++) {
      const direction = count === 1 ? 0 : (2 * i) / (count - 1) - 1
      const voice = oscillator(id, p[id + '.fine'] + 0.5 * direction * p[id + '.det'])
      if (fm && id === 'oscA') fm.connect(voice.frequency)
      voice
        .connect(gain(ctx, p[id + '.level'] / Math.sqrt(count)))
        .connect(pan(ctx, p[id + '.width'] * direction))
        .connect(mixer)
    }
  }
  if (p['noise.on'] && p['noise.level']) {
    if (!noiseBuffer && !noiseCache.has(ctx)) noiseCache.set(ctx, noise(ctx, 2, 5, false))
    const n = source(ctx, noiseBuffer || noiseCache.get(ctx), true)
    const amp = gain(ctx, 0.8 * p['noise.level'])
    if (p['noise.decay'] < 3.99 && !drone) {
      const peak = amp.gain.value
      amp.gain.setValueAtTime(0, start)
      amp.gain.linearRampToValueAtTime(peak, start + 0.0008)
      param(amp.gain, 0, start + 0.0008, p['noise.decay'] / 4)
    }
    n.connect(filter(ctx, 'highpass', p['noise.hp'], 1))
      .connect(filter(ctx, 'lowpass', p['noise.lp'], 1))
      .connect(amp)
      .connect(mixer)
    n.start(start, noiseBuffer ? 0 : 1.5 * Math.random())
    n.stop(stop)
  }
  return stop
}
