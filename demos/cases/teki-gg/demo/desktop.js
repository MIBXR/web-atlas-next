import { $, clamp, Spring, still, wide } from './common.js'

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

function macCursor() {
  const pointer = document.createElement('img')
  pointer.className = 'mac-cursor'
  pointer.alt = ''
  pointer.hidden = true
  document.body.append(pointer)
  const scale = new Spring(1, 0.22, 0.74),
    turn = new Spring(0, 0.4, 0.73)
  let x = 0,
    y = 0,
    followX = 0,
    followY = 0,
    hotX = 0,
    hotY = 0,
    down = false,
    last,
    frame,
    shape
  const images = new Map()
  const reset = () => {
    pointer.hidden = true
    document.documentElement.classList.remove('mac')
    down = false
    scale.target = 1
    turn.target = 0
    cancelAnimationFrame(frame)
    frame = 0
  }
  function icon(el) {
    if (!el) return
    document.documentElement.classList.remove('mac')
    let style = getComputedStyle(el).cursor
    if (style === 'auto') style = el.closest('[data-selectable]') ? 'text' : 'default'
    if (down && style === 'grab') style = 'grabbing'
    if (style === 'no-drop') style = 'not-allowed'
    if (document.documentElement.classList.contains('selecting')) style = 'grabbing'
    document.documentElement.classList.add('mac')
    const [name, hx, hy] = cursors[style] || cursors.default
    const resolution = devicePixelRatio >= 1.5 ? 2 : 1
    const file = 'assets/cursors/mac/' + name + (resolution > 1 ? '@2x' : '') + '.png'
    if (shape === file) return
    shape = file
    hotX = hx
    hotY = hy
    if (!images.has(file)) {
      const img = new Image()
      img.src = file
      images.set(file, img)
    }
    pointer.onload = () => {
      pointer.width = pointer.naturalWidth / resolution
    }
    pointer.src = file
    pointer.style.transformOrigin = hx + 'px ' + hy + 'px'
  }
  function paint(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016)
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
    pointer.style.transform =
      'translate3d(' +
      (x - hotX - 1) +
      'px,' +
      (y - hotY - 0.5) +
      'px,0) rotate(' +
      turn.step(dt) +
      'deg) scale(' +
      scale.step(dt) +
      ')'
    if (
      Math.abs(turn.value - turn.target) > 0.01 ||
      Math.abs(scale.value - scale.target) > 0.001 ||
      length > 60
    )
      wake()
  }
  function wake() {
    if (!frame) frame = requestAnimationFrame(paint)
  }
  function move(e) {
    if (e.pointerType === 'touch' || !wide.matches || document.querySelector('dialog[open]')) return reset()
    x = e.clientX
    y = e.clientY
    if (!down) {
      followX = x
      followY = y
    }
    icon(e.target)
    pointer.hidden = false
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
  let drag
  function show() {
    const selection = getSelection()
    ui.hidden =
      !wide.matches ||
      selection.isCollapsed ||
      !selectable(selection.anchorNode) ||
      !selectable(selection.focusNode)
    if (ui.hidden) return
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
      Object.assign(handle.style, {
        height: r.height + 'px',
        left: (i ? r.right : r.left) + 'px',
        top: r.top + 'px',
      })
    }
  }
  document.addEventListener('selectionchange', show)
  window.addEventListener('resize', show)
  window.addEventListener('scroll', show, true)
  ui.addEventListener('pointerdown', (e) => {
    const handle = e.target
    e.preventDefault()
    const range = getSelection().getRangeAt(0)
    const start = handle.dataset.handle === 'start'
    const root = selectable(range.startContainer).closest('#about,#feed')
    drag = {
      lines: measureLines(root),
      node: start ? range.endContainer : range.startContainer,
      offset: start ? range.endOffset : range.startOffset,
    }
    handle.setPointerCapture(e.pointerId)
    document.documentElement.classList.add('selecting')
  })
  ui.addEventListener('pointermove', (e) => {
    if (!drag) return
    const distance = (l) => Math.abs(e.clientY - (l.top + l.bottom) / 2)
    const line = drag.lines.reduce((a, b) => (distance(a) < distance(b) ? a : b))
    const x = clamp(e.clientX, line.left + 0.5, line.right - 0.5),
      y = (line.top + line.bottom) / 2
    const caret = document.caretPositionFromPoint?.(x, y) || document.caretRangeFromPoint(x, y)
    const node = caret?.offsetNode ?? caret?.startContainer
    if (selectable(node))
      getSelection().setBaseAndExtent(drag.node, drag.offset, node, caret.offset ?? caret.startOffset)
  })
  const stop = () => {
    drag = null
    document.documentElement.classList.remove('selecting')
  }
  window.addEventListener('blur', stop)
  ui.addEventListener('lostpointercapture', stop)
  show()
}
export function desktop() {
  if (!matchMedia('(pointer:fine)').matches) return
  macCursor()
  textSelection()
}
