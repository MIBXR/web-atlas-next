import { approach, clamp, damp, mix, reduced, smooth, state, unit } from '../shared.js'

const { mat4, vec3, quat } = glMatrix
const radians = Math.PI / 180
const rotation = () => quat.create()
const vector = () => vec3.create()

function read(track, time) {
  const { times, values } = track
  let low = 0
  let high = times.length - 1
  if (time <= times[0]) return values[0]
  if (time >= times[high]) return values[high]
  while (high - low > 1) {
    const middle = (low + high) >> 1
    if (times[middle] > time) high = middle
    else low = middle
  }
  return mix(values[low], values[high], unit(times[low], times[high], time))
}

function transition(a, b, t) {
  return {
    eye: vec3.lerp(vector(), a.eye, b.eye, t),
    gaze: quat.slerp(rotation(), a.gaze, b.gaze, t),
    center: vec3.lerp(vector(), a.center, b.center, t),
    spin: quat.slerp(rotation(), a.spin, b.spin, t),
    scale: vec3.lerp(vector(), a.scale, b.scale, t),
    sky: vec3.lerp(vector(), a.sky, b.sky, t),
    fog: mix(a.fog, b.fog, t),
  }
}

export class Motion {
  constructor(clip) {
    this.events = Object.fromEntries(clip.events.map((e) => [e.name, e.time]))
    const tracks = Object.fromEntries(
      clip.tracks.map((t) => [t.type === 'Float' ? t.name : t.name + '.' + t.type, t]),
    )
    const channel = (key) => (time) => read(tracks[key], time)
    const triple = (prefix, axes = 'xyz') => {
      const channels = [...axes].map((k) => channel(prefix + '.' + k))
      return (t) => channels.map((fn) => fn(t))
    }
    const orientation = (object) => {
      const values = triple(object + '.Rotation', 'xyzw')
      return (t) => quat.normalize(rotation(), values(t))
    }
    const eye = triple('Main Camera.Position')
    const gaze = orientation('Main Camera')
    const center = triple('logoController.Position')
    const spin = orientation('logoController')
    const scale = triple('logoController.Scale')
    const sky = triple('Scene.skyColor', 'rgb')
    const fog = channel('Scene.fogAmount')
    this.poseAt = (t) => ({
      eye: eye(t),
      gaze: gaze(t),
      center: center(t),
      spin: spin(t),
      scale: scale(t),
      sky: sky(t),
      fog: fog(t),
    })
    this.time = this.events['credits-in']
    this.home = this.poseAt(this.time)
    this.pose = this.home
    this.intro = 0
    this.showIntro = true
    this.passed = false
    this.credits = false
    this.move = null
    this.hover = [0, 0]
    this.mask = 0
    this.scrub = null
    this.makeSpinTable(spin)
  }

  makeSpinTable(spin) {
    const inverse = quat.invert(rotation(), this.home.spin)
    const start = this.events['credits-in']
    const end = this.events['hover-in']
    const angles = [0]
    for (let j = 1; j <= Math.ceil(240 * (end - start)); j++) {
      const delta = quat.multiply(rotation(), spin(Math.min(end, start + j / 240)), inverse)
      const angle = 2 * Math.atan2(delta[0], delta[3])
      angles.push(angle + 2 * Math.PI * Math.round((angles[j - 1] - angle) / (2 * Math.PI)))
    }
    this.direction = Math.sign(angles.at(-1)) || 1
    this.angleAt = (t) => {
      const i = clamp((t - start) * 240, 0, angles.length - 1)
      return mix(angles[Math.floor(i)], angles[Math.ceil(i)], i % 1)
    }
  }

  scroll(progress) {
    if (this.credits) return
    const begin = this.events['content-transition']
    this.scrub = mix(begin, this.events.content, progress)
  }

  setCredits(open) {
    this.credits = open
    this.scrub = null
    const start = this.events[open ? 'credits-in' : 'credits-out']
    const end = this.events[open ? 'credits-out' : 'hover-in']
    const previous = this.move
    const interrupt = previous && this.time < previous.end
    const detached =
      this.showIntro ||
      (open && Math.min(Math.abs(this.time - start), Math.abs(this.time - this.events['hover-in'])) > 0.05)
    const move = { start, end, clock: 0 }
    if (interrupt) {
      // 把连续旋转展开到同一圈，反向操作仍沿当前转向交接。
      const initial = previous.angle ?? this.angleAt(this.time)
      const arc = this.direction * (initial - this.angleAt(start))
      let shift = Math.ceil(arc / (2 * Math.PI)) * 2 * Math.PI
      if (shift - arc > 300 * radians) shift -= 2 * Math.PI
      const fixed = this.pose
      move.from = previous.from
        ? () => fixed
        : (t) => this.poseAt(Math.min(previous.end, previous.start + previous.clock + t))
      move.angle = initial
      move.offset = shift * this.direction
      move.other = previous.from
        ? () => initial
        : (t) => this.angleAt(Math.min(previous.end, previous.start + previous.clock + t))
      move.fade = 0.8
    } else if (detached) {
      const fixed = this.pose
      move.from = () => fixed
      move.fade = 1
    }
    this.move = move
    this.showIntro = false
    this.time = start
  }

  update(dt) {
    const e = this.events
    const duration = e['credits-in']
    this.intro = reduced.matches ? duration : Math.min(duration, this.intro + dt)
    if (this.intro >= duration) this.showIntro = false
    const m = this.move
    if (m) {
      m.clock += dt
      this.time = Math.min(m.start + m.clock, m.end)
      if (this.time >= m.end) this.move = null
    } else if (this.scrub !== null) {
      this.time =
        this.time < e['content-transition'] - 0.0001 || Math.abs(this.scrub - this.time) < 0.00005
          ? this.scrub
          : damp(this.time, this.scrub, dt, 1 / 14)
    }
    let pose = this.poseAt(this.time)
    if (m?.from && m.clock < m.fade) {
      const p = m.clock / m.fade
      const blend = m.other ? smooth(0, 1, p) : p * (2 - p)
      pose = transition(m.from(m.clock), pose, blend)
      if (m.other) {
        const angle = mix(m.other(m.clock), this.angleAt(this.time) + m.offset, blend)
        m.angle = this.direction * Math.max(this.direction * angle, this.direction * m.angle)
        const turn = quat.setAxisAngle(rotation(), [1, 0, 0], m.angle)
        quat.multiply(pose.spin, turn, this.home.spin)
      }
    } else if (this.showIntro) {
      const leading = this.poseAt(this.intro)
      const inverse = quat.invert(rotation(), this.home.gaze)
      vec3.add(pose.eye, pose.eye, vec3.sub(vector(), leading.eye, this.home.eye))
      quat.multiply(pose.gaze, pose.gaze, inverse)
      quat.multiply(pose.gaze, pose.gaze, leading.gaze)
      pose.center = leading.center
      pose.scale = leading.scale
      pose.spin = leading.spin
    }
    this.pose = pose
    this.content = unit(e['content-transition'], e.content, this.time)
    this.mask = damp(this.mask, +this.credits, dt, 0.2)
    this.hover[0] = mix(this.hover[0], +state.logo, Math.min(1, 10 * dt))
    this.hover[1] = mix(this.hover[1], +state.logo, Math.min(1, 6 * dt))
    state.hover = this.hover[0]
    state.intro = smooth(0, duration * 0.5, this.intro)
    const scale = vec3.mul(vector(), pose.scale, [
      1 + 0.1 * this.hover[0],
      1 + 0.1 * this.hover[1],
      1 + 0.1 * this.hover[0],
    ])
    this.radius = 1.5 * (1 + 5 * (scale[0] - 1))
    this.videoOpacity = (0.05 + 0.55 * state.hover) * (1 - this.mask) * smooth(1, 2, this.intro)
    this.model = mat4.fromRotationTranslationScale(mat4.create(), pose.spin, pose.center, scale)
    return pose
  }
}

export class Camera {
  constructor() {
    this.follow = [0, 0]
    this.amplitude = 0
    this.matrices = [mat4.create(), mat4.create(), mat4.create()]
    this.pivot = vector()
    this.eye = vector()
    this.ray = vector()
    this.world = mat4.create()
    this.view = mat4.create()
    this.projection = mat4.create()
  }

  update(pose, cursor, aspect, extension) {
    const { world, follow, projection } = this
    const turn = (this.amplitude = approach(this.amplitude, 1, 1 / 60)) * (1 - 0.85 * state.reel) * 4 * radians
    const x = 2 * cursor[0] - 1,
      y = 1 - 2 * cursor[1]
    follow[0] = mix(follow[0], x, 0.02)
    follow[1] = mix(follow[1], y, 0.02)
    mat4.fromRotationTranslation(world, pose.gaze, pose.eye)
    mat4.translate(world, world, [0, 0, 10])
    mat4.getTranslation(this.pivot, world)
    mat4.rotateY(world, world, Math.PI + follow[0] * turn * aspect)
    mat4.rotateX(world, world, -follow[1] * turn - 22 * radians * state.reel)
    mat4.translate(world, world, [0, 0, 10 + 3.5 * state.reel])
    if (aspect < 1) mat4.rotateX(world, world, 5.5 * radians * state.reel)
    mat4.getTranslation(this.eye, world)
    mat4.invert(this.view, world)
    const tangent = Math.tan(Math.PI / 6) * extension
    mat4.perspective(projection, 2 * Math.atan(tangent), aspect, 0.1, 100)
    this.matrices.unshift(this.matrices.pop())
    mat4.multiply(this.matrices[0], projection, this.view)
    const ray = this.ray
    for (let i = 0; i < 3; i++)
      ray[i] = world[i] * x * tangent * aspect + world[i + 4] * y * tangent - world[i + 8]
    vec3.normalize(ray, ray)
  }

  touches(center) {
    const delta = vec3.sub(vector(), center, this.eye)
    const length = vec3.dot(delta, this.ray)
    return length > 0 && vec3.squaredLength(delta) - length * length <= 4
  }

  pointAt(n) {
    return vec3.scaleAndAdd(vector(), this.eye, this.ray, n)
  }

  project(center) {
    const p = vec3.transformMat4(vector(), center, this.matrices[0])
    return [0.5 + 0.5 * p[0], 0.5075 - 0.5 * p[1]]
  }
}
