export const clamp = (n, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n))
export const mix = (a, b, t) => a + (b - a) * t
export const damp = (a, b, dt, tau) => mix(a, b, 1 - Math.exp(-dt / tau))
export const unit = (a, b, n) => clamp((n - a) / (b - a))
export function smooth(a, b, n) {
  const t = unit(a, b, n)
  return t * t * (3 - 2 * t)
}
export const approach = (n, goal, step) => n + clamp(goal - n, -step, step)
export const $ = (selector, parent = document) => parent.querySelector(selector)
export const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)]
export const html = document.documentElement
export const query = new URLSearchParams(location.search)
export const coarse = matchMedia('(pointer: coarse)').matches
export const touchDevice =
  'ontouchstart' in window ||
  navigator.maxTouchPoints > 1 ||
  /Android|iPhone|iPad|iPod|IEMobile|Opera Mini/i.test(navigator.userAgent)
export const compact = Math.min(screen.width, screen.height) < 768
export const smallVideo = () =>
  navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType || '')
export const reduced = matchMedia('(prefers-reduced-motion: reduce)')
export const state = {
  lite: query.has('lite') || preference('lite') === '1',
  modal: null,
  reel: 0,
  casePull: 0,
  scroll: 0,
  intro: 0,
  hover: 0,
  logo: false,
  dispersed: false,
  loaded: false,
}
export const still = () => reduced.matches || state.lite
export const syncTouch = !query.has('nosynctouch') && !state.lite
export const anchored = coarse && syncTouch
export const notify = (name, detail) =>
  window.dispatchEvent(new CustomEvent(`orchestrated:${name}`, { detail }))
export const moment = (id) => notify('moment', { id })
export const asset = (path) => path.replace(/^\/+/, '')
export const frame = () => new Promise(requestAnimationFrame)
export const delay = (ms) => new Promise((done) => setTimeout(done, ms))
export async function request(path, type = 'json') {
  const response = await fetch(asset(path))
  if (!response.ok) throw new Error(`${path} · ${response.status}`)
  return response[type]()
}

export function preference(key, value) {
  try {
    const id = 'atlas-orchestrated-' + key
    if (value === undefined) return localStorage.getItem(id)
    localStorage.setItem(id, value ? '1' : '0')
  } catch {
    return null
  }
}

export function fitViewport() {
  const height = html.clientHeight
  const span =
    innerWidth > innerHeight ? Math.min(screen.width, screen.height) : Math.max(screen.width, screen.height)
  const extra = anchored ? Math.max(0, span - height, innerHeight - height) : 0
  html.style.setProperty('--below-viewport', extra + 'px')
  return { width: html.clientWidth, height, pad: anchored ? extra + 32 : 0, extra }
}

export function setLite(lite) {
  state.lite = lite
  preference('lite', lite)
  html.toggleAttribute('data-lite', lite)
  if (lite) notify('sound-quiet')
  notify('quality', lite)
}

html.toggleAttribute('data-lite', state.lite)
html.toggleAttribute('data-own-touch', anchored && !query.has('nativepan'))
reduced.addEventListener('change', () => notify('quality', state.lite))

export const ease = {
  copy: CustomEase.create('copy', 'M0,0 C0.11,0.494 0.073,0.674 0.282,0.813 0.468,0.936 0.679,1 1,1'),
  out: CustomEase.create('driftOut', 'M0,0 C0.1,0.495 0.105,0.715 0.25,0.845 0.405,0.978 0.505,1 1,1'),
  in: CustomEase.create('driftIn', 'M0,0 C0.3,0 0.405,0 0.618,0.118 0.8,0.22 0.95,0.624 1,1'),
  case: CustomEase.create('caseCopy', '.14,.61,.2,1'),
}
export const rise = { y: 60, duration: 1.1, stagger: 0.04, ease: ease.copy, opacity: 0 }

export function makeScroller(wrapper, content) {
  const engine = new Lenis({
    wrapper,
    content,
    lerp: 0.12,
    smoothWheel: true,
    wheelMultiplier: 0.9,
    syncTouch,
    touchInertiaExponent: 0,
    virtualScroll: ({ event }) => !(event.touches?.length > 1),
  })
  const events = new AbortController()
  const tick = (seconds) => engine.raf(seconds * 1000)
  gsap.ticker.add(tick)
  if (syncTouch) {
    const points = []
    const options = { passive: true, signal: events.signal }
    function sample(e) {
      if (e.touches.length !== 1) return
      points.push([e.timeStamp, e.touches[0].clientY])
      while (points.length > 2 && points[0][0] < e.timeStamp - 160) points.shift()
    }
    window.addEventListener(
      'touchstart',
      (e) => {
        points.length = 0
        sample(e)
      },
      options,
    )
    window.addEventListener('touchmove', sample, options)
    window.addEventListener(
      'touchend',
      (e) => {
        if (engine.isStopped || e.touches.length || points.length < 2) return
        const [last, y] = points.at(-1)
        const [first, initialY] = points.find(([t]) => t >= last - 80)
        if (last - first < 8 || e.timeStamp - last > 60) return
        const velocity = (initialY - y) / (last - first)
        if (Math.abs(velocity) < 0.05) return
        const target = engine.targetScroll + clamp(velocity * 500, -3 * innerHeight, 3 * innerHeight)
        const end = clamp(target, 0, engine.limit)
        const ms = end === target ? 500 : clamp(Math.abs((end - engine.animatedScroll) / velocity), 60, 500)
        engine.scrollTo(end, { lerp: 1000 / (60 * ms), programmatic: false })
      },
      options,
    )
  }
  return {
    engine,
    dispose() {
      events.abort()
      gsap.ticker.remove(tick)
      engine.destroy()
    },
  }
}
