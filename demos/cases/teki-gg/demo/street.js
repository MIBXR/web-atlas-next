import * as T from 'three'
import { $, all, clamp, dpr, lerp, mod, progress, rad, Spring, still, TAU, wide } from './common.js'
import { vec } from './geometry.js'
import { assemble, order } from './structure.js'
import { attachStickers } from './stickers.js'
import { illuminate } from './lamps.js'
import { checker, choreography } from './intro.js'

const pitch = rad(12.7),
  distance = 10.8,
  fov = 25
const tangent = Math.tan(rad(fov) / 2)
const lens = tangent * (Math.tan(rad(0.5)) / tangent) ** 0.99
const focus = ((distance / Math.cos(pitch)) * tangent) / lens
const retreat = focus - distance / Math.cos(pitch)

function project(object, camera, w, h, x, y, z = 0) {
  const p = vec(x, y, z).applyMatrix4(object.matrixWorld).project(camera)
  return { x: ((p.x + 1) * w) / 2, y: ((1 - p.y) * h) / 2 }
}

function bounds(piece, camera, w, h) {
  const points = []
  for (const x of [-1, 1])
    for (const y of [-1, 1])
      for (const z of [0, -piece.design.depth]) {
        points.push(project(piece.board, camera, w, h, (x * piece.w) / 2, (y * piece.h) / 2, z))
      }
  const xs = points.map((p) => p.x),
    ys = points.map((p) => p.y)
  const left = Math.min(...xs),
    top = Math.min(...ys)
  return { x: left, y: top, w: Math.max(...xs) - left, h: Math.max(...ys) - top }
}

function align(camera, w, h, cx, cy, view) {
  const fullW = Math.max(cx, w - cx) * 2,
    fullH = Math.max(cy, h - cy) * 2
  camera.near = camera.position.length() - 30
  camera.far = camera.position.length() + 30
  camera.fov = T.MathUtils.radToDeg(2 * Math.atan((view * fullH) / h))
  camera.setViewOffset(fullW, fullH, fullW / 2 - cx, fullH / 2 - cy, w, h)
  camera.updateMatrixWorld()
}

function floatSigns(signs, index, t, scale, w, enter, room, leans) {
  const radius = Math.max(1.7 / Math.sin(0.27), (w / scale / 2 + 0.85) / Math.sin(0.54))
  order.forEach((key, i) => {
    const distance = mod(i - index + 2, 4) - 2
    const step = distance + enter + 0.12 * room.aside * clamp(distance, -1, 1)
    const angle = step * 0.27,
      near = Math.exp(-((step / 0.62) ** 2))
    const zoom = lerp(0.6, room.scale, near),
      phase = 1.9 * i
    const bob = Math.sin((t * TAU) / 4.4 + phase) * 0.055
    const sway = Math.sin((t * TAU) / 6.8 + phase * 1.7) * 0.12
    const { anchor, design, tint } = signs[key]
    design.halo.value = near ** 2
    tint.opacity = 0.48 * (1 - near)
    anchor.rotation.set(
      0,
      Math.tanh(step) * 0.36 + sway * room.float * (0.5 + 0.5 * near) + leans[i].value,
      -angle - 0.3 * leans[i].value,
      'ZYX',
    )
    anchor.position.set(
      radius * Math.sin(angle) + room.x,
      2.2 - radius * (1 - Math.cos(angle)) + bob * zoom * room.float + room.y,
      -Math.abs(step) * 0.9,
    )
    anchor.scale.setScalar(zoom)
    anchor.visible = Math.abs(step) < 1.87
  })
}

function dispose(model) {
  model.root.traverse((obj) => {
    obj.geometry?.dispose()
    if (obj.material) for (const material of [obj.material].flat()) material.dispose()
  })
  model.signs.status.screens.forEach((s) => s.texture.dispose())
}

export function street({ assets, art, stickers, weather, track, audio, tooltip, onOpen, onSwing }) {
  const canvas = $('#sign'),
    stage = $('#street'),
    targets = $('#targets'),
    intro = $('#intro')
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(dpr())
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera()
  const clock = { value: 0 }
  const rail = new Spring(0, TAU / 8.6, 0.88),
    push = new Spring(0, 0.32, 0.68)
  const nod = new Spring(0, 0.62, 0.8)
  const swing = new Spring(0, 1.12, 0.59)
  const leans = order.map((_, i) => new Spring(0, TAU / (11 + 1.3 * i), 0.46))
  const arrival = new Spring(3.4, TAU / 5, 0.92)
  arrival.target = 0
  const room = { x: 0, y: 0, scale: 1, aside: 0, float: 1 }
  const controls = all('[data-sign]')
  const layout = {}
  let model,
    choreo,
    compact,
    width,
    height,
    scale,
    ready = false,
    swung = false,
    paused = false
  let elapsed = 0,
    previous = 0,
    frameId = 0,
    drawn = -1,
    animated = -1,
    zoom = 0,
    hot = '',
    hold = null
  let zoomCenter = null,
    lastStep = 0,
    lastHover = 0,
    tiltX = 0,
    tiltY = 0,
    finished
  let detached = false,
    workPhase = 0,
    socialPhase = 0
  const end = new Promise((resolve) => (finished = resolve))
  const nameOf = (key) => (key === 'clock' || key === 'music' ? 'status' : key)
  const active = () => order[mod(Math.round(rail.target), 4)]
  const wash = document.createElement('div')
  wash.className = 'wash'
  canvas.after(wash)
  function resize() {
    const next = !wide.matches
    width = stage.clientWidth
    height = stage.clientHeight
    renderer.setSize(width, height, false)
    scale = Math.min((width - 32) / 3.34, (height - 12) / 3.3)
    if (!next) checker($('#checker'))
    if (next !== compact) {
      if (model) {
        scene.remove(model.root)
        dispose(model)
        elapsed = 9
        tooltip.hide()
        hot = ''
        $('#guides').replaceChildren()
      }
      compact = next
      stage.classList.toggle('compact', compact)
      model = assemble(assets, art, compact)
      attachStickers(model, stickers, compact, clock)
      scene.add(model.root)
      choreo = !compact && !ready && elapsed < 6 ? choreography(model) : null
      drawn = -1
    }
    wake()
  }
  function pose(t, dt) {
    const { root, signs } = model
    const resting = still.matches ? 0 : t
    let travel = 1
    if (compact) {
      const entering = ready || still.matches ? 0 : t > 0.14 ? arrival.step(dt) : 3.4
      const response = 1 - Math.exp(-dt * 8)
      room.float = lerp(room.float, hot ? 0 : 1, response)
      room.aside = lerp(room.aside, hot ? 1 : 0, response)
      room.y = lerp(room.y, hot === 'clock' ? -0.64 : 0, response)
      room.scale = lerp(room.scale, hot === 'clock' ? 0.77 : 1, response)
      room.x = lerp(room.x, hot === 'music' && width > 530 ? -1.04 : 0, response)
      for (const lean of leans) {
        lean.target = still.matches
          ? 0
          : clamp((rail.velocity - (ready ? 0 : arrival.velocity)) * 0.075, -0.4, 0.4)
        lean.step(dt)
      }
      floatSigns(signs, rail.step(dt), resting, scale, width, entering, room, leans)
      camera.position.set(
        0,
        2.14 - distance * Math.tan(pitch) - Math.sin(pitch) * retreat,
        distance + Math.cos(pitch) * retreat,
      )
      camera.rotation.set(pitch, 0, 0)
      align(camera, width, height, width / 2, height / 2 + 6, height / (2 * scale * focus))
      canvas.style.opacity = clamp(t / 0.4)
      stage.style.setProperty('--cover', 1 - clamp(t / 0.45))
    } else {
      const pose = choreo ? choreo.pose(t) : { travel: 1, zoom: 1 }
      travel = pose.travel
      const fitted = Math.max(1, (0.82 * height) / (width / 2))
      const begin = (distance * tangent) / lens
      const middle = (3.13 - (2620 * 0.0008 * 1.09 * 0.88) / 2 + 5.38 + (1632 * 0.0008 * 1.09 * 1.23) / 2) / 2
      camera.position.set(
        0,
        lerp(middle, 1.27 - Math.sin(pitch) * retreat, travel),
        lerp(begin, distance + Math.cos(pitch) * retreat, travel),
      )
      camera.rotation.set(pitch * travel, 0, rad(4) * travel)
      const view = lens * lerp(pose.zoom * Math.max(1, (0.9 * height) / width), fitted, travel)
      align(camera, width, height, lerp(0.5, 0.75, travel) * width, height / 2, view)
      const settling = t - 3.81
      if (settling > 0 && settling < 4) {
        const prev = lastStep
        lastStep = travel * TAU
        swing.velocity -= (lastStep - prev) * 0.3
      }
      const sway = swing.step(dt)
      signs.socials.swing.rotation.x = sway + 0.023 * Math.sin(resting * 1.74)
      signs.status.swing.rotation.x = sway * 0.78
      stage.style.setProperty('--reveal', travel)
      stage.style.background = travel === 1 ? '' : 'white'
      if (travel > 0 && travel < 1)
        checker($('#checker'), 150 * (1 - travel), 0, 1 + 0.4 * Math.sin(Math.PI * travel))
      if (travel === 1 && choreo) {
        checker($('#checker'))
        choreo = null
        $('#guides').replaceChildren()
      }
      cameraZoom(dt)
    }
    if (!swung && (compact || t >= 3.81)) {
      swung = true
      onSwing()
    }
    const pressure = push.step(dt)
    if (travel === 1) {
      signs.workAhead.board.scale.setScalar(1 - 0.12 * pressure)
      signs.workAhead.board.rotation.set(0.1 * tiltY * pressure, 0.12 * tiltX * pressure, 0)
      signs.mascot.swing.rotation.y = nod.step(dt) + art.face.angle(t)
    }
    root.updateMatrixWorld(true)
    model.shadow?.(signs)
    for (const key of order) layout[key] = bounds(signs[key], camera, width, height)
    if (choreo) choreo.overlay(t, width, height)
  }

  function cameraZoom(dt) {
    const amount = hot && hot !== 'mascot' && !still.matches ? 1 : 0
    zoom = lerp(zoom, amount, 1 - Math.exp(-dt * 6))
    if (hot && model.signs[nameOf(hot)]) {
      const p = model.signs[nameOf(hot)].board.getWorldPosition(vec())
      if (!zoomCenter) zoomCenter = p
      else zoomCenter.lerp(p, 1 - Math.exp(-dt * 10))
    }
    if (zoomCenter && zoom > 0.001) {
      const axis = new T.Quaternion().setFromEuler(
        new T.Euler(rad(-1.9 * tiltY * zoom), rad(-1.9 * tiltX * zoom), 0),
      )
      camera.position
        .sub(zoomCenter)
        .applyQuaternion(axis)
        .multiplyScalar(1 - 0.075 * zoom)
        .add(zoomCenter)
      camera.quaternion.premultiply(axis)
      camera.position.x += tiltX * 0.1 * zoom
      camera.position.y -= tiltY * 0.1 * zoom
      camera.updateMatrixWorld()
    }
  }

  function placeTargets() {
    for (const el of controls) {
      const key = el.dataset.sign,
        sign = nameOf(key),
        box = layout[sign]
      const x = box.x,
        y = box.y + (key === 'music' ? (box.h * 2) / 3 : 0)
      const w = box.w,
        h = box.h * (key === 'music' ? 1 / 3 : key === 'clock' ? 2 / 3 : 1)
      const pad = key === 'mascot' ? 0.11 : 0
      el.hidden = !model.signs[sign].anchor.visible
      Object.assign(el.style, {
        left: x + 'px',
        top: y + h * pad + 'px',
        width: w + 'px',
        height: h * (1 - 2 * pad) + 'px',
      })
      el.tabIndex = compact && active() !== sign ? -1 : 0
      if (key === hot) tooltip.position({ x, y: y + stage.getBoundingClientRect().top, w, h })
    }
    const selected = hot && hot !== 'mascot'
    wash.style.opacity = selected ? 1 : 0
    if (selected) {
      const b = layout[nameOf(hot)]
      const x = b.x - 5,
        y = b.y - 5,
        r = x + b.w + 10,
        bottom = y + b.h + 10
      wash.style.clipPath =
        'polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,' +
        [
          [x, y],
          [r, y],
          [r, bottom],
          [x, bottom],
          [x, y],
        ]
          .map(([a, b]) => a + 'px ' + b + 'px')
          .join(',') +
        ')'
    }
  }
  function paint(ms) {
    frameId = 0
    if (paused || document.hidden) return
    const dt = previous ? Math.min(0.1, (ms - previous) / 1000) : 0
    previous = ms
    elapsed += dt
    const t = still.matches ? 10 : elapsed
    clock.value = still.matches ? 0 : t
    pose(t, dt)
    const playing = audio.samplePreviewSpectrum()
    if (drawn < 0 || ms - drawn > 1000 / (playing ? 30 : 22)) {
      illuminate(model.signs.status.screens, weather, track, playing, clock.value)
      art.paintHead(clock.value)
      drawn = ms
    }
    if (ms - animated >= 1000 / 14) {
      if (!detached && ((!still.matches && hot === 'workAhead') || workPhase)) {
        workPhase = (workPhase + 1) % 14
        art.paintWork(workPhase / 14)
      }
      if ((!still.matches && hot === 'socials') || socialPhase) {
        socialPhase = (socialPhase + 1) % 14
        art.paintSocial(socialPhase / 14)
      }
      animated = ms
    }
    renderer.render(scene, camera)
    choreo?.reveal(renderer, scene, camera, t, height)
    placeTargets()
    if (!ready && t >= (compact ? 2 : 5.95)) {
      ready = true
      intro.hidden = true
      targets.inert = false
      stage.classList.add('settled')
      finished()
    }
    wake()
  }
  function wake() {
    if (!frameId && !paused && !document.hidden) frameId = requestAnimationFrame(paint)
  }
  function select(key) {
    if (hot === key || !ready) return
    hot = key
    if (!key || key === 'mascot') {
      tooltip.hide()
      return
    }
    tooltip.show(key, compact)
    const b = layout[nameOf(key)]
    audio.play('hover', { pan: audio.pan(b.x + b.w / 2), volume: 0.55 + 0.45 * clamp(lastHover / 2200) })
  }
  function feedback(e, el) {
    const key = el.dataset.sign
    const b = el.getBoundingClientRect()
    tiltX = clamp(((e.clientX - b.left) / b.width) * 2 - 1, -1, 1)
    tiltY = clamp(((e.clientY - b.top) / b.height) * 2 - 1, -1, 1)
    lastHover = Math.hypot(e.movementX, e.movementY) * 60
    if (key === 'mascot') {
      art.face.move(221 + tiltX * 241, 213 + tiltY * 188, e.movementX * 1.75, e.movementY * 1.75, elapsed)
    }
  }
  const goTo = (key) => {
    const index = order.indexOf(nameOf(key))
    rail.target += mod(index - rail.target + 2, 4) - 2
    select('')
  }
  function activate(key, x) {
    if (compact && active() !== nameOf(key)) {
      goTo(key)
      return
    }
    if (key === 'workAhead') {
      push.target = 0
      const {
        board,
        design: { unit },
      } = model.signs.workAhead
      const origin = project(
        board,
        camera,
        width,
        height,
        (art.grip.x - 1230.5) * unit,
        (1290 - art.grip.y) * unit,
      )
      const b = layout.workAhead
      const top = stage.getBoundingClientRect().top
      select('')
      onOpen({ x: origin.x, y: origin.y + top, size: b.w * 0.17, hex: { ...b, y: b.y + top } })
    } else if (key === 'mascot') {
      const b = layout.mascot
      const side = x > b.x + b.w / 2 ? 1 : -1
      nod.velocity += side * 6
      if (art.face.knock(side, elapsed)) audio.play('whirl', { pan: 0.3 * side })
      audio.play('knock', { pan: side * 0.3, pitch: Math.min(7, Math.abs(nod.velocity) * 0.65) })
    } else if (hot === key) tooltip.activate(key)
    else select(key)
  }
  for (const el of controls) {
    const key = el.dataset.sign
    el.onpointerenter = (e) => {
      if (e.pointerType === 'touch' || hold) return
      feedback(e, el)
      select(key)
    }
    el.onpointermove = (e) => {
      if (e.pointerType !== 'touch' || key === 'mascot') feedback(e, el)
    }
    el.onfocus = () => {
      if (el.matches(':focus-visible')) select(key)
    }
    el.onblur = (e) => {
      if (!compact && !hold && !e.relatedTarget?.closest('#tooltip')) tooltip.scheduleHide()
    }
    el.onclick = (e) => {
      if (!e.detail) activate(key, el.getBoundingClientRect().x)
    }
  }
  $('#tooltip').addEventListener('click', () => {
    if (hot === 'workAhead') activate('workAhead')
  })
  stage.addEventListener('pointerdown', (e) => {
    if (!ready || e.button !== 0 || hold) return
    const key = e.target.closest('[data-sign]')?.dataset.sign
    if (!key && !compact) return
    hold = { x: e.clientX, y: e.clientY, index: rail.value, key, id: e.pointerId, samples: [] }
    e.target.setPointerCapture(e.pointerId)
    if (key === 'workAhead' && (!compact || active() === key)) {
      push.target = 1
      audio.play('squeeze')
    }
  })
  stage.addEventListener('pointermove', (e) => {
    if (hold?.id !== e.pointerId) return
    const dx = e.clientX - hold.x
    if (!compact) return
    if (!hold.drag) {
      if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(e.clientY - hold.y)) return
      hold.drag = true
      select('')
      push.target = 0
      hold.x = e.clientX
      if (hold.key === 'workAhead') {
        audio.release()
        audio.play('letGo')
      }
    }
    const samples = hold.samples
    samples.push({ x: e.clientX, t: e.timeStamp })
    while (samples.length > 2 && e.timeStamp - samples[0].t > 90) samples.shift()
    rail.target = hold.index - (e.clientX - hold.x) / (1.7 * scale)
    rail.omega = 46
    rail.damping = 1
  })
  const release = (e) => {
    if (!hold || hold.id !== e.pointerId) return
    const { key, drag, index, samples } = hold
    hold = null
    push.target = 0
    audio.release()
    if (drag) {
      const first = samples[0],
        last = samples.at(-1)
      const speed =
        e.timeStamp - last.t < 60 && last.t > first.t
          ? ((first.x - last.x) * 1000) / ((last.t - first.t) * 1.7 * scale)
          : 0
      const center = Math.round(index),
        predicted = rail.target + 0.16 * speed - center
      const target = Math.trunc(predicted) + (Math.abs(predicted % 1) > 0.2 ? Math.sign(predicted) : 0)
      const nearest = Math.round(rail.target)
      rail.target = clamp(center + target, Math.min(center - 1, nearest), Math.max(center + 1, nearest))
      rail.omega = 8.6
      rail.damping = 0.88
      return
    }
    if (!key) return
    if (
      e.type === 'pointerup' &&
      document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-sign]')?.dataset.sign === key
    )
      activate(key, e.clientX)
    else if (key === 'workAhead') audio.play('letGo')
  }
  stage.addEventListener('pointercancel', release)
  stage.addEventListener('pointerup', release)
  stage.addEventListener(
    'wheel',
    (e) => {
      if (!compact || Math.abs(e.deltaX) < Math.abs(e.deltaY)) return
      e.preventDefault()
      if (performance.now() - lastStep > 350) {
        rail.target += Math.sign(e.deltaX)
        lastStep = performance.now()
        select('')
      }
    },
    { passive: false },
  )
  window.addEventListener('pointermove', (e) => {
    if (!hold && hot && e.pointerType !== 'touch' && !e.target.closest('[data-sign],#tooltip')) {
      if (hot === 'mascot') select('')
      else tooltip.scheduleHide()
    } else tooltip.cancelHide()
  })
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') select('')
    if (!paused && compact && ['ArrowRight', 'ArrowLeft'].includes(e.key)) {
      rail.target += e.key === 'ArrowRight' ? 1 : -1
      select('')
    }
  })
  window.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('#tooltip,[data-sign]')) select('')
  })
  document.addEventListener('visibilitychange', () => {
    previous = 0
    wake()
  })
  tooltip.onDismiss = () => select('')
  targets.inert = true
  resize()
  new ResizeObserver(resize).observe(stage)
  return {
    end,
    freeze(value) {
      paused = value
      if (!paused) {
        previous = 0
        wake()
      }
    },
    detach() {
      detached = true
      art.paintWork(workPhase / 14, false)
    },
    land() {
      detached = false
      art.paintWork(workPhase / 14)
    },
    dismiss() {
      select('')
    },
  }
}
