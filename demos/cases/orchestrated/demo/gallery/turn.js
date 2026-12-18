import { clamp, mix, still, unit } from '../shared.js'

const curve = (x1, y1, x2, y2) => {
  const axis = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3
  return (v) => {
    if (v <= 0 || v >= 1) return clamp(v)
    let lo = 0,
      hi = 1
    for (let i = 0; i < 22; i++) {
      const mid = (lo + hi) / 2
      if (axis(x1, x2, mid) < v) lo = mid
      else hi = mid
    }
    return axis(y1, y2, (lo + hi) / 2)
  }
}
const turnIn = curve(0.35, 0, 0.12, 1)
const turnOut = curve(0.35, 0, 0.15, 1)
const lateral = curve(0.32, 0, 0.23, 1)
const arch = curve(0.45, 0, 0.55, 1)
const spread = curve(0.33, 1, 0.68, 1)
const dim = curve(0.37, 0, 0.63, 1)
const floorLight = curve(0.65, 0, 0.35, 1)
const floorIn = curve(0.28, -0.01, 0.31, 0.99)
const floorOut = curve(0.35, -0.03, 0.2, 1)
const tintIn = curve(0.61, 1, 0.88, 1)
const tintOut = curve(0.76, 0, 0.24, 1)
const ripple = curve(0.5, 1, 0.89, 1)

export function turn(card, panel, reverse) {
  const { x, y, w, h } = card.rect
  const height = innerHeight
  const cx = document.documentElement.clientWidth / 2
  const start = y + h
  const bend = 0.13 * height
  const floor = Math.max(0.8 * height, start + bend)
  const wall = floor - bend - start
  const vanish = floor - 0.32 * height
  const distance = Math.max(1000, 1.6 * height)
  const z = Math.max(2 * bend, distance * (1 - 1 / 1.35))
  const scale = distance / (distance - z)
  const flat = z - 2 * bend
  const nearWidth = Math.min(w, (0.96 * panel.w) / scale)
  const length = wall + Math.PI * bend + flat
  const rise = floor - bend - vanish - (panel.y + 8 - vanish) / scale
  const travel = length + Math.min(rise, h)
  const path = reverse ? (t) => 1 - turnOut(1 - t) : turnIn
  const cornerStart = Math.min(0.95, (length - ((reverse ? 0.5 : 0.25) * Math.PI * bend) / 2) / travel)
  let lo = 0,
    hi = 1
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2
    if (path(mid) < cornerStart) lo = mid
    else hi = mid
  }
  const surface = {
    wall: [start, wall, bend, flat],
    corners: [panel.x, panel.y, panel.x + panel.w, panel.y + panel.h],
    panel: [panel.w, panel.h, 0],
    travel: [],
    view: [],
    fold: [],
  }
  card.roll = surface
  return (t, c, wave) => {
    const d = path(t)
    const grow = unit(hi, 1, t)
    const blend = reverse ? 1 - spread(1 - grow) : spread(grow)
    surface.travel = [d * travel, h, mix(x + w / 2, cx, c), mix(w, nearWidth, d)]
    surface.view = [cx, vanish, distance, blend]
    surface.fold = [24 * Math.sin(Math.PI * wave), 10 * wave, clamp(grow / (reverse ? 0.1 : 0.04))]
    surface.panel[2] = blend * panel.radius
  }
}

export function openTurn(gallery, card, rect, reveal, cover) {
  const { canvas, ground } = gallery
  canvas.roll = card
  const update = turn(card, rect, false)
  const clock = { t: 0 }
  const timeline = gsap.timeline({ paused: true })
  const frame = () => {
    const t = clock.t,
      progress = clamp(t / 0.85)
    update(progress, turnIn(progress), progress)
    gallery.dim(dim(t / 0.35))
    ground.mix.light = floorLight(t / 0.62)
    ground.mix.zoom = ground.mix.tilt = floorIn(t / 0.73)
    ground.mix.tint = tintIn((t - 0.47) / 0.22)
    canvas.dirty()
  }
  timeline.to(clock, { t: 0.85, duration: 0.85, ease: 'none', onUpdate: frame })
  timeline.call(reveal, [], 0.47)
  timeline.call(cover, [], 0.85)
  frame()
  if (still() || !canvas.gl) timeline.progress(1)
  else timeline.play()
  return timeline
}

export function closeTurn(gallery, card, rect, land, buttons) {
  const { canvas, ground } = gallery
  const update = turn(card, rect, true)
  const clock = { t: 0 }
  const timeline = gsap.timeline({
    paused: true,
    onComplete: () => {
      card.ripple = null
      gallery.locked = false
      card.effects = 1
      canvas.dirty()
    },
  })
  const frame = () => {
    const t = clock.t
    const progress = clamp(t / 0.88)
    update(1 - progress, 1 - lateral(t / 0.74), 1 - arch(progress))
    ground.mix.light = 1 - spread((t - 0.02) / 0.48)
    ground.mix.zoom = ground.mix.tilt = 1 - floorOut(t / 0.69)
    ground.mix.tint = 1 - tintOut((t - 0.07) / 0.22)
    card.effects = dim((t - 0.88) / 0.3)
    const p = unit(0.34, 1.54, t)
    card.ripple = [1.33 - 1.66 * ripple(p), 0.025 * clamp(p / 0.12) * (1 - p) ** 1.2, 0.22]
    canvas.dirty()
  }
  canvas.roll = card
  canvas.suspend(false)
  timeline.to(clock, { t: 1.54, duration: 1.54, ease: 'none', onUpdate: frame })
  timeline.to({}, { duration: 1.35 }, 0.46)
  timeline.call(() => gallery.restore(card), [], 0.46)
  timeline.call(buttons, [], 0.62)
  timeline.call(
    () => {
      card.roll = canvas.roll = null
      canvas.dirty()
      land()
    },
    [],
    0.88,
  )
  frame()
  if (still() || !canvas.gl) timeline.progress(1)
  else timeline.play()
  return timeline
}
