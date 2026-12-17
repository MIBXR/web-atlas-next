import {
  $,
  coarse,
  delay,
  ease,
  html,
  makeScroller,
  moment,
  notify,
  reduced,
  request,
  state,
} from './shared.js'
import { Hero } from './graphics/hero.js'
import { Gallery } from './gallery/index.js'
import { cursor } from './interaction.js'
import { panels } from './panels.js'
import { home } from './home.js'
import { words } from './words.js'
import { overlays } from './overlays.js'
import { sound } from './audio/index.js'
import { performancePanel } from './performance.js'

gsap.registerPlugin(ScrollTrigger, CustomEase, SplitText)
gsap.ticker.lagSmoothing(0)
ScrollTrigger.config({ ignoreMobileResize: true })
const { engine } = makeScroller()
window.lenis = engine
engine.scrollTo(0, { immediate: true, force: true })
engine.stop()
engine.on('scroll', ScrollTrigger.update)
$('.skip-link').addEventListener('click', (e) => {
  e.preventDefault()
  const block = $('#content')
  engine.scrollTo(block, { immediate: true, force: true })
  block.focus({ preventScroll: true })
})

const gate = $('#preload'),
  invite = $('#invite'),
  progress = $('progress')
const hero = new Hero($('[data-hero-canvas]'))
// 字体参与就绪等待。可见数值仅累计另外三个任务的进度，每项占四分之一。
const stages = { world: 0, ground: 0, sound: 0 }
const time = { p: 0 }
let requested = false,
  launchMotion
function report() {
  const value = Math.round(25 * time.p * (stages.world + stages.ground + stages.sound))
  $('#percent').textContent = value
  const step = Math.floor(value / 10) * 10
  if (step !== progress.value) {
    progress.value = step
    $('#loading-status').textContent = step + '%'
  }
}
const track = (key) => (value) => {
  stages[key] = Math.max(stages[key], value)
  if (gate.isConnected) report()
}
function hideInvitation() {
  gsap.to(invite, { autoAlpha: 0, duration: 0.3, ease: 'power2.out', overwrite: true })
}

function launch() {
  const logo = $('#launch'),
    mark = $('.mark')
  gsap.to('.meter', { opacity: 0, ease: ease.out, duration: 0.4 })
  hideInvitation()
  const release = () => {
    moment('intro')
    hero.release().then(() => {
      gate.dataset.launching = ''
      gsap.set(mark, { autoAlpha: 0 })
    })
  }
  const tl = (launchMotion = gsap.timeline())
  if (reduced.matches) {
    gsap.set(logo, { yPercent: 0, y: 0, scale: 1 })
    release()
  } else {
    const shake = { p: 0 }
    let phase = 0,
      previous = 0
    gsap.set(logo, { transform: 'none' })
    gsap.set(logo, { yPercent: 40, scale: 0.55 })
    tl.to(shake, {
      p: 1,
      duration: 0.4,
      ease: 'none',
      onUpdate: () => {
        const p = shake.p,
          amp = p ** 5
        phase += 2 * Math.PI * (2 + 13 * p) * (p - previous) * 0.4
        previous = p
        const a = mark.offsetHeight * 0.05 * amp
        gsap.set(logo.firstElementChild, {
          x: a * Math.sin(phase),
          y: 0.7 * a * Math.sin(phase * 1.37 + 1.7),
          rotation: 2 * amp * Math.sin(phase * 0.83 + 0.4),
        })
        gsap.set(logo, { scale: 0.55 * (1 + 0.06 * amp) })
      },
    })
    tl.set(logo.firstElementChild, { x: 0, y: 0, rotation: 0 })
    tl.to(logo, { scale: 1, yPercent: 0, duration: 0.12, ease: 'power2.in' })
    tl.call(release, [], 0.504)
  }
  return Promise.all([tl, hero.released])
}

async function start() {
  cursor()
  const audio = sound()
  invite.textContent = coarse ? 'Tap to enable sound' : 'Click to enable sound'
  gate.addEventListener('click', () => {
    requested = true
    window.soundEnableRequested = true
    notify('sound-enable')
    if (launchMotion && hero.held) {
      launchMotion.pause()
      audio.wait().then(() => {
        launchMotion.resume()
      })
    }
    if (coarse) invite.textContent = 'Loading sound'
    else hideInvitation()
  })
  window.addEventListener('orchestrated:sound-loading', (e) => {
    if (requested && coarse && e.detail.progress !== null)
      invite.textContent = 'Loading sound ' + Math.round(100 * e.detail.progress) + '%'
  })
  window.addEventListener('orchestrated:sound', (e) => {
    if (e.detail.on) hideInvitation()
  })
  gsap.to('.mark', { autoAlpha: 1, duration: 0.5, ease: 'power2.out' })
  gsap.to('.meter', { autoAlpha: 1, duration: 0.5, delay: 0.1, ease: 'power2.out' })
  gsap.to(invite, { autoAlpha: 1, duration: 0.5, delay: 0.3, ease: 'power2.out' })
  const minimum = gsap.to(time, { p: 1, duration: 0.8, ease: 'none', onUpdate: report })

  const world = Promise.race([
    hero.load(track('world')),
    delay(20000).then(() => {
      if (!hero.scene) throw new Error('Scene loading timed out')
    }),
  ])
    .catch((error) => {
      console.warn(error)
      hero.fallback()
    })
    .then(() => track('world')(1))

  const [profile, work, logos, credits] = await Promise.all(
    ['profile', 'work', 'logos', 'credits'].map((k) => request('assets/' + k + '.json')),
  )
  $('#about-text').textContent = profile.introduction
  $('#services h3').textContent = profile.servicesLabel
  $('#bio').textContent = profile.background
  for (const service of profile.services) {
    const item = document.createElement('li')
    item.textContent = service
    $('#services-list').append(item)
  }
  await Promise.race([document.fonts.ready, delay(12000)])
  words()
  panels(logos)
  const gallery = new Gallery(work, engine)
  const enter = home(hero, engine)
  performancePanel(hero, gallery)
  overlays(hero, engine, credits)
  ScrollTrigger.refresh()
  await Promise.race([world, delay(8000)])
  const loadFloor = gallery.ground.load(track('ground')).catch((error) => console.warn(error))
  const loadAudio = audio.prepare(track('sound'))
  await Promise.all([
    world,
    minimum,
    Promise.race([loadFloor, delay(12000)]),
    Promise.race([loadAudio, delay(12000)]),
  ])
  track('ground')(1)
  track('sound')(1)
  await audio.wait()
  progress.setAttribute('aria-busy', 'false')
  $('#loading-status').textContent = 'Loading complete'
  await launch()
  await gsap.to(gate, { opacity: 0, duration: 0.2, ease: ease.out })
  gate.remove()
  state.loaded = true
  html.dataset.soundUi = ''
  enter()
  engine.start()
  gallery.measure()
  ScrollTrigger.refresh()
  await hero.introDone
  html.dataset.caseLoading = CaseLoading.state = hero.unavailable ? 'degraded' : 'ready'
  CaseLoading.finish()
}

start().catch((error) => {
  console.error(error)
  invite.textContent = 'Unable to load — Retry'
  gsap.set(invite, { autoAlpha: 1 })
  invite.addEventListener('click', () => location.reload(), { once: true })
})
