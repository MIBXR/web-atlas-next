import { $, asset, clamp, lettering, mix, mobile, motion, pop, reduced, sound, theme } from './runtime.js'
import { drawLetter, expand, interpolate } from './outline.js'

const words =
  'Hello Hola Ciao Hallo Olá Hei Aloha Salut Moi Tere Salve Halo Servus Hoi Szia Merhaba Halló Bok Bonjour Ahoj Hej'.split(
    ' '
  )
const symbols = [...'★⌫♥✕⌕&✓⌘⚠⇧⌥→⏎§❯#⌦©†¶']
const wall = $('.wl-wall'),
  box = wall.parentElement
const canvas = document.createElement('canvas')
canvas.className = 'wl-canvas'
canvas.setAttribute('aria-hidden', 'true')
box.append(canvas)
const ctx = canvas.getContext('2d', { colorSpace: 'display-p3' })
const nightTime = () => new Date().getHours() < 4 || new URLSearchParams(location.search).has('night')
let pointer
let night = nightTime(),
  rows,
  letters,
  pairs,
  glyphs,
  elapsed = 0,
  tracking = false,
  ratio,
  inset
const ease = (t) => 1 - (1 - clamp(t)) ** 3

function split(width) {
  if (width < 760) return [2, 2, 2, 2]
  const count = width >= 1100 ? 5 : 6
  const sizes = words.map((s) => s.length + 1.8)
  let i = 0,
    used = 0
  return Array.from({ length: count }, (_, r) => {
    const target = (sizes.reduce((a, b) => a + b) * (r + 1)) / count
    const first = i
    while (
      i < sizes.length - count + r + 1 &&
      (i === first || r === count - 1 || Math.abs(used + sizes[i] - target) <= Math.abs(used - target))
    )
      used += sizes[i++]
    return i - first
  })
}

function kern(letter, weight) {
  if (!letter.table) return 0
  const n = clamp((weight - 100) / 50, 0, 16)
  return mix(letter.table[Math.floor(n)], letter.table[Math.ceil(n)], n % 1)
}

function build() {
  const counts = split(box.clientWidth)
  let offset = 0
  wall.className = 'wl-wall fitting'
  wall.style.width = ''
  wall.replaceChildren()
  rows = counts.map((count, row) => {
    const line = document.createElement('span')
    wall.append(line)
    const groups = []
    function group(text, color, symbol) {
      const word = document.createElement('b')
      word.style.setProperty('--tint', `var(--c${color % 12})`)
      if (symbol) {
        word.className = 'wl-sym'
        word.setAttribute('aria-hidden', 'true')
        if ('★♥⌫'.includes(text)) word.classList.add('wl-tap')
      }
      line.append(word)
      let before
      const chars = []
      for (const char of text) {
        if (char === ' ') {
          word.insertAdjacentHTML('beforeend', '<u>&nbsp;</u>')
          before = null
          continue
        }
        const el = document.createElement('i'),
          glyph = glyphs[char]
        el.textContent = char
        word.append(el)
        const table = before && pairs[before.char + char]
        const letter = {
          char,
          el,
          row,
          glyph,
          before,
          table,
          word,
          points: new Float32Array(glyph.masters[0].pts.length)
        }
        chars.push(letter)
        before = letter
      }
      groups.push({ word, chars })
    }
    for (let j = 0; j < count; j++, offset++) {
      if (j) group(symbols[offset - row - 1], offset - 1, true)
      let text = words[offset]
      if (text === (counts.length === 4 ? 'Salut' : 'Bonjour')) {
        if (night) text = 'Bonne nuit'
        else if (theme() === 'dark') text = 'Bonsoir'
      }
      group(text, offset, false)
    }
    return { line, groups }
  })
  letters = rows.flatMap((row) => row.groups.flatMap((group) => group.chars))
  fit()
}

function fit() {
  const weight = night ? 399 : 620
  for (const letter of letters) {
    letter.el.style.fontVariationSettings = `"wght" ${weight}, "ROND" 50`
    if (letter.table) letter.el.style.marginLeft = kern(letter, weight).toFixed(4) + 'em'
  }
  rows.forEach(({ line }) => {
    line.style.fontSize = '100px'
  })
  const width = box.clientWidth
  const sizes = rows.map(({ line }) => (width * 100) / line.getBoundingClientRect().width)
  const factor = mobile.matches ? 1 : Math.min(1, box.clientHeight / (sizes.reduce((a, b) => a + b) * 0.85))
  rows.forEach(({ line }, i) => {
    line.style.fontSize = (sizes[i] * factor).toFixed(2) + 'px'
  })
  wall.style.width = (width * factor).toFixed(1) + 'px'
  wall.classList.remove('fitting')
  const bounds = wall.getBoundingClientRect(),
    area = box.getBoundingClientRect()
  ratio = devicePixelRatio
  inset = Math.ceil(Math.max(...sizes) * factor * 0.35)
  const w = width + inset * 2,
    h = box.clientHeight + inset * 2
  canvas.width = Math.ceil(w * ratio)
  canvas.height = Math.ceil(h * ratio)
  Object.assign(canvas.style, { left: -inset + 'px', top: -inset + 'px', width: w + 'px', height: h + 'px' })
  for (const row of rows) {
    const rect = row.line.getBoundingClientRect(),
      line = getComputedStyle(row.line)
    row.left = rect.left - area.left + inset
    row.width = rect.width
    row.baseline =
      rect.top - area.top + inset + parseFloat(line.lineHeight) / 2 + (745 * parseFloat(line.fontSize)) / 2048
    for (const group of row.groups) {
      group.color = getComputedStyle(group.word).color
      for (const item of group.chars) {
        const style = getComputedStyle(item.el),
          position = item.el.getBoundingClientRect()
        item.scale = parseFloat(style.fontSize) / 2048
        item.tracking = parseFloat(style.letterSpacing)
        item.x = (position.left + position.width / 2 - bounds.left) / bounds.width
        item.middle = row.baseline - item.scale * 745
        item.lead = item.el.previousElementSibling?.matches('u')
          ? item.el.previousElementSibling.getBoundingClientRect().width
          : 0
      }
    }
  }
  wall.classList.add('wl-outlines')
  tracking = true
  draw(performance.now() / 1000, 0)
  tracking = box.matches(':hover')
}

function modulate(item, now) {
  const phase = Math.PI * 2 * item.x + 1.24 * item.row - elapsed * (night ? 0.4 : 1)
  const curve = Math.PI * 1.4 * item.x + 1.2 + 1.24 * item.row - elapsed * (night ? 0.45 : 1.05)
  let w = mix(100, night ? 560 : 900, 0.5 + 0.5 * Math.sin(phase + 0.5 * Math.sin(phase)))
  let r = mix(night ? 40 : 0, 100, 0.5 + 0.5 * Math.sin(curve))
  const near =
    pointer && !reduced.matches && item.left !== undefined
      ? clamp(1 - Math.hypot(pointer.x - (item.left + item.advance / 2), pointer.y - item.middle) / 138)
      : 0
  item.hover = mix(item.hover || 0, near, 0.24)
  w = mix(w, 900, item.hover * 0.22)
  r = mix(r, 100, item.hover * 0.32)
  if (item.effect) {
    const { start, length, beat, out, back } = item.effect
    const time = now - start
    const pulse = (t, attack, release) => (t < attack ? ease(t / attack) : 1 - ease((t - attack) / release))
    if (time >= length) item.effect = null
    else if (back) w = mix(w, 100, time < back ? ease((time - out) / 160) : 1 - ease((time - back) / 260))
    else {
      const t = beat ? Math.max(pulse(time, 90, 220), 0.8 * pulse(time - 180, 90, 520)) : pulse(time, 120, length - 120)
      w = mix(w, 900, t)
      r = mix(r, 100, t)
    }
  }
  item.weight = w
  item.margin = kern(item, item.before ? (w + item.before.weight) / 2 : w) * item.scale * 2048
  item.advance = interpolate(item.glyph, w, r, item.points) * item.scale + item.tracking
}

function draw(time, dt) {
  elapsed = reduced.matches ? 0 : elapsed + dt
  ctx.resetTransform()
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  const selection = getSelection()
  const paper = getComputedStyle(document.body).backgroundColor
  for (const row of rows) {
    let used = 0
    for (const group of row.groups)
      for (const item of group.chars) {
        modulate(item, time * 1000)
        used += item.margin + item.advance + item.lead
        item.selected = !selection.isCollapsed && selection.containsNode(item.el, true)
        if (tracking || !selection.isCollapsed) {
          item.el.style.width = item.advance.toFixed(2) + 'px'
          if (item.table) item.el.style.marginLeft = item.margin.toFixed(2) + 'px'
        }
      }
    const space = Math.max(0, (row.width - used) / (row.groups.length - 1))
    let x = row.left
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    for (const group of row.groups) {
      ctx.fillStyle = group.color
      for (const item of group.chars) {
        x += item.lead + item.margin
        item.left = x
        if (item.selected) ctx.fillRect(x, row.baseline - 1984 * item.scale, item.advance, 2478 * item.scale)
        x += item.advance
      }
      x += space
    }
    for (const group of row.groups)
      for (const item of group.chars) {
        const s = item.scale * ratio
        ctx.setTransform(s, 0, 0, -s, item.left * ratio, row.baseline * ratio)
        ctx.fillStyle = item.selected ? paper : group.color
        drawLetter(ctx, item.glyph.commands, item.points)
      }
  }
  return !reduced.matches || letters.some((item) => item.effect)
}

function erase(key, now) {
  const previous = letters.filter((letter) => letter.word === key.word.previousElementSibling)
  if (previous.some((item) => item.effect)) return
  key.effect = { start: now, length: 400 }
  previous.forEach((item, i) => {
    const out = (previous.length - 1 - i) * 80,
      back = (previous.length + i) * 80 + 700
    item.effect = { start: now, out, back, length: back + 260 }
    setTimeout(() => sound('tick', 0.22, -i), out)
  })
}

async function init() {
  const [outlines, data] = await Promise.all([asset('greetings'), lettering, document.fonts.load('650 100px Allo')])
  glyphs = outlines
  pairs = data.pairs
  expand(glyphs)
  build()
  const wake = motion(box, draw)
  const resize = new ResizeObserver(() => {
    if (
      box.clientWidth !== canvas.offsetWidth - 2 * inset ||
      box.clientHeight !== canvas.offsetHeight - 2 * inset ||
      ratio !== devicePixelRatio
    )
      build()
  })
  resize.observe(box)
  document.addEventListener('palettechange', build)
  document.addEventListener('selectionchange', wake)
  setInterval(() => {
    if (night !== nightTime()) {
      night = nightTime()
      build()
    }
  }, 60000)
  box.onpointerenter = () => {
    tracking = true
  }
  box.onpointermove = (e) => {
    if (e.pointerType === 'touch') return
    const rect = canvas.getBoundingClientRect()
    pointer = { x: e.clientX - rect.x, y: e.clientY - rect.y }
  }
  box.onpointerleave = () => {
    tracking = false
    pointer = null
  }
  wall.onclick = (e) => {
    if (!getSelection().isCollapsed) return
    const item = letters.find((i) => i.word.contains(e.target))
    if (!item) return
    const start = performance.now()
    if (item.char === '⌫') erase(item, start)
    else if (item.char === '♥') {
      item.effect = { start, length: 900, beat: true }
      sound('tap', 0.4, -5)
      setTimeout(() => sound('tap', 0.3, -5), 180)
    } else if (item.char === '★') {
      item.effect = { start, length: 700 }
      pop()
    } else {
      letters
        .filter((i) => i.word === item.word)
        .forEach((i, n) => {
          i.effect = { start: start + n * 48, length: 520 }
        })
      sound('tap', 0.25)
    }
    wake()
  }
  const lean = (e) => {
    const active = e.altKey && e.shiftKey
    if (active && !box.classList.contains('wl-lean')) {
      letters
        .filter((i) => '⌥⇧'.includes(i.char))
        .forEach((i) => {
          i.effect = { start: performance.now(), length: 900 }
        })
      sound('switch', 0.35)
      wake()
    }
    box.classList.toggle('wl-lean', active)
  }
  addEventListener('keydown', (e) => {
    if (e.repeat || box.getBoundingClientRect().bottom <= 0 || e.target.closest('input,button,a,[contenteditable]'))
      return
    const now = performance.now()
    lean(e)
    if (e.key === 'Meta') {
      for (const item of letters)
        if (item.word.matches('.wl-sym')) item.effect = { start: now + item.x * 120, length: 800 }
      pop()
    } else if (!e.altKey && !e.ctrlKey && !e.metaKey) {
      if (e.key === 'Backspace') {
        e.preventDefault()
        erase(
          letters.find((i) => i.char === '⌫'),
          now
        )
      } else if (e.key === 'Enter') {
        for (const item of letters) item.effect = { start: now + item.row * 160 + item.x * 420, length: 520 }
        rows.forEach((_, i) => setTimeout(() => sound('tick', 0.3, -i * 2), i * 160))
        setTimeout(() => sound('switch', 0.3), rows.length * 160 + 300)
      }
    }
    wake()
  })
  addEventListener('keyup', lean)
  addEventListener('blur', () => box.classList.remove('wl-lean'))
}
init()
