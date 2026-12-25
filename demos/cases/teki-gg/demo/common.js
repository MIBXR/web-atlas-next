export const $ = (selector) => document.querySelector(selector)
export const all = (selector) => [...document.querySelectorAll(selector)]
export const wide = matchMedia('(min-width: 1024px) and (orientation: landscape), (min-width: 1200px)')
export const still = matchMedia('(prefers-reduced-motion: reduce)')
export const dpr = () => Math.min(devicePixelRatio, 2)
export const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x))
export const lerp = (a, b, t) => a + (b - a) * t
export const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0))
  return t * t * (3 - 2 * t)
}
export const progress = (t, start, duration) => clamp((t - start) / duration)
export const TAU = 2 * Math.PI
export const rad = (angle) => (angle * Math.PI) / 180
export const mod = (x, base) => ((x % base) + base) % base
export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export function bezier(x1, y1, x2, y2) {
  const value = (t, a, b) => t * (3 * (1 - t) * (a * (1 - t) + b * t) + t * t)
  return (x) => {
    if (x <= 0 || x >= 1) return clamp(x)
    let low = 0,
      high = 1
    for (let i = 0; i < 16; i++) {
      const mid = (low + high) / 2
      if (value(mid, x1, x2) < x) low = mid
      else high = mid
    }
    return value((low + high) / 2, y1, y2)
  }
}

export class Spring {
  constructor(value, period, damping) {
    this.value = this.target = value
    this.velocity = 0
    this.omega = TAU / period
    this.damping = damping
  }
  step(seconds) {
    const dtTotal = Math.min(0.05, Math.max(0, seconds))
    const steps = Math.max(1, Math.ceil(dtTotal * 240))
    const dt = dtTotal / steps
    for (let i = 0; i < steps; i++) {
      this.velocity +=
        dt * this.omega * (this.omega * (this.target - this.value) - 2 * this.damping * this.velocity)
      this.value += this.velocity * dt
    }
    return this.value
  }
}

export function stepStiffSpring(state, target, dt, stiffness, damping, mass = 1) {
  const dtTotal = Math.min(0.05, Math.max(0, dt))
  const steps = Math.max(1, Math.ceil(dtTotal * 240))
  const h = dtTotal / steps
  let x = state.value,
    v = state.velocity
  for (let i = 0; i < steps; i++) {
    const a = (-stiffness * (x - target) - damping * v) / mass
    v += a * h
    x += v * h
  }
  state.value = x
  state.velocity = v
  return x
}

// Smooth continuous Figma/Apple-style squircle SVG path (zero corner pinch)
export function squirclePath(w, h, radius, smoothing = 0.6) {
  const r = Math.min(radius, w / 2, h / 2)
  const exp = 2 / (2 + smoothing * 1.15) // ~0.744 for smoothing=0.6 (superellipse n≈2.69)
  const steps = 14
  const pts = []
  const f = (n) => +n.toFixed(2)
  // Top-right corner: theta -PI/2 -> 0
  for (let i = 0; i <= steps; i++) {
    const a = -Math.PI / 2 + (Math.PI / 2) * (i / steps)
    pts.push([w - r + r * Math.pow(Math.max(0, Math.cos(a)), exp), r - r * Math.pow(Math.max(0, -Math.sin(a)), exp)])
  }
  // Bottom-right corner: theta 0 -> PI/2
  for (let i = 0; i <= steps; i++) {
    const a = (Math.PI / 2) * (i / steps)
    pts.push([w - r + r * Math.pow(Math.max(0, Math.cos(a)), exp), h - r + r * Math.pow(Math.max(0, Math.sin(a)), exp)])
  }
  // Bottom-left corner: theta PI/2 -> PI
  for (let i = 0; i <= steps; i++) {
    const a = Math.PI / 2 + (Math.PI / 2) * (i / steps)
    pts.push([r - r * Math.pow(Math.max(0, -Math.cos(a)), exp), h - r + r * Math.pow(Math.max(0, Math.sin(a)), exp)])
  }
  // Top-left corner: theta PI -> 3*PI/2
  for (let i = 0; i <= steps; i++) {
    const a = Math.PI + (Math.PI / 2) * (i / steps)
    pts.push([r - r * Math.pow(Math.max(0, -Math.cos(a)), exp), r - r * Math.pow(Math.max(0, -Math.sin(a)), exp)])
  }
  return 'M' + pts.map(([x, y]) => `${f(x)},${f(y)}`).join('L') + 'Z'
}

export async function read(url, type = 'json') {
  const response = await fetch(url)
  if (!response.ok) throw new Error(url + ' ' + response.status)
  return response[type]()
}

export const arrow =
  '<svg viewBox="0 0 9 14" fill="none" aria-hidden="true"><path d="M1.5 7.1L6.2 2.4M2.5 2.4H6.2V6.1" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg>'
export const address = 'tekigg'
export const copyName = async () => navigator.clipboard.writeText(address)
