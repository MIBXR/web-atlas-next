import { $, all, arrow, clamp, mod, still, wide } from './common.js'
import { ribbon, stillImage, movie } from './ribbon.js'
import { scale } from './ruido.js'
import { bagHolder } from './bag.js'
import { checker } from './intro.js'

function viewer(items, audio, restore) {
  const dialog = $('#viewer'),
    figure = $('#viewer figure')
  const [close, previous, next] = dialog.querySelectorAll('button')
  let index = 0,
    x
  function show(item) {
    index = items.indexOf(item)
    const media = document.createElement(item.image ? 'img' : 'video')
    if (item.image) {
      media.alt = item.title
      media.src = stillImage(item)
    } else {
      media.poster = stillImage(item)
      media.controls = true
      media.playsInline = true
      media.autoplay = true
      media.src = movie(item)
    }
    const caption = document.createElement('figcaption')
    caption.textContent = [item.title, item.category, item.year].join(' · ')
    figure.replaceChildren(media, caption)
    if (!dialog.open) {
      dialog.showModal()
      audio.play('open')
    } else audio.play('notch')
  }
  const step = (delta) => show(items[mod(index + delta, items.length)])
  previous.onclick = () => step(-1)
  next.onclick = () => step(1)
  close.onclick = () => dialog.close()
  dialog.onclose = () => {
    figure.replaceChildren()
    restore()
    audio.play('close')
  }
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close()
  }
  dialog.onkeydown = (e) => {
    if (e.key === 'ArrowRight') step(1)
    if (e.key === 'ArrowLeft') step(-1)
    if (e.key === 'Escape') e.stopPropagation()
  }
  dialog.ontouchstart = (e) => {
    x = e.touches[0].clientX
  }
  dialog.ontouchend = (e) => {
    const dx = e.changedTouches[0].clientX - x
    if (Math.abs(dx) > 80) step(-Math.sign(dx))
  }
  return show
}

export function portfolio(projects, audio, hooks = {}) {
  const work = $('#work'),
    home = $('#home'),
    feed = $('#feed'),
    rows = $('#rows'),
    current = $('#current')

  // Right-panel subtle barrel-distorted WorkChecker behind the 3D briefcase & index (matches orig WorkChecker)
  const workChecker = document.createElement('canvas')
  workChecker.id = 'work-checker'
  workChecker.setAttribute('aria-hidden', 'true')
  $('#bloom').after(workChecker)

  const paintWorkChecker = (state) => {
    if (!wide.matches || work.hidden) return
    const originX = workChecker.clientWidth * 0.72
    const originY = workChecker.clientHeight * 0.5
    checker(workChecker, {
      x: state?.x ?? 0,
      y: state?.y ?? 0,
      scale: state?.scale ?? 1,
      originX,
      originY,
      color1: '#f9f9fb',
      color2: '#ffffff',
    })
  }
  new ResizeObserver(() => paintWorkChecker(null)).observe(workChecker)

  const groups = projects.map(({ title, blurb, items, mention }, index) => {
    const section = document.createElement('section')
    section.dataset.workClient = title
    section.dataset.workCount = items.length
    const text = mention
      ? blurb.replace(
          mention.name,
          '<a class="mention" target="_blank" rel="noopener noreferrer" href="' +
            mention.href +
            '">' +
            mention.name +
            arrow +
            '</a>',
        )
      : blurb
    section.innerHTML =
      '<div class="info"><h2 data-selectable>' +
      title +
      '</h2><p data-selectable>' +
      text +
      '</p></div>' +
      '<div class="row" id="row-' +
      index +
      '" role="group" aria-label="' +
      title +
      '" tabindex="0"></div>'
    section.style.setProperty('--delay', 0.24 + 0.08 * Math.min(3, index) + 's')
    rows.append(section)
    return section
  })

  // Mobile sticky header rolling slot-machine title mask (matches orig WorkHeader q())
  current.innerHTML =
    '<span class="title-reel"><span class="reel-strip">' +
    projects.map((p) => '<span>' + p.title + '</span>').join('') +
    '</span></span><svg class="chev" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  const reelStrip = current.querySelector('.reel-strip')

  const show = viewer(
    projects.flatMap((p) => p.items),
    audio,
    () => strip.run(true),
  )

  let strip,
    bag,
    origin,
    scene,
    active = -1,
    locked = null,
    opened = false,
    start = 0,
    timer,
    originFocus

  const lists = all('#work nav')

  function menu(flag) {
    current.ariaExpanded = String(flag)
    $('#chapter').classList.toggle('expanded', flag)
  }
  current.onclick = () => menu(current.ariaExpanded !== 'true')

  function choose(index) {
    if (index === active) return
    active = index
    if (reelStrip) reelStrip.style.transform = `translate3d(0,${-index * 36}px,0)`
    for (const list of lists) {
      list.style.setProperty('--index', String(index))
      for (const [i, button] of [...list.children].entries()) button.ariaCurrent = String(i === index)
    }
    if (opened && performance.now() - start > 400) audio.play('notch', { pitch: scale[index], pan: 0.2 })
  }

  lists.forEach((list) => {
    for (const [i, group] of projects.entries()) {
      const button = document.createElement('button')
      button.style.setProperty('--i', String(i))
      button.innerHTML = '<span>' + group.title + '</span><span>' + group.items.length + '</span>'
      button.onclick = () => {
        menu(false)
        locked = i
        choose(i)
        const top = groups[i].getBoundingClientRect().top + feed.scrollTop
        feed.scrollTo({
          top: i ? top - (wide.matches ? 86 : 80) : 0,
          behavior: still.matches ? 'instant' : 'smooth',
        })
      }
      list.append(button)
    }
  })

  // Cache group offsets relative to #feed for scroll tracking (zero layout thrashing!)
  let groupTops = []
  function measureGroups() {
    const base = feed.getBoundingClientRect().top - feed.scrollTop
    groupTops = groups.map((g) => g.getBoundingClientRect().top - base)
  }
  new ResizeObserver(measureGroups).observe(rows)

  function scroll() {
    if (!opened) return
    const y = feed.scrollTop,
      h = feed.clientHeight
    $('#chapter').classList.toggle('collapsed', y > 96)
    const bottom = clamp(1 - (feed.scrollHeight - y - h) / (0.5 * h))
    const threshold = y + h * (0.4 + 0.6 * bottom)
    if (!groupTops.length) measureGroups()
    let idx = 0
    for (let i = groupTops.length - 1; i >= 0; i--) {
      if (groupTops[i] <= threshold) {
        idx = i
        break
      }
    }
    choose(locked ?? idx)
  }

  for (const type of ['pointerdown', 'keydown', 'touchstart', 'wheel'])
    feed.addEventListener(
      type,
      () => {
        locked = null
      },
      { passive: true },
    )
  feed.addEventListener('scroll', scroll, { passive: true })
  window.addEventListener('resize', () => {
    measureGroups()
    scroll()
  })
  work.addEventListener(
    'wheel',
    (e) => {
      if (e.target.closest('aside,#bag,nav')) {
        e.preventDefault()
        locked = null
        feed.scrollTop += e.deltaY
      }
    },
    { passive: false },
  )
  work.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('#chapter')) menu(false)
  })

  const curtain = $('#bloom')
  function bloom(enter) {
    const hex = origin.hex
    const x = hex ? (hex.cx ?? hex.x + hex.w / 2) : origin.x
    const y = hex ? (hex.cy ?? hex.y + hex.h * 0.38) : origin.y
    const radius = hex ? hex.w * 0.44 : origin.size / 2
    const allDist = Math.hypot(innerWidth, innerHeight) * 1.4
    // Match exact flat-top hexagon orientation of the workAhead traffic sign
    const path = (r) =>
      'polygon(' +
      Array.from({ length: 6 }, (_, i) => {
        const theta = (i * Math.PI) / 3
        return (x + Math.cos(theta) * r).toFixed(1) + 'px ' + (y + Math.sin(theta) * r).toFixed(1) + 'px'
      }).join(',') +
      ')'
    const frames = [
      { clipPath: path(radius), background: '#ffb900' },
      { clipPath: path(radius * 2.15), background: '#f9f9fb', offset: 0.14 },
      { clipPath: path(allDist), background: '#f9f9fb' },
    ]
    curtain.getAnimations().forEach((a) => a.cancel())
    curtain.animate(
      enter
        ? frames
        : [frames[2], { clipPath: path(radius * 1.15), background: '#f9f9fb', offset: 0.94 }, frames[0]],
      {
        duration: still.matches ? 240 : enter ? 880 : 700,
        delay: enter ? 20 : 0,
        easing: enter ? 'cubic-bezier(.32,.72,0,1)' : 'cubic-bezier(.4,0,.2,1)',
        fill: 'both',
      },
    )
  }

  function open(point, model) {
    if (opened) return
    opened = true
    locked = null
    origin = point
    scene = model
    start = performance.now()
    originFocus = document.activeElement?.matches(':focus-visible') ? document.activeElement : null
    getSelection().removeAllRanges()
    scene.dismiss()
    scene.detach()
    hooks.onOpen?.()
    work.hidden = false
    home.inert = true
    document.documentElement.classList.add('work-open')
    bag ??= bagHolder({ onClose: close, onChecker: paintWorkChecker })
    strip ??= ribbon(projects, (item) => {
      strip.run(false)
      show(item)
    })
    feed.scrollTop = 0
    measureGroups()
    strip.reset()
    strip.run(true)
    paintWorkChecker(null)
    choose(0)
    scroll()
    feed.focus({ preventScroll: true })
    bag(origin, true)
    bloom(true)
    work.classList.add('show')
    audio.play('open')
    clearTimeout(timer)
    timer = setTimeout(() => scene.freeze(true), still.matches ? 240 : 720)
  }

  function close() {
    if (!opened || $('#viewer').open) return
    getSelection().removeAllRanges()
    clearTimeout(timer)
    menu(false)
    opened = false
    locked = null
    // Re-measure live sign position on close in case window resized while work was open
    if (!origin.away && scene.measureWorkOrigin) {
      origin = scene.measureWorkOrigin()
    }
    scene.freeze(false)
    hooks.onClose?.()
    setTimeout(() => scene.land(), still.matches ? 210 : 600)
    audio.play('close')
    audio.play('land', { delay: 0.62 })
    work.classList.remove('show')
    bag(origin, false)
    bloom(false)
    timer = setTimeout(
      () => {
        strip.run(false)
        work.hidden = true
        home.inert = false
        document.documentElement.classList.remove('work-open')
        originFocus?.focus({ preventScroll: true })
      },
      still.matches ? 240 : 820,
    )
  }

  for (const back of all('.back')) back.onclick = close
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !opened) return
    if (current.ariaExpanded === 'true') menu(false)
    else close()
  })
  return { open }
}
