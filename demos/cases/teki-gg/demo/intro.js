import { $, clamp, bezier, progress, lerp, rad, TAU, still } from './common.js'
import { wireModel } from './geometry.js'
import { walker } from './artwork.js'

export function loader(assets) {
  const canvas = document.createElement('canvas')
  canvas.width = 192
  canvas.height = 192
  canvas.style.cssText = 'width:96px;height:96px'
  $('#walker').replaceWith(canvas)
  const ctx = canvas.getContext('2d')
  ctx.setTransform(128 / 1547, 0, 0, 128 / 1547, 46, 32)
  let frame = 0
  const timer = setInterval(() => {
    ctx.clearRect(-600, -600, 2500, 2900)
    walker(ctx, assets, still.matches ? 0 : (frame++ % 14) / 14, true, true)
  }, 1000 / 14)
  return () => {
    clearInterval(timer)
    canvas.remove()
    $('#intro').style.background = 'none'
  }
}

const zoom = bezier(0, 0.3, 0.2, 1),
  turn = bezier(0, 0.58, 0.39, 1),
  swing = bezier(0.63, 0.01, 0.15, 1)
const draw = bezier(0.97, 0, 0.51, 0.99),
  arrive = bezier(0.2, 0.8, 0.2, 1)
const schedule = [
  ['status', 1.13, 1.3, 0.93, -30],
  ['mascot', 1.45, 0.85, -0.25, 0],
  ['socials', 1.63, -0.26, -0.18, -1],
  ['workAhead', 1.95, 0.62, 1.24, 0],
]

function guide([key, at, x, y, yaw]) {
  const box = document.createElement('div')
  box.className = 'guide'
  box.innerHTML =
    '<i></i><i style="left:100%"></i><i style="top:100%"></i><i style="left:100%;top:100%"></i><span></span>'
  const pen = document.createElement('div')
  pen.className = 'pen'
  pen.innerHTML =
    '<svg width="27" height="27" viewBox="0 0 20 20"><path d="M3.44 2.44Q4 1.6 5.03 2.1L16.03 6.22Q18.1 7.3 16 9.1L11.24 10.24 10.08 14.86Q8.7 17 7.22 15L3.1 4Q2.7 3 3.44 2.44Z" fill="#ff24bd" stroke="white"/></svg>'
  pen.insertAdjacentHTML(
    'beforeend',
    '<svg class="cross" width="24" height="24"><path d="M12 4V20M4 12H20" stroke="white" stroke-width="3"/><path d="M12 4V20M4 12H20" stroke="#ff24bd" stroke-width="1.5"/></svg><svg class="hand" width="25" height="25" viewBox="0 0 25 25"><path d="M7 20L3 13Q2 10 5 11L8 14V7Q8 4 10 5V11V4Q11 1 13 4V11L14 4Q17 3 17 6V12L18 7Q21 6 21 10L20 17Q16 24 7 20Z" fill="white" stroke="#ff24bd" stroke-width="1.6"/></svg>',
  )
  $('#guides').append(box, pen)
  return { key, at, x, y, yaw, box, pen }
}

export function choreography(model) {
  const wirePole = wireModel(model.pole)
  const guides = schedule.map(guide)
  for (const g of guides) g.wire = wireModel(model.signs[g.key].anchor)
  const { root, pole, signs } = model
  function pose(t) {
    const travel = swing(progress(t, 3.81, 1.58))
    root.rotation.y = rad(7 * t - 196 * (1 - turn(t / 4.95)) - 360) * (1 - travel)
    pole.visible = t > 0.3
    wirePole(t < 3.17)
    for (const [i, g] of guides.entries()) {
      const sign = signs[g.key]
      const start = 3.02 + i * 0.043
      const pulse = progress(t, start, 0.17)
      const rebound = Math.max(0, t - start - 0.17)
      const compression =
        0.15 * (pulse - Math.min(1, rebound * 9)) +
        0.035 * Math.sin((TAU * rebound) / 0.33) * Math.exp(-9 * rebound)
      sign.board.scale.setScalar(1 - compression)
      sign.board.rotation.x = compression * 0.62
      sign.board.rotation.y = (g.key === 'socials' ? -1 : 1) * compression
      sign.anchor.rotation.y = rad(g.yaw) * (1 - arrive(progress(t, g.at + 0.85, 0.9)))
      g.wire(t < start + 0.16)
    }
    return { travel, zoom: lerp(1.9, 1, zoom(t / 5.25)) }
  }
  // Layout is measured on the face-on camera. Its selection rectangles
  // stay in screen space while the actual sign spins through them.
  const frames = {
    status: [103.7, -55.5, 101.3, 487.8, 1.08, 0.4],
    mascot: [-177.8, -363.5, 364.9, 282, 0.95, -0.1],
    socials: [-444.3, -51.8, 176.2, 203, 0.12, -0.06],
  }
  function overlay(t, w, h) {
    for (const { key, at, x, y, box, pen } of guides) {
      if (!frames[key]) {
        box.hidden = pen.hidden = true
        continue
      }
      const [x0, y0, bw, bh, ex, ey] = frames[key]
      const scale = Math.min(h / 900, w / 1024)
      const a = arrive(progress(t, at - 1, 0.98))
      const p = draw(progress(t, at, 0.8))
      const after = progress(t, 3.35, 0.15)
      const social = key === 'socials'
      const drag = social ? arrive(progress(t, 2.55, 0.62)) : 0
      const left = w / 2 + (x0 + (social ? (1 - p) * bw : 0) + drag * 148) * scale
      const top = h / 2 + (y0 + drag * 4) * scale
      const width = Math.max(1, bw * scale * p),
        height = Math.max(1, bh * scale * p)
      box.hidden = p < 0.001 || after >= 1 || key === 'workAhead'
      Object.assign(box.style, {
        left: left + 'px',
        top: top + 'px',
        width: width + 'px',
        height: height + 'px',
        opacity: 1 - after,
      })
      box.lastChild.textContent = Math.round(width) + ' × ' + Math.round(height)
      const leave = progress(t, social ? 3.17 : at + 0.84, 0.85) ** 3
      const grab = social ? arrive(progress(t, 2.23, 0.3)) : 0
      const px = lerp(lerp(x * w, left + width * (social ? grab * 0.51 : 1), a), w * ex, leave)
      const py = lerp(
        lerp(y * h, top + height * (1 - grab * 0.49), a) - Math.sin(a * Math.PI) * 90,
        h * ey,
        leave,
      )
      pen.hidden = leave >= 1
      pen.dataset.tool = grab > 0.64 ? 'hand' : a > 0.94 && p < 0.99 ? 'cross' : 'arrow'
      const shift = pen.dataset.tool === 'arrow' ? 4 : 12
      pen.style.transform =
        'translate(' +
        (px - shift) +
        'px,' +
        (py - shift) +
        'px) rotate(' +
        ((x - 0.5) * 85 * (1 - a) + leave * 50) +
        'deg) scale(' +
        (1 + 5 * (1 - a)) +
        ')'
    }
  }
  function reveal(renderer, scene, camera, t, height) {
    if (t < 1.13 || t >= 3.35) return
    const windows = guides.filter((g) => !g.box.hidden && g.box.offsetWidth > 1)
    if (!windows.length) return
    wirePole(false)
    for (const g of guides) g.wire(false)
    renderer.setScissorTest(true)
    for (const { box } of windows) {
      renderer.setScissor(
        box.offsetLeft,
        height - box.offsetTop - box.offsetHeight,
        box.offsetWidth,
        box.offsetHeight,
      )
      renderer.render(scene, camera)
    }
    renderer.setScissorTest(false)
  }
  return { pose, overlay, reveal }
}

export function checker(canvas, offsetX = 0, offsetY = 0, scale = 1) {
  const ctx = canvas.getContext('2d')
  const w = canvas.clientWidth,
    h = canvas.clientHeight,
    k = Math.min(devicePixelRatio, 2)
  canvas.width = w * k
  canvas.height = h * k
  ctx.scale(k, k)
  ctx.fillStyle = '#f9f9fb'
  ctx.fillRect(0, 0, w, h)
  const radius = 1.9 * Math.hypot(w / 2, h / 2),
    pitch = 60 * scale
  const project = (a, b) => {
    const x = a * pitch + offsetX - w / 2,
      y = b * pitch + offsetY - h / 2
    const length = Math.hypot(x, y) / radius
    const ratio = length ? Math.tan(Math.min(1.2, length)) / length : 1
    return [w / 2 + x * ratio, h / 2 + y * ratio]
  }
  ctx.beginPath()
  for (let i = -5; i < w / pitch + 5; i++)
    for (let j = -5; j < h / pitch + 5; j++) {
      if ((i + j) % 2 !== 0) continue
      ctx.moveTo(...project(i, j))
      ctx.lineTo(...project(i + 1, j))
      ctx.lineTo(...project(i + 1, j + 1))
      ctx.lineTo(...project(i, j + 1))
      ctx.closePath()
    }
  ctx.fillStyle = '#fff'
  ctx.fill()
}
