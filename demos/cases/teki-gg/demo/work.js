import { $, all, arrow, clamp, mod, still, wide } from './common.js'
import { ribbon, stillImage, movie } from './ribbon.js'
import { scale } from './ruido.js'
import { bagHolder } from './bag.js'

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

export function portfolio(projects, audio) {
  const work = $('#work'),
    home = $('#home'),
    feed = $('#feed'),
    rows = $('#rows'),
    current = $('#current')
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
    current.textContent = projects[index].title
    current.animate(
      [
        { transform: 'translateY(9px)', opacity: 0.35 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: still.matches ? 0 : 280 },
    )
    for (const list of lists) {
      list.style.setProperty('--index', index)
      for (const [i, button] of [...list.children].entries()) button.ariaCurrent = String(i === index)
    }
    if (opened && performance.now() - start > 400) audio.play('notch', { pitch: scale[index], pan: 0.2 })
  }
  lists.forEach((list) => {
    for (const [i, group] of projects.entries()) {
      const button = document.createElement('button')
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
  function scroll() {
    if (!opened) return
    const y = feed.scrollTop,
      h = feed.clientHeight
    $('#chapter').classList.toggle('collapsed', y > 96)
    const bottom = clamp(1 - (feed.scrollHeight - y - h) / (0.5 * h))
    const threshold = h * (0.4 + 0.6 * bottom)
    choose(
      locked ??
        Math.max(
          0,
          groups.findLastIndex((group) => group.getBoundingClientRect().top <= threshold),
        ),
    )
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
  window.addEventListener('resize', scroll)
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
    const x = hex ? hex.x + hex.w / 2 : origin.x,
      y = hex ? hex.y + hex.h * 0.38 : origin.y
    const radius = hex ? hex.w * 0.43 : origin.size / 2
    const all = Math.hypot(innerWidth, innerHeight) * 1.4
    const path = (r) =>
      'polygon(' +
      Array.from({ length: 6 }, (_, i) => {
        const theta = (i * Math.PI) / 3
        return x + Math.cos(theta) * r + 'px ' + (y + Math.sin(theta) * r) + 'px'
      }).join(',') +
      ')'
    const frames = [
      { clipPath: path(radius), background: '#ffb500' },
      { clipPath: path(radius * 2.2), background: '#fff', offset: 0.12 },
      { clipPath: path(all), background: '#fff' },
    ]
    curtain.getAnimations().forEach((a) => a.cancel())
    curtain.animate(
      enter
        ? frames
        : [frames[2], { clipPath: path(radius * 1.15), background: '#fff', offset: 0.96 }, frames[0]],
      {
        duration: still.matches ? 240 : enter ? 880 : 720,
        delay: enter ? 30 : 0,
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
    work.hidden = false
    home.inert = true
    document.documentElement.classList.add('work-open')
    bag ??= bagHolder()
    strip ??= ribbon(projects, (item) => {
      strip.run(false)
      show(item)
    })
    feed.scrollTop = 0
    strip.reset()
    strip.run(true)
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
    scene.freeze(false)
    setTimeout(() => scene.land(), still.matches ? 210 : 630)
    audio.play('close')
    audio.play('land', { delay: 0.65 })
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
      still.matches ? 240 : 870,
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
