import { $, all, reduced, sound } from './runtime.js'

const characters = [...'AB9&çkĐ→fĘ5ßl?€Ω@ỡ≠x★Q7ñAllo.ğZ½wŁ⌘é3Vÿ%hḥ↵þ8JøR']
const start = characters.indexOf('A', 1)
$('.cz').dataset.pause = ''
characters.forEach((char, i) => {
  const glyph = document.createElement('s')
  glyph.textContent = char
  if (i >= start && i < start + 5) glyph.className = 'keep'
  glyph.style.animationDelay = ((i * 37) % 48) * 22 + 'ms'
  $('.cz-grid').append(glyph)
})
const install = $('.dl-cards button'),
  message = $('em', install)
let reset
install.onclick = async () => {
  try {
    await navigator.clipboard.writeText('npm i allo-font')
  } catch {
    const range = document.createRange()
    range.selectNodeContents(message)
    getSelection().removeAllRanges()
    getSelection().addRange(range)
    if (!document.execCommand('copy')) return
    getSelection().removeAllRanges()
  }
  sound('copied', 0.45)
  clearTimeout(reset)
  const show = (on) => {
    install.classList.toggle('copied', on)
    message.textContent = on ? 'Copied' : 'npm i allo-font'
    if (!reduced.matches)
      message.animate(
        [
          { opacity: 0, translate: '0 .35em', filter: 'blur(3px)' },
          { opacity: 1, translate: 'none', filter: 'none' }
        ],
        { duration: 320, easing: 'cubic-bezier(.2,0,0,1)' }
      )
  }
  show(true)
  reset = setTimeout(() => show(false), 1400)
}
for (const link of all('.dl-cards a')) link.onclick = () => sound(link.hasAttribute('download') ? 'drop' : 'tap', 0.5)
for (const el of all('footer a,.cr-sign>span')) {
  const name = el.textContent
  if (el.matches('a')) {
    el.target = '_blank'
    el.rel = 'noreferrer'
    el.setAttribute('aria-label', name)
  }
  let i = 0,
    release
  el.style.setProperty('--n', name.length)
  el.innerHTML = name
    .split(' ')
    .map((word) => {
      const markup = [...word].map((c) => `<span style="--i:${i++}">${c}</span>`).join('')
      i++
      return `<span class="word">${markup}</span>`
    })
    .join(' ')
  const words = all('.word', el)
  el.onpointerenter = el.onfocus = () => {
    clearTimeout(release)
    if (el.matches('a')) sound('tap', 0.18, Math.random() * 4 - 2)
    const widths = words.map((w) => w.getBoundingClientRect().width)
    words.forEach((word, j) => {
      word.style.width = widths[j] + 'px'
    })
  }
  el.onpointerleave = el.onblur = () => {
    release = setTimeout(() => words.forEach((word) => (word.style.width = '')), 370 + name.length * 17)
  }
}
const year = $('.cr-year button')
year.onclick = () => {
  if (year.disabled) return
  year.disabled = true
  const list = 'Hello Hola Ciao Hallo Olá Hei Aloha Salut Bonjour Merhaba Szia Hej'
    .split(' ')
    .sort(() => Math.random() - 0.5)
    .slice(0, 5)
  list.concat(String(new Date().getFullYear())).forEach((label, i) =>
    setTimeout(() => {
      year.textContent = '© ' + label
      sound('tick', 0.25, i * 1.5)
      if (i === 5) year.disabled = false
    }, 260 * i)
  )
}
