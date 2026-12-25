import * as T from 'three'
import { clamp, lerp, read, still, mod, TAU } from './common.js'
import { surface } from './artwork.js'
import {
  group,
  mesh,
  plate,
  rounded,
  visor,
  createFaceMaterial,
  createSolidMaterial,
  pageFadeColor,
  DIM_GLSL,
} from './geometry.js'

export const weatherFiles = {
  clear: 'sun',
  cloudy: 'clouds',
  partlyCloudy: 'cloud-sunny',
  rain: 'cloud-rain',
  snow: 'cloud-snow',
  storm: 'cloud-flash',
  windy: 'wind',
  freezing: 'snow',
}
export const localTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Baghdad',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

// Original fluorescent lamp power-on flicker intervals (io() in 3_ifbp_bopq9q.js)
const FLICKER_ON = [
  [0.0, 0.04],
  [0.15, 0.19],
  [0.33, 0.36],
  [0.45, 0.55],
  [0.61, 0.63],
  [0.69, 0.79],
]

export function lampPower(t, index, start = 1.95, duration = 1.0) {
  if (still.matches) return 1
  const localStart = start + index * 0.08 * duration
  const u = (t - localStart) / duration
  if (u <= 0) return 0
  if (u >= 0.84) return 1
  for (const [a, b] of FLICKER_ON) {
    if (u >= a && u <= b) return 0.92
  }
  return u > 0.79 ? clamp((u - 0.79) / 0.05) : 0.04
}

export async function weatherAnimation(weather) {
  const file = weatherFiles[weather.condition] || 'clouds'
  const data = await read('assets/weather/' + file + '.json')
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 152
  const animation = window.lottie.loadAnimation({
    renderer: 'canvas',
    loop: false,
    autoplay: false,
    animationData: data,
    rendererSettings: { context: canvas.getContext('2d'), clearCanvas: true },
  })
  const lastFrame = Math.max(0, animation.totalFrames - 1)
  let rendered = -1
  let startedAt = -1
  return {
    draw(t, powered = true) {
      if (!powered) return { canvas, changed: false }
      if (still.matches) {
        if (rendered !== lastFrame) {
          animation.goToAndStop(lastFrame, true)
          rendered = lastFrame
          return { canvas, changed: true }
        }
        return { canvas, changed: false }
      }
      if (startedAt < 0) startedAt = t
      const frame = Math.min(lastFrame, Math.floor((t - startedAt) * data.fr))
      if (frame !== rendered) {
        animation.goToAndStop(frame, true)
        rendered = frame
        return { canvas, changed: true }
      }
      return { canvas, changed: false }
    },
    reset() {
      startedAt = -1
      rendered = -1
    },
  }
}

function dome(r, bulge) {
  const h = r * bulge,
    s = (r * r + h * h) / (2 * h)
  return new T.SphereGeometry(s, 48, 16, 0, Math.PI * 2, 0, Math.asin(r / s))
    .rotateX(Math.PI / 2)
    .translate(0, 0, h - s)
}

function lampShader(r, map, fadeUniform, dimUniform) {
  return new T.ShaderMaterial({
    uniforms: {
      radius: { value: r },
      display: { value: map },
      uPower: { value: 1 },
      uFade: fadeUniform || { value: 0 },
      uFadeColor: { value: pageFadeColor },
      uDim: dimUniform || { value: 0 },
    },
    vertexShader: `
      uniform float radius;
      varying vec3 coord, ray, lens;
      void main(){
        coord = position / radius;
        ray = position - (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
        lens = normal;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      varying vec3 coord, ray, lens;
      uniform sampler2D display;
      uniform vec3 uFadeColor;
      uniform float uPower, uFade, uDim;

      float pixel(vec2 xy){
        vec2 uv = (floor(xy) + 0.5) / 38.0;
        if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return 0.0;
        vec3 seed = texture2D(display, uv).rgb;
        float energy = max(seed.r, max(seed.g, seed.b)) * uPower;
        vec2 cell = abs(fract(xy) - 0.5);
        // gap 0.16, roundness 0.71 => half dot = 0.42, corner = 0.298
        float shape = length(max(cell - 0.122, 0.0)) - 0.298;
        float a = max(0.02, fwidth(shape) * 0.58);
        return (0.05 + energy * 0.95) * (1.0 - smoothstep(-a, a, shape));
      }

      vec2 refracted(float index){
        vec3 view = normalize(ray);
        vec3 bent = refract(view, normalize(lens), 1.0 / index);
        if (bent.z > -0.0001) bent = view;
        return 19.0 * (coord.xy - bent.xy * (coord.z / bent.z) + 1.0);
      }

      void main(){
        vec2 grid = refracted(1.2);
        vec3 dots = vec3(pixel(refracted(1.14)), pixel(grid), pixel(refracted(1.26)));
        float glow = 0.0;
        for (int i = -1; i <= 1; i++) {
          for (int j = -1; j <= 1; j++) {
            vec2 gUv = (floor(grid) + vec2(float(i), float(j)) + 0.5) / 38.0;
            glow += texture2D(display, gUv).r;
          }
        }
        glow *= uPower;
        float radDist = length(coord.xy);
        float rim = smoothstep(0.83, 0.89, radDist);
        float vignette = smoothstep(0.55, 1.02, radDist);
        vec3 baseGlass = mix(vec3(0.118, 0.068, 0.192), vec3(0.185, 0.088, 0.315), rim);
        baseGlass *= (1.0 - 0.18 * vignette);
        vec3 litDot = mix(vec3(0.24, 0.13, 0.36), vec3(0.95, 0.92, 0.99), smoothstep(0.04, 0.11, max(dots.r, max(dots.g, dots.b))));
        vec3 glass = baseGlass + dots * litDot;
        glass += glow * 0.048 * vec3(0.95, 0.84, 0.99);
        float spec = distance(normalize(lens), normalize(vec3(0.44, 0.5, 0.952)));
        glass = mix(glass, vec3(0.98, 0.96, 1.0), 0.36 * (1.0 - smoothstep(0.13, 0.185, spec)));
        glass = mix(glass, uFadeColor, uFade);
        gl_FragColor = vec4(glass, 1.0);
        ${DIM_GLSL}
      }`,
  })
}

// Paint crisp white-bordered violet backing & module plates matching original status tower
function buildStatusTextures() {
  const body = surface(941, 2620, 0.38)
  {
    const { ctx, texture } = body
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, 941, 2620)
    const p = new Path2D()
    p.roundRect(0, 0, 941, 2620, 173)
    ctx.fillStyle = '#904cfb'
    ctx.fill(p)
    ctx.save()
    ctx.clip(p)
    ctx.lineWidth = 44
    ctx.strokeStyle = '#ffffff'
    ctx.stroke(p)
    ctx.restore()
    texture.needsUpdate = true
  }
  const modules = []
  for (let i = 0; i < 3; i++) {
    const cy = 471 + 839 * i
    const half = (839 - 0.045 * 368) / 2
    const modSurf = surface(941, 2620, 0.38)
    const { ctx, texture } = modSurf
    ctx.fillStyle = '#904cfb'
    ctx.fillRect(0, 0, 941, 2620)
    const r = new Path2D()
    r.roundRect(471 - 426.88, cy - half, 853.76, 2 * half, 125.12)
    ctx.fillStyle = '#904cfb'
    ctx.fill(r)
    ctx.save()
    ctx.clip(r)
    ctx.lineWidth = 28
    ctx.strokeStyle = '#ffffff'
    ctx.stroke(r)
    // Subtle dark violet inner well ring behind lens
    ctx.beginPath()
    ctx.arc(471, cy, 378, 0, TAU)
    ctx.fillStyle = '#220d3d'
    ctx.fill()
    ctx.restore()
    texture.needsUpdate = true
    modules.push(texture)
  }
  return { body: body.texture, modules }
}

export function tower(parent, design) {
  const { unit, stroke, fade, flash, dim } = design
  const { body: bodyTex, modules: moduleTexs } = buildStatusTextures()
  const r = 368 * unit,
    h = 0.24 * r
  plate(
    parent,
    [rounded(0, 0, 941, 2620, 173)],
    design,
    bodyTex,
    design.depth,
    0,
    0,
    0,
    createFaceMaterial(bodyTex, fade, flash, dim),
  )
  const screwWhite = createSolidMaterial(0xffffff, fade, dim)
  const screwSlot = createSolidMaterial(0xbcbcbc, fade, dim)
  const screens = []
  const materials = []
  for (let i = 0; i < 3; i++) {
    const cy = 471 + 839 * i,
      half = (839 - 0.045 * 368) / 2
    plate(
      parent,
      [rounded(471 - 426.88, cy - half, 853.76, 2 * half, 125.12)],
      design,
      moduleTexs[i],
      h,
      0,
      0,
      h,
      createFaceMaterial(moduleTexs[i], fade, flash, dim),
    )
    const node = group(parent, 0.5 * unit, (1310 - cy) * unit, h)
    visor(node, r, stroke, fade, dim)
    for (const x of [-1, 1])
      for (const y of [-1, 1]) {
        const head = group(node, x * r * 0.895, y * (half * unit - 0.265 * r))
        mesh(head, dome(r * 0.07, 0.8), screwWhite)
        const slot = mesh(head, new T.BoxGeometry(0.108 * r, 0.024 * r, 0.01 * r), screwSlot)
        slot.rotation.z = x * y * 0.75 + i
        slot.position.z = 0.055 * r
      }
    const led = surface(38, 38, 2)
    led.texture.generateMipmaps = false
    led.texture.minFilter = T.LinearFilter
    const mat = lampShader(r, led.texture, fade, dim)
    mesh(node, dome(r, 0.57), mat)
    screens.push(led)
    materials.push(mat)
  }
  return { screens, materials }
}

// Original music lamp choreography (a0 in 3_ifbp_bopq9q.js):
// marquee + right arrow -> arrow shoots up into 215° arc loop with smear & specks -> 9 staggered 140 BPM bars
const BAR_HEIGHTS = [1, 3, 1, 5, 2, 4, 2, 3, 1].map((h) => h * 1.85)
const BEAT_SUBDIV = [1, 2, 1, 4, 2, 3, 1, 6]
const easeOutCubic = (x) => 1 - (1 - x) ** 3
const easeInOutCubic = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2)

function bpmBounce(barIdx, total, t) {
  const pos = total > 1 ? barIdx / (total - 1) : 0.5
  const beat = (140 / 60) * Math.max(0, t)
  const inBar = beat % 4
  const kick = Math.exp(-inBar * 3) * (1 - pos) ** 1.5
  const snare = (inBar >= 2 ? Math.exp(-(inBar - 2) * 2.5) : 0) * (0.35 + 0.65 * Math.sin(Math.PI * pos))
  const hat = Math.exp(-((beat + 0.5) % 1) * 6) * pos ** 2 * 0.6
  const sub = BEAT_SUBDIV[Math.floor(beat / 4) % BEAT_SUBDIV.length]
  const pulse =
    (0.5 - 0.5 * Math.cos(TAU * beat * sub)) ** 1.5 * Math.exp(-(((pos - 0.3) / 0.3) ** 2))
  const n = 43758.5453 * Math.sin(127.1 * Math.floor(24 * t) + 311.7 * barIdx)
  const grain = (n - Math.floor(n) - 0.5) * 0.15
  const val = clamp(0.12 + 0.9 * kick + 0.7 * snare + hat + 0.85 * pulse + grain, 0, 2)
  return 1 + 1.35 * (val - 1)
}

// Precompute arrow loop path in 38x38 LED coordinates (radius ~ 10.5, sweep 215°)
const LOOP_PATH = (() => {
  const pts = []
  const cx = 19,
    cy = 15.5,
    r = 10.2
  // Straight entry from x=32 -> x=19 at y=25.7 then 215° counter-clockwise arc
  for (let i = 0; i <= 10; i++) pts.push([lerp(34, cx, i / 10), cy + r])
  const sweep = (215 * Math.PI) / 180
  for (let i = 1; i <= 36; i++) {
    const a = Math.PI / 2 - (sweep * i) / 36
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r])
  }
  const along = [0]
  for (let i = 1; i < pts.length; i++) {
    along.push(along[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  }
  return { pts, along, total: along[along.length - 1] }
})()

function sampleLoop(s) {
  const { pts, along } = LOOP_PATH
  if (s <= 0) return { x: pts[0][0], y: pts[0][1], angle: Math.PI }
  const last = along.length - 1
  if (s >= along[last]) {
    const dx = pts[last][0] - pts[last - 1][0]
    const dy = pts[last][1] - pts[last - 1][1]
    return { x: pts[last][0], y: pts[last][1], angle: Math.atan2(dy, dx) }
  }
  let lo = 0,
    hi = last
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (along[mid] <= s) lo = mid
    else hi = mid
  }
  const u = (s - along[lo]) / (along[hi] - along[lo] || 1)
  const x = lerp(pts[lo][0], pts[hi][0], u)
  const y = lerp(pts[lo][1], pts[hi][1], u)
  const angle = Math.atan2(pts[hi][1] - pts[lo][1], pts[hi][0] - pts[lo][0])
  return { x, y, angle }
}

function drawArrowHead(ctx, x, y, angle, arm = 3) {
  ctx.beginPath()
  for (const side of [-1, 1]) {
    const a = angle + Math.PI + (side * Math.PI) / 4
    ctx.moveTo(x, y)
    ctx.lineTo(x + Math.cos(a) * arm, y + Math.sin(a) * arm)
  }
  ctx.stroke()
}

let lastClockKey = ''
let cachedTitle = ''
let cachedTitleWidth = 0

export function illuminate(screens, weather, track, levels, t, powered = [true, true, true]) {
  const [hours, minutes, seconds] = localTime.format(new Date()).split(':')
  const colon = still.matches || Number(seconds) % 2 === 0
  const clockKey = `${hours}${colon ? ':' : ' '}${minutes}`

  // Lamp 0: Clock (only redraw & upload when second/colon changes)
  if (clockKey !== lastClockKey) {
    lastClockKey = clockKey
    const { ctx, texture } = screens[0]
    ctx.fillStyle = 'black'
    ctx.fillRect(0, 0, 38, 38)
    ctx.fillStyle = 'white'
    ctx.font = '10px Bitcount'
    ctx.textAlign = 'center'
    ctx.fillText(hours, 11, 22)
    ctx.fillText(minutes, 27, 22)
    if (colon) ctx.fillText(':', 19, 22)
    texture.needsUpdate = true
  }

  // Lamp 1: Weather (play-once Lottie on power-on, only uploads while frames advance)
  const wFrame = weather.draw(t, powered[1])
  if (wFrame.changed) {
    const { ctx, texture } = screens[1]
    ctx.clearRect(0, 0, 38, 38)
    ctx.drawImage(wFrame.canvas, 3.8, 3.8, 30.4, 30.4)
    ctx.globalCompositeOperation = 'source-in'
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, 38, 38)
    ctx.globalCompositeOperation = 'source-over'
    texture.needsUpdate = true
  }

  // Lamp 2: Music marquee + looping arrow + 9 bouncing / live-spectrum bars
  {
    const { ctx, texture } = screens[2]
    ctx.fillStyle = 'black'
    ctx.fillRect(0, 0, 38, 38)
    ctx.fillStyle = 'white'
    ctx.strokeStyle = 'white'
    ctx.font = '10px Bitcount'
    ctx.textAlign = 'left'

    const title = [track.title, track.artists.join(', ')].join(' — ').toUpperCase()
    if (title !== cachedTitle) {
      cachedTitle = title
      cachedTitleWidth = Math.ceil(ctx.measureText(title).width)
    }

    if (levels) {
      for (let j = 0; j < 9; j++) {
        const h = Math.max(1, Math.round(levels[j] * 25))
        ctx.fillRect(6 + j * 3, Math.round(19 - h / 2), 2, h)
      }
      texture.needsUpdate = true
      return
    }

    const marqueeSpeed = 22
    const stopCol = 38 - cachedTitleWidth - 11
    const marqueeDur = Math.max(2.2, (38 - stopCol) / marqueeSpeed)
    const loopDur = 1.1
    const curlDur = 0.35
    const barsIn = marqueeDur + 0.55
    const barsHold = 11.0
    const barsOut = barsIn + barsHold
    const cycle = barsOut + 1.55
    const v = still.matches ? barsIn + 2.5 : mod(t, cycle)
    const w = Math.max(0, v - marqueeDur)

    // 1. Marquee title & straight arrow
    const titleX =
      v < marqueeDur
        ? stopCol + Math.ceil((marqueeDur - v) * marqueeSpeed)
        : stopCol - Math.floor(w * marqueeSpeed + 20 * w * w)
    if (titleX + cachedTitleWidth > 0 && v < marqueeDur + loopDur + curlDur) {
      ctx.fillText(title, titleX, 22)
    }
    if (v < marqueeDur) {
      const tipX = titleX + cachedTitleWidth + 9
      if (tipX > 0 && tipX < 44) {
        ctx.lineWidth = 1.2
        ctx.beginPath()
        ctx.moveTo(tipX - 7.5, 19)
        ctx.lineTo(tipX, 19)
        ctx.stroke()
        drawArrowHead(ctx, tipX, 19, 0, 3)
      }
    }

    // 2. Looping arrow with velocity smear & specks
    if (v >= marqueeDur && v < marqueeDur + loopDur + curlDur) {
      const shaft = 7.5
      const u = clamp(w / loopDur)
      const headS = shaft + (LOOP_PATH.total - shaft) * easeInOutCubic(u)
      const tailS =
        v < marqueeDur + loopDur
          ? headS - shaft
          : headS - shaft * (1 - easeOutCubic(clamp((v - (marqueeDur + loopDur)) / curlDur)))
      if (headS > tailS + 0.2) {
        ctx.lineWidth = 1.25
        ctx.lineCap = 'round'
        ctx.beginPath()
        const steps = 14
        for (let k = 0; k <= steps; k++) {
          const p = sampleLoop(lerp(tailS, headS, k / steps))
          if (k === 0) ctx.moveTo(p.x, p.y)
          else ctx.lineTo(p.x, p.y)
        }
        ctx.stroke()
        const tip = sampleLoop(headS)
        drawArrowHead(ctx, tip.x, tip.y, tip.angle, 3)
        // Velocity specks trailing behind during peak speed
        const vel = v < marqueeDur + loopDur ? (u < 0.5 ? 12 * u * u : 12 * (1 - u) * (1 - u)) : 0
        const smear = Math.min(7, vel * 0.45)
        if (smear >= 1) {
          let cursor = tailS - 1.5
          for (let sp = 0; sp < 3; sp++) {
            const len = smear * 0.35 * (1 - sp / 3)
            if (cursor - len <= 0) break
            const a = sampleLoop(cursor - len)
            const b = sampleLoop(cursor)
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
            cursor -= len + 1.8
          }
        }
      }
    }

    // 3. 9 staggered frequency bars bouncing at 140 BPM
    for (let j = 0; j < 9; j++) {
      const tin = clamp((v - barsIn - j * 0.05) / 1.0)
      const tout = clamp((v - barsOut - (8 - j) * 0.05) / 1.0)
      if (tin <= 0 || tout >= 1) continue
      const env = easeOutCubic(tin) * (1 - easeOutCubic(tout))
      const bounce = still.matches ? 1 : bpmBounce(j, 9, v - barsIn)
      const bh = Math.max(1, Math.min(26, Math.round(BAR_HEIGHTS[j] * env * bounce)))
      ctx.fillRect(6 + j * 3, Math.round(19 - bh / 2), 2, bh)
    }

    texture.needsUpdate = true
  }
}
