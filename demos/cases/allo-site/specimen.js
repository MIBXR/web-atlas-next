import { $, all, asset, clamp, colors, mobile, motion, reduced, sound, approach } from './runtime.js'
import { interpolate } from './outline.js'

const metrics = [
  ['Ascender', 1984],
  ['Cap height', 1490],
  ['x-height', 1118],
  ['Baseline', 0],
  ['Descender', -494]
]
const baseline = 0.8638
const bench = $('.tk-bench')
for (const [name, value] of metrics) {
  $('.tk-metrics').insertAdjacentHTML(
    'beforeend',
    `<div class="tk-m" style="top:${baseline - value / 2048}em"><span>${name}</span><span>${value}</span></div>`
  )
}
for (const axis of all('.tk-axis')) {
  const horizontal = axis.matches('.x')
  const ticks = horizontal ? [100, 200, 300, 400, 500, 600, 700, 800, 900] : [25, 50, 75, 100]
  axis.insertAdjacentHTML(
    'afterbegin',
    ticks.map((n) => `<span style="${horizontal ? 'left:' + (n - 100) / 8 : 'top:' + (100 - n)}%">${n}</span>`).join('')
  )
}

// Two adjacent off-curve controls imply an on-curve midpoint in TrueType.
function contour(ctx, points, flags, start, end) {
  let first = start
  while (first < end && !flags[first]) first++
  const implicit = first === end
  let x = implicit ? (points[2 * start] + points[2 * end - 2]) / 2 : points[2 * first]
  let y = implicit ? (points[2 * start + 1] + points[2 * end - 1]) / 2 : points[2 * first + 1]
  ctx.moveTo(x, y)
  let handle = false,
    cx,
    cy
  for (let j = 1; j <= end - start; j++) {
    const i = start + ((implicit ? j - 1 : first - start + j) % (end - start))
    const px = points[2 * i],
      py = points[2 * i + 1]
    if (flags[i]) {
      if (handle) ctx.quadraticCurveTo(cx, cy, px, py)
      else ctx.lineTo(px, py)
    } else {
      if (handle) ctx.quadraticCurveTo(cx, cy, (cx + px) / 2, (cy + py) / 2)
      cx = px
      cy = py
    }
    handle = !flags[i]
  }
  if (handle) ctx.quadraticCurveTo(cx, cy, x, y)
  ctx.closePath()
}

async function initialize() {
  const glyphs = await asset('bench')
  const canvas = $('.tk-points'),
    ctx = canvas.getContext('2d', { colorSpace: 'display-p3' })
  const word = $('.tk-bword'),
    tags = $('.tk-tags'),
    [weightLabel, roundLabel] = all('b', tags)
  const drag = $('.tk-drag'),
    scan = $('.tk-scan')
  let position = 0.62,
    weight = 100,
    round = 50,
    roundTarget = 50,
    labelY = 70,
    pointer,
    held = false,
    ratio,
    boxes
  let palette = colors()
  function resize() {
    const text = mobile.matches ? 'ABC' : 'ABC123'
    word.setAttribute('aria-label', text)
    word.innerHTML = [...text].map((ch) => `<span class="al-l">${ch}</span>`).join('')
    boxes = all('.al-l', word).map((el) => {
      const glyph = glyphs[el.textContent]
      return { el, glyph, points: new Float32Array(glyph.on.length * 2) }
    })
    ratio = mobile.matches ? devicePixelRatio : Math.min(2, devicePixelRatio)
    canvas.width = bench.clientWidth * ratio
    canvas.height = bench.clientHeight * ratio
    wake()
  }
  function move(e) {
    if (e.pointerType === 'touch' && !held) return
    pointer = { x: e.clientX, y: e.clientY }
    wake()
  }
  bench.onpointermove = move
  bench.onpointerdown = (e) => {
    if (e.pointerType === 'touch' && e.target === drag) {
      held = true
      drag.setPointerCapture(e.pointerId)
    }
    move(e)
  }
  bench.onpointerup = bench.onpointercancel = () => {
    pointer = null
    held = false
    wake()
  }
  bench.onpointerleave = () => {
    if (!held) pointer = null
  }
  addEventListener(
    'scroll',
    () => {
      if (pointer) wake()
    },
    { passive: true }
  )
  document.addEventListener('palettechange', () => {
    palette = colors()
    wake()
  })

  function paint(_, dt) {
    const [ink, paper, accent] = palette
    const area = bench.getBoundingClientRect(),
      frame = held ? drag.getBoundingClientRect() : area
    const x = pointer ? clamp((pointer.x - frame.left) / frame.width) : position
    const y = pointer ? clamp((pointer.y - frame.top) / frame.height) * area.height : 0
    if (pointer) roundTarget = (1 - y / area.height) * 100
    const targetY = pointer ? clamp(y - 25, 8, area.height - 58) : labelY
    position = approach(position, x, dt, 18)
    round = approach(round, roundTarget, dt, 8)
    weight = approach(weight, 100 + 800 * position, dt, 14)
    labelY = approach(labelY, targetY, dt, 18)
    const split = area.width * position,
      w = Math.round(weight)
    weightLabel.textContent = w
    roundLabel.textContent = Math.round(round)
    word.style.fontWeight = w
    word.style.fontVariationSettings = `"ROND" ${round.toFixed(1)}`
    scan.style.transform = `translateX(${split}px)`
    tags.style.transform = `translateY(${labelY - 70}px)`
    const bounds = word.getBoundingClientRect(),
      size = bounds.height
    const scale = size / 2048,
      base = bounds.top - area.top + size * baseline
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    ctx.clearRect(0, 0, area.width, area.height)
    let nearest = 16,
      hit
    for (const { el, glyph, points } of boxes) {
      const left = el.getBoundingClientRect().left - area.left
      const advance = interpolate(glyph, w, round, points) * scale
      for (let i = 0; i < points.length; i += 2) {
        points[i] = left + points[i] * scale
        points[i + 1] = base - points[i + 1] * scale
      }
      const outline = new Path2D()
      let from = 0
      for (const end of glyph.ends) {
        contour(outline, points, glyph.on, from, end)
        from = end
      }
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, 0, split, area.height)
      ctx.clip()
      ctx.fillStyle = ink
      ctx.fill(outline)
      ctx.restore()
      ctx.save()
      ctx.beginPath()
      ctx.rect(split, 0, area.width - split, area.height)
      ctx.clip()
      ctx.strokeStyle = ink
      ctx.globalAlpha = 0.3
      ctx.setLineDash([2, 5])
      ctx.beginPath()
      for (const guide of [left, left + advance]) {
        const gx = Math.round(guide) + 0.5
        ctx.moveTo(gx, base - 0.97 * size)
        ctx.lineTo(gx, base + 0.24 * size)
      }
      ctx.stroke()
      ctx.setLineDash([])
      ctx.globalAlpha = 0.05
      ctx.fillStyle = ink
      ctx.fill(outline)
      ctx.globalAlpha = 1
      ctx.lineWidth = 1.25
      ctx.stroke(outline)
      ctx.strokeStyle = accent
      ctx.lineWidth = 1
      from = 0
      ctx.beginPath()
      for (const end of glyph.ends) {
        for (let i = from; i < end; i++) {
          if (glyph.on[i]) continue
          for (const j of [i === from ? end - 1 : i - 1, i + 1 === end ? from : i + 1]) {
            if (glyph.on[j]) {
              ctx.moveTo(points[i * 2], points[i * 2 + 1])
              ctx.lineTo(points[j * 2], points[j * 2 + 1])
            }
          }
        }
        from = end
      }
      ctx.stroke()
      for (let i = 0; i < glyph.on.length; i++) {
        const px = points[i * 2],
          py = points[i * 2 + 1]
        if (pointer) {
          const distance = Math.hypot(px - (pointer.x - area.left), py - y)
          if (distance < nearest) {
            nearest = distance
            hit = { px, py, label: `${Math.round((px - left) / scale)}, ${Math.round((base - py) / scale)}` }
          }
        }
        if (glyph.on[i]) {
          ctx.strokeStyle = ink
          ctx.fillStyle = paper
          ctx.fillRect(px - 3, py - 3, 6, 6)
          ctx.strokeRect(px - 3, py - 3, 6, 6)
        } else {
          ctx.fillStyle = accent
          ctx.beginPath()
          ctx.arc(px, py, 2.8, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.restore()
    }
    tags.classList.toggle('tk-away', !!hit)
    if (hit) {
      const { px, py, label } = hit
      ctx.save()
      ctx.strokeStyle = ctx.fillStyle = accent
      ctx.beginPath()
      ctx.arc(px, py, 8, 0, Math.PI * 2)
      ctx.lineWidth = 1.5
      ctx.stroke()
      ctx.font = '500 11px Allo'
      ctx.beginPath()
      ctx.roundRect(px + 12, py - 26, ctx.measureText(label).width + 14, 20, 10)
      ctx.fill()
      ctx.fillStyle = 'white'
      ctx.textBaseline = 'middle'
      ctx.fillText(label, px + 19, py - 15.5)
      ctx.restore()
    }
    return (
      Math.max(
        Math.abs(x - position) * area.width,
        Math.abs(roundTarget - round),
        Math.abs(weight - 100 - 800 * position),
        Math.abs(targetY - labelY)
      ) > 0.05
    )
  }
  const wake = motion(bench, paint)
  new ResizeObserver(resize).observe(bench)
  resize()
  document.fonts.ready.then(wake)
}
initialize()

const axes = [
  ['wght', 'Weight', 'Set by you', 'Heavier', 100, 900, 6],
  ['ROND', 'Roundness', 'Set by you', 'Rounder', 0, 100, 4],
  ['opsz', 'Optical size', 'Automatic', 'Clearer', 9, 32, 3]
]
axes.forEach(([axis, label, caption, example, min, max, tint], i) => {
  const row = document.createElement('div')
  row.className = 'tk-meter'
  row.dataset.axis = axis
  row.style.setProperty('--spot', `var(--c${tint})`)
  const optical = axis === 'opsz'
  row.innerHTML = `<p><b>${axis}</b>${label}<span>${caption}</span></p>
    <div class="tk-sample"><span>${example}</span></div>
    <div class="tk-gauge" role="slider" tabindex="0" aria-label="${label}" aria-valuemin="${min}" aria-valuemax="${max}">
      <i></i><span>${min}${optical ? '<small>Small</small>' : ''}</span><span>${optical ? '<small>Display</small>' : ''}${max}</span>
    </div><output class="tk-val">${min}</output>`
  $('#weights').append(row)
  const gauge = $('.tk-gauge', row),
    needle = $('i', gauge),
    sample = $('.tk-sample span', row),
    value = $('output', row)
  let pos = 0,
    last,
    target = null,
    cooldown = 0,
    tick = -1
  const wake = motion(row, (t, dt) => {
    if (target === null && t - last < 1 / 31) return true
    dt = Math.min(0.08, t - last || dt)
    last = t
    if (cooldown > 0 && (cooldown -= dt) <= 0) target = null
    const goal = target ?? (reduced.matches ? 0.5 : 0.5 - 0.5 * Math.cos(t * (0.7 + i * 0.23) + i))
    pos = approach(pos, goal, dt, target === null ? 10 : 22)
    const n = min + pos * (max - min),
      text = n.toFixed(max > 100 ? 0 : 1)
    needle.style.transform = `translateX(${pos * 100}%)`
    if (target !== null && tick >= 0 && Math.round(pos * 20) !== tick) sound('tick', 0.3, pos * 5)
    tick = target === null ? -1 : Math.round(pos * 20)
    sample.style.fontVariationSettings = `"${axis}" ${n.toFixed(1)}`
    value.textContent = text
    gauge.setAttribute('aria-valuenow', text)
    return !reduced.matches || cooldown > 0
  })
  gauge.onpointermove = (e) => {
    const rect = gauge.getBoundingClientRect()
    target = clamp((e.clientX - rect.left) / rect.width)
    cooldown = 0
    wake()
  }
  gauge.onpointerdown = (e) => {
    gauge.setPointerCapture(e.pointerId)
    gauge.onpointermove(e)
  }
  gauge.onpointerup =
    gauge.onpointercancel =
    gauge.onpointerleave =
      () => {
        cooldown = 2.5
        wake()
      }
  gauge.onkeydown = (e) => {
    const step = e.shiftKey ? 0.1 : 0.01
    const next = {
      Home: 0,
      End: 1,
      ArrowRight: pos + step,
      ArrowLeft: pos - step,
      ArrowUp: pos + step,
      ArrowDown: pos - step
    }[e.key]
    if (next === undefined) return
    e.preventDefault()
    target = clamp(next)
    cooldown = 2.5
    wake()
  }
})

const bands = [
  [
    'Thin, ExtraLight, Light',
    'Well, hello.|Nice to meet you.|Come on in.|Long time no see.|Make yourself at home.|See you soon.'
  ],
  [
    'Regular, Medium, SemiBold',
    'On a roll.|Here we go.|Good things ahead.|Easy does it.|Keep it moving.|A little further.'
  ],
  [
    'Bold, ExtraBold, Black',
    'Oh, absolutely.|What a lovely day.|More of this.|Yes, please.|You got this.|One more thing.'
  ]
]
$('#oblique').dataset.pause = ''
bands.forEach(([title, copy], i) => {
  const weights = [100, 200, 300].map((n) => n + 300 * i)
  const run = copy
    .split('|')
    .map((s, j) => `<span style="font-weight:${weights[j % 3]}">${s} </span>`)
    .join('')
  $('#oblique').insertAdjacentHTML(
    'beforeend',
    `<div class="ob-row"><p>${title} <span>${weights.join(', ')}</span></p>
    <div class="ob-belt"><div>${run}</div><div aria-hidden="true">${run}</div></div></div>`
  )
})
