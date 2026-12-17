import { $, clamp, coarse, ease, query, reduced, smallVideo, state } from '../shared.js'

function choose(video) {
  if (video.dataset.srcChosen !== undefined) return
  if (video.dataset.srcMobile && (smallVideo() || innerWidth < 768)) video.src = video.dataset.srcMobile
  video.dataset.srcChosen = ''
}

export function focusVideo(cards, height, current) {
  if (!coarse || query.has('nofocusvideo') || state.lite || reduced.matches) return null
  let best = -Infinity,
    target = null
  for (const card of cards) {
    if (!card.player) continue
    const { y, h } = card.rect
    const amount = (Math.min(height, y + h) - Math.max(y, 0)) / Math.min(h, height)
    const distance = Math.abs(y + h / 2 - height / 2) / height
    const rank = amount - distance + (card === current ? 0.15 : 0)
    if (amount >= 0.6 && rank > best) {
      best = rank
      target = card
    }
  }
  return target
}

export class Player {
  constructor(frame, signal, dirty) {
    this.frame = frame
    this.video = $('video', frame)
    this.poster = $('[data-video-poster]', frame)
    this.ring = $('[data-video-ring]', frame)
    this.button = $('[data-video-toggle]', frame)
    this.control = { visible: 0, scale: 1, left: 0, right: 0, top: 0, play: 1, mix: 1 }
    this.dirty = dirty
    this.hover = false
    this.tapped = false
    this.focused = false
    this.started = false
    this.flags = {}
    this.sync = () => this.refresh()
    const { video, button } = this
    const watch = (el, type, cb) => el.addEventListener(type, cb, { signal })
    watch(video, 'playing', () => {
      this.started = true
      this.refresh()
    })
    watch(video, 'play', this.sync)
    watch(video, 'pause', this.sync)
    watch(video, 'seeked', dirty)
    watch(frame, 'pointerenter', (e) => {
      if (e.pointerType === 'mouse') {
        this.hover = true
        this.refresh()
      }
    })
    watch(frame, 'pointerleave', () => {
      this.hover = false
      this.refresh()
    })
    watch(button, 'focus', () => {
      this.focused = button.matches(':focus-visible')
      this.refresh()
    })
    watch(button, 'blur', () => {
      this.focused = false
      this.refresh()
    })
    watch(button, 'click', (e) => {
      e.preventDefault()
      if (video.paused) {
        video.dataset.user = 'playing'
        video.dataset.userAt = performance.now()
        choose(video)
        video.play().catch(() => {
          video.dataset.user = 'paused'
          this.refresh()
        })
      } else {
        video.dataset.user = 'paused'
        video.pause()
      }
    })
    watch(frame, 'click', () => {
      if (!coarse) return
      this.tapped = true
      clearTimeout(this.timer)
      this.timer = setTimeout(() => {
        this.tapped = false
        this.refresh()
      }, 1600)
      this.refresh()
    })
    watch(window, 'orchestrated:quality', this.sync)
    watch(document, 'visibilitychange', () => {
      if (document.hidden) video.pause()
    })
    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(this.timer)
        gsap.killTweensOf(this.control)
        video.pause()
        video.removeAttribute('src')
        video.load()
      },
      { once: true },
    )
    this.refresh(true)
  }

  frameNumber() {
    const t = this.video.currentTime
    const total = this.video.getVideoPlaybackQuality?.().totalVideoFrames
    if (!this.fps && total !== undefined) {
      if (!this.sample || t < this.sample.time) this.sample = { time: t, total }
      const period = t - this.sample.time
      if (period >= 1 && total > this.sample.total) {
        const measured = (total - this.sample.total) / period
        this.fps = [24, 25, 30, 50, 60].reduce(
          (best, rate) => (Math.abs(rate - measured) < Math.abs(best - measured) ? rate : best),
          60,
        )
      }
    }
    return Math.floor(t * (this.fps || 60) + 0.001)
  }

  refresh(initial = false) {
    const { video, button, flags, control } = this
    const paused = video.paused
    button.setAttribute(
      'aria-label',
      (paused ? 'Play' : 'Pause') + ' video: ' + video.getAttribute('aria-label'),
    )
    const show =
      reduced.matches || state.lite || this.hover || this.focused || (coarse && (this.tapped || paused))
    const bars = show && !paused,
      poster = !this.started || (paused && reduced.matches)
    const quick = initial || reduced.matches
    const to = (values, duration, curve, delay = 0) => {
      if (quick) gsap.set(control, { ...values, overwrite: 'auto' })
      else
        gsap.to(control, { ...values, duration, ease: curve, delay, overwrite: 'auto', onUpdate: this.dirty })
    }
    const wasVisible = control.left > 0.01 || control.right > 0.01
    if (flags.poster !== poster) to({ mix: +poster }, 0.6, 'power1.inOut')
    if (flags.show !== show || reduced.matches) {
      to(
        { visible: +show, scale: show && !reduced.matches ? 1.16 : 1 },
        show ? 0.6 : 0.4,
        show ? ease.out : 'power2.out',
      )
    }
    if (flags.bars !== bars) {
      gsap.killTweensOf(control, 'left,right')
      control.top = +!bars
      if (bars) control.left = control.right = 0
      const wait = bars && control.play > 0.01 ? 0.32 : 0
      for (const [name, extra] of [
        ['left', 0],
        ['right', 0.06],
      ]) {
        to({ [name]: +bars }, bars ? 0.45 : 0.28, bars ? ease.out : 'power2.in', wait + extra)
      }
    }
    if (flags.paused !== paused) {
      gsap.killTweensOf(control, 'play')
      to(
        { play: +paused },
        paused ? 0.45 : 0.2,
        paused ? ease.out : 'power2.in',
        paused ? (wasVisible ? 0.46 : 0.12) : 0,
      )
    }
    this.flags = { show, bars, poster, paused }
    this.dirty()
  }

  update(visible, near, focused, fast, dom, settle) {
    const { video, control, button, ring } = this
    if (coarse && !near && video.dataset.user === 'playing') delete video.dataset.user
    const auto = !reduced.matches && (!coarse || query.has('autoplay') || focused)
    const enabled = video.dataset.user === 'playing' || (video.dataset.user !== 'paused' && auto)
    const running = visible && !document.hidden && enabled
    const defer = coarse && fast
    if (near && enabled && !defer && video.preload === 'none') {
      choose(video)
      video.preload = 'auto'
    }
    if (running && !defer && video.paused && !video.error) video.play().catch(() => {})
    if (!running && !video.paused) video.pause()
    button.style.visibility = visible ? 'visible' : 'hidden'
    ring.style.display = dom ? '' : 'none'
    this.progress = video.duration ? clamp(video.currentTime / video.duration) : 0
    if (dom) {
      this.poster.style.opacity = control.mix
      ring.style.opacity = control.visible * settle
      ring.style.scale = control.scale
      $('circle', ring).style.strokeDashoffset = 1 - this.progress
      $('.pause-symbol', ring).style.opacity = control.left
      $('.play-symbol', ring).style.opacity = control.play
    } else this.poster.style.opacity = ''
  }
}
