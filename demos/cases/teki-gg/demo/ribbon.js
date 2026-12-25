import * as T from 'three'
import { $, bezier, clamp, dpr, mod, still, wide } from './common.js'

// Cylinder projection matching original 43910 (02nfp9i0i6dc9.js):
// - Cached rowTop layout (zero per-frame getBoundingClientRect reflow -> locked 60fps scroll!)
// - Staggered per-row horizontal cylinder roll-in (rollOf: 1500ms along [0.22, 0.9, 0.3, 1])
// - Smooth squircle border + crisp inner 5% hairline + contained icon squircle mask (iconMask)
// - 950ms open video decode gate + 120ms play stagger + requestVideoFrameCallback uploads
// - Full 2D perspective affine matrix for collaborator @ credit badges curving along the cylinder

const limit = 0.94 * Math.acos(1.05 / 1.76)
const rollEase = bezier(0.22, 0.9, 0.3, 1)

const vertex = `
  uniform vec2 viewport, size, origin;
  uniform float arc, radius, distanceToEye;
  varying vec2 local;
  void main(){
    local = uv;
    float s = arc + position.x * size.x;
    float theta = s / radius;
    float a = clamp(theta, -${limit}, ${limit});
    float tail = theta - a;
    float x = radius * (sin(a) + tail * cos(a));
    float z = radius * (cos(a) - 1.0 - tail * sin(a));
    float k = distanceToEye / (distanceToEye - z);
    vec2 point = vec2(origin.x + x * k, (origin.y + position.y * size.y) * k);
    gl_Position = vec4(2.0 * point / viewport - vec2(1.0, 0.0), 0.0, 1.0);
  }`

const fragment = `
  uniform sampler2D photo;
  uniform vec2 size, offset;
  uniform float inset, corner, ready, rounding, alpha;
  varying vec2 local;

  float squircle(vec2 pos, vec2 halfSize, float radius){
    vec2 q = abs(pos) - halfSize + radius;
    vec2 n = max(q, 0.0);
    // Superellipse n=2.8 approximates Figma smoothing 0.6 cleanly at every pixel scale
    return pow(pow(n.x, 2.8) + pow(n.y, 2.8), 1.0 / 2.8) + min(max(q.x, q.y), 0.0) - radius;
  }

  void main(){
    vec2 p = (local - 0.5) * size;
    float edge = squircle(p, size * 0.5, rounding);
    float aa = max(fwidth(edge), 0.65);
    float opacity = (1.0 - smoothstep(-aa, 0.0, edge)) * alpha;
    if (opacity <= 0.002) discard;

    vec2 point = (local - 0.5 - vec2(offset.x, -offset.y)) / inset + 0.5;
    vec3 col = mix(vec3(0.97647, 0.97647, 0.98431), texture2D(photo, point).rgb, ready);
    if (inset < 0.999) {
      float inner = squircle(p, size * 0.5 * inset, corner * inset * min(size.x, size.y));
      float innerBorder = smoothstep(-1.6, -0.5, inner) * (1.0 - smoothstep(-0.5, 0.6, inner));
      col = mix(col, vec3(1.0), smoothstep(-0.65, 0.65, inner));
      col *= 1.0 - 0.06 * innerBorder;
    }
    // Crisp subtle 5% hairline inside outer squircle edge
    col *= 1.0 - 0.055 * smoothstep(-2.0, -0.7, edge);
    gl_FragColor = vec4(col, opacity);
  }`

export const movie = (item) => 'assets/work/videos/' + item.slug + '.mp4'
export const stillImage = (item) => item.image || 'assets/work/posters/' + item.slug + '.webp'

function projectPt(s, yLocal, row, originY, halfH) {
  const theta = s / row.radius
  const a = clamp(theta, -limit, limit)
  const extra = theta - a
  const x = row.radius * (Math.sin(a) + extra * Math.cos(a))
  const z = row.radius * (Math.cos(a) - 1 - extra * Math.sin(a))
  const k = row.distance / (row.distance - z)
  return {
    x: row.origin + x * k,
    y: halfH - (originY + yLocal) * k,
    k,
  }
}

function dragRow(row, open) {
  const el = row.element
  let drag = null
  function itemAt(x) {
    return row.visible.find((card) => card.left <= x && card.right >= x)?.item
  }
  el.addEventListener(
    'wheel',
    (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && !e.shiftKey) return
      const by = e.deltaX || e.deltaY
      if (!by) return
      e.preventDefault()
      row.snap = null
      row.velocity = 0
      row.offset = Math.max(0, row.offset + by)
    },
    { passive: false },
  )
  el.onpointerdown = (e) => {
    if (e.button !== 0 || e.target.closest('a')) return
    drag = {
      start: e.clientX,
      y: e.clientY,
      x: e.clientX,
      offset: row.offset,
      time: e.timeStamp,
      moved: false,
    }
    row.snap = null
    row.velocity = 0
    el.setPointerCapture(e.pointerId)
  }
  el.onpointermove = (e) => {
    row.hover = itemAt(e.clientX)
    if (!drag) return
    const dx = drag.start - e.clientX,
      dy = drag.y - e.clientY
    if (!drag.moved && Math.hypot(dx, dy) < 6) return
    if (!drag.moved && Math.abs(dy) > Math.abs(dx)) {
      drag = null
      return
    }
    drag.moved = true
    row.velocity = ((drag.x - e.clientX) * 1000) / Math.max(1, e.timeStamp - drag.time)
    row.offset = Math.max(0, drag.offset + dx)
    drag.x = e.clientX
    drag.time = e.timeStamp
  }
  el.onpointerleave = () => {
    row.hover = null
  }
  el.onpointercancel = () => {
    drag = null
    row.velocity = 0
  }
  el.onpointerup = (e) => {
    if (!drag) return
    if (!drag.moved) {
      const item = itemAt(e.clientX)
      if (item) open(item)
    } else {
      if (e.timeStamp - drag.time > 80 || still.matches) row.velocity = 0
      if (e.pointerType === 'touch') {
        const target = Math.max(0, row.offset + row.velocity / 5.2)
        const cycle = Math.floor(target / row.length) * row.length
        const starts = [...row.starts, row.length].map((value) => value + cycle)
        let to = starts.reduce((a, b) => (Math.abs(a - target) < Math.abs(b - target) ? a : b))
        if (Math.abs(row.velocity) > 250 && (to - row.offset) * row.velocity <= 0) {
          const i = starts.indexOf(to)
          to = starts[clamp(i + Math.sign(row.velocity), 0, starts.length - 1)]
        }
        row.snap = { to, from: row.offset, time: performance.now(), speed: row.velocity }
        row.velocity = 0
      }
    }
    drag = null
  }
  el.onkeydown = (e) => {
    const i = row.starts.findLastIndex((start) => start <= mod(row.offset, row.length) + 1)
    if (e.key === 'Enter') open(row.items[i])
    if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault()
      const j = i + (e.key === 'ArrowLeft' ? -1 : 1)
      const to =
        Math.floor(row.offset / row.length) * row.length +
        (row.starts[j] ?? (j < 0 ? row.starts.at(-1) - row.length : row.length))
      row.snap = { to: Math.max(0, to), from: row.offset, time: performance.now(), speed: 0 }
    }
  }
  row.advance = (now, dt) => {
    if (drag) return
    if (row.snap) {
      const { from, time, to, speed } = row.snap,
        t = (now - time) / 1000
      const diff = (from - to + (speed + 11 * (from - to)) * t) * Math.exp(-11 * t)
      if (still.matches || (t > 0.2 && Math.abs(diff) < 0.3)) {
        row.snap = null
        row.offset = to
      } else row.offset = Math.max(0, to + diff)
    } else if (Math.abs(row.velocity) > 20) {
      row.offset = Math.max(0, row.offset + row.velocity * dt)
      row.velocity *= Math.exp(-dt * 5.2)
    }
  }
}

export function ribbon(projects, open) {
  const canvas = $('#ribbon'),
    feed = $('#feed')
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
  renderer.debug.checkShaderErrors = false
  renderer.setPixelRatio(dpr())
  const scene = new T.Scene(),
    camera = new T.Camera()
  const plane = new T.PlaneGeometry(1, 1, 64, 1)
  const cache = new Map(),
    pool = []
  let width = 1,
    height = 1,
    previous = 0,
    frame = 0,
    running = false,
    openedAt = 0,
    lastPlayStart = 0,
    lastScrollTop = 0,
    lastScrollAt = 0

  const rows = projects.map(({ items }, i) => {
    const row = {
      items,
      element: $('#row-' + i),
      offset: 0,
      velocity: 0,
      visible: [],
      links: new Map(),
      rowTop: 0,
      h: 240,
      widths: [],
      starts: [],
      length: 0,
      origin: 0,
      radius: 1000,
      distance: 1000,
    }
    for (const item of items.filter((it) => it.with)) {
      const badge = document.createElement('a')
      badge.className = 'credit'
      badge.ariaLabel = 'Made with @' + item.with + ', on X'
      badge.target = '_blank'
      badge.rel = 'noopener noreferrer'
      badge.href = 'https://x.com/' + item.with
      // Smooth grid-template-columns expansion (matches original credit pill in 02nfp9i0i6dc9.js)
      badge.innerHTML =
        '<span class="cr-pre"><span>SO&nbsp;</span></span><span class="cr-at">@</span><span class="cr-name"><span>' +
        item.with +
        '</span></span>'
      badge.hidden = true
      row.element.append(badge)
      row.links.set(item, badge)
    }
    dragRow(row, open)
    return row
  })

  // Decode poster WebPs off-main-thread via createImageBitmap to prevent scroll texSubImage2D stalls
  function loadPoster(url, entry) {
    const tex = new T.Texture()
    tex.colorSpace = T.SRGBColorSpace
    tex.generateMipmaps = false
    tex.minFilter = T.LinearFilter
    tex.magFilter = T.LinearFilter
    entry.poster = tex
    fetch(url)
      .then((r) => r.blob())
      .then((b) => createImageBitmap(b, { imageOrientation: 'flipY' }))
      .then((bmp) => {
        if (!cache.has(entry.item)) {
          bmp.close()
          return
        }
        tex.image = bmp
        tex.needsUpdate = true
      })
      .catch(() => {})
    return tex
  }

  function media(item, visible, now, fastScrolling) {
    if (!cache.has(item)) {
      const entry = { item, poster: null, hasFrame: false }
      cache.set(item, entry)
      loadPoster(stillImage(item), entry)
    }
    const data = cache.get(item)
    data.seen = now
    if (!visible || item.image) return data.poster

    // Gate video playback for 950ms during work-open animation & avoid spinning up new decoders while scrolling fast
    const canPlayNow = now - openedAt > 950 && !fastScrolling
    if (!data.video) {
      if (!canPlayNow) return data.poster
      const el = document.createElement('video')
      el.loop = true
      el.muted = true
      el.playsInline = true
      el.preload = 'auto'
      el.src = movie(item)
      data.video = el
      const tex = new T.VideoTexture(el)
      tex.colorSpace = T.SRGBColorSpace
      tex.minFilter = T.LinearFilter
      tex.magFilter = T.LinearFilter
      tex.generateMipmaps = false
      data.texture = tex
      if ('requestVideoFrameCallback' in el) {
        el.requestVideoFrameCallback(() => {
          data.hasFrame = true
        })
      }
    }

    if (canPlayNow && data.video.paused && !data.pending && !data.unavailable && now - lastPlayStart >= 140) {
      lastPlayStart = now
      data.pending = data.video
        .play()
        .catch((e) => {
          if (e.name !== 'AbortError') data.unavailable = true
        })
        .finally(() => {
          data.pending = null
        })
    }
    data.playing = true
    if (
      data.video.readyState >= 2 &&
      data.video.videoWidth > 0 &&
      (data.hasFrame || data.video.currentTime > 0.02)
    ) {
      return data.texture
    }
    return data.poster
  }

  // Cache rowTop relative to #feed once on resize (zero per-frame getBoundingClientRect!)
  function resize() {
    width = feed.clientWidth || 1
    height = feed.clientHeight || 1
    renderer.setPixelRatio(dpr())
    renderer.setSize(width, height, false)
    const feedTop = feed.getBoundingClientRect().top
    const scrollY = feed.scrollTop
    const left = parseFloat(getComputedStyle($('#projects header')).paddingLeft) || 24
    for (const row of rows) {
      const rect = row.element.getBoundingClientRect()
      row.rowTop = rect.top - feedTop + scrollY
      const h = rect.height || row.element.offsetHeight || 220
      row.h = h
      row.widths = row.items.map((it) => (it.width * h) / it.height)
      row.length = 0
      row.starts = row.widths.map((w) => {
        const value = row.length
        row.length += w + 20
        return value
      })
      row.origin = left + (row.widths[0] || 0) / 2
      const span = Math.max(row.origin, width - row.origin, 1.2 * (row.widths[0] || 200))
      row.radius = 2.1 * span
      row.distance = 1.42 * span
    }
  }

  function newCard() {
    const uniforms = {
      viewport: { value: new T.Vector2(1, 1) },
      size: { value: new T.Vector2(1, 1) },
      origin: { value: new T.Vector2(0, 0) },
      arc: { value: 0 },
      radius: { value: 1000 },
      distanceToEye: { value: 1000 },
      photo: { value: null },
      inset: { value: 1 },
      offset: { value: new T.Vector2(0, 0) },
      corner: { value: 0 },
      ready: { value: 0 },
      rounding: { value: 24 },
      alpha: { value: 1 },
    }
    const card = new T.Mesh(
      plane,
      new T.ShaderMaterial({
        uniforms,
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      }),
    )
    card.frustumCulled = false
    pool.push(card)
    scene.add(card)
    return card
  }

  function paint(now) {
    frame = 0
    if (!running || document.hidden) return
    const dt = previous ? Math.min(0.06, (now - previous) / 1000) : 0.016
    previous = now
    const scrollY = feed.scrollTop
    if (Math.abs(scrollY - lastScrollTop) > 2) {
      lastScrollTop = scrollY
      lastScrollAt = now
    }
    const fastScrolling = now - lastScrollAt < 160
    const halfH = height / 2
    const sinceOpen = (now - openedAt) / 1000
    const roundingVal = wide.matches ? 24 : 18
    const maxVideos = wide.matches ? 5 : 3

    for (const entry of cache.values()) entry.playing = false
    let used = 0,
      played = 0

    for (let rIdx = 0; rIdx < rows.length; rIdx++) {
      const row = rows[rIdx]
      row.advance(now, dt)
      const { h, origin, radius, distance, offset, length, items } = row
      const top = row.rowTop - scrollY
      row.visible.length = 0
      for (const badge of row.links.values()) {
        if (!badge.hidden) badge.hidden = true
      }
      if (top > height + 140 || top + h < -140 || !length) continue

      // Staggered per-row horizontal cylinder roll-in on work open (rollOf in original 43910)
      let rollShift = 0
      let rowAlpha = 1
      if (!still.matches && sinceOpen < 2.2) {
        const stagger = 0.04 + 0.15 * clamp(top / Math.max(height, 1), 0, 1.4)
        const u = clamp((sinceOpen - stagger) / 1.45)
        const ease = rollEase(u)
        rollShift = (1 - ease) * (width + 180)
        rowAlpha = clamp(u * 4.5)
      }

      const y = halfH - top - h / 2
      const effOffset = offset - rollShift
      const cycle = Math.max(0, Math.floor(Math.max(0, offset) / length) - 1)

      for (let pass = cycle; pass <= cycle + 2; pass++) {
        for (let i = 0; i < items.length; i++) {
          const item = items[i],
            w = row.widths[i]
          const start = pass * length + row.starts[i] - effOffset - row.widths[0] / 2
          const leftPt = projectPt(start, 0, row, y, halfH)
          const rightPt = projectPt(start + w, 0, row, y, halfH)
          if (rightPt.x < -10 || leftPt.x > width + 10) continue

          const card = pool[used] || newCard()
          card.visible = true
          used++

          const visible =
            (!still.matches || item === row.hover) &&
            top < height &&
            top + h > 0 &&
            played < maxVideos
          const texture = media(item, visible, now, fastScrolling)
          if (!item.image && visible) played++

          const u = card.material.uniforms
          u.viewport.value.set(width, height)
          u.size.value.set(w, h)
          u.origin.value.set(origin, y)
          u.arc.value = start + w / 2
          u.radius.value = radius
          u.distanceToEye.value = distance
          u.photo.value = texture
          u.offset.value.set(item.offset?.x || 0, item.offset?.y || 0)
          u.corner.value = item.contain?.radius ?? 0
          u.rounding.value = roundingVal
          u.inset.value = item.contain?.scale ?? 1
          u.ready.value = texture.image ? 1 : 0
          u.alpha.value = rowAlpha

          row.visible.push({ item, left: leftPt.x, right: rightPt.x })

          // Perspective-curved 2D affine matrix transform for collaborator @ credit badge
          const credit = row.links.get(item)
          if (credit) {
            const sAnchor = start + w - 14
            const yAnchor = -h / 2 + 14
            const p0 = projectPt(sAnchor, yAnchor, row, y, halfH)
            const px = projectPt(sAnchor + 1, yAnchor, row, y, halfH)
            const py = projectPt(sAnchor, yAnchor - 1, row, y, halfH)
            const a = px.x - p0.x,
              b = px.y - p0.y
            const c = py.x - p0.x,
              d = py.y - p0.y
            const tx = p0.x
            const ty = p0.y - top
            credit.hidden = false
            credit.style.opacity = rowAlpha.toFixed(3)
            credit.style.transform = `matrix(${a.toFixed(4)},${b.toFixed(4)},${c.toFixed(4)},${d.toFixed(4)},${tx.toFixed(1)},${ty.toFixed(1)}) translate(-100%,-100%)`
          }
        }
      }
    }

    for (let i = used; i < pool.length; i++) pool[i].visible = false
    for (const [item, data] of cache) {
      if (data.video && !data.playing && !data.video.paused) data.video.pause()
      if (now - data.seen > 15000) {
        data.poster?.image?.close?.()
        data.poster?.dispose()
        data.texture?.dispose()
        cache.delete(item)
      }
    }
    renderer.render(scene, camera)
    frame = requestAnimationFrame(paint)
  }

  function run(active) {
    running = active
    cancelAnimationFrame(frame)
    previous = 0
    if (active) {
      resize()
      frame = requestAnimationFrame(paint)
    } else {
      for (const data of cache.values()) data.video?.pause()
    }
  }

  new ResizeObserver(() => {
    if (running) resize()
  }).observe(feed)
  document.addEventListener('visibilitychange', () => {
    if (running) run(true)
  })

  return {
    run,
    reset() {
      openedAt = performance.now()
      lastPlayStart = 0
      for (const row of rows) {
        row.offset = 0
        row.snap = null
        row.velocity = 0
      }
    },
  }
}
