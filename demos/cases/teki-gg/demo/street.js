import * as T from 'three'
import { $, all, clamp, dpr, lerp, mod, rad, Spring, still, TAU, wide } from './common.js'
import { vec, uniformDepth } from './geometry.js'
import { assemble, order } from './structure.js'
import { attachStickers } from './stickers.js'
import { illuminate, lampPower } from './lamps.js'
import { checker, choreography } from './intro.js'
import { SOCIAL_RUN_DURATION } from './artwork.js'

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

// Exact camera alignment matching original m() in 3_ifbp_bopq9q.js (including aspect = fullW / fullH!)
function align(camera, w, h, cx, cy, view) {
  const fullW = Math.max(cx, w - cx) * 2,
    fullH = Math.max(cy, h - cy) * 2
  const camDist = camera.position.length()
  camera.near = Math.max(0.05, camDist - 30)
  camera.far = camDist + 30
  camera.aspect = fullW / fullH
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
    const { anchor, design, fade } = signs[key]
    design.halo.value = near ** 2
    fade.value = 0.48 * (1 - near)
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
    intro = $('#intro'),
    checkerEl = $('#checker')
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    stencil: true,
    powerPreference: 'low-power',
  })
  renderer.debug.checkShaderErrors = false
  renderer.setPixelRatio(dpr())
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera()
  const clock = { value: 0 }

  // Springs matching original physics
  const rail = new Spring(0, TAU / 8.6, 0.88)
  const nod = new Spring(0, 0.62, 0.8)
  const swing = new Spring(0, 1.12, 0.59)
  const nudgeSocials = new Spring(0, 0.64, 0.5)
  const nudgeStatus = new Spring(0, 0.64, 0.5)
  const leans = order.map((_, i) => new Spring(0, TAU / (11 + 1.3 * i), 0.46))
  const arrival = new Spring(3.4, TAU / 5, 0.92)
  arrival.target = 0
  const checkerSpringX = new Spring(0, 1.0, 0.6)
  const checkerSpringScale = new Spring(1, 1.0, 0.6)

  // WorkAhead press -> coil -> release -> catch state machine (matches hN in 3_ifbp_bopq9q.js)
  const workPress = {
    mode: 'idle', // 'idle' | 'pressing' | 'coiling' | 'releasing' | 'returning'
    r: 0,
    t: 0,
    strength: 0,
    tiltX: 0,
    tiltY: 0,
    pendingOpen: null,
  }

  const room = { x: 0, y: 0, scale: 1, aside: 0, float: 1 }
  const controls = all('[data-sign]')
  const targetCache = new WeakMap()
  const layout = {}

  let model,
    choreo,
    compact,
    width = 1,
    height = 1,
    stageTop = 0,
    scale = 1,
    ready = false,
    swung = false,
    paused = false
  let elapsed = 0,
    previous = 0,
    frameId = 0,
    drawn = -1,
    zoom = 0,
    workZoom = 0,
    hot = '',
    hold = null
  let zoomCenter = null,
    lastStep = 0,
    lastHover = 0,
    tiltX = 0,
    tiltY = 0,
    finished
  let detached = false
  // Smooth continuous walker phase (oR) & Socials run-out clock (oc)
  let workPhase = 0,
    workSpeed = 0,
    workSettling = null,
    lastWorkUpload = 0
  let socialTime = 0,
    socialRunning = false,
    lastSocialUpload = 0
  let lastCheckerX = 0,
    lastCheckerY = 0,
    lastCheckerS = 1

  const end = new Promise((resolve) => (finished = resolve))
  const nameOf = (key) => (key === 'clock' || key === 'music' ? 'status' : key)
  const active = () => order[mod(Math.round(rail.target), 4)]

  function updateStageTop() {
    stageTop = stage.getBoundingClientRect().top
  }

  function resize() {
    const next = !wide.matches
    width = stage.clientWidth || window.innerWidth
    height = stage.clientHeight || window.innerHeight
    updateStageTop()
    const ratio = dpr()
    renderer.setPixelRatio(ratio)
    renderer.setSize(width, height, false)
    scale = Math.min((width - 32) / 3.34, (height - 12) / 3.3)
    if (!next) checker(checkerEl)
    if (next !== compact) {
      if (model) {
        choreo?.dispose()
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
      choreo = !compact && !ready && elapsed < 6 ? choreography(model, scene) : null
      renderer.compile(scene, camera)
      drawn = -1
    }
    wake()
  }

  function stepWorkPress(dt, signs) {
    const piece = signs.workAhead
    const b = piece.board
    if (workPress.mode === 'idle') {
      b.scale.set(1, 1, 1)
      b.position.z = 0
      b.rotation.set(0, 0, 0)
      return
    }
    if (workPress.mode === 'pressing' || workPress.mode === 'coiling') {
      const rate = workPress.mode === 'coiling' ? 18 : 11
      workPress.r = lerp(workPress.r, 1, 1 - Math.exp(-dt * rate))
      const r = workPress.r
      b.scale.set(1 - 0.1 * r, 1 - 0.125 * r, 1 - 0.45 * r)
      b.position.z = -0.055 * r
      b.rotation.set(0.1 * workPress.tiltY * r, 0.12 * workPress.tiltX * r, 0)
      if (workPress.mode === 'coiling' && r >= 0.78) {
        workPress.mode = 'releasing'
        workPress.t = 0
        workPress.strength = r
        const openFn = workPress.pendingOpen
        workPress.pendingOpen = null
        openFn?.()
      }
      return
    }
    if (workPress.mode === 'releasing') {
      workPress.t += dt
      const T = workPress.t
      const E = workPress.strength * Math.exp(-7.8 * T)
      const P = workPress.strength * Math.exp(-5.4 * T)
      if (E < 0.001 && P < 0.001) {
        workPress.mode = 'idle'
        workPress.r = 0
        b.scale.set(1, 1, 1)
        b.position.z = 0
        b.rotation.set(0, 0, 0)
        return
      }
      const F = (TAU * T) / 0.36
      const L = E * (Math.cos(F) - 0.95 * Math.sin(F))
      const B = 0.2 * workPress.strength * Math.exp(-7.8 * 0.78 * T) * Math.sin(0.9 * F)
      const D = 1 + 0.16 * (1 - Math.exp(-4.5 * T)) * Math.exp(-3.2 * T)
      b.scale.set((1 - 0.11 * L) * D, (1 - 0.135 * L) * D, 1 - 0.48 * L)
      b.position.z = -0.06 * L + 0.09 * Math.exp(-4.5 * T) * (1 - Math.exp(-12 * T))
      b.rotation.set(0.58 * B + 0.1 * workPress.tiltY * L, B + 0.12 * workPress.tiltX * L, 0)
      // Subtle recoil wave on adjacent armed signs
      if (!compact && P > 0.01) {
        const wave = rad(2.0) * P * Math.sin((TAU * T) / 0.56)
        nudgeSocials.velocity += wave * 4 * dt * 60
        nudgeStatus.velocity -= wave * 4 * dt * 60
      }
      return
    }
    if (workPress.mode === 'returning') {
      workPress.t += dt
      const T = workPress.t - 0.52 // catch impact when briefcase lands back in walker's hand
      if (T <= 0) {
        b.scale.set(1, 1, 1)
        b.position.z = 0
        b.rotation.set(0, 0, 0)
        return
      }
      const E = 0.72 * Math.exp(-8.5 * T)
      if (E < 0.001) {
        workPress.mode = 'idle'
        workPress.r = 0
        b.scale.set(1, 1, 1)
        b.position.z = 0
        b.rotation.set(0, 0, 0)
        return
      }
      const F = (TAU * T) / 0.34
      const L = E * Math.sin(F)
      b.scale.set(1 - 0.09 * L, 1 - 0.11 * L, 1 - 0.36 * L)
      b.position.z = -0.05 * L
      b.rotation.set(0.06 * L, -0.08 * L, 0)
    }
  }

  function pose(t, dt) {
    const { root, signs } = model
    const resting = still.matches ? 0 : t
    let travel = 1

    // Drive lamp power-on fluorescent flicker during desktop intro (1.95..3.11)
    const lampMats = signs.status.lampMaterials
    if (lampMats) {
      for (let i = 0; i < lampMats.length; i++) {
        lampMats[i].uniforms.uPower.value = compact || ready ? 1 : lampPower(t, i, 1.95, 1.0)
      }
    }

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
      uniformDepth.value = focus
      align(camera, width, height, width / 2, height / 2 + 6, height / (2 * scale * focus))
      canvas.style.opacity = String(clamp(t / 0.4))
      stage.style.setProperty('--cover', String(1 - clamp(t / 0.45)))
    } else {
      const p = choreo ? choreo.pose(t) : { travel: 1, zoom: 1 }
      travel = p.travel
      const fitted = Math.max(1, (0.82 * height) / (width / 2))
      const begin = (distance * tangent) / lens
      const middle =
        (3.13 - (2620 * 0.0008 * 1.09 * 0.88) / 2 + 5.38 + (1632 * 0.0008 * 1.09 * 1.23) / 2) / 2
      camera.position.set(
        0,
        lerp(middle, 1.27 - Math.sin(pitch) * retreat, travel),
        lerp(begin, distance + Math.cos(pitch) * retreat, travel),
      )
      camera.rotation.set(pitch * travel, 0, rad(4) * travel)
      uniformDepth.value = camera.position.length()
      const view = lens * lerp(p.zoom * Math.max(1, (0.9 * height) / width), fitted, travel)
      align(camera, width, height, lerp(0.5, 0.75, travel) * width, height / 2, view)

      const settling = t - 3.81
      if (settling > 0 && settling < 4) {
        const prev = lastStep
        lastStep = travel * TAU
        swing.velocity -= (lastStep - prev) * 0.3
      }
      const sway = swing.step(dt)
      const nSoc = nudgeSocials.step(dt)
      const nSta = nudgeStatus.step(dt)
      signs.socials.swing.rotation.x = sway + nSoc + 0.023 * Math.sin(resting * 1.74)
      signs.status.swing.rotation.x = sway * 0.78 + nSta

      stage.style.setProperty('--reveal', String(travel))
      stage.style.background = travel === 1 ? '' : 'white'

      // Smooth spring-damped checkerboard tracking pole spin & camera zoom (zero canvas reallocation!)
      if (travel > 0 && travel < 1) {
        checkerSpringX.target = 150 * (1 - travel)
        checkerSpringScale.target = 1 + 0.28 * Math.sin(Math.PI * travel)
      } else {
        checkerSpringX.target = tiltX * 14 * zoom
        checkerSpringScale.target = 1 + 0.075 * zoom
      }
      const cx = checkerSpringX.step(dt)
      const cy = -tiltY * 10 * zoom
      const cs = checkerSpringScale.step(dt)
      if (
        Math.abs(cx - lastCheckerX) > 0.15 ||
        Math.abs(cy - lastCheckerY) > 0.15 ||
        Math.abs(cs - lastCheckerS) > 0.001
      ) {
        lastCheckerX = cx
        lastCheckerY = cy
        lastCheckerS = cs
        checker(checkerEl, { x: cx, y: cy, scale: cs })
      }
      if (travel === 1 && choreo) {
        checker(checkerEl)
        choreo.dispose()
        choreo = null
        $('#guides').replaceChildren()
      }
      cameraZoom(dt)
    }

    if (!swung && (compact || t >= 3.81)) {
      swung = true
      onSwing()
    }

    if (travel === 1) {
      stepWorkPress(dt, signs)
      signs.mascot.swing.rotation.y = nod.step(dt) + art.face.angle()
    }

    // Single-pass per-sign 3D focus desaturation with independent crossfades (0.35s envelope matching original ug)
    const pressingWork = workPress.mode === 'pressing' || workPress.mode === 'coiling' || workPress.mode === 'releasing'
    const focusSign = compact ? '' : pressingWork ? 'workAhead' : hot && hot !== 'mascot' ? nameOf(hot) : ''
    const focusAlpha = still.matches ? 1 : 1 - Math.exp((-4.6 * dt) / 0.35)
    const poleTarget = focusSign ? 1 : 0
    model.poleDim.value =
      Math.abs(poleTarget - model.poleDim.value) < 0.002
        ? poleTarget
        : lerp(model.poleDim.value, poleTarget, focusAlpha)
    for (const key of order) {
      const d = signs[key].dim
      const target = focusSign && key !== focusSign ? 1 : 0
      d.value = Math.abs(target - d.value) < 0.002 ? target : lerp(d.value, target, focusAlpha)
    }

    root.updateMatrixWorld(true)
    model.shadow?.(signs)
    for (const key of order) layout[key] = bounds(signs[key], camera, width, height)
    if (choreo) {
      choreo.overlay(t, width, height, dt)
      choreo.updateTrails(t, camera)
    }
  }

  function cameraZoom(dt) {
    const pressing = workPress.mode === 'pressing' || workPress.mode === 'coiling'
    const targetZoom =
      still.matches
        ? 0
        : workPress.mode === 'releasing'
          ? 1.85
          : pressing
            ? 1.25
            : hot && hot !== 'mascot'
              ? 1
              : 0
    zoom = lerp(zoom, targetZoom, 1 - Math.exp(-dt * 6.5))
    const focusTarget = pressing || workPress.mode === 'releasing' ? 'workAhead' : hot ? nameOf(hot) : null
    if (focusTarget && model.signs[focusTarget]) {
      const p = model.signs[focusTarget].board.getWorldPosition(vec())
      if (!zoomCenter) zoomCenter = p.clone()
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

  // Zero-reflow target placement: uses cached stageTop and skips unchanged style mutations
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
      const isHidden = !model.signs[sign].anchor.visible
      const rx = Math.round(x * 2) / 2
      const ry = Math.round((y + h * pad) * 2) / 2
      const rw = Math.round(w * 2) / 2
      const rh = Math.round(h * (1 - 2 * pad) * 2) / 2
      const tabIdx = compact && active() !== sign ? -1 : 0

      let prev = targetCache.get(el)
      if (!prev) {
        prev = {}
        targetCache.set(el, prev)
      }
      if (prev.hidden !== isHidden) {
        el.hidden = isHidden
        prev.hidden = isHidden
      }
      if (prev.tabIdx !== tabIdx) {
        el.tabIndex = tabIdx
        prev.tabIdx = tabIdx
      }
      if (prev.x !== rx || prev.y !== ry || prev.w !== rw || prev.h !== rh) {
        el.style.left = rx + 'px'
        el.style.top = ry + 'px'
        el.style.width = rw + 'px'
        el.style.height = rh + 'px'
        prev.x = rx
        prev.y = ry
        prev.w = rw
        prev.h = rh
      }
      if (key === hot) tooltip.position({ x, y: y + stageTop, w, h })
    }
  }

  function stepSignArtwork(t, dt, ms) {
    // 1. Lamps & mascot face
    const playing = audio.samplePreviewSpectrum()
    const lampMats = model.signs.status.lampMaterials
    const powered = lampMats
      ? lampMats.map((m) => m.uniforms.uPower.value > 0.35)
      : [true, true, true]
    if (drawn < 0 || ms - drawn > 1000 / (playing ? 30 : 24)) {
      illuminate(model.signs.status.screens, weather, track, playing, clock.value, powered)
      art.paintHead(clock.value)
      drawn = ms
    }

    // 2. WorkAhead smooth walker speed ramp & clean settle back to phase 0 (oR, uploaded at 30fps max)
    if (!detached && !still.matches) {
      const wantWalk = hot === 'workAhead'
      if (wantWalk) {
        workSettling = null
        workSpeed = lerp(workSpeed, 1.0, 1 - Math.exp(-dt / 0.18))
        workPhase = (workPhase + dt * 1.12 * workSpeed) % 1
        if (ms - lastWorkUpload >= 32) {
          lastWorkUpload = ms
          art.paintWork(workPhase, true)
        }
      } else if (workSpeed > 0.01 || workPhase > 0.002) {
        if (!workSettling) {
          const target = workPhase > 0.18 ? 1 : 0
          workSettling = { from: workPhase, to: target, elapsed: 0, dur: Math.max(0.22, Math.abs(target - workPhase) * 0.55) }
        }
        workSettling.elapsed += dt
        const u = clamp(workSettling.elapsed / workSettling.dur)
        const ease = 1 - (1 - u) ** 3
        workPhase = lerp(workSettling.from, workSettling.to, ease) % 1
        workSpeed = lerp(workSpeed, 0, 1 - Math.exp(-dt * 10))
        if (u >= 1) {
          workPhase = 0
          workSpeed = 0
          workSettling = null
          lastWorkUpload = ms
          art.paintWork(0, true)
        } else if (ms - lastWorkUpload >= 32) {
          lastWorkUpload = ms
          art.paintWork(workPhase, true)
        }
      }
    }

    // 3. Socials hover run-out & passing-chevrons animation (oc, uploaded at 30fps max)
    if (!still.matches && socialRunning) {
      socialTime += dt
      if (socialTime >= SOCIAL_RUN_DURATION) {
        socialRunning = false
        socialTime = 0
        lastSocialUpload = ms
        art.paintSocial(0, dt)
      } else if (ms - lastSocialUpload >= 32) {
        lastSocialUpload = ms
        art.paintSocial(socialTime, dt)
      }
    }
  }

  function paint(ms) {
    frameId = 0
    if (paused || document.hidden) return
    const dt = previous ? Math.min(0.08, (ms - previous) / 1000) : 0
    previous = ms
    elapsed += dt
    const t = still.matches ? 10 : elapsed
    clock.value = still.matches ? 0 : t
    pose(t, dt)
    stepSignArtwork(t, dt, ms)

    // Single-pass native MSAA render (per-sign desaturation runs directly in shaders with zero extra passes)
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
    const prevHot = hot
    hot = key
    if (key === 'socials' && prevHot !== 'socials' && !still.matches) {
      socialRunning = true
      socialTime = 0
    }
    // Velocity-proportional damped pendulum nudge on armed signs (u9)
    if (!compact && !still.matches) {
      const impulse = rad(-6.5) * clamp(lastHover / 800, 0.25, 1.45)
      if (key === 'socials' && prevHot !== 'socials') nudgeSocials.velocity += impulse * 5.2
      if ((key === 'clock' || key === 'music') && nameOf(prevHot) !== 'status') {
        nudgeStatus.velocity += impulse * 4.4
      }
    }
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
    const sign = nameOf(key)
    const box = layout[sign]
    if (!box) return
    const left = box.x
    const top = box.y + stageTop + (key === 'music' ? (box.h * 2) / 3 : 0)
    const w = Math.max(1, box.w)
    const h = Math.max(1, box.h * (key === 'music' ? 1 / 3 : key === 'clock' ? 2 / 3 : 1))
    tiltX = clamp(((e.clientX - left) / w) * 2 - 1, -1, 1)
    tiltY = clamp(((e.clientY - top) / h) * 2 - 1, -1, 1)
    lastHover = Math.hypot(e.movementX, e.movementY) * 60
    tooltip.movePointer?.(e.clientX, e.clientY)
    if (key === 'mascot') {
      art.face.move(221 + tiltX * 123, 246 + tiltY * 130, e.movementX * 1.4, e.movementY * 1.4, elapsed)
    }
  }

  const goTo = (key) => {
    const index = order.indexOf(nameOf(key))
    rail.target += mod(index - rail.target + 2, 4) - 2
    select('')
  }

  function computeWorkOrigin() {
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
    // Also project exact sign face center & basis vectors for accurate SVG hexagon & sign face handoff
    const center = project(board, camera, width, height, 0, 0)
    const rightPt = project(board, camera, width, height, (2313.48 / 2) * unit, 0)
    const downPt = project(board, camera, width, height, 0, -(1932 / 2) * unit)
    return {
      x: origin.x,
      y: origin.y + stageTop,
      size: b.w * 0.17,
      hex: {
        ...b,
        y: b.y + stageTop,
        cx: center.x,
        cy: center.y + stageTop,
        across: [(rightPt.x - center.x) * 2, (rightPt.y - center.y) * 2],
        down: [(downPt.x - center.x) * 2, (downPt.y - center.y) * 2],
      },
    }
  }

  function activate(key, x) {
    if (compact && active() !== nameOf(key)) {
      goTo(key)
      return
    }
    if (key === 'workAhead') {
      const trigger = () => {
        const origin = computeWorkOrigin()
        select('')
        onOpen(origin)
      }
      if (still.matches) {
        workPress.mode = 'idle'
        workPress.r = 0
        trigger()
      } else {
        workPress.mode = 'coiling'
        workPress.pendingOpen = trigger
      }
    } else if (key === 'mascot') {
      const b = layout.mascot
      const side = x > b.x + b.w / 2 ? 1 : -1
      nod.velocity += side * 5.2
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
      if (!e.detail) activate(key, layout[nameOf(key)]?.x ?? 0)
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
      workPress.mode = 'pressing'
      workPress.tiltX = tiltX
      workPress.tiltY = tiltY
      tooltip.setPressing?.(true)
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
      workPress.mode = 'idle'
      workPress.r = 0
      tooltip.setPressing?.(false)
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
    tooltip.setPressing?.(false)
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
    ) {
      activate(key, e.clientX)
    } else if (key === 'workAhead') {
      workPress.mode = 'releasing'
      workPress.t = 0
      workPress.strength = workPress.r
      workPress.pendingOpen = null
      audio.play('letGo')
    }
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

  window.addEventListener(
    'pointermove',
    (e) => {
      tooltip.movePointer?.(e.clientX, e.clientY)
      if (!hold && hot && e.pointerType !== 'touch' && !e.target.closest('[data-sign],#tooltip')) {
        if (hot === 'mascot') select('')
        else if (!tooltip.inSafeCorridor?.(e.clientX, e.clientY)) tooltip.scheduleHide()
      } else tooltip.cancelHide()
    },
    { passive: true },
  )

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
  window.addEventListener('scroll', updateStageTop, { passive: true })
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
      art.paintWork(workPhase, false)
    },
    land() {
      detached = false
      art.paintWork(workPhase, true)
      if (!still.matches) {
        workPress.mode = 'returning'
        workPress.t = 0
      }
    },
    dismiss() {
      select('')
    },
    measureWorkOrigin: computeWorkOrigin,
  }
}
