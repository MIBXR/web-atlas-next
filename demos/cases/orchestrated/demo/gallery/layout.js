import { $, asset, clamp } from '../shared.js'

const formats = {
  landscape: [16 / 9, 1920, 1080],
  portrait: [0.8, 1536, 1920],
  tall: [0.6, 1152, 1920],
}

// 每组为起止网格线与纵向偏移量。成对排版时按整行切换方向。
const rows = {
  LL: [[[1, 9, 0]], [[5, 13, 0]]],
  VL: [
    [
      [1, 5, 10],
      [6, 13, 0],
    ],
    [
      [2, 5, 0],
      [6, 12, 12],
    ],
  ],
  LV: [
    [
      [1, 8, 0],
      [9, 13, 12],
    ],
    [
      [2, 9, 8],
      [10, 13, 0],
    ],
  ],
  VV: [
    [
      [2, 6, 0],
      [8, 12, 14],
    ],
    [
      [1, 5, 12],
      [7, 11, 0],
    ],
  ],
  V: [[[3, 7, 0]], [[8, 12, 0]]],
  text: [[[2, 8, 0]], [[6, 12, 0]]],
}

export function arrange(items, start = 0) {
  const slots = []
  const orientation = (item) => (!item || item.type === 'text' ? '' : item.format === 'landscape' ? 'L' : 'V')
  for (let row = 0; slots.length < items.length; row++) {
    const at = slots.length
    const name = orientation(items[at])
    const code = name ? name + orientation(items[at + 1]) : 'text'
    const line = (rows[code] ?? rows.LL)[(start + row) % 2]
    line.forEach(([first, last, shift], i) => {
      const media = items[at + i]
      const tall = media.format === 'tall'
      if (tall && last - first > 3) {
        if (line.length > 1 ? i === 0 : first - 1 < 13 - last) last--
        else first++
      }
      const depth = clamp((6 - last + first - Number(tall)) / 3, -0.5, 1)
      slots.push({ row: row + 1, first, last, shift, depth, media })
    })
  }
  return slots
}

export function featured(work) {
  return work.featured.items.map((entry) => {
    if (!entry.case) return entry
    const index = work.items.findIndex((item) => item.id === entry.case)
    const detail = work.items[index]
    const media = detail.images.find((m) => m.src === entry.src)
    return { ...media, index, client: detail.client, label: entry.label || detail.title }
  })
}

export function heading(parent, data, primary) {
  const header = document.createElement('header')
  const tag = primary ? 'h3' : 'h2'
  header.className = 'case-title'
  if (primary) header.dataset.caseHeader = ''
  header.innerHTML = `<span data-client></span><${tag} data-title></${tag}><p data-description></p>`
  const [client, title, description] = header.children
  client.textContent = data.client
  title.textContent = data.title
  description.textContent = data.description
  parent.prepend(header)
  return header
}

const control = `<button class="video-toggle" type="button">
  <span data-video-ring aria-hidden="true">
    <svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="22.75" pathLength="1"/></svg>
    <span class="pause-symbol"></span>
    <svg class="play-symbol" viewBox="0 0 12 14"><path d="M1.5 1.3v11.4c0 .5.5.8.9.5l9-5.7c.4-.3.4-.8 0-1.1l-9-5.7c-.4-.3-.9 0-.9.6Z"/></svg>
  </span></button>`
const action = `<div data-frame-action="inside"><button class="pill" type="button" aria-haspopup="dialog">
  <span data-glass-surface><span data-glass-content><span data-glass-label>View case</span>
  <svg data-glass-icon viewBox="0 0 10 10" aria-hidden="true"><path d="M1 5h8M5 1v8"/></svg></span></span>
  </button></div>`

export function appendSlot(container, slot, index, primary) {
  const { media: m, first, last, row, shift, depth } = slot
  const text = m.type === 'text'
  const block = document.createElement(text ? 'div' : 'figure')
  block.style.cssText = `--first:${first};--last:${last};--row:${row};--shift:${shift}`
  container.append(block)
  if (text) {
    block.dataset.caseText = ''
    for (const line of m.text.split(/\n\n/)) {
      const p = document.createElement('p')
      p.textContent = line
      block.append(p)
    }
    return
  }
  const [ratio, width, height] = formats[m.format]
  block.style.setProperty('--ratio', ratio)
  block.dataset.format = m.format
  if (primary) block.dataset.featureIndex = index
  const video = m.type === 'video'
  const name = (primary ? 'f-' : 'case-') + index
  const caption = primary ? [m.client, m.label].filter(Boolean).join(' — ') : m.caption
  block.innerHTML = `<div data-frame data-depth="${depth}"><div data-inner>
    ${video ? '<video muted playsinline loop preload="none" aria-hidden="true"></video><img data-video-poster alt="">' + control : '<img loading="lazy">'}
  </div>${m.index !== undefined ? action : ''}</div>${caption ? '<figcaption data-caption></figcaption>' : ''}`
  const img = $('img', block)
  img.decoding = 'async'
  img.crossOrigin = 'anonymous'
  img.width = width
  img.height = height
  img.alt = video ? '' : m.alt
  img.src = asset(video ? m.poster : m.src)
  if (video) {
    const v = $('video', block)
    v.muted = true
    v.crossOrigin = 'anonymous'
    v.setAttribute('aria-label', m.alt)
    v.width = width
    v.height = height
    v.src = asset(m.src)
    if (m.srcMobile) v.dataset.srcMobile = asset(m.srcMobile)
    $('.video-toggle', block).dataset.videoToggle = name
    $('[data-video-ring]', block).dataset.videoRing = name
  }
  if (caption) $('figcaption', block).textContent = caption
  if (m.index !== undefined) $('[aria-haspopup]', block).setAttribute('aria-label', 'View case: ' + m.label)
  return $('[data-frame]', block)
}
