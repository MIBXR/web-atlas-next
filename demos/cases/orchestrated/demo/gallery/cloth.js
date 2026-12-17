import { clamp, damp } from '../shared.js'
import { texture } from '../graphics/gl.js'

const brush = { tension: 1.56, stiffness: 13.4, damping: 8.15 }
const tap = { tension: 2, stiffness: 8, damping: 4 }
const radius = 0.14
const max = 0.105
const knee = max * 0.7

export class Cloth {
  constructor(gl, aspect) {
    this.gl = gl
    this.aspect = aspect
    this.cols = 32
    this.rows = clamp(Math.round(32 / aspect), 12, 40)
    this.positions = new Float32Array(this.cols * this.rows * 4)
    this.velocity = new Float32Array(this.positions.length)
    this.texture = texture(gl)
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, this.cols, this.rows)
    this.energy = 0
    this.elapsed = 0
    this.hand = null
    this.pulse = false
  }

  poke(u, v) {
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        const dx = (x / (this.cols - 1) - u) * this.aspect
        const dy = y / (this.rows - 1) - v
        this.velocity[4 * (y * this.cols + x) + 2] -= 1.65 * Math.exp(-(dx * dx + dy * dy) / 0.26 ** 2)
      }
    }
    this.pulse = true
  }

  advance(dt, u, v, active) {
    const { rows, cols, aspect, gl, positions } = this
    const hand = this.hand
    if (!active) this.hand = null
    else {
      const vx = hand ? damp(hand.vx, ((u - hand.u) * aspect) / dt, dt, 0.03) : 0
      const vy = hand ? damp(hand.vy, (v - hand.v) / dt, dt, 0.03) : 0
      const speed = Math.hypot(vx, vy)
      const scale = speed > 30 ? 30 / speed : 1
      this.hand = { u, v, vx: vx * scale, vy: vy * scale, speed: speed * scale }
    }
    const tune = this.pulse ? tap : brush
    const horizontal = (tune.tension * (cols - 1)) / aspect
    const vertical = tune.tension * (rows - 1)
    const step = Math.min(1 / 120, 0.85 / Math.hypot(horizontal, vertical))
    this.elapsed = Math.min(0.05, this.elapsed + dt)
    while (this.elapsed >= step) {
      this.integrate(step, horizontal ** 2, vertical ** 2, tune)
      this.elapsed -= step
    }
    if (this.energy < 0.0001) this.pulse = false
    gl.bindTexture(gl.TEXTURE_2D, this.texture)
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cols, rows, gl.RGBA, gl.FLOAT, positions)
  }

  integrate(dt, tx, ty, { damping, stiffness }) {
    const { cols, rows, positions: p, velocity: v, hand, aspect } = this
    const moving = hand && hand.speed > 0.001
    const weight = moving ? (hand.speed / 1.5) ** 0.6 : 0
    // 镜像边缘保持法向导数为零。所有速度先读同一时刻的位移，再统一推进位置。
    for (let j = 0; j < rows; j++) {
      const dy = moving ? j / (rows - 1) - hand.v : 0
      for (let i = 0; i < cols; i++) {
        const u = (j * cols + i) * 4
        const dx = moving ? (i / (cols - 1) - hand.u) * aspect : 0
        const spread = moving ? weight * Math.exp(-(dx * dx + dy * dy) / (radius * radius)) : 0
        for (let axis = 0; axis < 3; axis++) {
          const k = u + axis
          const row = p[i === 0 ? k + 4 : k - 4] + p[i === cols - 1 ? k - 4 : k + 4] - 2 * p[k]
          const column =
            p[j === 0 ? k + 4 * cols : k - 4 * cols] +
            p[j === rows - 1 ? k - 4 * cols : k + 4 * cols] -
            2 * p[k]
          const push = moving
            ? (axis === 2 ? -3 * hand.speed : 2 * (axis === 0 ? hand.vx : hand.vy)) * spread
            : 0
          v[k] += dt * (row * tx + column * ty - damping * v[k] - stiffness * p[k] + push)
        }
      }
    }
    let sum = 0
    for (let i = 0; i < p.length; i++) {
      if (i % 4 === 3) continue
      let next = p[i] + dt * v[i]
      if (Math.abs(next) > knee) {
        const gap = max - knee
        next = Math.sign(next) * (knee + gap * Math.tanh((Math.abs(next) - knee) / gap))
        if (v[i] * next > 0) v[i] *= 0.6
      }
      p[i] = next
      sum += Math.abs(next) + 0.1 * Math.abs(v[i])
    }
    this.energy = sum / (rows * cols * 3)
  }

  dispose() {
    this.gl.deleteTexture(this.texture)
  }
}

export function hit(frame, x, y, edge = radius) {
  const u = (x - frame.x) / frame.w,
    v = 1 - (y - frame.y) / frame.h
  const xEdge = (edge * frame.h) / frame.w
  return { u, v, inside: u >= -xEdge && u <= 1 + xEdge && v >= -edge && v <= 1 + edge }
}
