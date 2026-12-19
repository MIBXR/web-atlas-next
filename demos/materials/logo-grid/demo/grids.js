export const presets = [
  ['空白', 'None', 0, 0, 0],
  ['方格', 'Square', 8, 2, 48],
  ['方格与对角线', 'Square and diagonals', 6, 2, 32],
  ['三角形', 'Triangles', 7, 2, 40, [60, 30, 90, 0.5]],
  ['六边形', 'Hexagons', 5, 2, 28],
  ['菱形', 'Diamonds', 7, 2, 40, [90, 30, 150, 0.5]],
  ['砖墙', 'Bricks', 6, 2, 32],
  ['方中圆', 'Circles in squares', 4, 1, 28],
  ['圆环与交叉线', 'Rings and crosses', 5, 1, 24],
  ['交叠圆', 'Overlapping circles', 3, 1, 20],
  ['生命之花', 'Flower of life', 4, 2, 20],
  ['等距网格', 'Isometric', 6, 2, 32, [30, 15, 45, 0.5]],
  ['双线等距', 'Isometric, doubled', 6, 2, 32, [25, 5, 50, 1]],
  ['极坐标', 'Polar', 6, 2, 24],
  ['嵌套方形', 'Nested squares', 5, 2, 24],
  ['黄金圆', 'Golden circles', 4, 2, 8],
  ['八边形与方格', 'Octagons and squares', 4, 2, 20],
  ['圆中圆', 'Circle in circle', 4, 1, 24],
  ['圆弧', 'Arcs', 3, 1, 20],
  ['黄金螺旋', 'Golden spiral', 7, 3, 12],
  ['三角形与圆', 'Triangles and circles', 5, 2, 24],
  ['六边形与圆', 'Hexagons and circles', 4, 2, 20],
  ['放射线', 'Sunburst', 12, 4, 72],
  ['同心圆', 'Concentric', 7, 2, 32],
  ['花瓣', 'Rosette', 6, 3, 24],
  ['对角线与圆环', 'Diagonals and rings', 10, 2, 32],
  ['三组圆环', 'Three rings', 9, 3, 24],
  ['方格与菱形', 'Square and diamond', 4, 2, 24],
];
export const grid = (id) => ({
  id,
  n: presets[id][2],
  angle: presets[id][5]?.[0],
  turn: 0,
  x: 0,
  y: 0,
  size: 100,
  snap: false,
});
export const rad = Math.PI / 180,
  tau = 2 * Math.PI;
export const point = (x, y) => ({ x, y }),
  center = point(500, 500);
export const polar = (p, r, a) => point(p.x + r * Math.cos(a), p.y + r * Math.sin(a));
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export function transform(p, c, a, k = 1, offset = c) {
  const x = (p.x - c.x) * k,
    y = (p.y - c.y) * k;
  return point(offset.x + x * Math.cos(a) - y * Math.sin(a), offset.y + x * Math.sin(a) + y * Math.cos(a));
}
export function gridPoint(p, g) {
  return transform(p, center, g.turn * rad, g.size / 100, point(500 + g.x * 10, 500 + g.y * 10));
}
export function ungrid(p, g) {
  return transform(p, point(500 + g.x * 10, 500 + g.y * 10), -g.turn * rad, 100 / g.size, center);
}
export const segment = (a, b) => ({ a, b });
export const arc = (o, r, start = 0, sweep = tau) => ({
  o,
  r,
  start,
  sweep,
  a: polar(o, r, start),
  b: polar(o, r, start + sweep),
});
export const initialBox = [0, 0, 1000, 1000];
export function generate(g, region = initialBox) {
  const { id, n, angle } = g,
    out = [];
  if (!id) return out;
  const [left, top, right, bottom] = region;
  const s = 1000 / n,
    phi = (Math.sqrt(5) + 1) / 2,
    h = (s * Math.sqrt(3)) / 2;
  const local = (p) => gridPoint(p, g),
    origin = ungrid(point((left + right) / 2, (top + bottom) / 2), g),
    reach =
      ((Math.max(right - left, bottom - top) * 50) / g.size) *
      (Math.abs(Math.sin(g.turn * rad)) + Math.abs(Math.cos(g.turn * rad)));
  const distance = dist(origin, center),
    R = distance + 1.5 * reach + 2 * s;
  const add = (e) => {
    let { a, b, o, r } = e;
    if (
      o
        ? o.x + r >= left && o.x - r <= right && o.y + r >= top && o.y - r <= bottom
        : Math.min(a.x, b.x) <= right &&
          Math.max(a.x, b.x) >= left &&
          Math.min(a.y, b.y) <= bottom &&
          Math.max(a.y, b.y) >= top
    )
      out.push(e);
  };
  const line = (x, y, u, v) => add(segment(local(point(x, y)), local(point(u, v))));
  const circle = (x, y, r, a = 0, b = tau) =>
    add(arc(local(point(x, y)), (r * g.size) / 100, a + g.turn * rad, b));
  function stripes(a, d, shift = 0) {
    const x = Math.cos(a),
      y = Math.sin(a);
    const across = (origin.y - 500) * x - (origin.x - 500) * y - shift,
      span = 1.5 * reach;
    for (let i = Math.floor((across - span) / d); i <= Math.ceil((across + span) / d); i++) {
      const u = origin.x - y * (i * d - across),
        v = origin.y + x * (i * d - across);
      line(u - span * x, v - span * y, u + span * x, v + span * y);
    }
  }
  function lattice(dx, dy, fn, offset = 0) {
    let x0 = origin.x - 500,
      y0 = origin.y - 500;
    for (let j = Math.floor((y0 - reach) / dy) - 2; j <= Math.ceil((y0 + reach) / dy) + 2; j++)
      for (let i = Math.floor((x0 - reach) / dx) - 2; i <= Math.ceil((x0 + reach) / dx) + 2; i++)
        fn(500 + i * dx + Math.abs(j % 2) * offset, 500 + j * dy, j);
  }
  function box(x, y, w, h) {
    line(x, y, x + w, y);
    line(x + w, y, x + w, y + h);
    line(x + w, y + h, x, y + h);
    line(x, y + h, x, y);
  }
  function spokes(count) {
    for (let i = 0; i < count; i++) {
      let a = (i * Math.PI) / count,
        x = R * Math.cos(a),
        y = R * Math.sin(a);
      line(500 - x, 500 - y, 500 + x, 500 + y);
    }
  }
  const half = ((n % 2) * s) / 2;
  if ([1, 2, 7, 17, 18, 25, 27].includes(id)) {
    stripes(0, s, half);
    stripes(Math.PI / 2, s, half);
  }
  if ([2, 8, 25, 27].includes(id))
    for (let a of [-1, 1]) stripes((a * Math.PI) / 4, s / Math.SQRT2, id === 27 ? s / Math.SQRT2 / 2 : 0);
  if ([7, 17, 27].includes(id))
    lattice(s, s, (x, y) => {
      let u = x + s / 2 - half,
        v = y + s / 2 - half;
      circle(u, v, s / 2);
      if (id === 17) circle(u, v, s / 4);
    });
  if ([8, 9, 18].includes(id)) lattice(s, s, (x, y) => circle(x - half, y - half, id === 8 ? s / 2 : s));
  if (id === 3 || id === 20) {
    let a = (90 - (angle ?? 60) / 2) * rad,
      dy = (s * Math.tan(a)) / 2;
    stripes(0, dy);
    stripes(a, s * Math.sin(a));
    stripes(-a, s * Math.sin(a));
    if (id === 20)
      lattice(
        s,
        h,
        (x, y) => {
          circle(x + s / 2, y + h / 3, h / 3);
          circle(x, y + (2 * h) / 3, h / 3);
        },
        s / 2
      );
  }
  if (id === 4 || id === 21)
    lattice(
      s,
      h,
      (x, y) => {
        let r = s / Math.sqrt(3);
        for (let i = 0; i < 3; i++)
          add(
            segment(
              local(polar(point(x, y), r, (i * 60 - 90) * rad)),
              local(polar(point(x, y), r, (i * 60 - 30) * rad))
            )
          );
        if (id === 21) circle(x, y, s / 2);
      },
      s / 2
    );
  if (id === 5) for (let a of [-1, 1]) stripes((a * angle * rad) / 2, s * Math.sin((angle * rad) / 2));
  if (id === 6) {
    stripes(0, s, half);
    lattice(2 * s, s, (x, y, j) => {
      let u = x + (j % 2 ? -0.5 : 0.5) * s;
      line(u, y - half, u, y + s - half);
    });
  }
  if (id === 10) lattice(s, h, (x, y) => circle(x, y, s), s / 2);
  if (id === 11 || id === 12) {
    let a = (id === 11 ? angle : 30) * rad,
      d = s * Math.cos(a);
    for (let [theta, spacing] of [
      [Math.PI / 2, d],
      [a, s * Math.sin(2 * a)],
      [-a, s * Math.sin(2 * a)],
    ]) {
      stripes(theta, spacing);
      if (id === 12) stripes(theta, spacing, (spacing * angle) / 100);
    }
  }
  if (id === 13 || id === 23 || id === 25) {
    const step = id === 25 ? s : id === 23 ? 480 / n : s / 2,
      offset = id === 25 ? 0.5 : 0;
    for (let i = Math.max(1, Math.floor((distance - 1.5 * reach) / step)); (i - offset) * step <= R; i++)
      circle(500, 500, (i - offset) * step);
    if (id !== 25) spokes(id === 13 ? 8 : 2);
  }
  if (id === 14) {
    const first = Math.max(
      1,
      Math.floor(((Math.max(Math.abs(origin.x - 500), Math.abs(origin.y - 500)) - reach) * 2) / s)
    );
    for (let r = (first * s) / 2; r <= R; r += s / 2) box(500 - r, 500 - r, 2 * r, 2 * r);
    spokes(4);
  }
  if (id === 15) {
    spokes(2);
    for (let i = 0; i < n; i++) {
      let r = 420 / phi ** i;
      circle(500, 500, r);
      if (i)
        for (let j = 0; j < 4; j++) {
          let p = polar(center, 420 - r, (j * tau) / 4);
          circle(p.x, p.y, r);
        }
    }
  }
  if (id === 16)
    lattice(s, s, (x, y) => {
      let r = s / (2 * Math.cos(Math.PI / 8));
      for (let i = 0; i < 8; i++) {
        let p = point(x + s / 2 - half, y + s / 2 - half);
        add(segment(local(polar(p, r, ((i + 0.5) * tau) / 8)), local(polar(p, r, ((i + 1.5) * tau) / 8))));
      }
    });
  if (id === 19) {
    let x = 40,
      y = 500 - 460 / phi,
      w = 920,
      b = 920 / phi;
    box(x, y, w, b);
    for (let i = 0; i < n; i++) {
      let size = Math.min(w, b),
        u = x + (i % 4 === 2 ? w - size : 0),
        v = y + (i % 4 === 3 ? b - size : 0);
      let cx = u + ([0, 3].includes(i % 4) ? size : 0),
        cy = v + (i % 4 < 2 ? size : 0);
      circle(cx, cy, size, Math.PI + (i * Math.PI) / 2, Math.PI / 2);
      if (i % 2 === 0) {
        let cut = i % 4 === 0 ? x + size : x + w - size;
        line(cut, y, cut, y + b);
        if (i % 4 === 0) x = cut;
        w -= size;
      } else {
        let cut = i % 4 === 1 ? y + size : y + b - size;
        line(x, cut, x + w, cut);
        if (i % 4 === 1) y = cut;
        b -= size;
      }
    }
  }
  if (id === 22) spokes(n);
  if (id === 24) {
    circle(500, 500, 240);
    circle(500, 500, 480);
    for (let i = 0; i < n; i++) {
      let p = polar(center, 240, (tau * i) / n);
      circle(p.x, p.y, 240);
    }
  }
  if (id === 26)
    for (let [x, y] of [
      [240, 500 - 130 * Math.sqrt(3)],
      [760, 500 - 130 * Math.sqrt(3)],
      [500, 500 + 130 * Math.sqrt(3)],
    ])
      for (let i = 0; i < n; i++) circle(x, y, (560 * (i + 0.5)) / n);
  return out;
}
export function shapePoint(s, x, y) {
  return transform(
    point(x * s.w + y * s.h * Math.tan(s.skew * rad), y * s.h),
    point(0, 0),
    s.turn * rad,
    1,
    s
  );
}
export function outline(s, extent = 5000) {
  const at = (x, y) => shapePoint(s, x, y);
  if (s.type === 'line')
    return [segment(at(s.extend ? -extent / s.w : -0.5, 0), at(s.extend ? extent / s.w : 0.5, 0))];
  if (s.type === 'circle' && s.w === s.h && !s.skew) return [arc(point(s.x, s.y), s.w / 2)];
  let pts =
    s.type === 'circle'
      ? Array.from({ length: 160 }, (_, i) =>
          at(0.5 * Math.cos((i * tau) / 160), 0.5 * Math.sin((i * tau) / 160))
        )
      : s.type === 'triangle'
        ? [at(0, -0.5), at(0.5, 0.5), at(-0.5, 0.5)]
        : [at(-0.5, -0.5), at(0.5, -0.5), at(0.5, 0.5), at(-0.5, 0.5)];
  return pts.map((p, i) => segment(p, pts[(i + 1) % pts.length]));
}
export function construction(d, box) {
  const [l, t, r, b] = box;
  return [
    ...d.grids.flatMap((g) => (g.hidden ? [] : generate(g, box))),
    ...d.shapes.flatMap((s) =>
      outline(
        s,
        Math.hypot(
          Math.max(Math.abs(l - s.x), Math.abs(r - s.x)),
          Math.max(Math.abs(t - s.y), Math.abs(b - s.y))
        ) + 1
      )
    ),
  ];
}
