import { $, clamp, lettering, pop, reduced, sound } from './runtime.js'
import { languages, placements } from './labels.js'

const field = $('.st-field')
field.dataset.pause = ''
let layer = 20

function starburst() {
  const points = Array.from({ length: 36 }, (_, i) => {
    const a = (i * Math.PI) / 18,
      r = i % 2 ? 79 : 92
    return `${(r * Math.sin(a)).toFixed(1)},${(-r * Math.cos(a)).toFixed(1)}`
  }).join(' ')
  return `<svg class="stamp" viewBox="-100 -100 200 200"><polygon stroke-width="21.754" points="${points}"/><polygon stroke-width="9" points="${points}"/></svg>`
}

function pictogram(char, width) {
  return `<svg class="pictogram" viewBox="0 0 ${width} 80" style="width:${width / 100}em"><text x="${width / 2}" y="76.37">${char}</text></svg>`
}

function lines(items) {
  return `<div class="receipt">${items.map(([label, value]) => `<p><span>${label}</span><b>${value}</b></p>`).join('')}</div>`
}

function currency() {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
  if (/London|Belfast|Jersey|Guernsey|Isle_of_Man/.test(zone)) return '£'
  if (/Tokyo|Shanghai|Chongqing|Harbin|Urumqi/.test(zone)) return '¥'
  if (
    /^Europe\/(Amsterdam|Andorra|Athens|Berlin|Bratislava|Brussels|Busingen|Dublin|Helsinki|Lisbon|Ljubljana|Luxembourg|Madrid|Malta|Mariehamn|Monaco|Paris|Podgorica|Riga|Rome|San_Marino|Sofia|Tallinn|Vatican|Vienna|Vilnius)|Nicosia|Canary|Madeira|Azores/.test(
      zone
    )
  )
    return '€'
  return '$'
}

function designs(path) {
  const spark =
    '<svg viewBox="-50 -50 100 100"><path d="M0 -48 C4 -14 14 -4 48 0 C14 4 4 14 0 48 C-4 14 -14 4 -48 0 C-14 -4 -4 -14 0 -48Z"/></svg>'
  const accents = ['.194 100', '.15 5', '.187 190', '.159 320', '.326 148', '.15 55']
  return {
    optical: '<p>Optical size 9–32</p><b><i>Aa</i><i>Aa</i><i>Aa</i></b>',
    star: pictogram('★', 99.6),
    heart: pictogram('♥', 98.34),
    weight: `<p><span>Weight</span><span>100–900</span></p><b>${Array.from({ length: 9 }, (_, i) => `<i style="font-weight:${100 * (i + 1)}">a</i>`).join('')}</b>`,
    round: `<b>${[...'Round'].map((s, i) => `<i style="font-variation-settings:'ROND' ${i * 25}">${s}</i>`).join('')}</b><p><span>Roundness</span><span>0–100</span></p>`,
    keys: '<b>⌘ K</b>',
    nought: `<b><span style="font-feature-settings:'zero'">0</span> or O?</b>`,
    axes: lines([
      ['wght', '100–900'],
      ['ROND', '0–100'],
      ['opsz', '9–32']
    ]),
    accents: '<b>é ß ø ñ ç ž å þ</b>',
    oblique: '<b>Oblique</b><p>drawn, not faked</p>',
    word: `<svg viewBox="0 0 560 200" role="img" aria-label="Allo."><defs><path id="bubble-type" d="${path}"/></defs><g class="depth">${[5, 4, 3, 2, 1, 0].map((n) => `<use href="#bubble-type" x="${n * 3.2}" y="${n * 4.8}"/>`).join('')}</g><use href="#bubble-type" class="face"/></svg>`,
    free: `${starburst()}<span><i>Price</i><b>${currency()}0.00</b><i>Free</i></span>`,
    seal: '<svg class="stamp" viewBox="-100 -100 200 200"><path id="license-ring" d="M0 74A74 74 0 1 1 .1 74" fill="none"/><text><textPath href="#license-ring" textLength="463" lengthAdjust="spacing">OPEN SOURCE · SIL OPEN FONT LICENSE · </textPath></text><circle r="56"/></svg><b>OFL</b>',
    small: `<b>E=mc<span style="font-feature-settings:'sups'">2</span></b>`,
    symbols: `<b>${[...'★♥✕⌕⌘→'].map((s, i) => `<i style="animation-delay:${i * 0.14}s;color:oklch(.82 ${accents[i]})">${s}</i>`).join('')}</b>`,
    frac: `<b style="font-feature-settings:'frac'">3/4</b><p>Fractions</p>`,
    glyphs: '<b>1023</b><p><span>glyphs</span><span>702 characters</span></p>',
    receipt: lines([
      ['Tabular', '41.10'],
      ['Nums', '3.29'],
      ['Total', '44.39']
    ]),
    langs: `<div class="roll"><div>${languages
      .concat(languages)
      .map((l) => `<b>${l}</b>`)
      .join('')}</div></div>`,
    sets: `<p>Stylistic sets</p><div>${[...'al4'].map((s, i) => `<b><span>${s}</span><span style="font-feature-settings:'ss0${i + 1}'">${s}</span><i>ss0${i + 1}</i></b>`).join('')}</div>`,
    arrows: `<b><span style="font-feature-settings:'clig' 0">-&gt; =&gt;</span> <span>· -&gt; =&gt;</span></b>`,
    caps: '<b>A–Z · a–z</b>',
    poster: `<div class="flyer"><div><span>Make a</span><b>Poster</b><b>Poster</b><b>Poster</b></div><div class="tabs">${'<i>Make →</i>'.repeat(7)}</div></div>`,
    spark1: spark,
    spark2: spark
  }
}

function movable(el, name) {
  let x = 0,
    y = 0,
    drag,
    landing
  const move = (dx, dy) => {
    el.style.transform = `translate(${dx}px,${dy}px)`
  }
  el.onpointerdown = (e) => {
    if (e.button !== 0) return
    landing?.finish()
    drag = { x: e.clientX, y: e.clientY, at: e.timeStamp, last: e.timeStamp, vx: 0, vy: 0 }
    el.setPointerCapture(e.pointerId)
    el.style.zIndex = ++layer
    el.classList.add('up')
    pop()
  }
  el.onpointermove = (e) => {
    if (!drag) return
    const dt = Math.max(8, e.timeStamp - drag.last)
    drag.vx = 0.5 * drag.vx + (0.5 * e.movementX) / dt
    drag.vy = 0.5 * drag.vy + (0.5 * e.movementY) / dt
    drag.last = e.timeStamp
    move(x + e.clientX - drag.x, y + e.clientY - drag.y)
  }
  el.onpointerup = (e) => {
    if (!drag) return
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    x += dx
    y += dy
    el.classList.remove('up')
    if (name === 'poster' && Math.hypot(dx, dy) < 6 && e.timeStamp - drag.at < 500)
      window.open('https://allo.joshpuckett.me/make-a-poster', '_blank', 'noopener')
    const speed = Math.hypot(drag.vx, drag.vy)
    if (speed > 1 && e.timeStamp - drag.last < 70 && !reduced.matches) {
      const start = `translate(${x}px,${y}px)`
      x += clamp(drag.vx * 25, -65, 65)
      y += clamp(drag.vy * 25, -65, 65)
      landing = el.animate([{ transform: start }, { transform: `translate(${x}px,${y}px)` }], {
        duration: 370,
        easing: 'cubic-bezier(.16,1.47,.32,1)'
      })
    }
    move(x, y)
    drag = null
    pop(false)
  }
  el.onpointercancel = () => {
    move(x, y)
    el.classList.remove('up')
    drag = null
  }
}

function burst() {
  const key = $('.st-keys'),
    rect = key.getBoundingClientRect()
  if (reduced.matches) return
  key.animate([{ scale: 1 }, { scale: 0.86 }, { scale: 1.08 }, { scale: 1 }], 420)
  const x = rect.left + rect.width / 2,
    y = rect.top + rect.height / 2
  const radius = Math.min(innerWidth, innerHeight) * 0.75
  const tokens = '⌘ K ⌥ ⇧ ⏎ ⌫ ⌃ A l l o ⌘ K → ★ ♥ esc tab ⌘ K ⇧ ⌥ ⏎ ? ! & @ ⌘ K 0 1 ⌃ ⌫ → ⌘ K'
  tokens.split(' ').forEach((token, i) => {
    const node = document.createElement('span')
    node.textContent = token
    node.className = 'keycap'
    node.style.cssText = `left:${x}px;top:${y}px;font-size:${18 + 26 * Math.random()}px;--h:${[80, 290, 190, 105, 350][i % 5]}`
    document.body.append(node)
    const angle = Math.random() * Math.PI * 2,
      r = radius * (0.35 + Math.random() * 0.65)
    const dx = Math.cos(angle) * r,
      dy = Math.sin(angle) * r - radius * 0.15,
      turn = (Math.random() - 0.5) * 220
    node.animate(
      [
        { transform: 'scale(.3)', easing: 'cubic-bezier(.1,.8,.3,1)' },
        { transform: `translate(${dx}px,${dy}px) rotate(${turn}deg)`, offset: 0.4, easing: 'cubic-bezier(.5,0,.9,.6)' },
        {
          transform: `translate(${dx * 1.15}px,${Math.max(dy + radius * 0.9, innerHeight - y + 160)}px) rotate(${turn * 1.8}deg)`
        }
      ],
      { duration: 1500 + Math.random() * 900, delay: i * 9, fill: 'both' }
    ).onfinish = () => node.remove()
  })
  sound('drop', 0.5)
}

lettering.then(({ sticker }) => {
  const artwork = designs(sticker)
  placements.forEach(([name, x, y, angle, scale, z, bg, ink, edge], i) => {
    const holder = document.createElement('div')
    holder.className = 'st-at'
    holder.style.cssText = `left:${x}%;top:${y}%;z-index:${z}`
    const style = `--rot:${angle}deg;--s:${scale};--g:${bg};--k:${ink};--edge:${edge || 'transparent'};--rim:${(0.66 / 2.3 / scale).toFixed(4)}em;
      --period:${(5 + ((i * 1.37) % 4)).toFixed(2)}s;--phase:${(-((i * 2.3) % 7)).toFixed(2)}s;--sway:${(1 + ((i * 0.7) % 1.6)).toFixed(2)}deg;--bob:${(0.1 + ((i * 0.13) % 0.2)).toFixed(2)}em`
    holder.innerHTML = `<div class="st st-${name}" style="${style}"><div class="st-in">${artwork[name]}</div></div>`
    field.append(holder)
    movable(holder, name)
  })
  $('.st-keys').ondblclick = burst
  addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault()
      burst()
    }
  })
})
