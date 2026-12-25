import { clamp, Spring, still, wide } from './common.js'

const cursors = {
  default: ['arrow', 5, 5],
  pointer: ['pointer', 12, 8],
  text: ['text', 12, 11],
  'vertical-text': ['verticalText', 11, 10],
  grab: ['grab', 15, 16],
  grabbing: ['grabbing', 15, 16],
  crosshair: ['crosshair', 11, 11],
  'not-allowed': ['notAllowed', 5, 5],
  copy: ['copy', 5, 5],
  alias: ['alias', 11, 3],
  'context-menu': ['contextMenu', 5, 5],
}

// Zero-thrash macOS cursor matching original 3hjpcqh_lfirk.js:
// - ShadowDOM isolated host with contain: layout style size
// - NEVER removes/re-adds root attribute on pointermove (eliminates the 100ms style-recalc stutter!)
// - Fast semantic cursor lookup with WeakMap cache and targeted [data-cursor-read] fallback only when needed
function macCursor() {
  const host = document.createElement('div')
  host.style.cssText =
    'position:fixed;inset:0;pointer-events:none;z-index:2147483647;contain:layout style size'
  const shadow = host.attachShadow({ mode: 'open' })
  const styleEl = document.createElement('style')
  styleEl.textContent =
    'img{position:fixed;left:0;top:0;pointer-events:none;will-change:transform;user-select:none}'
  const pointer = document.createElement('img')
  pointer.alt = ''
  pointer.hidden = true
  shadow.append(styleEl, pointer)
  document.body.append(host)

  const scale = new Spring(1, 0.22, 0.74),
    turn = new Spring(0, 0.4, 0.73)
  let x = 0,
    y = 0,
    followX = 0,
    followY = 0,
    hotX = 5,
    hotY = 5,
    down = false,
    active = false,
    last = 0,
    frame = 0,
    shape = '',
    lastTarget = null,
    lastDown = false

  const images = new Map()
  const cursorCache = new WeakMap()

  const setRootFlag = (flag) => {
    if (flag === active) return
    active = flag
    if (flag) document.documentElement.setAttribute('data-mac-cursor', '')
    else document.documentElement.removeAttribute('data-mac-cursor')
  }

  const reset = () => {
    pointer.hidden = true
    setRootFlag(false)
    down = false
    lastTarget = null
    scale.target = 1
    turn.target = 0
    cancelAnimationFrame(frame)
    frame = 0
  }

  function resolveCursor(el) {
    if (document.documentElement.hasAttribute('data-selection-dragging')) return 'grabbing'
    if (!el || !(el instanceof Element)) return 'default'
    // Fast-path semantic rules avoid getComputedStyle completely on >99% of pointermove events
    if (el.closest('button[data-sign="mascot"],.deck,.row,[data-handle]')) {
      return down ? 'grabbing' : 'grab'
    }
    if (el.closest('a,button,[data-sign],#bag,[role="button"],summary,label')) return 'pointer'
    if (el.closest('[data-selectable],input,textarea,[contenteditable="true"]')) return 'text'
    // Cached fallback for any custom cursor element without toggling root attribute
    let cached = cursorCache.get(el)
    if (cached === undefined) {
      el.setAttribute('data-cursor-read', '')
      cached = getComputedStyle(el).cursor
      el.removeAttribute('data-cursor-read')
      if (cached === 'auto' || cached === 'none') cached = 'default'
      if (cached === 'no-drop') cached = 'not-allowed'
      cursorCache.set(el, cached)
    }
    return down && cached === 'grab' ? 'grabbing' : cached
  }

  function updateIcon(el) {
    if (el === lastTarget && down === lastDown && active) return
    lastTarget = el
    lastDown = down
    const style = resolveCursor(el)
    const [name, hx, hy] = cursors[style] || cursors.default
    const resolution = devicePixelRatio >= 1.5 ? 2 : 1
    const file = 'assets/cursors/mac/' + name + (resolution > 1 ? '@2x' : '') + '.png'
    if (shape === file) return
    shape = file
    hotX = hx
    hotY = hy
    let cached = images.get(file)
    if (!cached) {
      cached = new Image()
      cached.src = file
      images.set(file, cached)
    }
    const applySize = () => {
      if (pointer.naturalWidth) pointer.width = pointer.naturalWidth / resolution
    }
    pointer.onload = applySize
    pointer.src = file
    if (pointer.complete) applySize()
    pointer.style.transformOrigin = hx + 'px ' + hy + 'px'
  }

  function paint(now) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016
    last = now
    frame = 0
    const dx = x - followX,
      dy = y - followY
    const length = Math.hypot(dx, dy)
    if (down && !still.matches && length > 16) {
      const angle = (Math.atan2(-dx, dy) * 180) / Math.PI + 24.3
      const diff = angle - turn.value
      turn.target = turn.value + (diff - 360 * Math.round(diff / 360)) * clamp((length - 16) / 16 + 0.25)
      turn.omega = (Math.PI * 2) / 0.12
    }
    const k = 1 - 0.5 ** (dt / 0.017)
    if (length > 60) {
      followX += dx * k
      followY += dy * k
    }
    const rot = turn.step(dt)
    const sc = scale.step(dt)
    pointer.style.transform = `translate3d(${(x - hotX - 1).toFixed(1)}px,${(y - hotY - 0.5).toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(4)})`
    if (
      Math.abs(turn.value - turn.target) > 0.01 ||
      Math.abs(scale.value - scale.target) > 0.001 ||
      Math.abs(turn.velocity) > 0.05 ||
      Math.abs(scale.velocity) > 0.01 ||
      length > 60
    ) {
      wake()
    } else {
      last = 0
    }
  }

  function wake() {
    if (!frame) frame = requestAnimationFrame(paint)
  }

  function move(e) {
    if (e.pointerType === 'touch' || !wide.matches || document.querySelector('dialog[open]')) return reset()
    setRootFlag(true)
    x = e.clientX
    y = e.clientY
    if (!down) {
      followX = x
      followY = y
    }
    updateIcon(e.target)
    if (pointer.hidden) pointer.hidden = false
    wake()
  }

  window.addEventListener('pointermove', move, { passive: true })
  window.addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType !== 'mouse') return
      down = true
      scale.omega = Math.sqrt(800)
      scale.target = still.matches ? 1 : 0.9
      followX = e.clientX
      followY = e.clientY
      move(e)
    },
    true,
  )
  window.addEventListener(
    'pointerup',
    (e) => {
      down = false
      scale.target = 1
      scale.omega = Math.sqrt(500)
      turn.target = 360 * Math.round(turn.value / 360)
      turn.omega = (Math.PI * 2) / 0.4
      move(e)
    },
    true,
  )
  window.addEventListener('blur', reset)
  document.documentElement.addEventListener('pointerleave', reset)
  wide.addEventListener('change', reset)
}

function selectable(node) {
  return (node instanceof Element ? node : node?.parentElement)?.closest('[data-selectable]')
}

function measureLines(root) {
  if (!root) return []
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const range = document.createRange(),
    lines = []
  while (walker.nextNode()) {
    if (!selectable(walker.currentNode) || !walker.currentNode.textContent.trim()) continue
    range.selectNodeContents(walker.currentNode)
    for (const rect of range.getClientRects()) {
      if (!rect.width) continue
      const line = lines.at(-1)
      if (line && Math.abs(line.top - rect.top) < 3) {
        line.left = Math.min(line.left, rect.left)
        line.right = Math.max(line.right, rect.right)
      } else lines.push({ top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right })
    }
  }
  return lines
}

function textSelection() {
  const ui = document.createElement('div')
  ui.className = 'selection-ui'
  ui.innerHTML = '<i data-handle="start"></i><i data-handle="end"></i>'
  document.body.append(ui)
  let drag = null
  let raf = 0

  function render() {
    raf = 0
    const selection = getSelection()
    const visible =
      wide.matches &&
      selection.rangeCount > 0 &&
      !selection.isCollapsed &&
      !!selectable(selection.anchorNode) &&
      !!selectable(selection.focusNode)
    ui.hidden = !visible
    if (!visible) return
    const rects = [...selection.getRangeAt(0).getClientRects()].filter((r) => r.width > 0 && r.height > 1)
    if (!rects.length) {
      ui.hidden = true
      return
    }
    for (const [i, handle] of [...ui.children].entries()) {
      const r = i ? rects.at(-1) : rects[0]
      const diameter = Math.round(clamp(0.3 * r.height, 8, 13))
      handle.style.setProperty('--ball', diameter + 'px')
      handle.style.width = clamp(0.055 * r.height, 1.75, 2.5) + 'px'
      handle.style.height = r.height.toFixed(1) + 'px'
      handle.style.transform = `translate3d(${(i ? r.right : r.left).toFixed(1)}px,${r.top.toFixed(1)}px,0) translateX(-1px)`
    }
  }

  const scheduleShow = () => {
    if (!raf) raf = requestAnimationFrame(render)
  }

  document.addEventListener('selectionchange', scheduleShow)
  window.addEventListener('resize', scheduleShow, { passive: true })
  window.addEventListener('scroll', scheduleShow, { passive: true, capture: true })

  ui.addEventListener('pointerdown', (e) => {
    const handle = e.target.closest('[data-handle]')
    if (!handle) return
    e.preventDefault()
    const sel = getSelection()
    if (!sel.rangeCount) return
    const range = sel.getRangeAt(0)
    const start = handle.dataset.handle === 'start'
    const root = selectable(range.startContainer)?.closest('#about,#feed')
    drag = {
      handle,
      lines: measureLines(root),
      node: start ? range.endContainer : range.startContainer,
      offset: start ? range.endOffset : range.startOffset,
    }
    handle.classList.add('dragging')
    handle.setPointerCapture(e.pointerId)
    document.documentElement.setAttribute('data-selection-dragging', '')
  })

  ui.addEventListener('pointermove', (e) => {
    if (!drag || !drag.lines.length) return
    const distance = (l) => Math.abs(e.clientY - (l.top + l.bottom) / 2)
    const line = drag.lines.reduce((a, b) => (distance(a) < distance(b) ? a : b))
    const x = clamp(e.clientX, line.left + 0.5, line.right - 0.5),
      y = (line.top + line.bottom) / 2
    const caret = document.caretPositionFromPoint?.(x, y) || document.caretRangeFromPoint(x, y)
    const node = caret?.offsetNode ?? caret?.startContainer
    if (selectable(node)) {
      getSelection().setBaseAndExtent(drag.node, drag.offset, node, caret.offset ?? caret.startOffset)
    }
  })

  const stop = () => {
    if (drag) drag.handle.classList.remove('dragging')
    drag = null
    document.documentElement.removeAttribute('data-selection-dragging')
  }
  window.addEventListener('blur', stop)
  ui.addEventListener('lostpointercapture', stop)
  render()
}

export function desktop() {
  if (!matchMedia('(pointer:fine)').matches) return
  macCursor()
  textSelection()
}
