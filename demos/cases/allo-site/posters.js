import { motion, reduced } from './runtime.js'

const width = 1000,
  height = 1414
const phase = (t) => 0.5 - 0.5 * Math.cos(t * Math.PI * 2)
function lettering(ctx, text, weight, left, top, w, h, stroke = 0) {
  ctx.save()
  ctx.font = `${weight} 500px Allo`
  const box = ctx.measureText(text)
  const scaleX = w / (box.actualBoundingBoxRight + box.actualBoundingBoxLeft)
  const scaleY = h / (box.actualBoundingBoxAscent + box.actualBoundingBoxDescent)
  ctx.translate(left, top)
  ctx.scale(scaleX, scaleY)
  if (stroke) {
    ctx.lineWidth = stroke / scaleX
    ctx.strokeText(text, box.actualBoundingBoxLeft, box.actualBoundingBoxAscent)
  } else ctx.fillText(text, box.actualBoundingBoxLeft, box.actualBoundingBoxAscent)
  ctx.restore()
}
function grid(ctx, y, fields) {
  ctx.save()
  ctx.font = '500 13px Allo'
  ctx.globalAlpha = 0.65
  ctx.fillRect(21, y, 958, 1)
  ctx.globalAlpha = 1
  fields.forEach(([title, value], i) => {
    ctx.fillText(title, 21 + i * 243, y + 17)
    ctx.fillText(value, 21 + i * 243, y + 33)
  })
  ctx.restore()
}
function weather(ctx, t) {
  ctx.fillStyle = '#121211'
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = '#eeece6'
  grid(ctx, 22, [
    ['issued by', 'allo, your friendly neighborhood font'],
    ['grid', '8 columns'],
    ['weight', '300–900'],
    ['kerning', '2101 pairs']
  ])
  ctx.fillStyle = '#6d6c67'
  const move = Math.sin(2 * Math.PI * t) * 68
  lettering(ctx, 'm', 810, -75 + move, 333, 1150, 750)
  ctx.strokeStyle = '#eeece6'
  ctx.globalAlpha = 0.5
  for (let i = 0; i < 24; i++) {
    const u = i / 23
    lettering(
      ctx,
      'm',
      Math.round(300 + u * 600),
      28 - u * 112 + move * (1 - 2 * u),
      342 - 9 * u,
      944 + 224 * u,
      738 + 8 * u,
      1.55
    )
  }
  ctx.globalAlpha = 1
  ctx.fillStyle = '#eeece6'
  ctx.fillRect(21, 1353, 472, 1)
  for (let i = 0; i <= 16; i++) ctx.fillRect(21 + i * 29.5, 1353, 1, i % 4 ? 6 : 10)
  ctx.beginPath()
  ctx.arc(21 + 472 * phase(t + 0.38), 1354, 4, 0, Math.PI * 2)
  ctx.fill()
  ctx.font = '500 13px Allo'
  for (const [x, n] of [
    [21, 100],
    [199, 400],
    [465, 900]
  ])
    ctx.fillText(n, x, 1375)
  lettering(ctx, 'mild weather', 500, 830, 1353, 150, 20)
}

function easy(ctx, t) {
  const layer = document.createElement('canvas')
  layer.width = width
  layer.height = height
  const ink = layer.getContext('2d')
  const turn = Math.sin(t * 2 * Math.PI)
  ink.fillStyle = '#ffc9a6'
  ink.fillRect(0, 0, width, height)
  for (const [x, y, r] of [
    [160, 70, 285],
    [535, 133, 304],
    [870, 373, 360],
    [203, 661, 178],
    [710, 768, 204],
    [440, 1040, 419]
  ]) {
    const glow = ink.createRadialGradient(x, y, 0, x, y, r)
    glow.addColorStop(0, '#2a0bd9')
    glow.addColorStop(0.55, '#2a0bd9aa')
    glow.addColorStop(1, '#2a0bd900')
    ink.fillStyle = glow
    ink.fillRect(0, 0, width, height)
  }
  ink.fillStyle = '#ffc9a6'
  ink.strokeStyle = '#2a0bd9'
  for (const [word, y, w, h] of [
    ['Easy', 25, 898, 401],
    ['Does', 425, 932, 309],
    ['It', 828, 232, 304]
  ]) {
    const weight = Math.round(670 + turn * 110)
    lettering(ink, word, weight, 24, y, w, h)
    lettering(ink, word, weight, 24, y, w, h, 17)
    ink.strokeStyle = '#ff1f4e'
    lettering(ink, word, weight, 28, y, w, h, 4)
    ink.strokeStyle = '#2a0bd9'
  }
  ctx.fillStyle = '#2a0bd9'
  ctx.fillRect(0, 0, width, height)
  for (let y = 0; y < height; y += 5) {
    const ripple = Math.exp(-(((y - 745 + turn * 410) / 108) ** 2))
    const x = (65 * ripple + 8) * Math.sin(y * 1.37 + t * 38) + 16 * Math.sin(0.022 * y + t * 6.28)
    ctx.drawImage(layer, 0, y, width, 5, x, y, width, 5)
  }
  ctx.fillStyle = '#290bd9'
  for (let y = 0; y < height; y += 9) {
    const f = Math.sin(y * 0.015 + t * 6.28)
    ctx.fillRect(0, y, width, 1.8)
    for (let x = 0; x < width; x += 5) {
      const v = Math.cos(x * 0.021 + f + y * 0.003) + Math.sin(y * 0.006 + x * 0.012 + t * 6.28)
      if (v > 0.25) ctx.fillRect(x, y, 5, Math.max(0, v * 3))
    }
  }
}
function staircase(ctx, t) {
  ctx.fillStyle = '#1f2bea'
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = '#f4f1e8'
  ctx.globalAlpha = 0.12
  lettering(ctx, 'f', 880, -194, 257, 592, 747)
  lettering(ctx, 'F', 880, 442, 257, 668, 747)
  for (let i = 0; i < 7; i++) lettering(ctx, 'f', 900 - 125 * i, 34 + i * 140, 1060, 108, 201)
  ctx.globalAlpha = 1
  const words = ['lost', '&', 'found']
  const rows = [
    [104, 750, 376],
    [538, 190, 245],
    [814, 555, 165],
    [1000, 224, 110],
    [1127, 57, 72],
    [1208, 168, 46],
    [1260, 71, 30],
    [1297, 18, 15],
    [1317, 49, 14]
  ]
  rows.forEach(([top, w, h], i) => {
    const px = Math.round(497 * 0.66 ** i),
      weight = Math.round(500 + (400 * i) / rows.length + 60 * Math.sin(2 * Math.PI * t - 0.4 * i))
    lettering(ctx, words[i % 3], weight, 22, top, w, h)
    ctx.font = '500 13px Allo'
    if (i < 6) ctx.fillText(px + ' / ' + weight, 925, top + 18)
  })
  grid(ctx, 1342, [
    ['issued by', 'allo, your friendly neighborhood font'],
    ['ink', 'cobalt'],
    ['seed', '88108'],
    ['stems', '41–350']
  ])
}
function specimen(ctx, t) {
  ctx.fillStyle = '#37090f'
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = '#ffc2b3'
  grid(ctx, 22, [
    ['ISSUED BY', 'ALLO, YOUR FRIENDLY NEIGHBORHOOD FONT'],
    ['', ''],
    ['SHEET', 'A SERIES'],
    ['CAP HEIGHT', '1490']
  ])
  const weight = Math.round(900 - 800 * phase(t))
  const rows = [
    ['ALLO', 78, 492, 146],
    ['ABCDEFGHIJKLM', 253, 956, 84],
    ['NOPQRSTUVWXYZ', 352, 956, 89],
    ['abcdefghijklm', 440, 956, 128],
    ['nopqrstuvwxyz', 582, 956, 116],
    ['0123456789$£€%&@#', 708, 956, 74]
  ]
  for (const [s, top, w, h] of rows) lettering(ctx, s, weight, 21, top, w, h)
  ctx.fillRect(21, 236, 958, 1)
  ctx.font = '500 13px Allo'
  ctx.fillText('EVERYTHING ELSE', 21, 801)
  lettering(ctx, '!?()[]{} / | – — • ‘ ’ “ ” , . : ; … + − = % × * ^ ~ `', weight, 21, 808, 955, 34)
  lettering(ctx, '© ← → ↑ ↓', weight, 21, 854, 209, 32)
  ctx.fillRect(21, 904, 958, 1)
  const lines = [
    'It’s variable in weight and roundness, with proportions and curves designed to feel warm without being too cute and clear without being too cold.',
    'It’s a perfect companion out of the box, and three variable axes and plenty of alternates let you tune its personality to exactly what you need.',
    'Allo is optimized for screens and interfaces, with an optical size that adjusts automatically between text and display.'
  ]
  lines.forEach((s, i) => ctx.fillText(s, 21, 925 + i * 18, 953))
  ctx.fillRect(21, 981, 958, 1)
  lettering(ctx, 'Hh', 1000 - weight, -30, 990, 762, 560)
}

const prints = {
  mono: ['Mild Weather', 12.565, weather],
  easy: ['Easy Does It', 9.036, easy],
  lost: ['Lost & Found', 8.708, staircase],
  type: ['Allo', 10.358, specimen]
}

export function poster(tile, style) {
  const [title, seconds, draw] = prints[style]
  tile.classList.add('is-poster')
  tile.setAttribute('role', 'img')
  tile.setAttribute('aria-label', 'Poster set in Allo: ' + title)
  const canvas = document.createElement('canvas')
  tile.append(canvas)
  const ctx = canvas.getContext('2d')
  let wasActive = false,
    progress = 0,
    last = 0
  function paint() {
    const h = Math.round(
      Math.min(devicePixelRatio, 2) * Math.max(tile.offsetHeight, tile.closest('.ev-n').clientHeight)
    )
    canvas.height = h
    canvas.width = Math.round((h * width) / height)
    ctx.setTransform(canvas.width / width, 0, 0, h / height, 0, 0)
    draw(ctx, progress % 1)
  }
  const wake = motion(canvas, (now, dt) => {
    const active = tile.classList.contains('ev-zoomed') && !reduced.matches
    if (!active) {
      progress = 0
      paint()
      wasActive = false
      return false
    }
    if (wasActive) progress += dt / seconds
    if (now - last > 1 / 30) {
      paint()
      last = now
    }
    wasActive = true
  })
  document.fonts.ready.then(wake)
  new ResizeObserver(wake).observe(tile)
}
