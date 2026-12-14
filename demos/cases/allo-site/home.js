import { $, all, reduced, theme } from './runtime.js'
import './greetings.js'
import './logo.js'
import './stickers.js'
import './specimen.js'
import './examples.js'
import './features.js'
import './tester.js'
import './download.js'

function sync() {
  $('main').dataset.mode = theme()
  document.dispatchEvent(new Event('palettechange'))
}
new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
sync()
$('.hl-get').onclick = (event) => {
  event.preventDefault()
  $('#download').scrollIntoView({ block: 'center', behavior: reduced.matches ? 'auto' : 'smooth' })
}
const title = document.title
let timer
document.addEventListener('visibilitychange', () => {
  clearTimeout(timer)
  document.title = document.hidden ? 'Allo? 👋' : 'Allo!'
  if (!document.hidden)
    timer = setTimeout(() => {
      document.title = title
    }, 2000)
})
for (const el of all('[data-pause]')) {
  new IntersectionObserver(([entry]) => el.classList.toggle('paused', !entry.isIntersecting)).observe(el)
}
