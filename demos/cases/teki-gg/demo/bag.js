import * as T from 'three'
import { $, clamp, dpr, lerp, rad, still, wide, bezier } from './common.js'
import { mesh, rounded } from './geometry.js'

function briefcase() {
  const bag = new T.Group(),
    panels = []
  function part(path, depth, roundness, color, at = 0) {
    const g = new T.ExtrudeGeometry(path, {
      depth: depth - roundness * 2,
      bevelSize: roundness,
      bevelThickness: roundness,
      bevelSegments: 10,
      curveSegments: 14,
      bevelEnabled: roundness > 0,
    })
    g.translate(0, -158, at - depth / 2 + roundness)
    const material = new T.MeshBasicMaterial({ color })
    panels.push({ material, tone: material.color.clone() })
    return mesh(bag, g, material)
  }
  const outer = 0xe1e1e3,
    inlay = 0xc1c1c1
  part(rounded(-156.5, 12, 313, 224, 42), 91, 12, outer)
  const handle = new T.Shape()
  handle.moveTo(-72.5, 233)
  handle.lineTo(-72.5, 265)
  handle.absarc(-31.5, 265, 41, Math.PI, Math.PI / 2, true)
  handle.lineTo(31.5, 306)
  handle.absarc(31.5, 265, 41, Math.PI / 2, 0, true)
  handle.lineTo(72.5, 233)
  handle.lineTo(62.5, 233)
  handle.lineTo(62.5, 265)
  handle.absarc(31.5, 265, 31, 0, Math.PI / 2)
  handle.lineTo(-31.5, 296)
  handle.absarc(-31.5, 265, 31, Math.PI / 2, Math.PI)
  handle.lineTo(-62.5, 233)
  handle.closePath()
  part(handle, 36, 10, outer)
  for (const side of [1, -1]) {
    const strap = part(rounded(-45.5, 0, 91, 248, 12), 34, 0.2, inlay)
    strap.rotation.y = Math.PI / 2
    strap.position.x = side * 67
    for (const y of [1, -1]) {
      const patch = new T.Shape()
      const point = (dx, dy) => [side * (168.5 - dx), y === 1 ? 248 - dy : dy]
      patch.moveTo(...point(66, 15))
      patch.quadraticCurveTo(...point(18, 18), ...point(15, 66))
      patch.quadraticCurveTo(...point(68, 68), ...point(66, 15))
      for (const z of [-1, 1]) part(patch, 1, 0, inlay, z * 45.5)
    }
  }
  return { bag, panels }
}

export function bagHolder() {
  const canvas = $('#bag'),
    feed = $('#feed')
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(dpr())
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(30, 1, 0.1, 20)
  camera.position.z = 5
  const { bag, panels } = briefcase()
  scene.add(bag)
  let tiltX = 0,
    tiltY = 0,
    turn = 0,
    hover = false,
    time = 0,
    frame,
    previous,
    from,
    openness = 0,
    opening = true,
    spin = 0,
    scroll = 0,
    exitYaw = 0
  const ease = bezier(0.22, 1, 0.36, 1)
  const compact = () => !wide.matches
  function animate(now) {
    const dt = Math.min(0.05, (now - previous) / 1000 || 0)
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
    const targetX = small
      ? w - parseFloat(getComputedStyle($('#projects header')).paddingLeft) - size * 0.62
      : w * 0.86
    const targetY = small ? lerp(127, 28, collapse) : room / 2
    const phase = clamp(t / 1.3)
    const u = opening ? 1 - (1 - phase) ** 3 : 1 - ease(t / 0.64)
    openness = opening ? u : Math.min(u, openness)
    const x = lerp(from.x, targetX, openness),
      y = lerp(from.y, targetY, openness) - Math.sin(phase * Math.PI) * (1 - phase * phase) * h * 0.0205
    const stretch = opening
      ? 1 - Math.exp(-5.4 * t) * (Math.cos(4.8 * t) + 0.68 * Math.sin(4.8 * t))
      : openness
    const px = lerp(from.size, size, stretch)
    const extent = Math.ceil((size * 1.85) / 2) * 2
    if (canvas.clientWidth !== extent) renderer.setSize(extent, extent)
    canvas.style.transform = 'translate3d(' + (x - extent / 2) + 'px,' + (y - extent / 2) + 'px,0)'
    const viewH = 10 * Math.tan(rad(15))
    const fullW = (w / h) * viewH
    camera.setViewOffset(w, h, Math.round(x - extent / 2), Math.round(y - extent / 2), extent, extent)
    bag.position.set((x / w - 0.5) * fullW, (0.5 - y / h) * viewH, 0)
    bag.scale.setScalar((px / 316 / h) * viewH)
    const k = 1 - Math.exp(-dt * 7)
    tiltX = lerp(tiltX, hover ? hover.x : 0, k)
    tiltY = lerp(tiltY, hover ? hover.y : 0, k)
    const yaw = small ? 0 : rad(-27)
    const arc = 1 - (1 - clamp(t / 0.7) ** 1.2) ** 3
    scroll = lerp(scroll, t > 0.7 ? feed.scrollTop : 0, 1 - Math.exp(-dt / 0.16))
    turn = lerp(turn, spin, k)
    const facing = opening
      ? yaw + rad(22 * t + 0.14 * scroll) + (Math.PI - yaw - rad(22 * 1.3)) * arc + turn
      : lerp(yaw, exitYaw, openness)
    bag.rotation.set(
      rad(-9.8) * openness + tiltY * 0.22,
      still.matches ? 0.42 : facing + tiltX * 0.32,
      lerp(rad(-25.318), -0.025 + 0.016 * Math.sin(0.75 * t), openness),
    )
    bag.scale.z *= opening ? 1 - 0.95 * (1 - clamp(t / 0.72)) ** 3 : 0.05 + 0.95 * openness
    bag.position.z = opening ? 0.18 * Math.sin(phase * Math.PI) * (1 - phase * phase) : 0
    for (const { material, tone } of panels) material.color.set(0x2e2e2e).lerp(tone, openness)
    renderer.render(scene, camera)
    if (opening || openness > 0) frame = requestAnimationFrame(animate)
    else canvas.hidden = true
  }
  canvas.onpointermove = (e) => {
    const b = canvas.getBoundingClientRect()
    hover = {
      x: clamp(((e.clientX - b.x) / b.width) * 3 - 1.5, -1, 1),
      y: clamp(((e.clientY - b.y) / b.height) * 3 - 1.5, -1, 1),
    }
  }
  canvas.onpointerleave = () => {
    hover = false
  }
  canvas.onclick = () => {
    spin += Math.PI
    hover = false
  }
  return (origin, open) => {
    cancelAnimationFrame(frame)
    time = previous = performance.now()
    opening = open
    from = origin
    canvas.hidden = false
    if (open) {
      scroll = spin = turn = 0
      openness = 0
    } else exitYaw = bag.rotation.y
    frame = requestAnimationFrame(animate)
  }
}
