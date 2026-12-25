import * as T from 'three'
import { bezier, clamp, lerp, rad, TAU } from './common.js'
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

export function surface(width, height, scale = 1, dynamic = false) {
  const c = document.createElement('canvas')
  c.width = Math.round(width * scale)
  c.height = Math.round(height * scale)
  const ctx = c.getContext('2d')
  ctx.scale(c.width / width, c.height / height)
  const texture = new T.CanvasTexture(c)
  texture.colorSpace = T.SRGBColorSpace
  if (dynamic) {
    texture.generateMipmaps = false
    texture.minFilter = T.LinearFilter
    texture.magFilter = T.LinearFilter
  } else {
    texture.anisotropy = 4
  }
  return { ctx, texture, canvas: c }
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
const segLen = ([x, y], [a, b]) => Math.hypot(x - a, y - b)
const segDir = ([x, y], [a, b]) => Math.atan2(b - y, a - x)
const extend = ([x, y], angle, distance) => [x + distance * Math.cos(angle), y + distance * Math.sin(angle)]

function interpolateLimb(a, b, t, offset = 0) {
  const points = [a[0]]
  for (let i = 0; i < 2; i++) {
    const start = segDir(a[i], a[i + 1])
    const turn = segDir(b[i], b[i + 1]) - start
    const angle = start + Math.atan2(Math.sin(turn), Math.cos(turn)) * t + offset
    points.push(extend(points[i], angle, lerp(segLen(a[i], a[i + 1]), segLen(b[i], b[i + 1]), t)))
  }
  return points
}

export function stride(phase) {
  const time = TAU * phase,
    swing = (1 - Math.cos(time)) / 2
  const legs = [nearLeg, farLeg].map((leg, i) => {
    const [hip, , toe] = interpolateLimb(leg, i ? nearLeg : farLeg, swing)
    const lift = Math.max(0, (i ? 1 : -1) * Math.sin(time))
    const foot = [toe[0], 1415 - 100 * lift]
    const ratio = (1415 - hip[1]) / (1415 - nearLeg[0][1])
    const thigh = segLen(nearLeg[0], nearLeg[1]) * ratio,
      shin = segLen(nearLeg[1], nearLeg[2]) * ratio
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
      distance = segLen(start, foot)
    const bend = Math.acos(clamp((thigh ** 2 + distance ** 2 - shin ** 2) / (2 * thigh * distance), -1, 1))
    return [start, extend(start, segDir(start, foot) - bend, thigh), foot]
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

// Compute crisp miter bevel patch at sharp limb joints (exact original 19580 detail)
function miterPatch(a, b, c, halfW) {
  const ux = a[0] - b[0],
    uy = a[1] - b[1],
    ul = Math.hypot(ux, uy) || 1
  const vx = c[0] - b[0],
    vy = c[1] - b[1],
    vl = Math.hypot(vx, vy) || 1
  const n1x = -uy / ul,
    n1y = ux / ul
  const n2x = vy / vl,
    n2y = -vx / vl
  const cross = (ux / ul) * (vy / vl) - (uy / ul) * (vx / vl)
  const s = cross >= 0 ? -1 : 1
  const p1 = [b[0] + s * n1x * halfW, b[1] + s * n1y * halfW]
  const p2 = [b[0] + s * n2x * halfW, b[1] + s * n2y * halfW]
  return [b, p1, p2]
}

const briefcaseCache = new WeakMap()
function getBriefcasePath(assets) {
  let p = briefcaseCache.get(assets)
  if (!p) {
    p = new Path2D(assets['work-ahead-walker'].paths.at(-1))
    briefcaseCache.set(assets, p)
  }
  return p
}

export function walker(ctx, assets, phase, bag = true, loading = false) {
  const { rise, hand, body, otherArm, otherLeg } = stride(phase)
  const amber = loading ? 'white' : '#ffb500',
    ink = loading ? '#e2e2e6' : '#2e2e2e'
  function draw(points, join) {
    ctx.lineJoin = join
    ctx.lineCap = 'butt'
    const buildPath = (extra) => {
      const p = new Path2D()
      p.moveTo(...extend(points[0], segDir(points[1], points[0]), join === 'miter' ? extra : 0))
      for (let i = 1; i < points.length - 1; i++) p.lineTo(...points[i])
      p.lineTo(...extend(points.at(-1), segDir(points.at(-2), points.at(-1)), extra))
      return p
    }
    ctx.strokeStyle = amber
    ctx.lineWidth = 270
    ctx.stroke(buildPath(58))
    if (join === 'miter') {
      ctx.fillStyle = amber
      for (let i = 1; i < points.length - 1; i++) {
        const tri = miterPatch(points[i - 1], points[i], points[i + 1], 135)
        ctx.beginPath()
        ctx.moveTo(...tri[0])
        ctx.lineTo(...tri[1])
        ctx.lineTo(...tri[2])
        ctx.closePath()
        ctx.fill()
      }
    }
    ctx.strokeStyle = ink
    ctx.lineWidth = 154
    ctx.stroke(buildPath(0))
  }
  ctx.save()
  ctx.miterLimit = 2.09574
  draw(otherLeg, 'round')
  draw(otherArm, 'round')
  draw(body, 'miter')
  if (!loading) {
    ctx.beginPath()
    ctx.arc(790.186, 191 + rise, 162, 0, TAU)
    ctx.fillStyle = ink
    ctx.fill()
    ctx.strokeStyle = amber
    ctx.lineWidth = 58
    ctx.stroke()
  }
  const dx = hand[0] - nearArm[2][0],
    dy = hand[1] - nearArm[2][1]
  if (bag) {
    const briefcase = getBriefcasePath(assets)
    ctx.translate(dx, dy)
    ctx.miterLimit = 4
    ctx.fillStyle = ink
    ctx.strokeStyle = amber
    ctx.lineWidth = 58
    ctx.fill(briefcase, 'evenodd')
    ctx.stroke(briefcase)
  }
  ctx.restore()
  return { x: 584.76 + 300.48 + dx, y: 201.33 + 972 + dy, rise }
}

// Generate crisp SVG polyline string for loader walker (body only, no briefcase, throbber head sits above)
export function walkerLoaderFrame(phase) {
  const { rise, body, otherArm, otherLeg } = stride(phase)
  const poly = (pts, extra, join) => {
    const start = extend(pts[0], segDir(pts[1], pts[0]), join === 'miter' ? extra : 0)
    const end = extend(pts.at(-1), segDir(pts.at(-2), pts.at(-1)), extra)
    const all = [start, ...pts.slice(1, -1), end]
    return all.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  }
  const limb = (pts, join) =>
    `<polyline points="${poly(pts, 58, join)}" stroke="#ffffff" stroke-width="270" stroke-linejoin="${join}" stroke-linecap="butt" fill="none"/>` +
    `<polyline points="${poly(pts, 0, join)}" stroke="#dadade" stroke-width="154" stroke-linejoin="${join}" stroke-linecap="butt" fill="none"/>`
  return {
    svg: limb(otherLeg, 'round') + limb(otherArm, 'round') + limb(body, 'miter'),
    headX: 790.186,
    headY: 191 + rise,
  }
}

// Exact Socials hover run choreography (oc() in 3_ifbp_bopq9q.js)
const socialLeave = bezier(0.94, -0.48, 0.65, 0.98)
const socialLand = bezier(0.08, 1.3, 0.4, 1)
const chevronFlight = bezier(0.89, 0.03, 0.57, 1)
export const SOCIAL_RUN_DURATION = 1.56

export function artwork(assets, portrait) {
  const face = mascot(portrait)
  const work = surface(2461, 2580, 0.36, true),
    social = surface(2416.5, 703, 0.44, true),
    head = surface(1632, 1632, 0.4, true)
  const amber = '#ffb500',
    blue = '#0d99ff'

  // Pre-cache all static plate/mask/icon Path2Ds (zero per-frame allocations)
  const workPlatePath = new Path2D(assets['work-ahead-plate'].paths[0])
  const workStripeMask = new Path2D(assets['work-ahead-stripe-mask'].paths[0])
  const workLabelPath = new Path2D()
  workLabelPath.roundRect(0, 2081, 2461, 499, 95)
  const socialsPlatePath = new Path2D(assets['socials-plate'].paths[0])
  const chevronPath = new Path2D(assets['chevron-left'].paths[0])
  const mascotPlatePath = new Path2D(assets['mascot-plate'].paths[0])

  // Static mascot bare plate pre-rendered once so paintHead only blits & composites the head region
  const bareHead = document.createElement('canvas')
  bareHead.width = head.canvas.width
  bareHead.height = head.canvas.height
  {
    const bctx = bareHead.getContext('2d')
    bctx.scale(bareHead.width / 1632, bareHead.height / 1632)
    bctx.fillStyle = 'white'
    bctx.fillRect(0, 0, 1632, 1632)
    paintPlate(bctx, mascotPlatePath, '#e0e0e0', 15)
  }

  // Static Socials bare plate pre-rendered once
  const bareSocial = document.createElement('canvas')
  bareSocial.width = social.canvas.width
  bareSocial.height = social.canvas.height
  {
    const sctx = bareSocial.getContext('2d')
    sctx.scale(bareSocial.width / 2416.5, bareSocial.height / 703)
    sctx.fillStyle = 'white'
    sctx.fillRect(0, 0, 2416.5, 703)
    sctx.save()
    sctx.translate(61.15, 0)
    paintPlate(sctx, socialsPlatePath, blue, 32)
    sctx.restore()
  }

  // Measure Socials label width once
  social.ctx.font = '429.351px Sign'
  const socialLabelWidth = social.ctx.measureText('Socials').width
  const socialMetrics = social.ctx.measureText('Socials')
  const socialBaseline =
    100 + (442.23153 + socialMetrics.fontBoundingBoxAscent - socialMetrics.fontBoundingBoxDescent) / 2

  const grip = {}
  function paintWork(phase = 0, bag = true) {
    const { ctx, texture } = work
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, 2461, 2580)
    ctx.save()
    ctx.translate(73.76, 0)
    paintPlate(ctx, workPlatePath, amber, 45)
    ctx.restore()
    ctx.save()
    ctx.translate(220.59, 138)
    ctx.clip(workStripeMask)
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
    paintPlate(ctx, workLabelPath, amber, 45)
    caption(ctx, 'WORK AHEAD', 124, 2160, 324.188, 333.91364, '#2e2e2e', '#c27f00')
    texture.needsUpdate = true
  }

  // Faithful Socials run-out & passing-chevrons animation (oc() in original)
  function paintSocial(runTime = 0, dt = 0.016) {
    const { ctx, texture, canvas } = social
    ctx.save()
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.drawImage(bareSocial, 0, 0)
    ctx.restore()

    // Clip animated foreground cleanly inside the blue inner plate
    ctx.save()
    ctx.translate(61.15, 0)
    ctx.clip(socialsPlatePath)
    ctx.translate(-61.15, 0)

    const t = clamp(runTime, 0, SOCIAL_RUN_DURATION)
    const shutter = runTime > 0 && runTime < SOCIAL_RUN_DURATION ? (240 / 360) * Math.min(dt, 0.04) : 0
    const halfS = shutter * 0.5
    const cheX = 237.79,
      cheY = 100,
      cheW = 472,
      cheH = 492
    const leaveX = -cheX - cheW
    const enterX = 2416.5 - cheX

    const drawChev = (dx, sc, alpha = 1) => {
      ctx.save()
      ctx.globalAlpha = alpha
      ctx.translate(cheX + dx + cheW / 2, cheY + cheH / 2)
      ctx.scale(sc, sc)
      ctx.translate(-cheW / 2, -cheH / 2)
      ctx.fillStyle = '#0a64b8'
      ctx.translate(-5.88, 8.09)
      ctx.fill(chevronPath)
      ctx.fillStyle = 'white'
      ctx.translate(5.88, -8.09)
      ctx.fill(chevronPath)
      ctx.restore()
    }

    const drawLabel = (dx, sc, alpha = 1) => {
      ctx.save()
      ctx.globalAlpha = alpha
      const cx = 846 + socialLabelWidth / 2,
        cy = 100 + 221
      ctx.translate(cx + dx, cy)
      ctx.scale(sc, sc)
      ctx.translate(-cx, -cy)
      ctx.font = '429.351px Sign'
      ctx.fillStyle = '#0a64b8'
      ctx.fillText('Socials', 846 - 5.88, socialBaseline + 8.09)
      ctx.fillStyle = 'white'
      ctx.fillText('Socials', 846, socialBaseline)
      ctx.restore()
    }

    const blurDraw = (posFn, renderFn) => {
      const travel = halfS > 0 ? Math.abs(posFn(t + halfS) - posFn(t - halfS)) * (canvas.width / 2416.5) : 0
      if (travel <= 2.5) {
        renderFn(t, 1)
        return
      }
      const copies = Math.min(6, Math.max(2, Math.ceil(travel / 5)))
      for (let i = 0; i < copies; i++) {
        const off = (i / (copies - 1) - 0.5) * shutter
        renderFn(t + off, 1 / copies)
      }
    }

    if (runTime <= 0 || runTime >= SOCIAL_RUN_DURATION) {
      drawChev(0, 1, 1)
      drawLabel(0, 1, 1)
    } else {
      // Main chevron leaves left (0..0.45) then lands from right (0.90..1.53)
      if (t < 0.9) {
        const sampleLeave = (tt) => socialLeave(clamp(tt / 0.45))
        if (sampleLeave(t - halfS) < 1) {
          blurDraw(
            (tt) => leaveX * sampleLeave(tt),
            (tt, a) => {
              const p = sampleLeave(tt)
              if (p < 1) drawChev(leaveX * p, lerp(1, 0.8, p), a)
            },
          )
        }
      } else {
        const sampleLand = (tt) => socialLand(clamp((tt - 0.9) / 0.63))
        blurDraw(
          (tt) => lerp(enterX, 0, sampleLand(tt)),
          (tt, a) => {
            const p = sampleLand(tt)
            drawChev(lerp(enterX, 0, p), lerp(0.8, 1, p), a)
          },
        )
      }

      // Label leaves left (0.08..0.53) then lands from right (0.93..1.56)
      const labelOut = -(846 + socialLabelWidth)
      const labelIn = 2416.5 - 846
      if (t < 0.93) {
        const sampleLeave = (tt) => socialLeave(clamp((tt - 0.08) / 0.45))
        if (sampleLeave(t - halfS) < 1) {
          blurDraw(
            (tt) => labelOut * sampleLeave(tt),
            (tt, a) => {
              const p = sampleLeave(tt)
              if (p < 1) drawLabel(labelOut * p, lerp(1, 0.8, p), a)
            },
          )
        }
      } else {
        const sampleLand = (tt) => socialLand(clamp((tt - 0.93) / 0.63))
        blurDraw(
          (tt) => lerp(labelIn, 0, sampleLand(tt)),
          (tt, a) => {
            const p = sampleLand(tt)
            drawLabel(lerp(labelIn, 0, p), lerp(0.8, 1, p), a)
          },
        )
      }

      // 4 passing chevrons streaming right -> left with mid-flight swell (0.35 -> 1.09 -> 0.35)
      for (let k = 0; k < 4; k++) {
        const start = k * 0.08
        if (t + halfS <= start || t - halfS >= start + 0.9) continue
        const samplePass = (tt) => chevronFlight(clamp((tt - start) / 0.9))
        blurDraw(
          (tt) => lerp(enterX, leaveX, samplePass(tt)),
          (tt, a) => {
            if (tt <= start || tt >= start + 0.9) return
            const p = samplePass(tt)
            const sc = lerp(0.35, 1.09, Math.sin(Math.PI * clamp(p)))
            drawChev(lerp(enterX, leaveX, p), sc, a)
          },
        )
      }
    }

    ctx.restore()
    texture.needsUpdate = true
  }

  function paintHead(t) {
    const res = face.step(t)
    if (!res.dirty) return
    const { ctx, texture } = head
    ctx.save()
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.drawImage(bareHead, 0, 0)
    ctx.restore()
    ctx.save()
    ctx.clip(mascotPlatePath)
    // Subtle soft upward inset depth shadow matching original mascot depth config
    ctx.shadowColor = 'rgba(0,0,0,0.16)'
    ctx.shadowBlur = 7
    ctx.shadowOffsetY = -5
    ctx.drawImage(res.canvas, 326.24, 397.4, 996.5, 1066.1)
    ctx.restore()
    texture.needsUpdate = true
  }

  paintWork()
  paintHead(0)
  paintSocial(0)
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
