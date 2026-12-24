import { Spring, clamp, lerp, rad, still, TAU, progress } from './common.js'

const rotateAt = (ctx, x, y, angle) => {
  ctx.translate(x, y)
  ctx.rotate(rad(angle))
  ctx.translate(-x, -y)
}

export function mascot(art) {
  const parts = {}
  for (const [key, value] of Object.entries(art)) {
    if (key === 'strands') continue
    parts[key] = Array.isArray(value) ? value.map((d) => new Path2D(d)) : new Path2D(value)
  }
  const locks = art.strands.map((lock) => ({
    ...lock,
    path: new Path2D(lock.d),
    bend: new Spring(0, 0.6, 0.35),
  }))
  const gazeX = new Spring(0, 0.36, 0.82),
    gazeY = new Spring(0, 0.36, 0.82)
  const neck = new Spring(0, 0.5, 0.28)
  let rub = 0,
    turns = 0,
    prev = 0,
    until = 0,
    pat = 0,
    blink = 8,
    next = 0,
    flip = -5,
    charge = 0,
    last = -1
  let pointer = null,
    movement = 0
  const drawing = document.createElement('canvas')
  drawing.width = 590
  drawing.height = 626
  const ctx = drawing.getContext('2d')

  function move(x, y, dx, dy, t) {
    pointer = { x, y, t }
    for (const lock of locks) {
      const [a, b] = lock.tip
      const near = clamp(1 - Math.hypot(a - x, b - y) / 65)
      lock.bend.velocity += near * clamp((dx + dy * 0.25) * 5, -90, 90)
    }
    if (x < 145 || x > 295 || y < 151 || y > 264) return
    if (Math.abs(dx) > 1) {
      if (Math.sign(dx) !== prev && rub > 22) {
        turns++
        rub = 0
      }
      prev = Math.sign(dx)
      rub += Math.abs(dx)
      movement += Math.abs(dx)
      if (turns >= 2 && movement > 80) until = t + 0.5
      neck.velocity += clamp(dx * 1.7, -45, 45)
    }
  }
  function knock(side, t) {
    charge = Math.min(1, charge + 0.34)
    neck.velocity += side * 160
    if (charge >= 0.95) {
      flip = t
      charge = 0
      return true
    }
    return false
  }

  function eye(i, shut, pleased, t) {
    const x = i ? 252 : 178,
      y = i ? 311 : 309
    const dx = gazeX.value,
      dy = gazeY.value
    ctx.save()
    ctx.translate(1 + (i ? 0.1 : -0.1), i ? -3 : 0)
    rotateAt(ctx, x, y, (i ? 0.5 : -0.5) + dx * 0.18)
    ctx.translate(x, y)
    ctx.scale(0.94, 0.94)
    ctx.translate(-x, -y)
    if (t - flip < 1.55) {
      ctx.translate(x, y)
      ctx.rotate((t - flip) * TAU * 2)
      ctx.lineWidth = 4.4
      ctx.beginPath()
      for (let k = 0; k < 65; k++) ctx.lineTo(k * 0.24 * Math.cos(k * 0.206), k * 0.24 * Math.sin(k * 0.206))
      ctx.stroke()
    } else if (shut > 0.93) {
      if (!pleased && !i) ctx.transform(-1, 0, 0, 1, 431.7, -3.56)
      ctx.fill(pleased ? (i ? parts.happyRight : parts.happyLeft) : parts.closed)
    } else {
      if (!i) ctx.transform(-1, 0, 0, 1, 431.7, -3.56)
      ctx.translate(0, 315 * shut)
      ctx.scale(1, 1 - shut)
      ctx.save()
      ctx.clip(new Path2D('M224 320Q257 297 277 305Q275 319 270 325Q242 332 224 320Z'))
      ctx.translate((i ? 243.3 : 246.2) + (i ? dx : -dx), 316 + dy)
      ctx.scale(1.04, 1.04)
      ctx.fill(parts.iris, 'evenodd')
      ctx.restore()
      ctx.translate(224.4, 295.36 + dy * 0.32)
      ctx.scale(0.57, 0.57)
      ctx.fill(parts.lash)
    }
    ctx.restore()
  }

  function step(t) {
    const dt = last < 0 ? 0 : Math.min(0.1, t - last)
    last = t
    const now = still.matches ? 0 : t
    if (!pointer || t - pointer.t > 0.5) turns = rub = movement = 0
    if (t > next) {
      blink = t + 9.4 + Math.random() * 2.4
      next = blink + 0.7
    }
    const elapsed = now - blink
    const closing = progress(elapsed, 0, 0.125) * (1 - progress(elapsed, 0.165, 0.445) ** 0.55)
    pat = clamp(pat + dt * (t < until ? 4 : -1 / 0.7))
    const breath = pat * Math.sin((now * TAU) / 1.95)
    const active = pointer && t - pointer.t < 2.1
    gazeX.target = active ? clamp((pointer.x - 213) / 105, -1, 1) * 9 : Math.sin(now * 0.9) * 2
    gazeY.target = active ? clamp((pointer.y - 308) / 110, -1, 1) * 6 : Math.cos(now * 0.8)
    gazeX.step(dt)
    gazeY.step(dt)
    neck.target = pat * (2.5 * Math.sin(now * TAU * 1.1) + prev * 6)
    charge = clamp(charge - dt * 0.24)
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, drawing.width, drawing.height)
    ctx.setTransform(2, 0, 0, 2, 295 - 442, 313 - 493 - 15.2 * breath)
    ctx.fillStyle = ctx.strokeStyle = '#b0b0b0'
    rotateAt(ctx, 221, 377, neck.step(dt))
    ctx.fill(parts.jaw, 'evenodd')
    ctx.fill(parts.mane)
    ctx.save()
    rotateAt(ctx, 229, 206, pat * 25)
    if (pat > 0.59) {
      ctx.transform(0.955, 0.2967, -0.2967, 0.955, 246.8577, 134)
      ctx.fill(parts.bentEar)
    } else ctx.fill(parts.ear)
    ctx.restore()
    const gust = 3.6 * Math.sin((Math.PI * (now % 11.3)) / 5.8) ** 2 * Number(now % 11.3 < 5.8)
    for (const front of [false, true]) {
      if (front) {
        ctx.globalCompositeOperation = 'destination-out'
        ctx.fill(parts.cut)
        ctx.fill(parts.sideGap)
        ctx.globalCompositeOperation = 'source-over'
      }
      for (const [i, lock] of locks.entries()) {
        if (lock.front !== front) continue
        ctx.save()
        const swing = 2.2 * Math.sin(now * 0.65 * TAU + i * 0.81) + gust * (1 + 0.6 * Math.sin(2.9 * now + i))
        rotateAt(ctx, ...lock.root, clamp(swing + lock.bend.step(dt), -14, 14))
        if (lock.gap) {
          ctx.globalCompositeOperation = 'destination-out'
          ctx.fill(new Path2D(lock.gap))
          ctx.globalCompositeOperation = 'source-over'
        }
        ctx.fill(lock.path)
        ctx.restore()
      }
    }
    parts.details.forEach((p, i) => ctx.fill(i < 2 && pat > 0.5 ? parts.pleased[i] : p))
    if (pat > 0) {
      ctx.save()
      ctx.translate(215, 337 - 5.8 * breath)
      ctx.scale(lerp(1, 0.52, pat), pat)
      ctx.translate(-215, -337)
      ctx.fill(parts.smile)
      ctx.restore()
    }
    const near = active ? clamp(1 - Math.hypot(pointer.x - 215, pointer.y - 272) / 300) : 0
    eye(0, Math.max(pat, closing), pat > 0.3, now)
    eye(1, Math.max(pat, closing, clamp(1 - near * 3)), pat > 0.3, now)
    if (now - flip < 1.6)
      for (let j = 0; j < 3; j++) {
        const a = TAU * (now + j / 3)
        ctx.save()
        ctx.translate(219 + 92 * Math.cos(a), 206 + 25 * Math.sin(a))
        ctx.fill(new Path2D('M0 -10 Q1 -1 10 0 Q1 1 0 10 Q-1 1 -10 0 Q-1 -1 0 -10Z'))
        ctx.restore()
      }
    return drawing
  }
  return { move, knock, step, angle: (t) => TAU * progress(t, flip, 0.8) ** 0.5 }
}
