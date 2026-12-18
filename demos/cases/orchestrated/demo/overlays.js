import { $, $$, clamp, compact, ease, html, notify, smallVideo, state } from './shared.js'
import { trap } from './interaction.js'

const time = (seconds) => {
  const v = Math.ceil(Math.max(seconds, 0))
  return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`
}

function player(layer, signal) {
  const film = $('video', layer),
    stage = $('.player', layer)
  const controls = $('.transport', layer),
    seek = $('.track', layer),
    timer = $('.remaining', layer)
  const volume = $('.volume', layer)
  let blocked = false,
    dragging = false,
    idle
  const listen = (node, name, fn) => node.addEventListener(name, fn, { signal })
  const toggle = () => {
    if (blocked) film.muted = false
    else if (film.paused) film.play().catch(() => {})
    else film.pause()
  }
  const wake = () => {
    controls.removeAttribute('data-idle')
    clearTimeout(idle)
    idle = setTimeout(() => {
      if (!film.paused && !blocked) controls.dataset.idle = ''
    }, 3000)
  }
  const setTime = (t) => {
    if (film.duration) film.currentTime = clamp(t, 0, film.duration)
  }
  const position = (x) => {
    const r = seek.getBoundingClientRect()
    setTime(((x - r.x) / r.width) * film.duration)
  }
  const end = () => {
    dragging = false
    delete controls.dataset.scrubbing
  }
  listen(seek, 'pointerdown', (e) => {
    seek.setPointerCapture(e.pointerId)
    controls.dataset.scrubbing = ''
    dragging = true
    position(e.clientX)
  })
  listen(seek, 'pointermove', (e) => {
    if (dragging) position(e.clientX)
  })
  listen(seek, 'pointerup', end)
  listen(seek, 'pointercancel', end)
  listen(film, 'click', toggle)
  listen(volume, 'click', () => {
    film.muted = !film.muted
  })
  listen(film, 'volumechange', () => {
    if (!film.muted) blocked = false
    volume.setAttribute('aria-label', film.muted ? 'Unmute' : 'Mute')
  })
  for (const event of ['play', 'pause'])
    listen(film, event, () => {
      stage.toggleAttribute('data-paused', film.paused)
      wake()
    })
  for (const key of ['pointermove', 'pointerdown', 'keydown']) listen(window, key, wake)
  listen(window, 'keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    if (e.key.toLowerCase() === 'm') film.muted = !film.muted
    if (e.key === ' ' && !e.target.closest?.('button')) {
      e.preventDefault()
      toggle()
    }
    const t = film.currentTime
    const keys = { ArrowLeft: t - 5, ArrowRight: t + 5 }
    if (e.target === seek)
      Object.assign(keys, { ArrowDown: t - 5, ArrowUp: t + 5, Home: 0, End: film.duration })
    if (Object.hasOwn(keys, e.key)) {
      e.preventDefault()
      setTime(keys[e.key])
    }
  })
  listen($('[aria-label="Full screen"]', layer), 'click', async () => {
    if (!document.fullscreenEnabled) return film.webkitEnterFullscreen?.()
    film.controls = true
    try {
      await film.requestFullscreen()
    } catch {
      film.controls = false
      film.webkitEnterFullscreen?.()
    }
  })
  listen(document, 'fullscreenchange', () => {
    if (document.fullscreenElement !== film) film.controls = false
  })
  const refresh = () => {
    if (!film.duration) return
    controls.style.setProperty('--progress', film.currentTime / film.duration)
    const left = time(film.duration - film.currentTime)
    if (timer.textContent === left) return
    timer.textContent = left
    seek.setAttribute('aria-valuemax', Math.round(film.duration))
    seek.setAttribute('aria-valuenow', Math.round(film.currentTime))
    seek.setAttribute('aria-valuetext', `${time(film.currentTime)} of ${time(film.duration)}`)
  }
  gsap.ticker.add(refresh)
  const done = () => {
    clearTimeout(idle)
    gsap.ticker.remove(refresh)
    film.pause()
    film.removeAttribute('src')
    film.load()
  }
  film.src = compact || smallVideo() ? 'assets/video/showreel_mobile.mp4' : 'assets/video/showreel.mp4'
  film.play().catch((error) => {
    if (error.name === 'NotAllowedError' && film.isConnected) {
      blocked = true
      film.muted = true
      film.play().catch(() => (stage.dataset.paused = ''))
    }
  })
  wake()
  return done
}

export function overlays(hero, engine, credits) {
  const thanks = $('#thanks')
  const logo = $('[data-logo-hit]')
  function show(name) {
    if (state.modal || !state.loaded) return
    const isReel = name === 'reel'
    state.modal = name
    const signals = new AbortController()
    const { signal } = signals
    const layer = $('#' + name).content.firstElementChild.cloneNode(true)
    const close = $('#dismiss').content.firstElementChild.cloneNode(true)
    layer.prepend(close)
    document.body.append(layer)
    let closing = false
    const started = performance.now()
    engine.stop()
    if (scrollY > 0) {
      if (isReel)
        engine.scrollTo(0, {
          force: true,
          duration: 1.1,
          easing: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - 4 * (1 - t) ** 3),
        })
      else
        gsap.delayedCall(0.4, () => {
          if (closing) return
          const value = { p: state.scroll }
          engine.scrollTo(0, { force: true, immediate: true })
          gsap.to(value, {
            p: 0,
            duration: 0.8,
            ease: 'power2.out',
            onUpdate: () => {
              state.scroll = value.p
              hero.container.style.opacity = 1 - value.p
            },
          })
        })
    }
    let disposeMedia
    const content = $('[data-content]', layer)
    const enter = gsap.timeline()
    if (isReel) {
      html.dataset.reelOpen = ''
      disposeMedia = player(layer, signal)
      enter.to(['main', '#masthead'], { autoAlpha: 0, duration: 0.5 }, 0)
      enter.from($('.scrim', layer), { opacity: 0, duration: 0.8, ease: 'power2.out' }, 0)
      enter.from(content, { y: '100vh', duration: 0.8, ease: ease.out }, 0)
      enter.to(state, { reel: 1, duration: 0.8, ease: ease.out }, 0)
    } else {
      hero.motion?.setCredits(true)
      const h = $('h2', content),
        p = $('p', content)
      h.textContent = credits.title
      credits.names.forEach((name, i) => {
        const entry = document.createElement('span')
        entry.className = 'name'
        entry.textContent = name + (i < credits.names.length - 1 ? ',' : '')
        if (i) p.append(' ')
        p.append(entry)
      })
      const split = new SplitText([h, p], {
        type: 'lines,chars',
        linesClass: 'splitLine',
        charsClass: 'credit-char',
        aria: 'none',
      })
      enter.to(thanks, { autoAlpha: 0, duration: 0.6, ease: ease.out }, 0.5)
      enter.from(split.lines, { opacity: 0, y: 60, duration: 1.1, stagger: 0.04, ease: ease.copy }, 1)
      enter.to(content, { '--halo': 1, duration: 1, ease: 'power2.out' }, 1)
      enter.from(close, { y: 60, autoAlpha: 0, duration: 1.1, ease: ease.copy }, 0.2)
      content.addEventListener(
        'mousemove',
        (e) => {
          for (const letter of split.chars) {
            const r = letter.getBoundingClientRect()
            const d = Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2)
            if (d > 100) continue
            const c = Math.round(127 + 1.28 * d)
            gsap.killTweensOf(letter)
            gsap.fromTo(
              letter,
              { color: `rgb(${c},${c},${c})` },
              { color: '#fff', duration: 1.2, delay: 0.3, ease: ease.out },
            )
          }
        },
        { signal },
      )
    }
    const returnFocus = () => {
      if (state.modal || (document.activeElement !== document.body && !layer.contains(document.activeElement)))
        return
      const target = isReel ? logo : thanks
      target.focus({ preventScroll: true })
    }
    const restore = () => {
      disposeMedia?.()
      layer.remove()
    }
    const quit = () => {
      if (closing) return
      closing = true
      enter.kill()
      signals.abort()
      layer.style.pointerEvents = 'none'
      state.modal = null
      notify('modal', null)
      const leave = gsap.timeline({ onComplete: restore })
      if (isReel) {
        delete html.dataset.reelOpen
        engine.start()
        leave.to($('video', layer), { volume: 0, duration: 26 / 30, ease: 'power2.out' }, 0)
        leave.to(close, { opacity: 0, duration: 0.15 }, 0)
        leave.to($('.scrim', layer), { opacity: 0, duration: 0.3, ease: 'power2.out' }, 0)
        leave.to(content, { y: '100vh', duration: 26 / 30, ease: ease.out }, 0)
        leave.to(state, { reel: 0, duration: 26 / 30, ease: ease.out, overwrite: 'auto' }, 0)
        leave.to(['main', '#masthead'], { autoAlpha: 1, duration: 0.5, overwrite: 'auto' }, 0)
        leave.call(returnFocus, [], 0.05)
      } else {
        hero.motion?.setCredits(false)
        leave.to(content, { '--halo': 0, duration: 0.45, ease: 'power2.in' }, 0)
        leave.to(
          $$('.splitLine', content),
          { opacity: 0, y: -24, duration: 0.4, ease: 'power2.in', stagger: 0.06 },
          0,
        )
        leave.to(close, { opacity: 0, y: 20, duration: 0.35, ease: 'power2.in' }, 0)
        leave.to(layer, { autoAlpha: 0, duration: 0.3 }, '-=0.15')
        gsap.fromTo(
          thanks,
          { y: 15, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            delay: 1,
            duration: 1.1,
            ease: ease.copy,
            overwrite: true,
            onStart: () => requestAnimationFrame(returnFocus),
          },
        )
        const release = () => {
          if (!hero.motion?.move || hero.unavailable || state.modal) {
            if (!state.modal) engine.start()
            gsap.ticker.remove(release)
          }
        }
        gsap.ticker.add(release)
      }
    }
    close.addEventListener('click', quit, { signal })
    window.addEventListener(
      'click',
      (e) => {
        if (performance.now() - started > 300 && !e.target.closest('[data-content],[data-sound-slot]')) quit()
      },
      { signal },
    )
    layer.setAttribute('aria-label', isReel ? 'Reel' : 'Credits')
    trap(layer, quit, signal, null)
    notify('modal', name)
  }
  thanks.addEventListener('click', () => show('credits'))
  logo.addEventListener('click', () => show('reel'))
}
