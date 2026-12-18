import { clamp, damp, html, mix } from '../shared.js'
import { names, pitchClass } from './score.js'

const channels = [
  ['ground', 'Bass / vocals', '#f0a35e'],
  ['pad', 'Chords', '#6fcf97'],
  ['bells', 'Melody', '#a99bf0'],
  ['pulse', 'Drums', '#ec7f9a'],
  ['air', 'Air', '#8fb4ff'],
  ['particles', 'Particles', '#bfe3ff'],
  ['cloth', 'Cloth', '#e9b8a0'],
  ['buttons', 'Buttons', '#8fd3a6'],
  ['logo', 'Logo', '#c6bcff'],
  ['notes', 'Notes', '#ffd3a8'],
  ['scroll', 'Scroll air', '#7fd1c7'],
  ['whoosh', 'Whoosh', '#5fb8ad'],
  ['moments', 'Moments', '#f2c46d'],
]
const zones = {
  hero: 'Header',
  about: 'About',
  cases: 'Cases',
  contact: 'Footer',
  case: 'Case',
  credits: 'Credits',
  reel: 'Showreel',
}
const actions = {
  hover: 'Hover in',
  hoverOut: 'Hover out',
  confirm: 'Copied',
  logo: 'Logo in',
  'logo leave': 'Logo out',
  cloth: 'Cloth',
  'cloth tap': 'Cloth tap',
  intro: 'Intro',
  caseIn: 'Case open',
  caseOut: 'Case close',
  reelIn: 'Showreel open',
  reelOut: 'Showreel close',
  creditsIn: 'Credits open',
  creditsOut: 'Credits close',
  disperse: 'Particles away',
  gather: 'Particles back',
}
const meter = (v = 0) => clamp((20 * Math.log10(Math.max(0.000001, v)) + 66) / 56)
const db = (v = 0) =>
  meter(v) === 0
    ? '—'
    : Math.round(20 * Math.log10(v))
        .toString()
        .replace('-', '−')
const key = (m) => names[pitchClass(m)]
const tau = 2 * Math.PI
const cubic = (t) => 1 - (1 - clamp(t)) ** 3
const inputs = [
  ['X', 'cursorX', ['air', 'particles', 'cloth', 'pad']],
  ['Y', 'cursorY', ['air', 'cloth']],
  ['Speed', 'cursorSpeed', ['air', 'cloth', 'particles']],
  ['Scroll', 'scrollSpeed', ['scroll']],
]

function plot(canvas) {
  const ctx = canvas.getContext('2d')
  const r = canvas.getBoundingClientRect(),
    dpr = Math.min(devicePixelRatio, 2)
  canvas.width = Math.round(r.width * dpr)
  canvas.height = Math.round(r.height * dpr)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  return { ctx, w: r.width, h: r.height, left: r.left, top: r.top }
}

function circle(ctx, x, y, r, color, alpha = 1, fill = false) {
  ctx.beginPath()
  ctx.globalAlpha = clamp(alpha)
  ctx.arc(x, y, r, 0, tau)
  if (fill) {
    ctx.fillStyle = color
    ctx.fill()
  } else {
    ctx.strokeStyle = color
    ctx.stroke()
  }
  ctx.globalAlpha = 1
}

function spectrum(plot, data, viz, fft) {
  const { ctx, w, h } = plot
  ctx.clearRect(0, 0, w, h)
  if (!data.on || !w) return
  viz.spectrum(fft)
  const maximum = viz.sampleRate() / 2
  const high = Math.min(16000, 0.95 * maximum)
  const points = []
  for (let x = 0; x <= w; x += 2) {
    const hz = 40 * (high / 40) ** (x / w),
      index = (hz * fft.length) / maximum
    const sample = mix(fft[Math.floor(index)], fft[Math.ceil(index)], index % 1)
    points.push([x, h - 1 - (h - 2) * (sample / 255) ** 1.6, hz])
  }
  const fade = ctx.createLinearGradient(0, 0, 0, h)
  fade.addColorStop(0, '#ffffff29')
  fade.addColorStop(1, '#ffffff00')
  ctx.fillStyle = fade
  ctx.beginPath()
  ctx.moveTo(0, h)
  for (const [x, y] of points) ctx.lineTo(x, y)
  ctx.lineTo(w, h)
  ctx.fill()
  for (const [delta, ink] of [
    [-1, '#ff846e'],
    [1, '#6cbaff'],
    [0, '#fff'],
  ]) {
    ctx.beginPath()
    for (const [x, y] of points) ctx.lineTo(x + delta, y)
    ctx.strokeStyle = ink
    ctx.stroke()
  }
  for (const [name, active, color] of [
    ['footer', data.footer.w, '#f1bf8e'],
    ['pull', data.pull, '#9fb7e0'],
  ]) {
    if (active < 0.002) continue
    const frequencies = Float32Array.from(points, (p) => p[2])
    const gains = new Float32Array(points.length)
    const mode = viz.filter(name, frequencies, gains)
    if (!mode) continue
    ctx.beginPath()
    for (const [i, [x]] of points.entries())
      ctx.lineTo(x, h * clamp(0.4 - 0.3 * Math.log10(Math.max(0.001, gains[i]))))
    ctx.strokeStyle = color
    ctx.stroke()
    ctx.fillStyle = color
    ctx.font = '500 9px "Metro Sans"'
    ctx.fillText(
      (name === 'pull' ? 'SCROLL TO CLOSE' : 'FOOTER FILTER') + ' ' + Math.round(mode.hz) + ' Hz',
      4,
      10,
    )
  }
}

function paintLanes(plot, history, rows, marks, now, k) {
  const { ctx, w, h } = plot
  ctx.clearRect(0, 0, w, h)
  const x = (t) => w * (1 - (now - t) / 6000)
  for (const lane of rows.values()) {
    const y = lane.top
    ctx.fillStyle = '#ffffff0f'
    ctx.fillRect(0, y, w, 1)
    if (history.length < 2) continue
    const gradient = ctx.createLinearGradient(x(history[0].t), 0, w, 0)
    gradient.addColorStop(0, lane.color + '00')
    gradient.addColorStop(0.35, lane.color + '73')
    gradient.addColorStop(1, lane.color + 'f2')
    ctx.fillStyle = gradient
    const span = (sample) => Math.max(0.5, meter(sample.values[lane.id]) ** 1.25 * 8 * k)
    ctx.beginPath()
    for (const sample of history) ctx.lineTo(x(sample.t), y - span(sample))
    for (let i = history.length - 1; i >= 0; i--) ctx.lineTo(x(history[i].t), y + span(history[i]))
    ctx.closePath()
    ctx.fill()
  }
  let labelX = -Infinity
  for (const m of marks) {
    const pos = x(m.t)
    if (pos > w) continue
    const row = rows.get(m.lane)
    if (row) {
      const k0 = clamp(1 - (now - m.t) / 600)
      const y = row.top + (m.pitch === undefined ? 0 : (0.5 - m.pitch) * 14 * k)
      if (m.pitch === undefined) {
        ctx.fillStyle = row.color + 'ab'
        ctx.fillRect(pos, y - 8 * k, 1, 16 * k)
      }
      circle(
        ctx,
        pos,
        y,
        (m.pitch === undefined ? 1.5 + 3 * m.level + 2 * k0 : 0.9 + 1.4 * m.level + 1.2 * k0) * k,
        row.color,
        0.35 + 0.65 * k0,
        true,
      )
    } else {
      ctx.fillStyle = m.text ? '#ffffff55' : '#ffffff12'
      if (m.chord || !m.text) ctx.fillRect(pos, 0, 1, m.text ? h * 0.33 : h)
      else for (let j = 2 * k; j < h; j += 4 * k) ctx.fillRect(pos, j, 1, 2 * k)
      if (m.text && pos > labelX + 4 * k) {
        ctx.font = `500 ${9 * k}px "Metro Sans"`
        ctx.fillStyle = '#fffd'
        ctx.fillText(m.text, pos + 4 * k, 10 * k)
        labelX = pos + ctx.measureText(m.text).width + 4 * k
      }
    }
  }
}

function paintField(plot, boundary, traces, events, data, rows, now, scale) {
  const { ctx, w, h } = plot
  ctx.clearRect(0, 0, w, h)
  const x = boundary / 2,
    y = h * 0.46
  const p = data.cursor
  const level = meter(data.levels.air)
  const speed = clamp(3 * data.src.cursorSpeed)
  if (data.on && p.inside) {
    traces.push({ x: p.x, y: p.y, t: now, a: level })
    circle(ctx, p.x, p.y, (12 + 34 * speed) * scale, '#fff', 0.08 + 0.35 * speed)
    if (boundary < w)
      for (const id of ['air', 'particles', 'cloth', 'notes']) {
        const intensity = clamp((meter(data.levels[id]) - 0.08) * 1.6)
        if (intensity < 0.02) continue
        const lane = rows.get(id),
          end = boundary - 6 * scale
        ctx.strokeStyle = lane.color
        ctx.globalAlpha = intensity * 0.35
        ctx.beginPath()
        ctx.moveTo(p.x, p.y)
        ctx.quadraticCurveTo(mix(p.x, end, 0.6), p.y, end, lane.anchor)
        ctx.stroke()
        for (let i = 0; i < 3; i++) {
          const f = (now * (0.00035 + 0.0006 * intensity) + i / 3) % 1
          circle(
            ctx,
            mix(p.x, end, 1.2 * f - 0.2 * f * f),
            mix(p.y, lane.anchor, f * f),
            1.7 * scale,
            lane.color,
            intensity * 0.75,
            true,
          )
        }
      }
  }
  while (traces[0]?.t < now - 800) traces.shift()
  let distance = 0
  for (let i = 1; i < traces.length; i++) {
    const v = traces[i],
      u = traces[i - 1]
    const length = Math.hypot(u.x - v.x, u.y - v.y)
    if (!length) continue
    const decay = 1 - (now - v.t) / 800
    distance += length
    const frequency = 0.08 + 0.5 * clamp(Math.log((data.air?.lp || 200) / 200) / Math.log(80))
    const bend = Math.sin((distance * frequency) / scale - 0.014 * now) * (2 + 14 * v.a) * scale * decay
    v.tx = v.x + ((u.y - v.y) * bend) / length
    v.ty = v.y + ((v.x - u.x) * bend) / length
    ctx.globalAlpha = clamp(decay ** 1.4 * (0.22 + 0.78 * v.a))
    ctx.beginPath()
    ctx.moveTo(u.tx ?? u.x, u.ty ?? u.y)
    ctx.lineTo(v.tx, v.ty)
    ctx.strokeStyle = '#8fb4ff'
    ctx.lineWidth = 1.6 * scale
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  ctx.lineWidth = 1
  for (const ev of events) {
    const age = (now - ev.t) / ev.life
    if (age < 0 || age > 1) continue
    const fade = (1 - age) ** 2
    if (ev.kind === 'whoosh') {
      const phase = ev.direction > 0 ? cubic(age) : 1 - cubic(age)
      const turn = Math.sin(Math.PI * age)
      ctx.strokeStyle = rows.get('whoosh').color
      for (let i = 0; i < 72; i++) {
        const a = (i * tau) / 72 + (i % 3) * 0.031
        const radius = 0.55 * Math.hypot(boundary, h) * (0.65 + ((7919 * i) % 100) / 280)
        const start = radius * (0.08 + 0.9 * phase),
          end = start + radius * (0.04 + 0.12 * turn)
        ctx.globalAlpha = clamp(turn * (0.35 + 0.65 * ev.v) * (0.4 + (i % 5) / 8))
        ctx.beginPath()
        ctx.moveTo(x + Math.cos(a) * start, y + Math.sin(a) * start)
        ctx.lineTo(x + Math.cos(a) * end, y + Math.sin(a) * end)
        ctx.stroke()
      }
    } else if (ev.kind === 'spark') {
      circle(ctx, ev.x, ev.y - 25 * age, ev.v * 2.4 + 1, '#fff', fade, true)
    } else if (ev.kind === 'crackle') {
      ctx.globalAlpha = 1 - age
      ctx.strokeStyle = 'white'
      ctx.beginPath()
      for (const [a, b] of ev.points) ctx.lineTo(a, b)
      ctx.stroke()
    } else if (ev.lane === 'moments') {
      circle(ctx, x, y, Math.min(boundary, h) * (0.12 + 0.36 * cubic(age * 1.4)), ev.color, 0.6 * fade)
    } else {
      circle(ctx, ev.x, ev.y, (8 + (20 + 64 * ev.v) * cubic(age)) * scale, ev.color, fade)
      if (age > 0.1)
        circle(ctx, ev.x, ev.y, (8 + (12 + 38 * ev.v) * cubic((age - 0.1) / 0.9)) * scale, ev.color, fade)
      const lane = rows.get(ev.lane)
      if (lane && boundary < w && now - ev.t < 520) {
        for (let i = 0; i < 6; i++) {
          const t = clamp((now - ev.t) / 520 - 0.02 * i)
          const top = Math.min(ev.y, lane.anchor) - 60 * scale
          circle(
            ctx,
            mix(ev.x, boundary + 18 * scale, t),
            mix(mix(ev.y, top, t), mix(top, lane.anchor, t), t),
            (3 - i * 0.35) * scale,
            ev.color,
            1 - i / 6,
            true,
          )
        }
      }
    }
  }
  ctx.globalAlpha = 1
}

export function monitor(viz) {
  const root = document.createElement('aside')
  root.id = 'sound-viz'
  root.setAttribute('aria-hidden', 'true')
  html.dataset.soundViz = ''
  root.innerHTML = `<canvas class="field"></canvas>
    <div class="scope">
      <div class="head">
        <div class="pair"><span><i></i> Live sound</span><span class="place"></span></div>
        <div class="pair"><strong>—</strong><div class="tempo"></div></div>
        <div class="beats"><i></i><i></i><i></i><i></i><span></span></div>
        <div class="notice">Sound off · click anywhere to start</div>
      </div>
      <div class="channels"><canvas></canvas></div>
      <div class="inputs"><div>Cursor → sound</div></div>
      <div class="output"><div class="pair">Output <span class="peak"></span></div><canvas></canvas>
      <div class="pair axis">${['40', '100', '300', '1k', '3k', '10k'].map((s) => '<span>' + s + '</span>').join('')}</div></div>
      <div>Triggered<div class="recent"></div></div>
    </div><span class="keys">Sound viz · H hide · P panel · [ ] size</span>`
  document.body.append(root)
  const get = (s) => root.querySelector(s)
  const rows = new Map()
  const axis = []
  for (const [i, [id, name, color]] of channels.entries()) {
    if (!i || i === 4)
      get('.channels').insertAdjacentHTML(
        'beforeend',
        `<div class="divider">${i ? 'Interactive' : 'Music'}</div>`,
      )
    const node = document.createElement('div')
    node.className = 'lane'
    node.style.setProperty('--ink', color)
    node.innerHTML = `<i></i>${name}<span>—</span>`
    get('.channels').append(node)
    rows.set(id, { id, name, node, color, display: 0, flash: 0, active: 0 })
  }
  for (const [label, src, keys] of inputs) {
    const line = document.createElement('div')
    line.className = 'input'
    line.innerHTML = `<span>${label}</span><i></i><div></div>`
    if (src === 'cursorX' || src === 'cursorY') line.classList.add('position')
    get('.inputs').append(line)
    axis.push({ line, src, keys })
  }
  const events = [],
    traces = [],
    marks = [],
    history = [],
    recent = []
  let scale = 1,
    fit,
    bars,
    fft,
    field,
    boundary,
    last = 0,
    lastLabel = 0,
    place = '',
    chord = '',
    bar = -1,
    air = ''
  try {
    scale = clamp(Number(localStorage.getItem('atlas-soundVizScale')) || 1, 0.7, 1.8)
  } catch {
    scale = 1
  }
  function size() {
    fit = scale
    const panel = get('.scope')
    for (let i = 0; i < 3; i++) {
      root.style.setProperty('--unit', fit + 'px')
      if (panel.offsetHeight <= innerHeight - 200 || !panel.offsetHeight) break
      fit = Math.max(0.5, (fit * (innerHeight - 200)) / panel.offsetHeight)
    }
    field = plot(get('.field'))
    bars = plot(get('.channels canvas'))
    fft = plot(get('.output canvas'))
    boundary =
      panel.offsetWidth && !root.hasAttribute('data-panel-off')
        ? panel.getBoundingClientRect().left
        : innerWidth
    for (const lane of rows.values()) {
      const r = lane.node.getBoundingClientRect()
      lane.anchor = r.top + r.height / 2
      lane.top = lane.anchor - bars.top
    }
  }
  function log(t, label, pitch, variant, level, color) {
    const row = document.createElement('div')
    row.innerHTML = `<i></i><span>${label}</span><span>${pitch}</span><span>${variant}</span><span>${db(level)} dB</span>`
    row.style.setProperty('--ink', color)
    get('.recent').append(row)
    recent.unshift({ row, t, offset: 0.6 })
    if (recent.length > 6) recent.pop().row.remove()
  }
  viz.on((e) => {
    if (root.hidden) return
    const t = performance.now() + (e.at !== undefined ? 1000 * (e.at - viz.time()) : (e.delay || 0) * 1000)
    if (e.kind === 'swap') {
      if (!marks.some((m) => m.part && Math.abs(m.t - t) < 1500)) marks.push({ t, part: true })
      return
    }
    const lane =
      e.strip ?? { note: 'notes', crackle: 'particles', spark: 'particles', whoosh: 'whoosh' }[e.kind]
    const line = rows.get(lane)
    if (!line) return
    const value = meter(e.level)
    const pitch =
      e.kind === 'note'
        ? clamp((e.midi - 48) / 48)
        : e.kind === 'spark'
          ? clamp((e.midi - 72) / 36)
          : e.kind === 'crackle'
            ? Math.random()
            : undefined
    marks.push({ t, lane, level: value, pitch })
    if (e.kind === 'play' || e.kind === 'note') {
      const text = e.motif
        ? e.motif.map(key).join(' ')
        : e.midi != null
          ? key(e.midi + Math.round((e.cents || 0) / 100))
          : ''
      log(
        t,
        actions[e.label] || actions[e.name] || 'Note',
        text,
        e.variants > 1 ? `${e.variant + 1}/${e.variants}` : '',
        e.level,
        line.color,
      )
    }
    let x = e.x || boundary * 0.5,
      y = e.y || innerHeight * 0.5
    let life = e.kind === 'whoosh' ? e.dur * 1000 : lane === 'moments' ? 2400 : 1300
    let points = []
    if (e.kind === 'spark' || e.kind === 'crackle') {
      life = e.kind === 'spark' ? 700 + Math.random() * 500 : 150
      x += (Math.random() - 0.5) * 140 * scale
      y += (Math.random() - 0.5) * 100 * scale
      points = [[x, y]]
      for (let i = 0; i < 3 + (e.clicks || 0); i++)
        points.push([(x += (Math.random() - 0.5) * 14 * scale), (y += (Math.random() - 0.5) * 14 * scale)])
    }
    line.flash = 1
    events.push({
      kind: e.kind,
      x,
      y,
      t,
      life,
      direction: e.direction,
      lane,
      color: line.color,
      v: value,
      points,
    })
  })
  const samples = new Uint8Array(1024)
  function frame(now) {
    requestAnimationFrame(frame)
    if (root.hidden) return
    const data = viz.read()
    const dt = Math.min(0.1, (now - last) * 0.001)
    last = now
    for (let i = events.length - 1; i >= 0; i--) if (now - events[i].t > events[i].life) events.splice(i, 1)
    for (let i = marks.length - 1; i >= 0; i--) {
      const m = marks[i]
      if (m.part && !m.text && now >= m.t) m.text = 'PART ' + data.part
      if (now - m.t > 8000) marks.splice(i, 1)
    }
    history.push({ t: now, values: data.on ? data.levels : {} })
    while (history.length > 512 || now - history[0].t > 6000) history.shift()
    const name = zones[data.place]
    const current = (data.chord || '').replace('*', '').replace('Ab', 'G#')
    if (place !== name || chord !== current) {
      if (place && name !== place) marks.push({ t: now, text: name.toUpperCase() })
      if (chord && current !== chord) marks.push({ t: now, chord: true, text: current })
      place = name
      chord = current
      get('.place').textContent = name + ' · Part ' + data.part
      get('strong').textContent = chord || '—'
      gsap.fromTo(get('strong'), { opacity: 0, y: 8 }, { opacity: 1, y: 0, ease: 'power3.out', duration: 0.6 })
    }
    const index = Math.floor((data.beat || 0) / 4)
    if (index !== bar && bar >= 0) marks.push({ t: now })
    bar = index
    if (get('.notice').hidden !== data.on) {
      get('.notice').hidden = data.on
      size()
    }
    if (data.on && data.string.gain > 0.006) {
      const notes = data.string.notes.map(key).join(' ')
      if (notes !== air) log(now, 'Air', notes, '', data.levels.air, rows.get('air').color)
      air = notes
    } else if (data.string.gain < 0.002) air = ''
    for (const lane of rows.values()) {
      const value = data.on ? data.levels[lane.id] || 0 : 0
      lane.display = Math.max(value, lane.display * Math.exp(-dt / 0.35))
      const loud = meter(value) > 0.12
      lane.active = damp(lane.active, +loud, dt, loud ? 0.08 : 0.6)
      lane.flash = Math.max(0, lane.flash - dt * 2.2)
      lane.node.style.opacity = 0.42 + 0.58 * Math.max(lane.flash, lane.active)
      if (now - lastLabel > 100) lane.node.lastElementChild.textContent = db(lane.display)
    }
    if (now - lastLabel > 100) {
      lastLabel = now
      get('.tempo').innerHTML = data.ready ? `${data.key} ${data.scale}<br>${data.tempo} bpm` : ''
      get('.peak').textContent = data.on ? db(data.peaks.master) + ' dB peak' : ''
      get('.beats span').textContent = data.beats ? 'Bar ' + (bar + 1) + ' / ' + Math.round(data.beats / 4) : ''
      get('.head i').style.opacity = 0.35 + 0.65 * meter(data.levels.master)
      root
        .querySelectorAll('.beats i')
        .forEach((dot, i) => (dot.style.opacity = data.on && Math.floor(data.beat) % 4 === i ? 1 : 0.14))
      for (const { line, src, keys } of axis) {
        const active = new Set(keys)
        if (data.footer.w > 0.02 && src.startsWith('cursor') && !src.endsWith('Speed')) {
          active.add('pad')
          active.add('bells')
        }
        if (src === 'cursorX' && data.levels.notes > 0.0001) active.add('notes')
        const value = data.src[src] ?? 0
        line.style.setProperty('--level', value)
        line.lastElementChild.innerHTML = [...active]
          .map((id) => {
            const lane = rows.get(id)
            const movement =
              src === 'scrollSpeed'
                ? clamp(value * 4)
                : clamp(3 * (data.src.cursorSpeed || 0)) * (data.src.cursorIn || 0)
            return `<span style="color:${lane.color};opacity:${0.3 + 0.7 * movement * Math.max(0.35, lane.active)}">${lane.name}</span>`
          })
          .join(' ')
      }
    }
    recent.forEach((event, i) => {
      event.offset = damp(event.offset, -i, dt, 0.08)
      event.row.style.translate = `0 ${event.offset * 24 * fit}px`
      event.row.style.opacity = clamp((now - event.t) / 150) * clamp(event.offset + 5)
    })
    if (bars.w) {
      paintLanes(bars, history, rows, marks, now, fit)
      spectrum(fft, data, viz, samples)
    }
    paintField(field, boundary, traces, events, data, rows, now, scale)
  }
  addEventListener('resize', size)
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    const k = e.key.toLowerCase()
    if (k === 'h') {
      root.hidden = !root.hidden
      if (!root.hidden) size()
    }
    if (k === 'p') {
      root.toggleAttribute('data-panel-off')
      setTimeout(size, 450)
    }
    if (k === '[' || k === ']') {
      scale = clamp(Math.round(10 * scale + (k === '[' ? -1 : 1)) * 0.1, 0.7, 1.8)
      size()
      try {
        localStorage.setItem('atlas-soundVizScale', scale)
      } catch {
        return
      }
    }
  })
  size()
  document.fonts.ready.then(size)
  setTimeout(() => {
    get('.keys').style.opacity = 0
  }, 5500)
  requestAnimationFrame(frame)
}
