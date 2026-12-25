import { $, clamp, copyName, lerp, mod, squirclePath, stepStiffSpring, still, TAU } from './common.js'
import { localTime } from './lamps.js'

const networks = [
  { key: 'x', prefix: 'x.com/', name: 'tekigg', url: 'https://x.com/tekigg' },
  { key: 'discord', prefix: 'discord.com/', name: 'tekigg' },
  { key: 'kyodo', prefix: 'kyodo.app/', name: 'tekigg', url: 'https://kyodo.app/s/u/teki' },
  { key: 'mail', prefix: 'mailto:', name: 'sup@teki.gg', url: 'mailto:sup@teki.gg' },
]

const EXT_ICON =
  '<svg class="act-ic" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M5 11L11 5M6 5H11V10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const COPY_ICON =
  '<svg class="act-ic" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="6" y="6" width="7" height="7" rx="1.6" stroke="currentColor" stroke-width="1.6"/><path d="M10 3.5H4.8A1.3 1.3 0 0 0 3.5 4.8V10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
const CHECK_ICON =
  '<svg class="act-ic" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.5 8.3L6.6 11.4L12.7 5.1" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'

// 1. Socials Profile Deck Tooltip with spring drag/glide, rubber-band vertical stretch,
// horizontal edge pull, velocity card blur, and fast-drag tick-mark ruler + icon ticker
function profiles(panel, presence, audio) {
  const img = (name, cls = '') =>
    '<img class="' + cls + '" src="assets/tooltips/' + name + '" draggable="false" alt="">'
  const badge = (icon, label) => '<span>' + img('x/' + icon + '.svg') + label + '</span>'
  const cards = [
    `<div class="x">
      ${img('x/banner.jpg', 'banner')}${img('x/avatar.jpg', 'avatar')}
      <div class="x-links">${img('x/notify.svg')}${img('x/share.svg')}</div>
      <strong>Teki ${img('x/verified.svg')}${img('x/affiliate.jpg')}</strong>
      <small>@tekigg</small><p>21 • loves rectangles</p>
      <div class="badges">${badge('briefcase', 'Product Designer')}${badge('birthday', 'Born March 28, 2005')}${badge('joined', 'Joined April 2022')}${badge('chevron', '')}</div>
      <p><b data-number="416">416</b> Following　<b data-number="433">433</b> Followers</p>
    </div>`,
    `<div class="discord">
      ${img('discord/frame-2.webp', 'frame behind')}${img('discord/banner.webp', 'banner')}
      ${img('discord/avatar.webp', 'avatar')}${img('discord/decoration.png', 'decoration')}
      <i class="presence ${presence.status}"></i>
      <div class="status"><i class="tail-a"></i><i class="tail-b"></i><img src="assets/api/discord.webp" alt=""><p></p></div>
      <strong>Teki</strong>
      <div class="username">tekigg • He / They ${img('discord/badge-boost.png')}${img('discord/badge-nitro.png')}</div>
      <div class="message">Message</div>${img('discord/bio-emoji.webp', 'emoji')}
      <h3>Member Since</h3><div class="meta">Nov 4, 2022</div>
      <h3>Connections</h3><div class="conn">${img('discord/x-icon.png', 'emoji')} <span>tekigg</span></div>
      ${img('discord/frame-1.webp', 'frame')}
    </div>`,
    `<div class="kyodo">
      ${img('kyodo/banner.webp', 'banner')}${img('kyodo/avatar.webp', 'avatar')}
      <strong>Teki</strong>
      <p>${img('kyodo/calendar.svg')} Member since Mar 24th, 2026</p><p>Designer @ Kyodo! 🎨</p>
    </div>`,
    `<div class="mail">
      <div>${img('mail/close.png')}${img('mail/send.png')}</div>
      <strong>Hey Teki! 👀</strong>
      <p>To: <span>sup@teki.gg</span></p><p>Cc/Bcc, From:　 design@f500.com</p>
      <p>Subject:　<b>Hey Teki! 👀</b>${img('mail/bell.svg')}</p><p>Wanna grab coffee? 😉</p>
    </div>`,
  ]
  panel.innerHTML =
    '<div class="deck"></div><div class="address-bar"><div class="address"></div><div class="ruler" aria-hidden="true"><div class="ruler-track"></div></div></div>'
  const deck = panel.querySelector('.deck')
  const addressBar = panel.querySelector('.address-bar')
  const address = panel.querySelector('.address')
  const rulerTrack = panel.querySelector('.ruler-track')

  // Build repeating tick-mark ruler with network icons for fast-drag visual feedback
  let rulerHtml = ''
  for (let rep = -2; rep <= 6; rep++) {
    const net = networks[mod(rep, 4)]
    rulerHtml += `<span class="r-group"><img src="assets/tooltips/${net.key}/logo.svg" alt=""><i></i><i></i><i></i><i></i></span>`
  }
  rulerTrack.innerHTML = rulerHtml

  const layers = networks.map(({ key }, i) => {
    const el = document.createElement('div')
    el.className = 'profile'
    el.innerHTML = cards[i]
    deck.append(el)
    if (key === 'discord') el.querySelector('.status p').textContent = presence.text
    return el
  })

  // Continuous spring state for position (deckPos), vertical rubber-band stretch, and edge pull
  const deckState = { value: 0, velocity: 0 }
  const stretchState = { value: 0, velocity: 0 }
  let targetIdx = 0
  let shownIdx = -1
  let drag = null
  let paused = false
  let resetTimer = null
  let wheelTimer = null
  let numberFrame = 0
  let ignoreClick = false
  let rafId = 0
  let prevMs = 0
  let fastDrag = 0

  function renderAddress(idx, isCopied = false) {
    const { key, prefix, name, url } = networks[idx]
    address.className = isCopied ? 'address copied' : 'address'
    const action = document.createElement(url ? 'a' : 'button')
    if (url) {
      action.href = url
      action.target = '_blank'
      action.rel = 'noopener noreferrer'
    } else {
      action.ariaLabel = 'Copy Discord username'
      action.onclick = async () => {
        await copyName()
        audio.play('copied')
        renderAddress(idx, true)
        clearTimeout(resetTimer)
        resetTimer = setTimeout(() => renderAddress(mod(Math.round(targetIdx), 4), false), 1000)
      }
    }
    if (isCopied) {
      action.innerHTML = CHECK_ICON + '<span class="copied-lbl">Copied</span>'
    } else {
      action.innerHTML =
        img(key + '/logo.svg', 'net-logo') +
        '<span class="addr-text"><span class="addr-pre">' +
        prefix +
        '</span>' +
        name +
        '</span>' +
        (url ? EXT_ICON : COPY_ICON)
    }
    address.replaceChildren(action)
  }

  function animateNumbers() {
    cancelAnimationFrame(numberFrame)
    if (still.matches) return
    const begin = performance.now()
    const update = (now) => {
      const t = clamp((now - begin) / 760)
      const ease = 1 - (1 - t) ** 4
      layers[0]
        .querySelectorAll('[data-number]')
        .forEach((el) => (el.textContent = String(Math.round(Number(el.dataset.number) * ease))))
      if (t < 1) numberFrame = requestAnimationFrame(update)
    }
    numberFrame = requestAnimationFrame(update)
  }

  function applyCards(pos, vel, stretchY) {
    const speedBlur = still.matches ? 0 : clamp((Math.abs(vel) - 2.2) * 0.45, 0, 2.2)
    layers.forEach((el, i) => {
      const dist = mod(i - pos + 2, 4) - 2
      const side = clamp(dist, -1.15, 1.15)
      const absSide = Math.abs(side)
      const hidden = Math.abs(dist) > 1.55
      el.style.zIndex = String(Math.round(10 - Math.abs(dist) * 4))
      el.style.opacity = hidden ? '0' : '1'
      const bright = 1 - Math.min(1, absSide) * 0.57
      const blur = speedBlur > 0.15 ? ` blur(${speedBlur.toFixed(2)}px)` : ''
      el.style.filter = `brightness(${bright.toFixed(3)})${blur}`
      const yDrag = Math.abs(dist) < 0.5 ? stretchY : stretchY * 0.35
      el.style.transform =
        `translate3d(${(89 * side).toFixed(2)}px,${(20 * absSide + yDrag).toFixed(2)}px,${(-176 * absSide).toFixed(2)}px) ` +
        `rotateY(${(-50 * side).toFixed(2)}deg)`
    })

    // Sync fast-drag tick-mark ruler crossfade
    const wantRuler = drag && Math.abs(vel) > 1.4 ? 1 : 0
    fastDrag = lerp(fastDrag, wantRuler, 0.22)
    addressBar.classList.toggle('scrubber', fastDrag > 0.25)
    rulerTrack.style.transform = `translate3d(${(-mod(pos, 4) * 58).toFixed(1)}px,0,0)`
  }

  function tick(now) {
    rafId = 0
    const dt = prevMs ? Math.min(0.05, (now - prevMs) / 1000) : 0.016
    prevMs = now

    let moving = false
    if (drag) {
      const k = 1 - Math.exp(-dt / 0.06)
      const prevPos = deckState.value
      deckState.value = lerp(deckState.value, drag.targetPos, k)
      deckState.velocity = dt > 0 ? (deckState.value - prevPos) / dt : 0
      // Vertical rubber-band stretch (reach 40, resist 0.55)
      const rawY = drag.dy
      const stretchTarget = Math.sign(rawY) * (40 * (1 - Math.exp((-Math.abs(rawY) * 0.55) / 40)))
      stretchState.value = lerp(stretchState.value, stretchTarget, k)
      stretchState.velocity = 0
      moving = true
    } else {
      // Smooth spring glide back to targetIdx (stiffness 110, damping 21)
      stepStiffSpring(deckState, targetIdx, dt, 110, 21, 1)
      stepStiffSpring(stretchState, 0, dt, 400, 30, 1)
      if (
        Math.abs(deckState.value - targetIdx) > 0.001 ||
        Math.abs(deckState.velocity) > 0.005 ||
        Math.abs(stretchState.value) > 0.05 ||
        fastDrag > 0.01
      ) {
        moving = true
      } else {
        deckState.value = targetIdx
        deckState.velocity = 0
        stretchState.value = 0
        fastDrag = 0
      }
    }

    const activeIdx = mod(Math.round(deckState.value), 4)
    if (activeIdx !== shownIdx) {
      const first = shownIdx < 0
      shownIdx = activeIdx
      renderAddress(activeIdx)
      if (!first) audio.play('hover', { volume: 0.685, pan: -0.3 })
      if (activeIdx === 0) animateNumbers()
    }

    applyCards(deckState.value, deckState.velocity, stretchState.value)
    if (moving) rafId = requestAnimationFrame(tick)
    else prevMs = 0
  }

  function wake() {
    if (!rafId) rafId = requestAnimationFrame(tick)
  }

  function goTo(next, immediate = false) {
    targetIdx = next
    if (immediate || still.matches) {
      deckState.value = next
      deckState.velocity = 0
    }
    wake()
  }

  goTo(0, true)

  const interval = setInterval(() => {
    if (!paused && !drag && !still.matches) goTo(targetIdx + 1)
  }, 1800)

  panel.onpointerenter = () => {
    paused = true
  }
  panel.onpointerleave = () => {
    paused = false
  }
  deck.onpointerdown = (e) => {
    drag = {
      startX: e.clientX,
      startY: e.clientY,
      startPos: deckState.value,
      targetPos: deckState.value,
      dy: 0,
    }
    deck.setPointerCapture(e.pointerId)
    ignoreClick = false
    wake()
  }
  deck.onpointermove = (e) => {
    if (!drag) return
    const dx = drag.startX - e.clientX
    drag.dy = e.clientY - drag.startY
    if (Math.abs(dx) > 6) ignoreClick = true
    drag.targetPos = drag.startPos + dx / 140
    wake()
  }
  const endDrag = () => {
    if (!drag) return
    const predicted = deckState.value + clamp(deckState.velocity * 0.14, -0.75, 0.75)
    const delta = predicted - Math.round(drag.startPos)
    const step = Math.abs(delta) > 0.25 ? Math.round(predicted) : Math.round(drag.startPos)
    drag = null
    goTo(step)
  }
  deck.onpointerup = endDrag
  deck.onpointercancel = endDrag
  deck.onclick = (e) => {
    if (ignoreClick) return
    const r = deck.getBoundingClientRect()
    const fraction = (e.clientX - r.left) / r.width
    if (fraction < 0.16 || fraction > 0.84) goTo(targetIdx + (fraction < 0.5 ? -1 : 1))
    else address.firstChild?.click()
  }
  deck.onwheel = (e) => {
    e.preventDefault()
    if (!wheelTimer) {
      goTo(targetIdx + Math.sign(e.deltaX || e.deltaY))
      wheelTimer = setTimeout(() => (wheelTimer = null), 420)
    }
  }

  return {
    next: () => goTo(targetIdx + 1),
    dispose() {
      clearInterval(interval)
      clearTimeout(resetTimer)
      clearTimeout(wheelTimer)
      cancelAnimationFrame(numberFrame)
      cancelAnimationFrame(rafId)
    },
  }
}

// Superellipse perimeter radius at angle theta (for squircle-fitted clock ticks matching original!)
function squircleRadius(theta, half, n = 4.2) {
  const c = Math.abs(Math.cos(theta))
  const s = Math.abs(Math.sin(theta))
  return half / Math.pow(Math.pow(c, n) + Math.pow(s, n), 1 / n)
}

// 2. ClockWeather Tooltip: horizontal clip-path panel unfold, squircle-fitted clock ticks,
// smooth 60fps hands, and self-drawing sun arc + horizon + daylight wash + popping sun dot
function clockWeather(panel, weather) {
  panel.innerHTML = `<div class="clock-face"><canvas width="276" height="276"></canvas></div>
    <div class="weather-info"><p><b>${weather.temperature}°C</b> now in <b>Erbil</b></p>
    <p>Feels like <b>${weather.feelsLike}°C</b></p><canvas class="sun-arc" width="390" height="90"></canvas></div>`
  const clockCanvas = panel.querySelector('.clock-face canvas')
  const dayCanvas = panel.querySelector('.sun-arc')
  const clock = clockCanvas.getContext('2d')
  const day = dayCanvas.getContext('2d')
  const openAt = performance.now()
  let rafId = 0

  function draw(now) {
    rafId = 0
    const elapsed = still.matches ? 2 : (now - openAt) / 1000
    const date = new Date()
    const [hours, minutes, seconds] = localTime.format(date).split(':').map(Number)
    const fracSec = seconds + date.getMilliseconds() / 1000

    // 1. Squircle-fitted analog clock face (138x138 @ 2x)
    clock.setTransform(2, 0, 0, 2, 138, 138)
    clock.clearRect(-69, -69, 138, 138)
    for (let i = 0; i < 60; i++) {
      const theta = (i / 60) * TAU - Math.PI / 2
      const outer = squircleRadius(theta, 61.5, 4.4)
      const isCard = i % 15 === 0
      const isHour = i % 5 === 0
      const len = isCard ? 9.5 : isHour ? 15.5 : 5.5
      const inner = outer - len
      clock.strokeStyle = isHour ? '#ffffff' : '#6c6c70'
      clock.lineWidth = isHour ? 1.55 : 1.15
      clock.lineCap = 'round'
      clock.beginPath()
      clock.moveTo(Math.cos(theta) * inner, Math.sin(theta) * inner)
      clock.lineTo(Math.cos(theta) * outer, Math.sin(theta) * outer)
      clock.stroke()
    }
    clock.fillStyle = 'white'
    clock.textAlign = 'center'
    clock.font = '600 18px Inter'
    for (const [digit, x, y] of [
      ['12', 0, -28],
      ['6', 0, 41],
      ['3', 34, 7],
      ['9', -34, 7],
    ]) {
      clock.fillText(digit, x, y)
    }
    clock.font = '500 11.5px Mono'
    clock.fillStyle = '#8e8e93'
    clock.fillText('EBL', 0, -13)
    const offset = 3 + date.getTimezoneOffset() / 60
    clock.fillText((offset >= 0 ? '+' : '') + offset, 0, 22)

    const drawHand = (val, from, len, width, color) => {
      clock.save()
      clock.rotate(val * TAU)
      clock.strokeStyle = color
      clock.lineWidth = width
      clock.lineCap = 'round'
      clock.beginPath()
      clock.moveTo(0, -from)
      clock.lineTo(0, -len)
      clock.stroke()
      clock.restore()
    }
    drawHand((hours + minutes / 60) / 12, -5, 34, 3.1, '#ffffff')
    drawHand((minutes + fracSec / 60) / 60, -5, 49, 2.3, '#ffffff')
    drawHand(fracSec / 60, -11, 56, 1.35, '#904cfb')
    clock.beginPath()
    clock.arc(0, 0, 3.1, 0, TAU)
    clock.fillStyle = '#ffffff'
    clock.fill()
    clock.beginPath()
    clock.arc(0, 0, 1.4, 0, TAU)
    clock.fillStyle = '#904cfb'
    clock.fill()

    // 2. Self-drawing sun arc + horizon + daylight gradient wash + popping sun dot
    const { sunriseMinutes, sunsetMinutes } = weather
    const yAt = (u) =>
      25 - 14.5 * Math.sin(((u * 1440 - sunriseMinutes) / (sunsetMinutes - sunriseMinutes)) * Math.PI)
    const drawU = clamp((elapsed - 0.14) / 0.62)
    const drawEase = 1 - (1 - drawU) ** 3
    const horizonU = clamp((elapsed - 0.08) / 0.45)
    const dotU = clamp((elapsed - 0.56) / 0.28)
    const dotScale = dotU < 1 ? 1 + 0.35 * Math.sin(dotU * Math.PI) * (1 - dotU) : 1

    day.setTransform(2, 0, 0, 2, 0, 0)
    day.clearRect(0, 0, 195, 45)

    // Soft daylight white wash under curve above horizon
    if (drawEase > 0.02) {
      day.save()
      day.beginPath()
      day.rect(0, 0, 195 * drawEase, 25)
      day.clip()
      day.beginPath()
      day.moveTo(0, 25)
      for (let x = 0; x <= 195; x += 2) day.lineTo(x, yAt(x / 195))
      day.lineTo(195, 25)
      day.closePath()
      const grad = day.createLinearGradient(0, 9, 0, 25)
      grad.addColorStop(0, 'rgba(255,255,255,0.22)')
      grad.addColorStop(1, 'rgba(255,255,255,0.0)')
      day.fillStyle = grad
      day.fill()
      day.restore()
    }

    // Horizon line drawing outward from center
    day.fillStyle = 'rgba(255,255,255,0.16)'
    const hw = 195 * (1 - (1 - horizonU) ** 3)
    day.fillRect((195 - hw) / 2, 25, hw, 1)

    // Sun curve drawing left-to-right
    const maxX = Math.max(1, Math.round(195 * drawEase))
    day.strokeStyle = '#82828a'
    day.lineWidth = 2
    day.lineCap = 'round'
    day.beginPath()
    for (let x = 0; x <= maxX; x++) {
      const y = yAt(x / 195)
      if (x === 0) day.moveTo(x, y)
      else day.lineTo(x, y)
    }
    day.stroke()

    // Popping sun dot at current Erbil time
    if (dotU > 0) {
      const progress = (hours * 60 + minutes) / 1440
      const sx = progress * 195
      const sy = yAt(progress)
      day.save()
      day.translate(sx, sy)
      day.scale(dotU * dotScale, dotU * dotScale)
      day.beginPath()
      day.arc(0, 0, 4.6, 0, TAU)
      day.strokeStyle = '#191919'
      day.lineWidth = 2.2
      day.fillStyle = '#ffffff'
      day.fill()
      day.stroke()
      day.restore()
    }

    if (!still.matches) rafId = requestAnimationFrame(draw)
  }

  rafId = requestAnimationFrame(draw)
  return {
    dispose() {
      cancelAnimationFrame(rafId)
    },
  }
}

// 3. Music Tooltip: layered bottom backdrop blur, smooth hover morph into flush bottom progress bar,
// seamless marquee, and faded preview playback
function music(panel, track, audio) {
  const duration = track.duration / 1000
  const baseFrac = clamp(track.progress / track.duration)
  panel.innerHTML = `<video loop autoplay playsinline muted src="assets/listening/canvas.mp4"></video>
    <div class="blur-layers" aria-hidden="true"><i class="b1"></i><i class="b2"></i><i class="b3"></i></div>
    <div class="veil"></div>
    <a href="${track.url}" target="_blank" rel="noopener noreferrer" aria-label="Open in Spotify"></a>
    <div class="track">
      <img src="assets/listening/cover.jpg" alt="">
      <div><strong><span></span></strong><small><span></span></small></div>
    </div>
    <div class="progress"><span>0:00</span><div class="bar"><b style="width:${(baseFrac * 100).toFixed(1)}%"></b></div><span></span></div>
    <div class="edge-progress"><b style="width:${(baseFrac * 100).toFixed(1)}%"></b></div>
    <button aria-label="Play track preview"></button>`

  const { preview } = audio,
    button = panel.querySelector('button'),
    video = panel.querySelector('video')
  const lines = panel.querySelectorAll('.track span')
  lines[0].textContent = track.title
  lines[1].textContent = track.artists.join(', ')
  const fmt = (value) => Math.floor(value / 60) + ':' + String(Math.floor(value % 60)).padStart(2, '0')
  const leftTime = panel.querySelector('.progress span:first-child')
  const rightTime = panel.querySelector('.progress span:last-child')
  const barFill = panel.querySelector('.progress .bar b')
  const edgeFill = panel.querySelector('.edge-progress b')
  rightTime.textContent = '-' + fmt(duration - track.progress / 1000)

  // Only enable marquee scroll if line actually overflows container
  requestAnimationFrame(() => {
    lines.forEach((span) => {
      const over = span.scrollWidth - span.parentElement.clientWidth
      if (over > 4) {
        span.parentElement.classList.add('overflows')
        span.style.setProperty('--shift', `-${over + 16}px`)
      }
    })
  })

  let progRaf = 0
  function updateProgress() {
    progRaf = 0
    if (!preview.paused && preview.duration > 0) {
      const f = clamp(preview.currentTime / preview.duration)
      leftTime.textContent = fmt(preview.currentTime)
      rightTime.textContent = '-' + fmt(Math.max(0, preview.duration - preview.currentTime))
      const pct = (f * 100).toFixed(2) + '%'
      barFill.style.width = pct
      edgeFill.style.width = pct
      progRaf = requestAnimationFrame(updateProgress)
    }
  }

  function state() {
    const playing = !preview.paused
    button.ariaLabel = playing ? 'Mute track preview' : 'Play track preview'
    button.innerHTML = $('#sound').innerHTML
    button.classList.toggle('muted', !playing)
    panel.classList.toggle('playing', playing)
    if (playing && !progRaf) progRaf = requestAnimationFrame(updateProgress)
  }

  function listen() {
    audio.listen()?.catch((err) => {
      if (err.name !== 'AbortError' && err.name !== 'NotAllowedError') throw err
    })
  }

  button.onclick = listen
  panel.onpointerenter = (e) => {
    if (
      e.pointerType !== 'touch' &&
      navigator.userActivation.hasBeenActive &&
      preview.paused &&
      $('#sound').ariaPressed === 'true'
    ) {
      listen()
    }
  }
  panel.onpointerleave = () => {
    audio.stopPreview ? audio.stopPreview() : preview.pause()
  }
  preview.onplay = preview.onpause = state
  state()

  return {
    next: listen,
    dispose() {
      cancelAnimationFrame(progRaf)
      preview.onplay = preview.onpause = null
      if (audio.stopPreview) audio.stopPreview(true)
      else {
        preview.pause()
        preview.currentTime = 0
      }
      video.pause()
    },
  }
}

// Point-in-triangle test for safe cursor corridor between sign and open tooltip
function pointInTri(px, py, ax, ay, bx, by, cx, cy) {
  const s = (ax - cx) * (py - cy) - (ay - cy) * (px - cx)
  const t = (bx - ax) * (py - ay) - (by - ay) * (px - ax)
  if ((s < 0) !== (t < 0) && s !== 0 && t !== 0) return false
  const d = (cx - bx) * (py - by) - (cy - by) * (px - bx)
  return d === 0 || (d < 0) === (s + t <= 0)
}

// Main Tooltip Manager: cached dimensions (zero per-frame reflow), spring enter, 100ms exit,
// cursor-following WorkAhead pill with edge proximity scale & press shrink, and safe corridor
export function tooltips({ forecast, track, presence, audio }) {
  const host = $('#tooltip')
  let current = null,
    timer = null,
    exitTimer = null,
    view = null,
    compact = false,
    anchor = null,
    pressing = false
  let cachedW = 400,
    cachedH = 300,
    lastPanelRect = null
  let ptrX = 0,
    ptrY = 0
  let pillX = 0,
    pillY = 0,
    pillReady = false,
    pillRaf = 0,
    pillPrev = 0,
    pillScale = 1

  const ro = new ResizeObserver((entries) => {
    const entry = entries[0]
    if (!entry) return
    const w = entry.target.offsetWidth
    const h = entry.target.offsetHeight
    if (w > 0 && h > 0) {
      cachedW = w
      cachedH = h
      if (anchor) api.position(anchor)
    }
  })

  function updatePill(now) {
    pillRaf = 0
    if (current !== 'workAhead' || compact) return
    const dt = pillPrev ? Math.min(0.05, (now - pillPrev) / 1000) : 0.016
    pillPrev = now
    const targetX = clamp(ptrX, 16 + cachedW / 2, innerWidth - 16 - cachedW / 2)
    const targetY = clamp(ptrY + 26, 16, innerHeight - cachedH - 16)
    if (!pillReady) {
      pillX = targetX
      pillY = targetY
      pillReady = true
    } else {
      const k = still.matches ? 1 : 1 - Math.exp(-dt / 0.04)
      pillX = lerp(pillX, targetX, k)
      pillY = lerp(pillY, targetY, k)
    }
    // Edge proximity scale (1 -> 0.82 near sign bounds)
    let edgeScale = 1
    if (anchor) {
      const dEdge = Math.min(
        ptrX - anchor.x,
        anchor.x + anchor.w - ptrX,
        ptrY - anchor.y,
        anchor.y + anchor.h - ptrY,
      )
      edgeScale = lerp(0.82, 1, clamp(dEdge / 38))
    }
    const targetSc = edgeScale * (pressing ? 0.91 : 1)
    pillScale = lerp(pillScale, targetSc, 1 - Math.exp(-dt * 16))
    const pressY = pressing ? 2 : 0
    host.style.transform = `translate3d(${(pillX - cachedW / 2).toFixed(1)}px,${(pillY + pressY).toFixed(1)}px,0) scale(${pillScale.toFixed(3)})`
    if (
      Math.hypot(targetX - pillX, targetY - pillY) > 0.25 ||
      Math.abs(targetSc - pillScale) > 0.002 ||
      pressing
    ) {
      pillRaf = requestAnimationFrame(updatePill)
    }
  }

  function applySquircle(panel, key) {
    if (key === 'workAhead') return
    const radius = key === 'socials' ? 40 : key === 'clock' ? 36 : 32
    const w = key === 'clock' ? 374 : 400
    const h = key === 'clock' ? 166 : 300
    const path = squirclePath(w, h, radius, 0.6)
    panel.style.setProperty('--squircle', `path('${path}')`)
  }

  const api = {
    show(key, small) {
      api.cancelHide()
      clearTimeout(exitTimer)
      if (current === key) return
      api.hide(true)
      current = key
      compact = small
      pillReady = false
      pillScale = 1
      pressing = false

      const panel = document.createElement('section')
      panel.className = key
      host.hidden = false
      host.classList.remove('leaving')
      host.dataset.tooltip = key

      // Soft white radial backdrop glow + rounded SVG Point pointer (non-pill tooltips)
      const frag = document.createDocumentFragment()
      if (key !== 'workAhead') {
        const glow = document.createElement('div')
        glow.className = 'tip-glow'
        glow.setAttribute('aria-hidden', 'true')
        frag.append(glow)
      }
      frag.append(panel)
      if (key !== 'workAhead') {
        const pt = document.createElement('div')
        pt.className = 'tip-point'
        pt.setAttribute('aria-hidden', 'true')
        pt.innerHTML =
          '<svg width="24" height="10" viewBox="0 0 24 10" fill="none"><path d="M1 10C5.5 10 8.5 1.8 12 1.8C15.5 1.8 18.5 10 23 10H1Z" fill="#191919"/></svg>'
        frag.append(pt)
      }
      host.replaceChildren(frag)

      if (key === 'socials') {
        cachedW = 400
        cachedH = 300
        view = profiles(panel, presence, audio)
      } else if (key === 'clock') {
        cachedW = 374
        cachedH = 166
        view = clockWeather(panel, forecast)
      } else if (key === 'music') {
        cachedW = 400
        cachedH = 300
        view = music(panel, track, audio)
      } else if (key === 'workAhead') {
        panel.innerHTML = '<span>Explore work</span>'
        cachedW = panel.offsetWidth || 126
        cachedH = panel.offsetHeight || 42
      }
      applySquircle(panel, key)
      ro.disconnect()
      ro.observe(panel)

      if (!still.matches) {
        if (key === 'workAhead') {
          panel.animate(
            [
              { opacity: 0, clipPath: 'inset(0 38% 0 38% round 44px)', transform: 'scale(0.86)' },
              { opacity: 1, clipPath: 'inset(0 0% 0 0% round 44px)', transform: 'scale(1)' },
            ],
            { duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
          )
        } else if (key === 'clock') {
          panel.animate(
            [
              {
                opacity: 0.7,
                transform: 'translateX(20px) scale(0.55)',
                clipPath: 'inset(0 0 0 54% round 36px)',
                filter: 'blur(3px)',
              },
              {
                opacity: 1,
                transform: 'translateX(-2px) scale(1.03)',
                clipPath: 'inset(0 0 0 0% round 36px)',
                filter: 'blur(0px)',
                offset: 0.68,
              },
              { opacity: 1, transform: 'none', clipPath: 'inset(0 0 0 0% round 36px)', filter: 'none' },
            ],
            { duration: 420, easing: 'cubic-bezier(0.2, 0.85, 0.2, 1)' },
          )
        } else {
          panel.animate(
            [
              { opacity: 0.75, transform: 'translateX(16px) scale(0.52) rotate(-5deg)', filter: 'blur(3.5px)' },
              { opacity: 1, transform: 'translateX(-1px) scale(1.035) rotate(0.7deg)', filter: 'blur(0px)', offset: 0.66 },
              { opacity: 1, transform: 'none', filter: 'none' },
            ],
            { duration: 380, easing: 'cubic-bezier(0.2, 0.75, 0.16, 1)' },
          )
        }
      }
      if (key === 'workAhead' && !compact) {
        pillPrev = 0
        pillRaf = requestAnimationFrame(updatePill)
      }
    },

    position(box) {
      if (!current) return
      anchor = box
      if (current === 'workAhead' && !compact) {
        if (!pillRaf) pillRaf = requestAnimationFrame(updatePill)
        return
      }
      const scale = Math.min(0.85, (innerWidth - 30) / cachedW)
      const w = scale * cachedW,
        h = scale * cachedH
      const { x, y, w: bw, h: bh } = box
      let left = x + 0.73 * bw - w * 0.81,
        top = y + bh + 10,
        side = 'top'
      if (current === 'clock') {
        left = x + 0.67 * bw - w * 0.85
        top = y - h - 18
        side = 'bottom'
      }
      if (current === 'music') {
        left = x - w - 23
        top = y + bh * 0.5 - 68
        side = 'right'
      }
      if (current === 'workAhead') {
        left = x + (bw - w) / 2
        top = y + bh * 0.59
        side = 'none'
      }
      if (compact) {
        left = (innerWidth - w) / 2
        if (current === 'clock') {
          top = y - h - 10
          side = 'bottom'
        } else if (current === 'music' && innerWidth > 530) {
          left = x + bw + 12
          top = y + bh / 2 - h / 2
          side = 'left'
        } else {
          top = y + bh + 15
          side = 'top'
        }
      }
      const clampedX = clamp(left, 12, innerWidth - w - 12)
      const clampedY = clamp(top, 10, innerHeight - h - 10)
      lastPanelRect = { left: clampedX, top: clampedY, right: clampedX + w, bottom: clampedY + h }
      if (host.dataset.side !== side) host.dataset.side = side
      host.style.transform = `translate3d(${clampedX.toFixed(1)}px,${clampedY.toFixed(1)}px,0) scale(${scale.toFixed(4)})`
    },

    movePointer(x, y) {
      ptrX = x
      ptrY = y
      if (current === 'workAhead' && !compact && !pillRaf) {
        pillRaf = requestAnimationFrame(updatePill)
      }
    },

    setPressing(down) {
      pressing = down
      if (current === 'workAhead' && !compact && !pillRaf) {
        pillRaf = requestAnimationFrame(updatePill)
      }
    },

    // Triangle corridor between anchor sign center and open tooltip edge prevents accidental dismiss
    inSafeCorridor(x, y) {
      if (!current || current === 'workAhead' || !anchor || !lastPanelRect) return false
      const ax = anchor.x + anchor.w / 2
      const ay = anchor.y + anchor.h / 2
      const r = lastPanelRect
      const side = host.dataset.side
      if (side === 'top') return pointInTri(x, y, ax, ay, r.left - 16, r.top, r.right + 16, r.top)
      if (side === 'bottom') return pointInTri(x, y, ax, ay, r.left - 16, r.bottom, r.right + 16, r.bottom)
      if (side === 'right') return pointInTri(x, y, ax, ay, r.right, r.top - 16, r.right, r.bottom + 16)
      if (side === 'left') return pointInTri(x, y, ax, ay, r.left, r.top - 16, r.left, r.bottom + 16)
      return false
    },

    activate(key) {
      if (current === key) view?.next?.()
    },

    hide(immediate = false) {
      api.cancelHide()
      cancelAnimationFrame(pillRaf)
      pillRaf = 0
      if (!current) return
      const prevView = view
      view = null
      current = null
      lastPanelRect = null
      ro.disconnect()
      if (immediate || still.matches) {
        clearTimeout(exitTimer)
        prevView?.dispose()
        host.hidden = true
        host.replaceChildren()
        return
      }
      // Crisp 100ms exit transition matching original exit curve [0.84, 0.02, 0.99, 0.2]
      host.classList.add('leaving')
      clearTimeout(exitTimer)
      exitTimer = setTimeout(() => {
        prevView?.dispose()
        if (!current) {
          host.hidden = true
          host.classList.remove('leaving')
          host.replaceChildren()
        }
      }, 105)
    },

    cancelHide() {
      clearTimeout(timer)
      timer = null
    },

    scheduleHide() {
      if (!timer && current) {
        timer = setTimeout(() => api.onDismiss(), current === 'workAhead' ? 95 : 245)
      }
    },
  }

  host.onpointerenter = api.cancelHide
  host.onpointerleave = api.scheduleHide
  window.addEventListener(
    'scroll',
    () => {
      if (current && compact && anchor) api.onDismiss()
    },
    { passive: true },
  )
  return api
}
