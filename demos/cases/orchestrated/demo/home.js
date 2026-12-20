import { $, $$, clamp, coarse, ease, html, notify, query, reduced, setLite, state } from './shared.js'
import { magnet } from './interaction.js'
import { indicator } from './waves.js'

function freelance(engine) {
  const bar = $('[data-header-bar]')
  const available = $('#available button')
  const nav = $('nav', bar)
  const place = () => {
    $('#available').style.top = nav.offsetTop + nav.offsetHeight / 2 + 'px'
    $('#available').style.right = html.clientWidth - nav.offsetLeft - nav.offsetWidth + 'px'
  }
  place()
  const resize = new ResizeObserver(place)
  resize.observe(nav)
  resize.observe(bar)
  const credit = $('#thanks')
  credit.addEventListener('focus', () => {
    if (scrollY > 40 && credit.matches(':focus-visible')) engine.scrollTo(0, { immediate: true, force: true })
  })
  for (const control of [credit, $('#connect a')]) {
    const label = $('span', control)
    magnet(control, undefined, {
      surface: control,
      glass: false,
      onEnter: () => gsap.to(label, { y: -2.5, duration: 0.3, ease: 'power3.out', overwrite: true }),
      onLeave: () => gsap.to(label, { y: 0, duration: 0.9, ease: 'elastic.out(1,.35)', overwrite: true }),
    })
  }
  let shown = false,
    hidden = false,
    waitUntil = 0
  return (y, last) => {
    if (y > 120 && !hidden) {
      hidden = true
      bar.style.pointerEvents = 'none'
      gsap.to(bar, { opacity: 0, y: -16, duration: 0.4, ease: ease.in, overwrite: true })
    }
    if (y <= 40 && hidden) {
      hidden = false
      bar.style.pointerEvents = ''
      gsap.to(bar, {
        opacity: 1,
        y: 0,
        duration: 0.6,
        delay: Math.max(0, waitUntil - performance.now()) / 1000,
        ease: ease.out,
        overwrite: true,
      })
    }
    if (y > last && y > 200 && !shown) {
      shown = true
      gsap.killTweensOf(available)
      gsap.fromTo(
        available,
        { y: 30, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 1.1, delay: 0.4, ease: ease.copy },
      )
    }
    if (y < last && y < 400 && shown) {
      shown = false
      waitUntil = performance.now() + 350
      gsap.killTweensOf(available)
      gsap.to(available, { y: 30, autoAlpha: 0, duration: 0.35, ease: ease.in })
    }
  }
}

function reelButton(hero) {
  const hit = $('[data-logo-hit]'),
    row = $('[data-play-reel]'),
    circle = $('[data-play-circle]'),
    icon = $('svg', circle)
  const [left, center, right] = row.children
  const linger = () => coarse || hero.unavailable
  let presented = false
  function show() {
    if (state.modal || !hero.interactive) return
    const to = { autoAlpha: 1, duration: 0.6, ease: ease.out, overwrite: true, x: 0, scale: 1 }
    gsap.fromTo(left, { x: -10, autoAlpha: 0 }, to)
    gsap.fromTo(center, { scale: 0.6, autoAlpha: 0 }, { ...to, delay: 0.04 })
    gsap.fromTo(right, { x: 10, autoAlpha: 0 }, { ...to, delay: 0.08 })
  }
  const hide = () => gsap.to(row.children, { autoAlpha: 0, duration: 0.2, ease: 'power2.out', overwrite: true })
  const update = () => {
    hit.style.pointerEvents = hero.interactive && !state.modal && (linger() || state.logo) ? 'auto' : 'none'
  }
  window.addEventListener('orchestrated:logo', (e) => {
    update()
    if (!linger()) e.detail ? show() : hide()
  })
  window.addEventListener('orchestrated:modal', (e) => {
    update()
    if (e.detail) hide()
    else if (linger()) gsap.delayedCall(1, show)
  })
  if (!coarse) {
    let moving = false
    const layers = [
      [row, 0.1, 5],
      [circle, 0.01, 6],
      [icon, 0.01, 6],
    ]
    const release = () => {
      if (!moving) return
      moving = false
      gsap.to([row, circle, icon], { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1,.45)', overwrite: 'auto' })
    }
    window.addEventListener(
      'pointermove',
      (e) => {
        const r = hit.getBoundingClientRect()
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
          return release()
        moving = true
        for (const [el, weight, limit] of layers) {
          const dx = clamp(weight * (e.clientX - r.left - r.width / 2), -limit, limit)
          const dy = clamp(weight * (e.clientY - r.top - r.height / 2), -limit, limit)
          gsap.to(el, { x: dx, y: dy, duration: 0.35, ease: 'power3.out', overwrite: 'auto' })
        }
      },
      { passive: true },
    )
    html.addEventListener('mouseleave', release)
  }
  let x = NaN,
    y = NaN,
    last = 0
  gsap.ticker.add(() => {
    if (!presented && (hero.unavailable || hero.motion?.intro >= (linger() ? 1.3 : 1))) {
      presented = true
      update()
      if (scrollY < 24 && !state.modal && (linger() || !state.logo)) {
        show()
        if (!linger())
          gsap.delayedCall(1.4, () => {
            if (!state.logo && !state.modal) hide()
          })
      }
    }
    if (linger() && last < 24 && scrollY >= 24) hide()
    if (linger() && last > 8 && scrollY <= 8) show()
    if (
      (last < innerHeight * 0.4 && scrollY >= innerHeight * 0.4) ||
      (last > innerHeight * 0.35 && scrollY <= innerHeight * 0.35)
    ) {
      if (!hero.interactive) hide()
      update()
      notify('threshold')
    }
    last = scrollY
    if (!hero.projected || scrollY > innerHeight) return
    const rect = hero.container.getBoundingClientRect()
    const top = rect.y + rect.height * hero.projected[1] + scrollY
    const left = rect.x + rect.width * hero.projected[0]
    if (Math.abs(x - left) <= 0.5 && Math.abs(y - top) <= 0.5) return
    x = left
    y = top
    hit.style.left = '0'
    hit.style.top = '0'
    hit.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-50%)`
  })
}

export function home(hero, engine) {
  const words = $('[data-hero-words]'),
    parts = $$('[data-hero-words] > div > div')
  const moveHeader = freelance(engine)
  const split = new SplitText([...words.children], { type: 'chars', aria: 'none' })
  words.addEventListener('mousemove', (e) => {
    for (const c of split.chars) {
      const r = c.getBoundingClientRect()
      const d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2)
      if (d > 60) continue
      gsap.killTweensOf(c)
      gsap.set(c, { color: `rgba(255,255,255,${1 - (0.7 * d) / 60})` })
      gsap.to(c, { color: 'rgba(255,255,255,.3)', duration: 1.2, delay: 0.3, ease: ease.out })
    }
  })
  let last = -1
  gsap.ticker.add(() => {
    const y = scrollY
    if (y === last) return
    hero.scroll(y)
    $('[data-content-veil]').style.opacity = String(clamp((state.scroll - 0.85) / 0.15))
    moveHeader(y, last)
    if (last <= 200 && y > 200)
      gsap.to(parts, {
        opacity: 0,
        y: reduced.matches ? 0 : -24,
        duration: 0.9,
        stagger: 0.09,
        ease: 'power2.out',
        overwrite: true,
      })
    if (last >= 100 && y < 100)
      gsap.fromTo(
        parts,
        { opacity: 0, y: reduced.matches ? 0 : 60 },
        { opacity: 1, y: 0, ease: ease.copy, duration: 1.1, stagger: 0.04, overwrite: true },
      )
    if (!reduced.matches) words.style.transform = `translateY(${Math.min(innerHeight, y) * 0.6}px)`
    last = y
  })
  reelButton(hero)
  window.addEventListener('orchestrated:modal', (e) => {
    if (e.detail === 'credits') {
      gsap.to([$('#indicator'), ...words.children], {
        autoAlpha: 0,
        duration: 0.2,
        ease: ease.out,
        overwrite: true,
      })
    } else if (!e.detail && scrollY < 100) {
      gsap.fromTo(
        [$('#indicator'), ...words.children],
        { y: 60, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, delay: 1, duration: 1.1, stagger: 0.04, ease: ease.copy, overwrite: true },
      )
    }
  })
  return () => {
    gsap.set(['main', '#masthead'], { autoAlpha: 1 })
    gsap.fromTo(
      [$('.brand'), $('nav')],
      { y: 60, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.1, stagger: 0.04, ease: ease.copy },
    )
    gsap.fromTo(
      [...words.children],
      { y: 60, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.1, stagger: 0.04, ease: ease.copy },
    )
    indicator()
    quality()
  }
}

function quality() {
  const node = $('#quality'),
    button = $('button', node),
    label = $('[data-glass-content]', node)
  let offered = false,
    hide
  function display() {
    clearTimeout(hide)
    if (state.lite) {
      label.textContent = innerWidth >= 768 ? 'Back to full site' : 'Full site'
      button.setAttribute('aria-label', 'Back to full site — the low performance mode is on')
    } else {
      label.textContent = 'Reduce effects?'
      button.setAttribute('aria-label', 'Reduce effects? Low performance detected')
      hide = setTimeout(() => {
        node.hidden = true
      }, 20000)
    }
    node.hidden = false
    gsap.fromTo(
      button,
      { y: 30, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 1.1, ease: ease.copy, overwrite: true },
    )
  }
  magnet(button)
  button.addEventListener('click', () => setLite(!state.lite))
  $('[data-still] button').addEventListener('click', () => setLite(true))
  window.addEventListener('orchestrated:quality', () => {
    if (state.lite) display()
    else node.hidden = true
  })
  if (state.lite) return display()
  if (query.has('lowperf')) {
    const invite = () => setTimeout(display, 1500)
    if (window.frameElement?.hasAttribute('data-atlas-host')) {
      document.addEventListener('case:ready', invite, { once: true })
    } else invite()
    return
  }
  let start = 0,
    slow = 0,
    samples = []
  const measure = (s, ms) => {
    if (document.hidden || state.lite) {
      start = 0
      slow = 0
      samples = []
      return
    }
    if (!start) start = s
    samples.push(ms)
    if (s - start < 2) return
    if (samples.length >= 8) {
      slow = samples.sort((a, b) => a - b)[samples.length >> 1] > 40 ? slow + 1 : 0
      if (slow >= 2 && !offered) {
        offered = true
        display()
        gsap.ticker.remove(measure)
      }
    }
    samples = []
    start = s
  }
  gsap.ticker.add(measure)
}
