import * as T from 'three'
import { $, clamp, bezier, progress, lerp, rad, TAU, still, dpr } from './common.js'
import { wireModel, vec } from './geometry.js'
import { walkerLoaderFrame } from './artwork.js'

// 1. Crisp SVG Walker Loader with spinning 8-spoke iOS CSS .throbber as its head (matches orig 29922)
export function loader() {
  const host = $('#intro')
  const svg = $('#walker')
  const wrap = document.createElement('div')
  wrap.className = 'loader-wrap'
  svg.replaceWith(wrap)
  wrap.append(svg)

  const head = document.createElement('div')
  head.className = 'throbber loader-head'
  for (let i = 0; i < 8; i++) {
    const spoke = document.createElement('span')
    spoke.style.transform = `rotate(${i * 45}deg)`
    spoke.style.animationDelay = `${(-0.8 + i * 0.1).toFixed(2)}s`
    head.append(spoke)
  }
  wrap.append(head)

  let frame = 0
  const draw = () => {
    const phase = still.matches ? 0 : (frame++ % 14) / 14
    const { svg: markup, headX, headY } = walkerLoaderFrame(phase)
    svg.innerHTML = markup
    head.style.left = `${(headX / 1213) * 100}%`
    head.style.top = `${(headY / 1547) * 100}%`
  }
  draw()
  const timer = setInterval(draw, 1000 / 14)

  return () => {
    clearInterval(timer)
    if (still.matches) {
      wrap.remove()
      host.style.background = 'none'
      return
    }
    wrap.style.transition = 'opacity 0.4s ease-out'
    wrap.style.opacity = '0'
    host.style.background = 'none'
    setTimeout(() => wrap.remove(), 420)
  }
}

// 2. Zero-reallocation LUT-accelerated barrel-distorted checkerboard renderer (matches orig 51405)
const TAN_STEPS = 512
const TAN_MAX = 1.25
const TAN_LUT = new Float32Array(TAN_STEPS + 1)
TAN_LUT[0] = 1
for (let i = 1; i <= TAN_STEPS; i++) {
  const x = (i / TAN_STEPS) * TAN_MAX
  TAN_LUT[i] = Math.tan(x) / x
}

function tanRatio(len) {
  if (len <= 0) return 1
  const clamped = len >= TAN_MAX ? TAN_MAX : len
  const idx = (clamped / TAN_MAX) * TAN_STEPS
  const lo = idx | 0
  if (lo >= TAN_STEPS) return TAN_LUT[TAN_STEPS]
  const frac = idx - lo
  return TAN_LUT[lo] + (TAN_LUT[lo + 1] - TAN_LUT[lo]) * frac
}

const checkerState = new WeakMap()

export function checker(
  canvas,
  {
    x = 0,
    y = 0,
    scale = 1,
    originX = null,
    originY = null,
    color1 = '#f9f9fb',
    color2 = '#ffffff',
    square = 60,
    radiusMul = 1.9,
  } = {},
) {
  if (!canvas) return
  let state = checkerState.get(canvas)
  if (!state) {
    state = { ctx: canvas.getContext('2d'), w: 0, h: 0, k: 0, buf: new Float32Array(0) }
    checkerState.set(canvas, state)
  }
  const w = canvas.clientWidth
  const h = canvas.clientHeight
  if (w <= 0 || h <= 0) return
  const k = dpr()
  const pw = Math.round(w * k)
  const ph = Math.round(h * k)
  if (canvas.width !== pw || canvas.height !== ph) {
    canvas.width = pw
    canvas.height = ph
  }
  state.w = w
  state.h = h
  state.k = k

  const ctx = state.ctx
  ctx.setTransform(k, 0, 0, k, 0, 0)
  ctx.fillStyle = color1
  ctx.fillRect(0, 0, w, h)

  const cx = originX ?? w / 2
  const cy = originY ?? h / 2
  const pitch = Math.max(8, square * scale)
  const invRad = 1 / (radiusMul * Math.hypot(w / 2, h / 2))

  // Wrap offset modulo 2*pitch so grid coverage stays tight and constant
  const period = 2 * pitch
  const ox = ((x % period) + period) % period
  const oy = ((y % period) + period) % period

  const minI = Math.floor((-cx - ox) / pitch) - 3
  const maxI = Math.ceil((w - cx - ox) / pitch) + 3
  const minJ = Math.floor((-cy - oy) / pitch) - 3
  const maxJ = Math.ceil((h - cy - oy) / pitch) + 3
  const cols = maxI - minI + 1
  const rows = maxJ - minJ + 1
  const needed = cols * rows * 2
  if (state.buf.length < needed) state.buf = new Float32Array(needed)
  const buf = state.buf

  for (let j = 0; j < rows; j++) {
    const gy = (minJ + j) * pitch + oy
    for (let i = 0; i < cols; i++) {
      const gx = (minI + i) * pitch + ox
      const ratio = tanRatio(Math.hypot(gx, gy) * invRad)
      const idx = (j * cols + i) * 2
      buf[idx] = cx + gx * ratio
      buf[idx + 1] = cy + gy * ratio
    }
  }

  ctx.beginPath()
  for (let j = 0; j < rows - 1; j++) {
    const gj = minJ + j
    for (let i = 0; i < cols - 1; i++) {
      if (((minI + i + gj) & 1) !== 0) continue
      const a = (j * cols + i) * 2
      const b = a + 2
      const c = ((j + 1) * cols + i + 1) * 2
      const d = c - 2
      const x0 = buf[a],
        y0 = buf[a + 1]
      const x1 = buf[b],
        y1 = buf[b + 1]
      const x2 = buf[c],
        y2 = buf[c + 1]
      const x3 = buf[d],
        y3 = buf[d + 1]
      // Offscreen quad culling
      if (Math.max(x0, x1, x2, x3) < -2 || Math.min(x0, x1, x2, x3) > w + 2) continue
      if (Math.max(y0, y1, y2, y3) < -2 || Math.min(y0, y1, y2, y3) > h + 2) continue
      ctx.moveTo(x0, y0)
      ctx.lineTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.lineTo(x3, y3)
      ctx.closePath()
    }
  }
  ctx.fillStyle = color2
  ctx.fill()
}

// 3. Intro Choreography: 3D swooping multi-slice cursors + velocity motion blur + pressure wipe + flash + 3D air-slice swoosh trails
const zoomCurve = bezier(0, 0.3, 0.2, 1)
const turnCurve = bezier(0, 0.58, 0.39, 1)
const swingCurve = bezier(0.63, 0.01, 0.15, 1)
const drawCurve = bezier(0.97, 0, 0.51, 0.99)
const arriveCurve = bezier(0.2, 0.8, 0.2, 1)
const pressCurve = bezier(0.93, -0.03, 0.08, 0.94)

const POINTER_PATH =
  'M3.44 2.44Q4 1.6 5.03 2.1L16.03 6.22Q18.1 7.3 16 9.1L11.24 10.24 10.08 14.86Q8.7 17 7.22 15L3.1 4Q2.7 3 3.44 2.44Z'
const SLICE_TONES = ['#bdacb8', '#cdc0c9', '#dcd2d9', '#eae2e8', '#f4eff2']

const schedule = [
  ['status', 1.13, 1.3, 0.93, -30, 1.08, 0.4, 24, -18, 12],
  ['mascot', 1.45, 0.85, -0.25, 0, 0.95, -0.1, -22, 16, -15],
  ['socials', 1.63, -0.26, -0.18, -1, 0.12, -0.06, -26, -20, 18],
  ['workAhead', 1.95, 0.62, 1.24, 0, 0.5, 1.2, 0, 0, 0],
]

function buildCursorNode() {
  const pen = document.createElement('div')
  pen.className = 'pen'
  // 5-layer extruded 3D slice stack for depth during dramatic swoop-in + crisp pink foreground pointer
  let stack = '<div class="pen-stack">'
  for (let i = 0; i < SLICE_TONES.length; i++) {
    const dz = -(SLICE_TONES.length - i) * 1.1
    stack += `<svg class="slice" style="transform:translate3d(0,0,${dz}px)" width="27" height="27" viewBox="0 0 20 20"><path d="${POINTER_PATH}" fill="${SLICE_TONES[i]}" stroke="${SLICE_TONES[i]}" stroke-width="1.4"/></svg>`
  }
  stack += `<svg class="front" width="27" height="27" viewBox="0 0 20 20"><path d="${POINTER_PATH}" fill="#ff24bd" stroke="white" stroke-width="1.15"/></svg></div>`
  stack +=
    '<svg class="cross" width="24" height="24" viewBox="0 0 24 24"><path d="M12 3V21M3 12H21" stroke="white" stroke-width="3.2" stroke-linecap="round"/><path d="M12 3V21M3 12H21" stroke="#ff24bd" stroke-width="1.5" stroke-linecap="round"/></svg>'
  stack +=
    '<svg class="hand" width="25" height="25" viewBox="0 0 25 25"><path d="M7 20L3 13Q2 10 5 11L8 14V7Q8 4 10 5V11V4Q11 1 13 4V11L14 4Q17 3 17 6V12L18 7Q21 6 21 10L20 17Q16 24 7 20Z" fill="white" stroke="#ff24bd" stroke-width="1.6" stroke-linejoin="round"/></svg>'
  pen.innerHTML = stack
  return pen
}

function guide([key, at, x, y, yaw, ex, ey, rx, ry, rz]) {
  const box = document.createElement('div')
  box.className = 'guide'
  box.innerHTML =
    '<i></i><i style="left:100%"></i><i style="top:100%"></i><i style="left:100%;top:100%"></i><span></span>'
  const pen = buildCursorNode()
  const ghosts = Array.from({ length: 4 }, () => {
    const g = document.createElement('div')
    g.className = 'pen-ghost'
    g.innerHTML = `<svg width="27" height="27" viewBox="0 0 20 20"><path d="${POINTER_PATH}" fill="#ff24bd"/></svg>`
    g.hidden = true
    return g
  })
  $('#guides').append(box, ...ghosts, pen)
  return { key, at, x, y, yaw, ex, ey, rx, ry, rz, box, pen, ghosts, prevX: null, prevY: null, history: [] }
}

// 3D Air-slice swoosh trails trailing behind sign corners during fast swing (matches original sn() l3/l4/l5)
const TRAIL_SPECS = [
  { sign: 'socials', nx: -0.5, ny: 0, width: 0.072, duration: 0.25, opacity: 1.0 },
  { sign: 'socials', nx: -0.35, ny: 0.48, width: 0.032, duration: 0.19, opacity: 0.85 },
  { sign: 'status', nx: 0.48, ny: 0.45, width: 0.056, duration: 0.23, opacity: 0.95 },
  { sign: 'status', nx: 0.48, ny: -0.45, width: 0.054, duration: 0.23, opacity: 0.95 },
  { sign: 'status', nx: 0.5, ny: 0, width: 0.026, duration: 0.17, opacity: 0.8 },
  { sign: 'mascot', nx: -0.47, ny: -0.45, width: 0.042, duration: 0.2, opacity: 0.88 },
  { sign: 'mascot', nx: 0.47, ny: -0.45, width: 0.042, duration: 0.2, opacity: 0.88 },
]

function createSwooshTrails(scene, signs) {
  const MAX_PTS = 26
  const group = new T.Group()
  scene.add(group)

  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: { uColor: { value: new T.Color(0xffffff) } },
    vertexShader: `
      attribute vec2 aTrailUv;
      attribute float aAlpha;
      varying vec2 vUv;
      varying float vAlpha;
      void main(){
        vUv = aTrailUv;
        vAlpha = aAlpha;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 uColor;
      varying vec2 vUv;
      varying float vAlpha;
      void main(){
        if (vAlpha <= 0.002) discard;
        float across = 1.0 - smoothstep(0.15, 1.0, abs(vUv.y * 2.0 - 1.0));
        float tail = smoothstep(0.0, 0.22, vUv.x) * (1.0 - smoothstep(0.75, 1.0, vUv.x));
        float a = vAlpha * across * tail * 0.72;
        if (a <= 0.002) discard;
        gl_FragColor = vec4(uColor, a);
      }`,
  })

  const ribbons = TRAIL_SPECS.map((spec) => {
    const pos = new Float32Array(MAX_PTS * 2 * 3)
    const uvs = new Float32Array(MAX_PTS * 2 * 2)
    const alpha = new Float32Array(MAX_PTS * 2)
    const indices = []
    for (let i = 0; i < MAX_PTS - 1; i++) {
      const a = i * 2
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.BufferAttribute(pos, 3))
    geo.setAttribute('aTrailUv', new T.BufferAttribute(uvs, 2))
    geo.setAttribute('aAlpha', new T.BufferAttribute(alpha, 1))
    geo.setIndex(indices)
    const m = new T.Mesh(geo, mat)
    m.frustumCulled = false
    m.renderOrder = 15
    m.visible = false
    group.add(m)
    return { spec, mesh: m, geo, pos, uvs, alpha, pts: [] }
  })

  const scratch = vec()
  const tangent = vec()
  const side = vec()
  const camDir = vec()

  return {
    update(t, camera) {
      const active = t >= 3.78 && t <= 5.55
      if (!active) {
        for (const r of ribbons) r.mesh.visible = false
        return
      }
      camera.getWorldDirection(camDir)
      for (const r of ribbons) {
        const piece = signs[r.spec.sign]
        if (!piece) continue
        scratch.set(r.spec.nx * piece.w, r.spec.ny * piece.h, 0).applyMatrix4(piece.board.matrixWorld)
        r.pts.push({ p: scratch.clone(), t })
        while (r.pts.length > MAX_PTS || (r.pts.length > 0 && t - r.pts[0].t > r.spec.duration)) {
          r.pts.shift()
        }
        const n = r.pts.length
        if (n < 3) {
          r.mesh.visible = false
          continue
        }
        // Check speed so trail fades in only when sign corner is slicing fast
        const speed = r.pts[n - 1].p.distanceTo(r.pts[n - 2].p) / Math.max(0.004, r.pts[n - 1].t - r.pts[n - 2].t)
        const speedFade = clamp((speed - 1.2) / 5.5)
        if (speedFade <= 0.01 && t > 4.6) {
          r.mesh.visible = false
          continue
        }
        r.mesh.visible = true
        for (let i = 0; i < MAX_PTS; i++) {
          const idx = Math.min(i, n - 1)
          const cur = r.pts[idx]
          const prev = r.pts[Math.max(0, idx - 1)]
          const next = r.pts[Math.min(n - 1, idx + 1)]
          tangent.copy(next.p).sub(prev.p)
          if (tangent.lengthSq() < 1e-8) tangent.set(1, 0, 0)
          else tangent.normalize()
          side.crossVectors(tangent, camDir)
          if (side.lengthSq() < 1e-8) side.set(0, 1, 0)
          else side.normalize()
          const u = i / (n - 1 || 1)
          const age = 1 - clamp((t - cur.t) / r.spec.duration)
          const halfW = r.spec.width * (0.2 + 0.8 * Math.sin(Math.PI * clamp(u)))
          const a = i < n ? r.spec.opacity * age * clamp(speedFade + 0.25) : 0
          const v0 = i * 6
          r.pos[v0] = cur.p.x + side.x * halfW
          r.pos[v0 + 1] = cur.p.y + side.y * halfW
          r.pos[v0 + 2] = cur.p.z + side.z * halfW
          r.pos[v0 + 3] = cur.p.x - side.x * halfW
          r.pos[v0 + 4] = cur.p.y - side.y * halfW
          r.pos[v0 + 5] = cur.p.z - side.z * halfW
          const u0 = i * 4
          r.uvs[u0] = clamp(u)
          r.uvs[u0 + 1] = 0
          r.uvs[u0 + 2] = clamp(u)
          r.uvs[u0 + 3] = 1
          r.alpha[i * 2] = a
          r.alpha[i * 2 + 1] = a
        }
        r.geo.attributes.position.needsUpdate = true
        r.geo.attributes.aTrailUv.needsUpdate = true
        r.geo.attributes.aAlpha.needsUpdate = true
      }
    },
    dispose() {
      for (const r of ribbons) r.geo.dispose()
      mat.dispose()
      scene.remove(group)
    },
  }
}

export function choreography(model, scene) {
  const wirePole = wireModel(model.pole)
  const guides = schedule.map(guide)
  for (const g of guides) g.wire = wireModel(model.signs[g.key].anchor)
  const trails = scene ? createSwooshTrails(scene, model.signs) : null
  const { root, pole, signs } = model

  function pose(t) {
    const travel = swingCurve(progress(t, 3.81, 1.58))
    root.rotation.y = rad(7 * t - 196 * (1 - turnCurve(t / 4.95)) - 360) * (1 - travel)
    pole.visible = t > 0.3
    wirePole(t < 3.17)
    for (const [i, g] of guides.entries()) {
      const sign = signs[g.key]
      const start = 3.02 + i * 0.043
      const rel = t - start
      const press = rel >= 0 ? 1 : pressCurve(clamp((rel + 0.17) / 0.17))
      const p = Math.max(0, rel)
      let w = 0
      let x = 0
      if (rel > -0.17 && p < 1.6) {
        const env = Math.exp(-8.8 * p)
        const envT = Math.exp(-6.8 * p)
        const ang = (TAU * p) / 0.34
        w = press * env * (Math.cos(ang) - 0.52 * Math.sin(ang))
        x = 0.14 * press * envT * Math.sin(0.9 * ang)
      }
      sign.board.scale.set(1 - 0.135 * w, 1 - 0.185 * w, 1 - 0.42 * w)
      sign.board.rotation.set(0.62 * x, (g.key === 'socials' ? -x : x), 0)
      sign.anchor.rotation.y = rad(g.yaw) * (1 - arriveCurve(progress(t, g.at + 0.85, 0.9)))
      // Diagonal white specular flash sweep on pressure release (0.19s duration)
      if (sign.flash) {
        sign.flash.value = rel >= 0 && rel < 0.22 ? clamp(rel / 0.19) : 0
      }
      g.wire(t < start)
    }
    return { travel, zoom: lerp(1.9, 1, zoomCurve(t / 5.25)) }
  }

  // Screen-space frames measured on face-on camera
  const frames = {
    status: [103.7, -55.5, 101.3, 487.8],
    mascot: [-177.8, -363.5, 364.9, 282],
    socials: [-444.3, -51.8, 176.2, 203],
  }

  function overlay(t, w, h, dt = 0.016) {
    const scale = Math.min(h / 900, w / 1024)
    for (const g of guides) {
      const { key, at, x, y, ex, ey, rx, ry, rz, box, pen, ghosts } = g
      if (!frames[key]) {
        box.hidden = pen.hidden = true
        for (const gh of ghosts) gh.hidden = true
        continue
      }
      const [x0, y0, bw, bh] = frames[key]
      const a = arriveCurve(progress(t, at - 1, 0.98))
      const p = drawCurve(progress(t, at, 0.8))
      const after = progress(t, 3.35, 0.15)
      const social = key === 'socials'
      const drag = social ? arriveCurve(progress(t, 2.55, 0.62)) : 0
      const left = w / 2 + (x0 + (social ? (1 - p) * bw : 0) + drag * 148) * scale
      const top = h / 2 + (y0 + drag * 4) * scale
      const width = Math.max(1, bw * scale * p)
      const height = Math.max(1, bh * scale * p)

      box.hidden = p < 0.001 || after >= 1 || key === 'workAhead'
      if (!box.hidden) {
        box.style.transform = `translate3d(${left.toFixed(1)}px,${top.toFixed(1)}px,0)`
        box.style.width = `${width.toFixed(1)}px`
        box.style.height = `${height.toFixed(1)}px`
        box.style.opacity = String(1 - after)
        box.lastChild.textContent = Math.round(width) + ' × ' + Math.round(height)
      }

      const leave = progress(t, social ? 3.17 : at + 0.84, 0.85) ** 3
      const grab = social ? arriveCurve(progress(t, 2.23, 0.3)) : 0
      const targetX = left + width * (social ? grab * 0.51 : 1)
      const targetY = top + height * (1 - grab * 0.49)

      // Quadratic-bezier bowed arrival path (bow: 0.21)
      const sx = x * w,
        sy = y * h
      const midX = (sx + targetX) * 0.5 - (targetY - sy) * 0.21
      const midY = (sy + targetY) * 0.5 + (targetX - sx) * 0.21 - 65
      const ia = 1 - a
      const arrX = ia * ia * sx + 2 * ia * a * midX + a * a * targetX
      const arrY = ia * ia * sy + 2 * ia * a * midY + a * a * targetY

      const px = lerp(arrX, w * ex, leave)
      const py = lerp(arrY, h * ey, leave)

      pen.hidden = leave >= 1 || t < at - 1
      if (pen.hidden) {
        for (const gh of ghosts) gh.hidden = true
        g.history.length = 0
        continue
      }

      const vx = g.prevX == null ? 0 : (px - g.prevX) / Math.max(dt, 0.008)
      const vy = g.prevY == null ? 0 : (py - g.prevY) / Math.max(dt, 0.008)
      const speed = Math.hypot(vx, vy)
      g.prevX = px
      g.prevY = py

      const tool = grab > 0.64 ? 'hand' : a > 0.94 && p < 0.99 ? 'cross' : 'arrow'
      pen.dataset.tool = tool
      const shift = tool === 'arrow' ? 4 : 12
      const pressScale = p > 0.001 && p < 0.99 ? 0.91 : 1
      const swoop = 1 - a
      const lean = clamp((vx / 1400) * 9.7, -22, 22)
      const sc = (1 + 5 * swoop) * pressScale

      pen.style.transform =
        `translate3d(${(px - shift).toFixed(1)}px,${(py - shift).toFixed(1)}px,0) ` +
        `perspective(160px) ` +
        `rotateX(${(rx * swoop).toFixed(1)}deg) ` +
        `rotateY(${(ry * swoop).toFixed(1)}deg) ` +
        `rotateZ(${(rz * swoop + lean + leave * 42).toFixed(1)}deg) ` +
        `scale(${sc.toFixed(3)})`

      // Velocity motion-blur ghost copies during fast arrow swoops
      g.history.push({ x: px - shift, y: py - shift, sc, rot: rz * swoop + lean + leave * 42 })
      if (g.history.length > 5) g.history.shift()
      const showBlur = tool === 'arrow' && speed > 750 && g.history.length >= 3
      for (let k = 0; k < ghosts.length; k++) {
        const gh = ghosts[k]
        const sample = g.history[g.history.length - 2 - k]
        if (!showBlur || !sample) {
          gh.hidden = true
        } else {
          gh.hidden = false
          gh.style.opacity = ((0.24 * (1 - k / ghosts.length)) * clamp((speed - 750) / 1400)).toFixed(3)
          gh.style.transform = `translate3d(${sample.x.toFixed(1)}px,${sample.y.toFixed(1)}px,0) rotate(${sample.rot.toFixed(1)}deg) scale(${sample.sc.toFixed(3)})`
        }
      }
    }
  }

  // Paint-through-window reveal without synchronous offsetWidth/offsetLeft reads!
  function reveal(renderer, sceneRef, camera, t, height) {
    if (t < 1.13 || t >= 3.35) return
    const active = []
    for (const g of guides) {
      if (g.box.hidden) continue
      const w = parseFloat(g.box.style.width) || 0
      const h = parseFloat(g.box.style.height) || 0
      if (w <= 1 || h <= 1) continue
      const m = /translate3d\(([-\d.]+)px,\s*([-\d.]+)px/.exec(g.box.style.transform)
      if (!m) continue
      active.push({ x: parseFloat(m[1]), y: parseFloat(m[2]), w, h })
    }
    if (!active.length) return
    wirePole(false)
    for (const g of guides) g.wire(false)
    renderer.setScissorTest(true)
    for (const { x, y, w, h } of active) {
      renderer.setScissor(Math.round(x), Math.round(height - y - h), Math.round(w), Math.round(h))
      renderer.render(sceneRef, camera)
    }
    renderer.setScissorTest(false)
  }

  return {
    pose,
    overlay,
    reveal,
    updateTrails: (t, camera) => trails?.update(t, camera),
    dispose() {
      trails?.dispose()
      for (const s of Object.values(signs)) {
        if (s.flash) s.flash.value = 0
      }
    },
  }
}
