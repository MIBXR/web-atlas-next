import {
  $,
  anchored,
  approach,
  clamp,
  coarse,
  damp,
  fitViewport,
  html,
  reduced,
  smooth,
  state,
  still,
} from '../shared.js'
import { context, bind, program, pass, screen, grid, texture, putImage } from '../graphics/gl.js'
import { magnet } from '../interaction.js'
import { Cloth, hit } from './cloth.js'
import { vertex, fragment, sheen } from './paper.js'
import { focusVideo, Player } from './video.js'
import { decode, dimensions, upload } from './images.js'

function actionTexture(gl, card, dpr) {
  const label = $('[data-glass-label]', card.action)
  const size = label.getBoundingClientRect()
  const content = $('[data-glass-content]', card.action)
  const w = content.getBoundingClientRect().width,
    h = content.offsetHeight
  if (!w) return
  const font = getComputedStyle(label)
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(w * dpr)
  canvas.height = Math.ceil(h * dpr)
  const ctx = canvas.getContext('2d')
  ctx.scale(canvas.width / w, canvas.height / h)
  ctx.fillStyle = ctx.strokeStyle = '#fff'
  ctx.font = `${font.fontWeight} ${font.fontSize} ${font.fontFamily}`
  ctx.letterSpacing = font.letterSpacing
  ctx.fillText(label.textContent.toUpperCase(), 0, (h + ctx.measureText('H').actualBoundingBoxAscent) / 2)
  ctx.lineCap = 'round'
  ctx.lineWidth = 1.4
  const cx = size.width + 17,
    cy = h / 2
  ctx.beginPath()
  ctx.moveTo(cx - 4, cy)
  ctx.lineTo(cx + 4, cy)
  ctx.moveTo(cx, cy - 4)
  ctx.lineTo(cx, cy + 4)
  ctx.stroke()
  card.label ??= texture(gl)
  putImage(gl, card.label, canvas)
  card.textSize = [w, h]
}

function controls(card, wide, dt) {
  let disc = [0, 1, 0, 0],
    pill = [0, 0, 0, 1],
    extras = {}
  if (card.player) {
    const { control: c, progress } = card.player
    const offset = wide ? 44 : 34
    const p = card.pull
    disc = [c.visible, c.scale, progress, c.play]
    extras.bars = [c.left, c.right, c.top]
    extras.ring = [card.w - offset, offset, 22.75 * (wide ? 1 : 40 / 48)]
    extras.pull = p ? [p.x, -p.y, p.dx, -p.dy] : [0, 0, 0, 0]
  }
  if (card.action && card.label) {
    const m = card.drag
    const visible = !state.modal && !card.roll && !card.frame.parentNode.hasAttribute('data-case-morphing')
    card.opaque = approach(card.opaque, +visible, dt / 0.3)
    card.hover = approach(card.hover, +m.over, dt / 0.15)
    card.shine = approach(card.shine, +m.over, dt / 0.35)
    const [w, h] = card.textSize
    const gap = wide ? 20 : 14,
      pad = wide ? 28 : 20,
      height = wide ? 48 : 40
    const x = gap + m.x,
      y = gap - m.y
    pill = [card.roll ? 0 : card.opaque, card.hover, card.shine, m.scale]
    extras.box = [x + pad + w / 2, y + height / 2, pad + w / 2, height / 2]
    extras.letters = [x + pad + m.dx, y + (height - h) / 2 - m.dy, w, h]
    extras.spot = [x + (m.sx ?? 0), y + height - (m.sy ?? 0)]
    extras.rotation = 0
  }
  return { disc, pill, ...extras }
}

export class GalleryCanvas {
  constructor(canvas, panel = null) {
    this.canvas = canvas
    this.panel = panel
    this.items = []
    this.dim = 0
    this.width = 1
    this.height = 1
    this.waiting = new Set()
    this.phase = this.activity = this.speed = this.pull = 0
    this.fx = +!still()
    this.pointer = { inside: false, x: -10000, y: -10000 }
    this.abort = new AbortController()
    this.dirty = () => {
      this.changed = true
    }
    const options = { passive: true, signal: this.abort.signal }
    try {
      const gl = (this.gl = context(canvas, true, true))
      this.sheet = program(gl, vertex, fragment)
      this.light = program(gl, screen, sheen)
      this.normal = grid(gl, 24, 48)
      this.folded = grid(gl, 24, 48, 'down')
      this.blank = texture(gl)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
    } catch (error) {
      console.warn(error)
      this.gl = null
    }
    canvas.addEventListener(
      'webglcontextlost',
      () => {
        this.gl = null
        canvas.style.visibility = 'hidden'
        for (const card of this.items) delete card.inner.dataset.gl
      },
      options,
    )
    window.addEventListener(
      'pointermove',
      (e) => {
        if (this.paused || e.pointerType !== 'mouse') return
        this.pointer = { inside: true, x: e.clientX, y: e.clientY }
      },
      options,
    )
    const leave = () => {
      this.pointer.inside = false
    }
    html.addEventListener('mouseleave', leave, options)
    window.addEventListener('blur', leave, options)
    window.addEventListener(
      'pointerdown',
      (e) => {
        if (e.pointerType !== 'mouse' && !this.paused) this.down = e
      },
      options,
    )
    window.addEventListener(
      'pointerup',
      (e) => {
        const down = this.down
        this.down = null
        if (
          !down ||
          e.pointerId !== down.pointerId ||
          e.timeStamp - down.timeStamp > 400 ||
          this.paused ||
          still()
        )
          return
        if (Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) > 10) return
        for (const card of this.items) {
          const { u, v, inside } = hit(card.rect, e.clientX, e.clientY, 0)
          if (inside && (card.image || card.movie)) {
            this.simulation(card)?.poke(u, v)
            this.dirty()
            break
          }
        }
      },
      options,
    )
    window.addEventListener(
      'orchestrated:quality',
      () => {
        gsap.to(this, {
          fx: +!still(),
          duration: reduced.matches ? 0 : 0.5,
          ease: 'power2.inOut',
          onUpdate: this.dirty,
          overwrite: 'auto',
        })
      },
      options,
    )
    this.measure()
  }

  register(frame) {
    const {
      gl,
      abort: { signal },
    } = this
    const inner = $('[data-inner]', frame)
    const card = {
      frame,
      inner,
      img: $('img', inner),
      depth: Number(frame.dataset.depth),
      action: $('[data-frame-action]', frame),
      caption: $('[data-caption]', frame.parentNode),
      rect: {},
      effects: 1,
      opaque: 1,
      hover: 0,
      shine: 0,
      xf: { alpha: 1, y: 0, kick: 0 },
      preferDOM: !window.createImageBitmap,
    }
    if (card.action) {
      card.drag = magnet($('button', card.action), signal, { dirty: this.dirty, off: () => !!state.modal })
    }
    if ($('video', inner)) {
      card.player = new Player(frame, signal, this.dirty)
      const { button } = card.player
      card.pull = magnet(button, signal, {
        surface: button,
        virtual: true,
        glass: false,
        dirty: this.dirty,
        off: () => !!card.roll || this.paused || (state.modal === 'case' && !this.panel),
      })
    }
    if (gl) {
      inner.dataset.gl = ''
      const ready = async () => {
        await card.img.decode().catch(() => {})
        if (!signal.aborted && card.img.naturalWidth) this.waiting.add(card)
      }
      if (card.img.complete && card.img.naturalWidth) ready()
      else card.img.addEventListener('load', ready, { once: true, signal })
      card.img.addEventListener(
        'error',
        () => {
          delete inner.dataset.gl
        },
        { signal },
      )
    }
    this.items.push(card)
    return card
  }

  measure() {
    const { width, height, extra, pad } = fitViewport()
    this.width = width
    this.height = height
    this.wide = innerWidth >= 768
    this.ratio = Math.min(2, devicePixelRatio)
    this.layered = this.wide
    this.overscan = coarse && !anchored && !this.panel ? Math.round(0.25 * height) : 0
    this.mapHeight = height + pad
    this.hiddenEdge = extra
    const total = this.mapHeight + 2 * this.overscan
    const { canvas } = this
    if (coarse && !this.panel) {
      canvas.style.position = 'absolute'
      canvas.style.width = width + 'px'
      canvas.style.height = total + 'px'
      this.originY = canvas.parentElement.getBoundingClientRect().top + scrollY
    }
    const w = Math.round(width * this.ratio),
      h = Math.round(total * this.ratio)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    for (const card of this.items) {
      const bounds = card.frame.getBoundingClientRect()
      card.top = bounds.top + (this.panel ? this.panel.scrollTop + this.pullDistance : scrollY)
      card.left = bounds.left
      card.w = bounds.width
      card.h = bounds.height
      if (card.action && this.gl) actionTexture(this.gl, card, this.ratio)
      if (
        card.image &&
        card.uploadWidth < card.img.naturalWidth &&
        dimensions(card, this.ratio).width > card.uploadWidth * 1.2
      )
        this.waiting.add(card)
      if (card.cloth) this.drop(card)
      this.place(card, this.panel ? this.panel.scrollTop : scrollY)
    }
    this.dirty()
  }

  get pullDistance() {
    return reduced.matches || !this.panel ? 0 : this.panel.clientHeight * 0.12 * this.pull
  }

  place(card, y) {
    const { height: h, fx } = this
    const top = card.top - y
    const lift = 0.32 * h * clamp((top / h - 0.2) / 0.8) ** 3
    const parallax = this.layered ? 0.255 * card.depth * (top + (card.h - h) / 2) : 0
    const dy = (lift + parallax) * fx
    const r = card.rect
    r.x = card.left - scrollX
    r.y = top + dy + card.xf.y
    r.w = card.w
    r.h = card.h
    const margin = r.h * 0.09 * 1.45 + 40
    card.near = r.y < h * 2 && r.y + r.h > -h
    card.visible = r.y < h + margin && r.y + r.h > -margin
    card.draw = r.y < h + margin + this.overscan + this.mapHeight - h && r.y + r.h > -margin - this.overscan
    const settle = 1 - smooth(0.55, 1, (r.y + r.h) / h) ** 3 * fx
    card.settle = settle
    const offset = `translate3d(0,${dy.toFixed(1)}px,0)`
    if (card.visible) card.inner.style.transform = offset
    if (!card.visible && (top > h + margin || top + card.h < -margin)) return
    if (card.caption) {
      card.caption.style.transform = `translate3d(0,${(dy + card.xf.y).toFixed(1)}px,0)`
      card.caption.style.opacity = settle * card.xf.alpha
    }
    if (card.action) {
      card.action.style.transform = offset
      card.action.style.visibility = card.xf.alpha < 0.01 ? 'hidden' : ''
    }
  }

  simulation(card) {
    if (!card.cloth && this.gl && this.items.filter((o) => o.cloth).length < 4)
      card.cloth = new Cloth(this.gl, card.w / card.h)
    return card.cloth
  }

  drop(card) {
    card.cloth?.dispose()
    card.cloth = null
    this.dirty()
  }

  stepCloth(card, dt) {
    const r = card.rect,
      p = this.pointer
    if (still() || card.roll) {
      if (card.cloth) this.drop(card)
      return
    }
    const { u, v, inside } = hit(r, p.x, p.y)
    const active = p.inside && inside && card.xf.alpha > 0.5 && r.y < this.height && r.y + r.h > 0
    if (active && (card.image || card.movie)) this.simulation(card)
    if (!card.cloth) return
    card.cloth.advance(dt, u, v, active)
    this.dirty()
    if (!active && card.cloth.energy < 0.00002) this.drop(card)
  }

  put(card) {
    const start = performance.now()
    upload(this.gl, card, this.ratio)
    this.uploads = (this.uploads || 0) + 1
    this.slowest = Math.max(this.slowest || 0, performance.now() - start)
    this.dirty()
  }

  async prepare(card) {
    const { signal } = this.abort
    card.decoding = true
    try {
      const image = await decode(card, this.ratio, signal)
      if (signal.aborted || card.evicted || !this.gl) {
        image.close()
        return
      }
      card.bitmap = image
    } catch {
      if (signal.aborted || card.evicted) return
      card.preferDOM = true
    } finally {
      card.decoding = false
    }
    this.waiting.add(card)
  }

  // 优先上传离视口最近的一张。已经离场又被迅速滚回的图片走同步路径。
  updateImages(y, h) {
    const distance = (card) => Math.max(0, card.top - y - h, y - card.top - card.h) / h
    let next = null,
      nearest = Infinity
    for (const card of this.items) {
      const away = distance(card)
      if (away > 3 && !card.roll && (!card.player || card.player.video.paused)) {
        if (
          !card.evicted &&
          (card.image || card.movie || card.bitmap || this.waiting.has(card) || card.decoding)
        )
          this.release(card)
        continue
      }
      if (card.evicted && card.img.naturalWidth && away < 1.5 && !card.decoding) {
        if (away < 0.3) {
          this.waiting.delete(card)
          this.put(card)
          continue
        }
        this.waiting.add(card)
      }
      if (this.waiting.has(card) && !card.decoding && away < nearest) {
        nearest = away
        next = card
      }
    }
    if (!next) return
    this.waiting.delete(next)
    if (next.preferDOM || next.bitmap) this.put(next)
    else {
      next.evicted = false
      this.prepare(next)
    }
  }

  release(card) {
    this.waiting.delete(card)
    card.bitmap?.close()
    card.bitmap = null
    card.evicted = true
    card.born = undefined
    this.gl?.deleteTexture(card.image)
    if (card.movie) this.gl?.deleteTexture(card.movie)
    card.image = card.movie = null
    card.frameKey = -1
    this.drop(card)
  }

  suspend(value) {
    this.paused = value
    if (value) {
      this.pointer.inside = false
      for (const card of this.items) card.player?.video.pause()
    }
    this.dirty()
  }

  tick(time, dt) {
    if (this.paused) return
    const { gl, height: h } = this
    const y = this.panel ? this.panel.scrollTop + this.pullDistance : scrollY
    const dy = y - (this.last ?? y)
    this.last = y
    this.phase = (this.phase + (dy / innerHeight) * 1.4 * Math.PI * 2) % (2000 * Math.PI)
    const speed = clamp(dy / dt / 3200, -1, 1) * this.fx
    const rise = Math.sign(this.activity) === Math.sign(speed) || this.activity === 0
    this.activity = damp(
      this.activity,
      speed,
      dt,
      rise && Math.abs(speed) > Math.abs(this.activity) ? 0.06 : 0.3,
    )
    this.speed = damp(this.speed, Math.abs(speed), dt, Math.abs(speed) > this.speed ? 0.06 : 0.3)
    if (!speed && Math.abs(this.activity) < 0.0005) this.activity = 0
    if (!speed && this.speed < 0.0005) this.speed = 0
    if (coarse && !this.panel)
      this.canvas.style.transform = `translateY(${(y - this.originY - this.overscan).toFixed(1)}px)`
    if (coarse) {
      const playing = this.items.map((c) => c.player?.video).filter((v) => v?.dataset.user === 'playing')
      playing.sort((a, b) => b.dataset.userAt - a.dataset.userAt)
      for (const v of playing.slice(3)) delete v.dataset.user
    }
    for (const card of this.items) this.place(card, y)
    this.focus = focusVideo(this.items, h, this.focus)
    let draw = !!(this.changed || dy || this.speed || this.activity || this.roll || this.pull)
    const dom = !gl || (state.lite && this.fx <= 0.001)
    if (!dom) this.updateImages(y, h)
    const now = performance.now()
    for (const card of this.items) {
      const { rect: r, player } = card
      if (player) {
        player.update(card.visible, card.near, card === this.focus, this.speed > 0.35, dom, card.settle)
        const v = player.video
        if (!dom && card.draw && v.readyState >= 2 && v.videoWidth) {
          const key = player.frameNumber()
          if (!card.movie || key !== card.frameKey) {
            card.movie ??= texture(gl, { mips: !coarse })
            const from = performance.now()
            putImage(gl, card.movie, v, { mips: !coarse })
            this.frames = (this.frames || 0) + 1
            this.movieTime = Math.max(this.movieTime || 0, performance.now() - from)
            card.frameKey = key
            if (!card.image) card.born ??= now
            draw = true
          }
        }
      }
      if (dom) {
        delete card.inner.dataset.gl
        if (card.action) {
          delete card.action.dataset.drawn
          card.action.style.opacity = card.settle
        }
        continue
      }
      if (card.image || card.movie) card.inner.dataset.gl = ''
      if (card.action) {
        card.action.style.opacity = ''
        card.action.toggleAttribute('data-drawn', !!card.label)
      }
      this.stepCloth(card, dt)
      if (
        card.draw &&
        ((r.y + r.h > h * 0.55 && this.fx > 0) ||
          now - card.born < 650 ||
          card.ripple ||
          card.xf.y ||
          card.opaque < 1 ||
          card.hover > 0 ||
          card.shine > 0)
      )
        draw = true
    }
    if (dom) {
      this.canvas.style.visibility = 'hidden'
      return
    }
    if (!draw && !this.changed) return
    this.changed = false
    this.render(time, now, dt)
  }

  render(time, now, dt) {
    const { gl, canvas, roll, fx } = this
    bind(gl, null, true)
    gl.disable(gl.DEPTH_TEST)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    let count = 0
    if (this.pull * fx > 0.001) {
      const inset = anchored ? this.hiddenEdge : Math.round(clamp(this.width * 0.03, 12, 48))
      this.light({
        height: canvas.height,
        inset: inset * this.ratio,
        tension: clamp(0.55 * this.pull * fx),
        clock: time,
      })
      pass(gl)
      count++
    }
    this.sheet({
      uViewport: [this.width, this.height],
      uOverscan: this.overscan,
      uCanvasH: this.mapHeight,
      uCursor: [this.pointer.x, this.pointer.y],
      uTime: time,
      uFlowPhase: this.phase,
      uStretch: 0.09 * this.activity,
      oil: 0.58 * fx,
      glassAlpha: state.lite ? 0.75 : 0.6,
    })
    const order = roll ? [...this.items.filter((card) => card !== roll), roll] : this.items
    for (const card of order) {
      const { rect: r, cloth, player, xf, roll: turn } = card
      if ((!turn && !card.draw) || (!card.movie && !card.image)) continue
      const alpha = xf.alpha * (turn ? 1 : 1 - this.dim) * smooth(0, 600, now - card.born)
      if (alpha <= 0.001) continue
      const v = player?.video
      const aspect = card.movie ? v.videoWidth / v.videoHeight : card.img.naturalWidth / card.img.naturalHeight
      const ratio = r.w / r.h / aspect
      const effect = turn ? 0 : card.effects
      const p = controls(card, this.wide, dt)
      this.sheet({
        ...p,
        uRect: [r.x, r.y, r.w, r.h],
        frame: [r.w, r.h],
        crop: [Math.min(1, ratio), Math.min(1, 1 / ratio)],
        image: card.movie || card.image,
        poster: card.image || card.movie,
        posterMix: card.movie && card.image ? player.control.mix : 0,
        label: card.label || this.blank,
        lattice: cloth?.texture || this.blank,
        uClothGrid: cloth ? [cloth.cols, cloth.rows] : [1, 1],
        clothOn: +!!cloth,
        amount: effect,
        uActivity: Math.max(this.speed, xf.kick),
        effects: effect * fx,
        uRipple: card.ripple || [0, 0, 0.22],
        alpha,
        rolling: +!!turn,
        ...turn,
      })
      ;(turn ? this.folded : this.normal).draw()
      count++
    }
    canvas.style.visibility = count ? 'visible' : 'hidden'
  }

  dispose() {
    this.abort.abort()
    gsap.killTweensOf(this)
    if (!this.gl) return
    for (const card of this.items) {
      this.release(card)
      if (card.label) this.gl.deleteTexture(card.label)
    }
    this.sheet.dispose()
    this.light.dispose()
    this.normal.dispose()
    this.folded.dispose()
    this.gl.deleteTexture(this.blank)
  }
}
