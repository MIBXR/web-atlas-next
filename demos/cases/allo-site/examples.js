import { $, all, clamp, motion, reduced, visible } from './runtime.js'
import { wallet, customersTable, keypad, calendar, activity, traffic } from './cards.js'
import { extras } from './collection.js'
import { poster } from './posters.js'

const stage = $('.ev-n'),
  native = matchMedia('(pointer:coarse),(max-width:760px)')
const compositions = [
  [
    ['gum'],
    ['wallet-balance', '1 .8235 .2471', wallet],
    ['data-table', '.2039 .8196 .749', customersTable, true],
    ['send-keypad', '.5451 .4824 1', keypad],
    ['calendar', '1 .6039 .4196', calendar],
    ['settings-list', '.651 .8902 .9608'],
    ['pricing-table', '.851 .8275 .9608', null, true],
    ['poster', 'lost'],
    ['profile-card', '1 .702 .8196'],
    ['split-bill', '.3569 .3569 .9412'],
    ['poster', 'type']
  ],
  [
    ['air'],
    ['poster', 'mono'],
    ['activity', '.5569 .902 .6588', activity],
    ['kpi-dashboard', '.6039 .8471 1', traffic, true],
    ['poster', 'easy'],
    ['poll', '1 .702 .251'],
    ['boarding-pass', '1 .4196 .5451'],
    ['pricing-plan', '.8039 .8392 .7647'],
    ['departures', '1 .8118 .2', null, true],
    ['shop-item', '.7059 .6118 1'],
    ['context-menu', '.9569 .4471 .7137'],
    ['watch-faces', '.2196 .7412 .9725', null, true]
  ]
]
const colors = [
  ['1 .4745 .7882', '1 .0824 .3294', '.3804 0 .2118'],
  ['1 .8275 .2549', '1 .3961 .1333', '.549 .0745 .2588'],
  ['.8745 1 .2196', '.1333 .6588 .2275', '0 .3216 .298'],
  ['.5216 .9686 1', '.1882 .349 1', '.1529 .0824 .4314'],
  ['.9137 .6784 1', '.6392 .149 1', '.2824 .0353 .4471'],
  ['1 .9647 .9098', '1 .2745 .5255', '.4078 .0745 .3255']
]
const flavors = [
  ['ALLO', 3, '01235', '.2706 .2039 .9412', '.4706 .3961 1'],
  ['SOUR', 1, '25212', '.651 .9529 .1176', '.8314 1 .4'],
  ['FIZZ', 3, '15010', '1 .4745 .1961', '1 .7686 .2902'],
  ['BUZZ', 2, '35343', '.0706 .2824 .9373', '.2235 .5059 1'],
  ['PUFF', 0, '04504', '.5098 .9176 1', '.7725 .9647 1']
]
function gum(tile) {
  const button = document.createElement('button')
  button.className = 'bubble-gum-stage'
  tile.append(button)
  let current = 0
  function render() {
    const [word, mode, pattern, bg, burst] = flavors[current]
    button.setAttribute('aria-label', word + ' POP!. Click to change flavor.')
    button.style.cssText = `background-color:color(display-p3 ${bg});--burst:color(display-p3 ${burst})`
    button.dataset.layout = mode
    const y = [
      [7, 0, -4, 2, 8],
      [12, 2, -5, -3, 5],
      [-4, 5, -3, 5, -3],
      [8, -4, 5, -5, 8]
    ][mode]
    const size = [
      [35, 28, 31, 39],
      [28, 37, 27, 34],
      [35, 27, 37, 30],
      [27, 39, 30, 35]
    ][mode]
    button.innerHTML = [...word, 'POP!']
      .map((s, i) => {
        const label = i === word.length
        const x = label
          ? mode === 1
            ? 65
            : 58
          : 50 + (i - (word.length - 1) / 2) * Math.min(15, 62 / (word.length - 1))
        const top = label ? 72 : (mode === 2 ? 47 : 45) + y[i % 5]
        const font = label ? 16 : size[i % 4] * (word.length > 4 ? 0.79 : 1)
        const angle = label ? -10 : [-12, -5, 5, 11, 9, 12][i]
        const [face, edge, rim] = colors[pattern[i]]
        return `<span class="bg-sticker" style="left:${x}%;top:${top}%;--rot:${angle}deg;font-size:${font}cqw;color:color(display-p3 ${face});animation-delay:${-i * 0.83}s;animation-duration:${4.8 + i * 0.37}s">
        <span style="animation-delay:${i * 62}ms"><svg><text y=".7888em" stroke-width=".22em" stroke="color(display-p3 ${rim})">${s}</text><text y=".7888em" stroke-width=".12em" stroke="color(display-p3 ${edge})">${s}</text></svg>${s}</span></span>`
      })
      .join('')
  }
  button.onclick = () => {
    const positions = all('.bg-sticker', button).map((el) => el.getBoundingClientRect())
    const bg = getComputedStyle(button).backgroundColor
    current = (current + 1) % flavors.length
    render()
    if (reduced.matches) return
    button.animate([{ backgroundColor: bg }, { backgroundColor: getComputedStyle(button).backgroundColor }], {
      duration: 260,
      delay: 150,
      easing: 'ease-out',
      fill: 'backwards'
    })
    button.animate(
      [
        { opacity: 0, scale: '.3', rotate: '-14deg' },
        { opacity: 1, scale: '1.14', rotate: '-4deg', offset: 0.62 },
        { scale: '.97', rotate: '-1deg', offset: 0.82 },
        { scale: '1', rotate: '0deg' }
      ],
      { pseudoElement: '::before', duration: 540, delay: 150, easing: 'ease-out' }
    )
    all('.bg-sticker>span', button).forEach((node, i) => {
      const next = node.parentNode.getBoundingClientRect(),
        prev = positions[i]
      const x = prev.x - next.x + (prev.width - next.width) / 2,
        y = prev.y - next.y + (prev.height - next.height) / 2
      node.style.animation = 'none'
      node.animate(
        [
          { transform: `translate(${x}px,${y}px)` },
          { transform: `translateY(-22px) rotate(${i % 2 ? -11 : 11}deg) scale(1.4)`, offset: 0.38 },
          { transform: 'translateY(-5px) scale(1.088)', offset: 0.72 },
          { transform: 'none' }
        ],
        { duration: 500, delay: i * 50, easing: 'ease-out', fill: 'backwards' }
      )
    })
  }
  render()
}

function air(tile) {
  const records = [
    [412, 'Good', 8, 46, 21.5],
    [860, 'Fair', 14, 52, 22.4],
    [1450, 'Poor', 22, 61, 23.8],
    [520, 'Good', 6, 44, 20.9]
  ]
  tile.innerHTML = `<button class="air-monitor-stage"><span class="air">
    <span class="air-head"><span>Inside CO<sub>2</sub> (ppm)</span><span class="air-pill"></span></span>
    <b class="air-num">${'<span></span>'.repeat(4)}</b><span class="air-meter"><i></i></span>
    <span class="air-stats"></span></span></button>`
  const button = $('button', tile),
    panel = $('.air', tile),
    digits = all('.air-num span', tile)
  let index = 0
  function show(animate) {
    const [co2, state, pm, humidity, temp] = records[index]
    button.setAttribute('aria-label', `Air monitor, ${co2} ppm, ${state}. Change sample reading.`)
    panel.dataset.state = state
    $('.air-pill', tile).textContent = state
    $('.air-meter i', tile).style.left = (co2 - 300) / 14 + '%'
    $('.air-stats', tile).innerHTML =
      `<span>PM2.5<b>${pm}<br><span>µg/m<sup>3</sup></span></b></span><span>Humidity<b>${humidity}%</b></span><span>Temp.<b>${temp}°</b></span>`
    digits.forEach((digit, i) => {
      const char = String(co2).padStart(4)[i].trim()
      if (char === digit.textContent) return
      const previous = digit.textContent
      digit.textContent = char
      digit.getAnimations().forEach((a) => a.cancel())
      if (animate && !reduced.matches) {
        const frames = [
          { transform: 'translateY(100%)', opacity: 0 },
          { transform: 'none', opacity: 1 }
        ]
        digit.animate(frames, { duration: 700, delay: i * 70, easing: 'cubic-bezier(.19,1,.22,1)', fill: 'backwards' })
        if (previous) {
          digit.dataset.before = previous
          digit.animate(
            [
              { opacity: 1, translate: '0 0' },
              { opacity: 0, translate: '0 -95%' }
            ],
            { duration: 420, delay: i * 70, pseudoElement: '::before', fill: 'forwards' }
          )
        }
      }
    })
  }
  button.onclick = () => {
    index = (index + 1) % records.length
    show(true)
  }
  show(false)
}

const fits = new ResizeObserver((entries) => {
  for (const { target: tile } of entries) {
    const card = tile.firstElementChild
    const pad = 0.12 * Math.min(tile.clientHeight, tile.clientWidth)
    card.style.setProperty(
      '--fit',
      Math.min(1, (tile.clientWidth - pad) / card.offsetWidth, (tile.clientHeight - pad) / card.offsetHeight)
    )
  }
})
function make([id, color, setup, wide]) {
  const tile = document.createElement('div')
  tile.className = 'type-example' + (wide ? ' is-wide' : '')
  tile.dataset.card = id
  if (id === 'gum') gum(tile)
  else if (id === 'air') air(tile)
  else if (id === 'poster') poster(tile, color)
  else {
    tile.style.background = `color(display-p3 ${color})`
    tile.innerHTML = `<div class="in-use-fit"><article class="k-card ${id}"></article></div>`
    const card = $('article', tile)
    const mount = setup || extras[id]
    mount(card)
    fits.observe(tile)
  }
  visible(tile, (shown) => tile.classList.toggle('paused', !shown))
  return tile
}

const lanes = all('.ev-nrow').map((row, i) => {
  const tiles = compositions[i].map(make)
  const track = document.createElement('div')
  track.className = 'ev-ntrack'
  track.append(...tiles)
  row.append(track)
  return { row, track, tiles, dir: i ? -1 : 1, offset: 0, until: 0, cycle: 0, last: 0 }
})

let expanded,
  lastAction,
  silence = false
function place(lane) {
  const { row, cycle } = lane
  if (!cycle) return
  if (lane.offset < cycle * 2 || lane.offset > cycle * 22) lane.offset = cycle * 12 + (lane.offset % cycle)
  row.scrollLeft = Math.round(lane.offset)
  lane.last = row.scrollLeft
  const center = lane.offset + row.clientWidth / 2
  for (const item of lane.items) {
    const k = Math.round((center - item.center) / cycle)
    item.tile.style.translate = `${k * cycle + lane.last - lane.offset}px 0`
  }
}
function measure(lane) {
  const gap = parseFloat(getComputedStyle(lane.track).columnGap)
  const inset = parseFloat(getComputedStyle(lane.track).paddingLeft)
  let x = inset
  lane.items = lane.tiles.map((tile) => {
    const width = parseFloat(getComputedStyle(tile).width)
    const center = x + width / 2
    x += width + gap
    return { tile, center }
  })
  lane.cycle = x - inset
  lane.track.style.width = 24 * lane.cycle + 'px'
  lane.offset = lane.cycle * 12
  place(lane)
}
const easing =
  'linear(0,.081 4%,.3075 9%,.556 14%,.762 19%,.9054 24%,1.0014 30%,1.035 35%,1.0428 40%,1.027 50%,1.006 60%,.9995 70%,.9982 80%,1)'
function zoom(tile) {
  if ((native.matches && tile) || tile === expanded || (!tile && !expanded)) return
  const tiles = lanes.flatMap((lane) => lane.tiles)
  const before = tiles.map((t) => t.getBoundingClientRect())
  if (expanded) {
    expanded.style.marginInline = ''
    expanded.classList.remove('ev-zoomed')
  }
  for (const t of tiles) t.getAnimations().forEach((a) => a.cancel())
  expanded = tile
  stage.toggleAttribute('data-zoom', !!tile)
  for (const lane of lanes) {
    lane.row.classList.toggle('ev-tall', lane.tiles.includes(tile))
    if (lane.saved !== undefined) lane.offset = lane.saved
    lane.saved = tile ? lane.offset : undefined
    lane.until = performance.now() + 900
    place(lane)
  }
  if (tile) {
    const lane = lanes.find((item) => item.tiles.includes(tile))
    const startWidth = tile.offsetWidth
    tile.classList.add('ev-zoomed')
    tile.style.marginInline = (startWidth - tile.offsetWidth) / 2 + 'px'
    const center = innerWidth / 2,
      box = tile.getBoundingClientRect()
    lane.offset += box.x + box.width / 2 - center
    place(lane)
    const bounds = tile.getBoundingClientRect()
    for (const line of lanes) {
      const gap = parseFloat(getComputedStyle(line.track).columnGap)
      const neighbours = line.tiles.filter((t) => t !== tile).map((el) => ({ el, r: el.getBoundingClientRect() }))
      const left = neighbours.filter(({ r }) => r.left + r.width / 2 < center)
      const right = neighbours.filter(({ r }) => r.left + r.width / 2 >= center)
      const dx = Math.min(0, bounds.left - gap - Math.max(...left.map((n) => n.r.right)))
      const dy = Math.max(0, bounds.right + gap - Math.min(...right.map((n) => n.r.left)))
      for (const { el } of left) el.style.translate = parseFloat(el.style.translate) + dx + 'px'
      for (const { el } of right) el.style.translate = parseFloat(el.style.translate) + dy + 'px'
    }
  }
  if (!reduced.matches)
    tiles.forEach((item, i) => {
      const a = before[i],
        b = item.getBoundingClientRect(),
        sx = a.width / b.width,
        sy = a.height / b.height
      if ((a.right < 0 && b.right < 0) || (a.left > innerWidth && b.left > innerWidth)) return
      item.animate(
        [
          {
            transform: `translate(${a.x - b.x}px,${a.y - b.y}px) scale(${sx},${sy})`,
            borderRadius: `${20 / sx}px / ${20 / sy}px`
          },
          { transform: 'none', borderRadius: '20px' }
        ],
        { duration: 581.71, easing }
      )
      const content = $('.in-use-fit', item)
      if (content && sx !== 1) {
        const scale = Math.min(
          1,
          (b.width - 0.12 * Math.min(b.width, b.height)) / content.offsetWidth,
          (b.height - 0.12 * Math.min(b.width, b.height)) / content.offsetHeight
        )
        content.animate([{ scale: parseFloat(getComputedStyle(content).scale) / sx }, { scale }], {
          duration: 581.71,
          easing
        })
      }
    })
  wake()
}
const wake = motion(stage, (t, dt) => {
  if (reduced.matches || expanded) return false
  for (const lane of lanes) {
    const ms = t * 1000
    if (lane.drag || ms < lane.until) {
      lane.ramp = 0
      continue
    }
    lane.ramp = (lane.ramp || 0) + dt
    const u = clamp(lane.ramp / (native.matches ? 0.8 : 0.6))
    lane.offset += dt * lane.dir * (native.matches ? 16 : 22) * u * u * (3 - 2 * u)
    place(lane)
  }
  return true
})
new ResizeObserver(() => {
  if (expanded) zoom(null)
  lanes.forEach(measure)
}).observe(stage)
for (const lane of lanes) {
  const { row } = lane
  const pause = () => {
    lane.until = performance.now() + (native.matches ? 900 : 1500)
    wake()
  }
  row.onscroll = () => {
    if (Math.abs(row.scrollLeft - lane.last) < 1 || expanded) return
    lane.offset = row.scrollLeft
    pause()
    place(lane)
  }
  row.onkeydown = pause
  row.onpointerdown = (e) => {
    if (e.button || expanded) return
    cancelAnimationFrame(lane.coast)
    silence = false
    pause()
    lane.drag = { x: e.clientX, left: row.scrollLeft, lastX: e.clientX, at: e.timeStamp, velocity: 0 }
  }
  row.onpointermove = (e) => {
    const d = lane.drag
    if (!d || e.pointerType !== 'mouse' || expanded) return
    const dx = e.clientX - d.x
    if (!d.moved && Math.abs(dx) < 6) return
    d.moved = true
    row.setPointerCapture(e.pointerId)
    row.classList.add('dragging')
    d.velocity = clamp((d.lastX - e.clientX) / Math.max(1, e.timeStamp - d.at), -4, 4)
    d.at = e.timeStamp
    d.lastX = e.clientX
    lane.offset = d.left - dx
    place(lane)
  }
  const end = (e) => {
    const d = lane.drag
    if (!d) return
    lane.drag = null
    row.classList.remove('dragging')
    pause()
    if (!d.moved) return
    silence = true
    if (reduced.matches || e.timeStamp - d.at > 100) return
    let last = performance.now()
    const coast = (t) => {
      const dt = clamp(t - last, 0, 32)
      last = t
      lane.offset += d.velocity * dt
      d.velocity *= Math.exp(-dt / 260)
      place(lane)
      if (Math.abs(d.velocity) > 0.02 && !expanded) lane.coast = requestAnimationFrame(coast)
    }
    lane.coast = requestAnimationFrame(coast)
  }
  addEventListener('pointerup', end)
  addEventListener('pointercancel', end)
}
document.addEventListener(
  'click',
  (e) => {
    if (!e.isTrusted || native.matches) return
    const tile = e.target.closest('.type-example')
    if (silence && stage.contains(e.target)) {
      silence = false
      e.stopPropagation()
      return
    }
    if (!tile) {
      if (expanded) zoom(null)
      return
    }
    if (tile === expanded && e.target.closest('button,input,select,tbody tr,.wbal-chart,.kd-chart')) return
    e.preventDefault()
    e.stopPropagation()
    zoom(expanded === tile ? null : tile)
  },
  true
)
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && expanded) zoom(null)
})

let timer
visible($('#bubble-gum'), (shown) => {
  clearTimeout(timer)
  function demonstrate() {
    timer = setTimeout(demonstrate, 2500 + Math.random() * 1000)
    if (
      native.matches ||
      document.hidden ||
      reduced.matches ||
      expanded ||
      lanes.some((l) => l.drag || l.until > performance.now())
    )
      return
    const options = lanes
      .flatMap((l) => l.tiles)
      .filter((t) => {
        const r = t.getBoundingClientRect()
        return (
          t !== lastAction &&
          !t.matches(':hover') &&
          r.left >= 0 &&
          r.right <= innerWidth &&
          r.top >= 0 &&
          r.bottom <= innerHeight &&
          $('button[data-auto]', t)
        )
      })
    if (!options.length) return
    lastAction = options[Math.floor(Math.random() * options.length)]
    const actions = all('button[data-auto]', lastAction)
    actions[Math.floor(Math.random() * actions.length)].click()
  }
  if (shown) timer = setTimeout(demonstrate, 2500 + Math.random() * 1000)
})
for (const button of all('.bubble-gum-stage,.air-monitor-stage')) button.dataset.auto = ''
