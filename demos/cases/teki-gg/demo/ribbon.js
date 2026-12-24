import * as T from 'three'
import { $, clamp, dpr, mod, still, wide } from './common.js'

// The shared cylinder is tangent to the first card. Extend its end along the
// tangent so a distant card can never roll back into the visible part.
const limit = 0.94 * Math.acos(1.05 / 1.76)
const vertex = `
  uniform vec2 viewport, size, origin;
  uniform float arc, radius, distanceToEye;
  varying vec2 local;
  void main(){
    local=uv;
    float s=arc+position.x*size.x;
    float theta=s/radius;
    float a=clamp(theta,-${limit},${limit});
    float tail=theta-a;
    float x=radius*(sin(a)+tail*cos(a));
    float z=radius*(cos(a)-1.-tail*sin(a));
    float k=distanceToEye/(distanceToEye-z);
    vec2 point=vec2(origin.x+x*k,(origin.y+position.y*size.y)*k);
    gl_Position=vec4(2.*point/viewport-vec2(1.,0.),0.,1.);
  }`
const fragment = `
  uniform sampler2D photo;
  uniform vec2 size, offset;
  uniform float inset, corner, ready, rounding;
  varying vec2 local;
  float border(vec2 position,vec2 halfSize,float radius){
    vec2 q=abs(position)-halfSize+radius;
    vec2 n=max(q,0.);
    return pow(pow(n.x,2.6)+pow(n.y,2.6),1./2.6)+min(max(q.x,q.y),0.)-radius;
  }
  void main(){
    vec2 p=(local-.5)*size;
    float edge=border(p,size*.5,rounding);
    float aa=max(fwidth(edge),.6);
    float opacity=1.-smoothstep(-aa,0.,edge);
    vec2 point=(local-.5-vec2(offset.x,-offset.y))/inset+.5;
    vec3 c=mix(vec3(.97647,.97647,.98431),texture2D(photo,point).rgb,ready);
    if(inset<1.){
      float inner=border(p,size*.5*inset,corner*inset*min(size.x,size.y));
      c=mix(c,vec3(1.),smoothstep(-.7,.7,inner));
    }
    c*=1.-.05*smoothstep(-2.,-.8,edge);
    gl_FragColor=vec4(c,opacity);
  }`

export const movie = (item) => 'assets/work/videos/' + item.slug + '.mp4'
export const stillImage = (item) => item.image || 'assets/work/posters/' + item.slug + '.webp'

function project(s, row) {
  const theta = s / row.radius
  const a = clamp(theta, -limit, limit),
    extra = theta - a
  const x = row.radius * (Math.sin(a) + extra * Math.cos(a))
  const z = row.radius * (Math.cos(a) - 1 - extra * Math.sin(a))
  const k = row.distance / (row.distance - z)
  return { x: row.origin + x * k, k }
}

function dragRow(row, open) {
  const el = row.element
  let drag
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
    row.dragging = false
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
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(dpr())
  const scene = new T.Scene(),
    camera = new T.Camera()
  const plane = new T.PlaneGeometry(1, 1, 64, 1),
    loader = new T.TextureLoader()
  const cache = new Map(),
    pool = []
  let width,
    height,
    previous = 0,
    frame = 0,
    running = false
  const rows = projects.map(({ items }, i) => {
    const row = { items, element: $('#row-' + i), offset: 0, velocity: 0, visible: [], links: new Map() }
    for (const item of items.filter((it) => it.with)) {
      const badge = document.createElement('a')
      badge.textContent = '@'
      badge.className = 'credit'
      badge.dataset.name = item.with
      badge.ariaLabel = 'Made with @' + item.with + ', on X'
      badge.target = '_blank'
      badge.rel = 'noopener noreferrer'
      badge.href = 'https://x.com/' + item.with
      row.element.append(badge)
      row.links.set(item, badge)
    }
    dragRow(row, open)
    return row
  })
  function media(item, visible) {
    if (!cache.has(item)) {
      const poster = loader.load(stillImage(item))
      poster.anisotropy = 4
      cache.set(item, { poster })
    }
    const data = cache.get(item)
    data.seen = performance.now()
    if (!visible || item.image) return data.poster
    if (!data.video) {
      const el = document.createElement('video')
      el.loop = true
      el.muted = true
      el.playsInline = true
      el.src = movie(item)
      data.video = el
      data.texture = new T.VideoTexture(el)
    }
    if (data.video.paused && !data.pending && !data.unavailable) {
      data.pending = data.video
        .play()
        .catch((e) => {
          if (e.name !== 'AbortError') data.unavailable = true
        })
        .finally(() => (data.pending = null))
    }
    data.playing = true
    return data.video.readyState >= 2 ? data.texture : data.poster
  }
  function resize() {
    width = feed.clientWidth
    height = feed.clientHeight
    renderer.setSize(width, height, false)
    const left = parseFloat(getComputedStyle($('#projects header')).paddingLeft)
    for (const row of rows) {
      const h = row.element.offsetHeight
      row.h = h
      row.widths = row.items.map((it) => (it.width * h) / it.height)
      row.length = 0
      row.starts = row.widths.map((w) => {
        const value = row.length
        row.length += w + 20
        return value
      })
      row.origin = left + row.widths[0] / 2
      const span = Math.max(row.origin, width - row.origin, 1.2 * row.widths[0])
      row.radius = 2.1 * span
      row.distance = 1.42 * span
    }
  }
  function newCard() {
    const uniforms = Object.fromEntries(
      [
        'viewport',
        'size',
        'origin',
        'arc',
        'radius',
        'distanceToEye',
        'photo',
        'inset',
        'offset',
        'corner',
        'ready',
        'rounding',
      ].map((key) => [key, { value: null }]),
    )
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
    const dt = Math.min(0.06, (now - previous) / 1000)
    previous = now
    for (const entry of cache.values()) entry.playing = false
    let used = 0,
      played = 0
    for (const row of rows) {
      row.advance(now, dt)
      const { h, origin, radius, distance, offset, length, items } = row
      const top = row.element.getBoundingClientRect().top
      row.visible = []
      for (const badge of row.links.values()) badge.hidden = true
      if (top > height + 130 || top + h < -130 || !length) continue
      const y = height / 2 - top - h / 2
      const cycle = Math.max(0, Math.floor(offset / length) - 1)
      for (let pass = cycle; pass <= cycle + 2; pass++) {
        for (let i = 0; i < items.length; i++) {
          const item = items[i],
            w = row.widths[i]
          const start = pass * length + row.starts[i] - offset - row.widths[0] / 2
          const left = project(start, row),
            right = project(start + w, row)
          if (right.x < 0 || left.x > width) continue
          const card = pool[used] || newCard()
          card.visible = true
          used++
          const visible =
            (!still.matches || item === row.hover) &&
            top < height &&
            top + h > 0 &&
            (wide.matches || played < 4)
          const texture = media(item, visible)
          if (!item.image && visible) played++
          const values = {
            viewport: [width, height],
            size: [w, h],
            origin: [origin, y],
            arc: start + w / 2,
            radius,
            distanceToEye: distance,
            photo: texture,
            offset: [item.offset?.x || 0, item.offset?.y || 0],
            corner: item.contain?.radius ?? 0,
            rounding: wide.matches ? 24 : 18,
            inset: item.contain?.scale ?? 1,
            ready: texture.image ? 1 : 0,
          }
          for (const [k, v] of Object.entries(values)) card.material.uniforms[k].value = v
          row.visible.push({ item, left: left.x, right: right.x })
          const credit = row.links.get(item)
          if (credit) {
            credit.hidden = false
            credit.style.left = right.x - 14 + 'px'
            credit.style.top = height / 2 - (y - h / 2) * right.k - top - 14 + 'px'
          }
        }
      }
    }
    for (let i = used; i < pool.length; i++) pool[i].visible = false
    for (const [item, data] of cache) {
      if (data.video && !data.playing && !data.video.paused) data.video.pause()
      if (now - data.seen > 12000) {
        data.poster.dispose()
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
    if (active) {
      resize()
      frame = requestAnimationFrame(paint)
    } else for (const data of cache.values()) data.video?.pause()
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
      for (const row of rows) {
        row.offset = 0
        row.snap = null
        row.velocity = 0
      }
    },
  }
}
