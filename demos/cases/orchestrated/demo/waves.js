import { $, clamp, ease, mix, reduced } from './shared.js'

const tau = 2 * Math.PI
const impulse = (x) => (-x * Math.exp(-x * x)) / 0.4289
const channels = [
  [1, -1, 0.72, 52, 0.62, 0, 0.31, 34, 0.38, 2.1, 1.6, 14, 0.6],
  [0.8, 0, 0.82, 68, 0.6, 1.7, 0.36, 42, 0.4, 4.4, 1.35, 18, 2.9],
  [1.16, 1, 0.65, 40, 0.66, 3.9, 0.4, 26, 0.34, 0.8, 1.8, 11, 4.8],
]
const pulses = [
  [1.7, 0, 1],
  [2.45, 0.55, 0.72],
  [3.1, 0.2, 0.55],
]

export function wave(node, kind = 'link') {
  const audio = kind === 'sound',
    email = kind === 'email'
  const height = audio ? 28 : email ? 32 : 18
  const canvas = document.createElement('canvas')
  canvas.className = 'wave'
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText = `width:100%;height:${height}px;bottom:1px`
  node.classList.add('has-wave')
  node.append(canvas)
  const ctx = canvas.getContext('2d')
  const drive = { power: 0, phase: 1, level: 1 }
  const min = audio ? 0.12 : 1
  const profiles = channels.map((a) => a.map((x, i) => mix(channels[1][i], x, audio ? 0.08 : 1)))
  let on = false,
    pulse = 0,
    envelope = 1,
    width,
    dpr
  const draw = (time) => {
    if (width !== node.offsetWidth || dpr !== Math.min(devicePixelRatio, 2)) {
      width = node.offsetWidth
      dpr = Math.min(devicePixelRatio, 2)
      canvas.width = Math.max(1, Math.round(dpr * width))
      canvas.height = dpr * height
    }
    if (!width) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, width, height)
    ctx.globalCompositeOperation = 'lighter'
    ctx.lineCap = ctx.lineJoin = 'round'
    ctx.lineWidth = 1 + 0.8 * drive.power
    envelope = mix(envelope, drive.level, 0.2)
    ctx.globalAlpha = email ? clamp(3 * drive.power + 1 - drive.phase) : 1
    const amplitude = audio ? 5 : Math.min(email ? 7 : 3.4, 0.1 * parseFloat(getComputedStyle(node).fontSize))
    const size = amplitude * drive.power * envelope
    const radius = Math.max(34 * min, 0.15 * width)
    const extent = Math.max(60 * min, 0.22 * width)
    const transient = pulse * 2.1 * amplitude * (1 - 0.4 * drive.phase)
    for (let i = 0; i < 3; i++) {
      const [scale, lag, a, b, c, d, e, f, g, h, k, l, m] = profiles[i]
      ctx.strokeStyle = ['red', 'lime', 'blue'][i]
      ctx.beginPath()
      const wa = tau / (Math.max(70 * min, width) * a)
      const wb = tau / (Math.max(70 * min, width) * e)
      const wc = tau / Math.max(140 * min, k * width)
      const tip =
        width + 2 * extent - drive.phase * (width + 4 * extent - lag * Math.max(10 * min, 0.035 * width))
      for (let x = 0; x <= width; x += width < 120 ? 1 : 2) {
        let shape
        if (audio)
          shape = Math.sin(tau * ((x / width) * 1.5 + time * 1.1) + d) * Math.sin((Math.PI * x) / width)
        else {
          const carrier = c * Math.sin(wa * (x + time * b) + d) + g * Math.sin(wb * (x + time * f) + h)
          shape = 0.32 * carrier * (0.7 + 0.3 * Math.sin(wc * (x + time * l) + m))
          for (const [period, offset, weight] of pulses) {
            const u = (time / period + offset) % 1
            const crest = width + 2 * radius - u * (width + 4 * radius) + lag * (3 * min + 0.02 * width)
            shape += weight * impulse((x - crest) / radius)
          }
        }
        const y = height / 2 + scale * (size * shape + transient * impulse((x - tip) / extent))
        ctx.lineTo(x, y)
      }
      ctx.stroke()
    }
  }
  const tick = (t) => {
    draw(reduced.matches ? 0 : t)
    if ((!on && !gsap.isTweening(drive)) || reduced.matches) gsap.ticker.remove(tick)
  }
  const flick = (gain = 1) => {
    if (on || reduced.matches) return
    pulse = gain
    gsap.fromTo(drive, { phase: 0 }, { phase: 1, duration: 1.15, ease: 'power2.out', overwrite: 'auto' })
    gsap.ticker.add(tick)
  }
  const activate = (value, strength = 1) => {
    if (value === on) return
    on = value
    pulse = 0
    gsap.killTweensOf(drive)
    if (reduced.matches) {
      drive.power = +on
      draw(0)
      return
    }
    gsap.to(drive, { power: +on, duration: 0.55, ease: on ? 'power3.out' : 'power2.out' })
    if (!on) flick(strength)
    gsap.ticker.add(tick)
  }
  const resize = new ResizeObserver(() => draw(gsap.ticker.time))
  resize.observe(node)
  draw(0)
  return {
    activate,
    flick,
    drive,
    destroy() {
      resize.disconnect()
      gsap.ticker.remove(tick)
      gsap.killTweensOf(drive)
      canvas.remove()
    },
  }
}

export function indicator() {
  const canvas = $('#indicator canvas')
  const ctx = canvas.getContext('2d')
  const history = new Float32Array(960)
  const brush = { force: 0, x: 0, v: 0, y: 0 }
  const range = { high: 0 }
  let hidden = true,
    t = 0,
    next = 0.6,
    duration = 0,
    amount = 0,
    start = 0,
    hump = false,
    lastX
  let cursor = 0
  const label = $('#indicator span')
  function sample(age) {
    const p = cursor - 1 - 240 * age
    if (p < 0 || p < cursor - 959) return 0
    const left = Math.floor(p)
    return mix(history[left % 960], history[(left + 1) % 960], p - left)
  }
  function advance(dt) {
    for (let left = Math.min(0.05, dt); left > 1e-6; left -= 1 / 240) {
      const step = Math.min(left, 1 / 240)
      t += step
      if (t >= next) {
        start = t
        duration = 0.22 + 0.2 * Math.random()
        amount = (2.6 + 2.4 * Math.random()) * (Math.random() < 0.5 ? -1 : 1)
        hump = Math.random() < 0.35
        next = start + duration + 1.5 + Math.random() * 1.3
      }
      const u = duration ? clamp((t - start) / duration) : 0
      history[cursor++ % 960] = amount * Math.sin(Math.PI * u) * Math.sin(Math.PI * u * (hump ? 1 : 2))
      brush.force *= Math.exp(-step / 0.08)
      brush.v += step * (220 * (brush.force - brush.x) - 8 * brush.v)
      brush.x += step * brush.v
    }
  }
  window.addEventListener(
    'pointermove',
    (e) => {
      const dx = e.clientX - (lastX ?? e.clientX)
      lastX = e.clientX
      if (hidden || reduced.matches || e.pointerType !== 'mouse') return
      const r = canvas.getBoundingClientRect()
      const influence = 1 - Math.abs(e.clientX - r.x - r.width / 2) / 40
      if (influence <= 0 || e.clientY < r.y - 8 || e.clientY > r.bottom) return
      brush.y = e.clientY - r.y
      brush.force = clamp(brush.force + 0.3 * dx * influence, -5, 5)
    },
    { passive: true },
  )
  gsap.ticker.add((_, ms) => {
    if (hidden && scrollY <= 8) {
      hidden = false
      gsap.fromTo(
        label,
        { opacity: 0, y: reduced.matches ? 0 : 60 },
        { opacity: 1, y: 0, duration: 1.1, ease: ease.copy, overwrite: 'auto' },
      )
      gsap.fromTo(
        range,
        { high: 0 },
        { high: 1, duration: reduced.matches ? 0 : 0.9, delay: 0.08, ease: ease.copy, overwrite: 'auto' },
      )
    }
    if (hidden) return
    if (scrollY >= 140) {
      hidden = true
      gsap.to(label, { opacity: 0, duration: 0.2, overwrite: 'auto' })
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      return
    }
    const h = canvas.clientHeight,
      dpr = Math.min(devicePixelRatio, 2)
    if (canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(32 * dpr)
      canvas.height = Math.round(h * dpr)
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, 32, h)
    const top = h * (1 - range.high),
      bottom = h * (1 - clamp(scrollY / 140))
    if (top >= bottom) return
    if (!reduced.matches) advance(ms / 1000)
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, top, 32, bottom - top)
    ctx.clip()
    ctx.beginPath()
    ctx.lineWidth = 1.2
    ctx.strokeStyle = 'rgba(255,255,255,.9)'
    ctx.lineJoin = 'round'
    for (let i = 0; i < 52; i++) {
      const y = (h * i) / 51,
        delay = (h - y) / 85
      const taps =
        sample(0.88 * delay) +
        2 * sample(0.94 * delay) +
        2 * sample(delay) +
        2 * sample(1.06 * delay) +
        sample(1.12 * delay)
      const bend = brush.x * Math.exp(-((y - brush.y) ** 2) / 392) * clamp((51 - i) / 8)
      ctx.lineTo(16 + (reduced.matches ? 0 : bend + taps * 0.125 * Math.exp(-0.8 * delay)), y)
    }
    ctx.stroke()
    ctx.restore()
  })
}
