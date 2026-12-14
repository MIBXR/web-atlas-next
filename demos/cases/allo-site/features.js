import { $, all, clamp, motion, reduced, sound, visible } from './runtime.js'
import { sets, pairs, icons } from './samples.js'

let touched = false
const off = new Set((new URLSearchParams(location.search).get('off') || '').split(','))
const spring =
  'linear(0,.129 4%,.511 9%,.918 14%,1.196 19%,1.296 25%,1.231 30%,1.11 35%,.997 40%,.912 49%,.933 55%,.978 61%,1.019 69%,1.026 74%,1 89%,1)'
function feature([tag, label, copy, tint], index) {
  const row = document.createElement('div')
  row.className = 'lb-ss'
  row.style.setProperty('--spot', `var(--c${tint})`)
  row.innerHTML = `<div class="lb-sshead"><button class="lb-sw7" id="ss-${tag}" role="switch"><span><i>${tag.toUpperCase()}</i></span></button><label for="ss-${tag}">${label}</label></div><p class="lb-sssample"></p>`
  $('.lb-sslist').append(row)
  const button = $('button', row),
    sample = $('p', row)
  for (const part of copy.split(/(\[[^\]]*\])/)) {
    if (!part.startsWith('[')) {
      sample.append(part)
      continue
    }
    const text = part.slice(1, -1)
    for (const s of ['frac', 'clig'].includes(tag) ? [text] : [...text]) {
      const em = document.createElement('em')
      em.textContent = s
      sample.append(em)
    }
  }
  const chars = all('em', sample)
  let active = !off.has(tag),
    timers = [],
    startX,
    moved
  function apply(node, on) {
    if (tag === 'ROND') node.style.fontVariationSettings = `"ROND" ${on ? 0 : 50}`
    else node.style.fontFeatureSettings = `"${tag}" ${on ? 1 : 0}`
    if (tag === 'tnum' && /[.,]/.test(node.textContent)) node.style.width = on ? '0.5ch' : ''
    node.classList.toggle('lit', on)
  }
  function render(on, instant = false) {
    timers.forEach(clearTimeout)
    timers = []
    active = on
    button.setAttribute('aria-checked', on)
    row.classList.toggle('on', on)
    if (tag === 'ROND') sample.style.fontVariationSettings = `"ROND" ${active ? 0 : 50}`
    else sample.style.fontFeatureSettings = `"${tag}" 0`
    if (tag === 'ss05') sample.style.fontVariationSettings = '"ROND" 0'
    const pending = chars.filter((c) => instant || c.classList.contains('lit') !== on)
    if (!on) pending.reverse()
    pending.forEach((node, i) => {
      const flip = () => {
        apply(node, on)
        if (instant || reduced.matches) return
        node.getAnimations().forEach((a) => a.cancel())
        node.animate([{ transform: 'translateY(.05em) scale(.85)' }, { transform: 'none' }], {
          duration: 932,
          easing: spring
        })
      }
      if (!i || instant || reduced.matches) flip()
      else timers.push(setTimeout(flip, 66 * i))
    })
  }
  render(active, true)
  const choose = (on) => {
    touched = true
    if (active !== on) sound('switch', 0.55)
    render(on)
  }
  const progress = (e) => clamp((e.clientX - button.getBoundingClientRect().left - 27) / 15)
  button.onpointerdown = (e) => {
    if (e.button) return
    startX = e.clientX
    moved = false
    button.setPointerCapture(e.pointerId)
  }
  button.onpointermove = (e) => {
    if (startX === undefined) return
    if (Math.abs(e.clientX - startX) > 3) moved = true
    if (moved) {
      button.toggleAttribute('data-drag', true)
      button.style.setProperty('--progress', progress(e))
    }
  }
  button.onpointercancel = () => {
    startX = undefined
    button.removeAttribute('data-drag')
    button.style.removeProperty('--progress')
  }
  button.onpointerup = (e) => {
    if (moved) choose(progress(e) > 0.5)
    button.onpointercancel()
  }
  button.onclick = () => {
    if (!moved) choose(!active)
    moved = false
  }
  button.onkeydown = (e) => {
    if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault()
      choose(e.key === 'ArrowRight')
    }
  }
  if (index === 0) {
    let timeout, shown
    visible($('.lb-sshead', row), (inView) => {
      clearTimeout(timeout)
      if (shown || !inView || touched || reduced.matches) return
      timeout = setTimeout(() => {
        if (touched) return
        shown = true
        render(!active)
        setTimeout(() => {
          if (!touched) render(!active)
        }, 1200)
      }, 800)
    })
  }
}
sets.forEach(feature)

const phrases = ['Home -> Fonts -> Allo', 'Before => After', 'Left <-> Right', 'Open 9:30 -> 17:00', '(ALLO) A-Z']
const typed = $('.lb-typed')
typed.setAttribute('aria-label', phrases[0])
let phrase = 0,
  length = 0,
  rest = 0,
  erasing = false,
  timer
visible(typed, (shown) => {
  clearInterval(timer)
  typed.classList.toggle('paused', !shown)
  if (reduced.matches) {
    typed.textContent = phrases[0]
    return
  }
  if (!shown) return
  timer = setInterval(() => {
    if (rest-- > 0) return
    const text = phrases[phrase]
    length += erasing ? -2 : 1
    if (length >= text.length) {
      erasing = true
      rest = 16
    }
    if (length <= 0) {
      erasing = false
      rest = 4
      length = 0
      phrase = (phrase + 1) % phrases.length
    }
    typed.textContent = text.slice(0, length)
  }, 85)
})
for (const [name, text] of pairs) {
  const row = document.createElement('p')
  row.innerHTML = '<b></b><span class="lb-raw"></span><span class="lb-set"></span>'
  $('b', row).textContent = name
  all('span', row).forEach((el) => (el.textContent = text))
  $('.lb-pairs').append(row)
}

const grid = $('.lb-iconset')
grid.innerHTML = '<div class="lb-jumbo"><button class="lb-jbtn" aria-live="polite"></button></div>'
const pill = $('.lb-jbtn')
let current = -1
function sizePill() {
  pill.style.width = pill.lastElementChild.offsetWidth + 2 * parseFloat(getComputedStyle(pill).fontSize) + 'px'
}
function chooseIcon(index) {
  if (current === index) return
  if (current >= 0) {
    sound('tap', 0.6, (index % 5) - 2)
    const prev = pill.lastElementChild
    prev.setAttribute('aria-hidden', 'true')
    prev.classList.add('leaving')
    setTimeout(() => prev.remove(), 200)
  }
  current = index
  const [char, label, scale, left, right, offset] = icons[index]
  const symbol = `<b aria-hidden="true" style="margin:0 -${right}em 0 -${left}em;transform:translateY(${offset}em);font-size:${scale}em">${char}</b>`
  const name = `<span>${label}</span>`
  pill.insertAdjacentHTML(
    'beforeend',
    `<span class="lb-jface">${'❯⌄↑→↓↗↘⇒▾▸⋯'.includes(char) ? name + symbol : symbol + name}</span>`
  )
  sizePill()
  if (!reduced.matches)
    pill.animate([{ scale: 1 }, { scale: 0.95, offset: 0.4 }, { scale: 1.02, offset: 0.75 }, { scale: 1 }], {
      duration: 320,
      easing: 'cubic-bezier(.2,0,0,1)'
    })
  tiles.forEach((tile, i) => tile.setAttribute('aria-pressed', i === index))
}
const tiles = icons.map(([char, label, scale, , , offset], i) => {
  const btn = document.createElement('button')
  const code = 'U+' + char.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')
  btn.className = 'lb-icon'
  btn.setAttribute('aria-label', `${label} (${code})`)
  btn.innerHTML = `<b style="--k:${scale};transform:translateY(${offset}em)">${char}</b><span>${code}</span>`
  btn.onclick = () => chooseIcon(i)
  btn.onpointerenter = (e) => {
    if (e.pointerType === 'mouse') chooseIcon(i)
  }
  btn.onfocus = () => chooseIcon(i)
  grid.append(btn)
  return btn
})
chooseIcon(6)
pill.onclick = () => chooseIcon((current + 1) % icons.length)
document.fonts.ready.then(sizePill)
let phases = []
new ResizeObserver(() => {
  const size = tiles[0].getBoundingClientRect().width
  const rect = grid.getBoundingClientRect()
  phases = tiles.map((tile) => {
    const cell = tile.getBoundingClientRect()
    return 0.85 * (Math.round((cell.left - rect.left) / size) + Math.round((cell.top - rect.top) / size))
  })
  sizePill()
}).observe(grid)
motion(grid, (t) => {
  tiles.forEach((tile, i) => {
    const v = reduced.matches ? 0.625 : 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / 3.6 - (phases[i] || 0))
    tile.firstChild.style.fontVariationSettings = `"wght" ${10 * Math.round(10 + 80 * v)}, "ROND" ${5 * Math.round(20 * v)}`
  })
  return !reduced.matches
})
