import { $, $$, clamp, ease, fitViewport, html, rise, still, unit } from './shared.js'

const groups = []
let extra = 0

export function hoverLetters(block, chars, signal) {
  const values = getComputedStyle(block).color.match(/\d+/g).map(Number)
  block.dataset.charHover = values[0] > 200 ? 'dim' : 'light'
  let highlighted = [],
    scheduled = 0,
    point
  function clear() {
    for (const letter of highlighted) letter.classList.remove('isHovered')
    highlighted = []
  }
  function update() {
    scheduled = 0
    const { clientX: x, clientY: y } = point
    const r = block.getBoundingClientRect()
    const selection = getSelection()
    if (
      x < r.left - 100 ||
      x > r.right + 100 ||
      y < r.top - 100 ||
      y > r.bottom + 100 ||
      (!selection.isCollapsed && selection.containsNode(block, true))
    ) {
      clear()
      return
    }
    const next = chars.filter((char) => {
      const rect = char.getBoundingClientRect()
      return (rect.left + 0.5 * rect.width - x) ** 2 + (rect.top + 0.5 * rect.height - y) ** 2 < 10000
    })
    for (const letter of highlighted) if (!next.includes(letter)) letter.classList.remove('isHovered')
    for (const letter of next) letter.classList.add('isHovered')
    highlighted = next
  }
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return
      point = e
      scheduled ||= requestAnimationFrame(update)
    },
    { signal, passive: true },
  )
  html.addEventListener('mouseleave', clear, { signal })
  signal.addEventListener(
    'abort',
    () => {
      cancelAnimationFrame(scheduled)
      clear()
    },
    { once: true },
  )
}

function split(group) {
  const { block, leading = [], trailing = [], animate, letters = true, spacing = false } = group
  group.cleanup?.()
  if (still()) return
  const events = new AbortController()
  const accessible = block.textContent.trim().replace(/\s+/g, ' ')
  const oldLabel = block.getAttribute('aria-label')
  const links = $$('a,button', block)
  const labelOnly = !links.length && !block.matches('h2,h3,button')
  let reader
  if (labelOnly || links.length) {
    reader = document.createElement('span')
    reader.className = 'sr-only'
    reader.textContent = accessible
    block.before(reader)
  }
  if (labelOnly) block.setAttribute('aria-hidden', 'true')
  if (!oldLabel && block.matches('h2,h3')) block.setAttribute('aria-label', accessible)
  for (const link of links) link.setAttribute('aria-label', link.textContent.trim())
  const lines = group.list
    ? null
    : new SplitText(block, {
        type: 'lines,words',
        linesClass: 'splitLine',
        wordsClass: 'splitWord',
        aria: 'none',
      })
  const rows = lines?.lines || [...block.children]
  const stages = [...leading, ...rows, ...trailing]
  const parts = []
  if (letters) {
    const chars = []
    for (const row of rows) {
      const part = new SplitText(row, { type: 'chars', charsClass: 'splitChar', aria: 'none' })
      parts.push(part)
      for (const letter of part.chars) if (!letter.closest('[data-hover-panel]')) chars.push(letter)
    }
    hoverLetters(block, chars, events.signal)
  }
  if (links.length)
    for (const w of $$('.splitWord', block)) if (!w.closest('a,button')) w.setAttribute('aria-hidden', 'true')
  const measures = rows.map((line) => {
    const words = $$('.splitWord', line)
    const last = words.at(-1)
    const room = last
      ? Math.max(0, block.getBoundingClientRect().right - last.getBoundingClientRect().right)
      : 0
    return {
      words,
      center: line.getBoundingClientRect().top + line.offsetHeight / 2 - block.getBoundingClientRect().top,
      gap: Math.min(26, room / Math.max(1, words.length - 1)),
    }
  })
  const timeline = gsap.timeline({ paused: true })
  if (animate) animate(timeline, rows)
  else
    timeline.fromTo(
      stages,
      { y: rise.y, opacity: 0 },
      { y: 0, opacity: 1, duration: rise.duration, ease: ease.copy, stagger: rise.stagger },
    )
  const trigger = group.trigger || block
  const offset = group.offset ?? (() => 0)
  const start = () => trigger.getBoundingClientRect().top + scrollY - (+gsap.getProperty(trigger, 'y') || 0)
  const end = () =>
    Math.max(
      ...[trigger, ...trailing].map(
        (el) => el.getBoundingClientRect().bottom + scrollY - (+gsap.getProperty(el, 'y') || 0),
      ),
    )
  const play = () => {
    if (timeline.progress() < 1) timeline.play()
  }
  const reset = () => timeline.pause(0)
  const show = ScrollTrigger.create({
    start: () =>
      Math.min(
        start(),
        ...leading.map((el) =>
          group.textOnly
            ? Infinity
            : el.getBoundingClientRect().top + scrollY - (+gsap.getProperty(el, 'y') || 0),
        ),
      ) -
      0.95 * innerHeight -
      extra -
      offset(),
    end: () => end() - 0.05 * innerHeight,
    onEnter: play,
    onEnterBack: play,
  })
  const hide = ScrollTrigger.create({
    start: () => start() - innerHeight - extra - offset(),
    end,
    onLeave: reset,
    onLeaveBack: reset,
  })
  if (show.isActive) play()
  let previousY = NaN
  const space = () => {
    const top = block.getBoundingClientRect().top
    if (previousY === top) return
    previousY = top
    const h = innerHeight + extra
    if (top > h + 200 || top + block.offsetHeight < -200) return
    for (const line of measures) {
      const factor = ease.in(unit(0.8, 1.05, (top + line.center) / h))
      const dx = line.gap * factor
      for (let i = 1; i < line.words.length; i++)
        line.words[i].style.transform = dx < 0.01 ? '' : `translateX(${(dx * i).toFixed(1)}px)`
    }
  }
  if (spacing) gsap.ticker.add(space)
  group.replay = () => {
    if (still() || !show.isActive) return
    timeline.restart().delay(0.25 * clamp((start() - scrollY) / innerHeight))
  }
  group.cleanup = () => {
    events.abort()
    show.kill()
    hide.kill()
    timeline.kill()
    gsap.ticker.remove(space)
    gsap.set(stages, { clearProps: 'transform,opacity' })
    for (const part of parts) part.revert()
    lines?.revert()
    reader?.remove()
    if (labelOnly) block.removeAttribute('aria-hidden')
    if (!oldLabel) block.removeAttribute('aria-label')
    group.cleanup = group.replay = null
  }
}

export function reveal(block, options = {}) {
  const group = { block, ...options }
  groups.push(group)
  split(group)
}

export function replayVisible() {
  for (const group of groups) group.replay?.()
}

export function words() {
  extra = fitViewport().extra
  reveal($('#about-text'), { spacing: true })
  reveal($('#collab-text'), { leading: [$('#collaboration h2')], spacing: true })
  reveal($('#statement'), { leading: [$('#together h2')], spacing: true })
  reveal($('#services-intro'), { trailing: [$('#copy-wrap')], spacing: true })
  reveal($('#services-list'), { list: true, letters: false, leading: [$('#services h3')] })
  reveal($('#bio'))
  reveal($('#email'), { leading: [$('#contact h2')], trailing: [$('#connect')], textOnly: true })
  let width = innerWidth,
    timer
  function rebuild() {
    extra = fitViewport().extra
    groups.forEach(split)
    ScrollTrigger.refresh()
    window.dispatchEvent(new Event('orchestrated:reflow'))
  }
  window.addEventListener('orchestrated:quality', rebuild)
  window.addEventListener('resize', () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      if (innerWidth !== width) {
        width = innerWidth
        rebuild()
      }
    }, 200)
  })
}
