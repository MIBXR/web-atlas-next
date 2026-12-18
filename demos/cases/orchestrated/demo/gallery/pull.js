import { clamp, damp, state } from '../shared.js'

export function pullToClose(panel, engine, signal, change, close) {
  const options = { passive: true, signal }
  let input = 0,
    value = 0,
    velocity = 0,
    last = 0,
    eventTime = 0
  let held = false,
    dragging = false,
    committed = false,
    wheelReady = false
  let touchY = 0,
    bottomTime = 0,
    peak = 0,
    trough = 0
  const atEnd = () => engine.limit - engine.targetScroll < 2
  function accumulate(delta) {
    if (committed) return
    input = Math.max(0, input + delta * (delta < 0 ? 2 : 1))
    last = performance.now()
    committed = input >= 600
  }
  engine.on('scroll', () => {
    if (engine.limit - engine.scroll >= 24) bottomTime = 0
    else if (!bottomTime) bottomTime = performance.now()
  })
  panel.addEventListener(
    'wheel',
    (e) => {
      const now = performance.now(),
        gap = now - eventTime
      eventTime = now
      const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? panel.clientHeight : 1)
      if (delta < 0 || !atEnd()) {
        wheelReady = false
        peak = 0
        if (input && delta < 0) accumulate(delta)
        return
      }
      if (!wheelReady) {
        // 触控板惯性到达底端时，等下一次加速或短暂停顿再开始拉动。
        const speed = delta / Math.max(8, gap)
        if (speed > peak) peak = trough = speed
        else if (gap < 50) trough = Math.min(speed, trough)
        const restarted = trough < peak * 0.5 && speed > Math.max(0.15, trough * 2.5)
        if (value < 0.002 && gap < 180 && !restarted) return
        peak = 0
        wheelReady = true
      }
      accumulate(delta)
    },
    options,
  )
  panel.addEventListener(
    'touchstart',
    (e) => {
      held = true
      dragging = atEnd() && (value > 0.002 || (bottomTime && performance.now() - bottomTime >= 350))
      touchY = e.touches[0].clientY
    },
    options,
  )
  panel.addEventListener(
    'touchmove',
    (e) => {
      const y = e.touches[0].clientY
      if (dragging && (y >= touchY || atEnd())) accumulate(((touchY - y) * 600) / 130)
      touchY = y
    },
    options,
  )
  const release = () => {
    held = dragging = false
  }
  for (const name of ['touchend', 'touchcancel']) panel.addEventListener(name, release, options)

  let finished = false
  return (dt) => {
    if (finished || (!input && !value && !committed)) return
    dt = Math.min(dt, 1 / 30)
    if (committed || held || performance.now() - last < 120) {
      const target = 1 - (1 - clamp(input / 600)) ** 2.2
      const next = damp(value, target, dt, 0.06)
      velocity = (next - value) / dt
      value = next
    } else {
      const rate = (2 * Math.PI) / 0.6
      velocity -= rate * (rate * value + 2 * velocity) * dt
      value += velocity * dt
      input = 600 * (1 - (1 - clamp(value)) ** (1 / 2.2))
      if (Math.abs(value) < 0.0005 && Math.abs(velocity) < 0.005) input = value = velocity = 0
    }
    state.casePull = clamp(value)
    change(value)
    if (committed && value >= 0.985) {
      finished = true
      close()
    }
  }
}
