import { clamp, lerp, rad, still, TAU } from './common.js'

// Full port of original mascot engine (oD/oB/nF/nD/nG/nN in 3_ifbp_bopq9q.js):
// - 90-sample morphed eyelid/lash curves (open <-> lid raise <-> closed blink <-> pleased happy)
// - 60-sample morphed eyebrows & smile (with overshoot, breath lift & exhale shrink)
// - Ear fold, idle glance/bob/swell/tilt, patting breath + post-pat double-blink
// - Per-strand segment-distance hair fluff springs + intermittent wind gusts
// - Knock windup -> 360° flip -> 2.7s dizzy state (spiral eyes, woozy mouth, 3 depth-ordered stars)

const easeInOutCubic = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2)
const norm = (x, a, dur) => clamp((x - a) / dur)

function parsePath(d) {
  const commands = []
  const points = []
  let count = 0
  for (const tok of d.match(/[MLCZ]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) ?? []) {
    if (/^[MLCZ]$/i.test(tok)) {
      if (commands.length) commands.push(String(count))
      commands.push(tok)
      count = 0
    } else {
      points.push(Number(tok))
      if (points.length % 2 === 0) count++
    }
  }
  commands.push(String(count))
  return { commands, points: Float64Array.from(points) }
}

function flattenPath({ commands, points }, segs = 12) {
  const out = []
  let idx = 0
  const next = () => [points[idx++], points[idx++]]
  for (let i = 0; i < commands.length; i += 2) {
    const cmd = commands[i]
    const n = Number(commands[i + 1])
    if (cmd === 'M' || cmd === 'L') {
      for (let k = 0; k < n; k++) out.push(next())
    } else if (cmd === 'C') {
      for (let k = 0; k < n; k += 3) {
        const p0 = out[out.length - 1]
        const [p1, p2, p3] = [next(), next(), next()]
        for (let s = 1; s <= segs; s++) {
          const u = s / segs,
            v = 1 - u
          out.push([
            v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0],
            v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1],
          ])
        }
      }
    }
  }
  return out
}

function resampleArc(pts, count) {
  const dist = [0]
  for (let i = 1; i < pts.length; i++) {
    dist.push(dist[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  }
  const total = dist[dist.length - 1]
  const out = []
  let j = 1
  for (let i = 0; i < count; i++) {
    const target = (total * i) / (count - 1)
    while (j < pts.length - 1 && dist[j] < target) j++
    const span = dist[j] - dist[j - 1] || 1
    const u = clamp((target - dist[j - 1]) / span)
    out.push([lerp(pts[j - 1][0], pts[j][0], u), lerp(pts[j - 1][1], pts[j][1], u)])
  }
  return out
}

function splitTopBottom(pts, count) {
  let minI = 0,
    maxI = 0
  for (let i = 1; i < pts.length; i++) {
    if (pts[i][0] < pts[minI][0]) minI = i
    if (pts[i][0] > pts[maxI][0]) maxI = i
  }
  const slice = (a, b) => {
    const res = []
    for (let i = a; ; i = (i + 1) % pts.length) {
      res.push(pts[i])
      if (i === b) return res
    }
  }
  const a = slice(minI, maxI)
  const b = slice(maxI, minI).reverse()
  const avgY = (arr) => arr.reduce((s, [, y]) => s + y, 0) / arr.length
  const [top, bottom] = avgY(a) <= avgY(b) ? [a, b] : [b, a]
  return { top: resampleArc(top, count), bottom: resampleArc(bottom, count) }
}

const sampleBands = (d, count) => splitTopBottom(flattenPath(parsePath(d)), count)

function evalPolylineY(pts, x) {
  if (x <= pts[0][0]) return pts[0][1]
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]
    const [x1, y1] = pts[i]
    if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0 || 1)
  }
  return pts[pts.length - 1][1]
}

function buildRibbonPath(a, b, t) {
  const p = new Path2D()
  const { top: at, bottom: ab } = a
  const { top: bt, bottom: bb } = b
  if (!at.length) return p
  p.moveTo(lerp(at[0][0], bt[0][0], t), lerp(at[0][1], bt[0][1], t))
  for (let i = 1; i < at.length; i++) {
    p.lineTo(lerp(at[i][0], bt[i][0], t), lerp(at[i][1], bt[i][1], t))
  }
  for (let i = ab.length - 1; i >= 0; i--) {
    p.lineTo(lerp(ab[i][0], bb[i][0], t), lerp(ab[i][1], bb[i][1], t))
  }
  p.closePath()
  return p
}

function sampleKeys(keys, t) {
  if (t <= keys[0][0]) return keys[0][1]
  for (let i = 1; i < keys.length; i++) {
    const [t0, v0] = keys[i - 1]
    const [t1, v1] = keys[i]
    if (t <= t1) return lerp(v0, v1, easeInOutCubic((t - t0) / Math.max(t1 - t0, 1e-6)))
  }
  return keys[keys.length - 1][1]
}

function makeSpring() {
  let x = 0,
    v = 0
  return {
    step(target, dt, period, damping) {
      if (target === 0 && x === 0 && v === 0) return 0
      const w = TAU / Math.max(period, 0.05)
      const k = w * w,
        c = 2 * damping * w
      let rem = Math.min(dt, 0.05)
      while (rem > 0) {
        const h = Math.min(rem, 1 / 240)
        v += (k * (target - x) - c * v) * h
        x += v * h
        rem -= h
      }
      if (target === 0 && Math.abs(x) < 1e-5 && Math.abs(v) < 1e-5) x = v = 0
      return x
    },
    get value() {
      return x
    },
  }
}

const HEAD_TILTS = [
  [
    [0, 0],
    [0.55, 0.3],
    [1.43, 0.3],
    [1.93, -0.3],
    [3.18, -0.3],
    [3.65, 0],
  ],
  [
    [0, 0],
    [0.55, 0.6],
    [1.43, 0.6],
    [1.93, -0.6],
    [3.18, -0.6],
    [3.65, 0],
  ],
  [
    [0, 0],
    [0.55, 0.6],
    [1.15, -0.18],
    [2.4, -0.18],
    [2.87, 0],
  ],
  [
    [0, 0],
    [0.55, -1],
    [1.43, -1],
    [1.93, 0.7],
    [3.18, 1],
    [3.72, 0],
  ],
]
const SWELL_KEYS = [
  [0, 0],
  [0.43, 0],
  [0.67, 1],
  [1.77, 1],
  [1.97, 0],
  [2.82, 0],
]

const EAR_FOLD_MATRIX = [0.955, 0.2967, -0.2967, 0.955, 246.8577, 134]
const EAR_CLIP = new Path2D('M98 56H344V377H292V207H98Z')
const SPIRAL_PATH = (() => {
  const p = new Path2D()
  for (let i = 0; i <= 64; i++) {
    const a = i / 64,
      ang = a * 2.1 * TAU
    const x = Math.cos(ang) * 15.5 * a
    const y = Math.sin(ang) * 15.5 * a
    if (i === 0) p.moveTo(x, y)
    else p.lineTo(x, y)
  }
  return p
})()
const STAR_PATH = new Path2D(
  'M0 -10C1.2 -3.4 3.4 -1.2 10 0C3.4 1.2 1.2 3.4 0 10C-1.2 3.4 -3.4 1.2 -10 0C-3.4 -1.2 -1.2 -3.4 0 -10Z',
)

const LID_TOP_PTS = [
  [4.1, 45.2],
  [10, 40.3],
  [16.8, 35],
  [24, 30.2],
  [31.6, 26.4],
  [42, 21],
  [53.1, 15.5],
  [65, 14.3],
  [77.5, 13.8],
  [91.5, 16.8],
  [99.3, 18.2],
  [110, 20],
]
const LID_SIDE_PTS = [
  [91.3, 19],
  [90, 28],
  [88, 36],
  [84.8, 44.2],
  [82.4, 51.4],
]
const LID_BOT_PTS = [
  [-2, 45],
  [4.5, 46.5],
  [9, 51],
  [15.1, 56.6],
  [25.1, 58.4],
  [39.1, 57.3],
  [53.2, 56],
  [67.2, 53.8],
  [79.6, 52],
  [84, 51.5],
  [112, 50],
]
const toFaceSpace = ([x, y]) => [224.4 + 0.57 * x, 295.36 + 0.57 * y]
const MIRROR_X = 207.3 + 224.4
const MIRROR_Y = 291.8 - 295.36
const EYE_CENTERS = [
  [178, 309],
  [252, 311],
]
const IRIS_HOMES = [
  [185.5, 313],
  [428.8 - 185.5, 316],
]
const PAT_BOX = { x: 145, y: 182, w: 150, h: 82 }

const rotateAt = (ctx, x, y, deg) => {
  ctx.translate(x, y)
  ctx.rotate(rad(deg))
  ctx.translate(-x, -y)
}

export function mascot(art) {
  // Pre-cache every static Path2D once (zero per-frame Path2D allocations)
  const parts = {
    jaw: new Path2D(art.jaw),
    mane: new Path2D(art.mane),
    ear: new Path2D(art.ear),
    bentEar: new Path2D(art.bentEar),
    cut: new Path2D(art.cut),
    sideGap: new Path2D(art.sideGap),
    iris: new Path2D(art.iris),
    details: art.details.map((d) => new Path2D(d)),
  }

  const strands = art.strands.map((s, idx) => ({
    ...s,
    path: new Path2D(s.d),
    gapPath: s.gap ? new Path2D(s.gap) : null,
    sign: s.tip[1] >= s.root[1] ? -1 : 1,
    phase: 0.03 * s.tip[0],
    periodScale: 0.85 + ((0.618 * idx) % 1) * 0.3,
    fluff: makeSpring(),
    knock: makeSpring(),
  }))

  // Precompute brow, smile, and 90-point morphed eyelid bands once
  const browPairs = [0, 1].map((i) => ({
    from: sampleBands(art.details[i], 60),
    to: sampleBands(art.pleased[i], 60),
  }))
  const restBrows = browPairs.map((b) => buildRibbonPath(b.from, b.from, 0))

  const smileFull = sampleBands(art.smile, 60)
  const smileCenterY =
    (smileFull.top[0][1] +
      smileFull.bottom[0][1] +
      smileFull.top[smileFull.top.length - 1][1] +
      smileFull.bottom[smileFull.bottom.length - 1][1]) /
    4
  const smileMid = smileFull.top.map((p, i) => (p[1] + smileFull.bottom[i][1]) / 2)
  const smileFlat = {
    top: smileFull.top.map(([x, y], i) => [x, smileCenterY + y - smileMid[i]]),
    bottom: smileFull.bottom.map(([x, y], i) => [x, smileCenterY + y - smileMid[i]]),
  }
  const smilePeak = smileFull.top.reduce((a, b) => (b[1] < a[1] ? b : a))
  const smileBud = {
    top: smileFull.top.map(([x, y]) => [lerp(smilePeak[0], x, 0.22), lerp(smilePeak[1], y, 0.14)]),
    bottom: smileFull.bottom.map(([x, y]) => [lerp(smilePeak[0], x, 0.22), lerp(smilePeak[1], y, 0.14)]),
  }
  const smileCenter = [
    (Math.min(...smileFull.top.map(([x]) => x)) + Math.max(...smileFull.top.map(([x]) => x))) / 2,
    (Math.min(...smileFull.top.map(([, y]) => y)) + Math.max(...smileFull.bottom.map(([, y]) => y))) / 2,
  ]

  // Eyelid morph tables (90 samples)
  const rawLash = parsePath(art.lash)
  for (let i = 0; i < rawLash.points.length; i += 2) {
    const x = rawLash.points[i],
      y = rawLash.points[i + 1]
    const boost = 2.4 * Math.max(1 - x / 24, 0)
    if (boost > 0) {
      const upper = y < evalPolylineY(LID_TOP_PTS, x) - 2.4
      rawLash.points[i + 1] = y + (upper ? -boost : 0.35 * boost)
    }
  }
  const liftPt = ([x, y], amt) => {
    const t = evalPolylineY(LID_TOP_PTS, x)
    const b = evalPolylineY(LID_BOT_PTS, x)
    const w = y <= t ? 1 : y >= b ? 0 : (b - y) / Math.max(b - t, 0.001)
    return [x, y - w * amt * Math.sin(Math.PI * clamp(x / 100))]
  }
  const lashOpen = splitTopBottom(flattenPath(rawLash).map(toFaceSpace), 90)
  const makeRaisedLash = (amt) => {
    const pts = new Float64Array(rawLash.points.length)
    for (let i = 0; i < rawLash.points.length; i += 2) {
      ;[pts[i], pts[i + 1]] = liftPt([rawLash.points[i], rawLash.points[i + 1]], amt)
    }
    return splitTopBottom(flattenPath({ commands: rawLash.commands, points: pts }).map(toFaceSpace), 90)
  }
  const lashUp = makeRaisedLash(1)
  const lashDown = makeRaisedLash(-1)
  const lidClosed = sampleBands(art.closed, 90)
  const lidPleased = [
    splitTopBottom(
      flattenPath(parsePath(art.happyLeft)).map(([x, y]) => [MIRROR_X - x, y - MIRROR_Y]),
      90,
    ),
    sampleBands(art.happyRight, 90),
  ]
  const openUpper = [...LID_TOP_PTS.slice(0, 10), ...LID_SIDE_PTS].map(toFaceSpace)
  const openLower = [...LID_BOT_PTS].reverse().slice(1, -1).map(toFaceSpace)
  const upperLiftDelta = [...LID_TOP_PTS.slice(0, 10), ...LID_SIDE_PTS].map(
    (p, i) => toFaceSpace(liftPt(p, 1))[1] - openUpper[i][1],
  )
  const closedBottomY = [...openUpper, ...openLower].map(([x]) => evalPolylineY(lidClosed.bottom, x))
  const lidCache = [null, null]

  function getLid(eyeIdx, shut, raise, pleased) {
    const sQ = Math.round(500 * clamp(shut)) / 500
    const rQ = Math.round(20 * clamp(raise, -1, 1)) / 20
    const pQ = Math.round(500 * clamp(pleased)) / 500
    const hit = lidCache[eyeIdx]
    if (hit && hit.s === sQ && hit.r === rQ && hit.p === pQ) return hit.res
    const u = easeInOutCubic(sQ)
    const target = lidPleased[eyeIdx]
    const raised = rQ >= 0 ? lashUp : lashDown
    const rAbs = Math.abs(rQ)
    const lash = new Path2D()
    for (let i = 0; i < lashOpen.top.length; i++) {
      const ox = lerp(lashOpen.top[i][0], raised.top[i][0], rAbs)
      const oy = lerp(lashOpen.top[i][1], raised.top[i][1], rAbs)
      const cx = lerp(lidClosed.top[i][0], target.top[i][0], pQ)
      const cy = lerp(lidClosed.top[i][1], target.top[i][1], pQ)
      const x = lerp(ox, cx, u),
        y = lerp(oy, cy, u)
      if (i === 0) lash.moveTo(x, y)
      else lash.lineTo(x, y)
    }
    for (let i = lashOpen.bottom.length - 1; i >= 0; i--) {
      const ox = lerp(lashOpen.bottom[i][0], raised.bottom[i][0], rAbs)
      const oy = lerp(lashOpen.bottom[i][1], raised.bottom[i][1], rAbs)
      const cx = lerp(lidClosed.bottom[i][0], target.bottom[i][0], pQ)
      const cy = lerp(lidClosed.bottom[i][1], target.bottom[i][1], pQ)
      lash.lineTo(lerp(ox, cx, u), lerp(oy, cy, u))
    }
    lash.closePath()

    const opening = new Path2D()
    const total = openUpper.length + openLower.length
    for (let i = 0; i < total; i++) {
      const isUp = i < openUpper.length
      const x = isUp ? openUpper[i][0] : openLower[i - openUpper.length][0]
      const y0 = isUp ? openUpper[i][1] + upperLiftDelta[i] * rQ : openLower[i - openUpper.length][1]
      let cy = closedBottomY[i]
      if (pQ > 0) {
        const yP = evalPolylineY(target.bottom, x)
        cy = lerp(cy, yP, pQ)
      }
      const y = lerp(y0, cy, u)
      if (i === 0) opening.moveTo(x, y)
      else opening.lineTo(x, y)
    }
    opening.closePath()
    const res = { lash, opening }
    lidCache[eyeIdx] = { s: sQ, r: rQ, p: pQ, res }
    return res
  }

  let cachedBrowQ = 0
  let cachedBrows = restBrows
  let cachedSmileQ = -1
  let cachedFadeQ = -1
  let cachedSmilePath = new Path2D()

  function getSmile(grow, flatten) {
    const gQ = Math.round(500 * grow)
    const fQ = Math.round(500 * flatten)
    if (gQ === cachedSmileQ && fQ === cachedFadeQ) return cachedSmilePath
    cachedSmileQ = gQ
    cachedFadeQ = fQ
    const u = gQ / 500
    const back = 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2
    const fl = fQ / 500
    const p = new Path2D()
    for (let i = 0; i < smileBud.top.length; i++) {
      const gx = lerp(smileBud.top[i][0], smileFull.top[i][0], back)
      const gy = lerp(smileBud.top[i][1], smileFull.top[i][1], back)
      const x = lerp(gx, smileFlat.top[i][0], fl)
      const y = lerp(gy, smileFlat.top[i][1], fl)
      if (i === 0) p.moveTo(x, y)
      else p.lineTo(x, y)
    }
    for (let i = smileBud.bottom.length - 1; i >= 0; i--) {
      const gx = lerp(smileBud.bottom[i][0], smileFull.bottom[i][0], back)
      const gy = lerp(smileBud.bottom[i][1], smileFull.bottom[i][1], back)
      p.lineTo(lerp(gx, smileFlat.bottom[i][0], fl), lerp(gy, smileFlat.bottom[i][1], fl))
    }
    p.closePath()
    cachedSmilePath = p
    return p
  }

  // State machine variables (exact original dynamics)
  const drawing = document.createElement('canvas')
  drawing.width = 590
  drawing.height = 626
  const ctx = drawing.getContext('2d')

  let lastT = -1
  let startT = -1
  let windPhase = 0
  let nextGust = Infinity

  // Pointer & patting state
  let pointer = null
  let smoothPtr = { x: 221, y: 270 }
  let lookBlend = 0
  let nearEyeBlend = 0
  let accumMoveX = 0
  let smoothVelX = 0
  let rubDist = 0
  let rubTurns = 0
  let rubSign = 0
  let rubAccum = 0
  let pleased = 0
  let rocked = 0
  let exhaling = false
  let exhaleStart = 0
  let exhalePeak = 0
  let earFlip = 0
  const patLean = makeSpring()

  // Idle eye state
  let blinkAt = -Infinity
  let nextBlink = Infinity
  let glanceX = 0,
    glanceY = 0,
    targetGlanceX = 0,
    targetGlanceY = 0,
    nextGlance = 0
  let prevLookU = 0,
    prevLookV = 0
  let tiltAnim = null
  let nextTilt = Infinity
  let winkHold = 0

  // Knock / windup / 360° flip / 2.7s dizzy state (sO + eu)
  let knockWound = 0 // degrees, triggers 360 flip at ±54°
  let knockAngle = 0 // sign Y rotation in radians
  let knockVel = 0
  let flipDir = 0
  let flipStart = -10
  let flipActive = false
  let dizzyStart = -10
  let swirled = 0
  let orbit = 0
  let woozy = 0
  let stars = 0
  let woundShut = 0
  let flipTime = 0
  const dazeLean = makeSpring()
  const dazeIris = makeSpring()
  let smoothTurnRate = 0

  function move(x, y, dx, dy, t) {
    pointer = { x, y, t }
    accumMoveX += dx
    if (x >= PAT_BOX.x && x <= PAT_BOX.x + PAT_BOX.w && y >= PAT_BOX.y && y <= PAT_BOX.y + PAT_BOX.h) {
      if (Math.abs(dx) > 0.2) {
        rubAccum += dx
        rubDist += Math.abs(dx)
        const s = Math.sign(dx)
        if (rubSign !== 0 && s !== rubSign) rubTurns++
        rubSign = s
      }
    }
  }

  function knock(side, t) {
    // Wind up sign rotation per tap; reaching 54° launches a 360° flip + 2.7s dizzy spell
    knockWound = clamp(knockWound + side * 15, -65, 65)
    knockVel += side * 5.2
    if (Math.abs(knockWound) >= 54 && !flipActive) {
      flipActive = true
      flipDir = Math.sign(knockWound) || side
      flipStart = t
      dizzyStart = t + 0.52
      knockWound = 0
      knockVel = flipDir * 14
      return true
    }
    return false
  }

  function stepKnockAngle(t, dt) {
    if (still.matches) {
      knockAngle = 0
      knockVel = 0
      flipActive = false
      return 0
    }
    const prev = knockAngle
    if (flipActive) {
      const u = clamp((t - flipStart) / 0.72)
      const ease = 1 - (1 - u) ** 3.2
      knockAngle = flipDir * TAU * ease
      if (u >= 1) {
        flipActive = false
        knockAngle = 0
        knockVel = flipDir * 2.2
      }
    } else {
      // Decay windup gently so 4-5 rapid taps reliably trigger 360° flip + dizzy spell
      knockWound *= Math.exp(-dt * 1.1)
      if (Math.abs(knockWound) < 0.15) knockWound = 0
      const target = rad(knockWound)
      const omega = TAU / 0.52
      knockVel += (omega * omega * (target - knockAngle) - 2 * 0.42 * omega * knockVel) * dt
      knockAngle += knockVel * dt
      if (Math.abs(target - knockAngle) < 0.0005 && Math.abs(knockVel) < 0.005) {
        knockAngle = target
        knockVel = 0
      }
    }
    const turnRate = dt > 0 ? (knockAngle - prev) / dt : 0
    smoothTurnRate += (turnRate - smoothTurnRate) * (1 - Math.exp(-dt / 0.04))
    return knockAngle
  }

  function drawStars(front) {
    for (let j = 0; j < 3; j++) {
      const a = (orbit + j / 3) * TAU
      const s = Math.sin(a)
      if (s >= 0 !== front) continue
      const sc = stars * (1 + 0.28 * s)
      ctx.save()
      ctx.translate(219 + 92 * Math.cos(a), 206 + 25 * s)
      ctx.scale(sc, sc)
      if (front) {
        ctx.globalCompositeOperation = 'destination-out'
        ctx.lineJoin = 'round'
        ctx.lineWidth = 8
        ctx.stroke(STAR_PATH)
        ctx.globalCompositeOperation = 'source-over'
      }
      ctx.fill(STAR_PATH)
      ctx.restore()
    }
  }

  let hasRenderedStatic = false

  function step(t) {
    const dt = lastT < 0 ? 0 : Math.min(0.08, Math.max(0, t - lastT))
    lastT = t
    if (startT < 0) startT = t
    const now = still.matches ? 0 : t

    stepKnockAngle(now, dt)

    if (still.matches && hasRenderedStatic) {
      return { canvas: drawing, dirty: false }
    }
    hasRenderedStatic = true

    const introRamp = easeInOutCubic(clamp((now - startT) / 1.6))

    // Daze & dizzy timeline (2.7s dizzy + blink recovery + head shake)
    const sinceDizzy = now - dizzyStart
    const isDizzy = sinceDizzy >= 0 && sinceDizzy < 2.7
    const wakeAt = 2.7 + 0.12 + 0.3
    const endRecover = wakeAt + 0.28
    const isDazed = flipActive || (sinceDizzy >= 0 && sinceDizzy < endRecover)
    flipTime = flipActive ? flipTime + dt : 0

    const woundRatio = clamp(Math.abs(knockWound) / 54)
    const woundTarget = easeInOutCubic(norm(woundRatio, 0.3, 0.55))
    woundShut += (woundTarget - woundShut) * (1 - Math.exp(-dt / (woundTarget > woundShut ? 0.08 : 0.16)))
    if (woundTarget === 0 && woundShut < 0.002) woundShut = 0

    let swirlAmt = 0
    let dazeShut = 0
    if (sinceDizzy >= 0 && sinceDizzy < 2.7 + 0.12) {
      swirlAmt = 1 - 0.75 * easeInOutCubic(norm(sinceDizzy, 2.7, 0.12))
    } else if (sinceDizzy >= 0) {
      const postBlinkU = norm(sinceDizzy, endRecover + 0.16, 0.2)
      const postBlink = postBlinkU > 0 && postBlinkU < 1 ? Math.sin(Math.PI * postBlinkU) ** 0.8 : 0
      dazeShut = Math.max(
        woundShut,
        easeInOutCubic(norm(flipTime, 0, 0.09)),
        sinceDizzy < endRecover ? 1 - easeInOutCubic(norm(sinceDizzy, wakeAt, 0.28)) : 0,
        postBlink,
      )
    } else {
      dazeShut = Math.max(woundShut, easeInOutCubic(norm(flipTime, 0, 0.09)))
    }

    if (isDizzy || swirlAmt > 0) {
      const u = norm(sinceDizzy, 0, 2.7)
      swirled += (1.5 - 0.95 * u) * dt
      orbit += 0.72 * dt
    }
    const dizzyFlag = isDizzy ? 1 : 0
    woozy += (dizzyFlag - woozy) * (1 - Math.exp(-dt / 0.09))
    stars += (dizzyFlag - stars) * (1 - Math.exp(-dt / (dizzyFlag ? 0.14 : 0.07)))
    if (!isDizzy && woozy < 0.002) woozy = 0
    if (!isDizzy && stars < 0.12) stars = 0

    let leanExtra = dazeLean.step(clamp(-1.3 * smoothTurnRate - 5 * (knockWound / 54), -7, 7), dt, 0.36, 0.32)
    if (isDizzy) {
      const sIn = easeInOutCubic(norm(sinceDizzy, 0.3, 0.6)) * (1 - 0.45 * norm(sinceDizzy, 0, 2.7))
      const sOut = easeInOutCubic(norm(sinceDizzy, 2.35, 0.35))
      leanExtra += 5 * sIn * (1 - sOut) * Math.sin((sinceDizzy / 1.25) * TAU)
    } else if (sinceDizzy >= 2.7 + 0.072 && sinceDizzy < endRecover) {
      const rs = sinceDizzy - 2.7 - 0.072
      leanExtra += 4.5 * Math.exp(-rs / 0.17) * Math.sin((rs / 0.15) * TAU)
    }
    const irisExtra = clamp(dazeIris.step(clamp(-2.2 * smoothTurnRate, -7, 7), dt, 0.28, 0.4), -7, 7)

    // Patting state machine
    const decay = Math.exp(-dt / 0.6)
    rubDist *= decay
    rubTurns *= decay
    const isRubbing = !isDazed && rubDist >= 80 && rubTurns >= 2
    const warmK = Math.min(1, dt / 0.25)
    rocked += ((isRubbing ? 1 : 0) - rocked) * warmK

    let breath = 0,
      mouthLift = 0,
      mouthFade = 0,
      mouthGrow = null,
      patBlink = 0
    let earFoldTarget = pleased > 0.5

    if (isRubbing) {
      exhaling = false
      pleased += (1 - pleased) * warmK
    } else if (pleased > 0 || exhaling) {
      if (!exhaling) {
        exhaling = true
        exhaleStart = now
        exhalePeak = pleased
      }
      const et = now - exhaleStart
      const holdEnd = 0.5
      const inhaleEnd = holdEnd + 1.95
      const exhaleEnd = inhaleEnd + 0.7
      const openEnd = inhaleEnd + 0.45
      const s =
        et < inhaleEnd
          ? easeInOutCubic(norm(et, holdEnd, 1.95))
          : 1 - easeInOutCubic(norm(et, inhaleEnd, 0.7))
      breath = s * 7.6
      const mOut = easeInOutCubic(norm(et, inhaleEnd, 0.7))
      mouthLift = (et < inhaleEnd ? s : 1 - 1.5 * mOut) * 5.8
      mouthGrow = exhalePeak
      mouthFade = mOut
      pleased = exhalePeak * (1 - easeInOutCubic(norm(et, inhaleEnd, 0.45)))
      earFoldTarget = exhalePeak > 0.5 && et < inhaleEnd
      // Post-pat double-blink
      const bp = 0.08 + 0.055
      for (let b = 0; b < 2; b++) {
        const bt = et - (openEnd + 0.1 + b * (bp + 0.1))
        if (exhalePeak > 0.3 && bt > 0 && bt < bp) {
          patBlink = bt < 0.08 ? easeInOutCubic(bt / 0.08) : 1 - easeInOutCubic((bt - 0.08) / 0.055)
        }
      }
      if (et > Math.max(exhaleEnd, inhaleEnd + 0.7, openEnd + 2 * (bp + 0.1))) {
        exhaling = false
        pleased = 0
        breath = 0
        mouthLift = 0
        mouthFade = 0
        mouthGrow = null
      }
    }

    const rubRate = dt > 0 ? rubAccum / dt : 0
    rubAccum = 0
    earFlip = earFoldTarget ? Math.min(1, earFlip + dt / 0.5) : Math.max(0, earFlip - dt / 0.5)
    const earFlipEase = earFlip < 0.5 ? 16 * earFlip ** 5 : 1 - (-2 * earFlip + 2) ** 5 / 2
    const earTurn = (earFlipEase < 0.5 ? 2 * earFlipEase : 2 * earFlipEase - 2) * 25
    const patLeanVal = patLean.step(clamp((rubRate / 1000) * 6, -8, 8), dt, 0.5, 0.28)
    const patBusy = isRubbing || exhaling || pleased > 0

    // Pointer tracking & eye look / wink / idle life
    const ptrActive = !isDazed && pointer && now - pointer.t < 2.2
    if (ptrActive) {
      const k = 1 - Math.exp(-dt / 0.16)
      smoothPtr.x = lerp(smoothPtr.x, pointer.x, k)
      smoothPtr.y = lerp(smoothPtr.y, pointer.y, k)
    }
    const nearNow = ptrActive && !patBusy
    lookBlend = clamp(lookBlend + (nearNow ? 1 : -1) * (dt / 0.6))
    nearEyeBlend += ((ptrActive ? 1 : 0) - nearEyeBlend) * (1 - Math.exp(-dt / (ptrActive ? 0.08 : 0.12)))
    const lookU = easeInOutCubic(lookBlend)
    const idleW = 1 - lookU

    if (now >= nextGlance) {
      if (Math.random() < 0.4) {
        targetGlanceX = 0
        targetGlanceY = 0
      } else {
        targetGlanceX = (Math.random() * 2 - 1) * 0.57 * 9 * introRamp
        targetGlanceY = (Math.random() * 2 - 1) * 0.57 * 6 * introRamp
      }
      nextGlance = now + 1.2 + Math.random() * 2.0
    }
    const glK = 1 - Math.exp(-dt / 0.09)
    glanceX += (targetGlanceX - glanceX) * glK
    glanceY += (targetGlanceY - glanceY) * glK
    const bob = Math.cos((now / 5.8) * TAU) * 0.23 * 6 * introRamp

    if (nextBlink === Infinity) nextBlink = now + 9.4 + Math.random() * 2.4
    const blinkDur = 0.125 + 0.04 + 0.445
    const bElapsed = now - blinkAt
    const blinkShut =
      bElapsed < 0
        ? 0
        : bElapsed < 0.125
          ? (bElapsed / 0.125) ** 3
          : bElapsed < 0.165
            ? 1
            : bElapsed < blinkDur
              ? 1 - easeInOutCubic((bElapsed - 0.165) / 0.445)
              : 0
    const blinkDip = blinkShut * 0.31 * 6

    const lookOffsets = IRIS_HOMES.map(([ex, ey]) => {
      let lx = 0,
        ly = 0
      if (lookU > 0) {
        const dx = smoothPtr.x - ex
        const dy = smoothPtr.y - ey
        const d = Math.hypot(dx, dy)
        if (d >= 0.5) {
          const s = Math.min(d / 60, 1) / d
          lx = dx * s * 9
          ly = dy * s * 6
        }
      }
      return [lx * lookU + glanceX * idleW, ly * lookU + (glanceY + bob) * idleW + blinkDip]
    })

    const curU = lookOffsets[0][0] / 9,
      curV = lookOffsets[0][1] / 6
    const gazeSpeed = dt > 0 ? Math.hypot(curU - prevLookU, curV - prevLookV) / dt : 0
    prevLookU = curU
    prevLookV = curV
    if (!flipActive && bElapsed > blinkDur + 0.4 && (now >= nextBlink || gazeSpeed > 3)) {
      blinkAt = now
      nextBlink = now + 9.4 + Math.random() * 2.4
    }

    const swell = 1 + sampleKeys(SWELL_KEYS, now % 2.82) * 0.06 * introRamp
    if (nextTilt === Infinity) nextTilt = now + 1.5 + Math.random() * 1.5
    if (!tiltAnim && now >= nextTilt && idleW > 0.5) {
      tiltAnim = { keys: HEAD_TILTS[Math.floor(Math.random() * HEAD_TILTS.length)], from: now }
    }
    let idleTilt = 0
    if (tiltAnim) {
      const tt = now - tiltAnim.from
      idleTilt = sampleKeys(tiltAnim.keys, tt) * 2.4
      if (tt >= tiltAnim.keys[tiltAnim.keys.length - 1][0]) {
        tiltAnim = null
        nextTilt = now + 1.5 + Math.random() * 1.5
      }
    }

    // Hair wind gusts + segment-distance fluff springs
    if (nextGust === Infinity) nextGust = now + 5.5 * (0.5 + Math.random())
    if (now >= nextGust + 5.8) nextGust = Math.max(nextGust + 5.8, now) + 5.5 * (0.5 + Math.random())
    let gustEnv = 0
    if (now >= nextGust) {
      const gu = (now - nextGust) / 5.8
      const sm = (u) => u * u * (3 - 2 * u)
      gustEnv = gu <= 0 || gu >= 1 ? 0 : gu < 0.25 ? sm(gu / 0.25) : 1 - sm((gu - 0.25) / 0.75)
    }
    windPhase += dt * 0.65 * (1 + 1.9 * gustEnv)
    const windStrength = 2.2 * introRamp * (1 + 2.6 * gustEnv)
    const velX = dt > 0 ? accumMoveX / dt : 0
    accumMoveX = 0
    smoothVelX += (velX - smoothVelX) * Math.min(1, 12 * dt)

    // Expression & brows/mouth
    const exprBase = woozy > 0 ? woozy : pleased
    const exprEyes = woozy > 0 ? 0 : easeInOutCubic(clamp(exprBase))
    const exprBrow = easeInOutCubic(clamp((exprBase - 0.18) / 0.82))
    const browQ = Math.round(500 * exprBrow)
    if (browQ !== cachedBrowQ) {
      cachedBrowQ = browQ
      cachedBrows =
        browQ === 0
          ? restBrows
          : [
              buildRibbonPath(browPairs[0].from, browPairs[0].to, browQ / 500),
              buildRibbonPath(browPairs[1].from, browPairs[1].to, browQ / 500),
            ]
    }
    const smileVal = woozy > 0 ? 0 : (mouthGrow ?? clamp((exprBase - 0.36) / 0.64))
    const smiling = smileVal > 0.001

    // Right eye naturally winks when idle/not hovered; opens cleanly on hover
    winkHold = patBusy || isDazed ? 1 : Math.max(winkHold - dt / 0.3, 0)
    const rightWink = (1 - nearEyeBlend) * (1 - easeInOutCubic(winkHold))
    const rockTilt = rocked * 2.5 * Math.sin((now / 1.1) * TAU)
    const totalLean = patLeanVal + leanExtra
    const eyeShiftX = lookOffsets[0][0] * 0.11
    const eyeShiftY = lookOffsets[0][1] * 0.11
    const eyeTilt = idleTilt * idleW + rockTilt

    // Draw full mascot onto 590x626 high-res canvas
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, drawing.width, drawing.height)
    ctx.setTransform(2, 0, 0, 2, 295 - 442, 313 - 493 - 2 * breath)
    ctx.fillStyle = ctx.strokeStyle = '#b0b0b0'
    rotateAt(ctx, 221, 377, totalLean)

    if (stars > 0) drawStars(false)

    ctx.fill(parts.jaw, 'evenodd')
    ctx.fill(parts.mane)

    // Lower ear base
    ctx.save()
    ctx.beginPath()
    ctx.rect(98, 206, 246, 261)
    ctx.clip()
    ctx.fill(parts.ear)
    ctx.restore()

    // Upper articulated / folding ear
    ctx.save()
    ctx.clip(EAR_CLIP)
    rotateAt(ctx, 229, 206, earTurn)
    if (earFlipEase >= 0.5) {
      ctx.transform(...EAR_FOLD_MATRIX)
      ctx.fill(parts.bentEar)
    } else {
      ctx.fill(parts.ear)
    }
    ctx.restore()

    // Compute strand angles (wind + segment-distance pointer fluff + knock inertia)
    const strandAngles = strands.map((s, idx) => {
      const wind = windStrength * (0.6 + 0.4 * Math.sin(1.9 * windPhase - s.phase)) * s.sign
      let weight = 0
      if (ptrActive) {
        const hx = s.tip[0] - s.root[0],
          hy = s.tip[1] - s.root[1]
        const proj = clamp(((pointer.x - s.root[0]) * hx + (pointer.y - s.root[1]) * hy) / (hx * hx + hy * hy || 1))
        const dist = Math.hypot(pointer.x - s.root[0] - proj * hx, pointer.y - s.root[1] - proj * hy) / 48
        if (dist < 1) weight = (1 - dist) * (1 - dist) * (1 + 2 * dist)
      }
      const fluffTarget = clamp((smoothVelX * 0.012) * weight, -14, 14) * s.sign
      const fluff = s.fluff.step(fluffTarget, dt, 0.6 * s.periodScale, 0.35)
      const kIn = s.knock.step(clamp(-1.9 * smoothTurnRate, -11, 11), dt, 0.32 + (idx % 4) * 0.05, 0.32)
      return clamp(wind + fluff + clamp(kIn, -14.3, 14.3), -22, 22)
    })

    // Back hair strands
    for (let i = 0; i < strands.length; i++) {
      if (strands[i].front) continue
      ctx.save()
      rotateAt(ctx, strands[i].root[0], strands[i].root[1], strandAngles[i])
      ctx.fill(strands[i].path)
      ctx.restore()
    }

    // Face cutout
    ctx.globalCompositeOperation = 'destination-out'
    ctx.fill(parts.cut)
    ctx.fill(parts.sideGap)
    ctx.globalCompositeOperation = 'source-over'

    // Front bangs with cached gap cutouts
    for (let i = 0; i < strands.length; i++) {
      const s = strands[i]
      if (!s.front) continue
      if (s.gapPath) {
        ctx.save()
        rotateAt(ctx, s.root[0], s.root[1], strandAngles[i])
        ctx.globalCompositeOperation = 'destination-out'
        ctx.fill(s.gapPath)
        ctx.globalCompositeOperation = 'source-over'
        ctx.restore()
      }
      ctx.save()
      rotateAt(ctx, s.root[0], s.root[1], strandAngles[i])
      ctx.fill(s.path)
      ctx.restore()
    }

    // Brows (morphed) + cheek sparkles
    for (let i = 0; i < parts.details.length; i++) {
      ctx.fill(i < 2 ? cachedBrows[i] : parts.details[i])
    }

    // Dizzy woozy wave mouth
    if (woozy > 0.001) {
      ctx.save()
      ctx.translate(smileCenter[0], smileCenter[1])
      ctx.globalAlpha = clamp(2.5 * woozy - 0.5)
      ctx.lineWidth = 4.2
      ctx.lineCap = ctx.lineJoin = 'round'
      ctx.beginPath()
      for (let k = 0; k <= 24; k++) {
        const u = k / 12 - 1
        const wy = 2.7 * Math.sin(u * Math.PI * 1.6 + orbit * Math.PI * 3)
        if (k === 0) ctx.moveTo(u * 13 * woozy, wy * woozy)
        else ctx.lineTo(u * 13 * woozy, wy * woozy)
      }
      ctx.stroke()
      ctx.restore()
    }

    // Pleased smile (morphed with breath lift & exhale shrink)
    if (smiling) {
      const shrunk = 1 - mouthFade * (1 - 0.52)
      ctx.save()
      ctx.globalAlpha = 1 - mouthFade
      ctx.translate(smileCenter[0], smileCenter[1] - mouthLift)
      ctx.scale(shrunk, shrunk)
      ctx.translate(-smileCenter[0], -smileCenter[1])
      ctx.fill(getSmile(smileVal, mouthFade))
      ctx.restore()
    }

    // Both eyes (dizzy spiral OR smoothly morphed 90-point eyelids + clipped tracking iris)
    const irisScale = swell * 1.04
    for (let i = 0; i < 2; i++) {
      const [cx, cy] = EYE_CENTERS[i]
      const side = i === 0 ? -1 : 1
      if (swirlAmt > 0.001) {
        ctx.save()
        ctx.translate(cx + 1, cy - 1)
        ctx.scale(-side, swirlAmt)
        ctx.rotate(-swirled * TAU)
        ctx.lineWidth = 4.4
        ctx.lineCap = ctx.lineJoin = 'round'
        ctx.stroke(SPIRAL_PATH)
        ctx.restore()
        continue
      }
      const shut = Math.max(blinkShut, exprEyes, patBlink, dazeShut, i === 1 ? rightWink : 0)
      const lidRaise = clamp((-lookOffsets[i][1] / 6) * 0.65, -1, 1)
      const { lash, opening } = getLid(i, shut, lidRaise, exprEyes)
      const ix = IRIS_HOMES[i][0] + lookOffsets[i][0] - eyeShiftX + irisExtra
      const iy = IRIS_HOMES[i][1] + lookOffsets[i][1] - eyeShiftY

      ctx.save()
      ctx.translate(eyeShiftX, eyeShiftY)
      rotateAt(ctx, cx, cy, eyeTilt)
      ctx.translate(1 + side * 0.1, i === 1 ? -3 : 0)
      ctx.translate(cx, cy)
      ctx.rotate(rad(side * 0.5))
      ctx.scale(0.94, 0.94)
      ctx.translate(-cx, -cy)

      ctx.save()
      if (i === 0) {
        ctx.translate(MIRROR_X, MIRROR_Y)
        ctx.scale(-1, 1)
      }
      ctx.clip(opening)
      if (i === 0) {
        ctx.scale(-1, 1)
        ctx.translate(-MIRROR_X, -MIRROR_Y)
      }
      ctx.translate(ix, iy)
      ctx.scale(irisScale, irisScale)
      ctx.fill(parts.iris, 'evenodd')
      ctx.restore()

      if (i === 0) {
        ctx.translate(MIRROR_X, MIRROR_Y)
        ctx.scale(-1, 1)
      }
      ctx.fill(lash)
      ctx.restore()
    }

    if (stars > 0) drawStars(true)

    return { canvas: drawing, dirty: true }
  }

  return {
    move,
    knock,
    step,
    angle: () => knockAngle,
  }
}
