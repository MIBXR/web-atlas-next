import { $, all, arrow, bezier, clamp, lerp, still, wide } from './common.js'

const expand = bezier(0.6, 0.02, 0.12, 1)
const hover = bezier(0.22, 1, 0.36, 1)
const polygon = (points, scale = 1, x = 0, y = 13.8) =>
  'M' + points.map(([a, b]) => [lerp(x, a, scale), lerp(y, b, scale)].join(' ')).join('L') + 'Z'

function glyph(word, amount) {
  if (word === 'visuals') {
    const x = 30 * amount
    return [
      27.6 + x,
      'M' + x + ' 13.8a13.8 13.8 0 1 1 27.6 0a13.8 13.8 0 1 1 -27.6 0Z',
      polygon(
        [
          [x / 2 - 15, 27.6],
          [x / 2, 0],
          [x / 2 + 15, 27.6],
        ],
        amount,
        x / 2,
      ),
    ]
  }
  if (word === 'code') {
    const w = 39 + 16 * amount,
      c = w / 2
    const bracket = [
      [10, 0],
      [17.5, 0],
      [7.5, 13.8],
      [17.5, 27.6],
      [10, 27.6],
      [0, 13.8],
    ]
    return [
      w,
      polygon(bracket) + polygon(bracket.map(([x, y]) => [w - x, y])),
      polygon(
        [
          [c + 0.75, 0],
          [c + 7.25, 0],
          [c - 0.75, 27.6],
          [c - 7.25, 27.6],
        ],
        amount,
        c,
      ),
    ]
  }
  const t = clamp((amount - 0.12) / 0.76),
    split = t * t * (3 - 2 * t)
  const w = 26 + 22 * amount,
    c = w / 2,
    a = 6.9 * (1 - split),
    b = 13.8 - a
  return [
    w,
    polygon([
      [0, 0],
      [c, 13.8 - a],
      [c, 13.8 + a],
      [0, 27.6],
    ]) +
      polygon([
        [c - 0.3, 13.8 - b],
        [w, 13.8],
        [c - 0.3, 13.8 + b],
      ]),
    '',
  ]
}

function slot(el) {
  el.insertAdjacentHTML(
    'afterbegin',
    '<span data-slot aria-hidden="true"><svg viewBox="0 0 38 38"><g fill="currentColor"><path/><path/></g></svg></span>',
  )
  const box = el.firstChild,
    group = box.querySelector('g')
  const [main, extra] = group.children
  let lit = 0
  return (open, morph) => {
    const [width, body, detail] = glyph(el.dataset.craft, morph)
    const scale = clamp((open - 0.15) / 0.85)
    box.style.width = ((width + 9) * open) / 38 + 'em'
    group.setAttribute('transform', 'translate(0 ' + 13.8 * (1 - scale) + ') scale(' + scale + ')')
    group.style.opacity = clamp((scale - 0.2) / 0.35)
    main.setAttribute('d', body)
    extra.setAttribute('d', detail)
    extra.style.opacity = clamp((morph - 0.2) / 0.35)
    lit = Math.max(lit, open)
    el.style.color = 'rgb(17 17 17 / ' + (0.25 + 0.75 * lit) + ')'
  }
}

export function setupAbout() {
  const sheet = $('.sheet')
  all('a.mention').forEach((el) => el.insertAdjacentHTML('beforeend', arrow))
  all('.stack dd').forEach((dd) => {
    const parts = dd.textContent.split(' · ')
    dd.innerHTML = parts
      .map((text, i) => '<span>' + text + (i < parts.length - 1 ? ' ·' : '') + '</span>')
      .join(' ')
  })
  const words = all('[data-craft]').map((el) => ({ el, draw: slot(el), value: [0, 0] }))
  let selected = false,
    dragging = false,
    over = null,
    timer,
    position = 0,
    raf,
    previous = 0
  const start = () => {
    if (!raf && !still.matches) raf = requestAnimationFrame(frame)
  }
  function frame(now) {
    const dt = previous ? Math.min(0.05, (now - previous) / 1000) : 0
    previous = now
    raf = 0
    if (dragging || selected) {
      previous = 0
      return
    }
    if (!over) position += dt
    let playing = false
    words.forEach((word, i) => {
      let [x, y] = word.value
      if (word.from) {
        word.t = clamp(word.t + dt / 0.36)
        x = lerp(word.from[0], +(over === word), hover(word.t))
        y = lerp(word.from[1], 0, hover(word.t))
        if (word.t === 1) word.from = null
        playing ||= !!word.from
      } else if (!over && position < 2.1) {
        const phase = position / 0.4 - i
        x = expand(phase) * (1 - expand(phase - 2))
        y = expand(phase - 1)
        playing = true
      }
      word.value = [x, y]
      word.draw(x, y)
    })
    if (playing) start()
    else previous = 0
  }
  function light(word) {
    clearTimeout(timer)
    if (dragging || selected) return
    over = word
    position = 3
    for (const w of words) {
      w.from = w.value
      w.t = 0
    }
    start()
  }
  for (const word of words) {
    word.el.onpointerenter = (e) => {
      if (e.pointerType !== 'touch') light(word)
    }
    word.el.onpointerleave = () => {
      timer = setTimeout(() => light(null), 110)
    }
    word.el.onpointerup = (e) => {
      if (e.pointerType !== 'touch') return
      dragging = false
      light(word)
      timer = setTimeout(() => light(null), 1400)
    }
  }
  const craft = $('#craft')
  craft.addEventListener('pointerdown', () => {
    dragging = true
  })
  for (const event of ['pointerup', 'pointercancel', 'blur'])
    window.addEventListener(event, () => {
      dragging = false
      start()
    })
  document.addEventListener('selectionchange', () => {
    const selection = getSelection()
    selected = !selection.isCollapsed && selection.rangeCount && selection.getRangeAt(0).intersectsNode(craft)
    if (!selected) start()
  })
  return () => {
    $('#home').classList.add('entered')
    if (still.matches) return
    const delay = wide.matches ? 460 : 350
    const easing = 'cubic-bezier(.16,1,.42,1.04)'
    sheet.animate(
      [
        { transform: 'translate3d(-32px,112px,-56px) rotateX(14deg) rotateY(-42deg) rotateZ(2.2deg)' },
        { transform: 'none' },
      ],
      { duration: 1450, easing, delay, fill: 'backwards' },
    )
    all('.sheet h1>span,.sheet h2,.sheet p,.sheet dl>div,footer').forEach((el, i) => {
      const offset = i < 2 ? i * 65 : 170 + (i - 2) * 74.75
      el.animate(
        [
          {
            opacity: 0,
            transform: i < 2 ? 'translateY(-112%)' : 'translateY(-22px)',
            clipPath: 'inset(100% -20% -20%)',
          },
          { opacity: 1, clipPath: 'inset(-20%)', transform: 'none' },
        ],
        { duration: 950, delay: delay + offset, fill: 'backwards', easing },
      )
    })
    words.forEach((w) => w.draw(0, 0))
    position = -(delay + 65) / 1000
    start()
  }
}
