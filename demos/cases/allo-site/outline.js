import { mix } from './runtime.js'

function interval(axis, value) {
  let i = 0
  while (i < axis.length - 2 && axis[i + 1] < value) i++
  return [i, (value - axis[i]) / (axis[i + 1] - axis[i])]
}

const weights = [-1, 0, 0.20001220703125, 0.4000244140625, 0.5999755859375, 0.79998779296875, 1]
const mapped = [-1, 0, 0.17999267578125, 0.3599853515625, 0.53997802734375, 0.760009765625, 1]
const heroStops = [
  [-1, 0, 0.3599853515625, 1],
  [-1, -0.9000244140625, -0.84002685546875, -0.70001220703125, -0.5, -0.4000244140625, 0, 1]
]
const benchStops = [
  [100, 400, 600.01220703, 900],
  [0, 4.9987793, 7.99865723, 10.00061035, 14.99938965, 20.0012207, 25, 29.9987793, 39.99938965, 50, 100]
]

// The greeting masters are stored as two-dimensional differences in 1/10000 font units.
export function expand(glyphs) {
  for (const { masters } of Object.values(glyphs)) {
    const cols = heroStops[0].length
    masters.forEach(({ pts }, i) => {
      for (let j = 0; j < pts.length; j++) {
        if (i % cols) pts[j] += masters[i - 1].pts[j]
        if (i >= cols) pts[j] += masters[i - cols].pts[j]
        if (i >= cols && i % cols) pts[j] -= masters[i - cols - 1].pts[j]
      }
    })
    for (const master of masters) master.pts = Float64Array.from(master.pts, (n) => n / 10000)
  }
}

export function interpolate(glyph, weight, roundness, out) {
  const hero = !!glyph.commands
  const [xs, ys] = hero ? heroStops : benchStops
  if (hero) {
    const [i, t] = interval(weights, (weight - 400) / (weight < 400 ? 300 : 500))
    weight = mix(mapped[i], mapped[i + 1], t)
    roundness = roundness / 50 - 1
  }
  const [x, dx] = interval(xs, weight),
    [y, dy] = interval(ys, roundness)
  const offset = y * xs.length + x
  const [a, b, c, d] = [0, 1, xs.length, xs.length + 1].map((k) => glyph.masters[offset + k])
  for (let i = 0; i < out.length; i++) {
    out[i] = mix(mix(a.pts[i], b.pts[i], dx), mix(c.pts[i], d.pts[i], dx), dy)
  }
  const field = hero ? 'width' : 'adv'
  return mix(mix(a[field], b[field], dx), mix(c[field], d[field], dx), dy)
}

export function drawLetter(ctx, commands, points) {
  ctx.beginPath()
  let pos = 0
  for (const [op, length] of commands) {
    const end = pos + length * 2
    if (op === 'closePath') ctx.closePath()
    else if (op === 'moveTo') ctx.moveTo(points[pos], points[pos + 1])
    else if (length === 1) ctx.lineTo(points[pos], points[pos + 1])
    else if (op === 'curveTo') ctx.bezierCurveTo(...points.subarray(pos, end))
    else
      for (let i = pos; i < end - 2; i += 2) {
        const last = i === end - 4
        ctx.quadraticCurveTo(
          points[i],
          points[i + 1],
          last ? points[i + 2] : (points[i] + points[i + 2]) / 2,
          last ? points[i + 3] : (points[i + 1] + points[i + 3]) / 2
        )
      }
    pos = end
  }
  ctx.fill()
}
