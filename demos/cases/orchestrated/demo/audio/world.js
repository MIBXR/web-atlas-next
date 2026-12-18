import { $, clamp, damp, mix, smooth, state, unit } from '../shared.js'
import { stems } from './score.js'
import { Arpeggio, Sparks, Strings, whoosh } from './gestures.js'

const logTargets = new Set(['air.lp', 'swish.freq', 'scroll.freq', 'rustle.q', 'ins.pad.lp'])
const ranges = {
  'pan.particles': [-1, 1],
  'rustle.gain': [0, 1.5],
  'cloth.gain': [0, 1],
  'pan.cloth': [-1, 1],
  'part.level': [0, 1.5],
  'ins.pad.pan': [-1, 1],
}
const arc = (t) => Math.sin(Math.PI * 0.5 * clamp(t))
const logMix = (a, b, t) => a * (b / a) ** t
const curves = { lin: (t) => t, in: (t) => t * t, out: (t) => t * (2 - t), smooth: (t) => t * t * (3 - 2 * t) }

function modulate(routes, values, signals) {
  for (const r of routes) {
    if (!r.on) continue
    const u = curves[r.curve](unit(r.inMin, r.inMax, signals[r.src]))
    const key = r.dst
    if (r.mode === 'set') values[key] = (logTargets.has(key) ? logMix : mix)(r.outMin, r.outMax, u)
    if (r.mode === 'mul') values[key] *= mix(r.outMin, r.outMax, u)
    if (r.mode === 'mod') {
      const [a, b] = ranges[key]
      values[key] = mix(a, b, clamp(unit(a, b, values[key]) + r.amount * u))
    }
  }
}

export class SoundWorld {
  constructor(project, mixer, score, banks, emit) {
    this.project = project
    this.mixer = mixer
    this.score = score
    this.banks = banks
    this.emit = emit
    this.sparks = new Sparks(mixer, score, emit)
    this.strings = new Strings(mixer, score, emit)
    this.keyboard = new Arpeggio(mixer, score, emit)
    this.src = {
      light: 0,
      scrollSpeed: 0,
      cursorX: 0.5,
      cursorY: 0.5,
      cursorSpeed: 0,
      cursorIn: 0,
      hover: 0,
      logo: 0,
      clothIn: 0,
      uiLevel: 0,
      lfo1: 0,
      lfo2: 0,
      credits: 0,
      reel: 0,
      dispersed: 0,
    }
    this.zone = 'hero'
    this.siteZone = 'hero'
    this.footer = { w: 0, zone: 0, open: 0, bottom: 0, velocity: 0, throw: 0 }
    this.overlay = 'credits'
    this.layers = [1, 1, 1, 1]
    this.overlayMix = this.contact = this.footerIn = this.pull = this.burst = this.speed = 0
    this.gate = this.cloth = this.clothTouch = this.quiet = this.scrollVelocity = 0
    this.phase = this.slow = this.next = this.previous = 0
    this.drift = Math.random() * 100
    this.lastRead = -Infinity
    this.logo = state.logo
    this.dispersed = state.dispersed
    this.armed = false
  }

  cue(name) {
    if (name === 'intro') this.started = performance.now()
    if (name === 'caseOut' && this.pull > 0.003) this.release = { from: this.pull, elapsed: 0 }
    this.banks.trigger(name)
  }

  transitions(now, pointer) {
    if (this.dispersed !== state.dispersed) {
      this.dispersed = state.dispersed
      whoosh(this.mixer, this.dispersed ? 1 : -1, this.emit)
      this.cue(this.dispersed ? 'disperse' : 'gather')
      if (this.dispersed) this.sparks.burst = this.project.values['part.burst']
    }
    if (this.logo !== state.logo) {
      this.logo = state.logo
      if (state.logo) {
        this.armed = state.intro >= 1 && now - pointer.moved < 250
        if (this.armed) this.banks.trigger('logo', -0.6)
      } else if (this.armed) {
        this.armed = false
        const v = this.project.values
        this.banks.trigger('logo', -0.6, {
          label: 'logo leave',
          repeat: true,
          force: true,
          gain: v['logo.outGain'],
          shift: v['logo.outCents'],
        })
      }
    }
    if (this.modal !== state.modal) {
      if (this.modal === 'credits' || this.modal === 'reel') this.cue(this.modal + 'Out')
      this.modal = state.modal
      if (this.modal === 'credits' || this.modal === 'reel') this.cue(this.modal + 'In')
    }
  }

  observe(now, dt, pointer) {
    const s = this.src,
      p = this.project.values
    const light = state.intro * (1 - state.scroll) * (1 - 0.35 * state.reel)
    const opening = this.started
      ? arc(((now - this.started) * 0.001 - p['intro.musicAt']) / p['intro.musicFade'])
      : 0
    this.gate = Math.max(state.intro, opening)
    s.light =
      state.intro < 1 ? Math.max(light, opening * (state.intro > 0.01 ? light / state.intro : 1)) : light
    const engine = window.caseLenis ?? window.lenis
    if (this.engine === engine && this.lastTime && now - this.lastTime < 500) {
      const delta = Math.abs(engine.scroll - this.y)
      const seconds = (now - this.lastTime) / 1000
      const rate = delta > innerHeight * 1.2 ? 0 : Math.min(delta / Math.max(0.001, seconds), 15000)
      this.scrollVelocity = damp(this.scrollVelocity, rate, seconds, 0.08)
    }
    this.lastTime = now
    this.engine = engine
    this.y = engine.scroll
    if (now - this.lastRead > 150) {
      this.lastRead = now
      const h = innerHeight
      this.siteZone =
        light > 0.5
          ? 'hero'
          : $('#together').getBoundingClientRect().top < h / 2
            ? 'contact'
            : $('#work').getBoundingClientRect().top < h / 2
              ? 'cases'
              : 'about'
      this.footerIn = clamp((2 * (h - $('[data-sound-footer-play]').getBoundingClientRect().top)) / h)
    }
    this.zone = state.modal ?? this.siteZone
    this.score.follow(this.zone)
    this.contact = damp(this.contact, +(this.siteZone === 'contact'), dt, p['scene.fade'] / 3)
    this.overlayMix = damp(this.overlayMix, +!!state.modal, dt, p['scene.fade'] / 3)
    if (state.modal) this.overlay = state.modal
    s.scrollPos = window.lenis.progress
    s.scrollSpeed = clamp(this.scrollVelocity / p['env.scrollFull'])
    if (now - pointer.moved > 50) pointer.speed *= Math.exp(-dt * 6)
    s.cursorX = pointer.u
    s.cursorY = pointer.v
    s.cursorSpeed = clamp(pointer.speed / p['env.cursorFull'])
    s.cursorIn = damp(s.cursorIn, +pointer.inside, dt, p['env.cursorAtk'] * (pointer.inside ? 1 : 2))
    s.clothIn = damp(s.clothIn, +pointer.cloth, dt, p['env.cursorAtk'] * (pointer.cloth ? 1 : 2))
    s.hover = damp(s.hover, +!!pointer.button, dt, pointer.button ? p['env.hoverAtk'] : p['env.hoverRel'])
    s.logo = state.hover
    const activity = clamp((20 * Math.log10(this.mixer.uiLevel.read()[0] + 1e-9) + 54) / 40)
    s.uiLevel = damp(s.uiLevel, activity, dt, activity > s.uiLevel ? 0.015 : p['env.level'])
    this.phase = (this.phase + dt * p['lfo1.rate']) % 1
    this.slow += dt * p['lfo2.rate']
    if (this.slow >= 1) {
      this.slow -= 1
      this.previous = this.next
      this.next = Math.random()
    }
    s.lfo1 = 0.5 - 0.5 * Math.cos(2 * Math.PI * this.phase)
    s.lfo2 = mix(this.previous, this.next, smooth(0, 1, this.slow))
    s.credits = damp(s.credits, +(state.modal === 'credits'), dt, 0.5)
    s.reel = damp(s.reel, +(state.modal === 'reel'), dt, 0.5)
    s.dispersed = damp(s.dispersed, +state.dispersed, dt, state.dispersed ? 0.25 : 0.6)
  }

  blend(dt) {
    const {
      project: { values: p, routes, arrange },
      src: s,
      mixer,
    } = this
    const v = mixer.values
    Object.assign(v, p)
    const at = (name, key) => p['scene.' + name + '.' + key]
    for (const key of ['room', 'low', 'high', 'send', 'hp', 'lp']) {
      const log = key === 'lp' || key === 'hp'
      const m = log ? logMix : mix
      const bottom = m(at('content', key), at('footer', key), this.contact)
      let base = m(bottom, at('hero', key), log ? s.light ** 2 : s.light)
      if (key === 'lp')
        base = logMix(base, Math.max(base, mixer.ctx.sampleRate * 0.5), this.footer.w * this.footer.open)
      v['world.' + key] = m(base, at(this.overlay, key), this.overlayMix)
    }
    modulate(routes, v, s)
    const part = arrange.parts[arrange.zoneParts[this.zone] - 1]
    stems.forEach((id, i) => {
      const key = 'l' + i
      const present = +!!part[id]
      this.layers[i] = damp(this.layers[i], present, dt, p['arr.fade'] / 3)
      const ratio = arc(unit(p['win.' + id + '.a'], p['win.' + id + '.b'], s.light))
      const content = mix(at('content', key), at('footer', key), this.contact)
      const dry = mix(content, at('hero', key), ratio)
      v['world.' + key] *= p['mute.' + id]
        ? 0
        : this.layers[i] * mix(dry, at(this.overlay, key), this.overlayMix)
    })
    for (const [channel, level] of [
      ['part', 'part.level'],
      ['air', 'strip.air'],
    ]) {
      const value = (name) => p[channel + '.scene.' + name]
      const dark = mix(value('content'), value('footer'), this.contact)
      v[level] *= mix(mix(dark, value('hero'), s.light), value(this.overlay), this.overlayMix)
    }
    v['world.amb'] *= this.gate
    v['world.send'] *= v['world.amb'] * p['world.send']
  }

  movement(now, dt, pointer) {
    const { src: s, mixer } = this,
      v = mixer.values
    const moving = !!((pointer.cloth && now - pointer.moved < 90) || now < pointer.hold)
    this.cloth = damp(this.cloth, +moving, dt, moving ? 0.02 : v['rustle.stop'] / 3)
    this.clothTouch = damp(this.clothTouch, +moving, dt, moving ? 0.01 : v['cloth.fade'] / 3)
    mixer.set(mixer.clothTouch.gain, this.clothTouch, 0.012)
    v['rustle.gain'] *= s.clothIn * this.cloth * s.cursorSpeed ** v['rustle.curve']
    v['rustle.freq'] *= 1 + s.cursorSpeed * v['rustle.bright']
    if (s.clothIn * s.cursorSpeed > 0.03) {
      if (this.quiet > 0.15 && v['rustle.restart']) mixer.restart()
      this.quiet = 0
    } else if (s.clothIn * s.cursorSpeed < 0.005) this.quiet += dt
    const old = this.speed
    this.speed = damp(this.speed, Math.min(4, this.scrollVelocity / v['env.scrollFull']), dt, 0.06)
    this.burst = Math.min(
      1.5,
      this.burst * Math.exp(-dt / v['scroll.gustTime']) + Math.max(0, this.speed - old),
    )
    this.drift += dt * v['scroll.driftRate']
    const t = this.drift * Math.PI * 2
    const drift = 0.5 * Math.sin(t) + 0.3 * Math.sin(1.618 * t + 1.3) + 0.2 * Math.sin(2.71 * t + 4.1)
    mixer.set(mixer.scroll.detune, 1200 * (v['scroll.drift'] * drift + v['scroll.gust'] * clamp(this.burst)))
    mixer.set(mixer.gust.gain, 1 + 0.5 * clamp(this.burst))
  }

  filters(dt, pointer) {
    const { mixer, src: s, footer: f } = this,
      v = mixer.values
    const top = mixer.ctx.sampleRate / 2
    if (this.release) {
      this.release.elapsed += dt
      const ratio = unit(v['pull.openDelay'], v['pull.openDelay'] + v['pull.openTime'], this.release.elapsed)
      this.pull = this.release.from * (1 - smooth(0, 1, ratio))
      if (ratio >= 1) this.release = null
    } else
      this.pull = damp(this.pull, v['pull.amount'] * state.casePull ** v['pull.curve'], dt, v['pull.follow'])
    mixer.set(mixer.pull.frequency, logMix(top, v['pull.closed'], this.pull), 0.015)
    mixer.set(mixer.pull.Q, v['pull.res'] * clamp(3 * this.pull))
    f.bottom = damp(f.bottom, this.footerIn, dt, 0.3)
    const available = Math.min(this.contact, f.bottom) * s.cursorIn
    f.zone = damp(f.zone, available, dt, 0.25)
    f.w = mixer.footer = f.zone
    if (f.w > 0.0005)
      f.open = damp(f.open, clamp(1 - pointer.v + v['fplay.speed'] * s.cursorSpeed), dt, v['fplay.smooth'])
    const pitch = logMix(v['fplay.closed'], v['fplay.open'], f.open)
    const frequency = logMix(top, pitch, f.w)
    const boost = v['fplay.bright'] * f.w * f.open * (0.5 + 0.5 * pointer.u)
    const resonance =
      v['fplay.res'] * f.w * clamp(Math.log(pitch / 150) / Math.log(500 / 150)) * (0.1 + 0.9 * pointer.u)
    for (const id of ['pad', 'bells']) {
      const track = mixer.tracks[id]
      mixer.set(track.play.frequency, frequency, 0.02)
      mixer.set(track.play.Q, resonance, 0.05)
      mixer.set(track.shelf.gain, boost)
    }
    mixer.set(mixer.masterPan.pan, (2 * pointer.u - 1) * v['fplay.pan'] * f.zone, 0.06)
    f.velocity = damp(f.velocity, pointer.speed, dt, 0.08)
    f.throw =
      f.zone > 0.05 && f.velocity / v['env.cursorFull'] > v['fplay.throwAt']
        ? clamp(f.throw + dt * 20)
        : f.throw * Math.exp(-dt / 0.18)
    mixer.set(mixer.throw.gain, v['fplay.throw'] * f.throw * f.zone, 0.02)
    this.keyboard.update(dt, s, f.zone)
  }

  update(now, dt, pointer) {
    this.transitions(now, pointer)
    this.observe(now, dt, pointer)
    this.blend(dt)
    this.movement(now, dt, pointer)
    this.filters(dt, pointer)
    this.mixer.apply()
    this.sparks.update(dt, this.src)
    this.strings.update(dt, this.src)
  }
}
