import { $, all, asset, clamp, mix, mobile, reduced, sound } from './runtime.js'

const presets = {
  Headline: [640, 104, 64, 98, 'Good news travels in round letters.'],
  Pangram: [500, 92, 56, 100, 'Sphinx of black quartz, judge my vow.'],
  Numbers: [760, 120, 64, 100, '0123456789 £4.99 → $12,000 10:45'],
  Body: [
    400,
    18,
    16,
    145,
    `<p>A thing of beauty is a joy for ever:<br>Its loveliness increases; it will never<br>Pass into nothingness; but still will keep<br>A bower quiet for us, and a sleep<br>Full of sweet dreams, and health, and quiet breathing.</p>
    <p>Therefore, on every morrow, are we wreathing<br>A flowery band to bind us to the earth,<br>Spite of despondence, of the inhuman dearth<br>Of noble natures, of the gloomy days,<br>Of all the unhealthy and o’er-darkened ways<br>Made for our searching: yes, in spite of all,<br>Some shape of beauty moves away the pall<br>From our dark spirits.</p>
    <p>— John Keats, Endymion</p>`
  ]
}
const text = $('.al-type')
const controls = [
  ['Weight', 100, 900, 3],
  ['Roundness', 0, 100, 1],
  ['Size', 8, 240, 2],
  ['Line height', 80, 200, 6],
  ['Spacing', -8, 20, 9]
]
let values = [640, 50, mobile.matches ? 64 : 104, 98, 0],
  tween,
  selection,
  edited = false

function fit() {
  text.style.width = ''
  const width = text.offsetWidth,
    range = document.createRange()
  const nodes = document.createTreeWalker(text, NodeFilter.SHOW_TEXT)
  let left = Infinity,
    right = -Infinity
  while (nodes.nextNode()) {
    range.selectNodeContents(nodes.currentNode)
    for (const rect of range.getClientRects())
      if (rect.width) {
        left = Math.min(left, rect.left)
        right = Math.max(right, rect.right)
      }
  }
  if (right > left)
    text.style.width =
      Math.min(width, Math.ceil(right - left + (text.matches('.typed') ? 0 : 0.1 * values[2])) + 2) + 'px'
}

function typeset() {
  const [w, r, size, height, spacing] = values
  Object.assign(text.style, {
    fontWeight: w,
    fontVariationSettings: `"ROND" ${r}`,
    fontSize: size + 'px',
    lineHeight: height / 100,
    letterSpacing: spacing / 100 + 'em'
  })
  fit()
}

function dial([label, min, max, tint], index) {
  const outer = document.createElement('div')
  outer.className = 'al-knob'
  const detents = index === 0 ? Array.from({ length: 9 }, (_, i) => 100 + i * 100) : []
  const dots = detents
    .map((_, i) => {
      const angle = ((-135 + (270 * i) / 8) * Math.PI) / 180
      return `<circle cx="${52 + 38.5 * Math.sin(angle)}" cy="${52 - 38.5 * Math.cos(angle)}" r="1.4" fill="currentColor" opacity=".4"/>`
    })
    .join('')
  const circumference = 92 * Math.PI,
    arc = circumference * 0.75
  outer.innerHTML = `<div class="al-knob-dial" tabindex="0" role="slider" aria-label="${label}" aria-valuemin="${min}" aria-valuemax="${max}" style="--c:var(--c${tint})">
    <svg viewBox="0 0 104 104" aria-hidden="true">${dots}<g fill="none" stroke-width="5" stroke-linecap="round" transform="rotate(135 52 52)">
      <circle cx="52" cy="52" r="46" stroke="currentColor" opacity=".16" stroke-dasharray="${arc} ${circumference}"/>
      <circle cx="52" cy="52" r="46" stroke="var(--c)"/>
    </g></svg>
    <span class="al-knob-face"></span><span class="al-knob-handle"></span>
  </div><span>${label}</span>`
  $('.al-dials').append(outer)
  const el = outer.firstElementChild,
    face = $('.al-knob-face', el),
    meter = $('g circle:last-child', el)
  let drag, snap
  function show(n) {
    const fraction = clamp((n - min) / (max - min))
    const label = (index === 4 && n > 0 ? '+' : '') + n + (index > 2 ? '%' : '')
    el.style.setProperty('--angle', -135 + 270 * fraction + 'deg')
    el.setAttribute('aria-valuenow', n)
    el.setAttribute('aria-valuetext', label)
    meter.setAttribute('stroke-dasharray', `${fraction * arc} ${circumference}`)
    face.textContent = label
    if (index === 0) face.style.fontWeight = n
    if (index === 1) face.style.fontVariationSettings = `"ROND" ${n}`
  }
  function change(n, magnet = false) {
    cancelAnimationFrame(tween)
    if (magnet) {
      const hit = detents.find((step) => Math.abs(n - step) <= 22)
      if (hit !== undefined && snap !== hit) {
        sound('tick', 0.45, (hit - 500) / 200)
        if (!reduced.matches)
          face.animate([{ scale: 1 }, { scale: 1.1 }, { scale: 1 }], {
            duration: 220,
            easing: 'cubic-bezier(.34,1.56,.64,1)'
          })
      }
      snap = hit
      n = hit ?? n
    }
    values[index] = Math.round(clamp(n, min, max))
    displays.forEach((update, i) => update(values[i]))
    typeset()
  }
  function edit() {
    cancelAnimationFrame(tween)
    const input = document.createElement('input')
    input.inputMode = 'numeric'
    input.setAttribute('aria-label', `${label}, ${min} to ${max}`)
    input.value = values[index]
    face.replaceChildren(input)
    input.focus()
    input.select()
    input.onblur = () => {
      const number = parseFloat(input.value.replace(/[^\d.-]/g, ''))
      change(Number.isFinite(number) ? number : values[index])
    }
    input.onkeydown = (e) => {
      e.stopPropagation()
      if (e.key === 'Escape') input.value = values[index]
      if (['Escape', 'Enter'].includes(e.key)) el.focus({ preventScroll: true })
    }
  }
  function rotate(e) {
    const box = el.getBoundingClientRect()
    const angle =
      (Math.atan2(e.clientX - box.left - box.width / 2, box.top + box.height / 2 - e.clientY) * 180) / Math.PI
    const f = Math.abs(angle) > 135 ? Number(values[index] > (min + max) / 2) : (angle + 135) / 270
    change(mix(min, max, f), true)
  }
  el.onpointerdown = (e) => {
    if (e.button || e.target.matches('input')) return
    e.preventDefault()
    cancelAnimationFrame(tween)
    el.focus({ preventScroll: true })
    el.setPointerCapture(e.pointerId)
    snap = null
    drag = {
      x: e.clientX,
      x0: e.clientX,
      y: e.clientY,
      v: values[index],
      radial: e.pointerType !== 'mouse' || e.target.matches('.al-knob-handle')
    }
    el.toggleAttribute('data-held', true)
    if (drag.radial) rotate(e)
  }
  el.onpointermove = (e) => {
    if (!drag) return
    if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y) > 3) drag.moved = true
    if (!drag.moved) return
    if (drag.radial) return rotate(e)
    drag.v = clamp(drag.v + ((e.clientX - drag.x) * (max - min) * (e.shiftKey ? 0.25 : 1)) / 640, min, max)
    drag.x = e.clientX
    change(drag.v, true)
  }
  el.onpointerup = el.onpointercancel = (e) => {
    if (drag && !drag.moved && e.type === 'pointerup' && e.pointerType === 'mouse') edit()
    drag = null
    el.removeAttribute('data-held')
  }
  el.onkeydown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      edit()
      return
    }
    const sign = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key]
    if (sign) {
      e.preventDefault()
      change(values[index] + sign * (e.shiftKey ? 10 : 1))
    }
  }
  el.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      change(values[index] - Math.sign(e.deltaY) * (e.shiftKey ? 1 : Math.max(1, Math.round((max - min) / 80))))
    },
    { passive: false }
  )
  return show
}
const displays = controls.map(dial)
function select(name) {
  if (selection === name) return
  const previous = values
  const [w, desktop, small, height, copy] = presets[name]
  cancelAnimationFrame(tween)
  text.innerHTML = copy
  text.classList.toggle('body', name === 'Body')
  text.classList.toggle('typed', edited || name === 'Body')
  values = [w, values[1], mobile.matches ? small : desktop, height, 0]
  typeset()
  const start = performance.now()
  const immediate = !selection || reduced.matches
  selection = name
  if (!reduced.matches)
    text.animate(
      [
        { opacity: 0, translate: '0 10px', filter: 'blur(6px)' },
        { opacity: 1, translate: '0 0', filter: 'none' }
      ],
      { duration: 450, easing: 'cubic-bezier(.2,0,0,1)' }
    )
  function advance(t) {
    const x = immediate ? 0 : clamp((t - start) / 620) - 1
    displays.forEach((update, i) => update(Math.round(mix(previous[i], values[i], 1 + 2.2 * x ** 3 + 1.2 * x * x))))
    if (x < 0) tween = requestAnimationFrame(advance)
  }
  advance(start)
}

function segmented(group, options, initial, choose, graphic = false) {
  const bar = document.createElement('div')
  bar.className = 'al-seg'
  bar.setAttribute('role', 'group')
  bar.setAttribute('aria-label', group)
  bar.innerHTML = '<i></i>'
  $('.al-try-bar').append(bar)
  let current
  function align() {
    $('i', bar).style.cssText = `width:${current.offsetWidth}px;translate:${current.offsetLeft}px 0`
  }
  for (const name of options) {
    const button = document.createElement('button')
    button.setAttribute('aria-label', name)
    if (graphic) {
      button.className = 'icon'
      button.innerHTML = `<svg width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">${[3, 7, 11, 15].map((y, i) => `<path d="M${i % 2 ? { left: 2, center: 5, right: 8 }[name] : 2} ${y}h${i % 2 ? 8 : 14}"/>`).join('')}</svg>`
    } else button.textContent = name
    bar.append(button)
    button.onclick = () => {
      for (const item of all('button', bar)) item.setAttribute('aria-pressed', button === item)
      if (current && current !== button) sound('tap', 0.5)
      current = button
      align()
      choose(name)
    }
    button.setAttribute('aria-pressed', 'false')
    if (name === initial) button.click()
  }
  new ResizeObserver(align).observe(bar)
}
segmented('Example', Object.keys(presets), 'Headline', select)
segmented(
  'Alignment',
  ['left', 'center', 'right'],
  'center',
  (name) => {
    text.style.textAlign = name
  },
  true
)
text.onfocus = () => {
  edited = true
  text.classList.add('typed')
  fit()
}
text.oninput = fit
document.fonts.ready.then(fit)
addEventListener('resize', fit)

async function inspector() {
  const data = await asset('glyphs')
  const grid = $('.al-gigrid'),
    panel = $('.al-gicols'),
    stage = $('.al-gistage'),
    bar = $('.al-gibar')
  const map = new Map(),
    axes = [400, 50, 32]
  let selected, drag, hide
  const measures = [
    ['Cap height', 1490],
    ['x-height', 1035],
    ['Baseline', 0],
    ['Descender', -494]
  ]
  bar.innerHTML = `<span class="al-giname"></span><span class="al-gibarcode"></span><span class="readout"><span><i>↔︎</i> wght <b></b></span><span><i>↕︎</i> ROND <b></b></span><span><svg width="9" height="12" viewBox="0 0 9 12" stroke="currentColor" fill="none"><rect x="1" y="1" width="7" height="10" rx="3.5"/><path d="M4.5 2v3"/></svg> opsz <b></b></span></span>`
  stage.innerHTML = `<div class="al-gibox">${measures.map(([title, n]) => `<div class="al-giline" style="top:${0.8638 - n / 2048}em"><span>${title}</span><span>${String(n).replace('-', '−')}</span></div>`).join('')}<span class="al-giglyph"></span></div>
    <div class="ax-ruler">${[9, 12, 14, 18, 24, 32].map((n) => `<i style="top:${((32 - n) / 23) * 100}%"></i>`).join('')}<b></b></div>`
  const ruler = $('.ax-ruler'),
    glyph = $('.al-giglyph'),
    xline = all('.al-giline')[1]
  const sliders = [
    ['Weight', 100, 900, 1, 3],
    ['Roundness', 0, 100, 1, 1],
    ['Optical size', 9, 32, 0.5, 2]
  ].map(([name, min, max, step, tint], i) => {
    const label = document.createElement('label')
    label.innerHTML = `${name}<input aria-label="${name}" type="range" min="${min}" max="${max}" step="${step}" style="--c:var(--c${tint})"><output></output>`
    $('.al-gi-controls').append(label)
    const slider = $('input', label)
    slider.oninput = () => {
      axes[i] = slider.valueAsNumber
      update()
    }
    return slider
  })
  function update() {
    const [w, r, o] = axes
    panel.style.setProperty('--weight', w)
    panel.style.setProperty('--round', r)
    panel.style.setProperty('--optical', o)
    all('b', bar).forEach((el, i) => {
      const slider = sliders[i]
      el.textContent = slider.nextElementSibling.textContent = Math.round(axes[i])
      slider.value = axes[i]
      slider.style.setProperty('--fill', (100 * (slider.value - slider.min)) / (slider.max - slider.min) + '%')
    })
    const x = Math.round(1118 - 83 * clamp((o - 14) / 18))
    xline.lastChild.textContent = x
    xline.style.top = 0.8638 - x / 2048 + 'em'
    $('b', ruler).style.top = ((32 - o) / 23) * 100 + '%'
    $('b', ruler).textContent = Math.round(o)
  }
  function pick(cell, jump) {
    if (!cell) return
    selected?.setAttribute('aria-pressed', 'false')
    selected = cell
    cell.setAttribute('aria-pressed', 'true')
    const [name, ...codes] = cell.title.split(' · ')
    $('.al-giname').textContent = name
    $('.al-gibarcode').textContent = $('.al-gicode').textContent = codes.join(' · ').replaceAll(' / ', ' · ')
    glyph.textContent = cell.textContent === '␣' ? cell.dataset.c : cell.textContent
    if (cell.textContent === '␣')
      $('.al-gibarcode').textContent = $('.al-gicode').textContent = 'U+0020 · Space (no visible outline)'
    if (!reduced.matches)
      glyph.animate(
        [
          { opacity: 0, scale: 0.92 },
          { opacity: 1, scale: 1 }
        ],
        { duration: 140, easing: 'cubic-bezier(.2,0,0,1)' }
      )
    if (jump) cell.scrollIntoView({ block: 'nearest', behavior: reduced.matches ? 'instant' : 'smooth' })
  }
  const fragment = document.createDocumentFragment()
  for (const [char, title] of data) {
    const cell = document.createElement('span')
    cell.setAttribute('role', 'button')
    cell.tabIndex = 0
    cell.dataset.c = char
    cell.setAttribute('aria-label', title)
    cell.setAttribute('aria-pressed', 'false')
    cell.title = title
    const codes = [...title.matchAll(/U\+([\dA-F]+)/g)].map((m) => String.fromCodePoint(parseInt(m[1], 16)))
    for (const code of codes) map.set(code, cell)
    cell.textContent = codes[0] === ' ' ? '␣' : (codes[0] && /\p{M}/u.test(codes[0]) ? ' ' : '') + char
    fragment.append(cell)
  }
  grid.append(fragment)
  grid.onclick = (e) => pick(e.target.closest('[data-c]'))
  grid.onkeydown = (e) => {
    if (['Enter', ' '].includes(e.key)) {
      e.preventDefault()
      pick(e.target, true)
    }
  }
  addEventListener('keydown', (e) => {
    if (
      e.metaKey ||
      e.ctrlKey ||
      e.altKey ||
      e.isComposing ||
      e.target.closest('input,textarea,select,[contenteditable]') ||
      e.key === ' '
    )
      return
    const area = panel.getBoundingClientRect()
    if (area.top > innerHeight || area.bottom < 0 || !map.has(e.key)) return
    e.preventDefault()
    pick(map.get(e.key), true)
  })
  stage.onpointerdown = (e) => {
    if (e.pointerType === 'touch') return
    stage.setPointerCapture(e.pointerId)
    drag = { x: e.clientX, y: e.clientY, w: axes[0], r: axes[1] }
  }
  stage.onpointermove = (e) => {
    if (!drag) return
    axes[0] = Math.round(clamp(drag.w + (e.clientX - drag.x) * 2, 100, 900))
    axes[1] = Math.round(clamp(drag.r + (e.clientY - drag.y) * 0.4, 0, 100))
    update()
  }
  stage.onpointerup = stage.onpointercancel = () => {
    drag = null
  }
  stage.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      axes[2] = clamp(axes[2] - e.deltaY * (e.ctrlKey ? 0.1 : 0.025), 9, 32)
      update()
      ruler.classList.add('shown')
      clearTimeout(hide)
      hide = setTimeout(() => ruler.classList.remove('shown'), 900)
    },
    { passive: false }
  )
  update()
  pick(map.get('g'))
}
inspector()
