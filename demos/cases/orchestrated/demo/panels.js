import { $, $$, clamp, coarse, ease, mix, notify, reduced } from './shared.js'
import { magnet } from './interaction.js'
import { wave } from './waves.js'

const stats = {
  awwwards: [
    ['D', 20],
    ['M', 3],
    ['Y', 1],
  ],
  fwa: [
    ['D', 36],
    ['M', 2],
    ['Y', 2],
  ],
  cssda: [
    ['D', 10],
    ['Y', 1],
  ],
  webby: [['', 6]],
  lovie: [['', 14]],
}
const names = {
  awwwards: 'Awwwards',
  cssda: 'CSS Design Awards',
  webby: 'The Webby Awards',
  lovie: 'The Lovie Awards',
  fwa: 'FWA',
  bmw: 'BMW',
  koeningsegg: 'Koenigsegg',
}

function pop(node, on) {
  gsap.killTweensOf(node)
  if (on) {
    gsap.fromTo(node, { y: 30, rotation: -4 }, { rotation: 0, y: 0, duration: 0.9, ease: 'elastic.out(1,.75)' })
    gsap.to(node, { autoAlpha: 1, duration: 0.25, ease: 'power2.out' })
  } else gsap.to(node, { autoAlpha: 0, duration: 0.12, ease: 'power2.out' })
}

function makeTicker(type, sizes, close) {
  const node = document.createElement('div')
  node.className = 'ticker'
  node.innerHTML = `<div class="reel-mask"><div class="ribbon"><div class="strip ${type}"></div></div></div>`
  const strip = $('.strip', node),
    ribbon = $('.ribbon', node),
    mask = $('.reel-mask', node)
  for (const [id, { height, nudge = [0, 0] }] of Object.entries(sizes)) {
    const item = document.createElement('div')
    const icon = new Image()
    icon.alt = names[id] || id[0].toUpperCase() + id.slice(1)
    icon.src = `assets/images/svg/${type}/${id}.svg`
    icon.style.cssText = `--logo:${height}px;--x:${nudge[0]}px;--y:${nudge[1]}px`
    item.append(icon)
    if (type === 'awards') {
      item.className = 'award'
      for (const [label, value] of stats[id]) {
        const stat = document.createElement('span')
        stat.innerHTML = `${label ? '<small>' + label + '</small>' : ''}${value}`
        item.append(stat)
      }
    }
    strip.append(item)
  }
  const duplicate = strip.cloneNode(true)
  duplicate.setAttribute('aria-hidden', 'true')
  ribbon.append(duplicate)
  let position = 0,
    width = 0,
    drag = null,
    shown = false
  const motion = { velocity: 60 }
  const resize = new ResizeObserver(() => {
    width = ribbon.scrollWidth / 2
  })
  resize.observe(ribbon)
  if (coarse) {
    node.insertAdjacentHTML(
      'beforeend',
      '<button type="button" aria-label="Close"><img alt="" src="assets/images/svg/close_icon.svg"></button>',
    )
    $('button', node).onclick = () => close()
    mask.addEventListener('pointerdown', (e) => {
      drag = { id: e.pointerId, first: e, latest: e, velocity: 0, active: false }
    })
    mask.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return
      if (!drag.active) {
        const x = Math.abs(e.clientX - drag.first.clientX),
          y = Math.abs(e.clientY - drag.first.clientY)
        if (Math.max(x, y) < 6) return
        if (y >= x) {
          drag = null
          return
        }
        drag.active = true
        mask.setPointerCapture(e.pointerId)
        gsap.killTweensOf(motion)
      }
      const dx = drag.latest.clientX - e.clientX
      position += dx
      drag.velocity = mix(drag.velocity, (1000 * dx) / Math.max(1, e.timeStamp - drag.latest.timeStamp), 0.4)
      drag.latest = e
    })
    mask.addEventListener('touchmove', (e) => {
      if (drag?.active) e.stopPropagation()
    })
    const up = (e) => {
      if (drag?.active) {
        motion.velocity = e.timeStamp - drag.latest.timeStamp > 80 ? 0 : clamp(drag.velocity, -3000, 3000)
        gsap.to(motion, { velocity: 60, duration: 1.6, ease: 'power3.out' })
      }
      drag = null
    }
    mask.addEventListener('pointerup', up)
    mask.addEventListener('pointercancel', up)
  }
  const tick = (_, ms) => {
    if (!width) return
    if (!drag?.active) position += motion.velocity * Math.min(ms / 1000, 1 / 30)
    position = ((position % width) + width) % width
    ribbon.style.transform = `translateX(${-position}px)`
  }
  return {
    node,
    show(on) {
      if (on === shown) return
      shown = on
      pop(node, on)
      gsap.killTweensOf(motion)
      if (on) {
        const bounds = mask.getBoundingClientRect()
        const elements = $$('.strip>div', node).filter((el) => {
          const r = el.getBoundingClientRect()
          return r.right > bounds.left && r.left < bounds.right
        })
        if (elements.length)
          gsap.fromTo(
            elements,
            { opacity: 0 },
            { opacity: 1, duration: 0.25, stagger: 0.06, ease: 'power2.out', overwrite: true },
          )
        motion.velocity = 450
        gsap.to(motion, { velocity: 60, duration: 1.2, ease: 'power3.out' })
        gsap.ticker.add(tick)
      } else {
        gsap.to(motion, { velocity: 450, duration: 0.35, ease: ease.in })
        gsap.delayedCall(0.12, () => {
          if (!shown) gsap.ticker.remove(tick)
        })
      }
      node.toggleAttribute('inert', !on)
    },
  }
}

function symbol(el) {
  const front = { x: 22.35, y: 33.5, w: 10.7, h: 14.9, r: 2.4, angle: 0, fill: 1 }
  const back = { x: 25.95, y: 29.15, w: 9.8, h: 14.7, r: 2.1, angle: 0, fill: 0 }
  const initial = [{ ...front }, { ...back }]
  const mark = [
    { x: 23.908, y: 28.508, w: 2.85, h: 7.8, r: 1.425, angle: -45, fill: 1 },
    { x: 21.923, y: 28.537, w: 2.85, h: 12.329, r: 1.425, angle: 43.29, fill: 1 },
  ]
  const parts = [$('.front', el), $('.rear', el)]
  const paint = () =>
    [front, back].forEach(({ x, y, w, h, r, angle, fill }, i) => {
      const rect = parts[i]
      for (const [key, value] of Object.entries({
        x: -w / 2,
        y: -h,
        width: w,
        height: h,
        rx: r,
        transform: `translate(${x} ${y}) rotate(${angle})`,
        'fill-opacity': fill,
        'stroke-width': 0.9 * (1 - fill),
      }))
        rect.setAttribute(key, value)
    })
  paint()
  return (checked, hover) => {
    const values = checked ? mark : initial
    for (const [i, part] of [front, back].entries()) {
      const { x, y, angle, fill, ...size } = values[i]
      const on = hover && !checked
      const delay = reduced.matches ? 0 : i * 0.07
      gsap.killTweensOf(part)
      gsap.to(part, {
        ...size,
        x: x + (on ? (i ? 0.5 : -1.4) : 0),
        y: y + (on ? (i ? -0.5 : 0.5) : 0),
        delay,
        duration: reduced.matches ? 0 : checked ? 0.4 : 0.42,
        ease: 'power3.out',
        onUpdate: paint,
      })
      gsap.to(part, {
        angle,
        delay,
        duration: reduced.matches ? 0 : 0.9,
        ease: 'elastic.out(1,.5)',
        onUpdate: paint,
      })
      gsap.to(part, { fill, delay, duration: 0.12, onUpdate: paint })
    }
  }
}

function labelFeedback(button, duration) {
  const text = $('.flip', button)
  const original = text.textContent
  text.innerHTML = `<span>${original}</span><span>Email address copied!</span>`
  const [idle, done] = text.children
  const animate = $('svg', button) ? symbol($('svg', button)) : null
  let checked = false,
    over = false,
    timer
  function reset() {
    clearTimeout(timer)
    if (checked && !over) timer = setTimeout(() => update(false), duration)
  }
  function update(value) {
    if (checked === value) {
      if (value)
        gsap.fromTo(
          $('[data-glass-surface]', button),
          { scale: 0.93 },
          { scale: 1, duration: 0.65, ease: 'elastic.out(1,.42)', overwrite: 'auto' },
        )
    } else {
      checked = value
      const from = checked ? idle : done,
        to = checked ? done : idle
      gsap.killTweensOf([from, to, text])
      gsap.to(from, { autoAlpha: 0, y: -12, duration: 0.2, ease: 'power2.in' })
      gsap.fromTo(
        to,
        { y: 12, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.48, delay: 0.15, ease: ease.out },
      )
      gsap.to(text, { width: to.getBoundingClientRect().width, duration: 0.45, ease: ease.out })
      animate?.(checked, over)
    }
    reset()
  }
  button.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') {
      over = true
      animate?.(checked, true)
      reset()
    }
  })
  button.addEventListener('pointerleave', () => {
    over = false
    animate?.(checked, false)
    reset()
  })
  return update
}

function copyEmail(done) {
  const text = 'info@orchestrated.nl'
  const notifyCopied = () => {
    notify('copied')
    $('#feedback').textContent = `Email address ${text} copied to the clipboard`
    done(true)
  }
  const fallback = () => {
    const el = document.createElement('textarea')
    el.style.cssText = 'position:fixed;top:0;opacity:0'
    const focus = document.activeElement
    document.body.append(el)
    el.value = text
    el.select()
    const copied = document.execCommand('copy')
    el.remove()
    focus?.focus({ preventScroll: true })
    if (copied) notifyCopied()
    else $('#feedback').textContent = text
  }
  if (navigator.clipboard) navigator.clipboard.writeText(text).then(notifyCopied, fallback)
  else fallback()
}

export function panels(logos) {
  const follow = $('#follower'),
    slot = $('#ticker-inline')
  const clone = () => $('#copy-template').content.firstElementChild.cloneNode(true)
  const copy = clone()
  $('#copy-wrap').append(copy)
  for (const button of [copy, $('#available button')]) {
    const check = labelFeedback(button, button === copy ? 10000 : 2200)
    magnet(button)
    button.addEventListener('click', () => copyEmail(check))
  }
  const tip = clone()
  tip.tabIndex = -1
  tip.setAttribute('aria-hidden', 'true')
  ;(coarse ? $('.mail') : follow).append(tip)
  const face = labelFeedback(tip, 2200)
  const email = $('#email')
  const line = coarse ? null : wave($('.mail'), 'email')
  const tickers = {}
  const lines = {}
  let active = null,
    hideTimer
  const set = (key, x = 0.5) => {
    if (coarse && key !== active && (active || key))
      notify('ui-sound', { sound: key ? 'hover' : 'hoverOut', x })
    active = key
    for (const [id, ticker] of Object.entries(tickers)) {
      ticker.show(key === id)
      lines[id]?.activate(key === id)
    }
    line?.activate(key === 'copy')
    pop(tip, key === 'copy')
  }
  for (const [id, size] of [
    ['clients', logos.b],
    ['awards', logos.t],
  ]) {
    const t = (tickers[id] = makeTicker(id, size, () => set(null)))
    ;(coarse ? slot : follow).append(t.node)
    if (coarse) t.node.style.cssText = 'position:absolute;bottom:0'
    t.node.inert = true
  }
  if (coarse) slot.style.height = '72px'
  let listeners
  function setup() {
    listeners?.abort()
    listeners = new AbortController()
    const { signal } = listeners
    for (const [key, el] of Object.entries({
      clients: $('[data-hover-panel="clients"]'),
      awards: $('[data-hover-panel="awards"]'),
      copy: email,
    })) {
      if (key !== 'copy') {
        lines[key]?.destroy()
        lines[key] = wave(el)
        el.addEventListener(
          'click',
          (e) => {
            e.preventDefault()
            if (coarse) set(active === key ? null : key, e.clientX / innerWidth)
          },
          { signal },
        )
      }
      if (!coarse) {
        const show = () => set(key)
        const release = () => {
          if (active === key) set(null)
        }
        if (key !== 'copy') magnet(el, signal, { surface: el, glass: false, onEnter: show, onLeave: release })
        el.addEventListener('mouseenter', show, { signal })
        el.addEventListener('mouseleave', release, { signal })
        el.addEventListener(
          'focus',
          () => {
            if (!el.matches(':focus-visible')) return
            const r = el.getBoundingClientRect()
            gsap.set(follow, { x: r.x + r.width / 2 - 96, y: r.y + r.height / 2 - 80, rotation: 0 })
            show()
          },
          { signal },
        )
        el.addEventListener('blur', release, { signal })
      }
    }
  }
  setup()
  window.addEventListener('orchestrated:reflow', setup)
  let last = performance.now(),
    x0 = 0,
    reset
  if (!coarse)
    window.addEventListener(
      'pointermove',
      (e) => {
        const t = performance.now(),
          x = e.clientX
        const rotation = clamp((10 * (x - x0)) / (t - last || 16), -5, 5)
        gsap.to(follow, {
          x: x - 96,
          y: e.clientY - 80,
          rotation,
          duration: 0.3,
          ease: 'power3.out',
          overwrite: 'auto',
        })
        last = t
        x0 = x
        clearTimeout(reset)
        reset = setTimeout(() => gsap.to(follow, { rotation: 0, duration: 0.5, ease: 'power3.out' }), 100)
      },
      { passive: true },
    )
  email.addEventListener('click', () =>
    copyEmail((value) => {
      if (coarse) {
        set('copy')
        clearTimeout(hideTimer)
        hideTimer = setTimeout(() => set(null), 2200)
      }
      face(value)
    }),
  )
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && active) set(null)
  })
  document.addEventListener(
    'click',
    (e) => {
      if (coarse && active && !e.target.closest('[data-hover-panel],#ticker-inline')) set(null)
    },
    true,
  )
}
