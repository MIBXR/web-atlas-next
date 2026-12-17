import { $, clamp, coarse, html, notify, preference, query, reduced, request, state } from '../shared.js'
import { wave } from '../waves.js'
import { magnet } from '../interaction.js'
import { Mixer, lanes } from './mixer.js'
import { Banks } from './banks.js'
import { Score, idle, names, stems } from './score.js'
import { SoundWorld } from './world.js'
import { param } from './synth.js'

const power = $('#power')
const pointer = {
  x: 0,
  y: 0,
  u: 0.5,
  v: 0.5,
  moved: 0,
  speed: 0,
  button: null,
  inside: false,
  cloth: false,
  hold: 0,
}
const listeners = new Set()
let project, ctx, mixer, banks, score, world
let requested = false,
  started = false,
  ready = false,
  engaged = false,
  preparing
let completion = 0,
  onProgress = () => {}
let lastTime = 0,
  mutedUntil = 0,
  launchTime = 0,
  progress = 0

function emit(detail) {
  for (const send of listeners) send({ ...detail, x: pointer.x, y: pointer.y })
}

function refresh(on) {
  started = on
  window.soundOn = on
  if (banks) banks.enabled = on
  power.dataset.on = String(on)
  power.setAttribute('aria-label', on ? 'Mute' : 'Unmute')
  $('#sound-status').textContent = on ? 'Sound on' : 'Sound off'
  notify('sound', { on })
}

function report(value) {
  progress = value
  if (!requested || started) return
  power.toggleAttribute('data-loading', value !== null)
  if (value !== null) power.setAttribute('aria-label', 'Sound loading')
  power.style.setProperty('--progress', value ?? 1)
  if (value !== null) $('#sound-status').textContent = 'Sound loading'
  notify('sound-loading', { progress: value })
}

function monitor(now) {
  const dt = clamp((now - lastTime) / 1000, 0.001, 0.1)
  lastTime = now
  if (!started) return
  world.update(now, dt, pointer)
  requestAnimationFrame(monitor)
}

function update(value) {
  completion = Math.max(value, completion)
  onProgress(completion)
}

async function render() {
  project = await request('assets/sound.json')
  mixer = new Mixer(ctx, project)
  score = new Score(project, ctx, mixer, emit)
  banks = new Banks(project, ctx, mixer, score, emit)
  world = new SoundWorld(project, mixer, score, banks, emit)
  update(0.06)
  await score.prepare(1, (p) => report(0.08 + 0.92 * p))
  await score.switchTo(1)
  await banks.build('intro')
  ready = true
  update(0.125)
  if (requested) await enable()
  if (coarse) {
    const time = performance.now()
    while (state.intro < 0.999 && performance.now() - time < 9000)
      await new Promise((done) => setTimeout(done, 150))
  }
  await banks.prepare((p) => update(0.125 + 0.8 * p))
  for (const part of [2, 3, 4]) {
    await idle()
    await score.prepare(part)
    update(0.925 + 0.025 * (part - 1))
  }
  update(1)
}

function prepare() {
  if (preparing) return preparing
  ctx = new AudioContext({ latencyHint: 'interactive' })
  if (ctx.sampleRate > 48000) {
    ctx.close()
    ctx = new AudioContext({ latencyHint: 'interactive', sampleRate: 48000 })
  }
  if (!requested) ctx.suspend()
  power.setAttribute('aria-busy', 'true')
  preparing = render()
    .catch((error) => {
      console.warn('Sound preparation failed', error)
      update(1)
      if (!ready) {
        ctx.close()
        preparing = null
        requested = false
        delete power.dataset.loading
        $('#sound-status').textContent = 'Could not start audio'
        notify('sound-loading', { progress: null })
      }
    })
    .finally(() => power.removeAttribute('aria-busy'))
  return preparing
}

async function enable() {
  if (started) return
  requested = true
  if (!ctx || !preparing) prepare()
  const running = ctx.state === 'running' ? Promise.resolve() : ctx.resume()
  if (!ready) {
    report(progress)
    return
  }
  await running
  if (started || !requested) return
  report(null)
  const t = ctx.currentTime
  mixer.power.gain.cancelScheduledValues(t)
  param(mixer.power.gain, 1, t, 0.12)
  preference('sound-on', true)
  refresh(true)
  lastTime = performance.now()
  if (launchTime) world.started = launchTime
  monitor(lastTime)
}

function silence(remember = true) {
  requested = false
  if (remember) preference('sound-on', false)
  if (!started || !ctx) return
  refresh(false)
  param(mixer.power.gain, 0, ctx.currentTime, 0.08)
  mutedUntil = performance.now() + 450
  setTimeout(() => {
    if (!started && performance.now() + 2 >= mutedUntil) ctx.suspend()
  }, 450)
}

function controls() {
  $('.snd-inner').innerHTML = '<span><em>Un</em>mute</span>'
  const icon = wave($('.snd-line'), 'sound')
  magnet($('.snd-copy'), undefined, {
    surface: $('.snd-move'),
    label: $('.snd-inner'),
    strength: 0.75,
    glass: false,
  })
  let over = false,
    active = false,
    timer,
    previous = 0
  function rms(now) {
    if (!started) return
    if (now - previous > 31) {
      previous = now
      icon.drive.level = 0.6 + 0.4 * clamp(7 * mixer.analyser.read()[0])
    }
    requestAnimationFrame(rms)
  }
  function remind() {
    clearTimeout(timer)
    if (started || over || reduced.matches) return
    timer = setTimeout(
      () => {
        if (!document.hidden) icon.flick(0.25)
        remind()
      },
      3200 + 4200 * Math.random(),
    )
  }
  function status() {
    if (!started) icon.drive.level = 0.3
    icon.activate(started || over, active ? 1 : 0.3)
    active = started
    remind()
  }
  power.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') {
      over = true
      status()
    }
  })
  power.addEventListener('pointerleave', () => {
    over = false
    status()
  })
  power.addEventListener('click', () => (started ? silence() : enable()))
  window.addEventListener('orchestrated:sound', () => {
    if (!started) over = false
    else requestAnimationFrame(rms)
    status()
  })
  document.addEventListener('keydown', (e) => {
    if (
      e.key.toLowerCase() !== 'm' ||
      e.repeat ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      state.modal === 'reel' ||
      e.target.closest?.('input,textarea,select,[contenteditable]')
    )
      return
    if (started) silence()
    else enable()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) ctx?.suspend()
    else if (started) ctx.resume()
  })
  if (!coarse && !state.lite && preference('sound-on') !== '0') {
    const activation = new AbortController()
    const startOnGesture = (event) => {
      if (!event.isTrusted) return
      if (event.target.closest?.('#power') || preference('sound-on') === '0' || state.lite) {
        activation.abort()
        return
      }
      enable()
    }
    for (const event of ['pointerdown', 'touchend']) {
      window.addEventListener(event, startOnGesture, {
        capture: true,
        passive: true,
        signal: activation.signal,
      })
    }
    window.addEventListener(
      'orchestrated:sound',
      (e) => {
        if (e.detail.on) activation.abort()
      },
      { signal: activation.signal },
    )
  }
  window.addEventListener('orchestrated:sound-quiet', () => silence(false))
  window.addEventListener('orchestrated:sound-enable', enable)
  window.addEventListener('orchestrated:moment', (e) => {
    const name = e.detail.id
    if (name === 'intro') launchTime = performance.now()
    world?.cue(name)
  })
  refresh(false)
}

function input() {
  const position = (el) => {
    if (!el) return 0
    const r = el.getBoundingClientRect()
    return clamp((2 * (r.x + r.width / 2)) / innerWidth - 1, -1, 1) * 0.75
  }
  const play = (name, x, opts) => {
    if (started) banks.trigger(name, x, opts)
  }
  const cloth = '[data-frame],[data-sound-cloth]'
  let hovered, touch
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return
      const now = performance.now()
      const dt = Math.max(1, now - pointer.moved)
      const distance = Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y)
      pointer.speed = pointer.moved ? 0.75 * pointer.speed + (250 * distance) / dt : 0
      Object.assign(pointer, {
        x: e.clientX,
        y: e.clientY,
        u: clamp(e.clientX / innerWidth),
        v: clamp(e.clientY / innerHeight),
        inside: !e.target.closest('[data-sound-slot]'),
        moved: now,
      })
    },
    { passive: true },
  )
  html.addEventListener('pointerleave', () => {
    pointer.inside = false
  })
  const leave = () => {
    if (engaged) play('hoverOut', position(pointer.button), { label: 'hover-out' })
    pointer.button = null
    engaged = false
  }
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return
    const target = e.target.closest('button,a[href],[role="button"],[data-sound-hover]')
    const button = target?.matches('[data-logo-hit]') ? null : target
    if (pointer.button !== button) {
      leave()
      pointer.button = button
      const idle =
        performance.now() - pointer.moved > 120 &&
        Math.abs(pointer.x - e.clientX) < 0.5 &&
        Math.abs(pointer.y - e.clientY) < 0.5
      engaged = !!button && state.intro >= 1 && !idle
      if (engaged) play('hover', position(button))
    }
    const panel = e.target.closest(cloth)
    if (panel && panel !== hovered) {
      hovered = panel
      pointer.cloth = true
      if (world) world.clothTouch = 1
      play('cloth', position(panel))
    }
  })
  document.addEventListener('pointerout', (e) => {
    if (pointer.button && !pointer.button.contains(e.relatedTarget)) leave()
    if (hovered && !hovered.contains(e.relatedTarget)) {
      hovered = null
      pointer.cloth = false
    }
  })
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType !== 'touch') return
      const el = e.target.closest(cloth)
      if (!el) return
      touch = { pointerId: e.pointerId, x: e.clientX, y: e.clientY, time: performance.now() }
      pointer.cloth = true
      pointer.speed = 0
      pointer.moved = performance.now()
      pointer.hold = pointer.moved + 500
      if (world) world.clothTouch = 1
      play('cloth', position(el), { force: true, gain: project?.values['cloth.tap'], label: 'cloth tap' })
    },
    { passive: true },
  )
  function stroke(contact, minimum) {
    const time = performance.now(),
      dt = time - touch.time
    if (dt < minimum) return
    const distance = Math.hypot(contact.clientX - touch.x, contact.clientY - touch.y)
    pointer.speed =
      0.75 * pointer.speed + (250 * distance * (project?.values['rustle.touch'] ?? 2.5)) / Math.max(1, dt)
    pointer.moved = time
    touch.x = contact.clientX
    touch.y = contact.clientY
    touch.time = time
  }
  window.addEventListener(
    'pointermove',
    (e) => {
      if (touch?.pointerId === e.pointerId) stroke(e, 0)
    },
    { passive: true },
  )
  window.addEventListener(
    'touchmove',
    (e) => {
      if (touch && e.touches[0]) stroke(e.touches[0], 4)
    },
    { capture: true, passive: true },
  )
  for (const event of ['pointercancel', 'pointerup'])
    window.addEventListener(event, (e) => {
      if (touch?.pointerId === e.pointerId) {
        touch = null
        pointer.cloth = false
      }
    })
  window.addEventListener('orchestrated:copied', () => play('confirm', position(pointer.button)))
  window.addEventListener('orchestrated:ui-sound', ({ detail }) =>
    play(detail.sound, clamp(2 * detail.x - 1, -1, 1) * 0.75),
  )
}

function read() {
  const info = {
    ready,
    on: started,
    place: world?.zone || 'hero',
    part: score?.target || 1,
    cursor: { ...pointer, button: !!pointer.button },
    levels: {},
    peaks: {},
    routes: [],
    src: world?.src || {},
    string: { gain: 0, notes: [] },
    footer: world?.footer || { w: 0, open: 0 },
    pull: world?.pull || 0,
    off: ['hum'],
  }
  if (!ready) return info
  const { chord, notes, key, beat } = score.location()
  const routes = project.routes
    .filter((r) => r.on)
    .map((r) => ({ ...r, srcValue: world.src[r.src], value: mixer.values[r.dst] }))
  return {
    ...info,
    ...mixer.levels(),
    routes,
    chord: names[chord.root] + chord.q + '*',
    chordNotes: notes,
    key: names[key],
    scale: 'Minor',
    tempo: project.harmony.tempo,
    beats: score.length / score.beat,
    beat,
    string: { gain: world.strings.output.gain.value, notes: world.strings.notes },
    air: { lp: mixer.values['air.lp'], pan: mixer.values['air.pan'] },
  }
}

export function sound() {
  controls()
  input()
  const viz = {
    read,
    on(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    lanes: () => [...stems, ...lanes.filter((n) => n !== 'hum')],
    spectrum(bytes) {
      mixer?.analyser.node.getByteFrequencyData(bytes)
    },
    sampleRate: () => ctx?.sampleRate ?? 48000,
    time: () => ctx?.currentTime ?? 0,
    filter(name, hz, response) {
      if (!ready) return
      const b = name === 'pull' ? mixer.pull : mixer.tracks.pad.play
      b.getFrequencyResponse(hz, response, new Float32Array(response.length))
      return { hz: b.frequency.value, q: b.Q.value }
    },
  }
  window.__orchestratedSound = { viz }
  if (query.has('soundviz')) import('./monitor.js').then((module) => module.monitor(viz))
  return {
    prepare(reportProgress) {
      if (coarse || state.lite) return reportProgress(1)
      onProgress = reportProgress
      onProgress(completion)
      return prepare()
    },
    async wait() {
      if (requested && !started)
        await Promise.race([
          new Promise((done) => window.addEventListener('orchestrated:sound', done, { once: true })),
          new Promise((done) => setTimeout(done, 8000)),
        ])
    },
  }
}
