import { $, all, clamp, lettering, mix, motion, reduced, pop, sound } from './runtime.js'

const origins = [0, 1439.32, 1896.04, 2352.76, 3502.14]
const center = [720, 228.505, 228.505, 574.8, 227.655]
const home = [origins[4] + center[4], 23.3]
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
const jump = (x) => 4 * clamp(x) * (1 - clamp(x))
const wave = (x, frequency, damping) => (x <= 0 ? 0 : Math.sin(x * frequency) * Math.exp(-damping * x))

function bounce(top) {
  const stops = [
    [722, top - 530],
    [722, -1500],
    [1668, -1552],
    [2125, -1552],
    [2927, -1063],
    [home[0] + 70, home[1]],
    home
  ]
  let time = 0.3
  const arcs = stops.slice(1).map(([x, y], i) => {
    const [fromX, fromY] = stops[i]
    time += [0, 0.07, 0.06, 0.06, 0.06, 0.06][i]
    const peak = i ? Math.max(top + 350, Math.min(y, fromY) - [0, 420, 330, 300, 380, 90][i]) : fromY
    const velocity = -Math.sqrt(40000 * (fromY - peak))
    const duration = (Math.sqrt(40000 * (y - peak)) - velocity) / 20000
    time += duration
    return { fromX, fromY, x, y, velocity, duration, end: time }
  })
  return (t, pose) => {
    let x = home[0],
      y = home[1],
      squash = 0,
      stretch = 1
    arcs.forEach((arc, i) => {
      const since = t - arc.end
      if (since >= 0) {
        squash += 0.26 * wave(since, 25, 7.5)
        if (i < 4) {
          const hit = [0.06, 0.09, 0.09, 0.12][i] * wave(since, 28, 10)
          pose(i, 0, 0, 1 + hit * 0.55, 1 - hit, 0.68 * wave(since, 14, 3.5))
        }
      } else if (i === 0 || t >= arcs[i - 1].end) {
        const dt = Math.max(0, arc.duration + since)
        x = mix(arc.fromX, arc.x, dt / arc.duration)
        y = arc.fromY + arc.velocity * dt + 10000 * dt ** 2
        stretch += clamp((Math.abs(arc.velocity + 20000 * dt) - 1200) / 14000, 0, 0.26)
      }
    })
    pose(4, x - home[0], y - home[1], (1 + squash * 0.65) / stretch, (1 - squash) * stretch)
    return time + 1
  }
}

class Spring {
  value = 0
  speed = 0
  target = 0
  step(dt, stiffness, damping) {
    const count = Math.ceil(dt * 240)
    const h = dt / count
    for (let i = 0; i < count; i++) {
      this.speed += h * ((this.target - this.value) * stiffness - damping * this.speed)
      this.value += h * this.speed
    }
    return this.value
  }
}

function rollingDot(far) {
  const dot = new Spring(),
    squash = new Spring(),
    tilt = new Spring(),
    skew = new Spring()
  let mode = 'anticipate',
    since = 0,
    previous = 0
  const change = (next) => {
    mode = next
    since = 0
  }
  return (t, pose) => {
    const dt = t - previous
    previous = t
    since += dt
    const velocity = dot.speed
    switch (mode) {
      case 'anticipate':
        dot.target = -22
        dot.step(dt, 260, 26)
        if (since > (far ? 0.24 : 0.18)) change('launch')
        break
      case 'launch':
        dot.speed += (far ? 6400 : 9000) * dt
        dot.step(dt, 0, 1.6)
        if (since > 0.2) change('coast')
        break
      case 'coast':
        dot.step(dt, 0, far ? 1.1 : 4.2)
        if (far && (dot.value > 780 || dot.speed < 60)) {
          dot.target = 0
          squash.speed += 2.8
          change('return')
        } else if (!far && dot.speed < 25) {
          dot.target = dot.value
          squash.speed += 1.6
          change('wait')
        }
        break
      case 'wait':
        dot.step(dt, 220, 22)
        if (since > 0.3) {
          dot.target += 22
          change('windup')
        }
        break
      case 'windup':
        dot.step(dt, 260, 26)
        if (since > 0.24) change('reverse')
        break
      case 'reverse':
        if (since <= 0.24) dot.speed -= 7600 * dt
        dot.step(dt, 0, since < 0.24 ? 1.6 : 0.6)
        if (dot.value <= -93) {
          tilt.speed += clamp(dot.speed * 0.05, -62, 0)
          dot.value = -93
          dot.speed *= -0.42
          squash.speed -= 6.5
          skew.speed -= 40
          change('collide')
        }
        break
      case 'collide':
        dot.step(dt, 0, 5)
        if (dot.speed < 30) {
          dot.target = dot.value
          change('rebound')
        }
        break
      case 'rebound':
        dot.step(dt, 200, 22)
        if (since > 0.3 && tilt.speed > 0 && tilt.value > -2) change('settle')
        break
      case 'return':
        dot.step(dt, 34, 6)
        if (dot.speed < 0 && dot.value < 450) change('settle')
        break
      case 'settle':
        dot.target = 0
        dot.step(dt, far ? 70 : 420, far ? 15 : 21)
        if (Math.abs(dot.value) < 0.5 && Math.abs(tilt.value) < 0.4 && Math.abs(dot.speed) < 5) return 0
    }
    const q = clamp(squash.step(dt, 650, 14), -0.3, 0.3)
    skew.target = clamp(((dot.speed - velocity) / dt) * 0.001, -7, 7)
    const angle = tilt.step(dt, 50, 3.4)
    pose(3, 3.32 * angle, 0, 1, 1, angle, 24.3)
    pose(
      4,
      dot.value,
      0,
      (1 - q) ** -0.7,
      1 - q,
      ((dot.value / 172.55) * 180) / Math.PI,
      -151.535,
      skew.step(dt, 300, 17)
    )
    return 6
  }
}

function waveStem(node, path) {
  const root = new Spring(),
    tip = new Spring(),
    left = new Spring(),
    right = new Spring()
  let previous = 0
  return (t, pose) => {
    const dt = t - previous
    previous = t
    const done = t > 0.4 + 3 / 2.3
    root.target = done ? 0 : t < 0.26 ? -3.5 : 6
    tip.target = done ? 0 : t < 0.26 ? 2 : 17 + 16 * Math.cos(2 * Math.PI * 2.3 * Math.max(0, t - 0.4))
    const velocity = root.speed
    root.step(dt, done ? 210 : 260, done ? 7 : 16)
    tip.speed -= 1.2 * (root.speed - velocity)
    tip.step(dt, 520, done ? 9 : 22)
    left.target = 0.55 * Math.max(0, -root.value)
    right.target = 0.22 * Math.max(0, root.value + tip.value * 0.5 - 6)
    pose(1, 0, 0, 1, 1, -left.step(dt, 240, 13))
    pose(3, 0, 0, 1, 1, right.step(dt, 240, 13))
    // Integrate a curved centreline and offset each original point along its normal.
    const step = 1552 / 48,
      angle = (i) => ((root.value + tip.value * smooth((i / 48 - 0.44) / 0.4)) * Math.PI) / 180
    const spine = [[center[2], 0]]
    for (let i = 0; i < 48; i++) {
      const a = angle(i + 0.5)
      spine.push([spine[i][0] + step * Math.sin(a), spine[i][1] - step * Math.cos(a)])
    }
    node.setAttribute(
      'd',
      path.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => {
        const f = clamp(-y / step, 0, 48)
        const [a, b] = spine[Math.floor(f)],
          [c, d] = spine[Math.ceil(f)]
        const dx = x - center[2],
          dy = +y + f * step
        return `${mix(a, c, f % 1) + dx * Math.cos(angle(f)) - dy * Math.sin(angle(f))} ${mix(b, d, f % 1) + dx * Math.sin(angle(f)) + dy * Math.cos(angle(f))}`
      })
    )
    return 3.45
  }
}

function dance(t, pose) {
  const beat = (t * 130) / 60 - 0.7,
    phase = beat % 1
  if (beat < 0) {
    const anticipation = Math.sin((Math.PI * (beat + 0.7)) / 0.7)
    for (let i = 0; i < 4; i++)
      pose(i, 0, 0, 1 + 0.035 * anticipation, 1 - 0.07 * anticipation, [2, 0, 0, -2][i] * anticipation)
    return 6.5
  }
  for (let i = 0; i < 5; i++) {
    if (i === 4 && beat < 8) {
      const hop = jump(((beat + 0.32) % 1) / 0.82)
      pose(4, 0, -hop * (beat < 4 ? 620 : 820))
      continue
    }
    const active = Math.floor(beat) % 2 === i - 1
    const hop = Math.sin(Math.PI * phase) ** 2
    if (beat < 8) {
      const height = (beat < 4 ? 70 : 95) + (active ? 70 : 0)
      const q = 0.08 * Math.exp(-((Math.min(phase, 1 - phase) / 0.12) ** 2))
      pose(
        i,
        0,
        -height * hop,
        1 + q,
        1 - q + (active ? 0.26 : 0.035) * hop,
        (i === 0 ? 1 : -1) * 4 * Math.cos(Math.PI * beat)
      )
    } else {
      const solo = jump((beat - 8 - i * 0.4) / 0.9)
      const group = jump((beat - 11) / (i === 4 ? 1.5 : 1))
      pose(
        i,
        0,
        -solo * [300, 340, 340, 300, 800][i] - group * (i === 4 ? 1200 : 520),
        1,
        1 + 0.06 * solo,
        [-9, -2.5, 2.5, 9, 0][i] * group
      )
    }
  }
  return 6.5
}

function peek(t, pose) {
  const inside = smooth((t - 0.22) / 0.58) - smooth((t - 4.3) / 0.6)
  const blink = jump((t - 2.52) / 0.25)
  const look = [
    [1.15, -105, 10],
    [1.75, 93, 80],
    [2.78, 40, -119],
    [3.28, -78, -66],
    [3.73, 0, 0]
  ]
  let x = 0,
    y = 0
  for (const [at, dx, dy] of look) {
    x = mix(x, dx, smooth((t - at) / 0.14))
    y = mix(y, dy, smooth((t - at) / 0.14))
  }
  const s = 1 - inside * 0.37
  pose(3, 0, 0, 1, 1 - blink * 0.77, 0, -559)
  pose(
    4,
    inside * (2927 - home[0] + x),
    inside * (-410 + y) - 900 * jump((t - 0.22) / 0.58) - 930 * jump((t - 4.3) / 0.6) - 90 * jump((t - 4.96) / 0.19),
    s,
    s * (1 - blink),
    0,
    -152
  )
  return 5.45
}

function speak(t, pose, turn) {
  if (turn % 4 === 3) {
    const broad = smooth((t - 0.3) / 1.25) - smooth((t - 2) / 0.52)
    pose(3, 0, 0, 1 + 0.14 * broad, 1 + 0.42 * broad, -4.5 * broad)
    return 3
  }
  const double = turn % 4 === 1
  if (double && t > 1.58) t -= 1.58
  const say = smooth(t / 0.16) - smooth((t - 0.16) / 0.15)
  const wide = smooth((t - 0.16) / 0.14) - smooth((t - 0.46) / 0.18)
  const small = smooth((t - 0.58) / 0.14) - smooth((t - 0.96) / 0.15)
  pose(3, 0, 0, 1 + 0.04 * say + 0.12 * wide - 0.15 * small, 1 - 0.16 * say + 0.2 * wide - 0.14 * small)
  for (let i = 0; i < 3; i++) pose(i, 0, -84 * wave(t - [0.16, 0.205, 0.58][i], 18, 7))
  pose(4, 90 * wide, -320 * jump((t - 1.05) / 0.36))
  return double ? 3.6 : 2
}

function install(el, paths, autoplay) {
  el.innerHTML = `<svg class="wl-logo-mark" viewBox="0 -1984 3957.02 2478" fill="currentColor" aria-hidden="true">${paths
    .map((path, i) => `<g transform="translate(${origins[i]} 0)"><g data-index="${i}"><path d="${path}"/></g></g>`)
    .join('')}</svg>`
  const groups = all('[data-index]', el)
  const pose = (i, x = 0, y = 0, sx = 1, sy = 1, angle = 0, cy = 0, skew = 0) => {
    groups[i].setAttribute(
      'transform',
      `translate(${x + center[i]} ${y + cy}) rotate(${angle}) skewX(${skew}) scale(${sx} ${sy}) translate(${-center[i]} ${-cy})`
    )
  }
  const sequence = [
    (turn) => rollingDot(turn % 2 === 1),
    () => waveStem($('path', groups[2]), paths[2]),
    () => dance,
    () => peek,
    () => speak
  ]
  let play = autoplay ? null : bounce(-1984 - el.getBoundingClientRect().top * 64)
  let index = 0,
    t = 0,
    turn = 0,
    drag
  const reset = () => {
    for (const g of groups) g.removeAttribute('transform')
    $('path', groups[2]).setAttribute('d', paths[2])
  }
  function next() {
    reset()
    turn = Math.floor(index / sequence.length)
    play = sequence[index++ % sequence.length](turn)
    t = 0
  }
  const wake = motion(el, (_, dt) => {
    if (reduced.matches) {
      reset()
      return false
    }
    t += dt
    if (!play && autoplay && t >= 1.1) next()
    if (play && t > play(t, pose, turn)) {
      reset()
      play = null
      t = 0
    }
    return autoplay || !!play
  })
  if (autoplay) return
  el.onclick = () => {
    if (drag?.moved || reduced.matches) return
    el.animate([{ scale: 1 }, { scale: 0.96, offset: 0.28 }, { scale: 1.012, offset: 0.62 }, { scale: 1 }], 300)
    next()
    wake()
  }
  el.onpointerdown = (e) => {
    if (play || reduced.matches || e.button) return
    const distances = groups.map((g) => {
      const r = g.getBoundingClientRect()
      return Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2)
    })
    drag = { x: e.clientX, y: e.clientY, grab: distances.indexOf(Math.min(...distances)) }
    el.setPointerCapture(e.pointerId)
  }
  el.onpointermove = (e) => {
    if (!drag || !el.hasPointerCapture(e.pointerId)) return
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y,
      distance = Math.hypot(dx, dy)
    if (!drag.moved && distance < 5) return
    if (!drag.moved) sound('tick', 0.15, 2)
    drag.moved = true
    const resist = (n) => 22 * Math.sign(n) * (1 - 1 / (1 + (0.3 * Math.abs(n)) / 22))
    groups.forEach((g, i) => {
      const k = 0.42 ** Math.abs(i - drag.grab)
      const x = resist(dx) * k,
        y = resist(dy) * k
      pose(
        i,
        x * 64,
        y * 64 * (y < 0 ? 0.7 : 0.4),
        1 + 0.004 * y + 0.003 * Math.abs(x),
        1 - 0.011 * y - 0.002 * Math.abs(x),
        0.7 * x
      )
    })
    if (distance > 384) {
      drag.stretched = true
      el.releasePointerCapture(e.pointerId)
    }
  }
  el.onlostpointercapture = () => {
    if (!drag?.moved) {
      drag = null
      return
    }
    const { stretched, grab } = drag
    pop(!!stretched, stretched ? 0.45 : 0.35)
    groups.forEach((g, i) => {
      const back = g.animate([{ transform: getComputedStyle(g).transform }, { transform: 'none' }], {
        duration: 590,
        easing: 'linear(0,.36 8%,.98 16%,1.29 25%,1.08 37%,.92 52%,1.025 73%,1)'
      })
      if (stretched)
        back.onfinish = () => {
          const delay = 50 * Math.abs(i - grab)
          const k = (i === grab ? 1 : 0.65) * (i % 2 ? -1 : 1)
          g.animate(
            [0, 0, 10, -9, 7, -5, 3, -1.2, 0].map((angle) => ({ transform: `rotate(${angle * k}deg)` })),
            { duration: 640, delay, easing: 'ease-in-out' }
          )
          setTimeout(() => sound('tap', 0.1, 4 + i * 2), delay + 128)
        }
    })
    reset()
    setTimeout(() => {
      drag = null
    }, 0)
  }
}

lettering.then(({ logo }) => {
  install($('.wl-logo'), logo, false)
  install($('.dl-logo'), logo, true)
})
