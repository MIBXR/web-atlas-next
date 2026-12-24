import { $, clamp, copyName, mod, still, TAU } from './common.js'
import { localTime } from './lamps.js'

const networks = [
  { key: 'x', prefix: 'x.com/', name: 'tekigg', url: 'https://x.com/tekigg' },
  { key: 'discord', prefix: 'discord.com/', name: 'tekigg' },
  { key: 'kyodo', prefix: 'kyodo.app/', name: 'tekigg', url: 'https://kyodo.app/s/u/teki' },
  { key: 'mail', prefix: 'mailto:', name: 'sup@teki.gg', url: 'mailto:sup@teki.gg' },
]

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
      <div class="status"><img src="assets/api/discord.webp" alt=""><p></p></div>
      <strong>Teki</strong>
      <div class="username">tekigg • He / They ${img('discord/badge-boost.png')}${img('discord/badge-nitro.png')}</div>
      <div class="message">Message</div>${img('discord/bio-emoji.webp', 'emoji')}
      <h3>Member Since</h3>Nov 4, 2022<h3>Connections</h3>${img('discord/x-icon.png', 'emoji')} tekigg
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
  panel.innerHTML = '<div class="deck"></div><div class="address"></div>'
  const deck = panel.querySelector('.deck'),
    address = panel.querySelector('.address')
  let index = 0,
    drag,
    paused = false,
    reset,
    numberFrame,
    wheelTimer,
    ignoreClick = false
  const layers = networks.map(({ key }, i) => {
    const el = document.createElement('div')
    el.className = 'profile'
    el.innerHTML = cards[i]
    deck.append(el)
    if (key === 'discord') el.querySelector('.status p').textContent = presence.text
    return el
  })
  function shift(delta, sliding = false) {
    layers.forEach((el, i) => {
      const distance = mod(i - index + 2, 4) - 2 - delta
      const side = clamp(distance, -1, 1)
      const hidden = Math.abs(distance) > 1.55
      el.style.transition = sliding ? 'none' : ''
      el.style.zIndex = Math.round(10 - Math.abs(distance) * 4)
      el.style.opacity = hidden ? 0 : 1
      el.style.filter = 'brightness(' + (1 - Math.abs(side) * 0.57) + ')'
      el.style.transform =
        'translate3d(' +
        89 * side +
        'px,' +
        20 * Math.abs(side) +
        'px,' +
        -176 * Math.abs(side) +
        'px) rotateY(' +
        -50 * side +
        'deg)'
    })
  }
  function show(next) {
    index = mod(next, 4)
    shift(0)
    const { key, prefix, name, url } = networks[index]
    address.className = 'address'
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
        address.classList.add('copied')
        action.textContent = '✓ Copied'
        clearTimeout(reset)
        reset = setTimeout(() => show(index), 1000)
      }
    }
    action.innerHTML = img(key + '/logo.svg') + '<span>' + prefix + '</span>' + name
    address.replaceChildren(action)
    if (next !== 0) audio.play('hover', { volume: 0.685, pan: -0.3 })
    if (key === 'x' && !still.matches) {
      const begin = performance.now()
      const update = (now) => {
        const t = clamp((now - begin) / 760)
        layers[0]
          .querySelectorAll('[data-number]')
          .forEach((el) => (el.textContent = Math.round(Number(el.dataset.number) * (1 - (1 - t) ** 4))))
        if (t < 1) numberFrame = requestAnimationFrame(update)
      }
      numberFrame = requestAnimationFrame(update)
    }
  }
  show(0)
  const interval = setInterval(() => {
    if (!paused && !drag && !still.matches) show(index + 1)
  }, 1800)
  panel.onpointerenter = () => {
    paused = true
  }
  panel.onpointerleave = () => {
    paused = false
  }
  deck.onpointerdown = (e) => {
    drag = e.clientX
    deck.setPointerCapture(e.pointerId)
    ignoreClick = false
  }
  deck.onpointermove = (e) => {
    if (drag == null) return
    const delta = (drag - e.clientX) / 119
    if (Math.abs(delta) > 0.05) ignoreClick = true
    shift(clamp(delta, -1, 1), true)
  }
  deck.onpointerup = (e) => {
    const delta = (drag - e.clientX) / 119
    drag = null
    if (Math.abs(delta) > 0.25) show(index + Math.sign(delta))
    else shift(0)
  }
  deck.onpointercancel = () => {
    drag = null
    shift(0)
  }
  deck.onclick = (e) => {
    if (ignoreClick) return
    const fraction = (e.clientX - deck.getBoundingClientRect().left) / deck.getBoundingClientRect().width
    if (fraction < 0.16 || fraction > 0.84) show(index + (fraction < 0.5 ? -1 : 1))
    else address.firstChild.click()
  }
  deck.onwheel = (e) => {
    e.preventDefault()
    if (!wheelTimer) {
      show(index + Math.sign(e.deltaX || e.deltaY))
      wheelTimer = setTimeout(() => (wheelTimer = null), 480)
    }
  }
  return {
    next: () => show(index + 1),
    dispose() {
      clearInterval(interval)
      clearTimeout(reset)
      clearTimeout(wheelTimer)
      cancelAnimationFrame(numberFrame)
    },
  }
}

function clockWeather(panel, weather) {
  panel.innerHTML = `<canvas width="276" height="276"></canvas>
    <div><p><b>${weather.temperature}°C</b> now in <b>Erbil</b></p>
    <p>Feels like <b>${weather.feelsLike}°C</b></p><canvas width="390" height="90"></canvas></div>`
  const [clock, day] = [...panel.querySelectorAll('canvas')].map((c) => c.getContext('2d'))
  function draw() {
    const date = new Date(),
      [hours, minutes, seconds] = localTime.format(date).split(':').map(Number)
    clock.setTransform(2, 0, 0, 2, 138, 138)
    clock.clearRect(-69, -69, 138, 138)
    function hand(value, from, length, width, color) {
      clock.save()
      clock.rotate(value * TAU)
      clock.strokeStyle = color
      clock.lineWidth = width
      clock.beginPath()
      clock.moveTo(0, -from)
      clock.lineTo(0, -length)
      clock.stroke()
      clock.restore()
    }
    for (let i = 0; i < 60; i++)
      hand(i / 60, i % 5 ? 56.5 : i % 15 ? 45 : 52, 61.5, 1.3, i % 5 ? '#777' : '#fff')
    clock.fillStyle = 'white'
    clock.textAlign = 'center'
    clock.font = '600 18px Inter'
    for (const [digit, x, y] of [
      ['12', 0, -28],
      ['6', 0, 42],
      ['3', 35, 7],
      ['9', -35, 7],
    ])
      clock.fillText(digit, x, y)
    clock.font = '500 12px Mono'
    clock.fillStyle = '#aaa'
    clock.fillText('EBL', 0, -14)
    const offset = 3 + date.getTimezoneOffset() / 60
    clock.fillText((offset > 0 ? '+' : '') + offset, 0, 23)
    hand((hours + minutes / 60) / 12, -5, 36, 3, 'white')
    hand((minutes + seconds / 60) / 60, -5, 52, 2.4, 'white')
    hand(seconds / 60, -12, 60, 1.2, '#904cfb')
    clock.beginPath()
    clock.arc(0, 0, 3, 0, TAU)
    clock.fillStyle = 'white'
    clock.fill()
    const { sunriseMinutes, sunsetMinutes } = weather
    const height = (x) =>
      25 - 14 * Math.sin(((x * 1440 - sunriseMinutes) / (sunsetMinutes - sunriseMinutes)) * Math.PI)
    day.setTransform(2, 0, 0, 2, 0, 0)
    day.clearRect(0, 0, 195, 45)
    day.fillStyle = '#ffffff20'
    day.fillRect(0, 25, 195, 1)
    day.strokeStyle = '#77777f'
    day.lineWidth = 2
    day.beginPath()
    for (let x = 0; x < 196; x++) day.lineTo(x, height(x / 195))
    day.stroke()
    const progress = (hours * 60 + minutes) / 1440
    day.beginPath()
    day.arc(progress * 195, height(progress), 4.5, 0, TAU)
    day.strokeStyle = '#191919'
    day.lineWidth = 2
    day.fillStyle = 'white'
    day.fill()
    day.stroke()
  }
  draw()
  const timer = setInterval(draw, 1000)
  return {
    dispose() {
      clearInterval(timer)
    },
  }
}

function music(panel, track, audio) {
  panel.innerHTML = `<video loop autoplay playsinline muted src="assets/listening/canvas.mp4"></video>
    <div class="veil"></div>
    <a href="${track.url}" target="_blank" rel="noopener noreferrer" aria-label="Open in Spotify"></a>
    <div class="track">
      <img src="assets/listening/cover.jpg" alt="">
      <div><strong><span></span></strong><small><span></span></small></div>
    </div>
    <div class="progress"><span>0:00</span><i></i><span></span></div>
    <button aria-label="Play track preview"></button>`
  const { preview } = audio,
    button = panel.querySelector('button'),
    video = panel.querySelector('video')
  const lines = panel.querySelectorAll('.track span')
  lines[0].textContent = track.title
  lines[1].textContent = track.artists.join(', ')
  const time = (value) => Math.floor(value / 60) + ':' + String(Math.floor(value % 60)).padStart(2, '0')
  const duration = track.duration / 1000
  panel.querySelector('.progress span:last-child').textContent = '-' + time(duration - track.progress / 1000)
  function state() {
    const playing = !preview.paused
    button.ariaLabel = playing ? 'Mute track preview' : 'Play track preview'
    button.innerHTML = $('#sound').innerHTML
    button.classList.toggle('muted', !playing)
    panel.classList.toggle('playing', playing)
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
    )
      listen()
  }
  panel.onpointerleave = () => preview.pause()
  preview.onplay = preview.onpause = state
  state()
  return {
    next: listen,
    dispose() {
      preview.onplay = preview.onpause = null
      preview.pause()
      preview.currentTime = 0
      video.pause()
    },
  }
}

export function tooltips({ forecast, track, presence, audio }) {
  const host = $('#tooltip')
  let current,
    timer,
    view,
    compact = false,
    anchor
  const api = {
    show(key, small) {
      api.cancelHide()
      if (current === key) return
      api.hide()
      current = key
      compact = small
      const panel = document.createElement('section')
      panel.className = key
      host.hidden = false
      host.dataset.tooltip = key
      host.replaceChildren(panel)
      if (key === 'socials') view = profiles(panel, presence, audio)
      if (key === 'clock') view = clockWeather(panel, forecast)
      if (key === 'music') view = music(panel, track, audio)
      if (key === 'workAhead') panel.textContent = 'Explore work'
      if (!still.matches)
        panel.animate(
          [
            { opacity: 0.8, scale: '.5', rotate: '-6.5deg' },
            { opacity: 1, scale: '1.04', rotate: '1deg', offset: 0.65 },
            { scale: '1', rotate: '0deg' },
          ],
          { duration: 375, easing: 'cubic-bezier(.2,.7,.16,1)' },
        )
    },
    position(box) {
      if (!current) return
      anchor = box
      const panel = host.firstChild
      const scale = Math.min(0.85, (innerWidth - 30) / panel.offsetWidth)
      const w = scale * panel.offsetWidth,
        h = scale * panel.offsetHeight
      const { x, y, w: bw, h: bh } = box
      let left = x + 0.73 * bw - w * 0.81,
        top = y + bh + 8,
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
      host.dataset.side = side
      host.style.transform =
        'translate3d(' +
        clamp(left, 12, innerWidth - w - 12) +
        'px,' +
        clamp(top, 10, innerHeight - h - 10) +
        'px,0) scale(' +
        scale +
        ')'
    },
    activate(key) {
      if (current === key) view?.next?.()
    },
    hide() {
      api.cancelHide()
      view?.dispose()
      view = null
      current = null
      host.hidden = true
      host.replaceChildren()
    },
    cancelHide() {
      clearTimeout(timer)
      timer = null
    },
    scheduleHide() {
      if (!timer && current) timer = setTimeout(() => api.onDismiss(), current === 'workAhead' ? 100 : 245)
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
