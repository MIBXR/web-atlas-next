import { clamp } from '../shared.js'
import { filter, gain, hz, impulse, noise, pan, param, source, take } from './synth.js'
import { stems } from './score.js'

export const lanes = [
  'air',
  'scroll',
  'hum',
  'whoosh',
  'buttons',
  'logo',
  'cloth',
  'moments',
  'particles',
  'notes',
]
const ui = ['buttons', 'logo', 'cloth']

function level(ctx, fftSize = 1024) {
  const node = new AnalyserNode(ctx, { fftSize, smoothingTimeConstant: 0.82 })
  const samples = new Float32Array(Math.min(1024, fftSize))
  return {
    node,
    read(multiplier = 1) {
      node.getFloatTimeDomainData(samples)
      let sum = 0,
        peak = 0
      for (const n of samples) {
        sum += n * n
        peak = Math.max(peak, Math.abs(n))
      }
      return [multiplier * Math.sqrt(sum / samples.length), multiplier * peak]
    },
  }
}

export function rms(buffer) {
  let energy = 0,
    n = 0
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    const channel = buffer.getChannelData(ch)
    for (let i = 0; i < channel.length; i += 4) {
      energy += channel[i] * channel[i]
      n++
    }
  }
  return Math.sqrt(energy / n)
}

function soundStage(ctx, values, master) {
  const room = gain(ctx)
  const wet = gain(ctx, values['rev.return'])
  wet.connect(master)
  const rooms = ['rev', 'revB'].map((id, i) => {
    const convolution = new ConvolverNode(ctx, { buffer: impulse(ctx, take(values, id)) })
    const volume = gain(ctx, 1 - i)
    room.connect(volume).connect(convolution).connect(wet)
    return volume
  })
  return { room, rooms }
}

function tape(ctx, project, main, world, send, sendLP, noiseBuffer) {
  const p = take(project.values, 'tape')
  const motor = new DelayNode(ctx, { maxDelayTime: 0.05, delayTime: 0.01 })
  const aux = new DelayNode(ctx, { maxDelayTime: 0.05, delayTime: 0.01 })
  world.connect(motor)
  send.connect(aux).connect(sendLP)
  for (const [rate, amount] of [
    [p.wowRate, 0.6 * p.wow],
    [1.618 * p.wowRate, 0.3 * p.wow],
    [2.718 * p.wowRate, 0.15 * p.wow],
    [7.3, 0.6 * p.flutter],
    [11.7, 0.4 * p.flutter],
  ]) {
    const osc = new OscillatorNode(ctx, { frequency: rate })
    const depth = gain(ctx, amount / (10877 * rate))
    osc.connect(depth)
    depth.connect(motor.delayTime)
    depth.connect(aux.delayTime)
    osc.start()
  }
  const drive = (1 + 7 * p.drive) / 8,
    wet = clamp(p.drive / 0.05)
  const curve = Float32Array.from({ length: 4096 }, (_, i) => Math.tanh(8 * ((2 * i) / 4095 - 1)) / 8)
  const saturation = new WaveShaperNode(ctx, { curve, oversample: '2x' })
  const tone = filter(ctx, 'lowpass', p.tone, 0.6)
  motor
    .connect(gain(ctx, drive))
    .connect(saturation)
    .connect(gain(ctx, wet / drive))
    .connect(tone)
  motor.connect(gain(ctx, 1 - wet)).connect(tone)
  tone.connect(main)
  const input = new ChannelMergerNode(ctx, { numberOfInputs: 2 })
  for (const [i, offset, speed] of [
    [0, 3.1, 1],
    [1, 1.3, 0.97],
  ]) {
    const src = source(ctx, noiseBuffer, true)
    src.playbackRate.value = speed
    src.connect(input, 0, i)
    src.start(0, offset)
  }
  return input
    .connect(filter(ctx, 'highpass', 300))
    .connect(filter(ctx, 'lowpass', 8000))
    .connect(gain(ctx, 0))
}

export class Mixer {
  constructor(ctx, project) {
    this.ctx = ctx
    const v = project.values
    this.values = { ...v }
    this.last = new WeakMap()
    this.footer = 0
    this.project = project
    this.master = gain(ctx)
    this.masterPan = pan(ctx)
    this.power = gain(ctx, 0)
    this.pull = filter(ctx, 'lowpass', ctx.sampleRate / 2, 0)
    const glue = new DynamicsCompressorNode(ctx, {
      knee: 12,
      attack: 0.03,
      release: 0.3,
      threshold: v['master.glueThr'],
      ratio: v['master.glueRatio'],
    })
    const limiter = new DynamicsCompressorNode(ctx, {
      knee: 0,
      ratio: 20,
      attack: 0.003,
      release: 0.12,
      threshold: v['master.limThr'],
    })
    this.analyser = level(ctx, 2048)
    this.master
      .connect(this.pull)
      .connect(this.masterPan)
      .connect(glue)
      .connect(limiter)
      .connect(gain(ctx, v['master.volume']))
      .connect(this.power)
      .connect(this.analyser.node)
      .connect(ctx.destination)
    this.noise = noise(ctx, 4, 11)
    this.white = noise(ctx, 2, 23, false)
    const { rooms, room } = soundStage(ctx, v, this.master)
    this.rooms = rooms
    this.ambient = gain(ctx, 0)
    this.ambient.connect(this.master)
    this.send = gain(ctx)
    this.hp = filter(ctx, 'highpass', 25)
    this.lp = filter(ctx, 'lowpass', 11000, v['world.q'])
    this.low = filter(ctx, 'lowshelf', 250)
    this.high = filter(ctx, 'highshelf', 4000)
    this.sendLP = filter(ctx, 'lowpass', 11000)
    this.sendLP.connect(room)
    const musicLP = filter(ctx, 'lowpass', 20000, 0.6)
    this.hp.connect(this.lp).connect(this.low).connect(this.high).connect(musicLP)
    this.hiss = tape(ctx, project, this.ambient, musicLP, this.send, this.sendLP, this.noise)
    this.hiss.connect(this.lp)
    this.ui = gain(ctx, v['master.ui'])
    this.fx = gain(ctx, v['master.fx'])
    this.uiLevel = level(ctx, 512)
    this.ui.connect(this.uiLevel.node)
    this.ui.connect(this.master)
    this.fx.connect(this.master)
    this.strips = {}
    for (const name of lanes) {
      const input = gain(ctx, v['strip.' + name])
      const position = pan(ctx, v['pan.' + name])
      position.channelCountMode = 'explicit'
      const meter = level(ctx)
      const output = name === 'hum' ? this.hp : ui.includes(name) ? this.ui : this.fx
      input.connect(position).connect(output)
      position.connect(meter.node)
      position.connect(gain(ctx, v['send.' + name])).connect(name === 'hum' ? this.send : room)
      this.strips[name] = { input, position, meter }
    }
    this.tracks = {}
    for (const stem of stems) this.tracks[stem] = this.track(stem)
    this.clothTouch = gain(ctx, 0)
    this.clothTouch.connect(this.strips.cloth.input)
    this.air = pan(ctx)
    this.air.connect(this.strips.air.input)
    this.part = gain(ctx)
    this.particleGain = gain(ctx, 0)
    this.part
      .connect(filter(ctx, 'lowpass', v['part.tone'], v['part.res']))
      .connect(this.particleGain)
      .connect(this.strips.particles.input)
    this.buildAmbience()
    this.echo(project.harmony.tempo)
  }

  track(id) {
    const { ctx, values: v } = this
    const input = gain(ctx),
      meter = level(ctx)
    const pos = pan(ctx, v['ins.' + id + '.pan']),
      volume = gain(ctx, 0)
    const play = filter(ctx, 'lowpass', ctx.sampleRate / 2, 0)
    const shelf = filter(ctx, 'highshelf', 1400)
    const low = filter(ctx, 'lowpass', v['ins.' + id + '.lp'])
    const settings = take(v, 'eq.' + id)
    input
      .connect(filter(ctx, 'lowshelf', 180, 0.7, settings.low))
      .connect(filter(ctx, 'peaking', settings.midF, 0.9, settings.mid))
      .connect(filter(ctx, 'highshelf', 6000, 0.7, settings.high))
      .connect(filter(ctx, 'highpass', v['ins.' + id + '.hp']))
      .connect(low)
      .connect(play)
      .connect(shelf)
      .connect(new DynamicsCompressorNode(ctx, { threshold: 0, ratio: 1, knee: 8, attack: 0.01, release: 0.2 }))
      .connect(volume)
      .connect(pos)
      .connect(this.hp)
    pos.connect(meter.node)
    pos.connect(gain(ctx, v['send.' + id])).connect(this.send)
    return { input, meter, pos, volume, low, play, shelf }
  }

  buildAmbience() {
    const { ctx, values: v } = this
    const wind = source(ctx, this.noise, true)
    const air = filter(ctx, 'bandpass', v['air.bp'], v['air.bpQ'])
    this.airCut = filter(ctx, 'lowpass', v['air.lp'], 0.7)
    this.airLevel = gain(ctx, 0)
    wind.connect(air).connect(this.airCut).connect(this.airLevel).connect(this.air)
    this.swish = filter(ctx, 'bandpass', v['swish.freq'], v['swish.q'])
    this.sweep = gain(ctx, 0)
    wind.connect(this.swish).connect(this.sweep).connect(this.airLevel)
    wind.start()
    for (const [delta, detune] of [
      [0, 0],
      [7, 4],
    ]) {
      const osc = new OscillatorNode(ctx, { frequency: hz(v['air.note'] + delta), detune })
      osc.connect(gain(ctx, v['air.tone'])).connect(this.airCut)
      osc.start()
    }
    this.scroll = filter(ctx, 'bandpass', v['scroll.freq'], v['scroll.q'])
    this.scrollLevel = gain(ctx, 0)
    this.gust = gain(ctx)
    const breeze = source(ctx, this.noise, true)
    breeze.connect(this.scroll).connect(this.scrollLevel).connect(this.gust).connect(this.strips.scroll.input)
    breeze.start(0, 1.3)
    this.rustle = filter(
      ctx,
      ['bandpass', 'lowpass', 'highpass'][v['rustle.ftype']],
      v['rustle.freq'],
      v['rustle.q'],
    )
    this.rustleLevel = gain(ctx, 0)
    this.rustle.connect(this.rustleLevel).connect(this.strips.cloth.input)
    const lfo = new OscillatorNode(ctx, { frequency: v['rustle.lfoRate'] })
    lfo.connect(gain(ctx, v['rustle.lfoAmt'] * 1200)).connect(this.rustle.detune)
    lfo.start()
    this.hum = gain(ctx, 0)
    this.hum.connect(this.strips.hum.input)
    const body = filter(ctx, 'lowpass', v['hum.cutoff'], 1)
    body.connect(this.hum)
    for (let i = 0; i < 4; i++) {
      const osc = new OscillatorNode(ctx, { frequency: 100 * (i + 1) })
      osc.connect(gain(ctx, 0.5 * v['hum.harm'] ** i)).connect(body)
      osc.start()
    }
  }

  rustleSample(asset) {
    this.buffer = asset.buffer
    this.sampleGain = Math.min(16, 4 * asset.norm, rms(this.noise) / asset.rms) * this.values['rustle.slevel']
    this.restart()
  }

  restart() {
    const { ctx } = this
    if (!this.buffer) return
    const t = ctx.currentTime
    if (this.foley) {
      param(this.foley.amp.gain, 0, t, 0.01)
      this.foley.src.stop(t + 0.08)
    }
    const src = source(ctx, this.buffer, true),
      amp = gain(ctx, 0)
    param(amp.gain, this.sampleGain, t, 0.008)
    src.connect(amp).connect(this.rustle)
    src.start()
    this.foley = { amp, src }
  }

  echo(tempo) {
    const { ctx, values: v } = this
    const time = (60 / tempo) * 0.75
    this.throw = gain(ctx, 0)
    this.strips.notes.position.connect(this.throw)
    const left = new DelayNode(ctx, { maxDelayTime: 2, delayTime: time })
    const right = new DelayNode(ctx, { maxDelayTime: 2, delayTime: time })
    const returns = gain(ctx, 0.9)
    this.throw
      .connect(filter(ctx, 'highpass', 280, 1))
      .connect(left)
      .connect(right)
      .connect(filter(ctx, 'lowpass', 5000, 1))
      .connect(gain(ctx, v['fplay.throwFb']))
      .connect(left)
    left.connect(pan(ctx, -0.85)).connect(returns)
    right.connect(pan(ctx, 0.85)).connect(returns)
    returns.connect(this.master)
  }

  set(target, value, tau = 0.03) {
    const old = this.last.get(target)
    if (old !== undefined && Math.abs(value - old) < Math.max(0.00001, Math.abs(value) * 0.0005)) return
    this.last.set(target, value)
    param(target, value, this.ctx.currentTime, tau)
  }

  apply() {
    const v = this.values
    const set = this.set.bind(this)
    const nyquist = this.ctx.sampleRate * 0.5
    set(this.ambient.gain, v['world.amb'])
    set(this.hp.frequency, v['world.hp'])
    set(this.lp.frequency, v['world.lp'])
    set(this.low.gain, v['world.low'])
    set(this.high.gain, v['world.high'])
    set(this.rooms[0].gain, Math.cos(0.5 * Math.PI * v['world.room']), 0.08)
    set(this.rooms[1].gain, Math.sin(0.5 * Math.PI * v['world.room']), 0.08)
    set(this.send.gain, v['world.send'])
    set(this.sendLP.frequency, Math.min(v['world.lp'], v['tape.tone'], 20000))
    let max = 0
    for (const [i, id] of stems.entries()) {
      const track = this.tracks[id]
      const volume = v['world.l' + i]
      set(track.volume.gain, volume)
      set(track.pos.pan, v['ins.' + id + '.pan'])
      const cutoff = v['ins.' + id + '.lp']
      const affected = id === 'pad' || id === 'bells'
      set(track.low.frequency, affected ? cutoff * (nyquist / cutoff) ** this.footer : cutoff)
      max = Math.max(max, clamp(volume / (this.project.values['world.l' + i] || 1)))
    }
    set(this.hiss.gain, 0.012 * v['tape.hiss'] * max, 0.25)
    for (const id of lanes) {
      set(this.strips[id].input.gain, v['strip.' + id])
      set(this.strips[id].position.pan, v['pan.' + id])
    }
    set(this.air.pan, v['air.pan'])
    set(this.airCut.frequency, v['air.lp'])
    set(this.airLevel.gain, v['air.gain'])
    set(this.swish.frequency, v['swish.freq'])
    set(this.sweep.gain, v['swish.gain'])
    set(this.rustle.frequency, v['rustle.freq'])
    set(this.rustle.Q, v['rustle.q'])
    set(this.rustleLevel.gain, v['rustle.gain'])
    set(this.scroll.frequency, v['scroll.freq'])
    set(this.scrollLevel.gain, v['scroll.gain'])
    set(this.particleGain.gain, v['part.level'])
    set(this.hum.gain, v['hum.gain'])
  }

  levels() {
    const levels = {},
      peaks = {}
    const output = this.power.gain.value * this.values['master.volume']
    for (const [key, { meter }] of Object.entries({ ...this.strips, ...this.tracks })) {
      const multiplier =
        stems.includes(key) || key === 'hum'
          ? this.ambient.gain.value
          : ui.includes(key)
            ? this.ui.gain.value
            : this.fx.gain.value
      ;[levels[key], peaks[key]] = meter.read(output * multiplier)
    }
    ;[levels.master, peaks.master] = this.analyser.read()
    return { levels, peaks }
  }
}
