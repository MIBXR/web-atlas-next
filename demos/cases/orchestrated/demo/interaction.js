import { $, $$, clamp, coarse, ease, html, reduced, state } from './shared.js'

const spring = 'elastic.out(1,.35)'
export function magnet(button, signal, options = {}) {
  const surface = options.surface || $('[data-glass-surface]', button)
  const label = options.label || $('[data-glass-content]', button)
  const strength = options.strength ?? 1
  const glass = options.glass ?? true
  const offset = { x: 0, y: 0, dx: 0, dy: 0, scale: 1, over: false }
  if (coarse) return offset
  const apply = () => {
    if (!options.virtual) {
      gsap.set(surface, { x: offset.x, y: offset.y })
      if (label) gsap.set(label, { x: offset.dx, y: offset.dy })
      if (glass) surface.style.setProperty('--scale', offset.scale)
    }
    options.dirty?.()
  }
  const tween = (values, duration, curve, delay = 0) =>
    gsap.to(offset, { ...values, duration, delay, ease: curve, overwrite: 'auto', onUpdate: apply })
  const release = () => {
    if (!offset.over) return
    offset.over = false
    delete button.dataset.stuck
    delete surface.dataset.hover
    gsap.killTweensOf(offset)
    tween({ x: 0, y: 0 }, 0.9, spring)
    tween({ dx: 0, dy: 0 }, 1.35, spring, 0.15)
    tween({ scale: 1 }, 0.3, 'power3.out')
    options.onLeave?.()
  }
  let pointer = null
  function update() {
    if (!pointer || !button.isConnected) return
    const r = button.getBoundingClientRect()
    const x = pointer.clientX,
      y = pointer.clientY
    const dist = Math.hypot(Math.max(0, r.left - x, x - r.right), Math.max(0, r.top - y, y - r.bottom))
    if (
      dist > (offset.over ? 16 : 0) ||
      !r.width ||
      reduced.matches ||
      button.checkVisibility?.({ visibilityProperty: true, opacityProperty: true }) === false ||
      options.off?.()
    ) {
      release()
      return
    }
    if (!offset.over) {
      offset.over = true
      button.dataset.stuck = ''
      surface.dataset.hover = ''
      if (glass) tween({ scale: 1.045 }, 0.4, 'power3.out')
      options.onEnter?.()
    }
    const dx = x - r.left - r.width / 2,
      dy = y - r.top - r.height / 2
    offset.sx = x - r.left - offset.x
    offset.sy = y - r.top - offset.y
    if (glass) {
      surface.style.setProperty('--spot-x', offset.sx + 'px')
      surface.style.setProperty('--spot-y', offset.sy + 'px')
    }
    const drag = (p, ratio, max) => clamp(p * ratio, -max, max) * strength
    gsap.killTweensOf(offset, 'x,y,dx,dy')
    tween(
      { x: drag(dx, 0.33, 13), y: drag(dy, 0.33, 13), dx: drag(dx, 0.06, 3), dy: drag(dy, 0.06, 3) },
      0.25,
      'power3.out',
    )
  }
  const listen = { passive: true, signal }
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'mouse') {
        pointer = e
        update()
      }
    },
    listen,
  )
  window.addEventListener(
    'scroll',
    () => {
      if (offset.over) update()
    },
    listen,
  )
  html.addEventListener('mouseleave', release, listen)
  signal?.addEventListener('abort', () => gsap.killTweensOf(offset), { once: true })
  return offset
}

export function trap(layer, onClose, signal, restore = document.activeElement) {
  const keys = 'button:not(:disabled), a[href], [tabindex="0"]'
  layer.setAttribute('role', 'dialog')
  layer.setAttribute('aria-modal', 'true')
  layer.tabIndex = -1
  layer.focus({ preventScroll: true })
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape' && !document.fullscreenElement) {
        e.preventDefault()
        onClose()
      }
      if (e.key !== 'Tab') return
      const visible = $$(keys, layer).filter(
        (item) => item.getClientRects().length && getComputedStyle(item).visibility !== 'hidden',
      )
      const at = visible.indexOf(document.activeElement)
      if (!visible.length || (e.shiftKey ? at <= 0 : at === visible.length - 1 || at < 0)) {
        e.preventDefault()
        ;(visible[e.shiftKey ? visible.length - 1 : 0] || layer).focus({ preventScroll: true })
      }
    },
    { signal },
  )
  signal.addEventListener('abort', () => restore?.focus({ preventScroll: true }), { once: true })
}

export function cursor() {
  if (coarse) return
  const point = $('#pointer'),
    close = $('#pointer-close'),
    arrow = $('#arrow')
  const move = (el, duration, curve) =>
    ['x', 'y'].map((key) => gsap.quickTo(el, key, { duration, ease: curve }))
  const dot = move(point, 0.45, 'power3.out')
  const cross = move(close, 0.3, 'power3.out')
  const triangle = move(arrow, 0.1, ease.out)
  const aim = 'a[href],button:not(:disabled),[role=button],[role=slider],[data-cursor-ring],[data-hover-panel]'
  let x = 0,
    y = 0,
    prior,
    showArrow = false
  let belowWords = false
  let inHero = true
  let hoverCheck, openedAt
  const describe = (target, forceDot = false) => {
    const exit = state.modal === 'credits' || state.modal === 'reel'
    const shape = forceDot
      ? 'dot'
      : exit && !target?.closest('[data-content]')
        ? 'close'
        : target?.closest(aim) || $('[data-stuck]')
          ? 'ring'
          : 'dot'
    if (shape !== prior) {
      const size = shape === 'close' ? 80 : shape === 'ring' ? 28 : 14
      const entering = exit && performance.now() - openedAt < 30
      const duration = forceDot ? 0.4 : entering && shape === 'close' ? 0.6 : 0.3
      gsap.to(point, {
        width: size,
        height: size,
        backgroundColor:
          shape === 'close'
            ? getComputedStyle(html).getPropertyValue('--glass-bg')
            : shape === 'dot'
              ? '#fff'
              : 'rgba(255,255,255,0)',
        borderWidth: shape === 'close' ? 1 : shape === 'ring' ? 2 : 0,
        borderColor:
          shape === 'close'
            ? 'rgba(255,255,255,.14)'
            : shape === 'ring'
              ? 'rgba(255,255,255,.9)'
              : 'transparent',
        backdropFilter: shape === 'close' && !state.lite ? 'blur(8px)' : 'blur(0px)',
        duration,
        ease: ease.out,
        overwrite: 'auto',
      })
      gsap.to(close, {
        autoAlpha: +(shape === 'close'),
        scale: shape === 'close' ? 1 : 0.5,
        duration: shape === 'close' ? duration : forceDot ? 0.3 : 0.2,
        ease: ease.out,
        overwrite: 'auto',
      })
      prior = shape
    }
    const enabled = inHero && !state.modal && state.scroll < 0.4 && !state.logo && !target?.closest('#thanks')
    if (enabled !== showArrow) {
      showArrow = enabled
      if (enabled) {
        gsap.set(arrow, { x, y, rotation: angle() })
        gsap.fromTo(
          arrow,
          { scale: 0.9, autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.1, ease: ease.out, overwrite: 'auto' },
        )
        gsap.to(arrow, { scale: 1, duration: 0.4, ease: ease.out, overwrite: 'auto' })
      } else gsap.to(arrow, { autoAlpha: 0, duration: 0.2, ease: ease.out, overwrite: 'auto' })
    }
  }
  const angle = () => (Math.atan2(innerHeight / 2 - y, innerWidth / 2 - x) * 180) / Math.PI
  gsap.set([point, close, arrow], { xPercent: -50, yPercent: -50 })
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return
      html.dataset.pointerSeen = ''
      x = e.clientX
      y = e.clientY
    },
    { capture: true, passive: true },
  )
  window.addEventListener(
    'mousemove',
    (e) => {
      const below = y > $('[data-hero-words]').getBoundingClientRect().top
      const crossing = !state.modal && below !== belowWords
      const switching = crossing && inHero === below
      if (crossing) {
        belowWords = below
        inHero = !below
      }
      if (!switching) {
        dot[0](x)
        dot[1](y)
        cross[0](x)
        cross[1](y)
      }
      if (showArrow) {
        triangle[0](x)
        triangle[1](y)
        gsap.set(arrow, { rotation: angle() })
      }
      describe(e.target)
    },
    { passive: true },
  )
  const under = () => document.elementFromPoint(x, y)
  window.addEventListener('orchestrated:modal', (e) => {
    clearInterval(hoverCheck)
    if (e.detail === 'credits' || e.detail === 'reel') {
      openedAt = performance.now()
      describe(under())
      hoverCheck = setInterval(() => {
        if (performance.now() - openedAt >= 900) describe(under())
      }, 120)
    } else {
      inHero = true
      describe(under(), true)
    }
  })
  window.addEventListener('orchestrated:threshold', () => describe(under()))
  window.addEventListener('orchestrated:logo', (e) => {
    if (!e.detail) inHero = true
    describe(under())
  })
}
