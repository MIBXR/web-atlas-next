import { clamp, request } from '../shared.js'
import { delaySend, filter, gain, noise, note, pan, param, random, source, take, tone } from './synth.js'
import { idle, minor, pitchClass, renderRate } from './score.js'

const moments = [
  'creditsIn',
  'creditsOut',
  'reelIn',
  'reelOut',
  'disperse',
  'gather',
  'intro',
  'caseIn',
  'caseOut',
]
const triggers = ['hover', 'hoverOut', 'logo', 'cloth', 'confirm', ...moments]
const controls = {
  hover: ['hover', 'buttons', 100, 13, 0.55],
  hoverOut: ['out', 'buttons', 300, 7, 0.4],
  confirm: ['conf', 'buttons', 500, 17, 0.36],
  logo: ['logo', 'logo', 700, 11, 0.45],
  cloth: ['cloth', 'cloth', 900, 5, 0.5],
}

export function pitches(key, low, high) {
  const pool = []
  for (let i = Math.ceil(low); i <= Math.floor(high); i++) {
    if (minor.includes(pitchClass(i - key))) pool.push(i)
  }
  return pool
}

function shiftBy(key, midi, steps) {
  const pool = pitches(key, midi - 14, midi + 14)
  return pool[pool.indexOf(midi) + steps] ?? midi
}
function quantize(key, id, settings, i) {
  if (id === 'confirm') {
    const inflection = [0, 0, 1, 1, -1, -1, 2, -2][i]
    return [settings.n1, settings.n2, settings.n3]
      .filter(Boolean)
      .map((n, j, melody) => shiftBy(key, n, inflection - Number(i % 2 === 1 && j === melody.length - 1)))
  }
  const notes = pitches(key, settings.lo, settings.hi)
  const row = settings.count === 1 ? 0.5 : i / (settings.count - 1)
  const root = notes[Math.round(row * (notes.length - 1))] ?? Math.round(settings.lo)
  const { shape } = settings
  if (!shape) return [root]
  const chord = Array.from({ length: Math.max(2, settings.notes) }, (_, j) => {
    if (shape === 6) return root + [0, 7, 12, 19, 24, 31][j]
    if (shape === 4 || shape === 5) return root + 12 * j
    return shiftBy(key, root, j * 2)
  })
  return shape === 3 || shape === 5 ? chord.reverse() : chord
}

function vary(p, human, rng) {
  const release = 1 + human * (rng() - 0.5),
    cutoff = 2 ** (human * (rng() * 2 - 1)),
    glide = 1 + 0.35 * human * (rng() * 2 - 1)
  return {
    ...p,
    'env1.d': p['env1.d'] * release,
    'noise.decay': p['noise.decay'] * release,
    'flt.cut': clamp(p['flt.cut'] * cutoff, 20, 20000),
    'noise.hp': clamp(p['noise.hp'] * cutoff, 20, 20000),
    'pitch.env': p['pitch.env'] * glide,
  }
}
const tail = (p, beat) => (p['fx.dly'] ? Math.min(4, p['fx.dlyBeats'] * beat * (1 + 4 * p['fx.dlyFb'])) : 0)

function duration(id, p, settings, beat) {
  const base = p['env1.a'] + 3 * p['env1.d']
  if (id === 'hover' || id === 'hoverOut') return base + 0.1
  if (id === 'logo') return base + 0.2
  if (id === 'confirm') return base + 0.15 + 3 * settings.gap
  const sustain = p['noise.on'] ? Math.min(p['noise.decay'], p['env1.d'] * 1.5) : 0
  return Math.min(
    12,
    p['env1.a'] +
      3 * Math.max(p['env1.d'], sustain) +
      0.3 +
      settings.spread * (settings.notes - 1) +
      tail(p, beat),
  )
}

async function sampleData(ctx, record) {
  const raw = await request('assets/sound/' + record.src, 'arrayBuffer')
  const buffer = await ctx.decodeAudioData(raw)
  let peak = 0,
    sum = 0,
    count = 0
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const pcm = buffer.getChannelData(channel)
    for (let i = 0; i < pcm.length; i += 2) {
      peak = Math.max(peak, Math.abs(pcm[i]))
      if (i % 4 === 0) {
        sum += pcm[i] * pcm[i]
        count++
      }
    }
  }
  return { buffer, norm: 0.7 / peak, rms: Math.sqrt(sum / count) }
}

async function sampleBank(id, asset, p, beat) {
  const factor = 2 ** (p.spitch / 12)
  const seconds = Math.min(10, asset.buffer.duration / factor) + 0.03 + tail(p, beat)
  const ctx = new OfflineAudioContext(2, Math.round(seconds * renderRate), renderRate)
  const src = source(ctx, asset.buffer)
  src.playbackRate.value = factor
  const rng = random(31 + 7 * id.length)
  const cutoff = Math.max(900, 20000 * 2 ** (-4 * p.stone * rng()))
  const input = src.connect(filter(ctx, 'lowpass', cutoff)).connect(gain(ctx, asset.norm * p.sgain))
  const end = tone(input, p, 60, 0, seconds, seconds).connect(gain(ctx, p['out.level']))
  delaySend(end, ctx.destination, p, beat)
  src.start()
  return { buffer: await ctx.startRendering(), notes: [], base: null }
}

async function synthBank(id, p, settings, key, i, beat) {
  const index = moments.indexOf(id)
  const length = duration(id, p, settings, beat)
  const ctx = new OfflineAudioContext(1, Math.round(length * renderRate), renderRate)
  const group = controls[id]
  const rng = random(group ? group[2] + i * group[3] : 1100 + index * 97 + i * 13)
  const patch = vary(p, settings.human, rng)
  const notes = quantize(key, id, settings, i)
  const together = settings.shape === 1 || settings.shape === 6
  const bus = gain(ctx)
  delaySend(bus, ctx.destination, p, beat)
  const trim = group ? group[4] : 0.45 / (together ? Math.sqrt(notes.length) : 1)
  notes.forEach((n, j) => {
    const at = j * (id === 'confirm' ? settings.gap : settings.spread || 0)
    const velocity = group || together ? 1 : Math.max(0.5, 1 - 0.1 * j)
    const voice = j && !group ? { ...patch, 'noise.on': 0 } : patch
    const noiseBuffer = !group && !j && p['noise.on'] ? noise(ctx, 2, 60 + index * 5 + i) : null
    note(bus, voice, n, at, 0, velocity, { trim, beat, noiseBuffer })
  })
  const base =
    id === 'confirm' ? null : notes[settings.shape === 3 || settings.shape === 5 ? notes.length - 1 : 0]
  return { buffer: await ctx.startRendering(), notes, base }
}

export class Banks {
  constructor(project, ctx, mixdown, score, event) {
    this.ctx = ctx
    this.project = project
    this.mixer = mixdown
    this.score = score
    this.emit = event
    this.kits = {}
    this.samples = {}
  }

  async build(id) {
    const { project, score } = this
    const p = take(project.values, id)
    const group = controls[id]
    const key = group?.[0] || id
    const settings = take(project.values, key)
    const samples = project.samples[id]
    let variants
    if (settings.source && samples?.length) {
      const sample = samples[0]
      const data = await (this.samples[sample] ??= sampleData(this.ctx, project.sampleData[sample]))
      variants = [await sampleBank(id, data, p, score.beat)]
      if (id === 'cloth') this.mixer.rustleSample(data)
    } else {
      variants = await Promise.all(
        Array.from({ length: settings.count }, (_, i) =>
          synthBank(id, p, settings, project.harmony.key, i, score.beat),
        ),
      )
    }
    for (const sound of variants) {
      let peak = 0
      for (let channel = 0; channel < sound.buffer.numberOfChannels; channel++) {
        const a = sound.buffer.getChannelData(channel)
        for (let i = 0; i < a.length; i++) peak = Math.max(peak, Math.abs(a[i]))
      }
      sound.peak = peak
    }
    this.kits[id] = {
      key,
      strip: group?.[1] || 'moments',
      settings,
      variants,
      previous: -1,
      last: -1,
      voices: [],
    }
  }

  async prepare(onProgress) {
    const order = triggers.filter((t) => t !== 'intro')
    for (const [index, id] of order.entries()) {
      await idle()
      await this.build(id)
      onProgress((index + 1) / order.length)
    }
  }

  trigger(id, position = 0, options = {}) {
    const kit = this.kits[id]
    if (!kit || !this.enabled) return
    const { variants, settings: p, strip, voices } = kit
    const now = this.ctx.currentTime
    const hover = this.project.values
    const cooldown = ({ hoverOut: 50, confirm: 120 }[id] ?? p.cooldown ?? 250) / 1000
    if (!options.force && now - kit.last < cooldown) return
    kit.last = now
    const previous = kit.previous
    const chord = new Set(this.score.location().notes.map(pitchClass))
    const tuned = variants.filter((x) => x.base !== null && chord.has(pitchClass(x.base)))
    const pool = tuned.length >= 2 ? tuned : variants
    const choices = pool.length > 1 ? pool.filter((x) => x !== variants[previous]) : pool
    const voice =
      options.repeat && previous >= 0 ? variants[previous] : choices[Math.floor(Math.random() * choices.length)]
    kit.previous = variants.indexOf(voice)
    const fixed = options.repeat && previous >= 0
    const random = (amount = 0) => (fixed ? 0 : (Math.random() * 2 - 1) * amount)
    let cents = random(p.cents ?? 8) + (options.shift || 0)
    if (!fixed && voice.base !== null && tuned.length < 2) {
      const step = [0, -1, 1, -2, 2].find((s) => chord.has(pitchClass(voice.base + s)))
      cents += (step || 0) * 100
    }
    const db = random({ hover: hover['hover.db'], hoverOut: hover['hover.db'], logo: 1.5, cloth: 2 }[id] ?? 1)
    const base = options.gain ?? this.mixer.values[kit.key + '.gain'] ?? p.gain
    const volume = base * 10 ** (db / 20)
    const delay = (p.delay || 0) / 1000
    const src = source(this.ctx, voice.buffer),
      amp = gain(this.ctx, volume)
    src.playbackRate.value = 2 ** (cents / 1200)
    const out = pan(this.ctx, position)
    src
      .connect(amp)
      .connect(out)
      .connect(id === 'cloth' ? this.mixer.clothTouch : this.mixer.strips[strip].input)
    const limit =
      p.source && p.retrig ? 1 : ({ hover: p.voices, hoverOut: 3, logo: 3, cloth: 3, confirm: 2 }[id] ?? 2)
    while (voices.length >= limit) {
      const old = voices.shift()
      param(old.amp.gain, 0, now, limit === 1 ? 0.012 : 0.01)
      old.src.stop(now + (limit === 1 ? 0.08 : 0.06))
    }
    const playing = { src, amp }
    voices.push(playing)
    src.onended = () => {
      out.disconnect()
      const at = voices.indexOf(playing)
      if (at >= 0) voices.splice(at, 1)
    }
    src.start(now + delay)
    this.emit({
      kind: 'play',
      name: id,
      label: options.label || id,
      strip,
      variant: kit.previous,
      variants: variants.length,
      midi: voice.base,
      motif: id === 'confirm' ? voice.notes : null,
      cents,
      level: volume * voice.peak * hover['strip.' + strip],
      pan: position,
      delay,
    })
  }
}
