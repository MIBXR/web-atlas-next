export const $ = (selector) => document.querySelector(selector)
export const all = (selector) => [...document.querySelectorAll(selector)]
export const wide = matchMedia('(min-width: 1024px) and (orientation: landscape), (min-width: 1200px)')
export const still = matchMedia('(prefers-reduced-motion: reduce)')
export const dpr = () => Math.min(devicePixelRatio, 2)
export const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x))
export const lerp = (a, b, t) => a + (b - a) * t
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
    const steps = Math.max(1, Math.ceil(seconds * 240))
    const dt = seconds / steps
    for (let i = 0; i < steps; i++) {
      this.velocity +=
        dt * this.omega * (this.omega * (this.target - this.value) - 2 * this.damping * this.velocity)
      this.value += this.velocity * dt
    }
    return this.value
  }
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
