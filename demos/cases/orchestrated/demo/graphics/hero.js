import {
  $,
  anchored,
  approach,
  clamp,
  coarse,
  compact,
  fitViewport,
  notify,
  reduced,
  request,
  smooth,
  state,
  touchDevice,
} from '../shared.js'
import { bind, bitmap, context, grid, mesh, pass, program, putImage, screen, target, texture } from './gl.js'
import { Camera, Motion } from './motion.js'
import { Surface, atmosphere } from './surface.js'
import { Particles } from './particles.js'
import { Bloom } from './bloom.js'

const skyPass =
  atmosphere +
  `
in vec2 uv;
out vec4 color;
uniform vec2 spread;
uniform mat4 camera;
uniform float fade;
void main() {
  vec3 ray=mat3(camera)*vec3((2.*uv-1.)*spread,-1.);
  color=vec4(horizon(normalize(ray))*fade,1.);
}`

const logoVertex = `
layout(location=0) in vec3 vertex;
layout(location=1) in vec3 normal;
out vec3 point;
out vec3 surface;
uniform mat4 model, vp;
void main() {
  point=(model*vec4(vertex,1.)).xyz;
  surface=normalize(mat3(model)*normal);
  gl_Position=vp*vec4(point,1.);
}`

const logoColor = `
in vec3 point, surface;
uniform vec3 eye, emission, center;
out vec4 color;
void main(){
  const vec3 warm=vec3(1.,.8,.5);
  const vec3 cold=vec3(.1,.2,.5);
  vec3 n=normalize(surface), v=normalize(eye-point);
  vec3 path=center-point, l=normalize(path);
  float edge=.04+.96*pow(1.-max(0.,dot(n,v)),5.);
  float bounce=pow(max(0.,dot(v,reflect(-l,n))),64.);
  vec3 diffuse=.5*max(0.,dot(l,n))*warm/(1.+dot(path,path))+.1*n.y*n.y*cold;
  vec3 gloss=.35*bounce*warm+.1*smoothstep(0.,1.,reflect(-v,n).y)*cold;
  color=vec4(1.5*emission+mix(diffuse,gloss,edge),1.);
}`

const previewVertex = `
layout(location=0) in vec2 coord;
uniform mat4 vp, model;
uniform float ratio;
out vec2 uv;
void main(){
  uv=coord;
  gl_Position=vp*model*vec4(6.*(coord-.5)*vec2(ratio,1.),.75,1.);
}`
const previewColor = `
uniform sampler2D trailer;
uniform float amount;
in vec2 uv;
out vec4 color;
void main() {
  vec2 xy=uv-.5;
  float jitter=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  vec4 total=vec4(0.);
  float weight=0.;
  for(int i=0;i<8;i++) {
    float t=(float(i)+jitter)*.125;
    vec2 p=xy*(1.5+.75*t);
    float mask=1.-smoothstep(.5,1.,2.*length(p));
    total += (1.-t)*vec4(texture(trailer,.5+p).rgb,mask);
    weight+=1.-t;
  }
  total/=weight;
  float alpha=amount*total.a;
  color=vec4(1.15*alpha*total.rgb*total.rgb,alpha);
}`

function trailer() {
  const v = document.createElement('video')
  v.hidden = v.loop = v.muted = v.playsInline = true
  v.preload = 'auto'
  v.setAttribute('aria-hidden', 'true')
  v.crossOrigin = 'anonymous'
  v.src = 'assets/webgl/header_reel_edit.mp4'
  document.body.append(v)
  v.play().catch(() => {})
  return v
}

export class Hero {
  constructor(container) {
    this.container = container
    this.canvas = document.createElement('canvas')
    container.append(this.canvas)
    this.cursor = [0.5, 0.5]
    this.inside = false
    this.lastTime = 0
    this.full = +!state.lite
    this.calm = 0
    this.interactive = true
    this.clock = 0
    this.held = true
    this.released = new Promise((done) => (this.onFrame = done))
    this.introDone = new Promise((done) => (this.onComplete = done))
    this.resize = () => {
      const { height, pad } = fitViewport()
      this.extension = 1 + (2 * pad) / height
      if (anchored) {
        container.style.top = -pad + 'px'
        container.style.height = height + pad * 2 + 'px'
      }
    }
    this.resize()
    window.addEventListener('resize', this.resize)
    const read = (e) => {
      const bounds = this.canvas.getBoundingClientRect()
      const contact = e.touches?.[0] ?? e
      this.cursor[0] = (contact.clientX - bounds.left) / bounds.width
      this.cursor[1] = (contact.clientY - bounds.top) / bounds.height
      if (this.surface && e.pointerType === 'mouse') this.inside = true
    }
    for (const name of ['pointermove', 'mousedown', 'touchstart', 'touchmove']) {
      document.documentElement.addEventListener(name, read, { passive: true })
    }
    const leave = () => {
      this.inside = false
    }
    document.documentElement.addEventListener('mouseleave', leave)
    window.addEventListener('blur', leave)
    this.canvas.addEventListener('webglcontextlost', () => this.fallback(), { once: true })
  }

  async load(progress) {
    const gl = (this.gl = context(this.canvas))
    if (!gl.getExtension('EXT_color_buffer_float')) throw new Error('Floating point buffers unavailable')
    const size = compact ? '1k' : '2k'
    const folder = 'assets/webgl/rocks02/'
    const rocks = folder + 'rocks_ground_02_'
    const resources = {
      scene: request('assets/webgl/Scene.e7a7fc69.json'),
      light: bitmap(folder + (touchDevice ? 'lightMap_medium.webp' : 'lightMap_high.webp')),
      albedo: bitmap(rocks + 'col_' + size + '.webp'),
      rough: bitmap(rocks + 'rough_' + size + '.webp'),
      height: bitmap(rocks + 'height_2k.webp'),
      noise: bitmap('assets/webgl/blueNoise.webp'),
    }
    if (!coarse) this.video = trailer()
    let retrieved = 0
    const keys = Object.keys(resources)
    const images = {}
    await Promise.all(
      keys.map(async (key) => {
        images[key] = await resources[key]
        progress(++retrieved / keys.length)
      }),
    )
    if (this.unavailable) return
    const scene = images.scene
    images.noise.close()
    this.motion = new Motion(scene.clips[0])
    this.camera = new Camera()
    this.surface = new Surface(gl, compact ? 1024 : touchDevice ? 2048 : 3072, images)
    this.stars = new Particles(gl)
    this.post = new Bloom(gl)
    this.sky = program(gl, screen, skyPass)
    const source = scene.meshes.find((item) => item.instanceId === scene.models[0].meshId)
    const attributes = ['aPos', 'aNormal'].map((k) => {
      const a = source.attributes.find((attr) => attr.name === k)
      return [a.stride, new Float32Array(a.data)]
    })
    this.logo = mesh(gl, attributes, new Uint32Array(source.indices))
    this.ink = scene.materials[0].properties
      .find((p) => p.name === '_EmissionColor')
      .vValue.slice(0, 3)
      .map((x) => x * (x * (0.305306011 * x + 0.682171111) + 0.012522878))
    this.logoPass = program(gl, logoVertex, logoColor)
    if (this.video) {
      this.preview = program(gl, previewVertex, previewColor)
      this.quad = grid(gl, 1, 1)
      this.film = texture(gl)
      this.uploaded = -1
    }
    this.resizeScene()
    this.draw(1 / 60)
    this.lastTime = performance.now()
    this.loop = (now) => {
      if (this.unavailable) return
      const dt = clamp((now - this.lastTime) * 0.001, 1 / 240, 1 / 30)
      this.lastTime = now
      this.draw(dt)
      requestAnimationFrame(this.loop)
    }
  }

  fallback() {
    this.unavailable = true
    this.canvas.hidden = true
    this.container.dataset.noWebgl = ''
    this.container.style.visibility = 'visible'
    this.video?.pause()
    $('[data-still]').hidden = false
    state.intro = 1
    this.onFrame()
    this.onComplete()
  }

  release(advance) {
    this.held = false
    this.advanceIntro = advance
    this.reportedIntro = 0
    if (this.loop && !this.unavailable) requestAnimationFrame(this.loop)
    return this.released
  }

  resizeScene() {
    const gl = this.gl
    const factor = Math.min(devicePixelRatio, state.lite ? 1 : coarse ? 1.5 : 2)
    const bounds = this.container.getBoundingClientRect()
    const w = Math.max(1, Math.floor(bounds.width * factor))
    const h = Math.max(1, Math.floor(bounds.height * factor))
    if (this.scene?.width === w && this.scene?.height === h) return
    this.canvas.width = w
    this.canvas.height = h
    this.scene?.dispose()
    const format = gl.R11F_G11F_B10F
    const supported = gl.getInternalformatParameter(gl.RENDERBUFFER, format, gl.SAMPLES)
    this.scene = target(gl, w, h, {
      depth: true,
      format,
      samples: !touchDevice && supported.includes(4) ? 4 : 0,
    })
    this.post.resize(w, h, state.lite)
  }

  scroll(position) {
    const progress = clamp(position / innerHeight)
    if (progress !== state.scroll && !this.motion?.credits) {
      if (this.motion && !this.motion.move) this.motion.scroll(progress)
      state.scroll = progress
      state.dispersed = progress > 0.35
      this.container.style.opacity = progress > 0.85 ? 1 - smooth(0.85, 1, progress) : ''
    }
    if (position >= innerHeight * 0.4) this.interactive = false
    if (position <= innerHeight * 0.35) this.interactive = true
    if (anchored) this.container.style.transform = `translate3d(0,${position}px,0)`
  }

  draw(dt) {
    const { gl, camera, motion, surface, stars, video } = this
    const fade = state.scroll
    const calm = reduced.matches && this.clock > 3.5
    this.full = approach(this.full, +!state.lite, dt / 0.5)
    this.calm = approach(this.calm, +calm, dt)
    const play = fade < 1 && this.full > 0 && !calm
    if (video && this.playing !== play) {
      this.playing = play
      if (play) video.play().catch(() => {})
      else video.pause()
    }
    if (fade >= 1) return
    this.resizeScene()
    const pose = motion.update(this.held ? 0 : dt)
    if (!this.held) this.clock += dt
    const { width, height } = this.scene
    camera.update(pose, this.cursor, width / height, this.extension)
    const over =
      !motion.credits && !motion.move && this.interactive && state.reel <= 0.01 && camera.touches(pose.center)
    const sky = pose.sky.map((k) => k * k)
    const sink = -0.5 * smooth(0, 1, 0.56) * motion.content
    const rate = 1 - 0.85 * state.reel
    stars.update(
      camera,
      motion,
      surface,
      this.cursor,
      dt,
      rate * (1 - 0.96 * this.calm),
      rate * (1 - 0.7 * this.calm),
      state.dispersed,
      sink,
    )

    bind(gl, this.scene, true)
    const start = motion.intro / motion.events['credits-in']
    this.sky({
      sky,
      spread: [1 / camera.projection[0], 1 / camera.projection[5]],
      camera: camera.world,
      fade: start * (1 - fade) * (1 - 0.55 * state.reel),
    })
    pass(gl)
    gl.enable(gl.DEPTH_TEST)
    gl.enable(gl.CULL_FACE)
    gl.cullFace(gl.BACK)
    const light = state.intro * (1 - fade) * (1 - 0.35 * state.reel)
    surface.draw(camera, motion, sky, this.cursor, this.inside && !coarse, sink, light, dt, stars.field.tex)
    motion.over = over
    const model = { model: motion.model, vp: camera.matrices[0] }
    this.logoPass({ ...model, eye: camera.eye, center: pose.center, emission: this.ink })
    this.logo.draw()
    gl.disable(gl.CULL_FACE)
    if (over !== state.logo) {
      state.logo = over
      notify('logo', over)
    }
    const opacity = motion.videoOpacity * (1 - fade) * this.full
    if (video?.readyState >= 2 && (opacity >= 0.002 || this.uploaded < 0)) {
      const seconds = (this.lastTime ?? performance.now()) / 1000
      if (seconds - this.uploaded >= 1 / 30) {
        const start = performance.now()
        putImage(gl, this.film, video)
        this.uploads = (this.uploads || 0) + 1
        this.slowest = Math.max(this.slowest || 0, performance.now() - start)
        this.uploaded = seconds
      }
      gl.depthMask(false)
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
      this.preview({
        ...model,
        trailer: this.film,
        amount: opacity,
        ratio: video.videoWidth / video.videoHeight,
      })
      this.quad.draw()
    }
    stars.draw(
      camera,
      surface,
      state.intro * (1 - smooth(0.85, 1, fade)),
      this.full,
      this.full * (1 - smooth(0, 0.3, fade)),
      sink,
    )
    this.scene.resolve()
    const bloom = (0.5 + 0.5 * Math.max(0, 1 - motion.intro / 0.8) ** 2) * (1 - 0.5 * state.reel)
    this.post.draw(this.scene, bloom, Math.max(fade, 1 - smooth(0, 1.2, motion.intro)), state.lite)
    if (this.held) return
    this.projected = camera.project(pose.center)
    if (!this.visible) {
      this.visible = true
      this.container.style.visibility = 'visible'
      this.onFrame()
    }
    if (!motion.showIntro && !motion.passed) {
      motion.passed = true
      this.advanceIntro = null
      this.onComplete()
    } else if (motion.showIntro && motion.intro - this.reportedIntro >= 0.1) {
      this.reportedIntro = motion.intro
      this.advanceIntro?.()
    }
  }
}
