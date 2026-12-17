import { $$, query, state } from './shared.js'

export function performancePanel(hero, gallery) {
  let node, dispose
  function show() {
    node = document.createElement('div')
    node.id = 'perf'
    node.setAttribute('aria-hidden', 'true')
    const canvas = document.createElement('canvas'),
      label = document.createElement('pre')
    node.append(canvas, label)
    document.body.append(node)
    const dpr = Math.min(devicePixelRatio, 2)
    canvas.width = Math.round(240 * dpr)
    canvas.height = Math.round(36 * dpr)
    const ctx = canvas.getContext('2d')
    ctx.scale(dpr, dpr)
    let stamp = performance.now(),
      last = stamp,
      read = 0,
      frame = 0,
      frames = 0,
      fps = 0,
      worst = 0,
      slow = 0,
      rate = 1000 / 60
    let moves = 0,
      native = 0,
      fights = 0,
      resizes = 0,
      long,
      observer
    const history = [],
      drops = []
    const events = new AbortController()
    const options = { signal: events.signal, passive: true, capture: true }
    addEventListener(
      'touchmove',
      (e) => {
        moves++
        if (!e.cancelable) native++
      },
      options,
    )
    addEventListener('resize', () => resizes++, options)
    if (PerformanceObserver.supportedEntryTypes.includes('long-animation-frame')) {
      observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const script = entry.scripts.slice().sort((a, b) => b.duration - a.duration)[0]
          long = {
            stamp: performance.now(),
            duration: entry.duration,
            where: script?.sourceFunctionName || script?.invoker || 'render / style / layout',
          }
        }
      })
      observer.observe({ type: 'long-animation-frame' })
    }
    const draw = (now) => {
      frame = requestAnimationFrame(draw)
      const dt = now - last
      last = now
      frames++
      history.push(dt)
      if (history.length > 120) history.shift()
      if (history.length === 120 && frames % 10 === 0) rate = history.slice().sort((a, b) => a - b)[60]
      if (dt > rate * 1.5 && !document.hidden) drops.push(now)
      while (drops[0] < now - 10000) drops.shift()
      slow = Math.max(dt, slow)
      if (now - stamp >= 1000) {
        fps = Math.round((1000 * frames) / (now - stamp))
        stamp = now
        worst = slow
        frames = slow = 0
      }
      if (!gallery.engine.isStopped && Math.abs(scrollY - gallery.engine.animatedScroll) > 3) fights++
      ctx.clearRect(0, 0, 240, 36)
      ctx.fillStyle = '#ffffff28'
      ctx.fillRect(0, 27, 240, 1)
      history.forEach((v, i) => {
        ctx.fillStyle = v > rate * 1.5 ? '#ff4d4d' : v > rate * 1.15 ? '#ffb84d' : '#4dff88'
        const h = Math.min(36, (9 * v) / rate)
        ctx.fillRect(2 * (i + 120 - history.length), 36 - h, 1.5, h)
      })
      if (now - read < 250) return
      read = now
      const current = gallery.active ?? gallery.canvas
      const cards = current.items
      const media = $$(
        'video',
        document.querySelector('[data-case-overlay]') || document.querySelector('#work'),
      )
      const tex = cards.filter((c) => c.image)
      const area = tex.reduce(
        (total, c) =>
          total +
          c.uploadWidth * c.uploadHeight +
          (c.movie ? c.player.video.videoWidth * c.player.video.videoHeight : 0),
        0,
      )
      const active = cards.filter((c) => c.draw && c.image)
      const heap = performance.memory?.usedJSHeapSize
      label.textContent = [
        `${fps} fps  ${Math.round(1000 / rate)}Hz  worst ${worst.toFixed(1)}ms  drops/10s ${drops.length}`,
        `hero   ${state.scroll >= 1 ? 'skipped' : 'running'} · logo video ${hero.uploads || 0} · slowest ${(hero.slowest || 0).toFixed(1)}ms`,
        `floor  ${gallery.ground.presence ? 'drawing' : 'hidden'}`,
        `cases  ${active.length ? 'drawing' : 'idle'} · ${active.length} img`,
        `video  ${media.filter((v) => !v.paused).length}/${media.length} playing`,
        `gpu    ${Math.round((area * 5.32) / 1048576)}MB tex · ${tex.length}/${cards.length} resident`,
        `upload ${current.uploads || 0} · slowest ${(current.slowest || 0).toFixed(1)}ms`,
        `vframe ${current.frames || 0} · slowest ${(current.movieTime || 0).toFixed(1)}ms`,
        moves || fights
          ? `touch  ${moves} moves · native ${native} · fights ${fights} · resize ${resizes}`
          : '',
        heap ? `heap   ${Math.round(heap / 1048576)}MB` : '',
        long && now - long.stamp < 8000 ? `long   ${Math.round(long.duration)}ms ← ${long.where}` : '',
      ]
        .filter(Boolean)
        .join('\n')
      hero.uploads = hero.slowest = 0
      current.uploads = current.frames = current.slowest = current.movieTime = 0
    }
    frame = requestAnimationFrame(draw)
    dispose = () => {
      node.remove()
      node = null
      cancelAnimationFrame(frame)
      events.abort()
      observer?.disconnect()
    }
  }
  if (query.has('fps')) show()
  addEventListener('keydown', (e) => {
    if (e.shiftKey && e.key.toLowerCase() === 'f' && e.target.tagName !== 'INPUT') {
      if (node) dispose()
      else show()
    }
  })
}
