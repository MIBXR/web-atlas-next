import { $, clamp, lerp, wide } from './common.js'

// Matches original 10zaff52c0ds8.js Ruido audio engine:
// - Master dynamics chain: Highpass (35Hz) -> DynamicsCompressor (-12dB, 4:1) -> Soft-clip WaveShaper -> Master Gain
// - Deterministic PRNG noise & reverb impulse buffers with early reflections
// - Idle AudioContext suspension when silent
// - Smooth 450ms fade-in / 300ms fade-out gain ramp on Spotify track preview

const tone = (hz, decay, peak, offset = 0, attack = 0.001) => ({
  hz: hz * 1.6,
  end: hz,
  glide: 0.018,
  attack,
  decay,
  peak,
  offset,
})
const noise = (hz, decay, peak, q = 1.4, offset = 0, attack = 0.001, color = 'white') => ({
  color,
  hz,
  attack,
  decay,
  peak,
  q,
  offset,
})
const sweep = (hz, end, attack, decay, peak) => ({
  ...noise(hz, decay, peak, 1.4, 0, attack, 'pink'),
  end,
  glide: decay,
})
const hit = (hz, decay, peak) => ({ ...noise(hz, decay, peak, 0.7, 0, 0.001, 'brown'), type: 'lowpass' })
const wood = [
  [1, 1],
  [2.57, 0.18],
  [4.2, 0.05],
]
const hard = [
  [1, 1],
  [1.47, 0.62],
  [2.09, 0.44],
  [2.56, 0.3],
  [3.42, 0.16],
]
const strike = (hz, peak, decay, partials = hard, damping = 0.45, offset = 0, attack = 0.002) =>
  partials.map(([ratio, gain]) => ({
    hz: hz * ratio,
    peak: gain * peak,
    attack,
    decay: decay / ratio ** damping,
    offset,
  }))

const cues = {
  tap: [noise(1500, 0.012, 0.12, 1.6), tone(200, 0.026, 0.09)],
  toggle: [noise(1700, 0.012, 0.08), tone(210, 0.026, 0.08), noise(2300, 0.009, 0.05, 1.4, 0.045)],
  copied: [
    sweep(1700, 900, 0.02, 0.09, 0.06),
    noise(900, 0.03, 0.16, 1.2, 0.075, 0.001, 'pink'),
    tone(170, 0.035, 0.07, 0.075),
  ],
  hover: [
    ...strike(
      960,
      0.022,
      0.07,
      [
        [1, 1],
        [2.62, 0.12],
      ],
      0.6,
      0,
      0.0015,
    ),
    tone(290, 0.028, 0.045, 0, 0.0015),
  ],
  knock: [
    ...strike(440, 0.032, 0.07, hard.slice(0, 2), 0.4, 0, 0.001),
    noise(2400, 0.012, 0.07),
    tone(330, 0.016, 0.035),
  ],
  whirl: [
    { ...sweep(420, 900, 0.12, 0.85, 0.2), glide: 0.3, q: 0.9, tremolo: 5.5 },
    ...strike(440, 0.016, 0.08, hard, 0.45, 0.62),
  ],
  squeeze: [
    tone(120, 0.05, 0.09),
    { ...hit(620, 0.25, 0.11), attack: 0.05, end: 240, glide: 0.3, hold: true },
  ],
  letGo: [tone(190, 0.035, 0.07), sweep(500, 1100, 0.01, 0.07, 0.05)],
  open: [hit(140, 0.1, 0.2), ...strike(205, 0.024, 0.09), sweep(200, 760, 0.34, 0.85, 0.1)],
  close: [sweep(720, 200, 0.2, 0.6, 0.075)],
  land: [hit(150, 0.08, 0.18), ...strike(215, 0.034, 0.08)],
  notch: [tone(300, 0.022, 0.08), ...strike(587.33, 0.03, 0.05, wood, 0.75)],
}
export const scale = [12, 10, 7, 5, 3, 0, -2, -5, -7, -9]

function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function noiseBuffer(ctx, color, seconds = 2) {
  const rand = mulberry32(color === 'pink' ? 1337 : color === 'brown' ? 7331 : 4242)
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate)
  const samples = buffer.getChannelData(0)
  let low = 0,
    mid = 0,
    hi = 0
  for (let i = 0; i < samples.length; i++) {
    const white = rand() * 2 - 1
    low = 0.99765 * low + white * 0.099046
    mid = 0.963 * mid + white * 0.2965164
    hi = 0.57 * hi + white * 1.052692
    samples[i] =
      color === 'pink' ? (low + mid + hi + white * 0.1848) * 0.21 : color === 'brown' ? low * 0.47 : white
  }
  return buffer
}

function softClipCurve() {
  const curve = new Float32Array(1024)
  for (let i = 0; i < 1024; i++) {
    const x = (i / 1023) * 2 - 1
    curve[i] = Math.tanh(1.65 * x) / Math.tanh(1.65)
  }
  return curve
}

function room(ctx, bus, decay, predelay, damping, toneHz, mix, seed) {
  const rand = mulberry32(seed)
  const samples = ctx.createBuffer(2, Math.ceil(ctx.sampleRate * (decay + predelay)), ctx.sampleRate)
  const earlyTaps = [0.004, 0.011, 0.019, 0.029, 0.041]
  for (let ear = 0; ear < 2; ear++) {
    const channel = samples.getChannelData(ear)
    for (let k = 0; k < earlyTaps.length; k++) {
      const idx = Math.floor((earlyTaps[k] + ear * 0.0017) * ctx.sampleRate)
      if (idx < channel.length) channel[idx] += (k % 2 ? 0.34 : -0.34) * (1 - k * 0.14)
    }
    for (let j = Math.floor(predelay * ctx.sampleRate); j < channel.length; j++) {
      const t = (j / ctx.sampleRate - predelay) / decay
      channel[j] += (rand() * 2 - 1) * (1 - t) ** (2 + damping)
    }
  }
  const effect = ctx.createConvolver(),
    filter = ctx.createBiquadFilter(),
    wet = ctx.createGain()
  effect.buffer = samples
  filter.type = 'lowpass'
  filter.frequency.value = toneHz
  wet.gain.value = mix
  effect.connect(filter).connect(wet).connect(bus)
  return effect
}

export function soundEngine() {
  const button = $('#sound'),
    desktop = matchMedia('(hover:hover) and (pointer:fine)')
  let enabled = localStorage.getItem('sound') !== 'off'
  let ctx,
    dryBus,
    master,
    rooms,
    held,
    analyser,
    level,
    frequencies,
    peak = -44,
    sampled = 0,
    idleTimer = null,
    fadeStopTimer = null
  const noiseBank = {},
    recent = {}
  const preview = new Audio('assets/listening/preview.mp3')
  preview.preload = 'metadata'
  const valid = () => enabled && wide.matches && desktop.matches && !document.hidden

  function bumpIdle() {
    clearTimeout(idleTimer)
    idleTimer = setTimeout(() => {
      if (ctx && ctx.state === 'running' && preview.paused && !held) {
        ctx.suspend().catch(() => {})
      }
    }, 8000)
  }

  function unlock() {
    if (!ctx) {
      ctx = new AudioContext()
      // Master dynamics chain: HPF (35Hz) -> DynamicsCompressor (-12dB, 4:1) -> Soft-clip WaveShaper -> Master Gain
      const hpf = ctx.createBiquadFilter()
      hpf.type = 'highpass'
      hpf.frequency.value = 35
      const comp = ctx.createDynamicsCompressor()
      comp.threshold.value = -12
      comp.knee.value = 18
      comp.ratio.value = 4
      comp.attack.value = 0.004
      comp.release.value = 0.14
      const shaper = ctx.createWaveShaper()
      shaper.curve = softClipCurve()
      shaper.oversample = '2x'

      dryBus = ctx.createGain()
      master = ctx.createGain()
      master.gain.value = valid() ? 2.8 : 0
      dryBus.connect(hpf).connect(comp).connect(shaper).connect(master).connect(ctx.destination)

      rooms = [
        room(ctx, hpf, 0.55, 0.012, 0.8, 2400, 0.15, 901),
        room(ctx, hpf, 0.9, 0.014, 0.7, 3200, 0.17, 902),
      ]

      analyser = ctx.createAnalyser()
      analyser.fftSize = 1024
      analyser.smoothingTimeConstant = 0.15
      frequencies = new Float32Array(analyser.frequencyBinCount)
      level = ctx.createGain()
      level.gain.value = 0
      ctx.createMediaElementSource(preview).connect(analyser).connect(level).connect(ctx.destination)
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    bumpIdle()
  }

  function release() {
    if (!held || !ctx) return
    const { gain, signal } = held
    gain.cancelAndHoldAtTime(ctx.currentTime)
    gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + 0.08)
    signal.stop(ctx.currentTime + 0.09)
    held = null
  }

  function play(name, { pan = 0, pitch = 0, volume = 1, delay = 0 } = {}) {
    if (!valid() || !ctx) return
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    bumpIdle()
    const time = ctx.currentTime + delay
    const gap = { notch: 0.05, hover: 0.09, knock: 0.03, squeeze: 0 }[name] ?? 0.02
    if (time - recent[name] < gap) return
    recent[name] = time
    const stereo = ctx.createStereoPanner()
    stereo.pan.value = pan
    stereo.connect(dryBus)
    stereo.connect(rooms[+(name === 'notch')])
    const variation = name === 'tap' ? 0.04 : ['hover', 'knock'].includes(name) ? 0.012 : 0
    const ratio = 2 ** (pitch / 12) * (1 + variation * (2 * Math.random() - 1))
    const loudness =
      volume * (name === 'knock' ? 0.8 : 1) * (1 + (Math.random() * 2 - 1) * (name === 'hover' ? 0.06 : 0.1))
    for (const layer of cues[name]) {
      const at = time + (layer.offset || 0),
        top = at + layer.attack,
        stop = top + layer.decay
      const envelope = ctx.createGain(),
        gain = envelope.gain
      const peakGain = layer.peak * loudness
      gain.setValueAtTime(0, at)
      gain.linearRampToValueAtTime(peakGain, top)
      gain.exponentialRampToValueAtTime(layer.hold ? peakGain * 0.25 : 0.00001, stop)
      envelope.connect(stereo)
      let signal, freq
      if (layer.color) {
        signal = ctx.createBufferSource()
        signal.buffer = noiseBank[layer.color] ??= noiseBuffer(ctx, layer.color)
        signal.loop = true
        const filter = ctx.createBiquadFilter()
        filter.type = layer.type || 'bandpass'
        filter.Q.value = layer.q
        signal.connect(filter).connect(envelope)
        freq = filter.frequency
      } else {
        signal = ctx.createOscillator()
        signal.connect(envelope)
        freq = signal.frequency
      }
      freq.setValueAtTime(layer.hz * ratio, at)
      if (layer.end) freq.exponentialRampToValueAtTime(layer.end * ratio, at + layer.glide)
      if (layer.tremolo) {
        const lfo = ctx.createOscillator(),
          depth = ctx.createGain()
        depth.gain.value = 0.75
        lfo.frequency.value = layer.tremolo
        const amp = ctx.createGain()
        envelope.disconnect()
        envelope.connect(amp).connect(stereo)
        lfo.connect(depth).connect(amp.gain)
        lfo.start(at)
        lfo.stop(stop)
      }
      if (layer.color) signal.start(at, Math.random() * 1.8)
      else signal.start(at)
      if (layer.hold) {
        release()
        held = { signal, gain }
      } else signal.stop(stop + 0.01)
    }
  }

  const pan = (x) => clamp((x / innerWidth) * 2 - 1, -1, 1) * 0.45
  const bands = new Float32Array(9),
    base = new Float32Array(9).fill(-72),
    display = new Float32Array(9)

  function samplePreviewSpectrum() {
    if (preview.paused || !analyser || document.hidden) return null
    analyser.getFloatFrequencyData(frequencies)
    const now = performance.now(),
      dt = clamp((now - sampled) / 1000, 0.001, 0.1)
    sampled = now
    const smooth = (from, to, time) => lerp(from, to, 1 - Math.exp(-dt / time))
    const bin = ctx.sampleRate / analyser.fftSize
    let mean = 0
    for (let j = 0; j < 9; j++) {
      const lo = Math.max(1, Math.floor((50 * 280 ** (j / 9)) / bin))
      const hi = Math.min(frequencies.length - 1, Math.ceil((50 * 280 ** ((j + 1) / 9)) / bin))
      let max = -100,
        sum = 0
      for (let i = lo; i <= hi; i++) {
        const db = Math.max(frequencies[i], -100)
        max = Math.max(max, db)
        sum += 10 ** (db / 20)
      }
      bands[j] = 9 * Math.log10(Math.max(1e-5, sum / (hi - lo + 1))) + 0.55 * max - 1.5 + (6.5 * j) / 8
      mean += bands[j] / 9
    }
    const target = clamp(Math.max(...bands), -44, -10)
    peak = smooth(peak, target, target > peak ? 0.08 : 3.5)
    bands.forEach((db, i) => {
      base[i] = base[i] <= -72 ? db : smooth(base[i], db, 0.16)
      const rise =
        0.62 * clamp((db - base[i]) / 7.5) +
        0.28 * clamp((db - mean + 2.5) / 13) +
        0.28 * clamp((db - peak + 26) / 26)
      const value = db < -72 ? 0 : clamp(rise) ** 1.3
      display[i] = smooth(display[i], value, value > display[i] ? 0.012 : 0.085)
    })
    return display
  }

  // Smooth 300ms fade-out when leaving/muting Spotify preview
  function stopPreview(resetTime = false) {
    clearTimeout(fadeStopTimer)
    if (preview.paused) {
      if (resetTime) preview.currentTime = 0
      return
    }
    if (ctx && level) {
      const now = ctx.currentTime
      level.gain.cancelScheduledValues(now)
      level.gain.setValueAtTime(level.gain.value, now)
      level.gain.linearRampToValueAtTime(0.0001, now + 0.3)
      fadeStopTimer = setTimeout(() => {
        preview.pause()
        if (resetTime) preview.currentTime = 0
        bumpIdle()
      }, 310)
    } else {
      preview.pause()
      if (resetTime) preview.currentTime = 0
    }
  }

  const sync = () => {
    button.ariaPressed = String(enabled)
    if (master) master.gain.setTargetAtTime(valid() ? 2.8 : 0, ctx.currentTime, 0.015)
  }
  sync()
  button.onclick = () => {
    enabled = !enabled
    localStorage.setItem('sound', enabled ? 'on' : 'off')
    sync()
    if (enabled) play('toggle')
    else stopPreview(false)
  }
  wide.addEventListener('change', sync)
  window.addEventListener('pointerdown', unlock, true)
  window.addEventListener('keydown', unlock, true)
  document.addEventListener('click', (e) => {
    if (e.target.closest('a,.back,nav button,#current')) play('tap', { pan: pan(e.clientX) })
  })
  document.addEventListener('visibilitychange', () => {
    sync()
    if (document.hidden) {
      release()
      stopPreview(false)
      ctx?.suspend().catch(() => {})
    } else if (ctx && valid()) {
      ctx.resume().catch(() => {})
    }
  })

  return {
    play,
    pan,
    release,
    samplePreviewSpectrum,
    preview,
    stopPreview,
    listen() {
      unlock()
      clearTimeout(fadeStopTimer)
      if (preview.paused) {
        if (ctx && level) {
          const now = ctx.currentTime
          level.gain.cancelScheduledValues(now)
          level.gain.setValueAtTime(0.0001, now)
          level.gain.linearRampToValueAtTime(0.16, now + 0.45)
        }
        return preview.play()
      }
      stopPreview(false)
    },
  }
}
