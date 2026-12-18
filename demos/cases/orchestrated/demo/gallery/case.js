import {
  $,
  $$,
  anchored,
  coarse,
  clamp,
  ease,
  fitViewport,
  html,
  makeScroller,
  moment,
  notify,
  reduced,
  state,
} from '../shared.js'
import { magnet, trap } from '../interaction.js'
import { appendSlot, arrange, heading } from './layout.js'
import { GalleryCanvas } from './canvas.js'
import { closeTurn, openTurn } from './turn.js'
import { pullToClose } from './pull.js'
import { hoverLetters } from '../words.js'

const closeEase = CustomEase.create('caseExit', '.32,0,.67,0')
const closeRise = CustomEase.create('caseButton', '.14,.61,0,.94')

export function titleIn(tl, client, lines, copy) {
  const animate = (nodes, y, start, duration, stagger = 0, fade = start) => {
    tl.fromTo(nodes, { y: reduced.matches ? 0 : y }, { y: 0, duration, ease: ease.case, stagger }, start)
    tl.fromTo(nodes, { opacity: 0 }, { opacity: 1, duration, ease: ease.case, stagger }, fade)
  }
  if (client) animate(client, 60, 0, 0.7255)
  if (lines) animate(lines, 120, 0.0422, 0.6733, 0.05, 0.03)
  if (copy) animate(copy, 60, 0, 0.8377, 0.0305)
}

function dimensions(layer) {
  const { width, height, pad, extra } = fitViewport()
  const edge = Math.round(clamp(width * 0.03, 12, 48)),
    radius = width < 768 ? 12 : 16
  layer.style.setProperty('--inset', edge + 'px')
  layer.style.setProperty('--radius', radius + 'px')
  if (anchored) {
    layer.dataset.sheet = ''
    layer.style.top = scrollY + 'px'
    layer.style.height = height + pad + 'px'
  }
  return {
    x: edge,
    y: edge,
    w: width - 2 * edge,
    h: anchored ? height + extra + radius - edge : height - 2 * edge,
    radius,
  }
}

export function detail(gallery, card, index) {
  const item = gallery.work.items[index]
  const trigger = $('button', card.action)
  const figure = card.frame.closest('figure')
  const { engine: page } = gallery
  const signals = new AbortController()
  const { signal } = signals
  state.modal = 'case'
  html.dataset.caseOpen = ''
  figure.dataset.caseMorphing = ''
  page.stop()
  notify('modal', 'case')
  moment('caseIn')
  const layer = $('#detail').content.firstElementChild.cloneNode(true)
  layer.setAttribute('aria-label', item.title + ' — case')
  document.body.append(layer)
  let rect = dimensions(layer)
  const panel = $('.panel', layer),
    inner = $('.case-page', layer),
    article = $('article', layer)
  const closeButton = $('.case-close', layer),
    grid = $('[data-gallery-grid]', article)
  const tail = $('footer', layer),
    arc = $('.pull-arc', tail)
  const header = heading(article, item, false)
  const [client, title, copy] = header.children
  const content = arrange(
    item.images.filter((m) => !m.hidden),
    index,
  )
  const frames = content.map((slot, i) => appendSlot(grid, slot, i, false)).filter(Boolean)
  let phase = 'opening',
    requested = false,
    entrance
  let scroller, engine, canvas, observer, tick
  function measure() {
    engine.resize()
    canvas.measure()
  }

  function prepare() {
    if (canvas) return
    scroller = makeScroller(panel, inner)
    engine = window.caseLenis = scroller.engine
    canvas = gallery.active = new GalleryCanvas($('canvas', layer), panel)
    for (const frame of frames) {
      const card = canvas.register(frame)
      card.xf.alpha = 0
    }
    const resize = () => {
      rect = dimensions(layer)
      measure()
    }
    measure()
    observer = new ResizeObserver(measure)
    observer.observe(inner)
    window.addEventListener('resize', resize, { signal })
    layer.addEventListener(
      'keydown',
      (e) => {
        if (e.altKey || e.metaKey || e.ctrlKey || e.defaultPrevented || phase === 'closing') return
        if (e.key === ' ' && e.target.closest('button,a,[role=slider]')) return
        const pageHeight = (panel.clientHeight - (anchored ? fitViewport().pad : 0)) * 0.85
        const y = engine.targetScroll
        const keys = {
          Home: 0,
          End: engine.limit,
          ArrowDown: y + 80,
          ArrowUp: y - 80,
          PageDown: y + pageHeight,
          PageUp: y - pageHeight,
          ' ': y + (e.shiftKey ? -pageHeight : pageHeight),
        }
        if (Object.hasOwn(keys, e.key)) {
          e.preventDefault()
          engine.scrollTo(clamp(keys[e.key], 0, engine.limit))
        }
      },
      { signal },
    )

    const pull = pullToClose(
      panel,
      engine,
      signal,
      (value) => {
        canvas.pull = value
        inner.style.translate = `0 ${-canvas.pullDistance}px`
        arc.style.strokeDashoffset = 1 - clamp(value)
        tail.style.setProperty('--pull', clamp(value))
        canvas.dirty()
      },
      requestClose,
    )
    tick = (time, ms) => {
      const dt = clamp(ms * 0.001, 1 / 240, 0.1)
      if (phase !== 'closing') pull(dt)
      if (!reduced.matches) {
        const available = panel.clientHeight - (anchored ? gallery.extra : 0)
        const distance = inner.scrollHeight - tail.offsetTop
        const end = clamp((distance - tail.offsetHeight - gallery.extra - 40) / Math.max(distance, 1), 0, 0.5)
        tail.style.translate = `0 ${Math.max(0, engine.scroll + canvas.pullDistance - tail.offsetTop + available) * end}px`
      }
      canvas.tick(time, dt)
    }
    gsap.ticker.add(tick)
  }
  magnet(closeButton, signal)
  trap(layer, requestClose, signal, trigger)
  closeButton.addEventListener('click', requestClose, { signal })
  $('button', tail).addEventListener('click', requestClose, { signal })
  layer.addEventListener(
    'click',
    (e) => {
      if (e.target === layer) requestClose()
    },
    { signal },
  )

  function reveal() {
    prepare()
    inner.style.visibility = closeButton.style.visibility = 'visible'
    const single = reduced.matches || state.lite
    const splits = []
    const lines = (el) => {
      if (single) return [el]
      const split = new SplitText(el, { type: 'lines', aria: 'none', linesClass: 'splitLine' })
      splits.push(split)
      return split.lines
    }
    const head = lines(title),
      text = lines(copy)
    entrance = gsap.timeline({
      onComplete: () => {
        for (const split of splits) split.revert()
        if (!single && !coarse) {
          for (const paragraph of [copy, ...$$('[data-case-text] p', inner)]) {
            const parts = new SplitText(paragraph, {
              type: 'words,chars',
              wordsClass: 'splitWord',
              charsClass: 'splitChar',
              aria: 'none',
            })
            hoverLetters(paragraph, parts.chars, signal)
          }
        }
        measure()
      },
    })
    if (!state.lite) {
      titleIn(entrance, client, head, null)
      const excerpts = $$('[data-case-text]', inner).filter(
        (block) => block.getBoundingClientRect().top < innerHeight,
      )
      if (excerpts.length)
        entrance.fromTo(
          excerpts,
          { y: single ? 0 : 60, opacity: 0 },
          { y: 0, opacity: 1, duration: 1.1, stagger: 0.04, ease: ease.case },
          0.15,
        )
      entrance.fromTo(
        text,
        { y: reduced.matches ? 0 : 60, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.0305, duration: 0.8377, ease: ease.case },
        0.17,
      )
      entrance.fromTo(
        closeButton,
        { y: reduced.matches ? 0 : 60, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.1, ease: closeRise },
        0.03,
      )
    }
    const visible = canvas.items.filter((c) => c.frame.getBoundingClientRect().top <= innerHeight)
    for (const c of canvas.items) c.xf.alpha = 1
    if (visible.length)
      entrance.fromTo(
        visible.map((c) => c.xf),
        { y: single ? 0 : 48, alpha: 0 },
        { y: 0, alpha: 1, stagger: 0.07, duration: 0.6, ease: ease.case, onUpdate: canvas.dirty },
        0.15,
      )
    measure()
    canvas.dirty()
  }

  function cover() {
    phase = 'open'
    layer.dataset.covered = ''
    requestAnimationFrame(() => {
      if (phase === 'open' || phase === 'closing') gallery.canvas.suspend(true)
    })
    if (requested) requestClose()
  }

  function requestClose() {
    if (phase === 'opening') {
      requested = true
      return
    }
    if (phase !== 'open') return
    phase = 'closing'
    moment('caseOut')
    entrance?.kill()
    gsap.to(
      canvas.items.map((c) => c.xf),
      { alpha: 0, duration: 0.25, ease: closeEase, onUpdate: canvas.dirty },
    )
    gsap.to([inner, closeButton], { opacity: 0, y: -12, duration: 0.25, ease: closeEase, onComplete: unmount })
  }

  function unmount() {
    phase = 'returning'
    gsap.ticker.remove(tick)
    observer.disconnect()
    signals.abort()
    canvas.dispose()
    gallery.active = null
    scroller.dispose()
    delete window.caseLenis
    state.casePull = 0
    layer.remove()
    const enable = () => {
      delete html.dataset.caseOpen
      state.modal = null
      notify('modal', null)
    }
    gallery.turn = closeTurn(
      gallery,
      card,
      rect,
      () => {
        delete figure.dataset.caseMorphing
        page.start()
      },
      enable,
    )
  }

  gallery.turn = openTurn(gallery, card, rect, reveal, cover)
  // 先让封面在外层画布起弯，再为独立的阅读面申请图形上下文。
  if (!canvas) requestAnimationFrame(() => requestAnimationFrame(prepare))
}
