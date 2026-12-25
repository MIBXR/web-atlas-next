import * as T from 'three'
import { mergeGeometries } from 'three/addons/BufferGeometryUtils.js'
import { $, clamp, dpr, lerp, rad, smoothstep, still, wide } from './common.js'
import { mesh } from './geometry.js'

const BAG_TILT = rad(25.318)
const easeInOutCubic = (q) => (q < 0.5 ? 4 * q * q * q : 1 - (-2 * q + 2) ** 3 / 2)

// Exact beveled briefcase geometry matching original 69038 (3f_94a312bs05.js)
function buildBriefcase() {
  const bag = new T.Group()
  const bodyW = 337,
    bodyH = 248,
    bodyR = 54,
    bodyD = 91,
    bodyF = 12
  const hW = 165,
    hRise = 68,
    hThick = 30,
    hD = 36,
    hR = 51,
    hF = 14
  const strapW = 34,
    strapSpread = 67,
    strapProud = 2.0
  const patchNear = 15,
    patchFar = 66,
    patchProud = 1.8
  const totalH = bodyH + hRise
  const norm = (x, y) => [x / totalH, y / totalH - 0.5]
  const halfPi = Math.PI / 2

  const rrect = (x0, y0, x1, y1, r) => {
    const cr = Math.max(Math.min(r, (x1 - x0) / 2, (y1 - y0) / 2), 0.01)
    const s = new T.Shape()
    s.moveTo(...norm(x0 + cr, y0))
    s.lineTo(...norm(x1 - cr, y0))
    s.absarc(...norm(x1 - cr, y0 + cr), cr / totalH, -halfPi, 0, false)
    s.lineTo(...norm(x1, y1 - cr))
    s.absarc(...norm(x1 - cr, y1 - cr), cr / totalH, 0, halfPi, false)
    s.lineTo(...norm(x0 + cr, y1))
    s.absarc(...norm(x0 + cr, y1 - cr), cr / totalH, halfPi, Math.PI, false)
    s.lineTo(...norm(x0, y0 + cr))
    s.absarc(...norm(x0 + cr, y0 + cr), cr / totalH, Math.PI, 3 * halfPi, false)
    return s
  }

  const extrude = (shape, depth, bevel, segs) => {
    const core = Math.max(depth - 2 * bevel, 0.01)
    const g = new T.ExtrudeGeometry(shape, {
      depth: core / totalH,
      bevelEnabled: bevel > 0,
      bevelThickness: bevel / totalH,
      bevelSize: bevel / totalH,
      bevelSegments: segs,
      curveSegments: 14,
    })
    g.translate(0, 0, -(core / totalH) / 2)
    g.deleteAttribute('uv')
    return g
  }

  const halfW = bodyW / 2
  const bodyGeo = extrude(
    rrect(-halfW + bodyF, bodyF, halfW - bodyF, bodyH - bodyF, bodyR - bodyF),
    bodyD,
    bodyF,
    10,
  )

  const hHalf = hW / 2
  const hSunk = 12
  const hBase = bodyH - hSunk
  const hTop = bodyH + hRise
  const outH = hHalf - hF,
    outT = hTop - hF,
    outR = Math.max(hR - hF, 0.5)
  const inH = hHalf - hThick + hF,
    inT = hTop - hThick + hF,
    inR = Math.min(Math.max(hR - hThick + hF, 0.5), inH - 0.01, inT - hBase - 0.01)
  const hShape = new T.Shape()
  hShape.moveTo(...norm(inH, hBase))
  hShape.lineTo(...norm(outH, hBase))
  hShape.lineTo(...norm(outH, outT - outR))
  hShape.absarc(...norm(outH - outR, outT - outR), outR / totalH, 0, halfPi, false)
  hShape.lineTo(...norm(-outH + outR, outT))
  hShape.absarc(...norm(-outH + outR, outT - outR), outR / totalH, halfPi, Math.PI, false)
  hShape.lineTo(...norm(-outH, hBase))
  hShape.lineTo(...norm(-inH, hBase))
  hShape.lineTo(...norm(-inH, inT - inR))
  hShape.absarc(...norm(-inH + inR, inT - inR), inR / totalH, Math.PI, halfPi, true)
  hShape.lineTo(...norm(inH - inR, inT))
  hShape.absarc(...norm(inH - inR, inT - inR), inR / totalH, halfPi, 0, true)
  hShape.closePath()
  const handleGeo = extrude(hShape, hD, hF, 6)

  const makeStrap = (cx) => {
    const t = Math.min(1.6, strapW / 2 - 0.5, strapProud)
    const r = bodyD / 2 + strapProud
    const g = extrude(
      rrect(-r + t, -strapProud + t, r - t, bodyH + strapProud - t, bodyF + strapProud - t),
      strapW,
      t,
      2,
    )
    g.rotateY(halfPi)
    g.translate(cx / totalH, 0, 0)
    return g
  }
  const sL = makeStrap(-strapSpread),
    sR = makeStrap(strapSpread)
  const strapsGeo = mergeGeometries([sL, sR])
  sL.dispose()
  sR.dispose()

  const patchF = Math.min(1.6, patchProud, (patchFar - patchNear) / 4)
  const makePatch = (sx, sy) => {
    const pt = (dx, dy) => norm(sx * (halfW - dx), sy > 0 ? bodyH - dy : dy)
    const n0 = patchNear + patchF,
      f0 = patchFar - patchF
    const s = new T.Shape()
    s.moveTo(...pt(f0, n0))
    s.quadraticCurveTo(...pt(n0 + 3, n0 + 3), ...pt(n0, f0))
    s.quadraticCurveTo(...pt(f0 + 2, f0 + 2), ...pt(f0, n0))
    return s
  }
  const patchesGeo = extrude(
    [makePatch(1, 1), makePatch(-1, 1), makePatch(1, -1), makePatch(-1, -1)],
    bodyD + 2 * patchProud,
    patchF,
    2,
  )

  const panels = []
  const addPart = (geo, hex) => {
    const material = new T.MeshBasicMaterial({ color: hex })
    panels.push({ material, tone: new T.Color(hex) })
    mesh(bag, geo, material)
  }
  addPart(bodyGeo, 0xe1e1e3)
  addPart(handleGeo, 0xe1e1e3)
  addPart(strapsGeo, 0xc1c1c1)
  addPart(patchesGeo, 0xc1c1c1)
  return { bag, panels }
}

// Cursor-following dark "Back" pill tooltip on briefcase hover (exact match to y() in 2zpurycz1z2da.js)
function createBackPill() {
  const wrap = document.createElement('div')
  wrap.className = 'bag-back-pill'
  wrap.setAttribute('aria-hidden', 'true')
  wrap.innerHTML = '<div>Back</div>'
  $('#work').append(wrap)
  let shown = false,
    px = 0,
    py = 0,
    x = 0,
    y = 0,
    raf = 0,
    prev = 0,
    halfW = 32

  const tick = (now) => {
    raf = 0
    if (!shown) return
    const dt = prev ? Math.min(0.05, (now - prev) / 1000) : 0.016
    prev = now
    const tx = Math.min(px, innerWidth - 12 - halfW)
    const ty = py + 24
    const k = still.matches ? 1 : 1 - Math.exp(-dt / 0.04)
    x = lerp(x, tx, k)
    y = lerp(y, ty, k)
    wrap.style.transform = `translate3d(${(x - halfW).toFixed(1)}px,${y.toFixed(1)}px,0)`
    if (Math.hypot(tx - x, ty - y) > 0.25) raf = requestAnimationFrame(tick)
  }

  return {
    move(cx, cy) {
      px = cx
      py = cy
      if (shown && !raf) raf = requestAnimationFrame(tick)
    },
    setShown(flag, cx, cy) {
      if (cx !== undefined) {
        px = cx
        py = cy
      }
      if (shown === flag) return
      shown = flag
      wrap.classList.toggle('show', flag)
      if (flag) {
        halfW = wrap.firstElementChild.offsetWidth / 2 || 32
        x = Math.min(px, innerWidth - 12 - halfW)
        y = py + 24
        wrap.style.transform = `translate3d(${(x - halfW).toFixed(1)}px,${y.toFixed(1)}px,0)`
        prev = 0
        raf = requestAnimationFrame(tick)
      } else {
        cancelAnimationFrame(raf)
        raf = 0
      }
    },
  }
}

export function bagHolder({ onClose, onChecker } = {}) {
  const canvas = $('#bag'),
    feed = $('#feed')
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
  renderer.debug.checkShaderErrors = false
  renderer.setPixelRatio(dpr())
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(30, 1, 0.1, 30)
  camera.position.z = 5
  const { bag, panels } = buildBriefcase()
  scene.add(bag)
  const pill = createBackPill()

  // Cached header padding & canvas extent (eliminates per-frame getComputedStyle & clientWidth reflow!)
  let cachedGutter = 24
  let cachedExtent = 0
  const measureGutter = () => {
    const hdr = $('#projects header')
    if (hdr) cachedGutter = parseFloat(getComputedStyle(hdr).paddingLeft) || 24
  }
  measureGutter()
  new ResizeObserver(measureGutter).observe(feed)

  let hoverLeanX = 0,
    hoverLeanY = 0,
    targetLeanX = 0,
    targetLeanY = 0,
    lastPtr = null,
    hovered = false,
    pressing = false,
    pressAmt = 0
  let time = 0,
    frame = 0,
    previous = 0,
    from = null,
    openness = 0,
    opening = true,
    scroll = 0,
    exitState = null,
    settledAt = 0

  let lastCkX = 999,
    lastCkY = 999,
    lastCkS = 999
  const emitChecker = (x, y, s) => {
    if (Math.abs(x - lastCkX) < 0.8 && Math.abs(y - lastCkY) < 0.8 && Math.abs(s - lastCkS) < 0.004) return
    lastCkX = x
    lastCkY = y
    lastCkS = s
    onChecker?.({ x, y, scale: s })
  }

  const dark = new T.Color(0x2e2e2e)
  const compact = () => !wide.matches

  function animate(now) {
    frame = 0
    const dt = previous ? Math.min(0.05, (now - previous) / 1000) : 0
    previous = now
    const t = still.matches ? 2 : (now - time) / 1000
    const w = innerWidth,
      h = innerHeight,
      small = compact()
    const room = small ? h : h >= 680 && w * 0.28 >= 250 ? h - 406 : h
    const collapse = small ? clamp(feed.scrollTop / 96) : 0
    const size = small
      ? lerp(Math.min(76, w * 0.19), 29, collapse)
      : Math.min(Math.min(w * 0.28, (h * 0.4) / 0.58) * 0.64, room * 0.54)
    const targetX = small ? w - cachedGutter - size * 0.62 : w * 0.86
    const targetY = small ? lerp(127, 28, collapse) : room / 2

    const viewH = 10 * Math.tan(rad(15))
    const fullW = (w / h) * viewH
    const extent = Math.ceil((size * 1.95) / 2) * 2
    if (cachedExtent !== extent) {
      cachedExtent = extent
      renderer.setPixelRatio(dpr())
      renderer.setSize(extent, extent)
    }

    const baseYaw = small ? 0 : rad(-27)
    let x, y, z, px, scaleZ, rotX, rotY, rotZ, alpha, colorMix

    if (opening) {
      const phase = clamp(t / 1.3)
      const inv = 1 - phase
      const u = 1 - inv * inv * inv
      openness = u
      const arcBump = Math.sin(phase * Math.PI) * (1 - phase * phase)
      x = lerp(from.x, targetX, u)
      y = lerp(from.y, targetY, u) - arcBump * h * 0.0205
      z = 0.18 * arcBump

      const stretch = t > 3 ? 1 : 1 - Math.exp(-5.4 * t) * (Math.cos(4.8 * t) + 0.68 * Math.sin(4.8 * t))
      pressAmt = lerp(pressAmt, pressing ? 1 : 0, 1 - Math.exp(-dt / 0.07))
      px = lerp(from.size, size, stretch) * (1 - 0.07 * pressAmt)
      const zFlat = t >= 0.72 ? 1 : lerp(0.05, 1, 1 - (1 - clamp(t / 0.72)) ** 3)
      scaleZ = zFlat

      scroll = lerp(scroll, t > 0.7 ? feed.scrollTop : 0, 1 - Math.exp(-dt / 0.16))
      hoverLeanX = lerp(hoverLeanX, targetLeanX, 1 - Math.exp(-dt / 0.18))
      hoverLeanY = lerp(hoverLeanY, hovered ? targetLeanY : 0, 1 - Math.exp(-dt / (hovered ? 0.18 : 0.6)))

      const spinRate = rad(22)
      const turnDelta = Math.PI - baseYaw - spinRate * 1.3
      const arc = t >= 0.7 ? 1 : 1 - (1 - clamp(t / 0.7) ** 1.2) ** 3
      rotY = still.matches
        ? 0.42
        : baseYaw + spinRate * t + turnDelta * arc + rad(0.14 * scroll) + hoverLeanX * 2.4
      rotX = rad(-9.8) * u + hoverLeanY * 2.4
      rotZ = lerp(-BAG_TILT, -0.025 + 0.016 * Math.sin(0.75 * t), u)
      alpha = smoothstep(0, 0.04, t)
      colorMix = smoothstep(0.08, 0.55, t)
      emitChecker(-(rotY - baseYaw) * 120, rotX * 120, Math.max(0.85, 1 - 0.12 * (1 - stretch)))
    } else {
      const q = clamp(t / 0.64)
      const j = easeInOutCubic(q)
      openness = 1 - j
      x = lerp(exitState.x, from.x, j)
      y = lerp(exitState.y, from.y, j) - Math.sin(Math.PI * q) * h * 0.014
      z = lerp(exitState.z, 0, j)
      px = lerp(exitState.px, from.size, j)
      scaleZ = lerp(exitState.scaleZ, 0.05, smoothstep(0.2, 0.92, q))
      rotX = lerp(exitState.rotX, 0, j)
      rotY = lerp(exitState.rotY, baseYaw, j)
      rotZ = lerp(exitState.rotZ, -BAG_TILT, j)
      // Crossfade smoothly back into walker hand at end of close
      alpha = 1 - smoothstep(0.72, 0.96, q)
      colorMix = exitState.colorMix * (1 - smoothstep(0.1, 0.68, q))
      emitChecker(-(rotY - baseYaw) * 120, rotX * 120, 1 - 0.1 * j)
    }

    canvas.style.opacity = alpha.toFixed(3)
    canvas.style.transform = `translate3d(${(x - extent / 2).toFixed(1)}px,${(y - extent / 2).toFixed(1)}px,0)`
    camera.aspect = w / h
    camera.setViewOffset(w, h, Math.round(x - extent / 2), Math.round(y - extent / 2), extent, extent)
    bag.position.set((x / w - 0.5) * fullW, (0.5 - y / h) * viewH, z)
    const sc = (px / h) * viewH
    bag.scale.set(sc, sc, sc * scaleZ)
    bag.rotation.set(rotX, rotY, rotZ)
    for (const { material, tone } of panels) material.color.copy(dark).lerp(tone, colorMix)
    renderer.render(scene, camera)

    // Store snapshot for seamless close wrap
    bag.userData.state = { x, y, z, px, scaleZ, rotX, rotY, rotZ, colorMix }

    if (opening || openness > 0.001) {
      frame = requestAnimationFrame(animate)
    } else {
      canvas.hidden = true
      onChecker?.(null)
    }
  }

  canvas.onpointerenter = (e) => {
    if (!opening || e.pointerType === 'touch' || performance.now() < settledAt) return
    hovered = true
    lastPtr = { x: e.clientX, y: e.clientY }
    if (!compact()) pill.setShown(true, e.clientX, e.clientY)
  }
  canvas.onpointermove = (e) => {
    if (!opening || e.pointerType === 'touch') return
    if (performance.now() < settledAt) return
    if (!hovered) {
      hovered = true
      if (!compact()) pill.setShown(true, e.clientX, e.clientY)
    }
    pill.move(e.clientX, e.clientY)
    if (lastPtr && !still.matches) {
      targetLeanX += (e.clientX - lastPtr.x) * 0.0015
      targetLeanY = clamp(targetLeanY + (e.clientY - lastPtr.y) * 0.0007, -0.08, 0.08)
    }
    lastPtr = { x: e.clientX, y: e.clientY }
  }
  canvas.onpointerleave = () => {
    hovered = false
    pressing = false
    lastPtr = null
    targetLeanY = 0
    pill.setShown(false)
  }
  canvas.onpointerdown = (e) => {
    if (!opening || e.button !== 0) return
    pressing = true
  }
  canvas.onpointerup = (e) => {
    if (!pressing) return
    pressing = false
    if (opening && performance.now() >= settledAt) {
      pill.setShown(false)
      hovered = false
      onClose?.()
    }
  }
  canvas.onpointercancel = () => {
    pressing = false
  }

  return (origin, open) => {
    cancelAnimationFrame(frame)
    pill.setShown(false)
    hovered = false
    pressing = false
    lastPtr = null
    time = previous = performance.now()
    opening = open
    from = origin
    canvas.hidden = false
    if (open) {
      scroll = 0
      hoverLeanX = hoverLeanY = targetLeanX = targetLeanY = 0
      pressAmt = 0
      openness = 0
      settledAt = time + 650
    } else {
      const snap = bag.userData.state || {
        x: innerWidth * 0.86,
        y: innerHeight / 2,
        z: 0,
        px: 140,
        scaleZ: 1,
        rotX: rad(-9.8),
        rotY: Math.PI,
        rotZ: -0.025,
        colorMix: 1,
      }
      // Wrap yaw cleanly to nearest half-turn & flip rotZ if odd (matches original 2zpurycz1z2da.js)
      const baseYaw = compact() ? 0 : rad(-27)
      const turns = Math.round((snap.rotY - baseYaw) / Math.PI)
      exitState = {
        ...snap,
        rotY: snap.rotY - turns * Math.PI,
        rotZ: turns % 2 !== 0 ? -snap.rotZ : snap.rotZ,
      }
    }
    frame = requestAnimationFrame(animate)
  }
}
