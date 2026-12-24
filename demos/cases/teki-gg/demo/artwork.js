import * as T from 'three'
import { clamp, lerp, rad, TAU } from './common.js'
import { template } from './geometry.js'
import { mascot } from './mascot.js'

export async function loadArtwork() {
  const names = [
    'mascot-plate',
    'socials-plate',
    'work-ahead-plate',
    'work-ahead-stripe-mask',
    'chevron-left',
    'work-ahead-walker',
  ]
  return Object.fromEntries(await Promise.all(names.map(async (name) => [name, await template(name)])))
}

export function surface(width, height, scale = 1) {
  const c = document.createElement('canvas')
  c.width = Math.round(width * scale)
  c.height = Math.round(height * scale)
  const ctx = c.getContext('2d')
  ctx.scale(c.width / width, c.height / height)
  const texture = new T.CanvasTexture(c)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  return { ctx, texture }
}

function caption(ctx, label, x, y, size, leading, color, shade) {
  ctx.font = size + 'px Sign'
  const metrics = ctx.measureText(label)
  const baseline = y + (leading + metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2
  ctx.fillStyle = shade
  ctx.fillText(label, x - 5.88, baseline + 8.09)
  ctx.fillStyle = color
  ctx.fillText(label, x, baseline)
}

function paintPlate(ctx, path, color, stroke) {
  ctx.fillStyle = color
  ctx.fill(path)
  ctx.save()
  ctx.clip(path)
  ctx.lineWidth = stroke * 2
  ctx.strokeStyle = 'white'
  ctx.lineJoin = 'round'
  ctx.stroke(path)
  ctx.restore()
}

const nearLeg = [
  [675.186, 813.5],
  [849.686, 1065.5],
  [993.686, 1415],
]
const farLeg = [
  [677, 856.5],
  [611.5, 1179],
  [429.5, 1387.5],
]
const nearArm = [
  [725.686, 413.5],
  [475.686, 586.5],
  [371.186, 813.5],
]
const farArm = [
  [724, 455],
  [996.5, 706.5],
  [1138, 706.5],
]
const length = ([x, y], [a, b]) => Math.hypot(x - a, y - b)
const direction = ([x, y], [a, b]) => Math.atan2(b - y, a - x)
const extend = ([x, y], angle, distance) => [x + distance * Math.cos(angle), y + distance * Math.sin(angle)]

function interpolateLimb(a, b, t, offset = 0) {
  const points = [a[0]]
  for (let i = 0; i < 2; i++) {
    const start = direction(a[i], a[i + 1])
    const turn = direction(b[i], b[i + 1]) - start
    const angle = start + Math.atan2(Math.sin(turn), Math.cos(turn)) * t + offset
    points.push(extend(points[i], angle, lerp(length(a[i], a[i + 1]), length(b[i], b[i + 1]), t)))
  }
  return points
}

// Keep the planted foot on the ground. Both legs share the smallest hip
// displacement that their two bones can reach at this point in the stride.
function stride(phase) {
  const time = TAU * phase,
    swing = (1 - Math.cos(time)) / 2
  const legs = [nearLeg, farLeg].map((leg, i) => {
    const [hip, , toe] = interpolateLimb(leg, i ? nearLeg : farLeg, swing)
    const lift = Math.max(0, (i ? 1 : -1) * Math.sin(time))
    const foot = [toe[0], 1415 - 100 * lift]
    const ratio = (1415 - hip[1]) / (1415 - nearLeg[0][1])
    const thigh = length(nearLeg[0], nearLeg[1]) * ratio,
      shin = length(nearLeg[1], nearLeg[2]) * ratio
    const u = clamp(lift / 0.2),
      straight = u * u * (3 - 2 * u)
    const reach = (thigh + shin) * (0.99 + 0.01 * straight) - straight
    const rise = foot[1] - hip[1] - Math.sqrt(Math.max(0, reach ** 2 - (foot[0] - hip[0]) ** 2))
    return { hip, foot, thigh, shin, rise }
  })
  const rise = Math.max(...legs.map((l) => l.rise))
  const raise = ([x, y]) => [x, y + rise]
  const [near, far] = legs.map(({ hip, foot, thigh, shin }) => {
    const start = raise(hip),
      distance = length(start, foot)
    const bend = Math.acos(clamp((thigh ** 2 + distance ** 2 - shin ** 2) / (2 * thigh * distance), -1, 1))
    return [start, extend(start, direction(start, foot) - bend, thigh), foot]
  })
  const arm = interpolateLimb(nearArm, nearArm, 0, rad(-31 * swing)).map(raise)
  return {
    rise,
    hand: arm[2],
    body: [...arm.reverse(), ...near],
    otherArm: interpolateLimb(farArm, nearArm, 0.58 * swing).map(raise),
    otherLeg: far,
  }
}

export function walker(ctx, assets, phase, bag = true, loading = false) {
  const { rise, hand, body, otherArm, otherLeg } = stride(phase)
  const amber = loading ? 'white' : '#ffb500',
    ink = loading ? '#e2e2e6' : '#2e2e2e'
  function draw(points, join) {
    ctx.lineJoin = join
    const path = (extra) => {
      const p = new Path2D()
      p.moveTo(...extend(points[0], direction(points[1], points[0]), join === 'miter' ? extra : 0))
      points.slice(1, -1).forEach((v) => p.lineTo(...v))
      p.lineTo(...extend(points.at(-1), direction(points.at(-2), points.at(-1)), extra))
      return p
    }
    ctx.strokeStyle = amber
    ctx.lineWidth = 270
    ctx.stroke(path(58))
    ctx.strokeStyle = ink
    ctx.lineWidth = 154
    ctx.stroke(path(0))
  }
  ctx.save()
  ctx.miterLimit = 2.09574
  draw(otherLeg, 'round')
  draw(otherArm, 'round')
  draw(body, 'miter')
  const head = new Path2D()
  head.arc(790.186, 191 + rise, 162, 0, TAU)
  ctx.fillStyle = ink
  ctx.fill(head)
  ctx.strokeStyle = amber
  ctx.lineWidth = 58
  ctx.stroke(head)
  const dx = hand[0] - nearArm[2][0],
    dy = hand[1] - nearArm[2][1]
  if (bag) {
    const briefcase = new Path2D(assets['work-ahead-walker'].paths.at(-1))
    ctx.translate(dx, dy)
    ctx.miterLimit = 4
    ctx.fill(briefcase, 'evenodd')
    ctx.stroke(briefcase)
  }
  ctx.restore()
  return { x: 584.76 + 300.48 + dx, y: 201.33 + 972 + dy }
}

export function artwork(assets, portrait) {
  const face = mascot(portrait)
  const work = surface(2461, 2580, 0.46),
    social = surface(2416.5, 703, 0.56),
    head = surface(1632, 1632, 0.5)
  const amber = '#ffb500',
    blue = '#0078ff'
  const shape = (name) => new Path2D(assets[name].paths[0])
  const grip = {}
  function paintWork(phase = 0, bag = true) {
    const { ctx, texture } = work
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, 2461, 2580)
    ctx.save()
    ctx.translate(73.76, 0)
    paintPlate(ctx, shape('work-ahead-plate'), amber, 45)
    ctx.restore()
    ctx.save()
    ctx.translate(220.59, 138)
    ctx.clip(shape('work-ahead-stripe-mask'))
    ctx.translate(-220.59, -138)
    ctx.fillStyle = '#d28c00'
    for (let i = -1; i < 10; i++) {
      ctx.save()
      ctx.translate(325.37 + 366.928 * (i - phase), 966.156)
      ctx.rotate(rad(31))
      ctx.fillRect(-82.767, -1297.501, 165.534, 2595.002)
      ctx.restore()
    }
    ctx.restore()
    ctx.save()
    ctx.translate(584.76, 201.33)
    Object.assign(grip, walker(ctx, assets, phase, bag))
    ctx.restore()
    const label = new Path2D()
    label.roundRect(0, 2081, 2461, 499, 95)
    paintPlate(ctx, label, amber, 45)
    caption(ctx, 'WORK AHEAD', 124, 2160, 324.188, 333.91364, '#2e2e2e', '#c27f00')
    texture.needsUpdate = true
  }
  function paintSocial(phase = 0) {
    const { ctx, texture } = social
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, 2416.5, 703)
    ctx.save()
    ctx.translate(61.15, 0)
    paintPlate(ctx, shape('socials-plate'), blue, 32)
    ctx.restore()
    ctx.save()
    ctx.translate(237.79 - 60 * Math.sin(TAU * phase), 100)
    ctx.fillStyle = '#0a64b8'
    ctx.translate(-5.88, 8.09)
    ctx.fill(shape('chevron-left'))
    ctx.fillStyle = 'white'
    ctx.translate(5.88, -8.09)
    ctx.fill(shape('chevron-left'))
    ctx.restore()
    caption(ctx, 'Socials', 846, 100, 429.351, 442.23153, 'white', '#0a64b8')
    texture.needsUpdate = true
  }
  function paintHead(t) {
    const { ctx, texture } = head
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, 1632, 1632)
    paintPlate(ctx, shape('mascot-plate'), '#e0e0e0', 15)
    const mark = face.step(t)
    ctx.save()
    ctx.shadowColor = 'rgba(0,0,0,.15)'
    ctx.shadowBlur = 8
    ctx.shadowOffsetY = -6
    ctx.drawImage(mark, 326.24, 397.4, 996.5, 1066.1)
    ctx.restore()
    texture.needsUpdate = true
  }
  paintWork()
  paintHead(0)
  paintSocial()
  return {
    workAhead: work.texture,
    mascot: head.texture,
    socials: social.texture,
    face,
    paintHead,
    grip,
    paintWork,
    paintSocial,
  }
}
