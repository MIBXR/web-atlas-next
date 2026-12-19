import { arc, segment, point, polar, dist, tau } from './grids.js';
const eps = 1e-7;
const cross = (a, b) => a.x * b.y - a.y * b.x;
const sub = (a, b) => point(a.x - b.x, a.y - b.y);
const dot = (a, b) => a.x * b.x + a.y * b.y;
const lerp = (a, b, t) => point(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
export function at(e, t) {
  return e.o ? polar(e.o, e.r, e.start + t * e.sweep) : lerp(e.a, e.b, t);
}
export const reverse = (e) => (e.o ? arc(e.o, e.r, e.start + e.sweep, -e.sweep) : segment(e.b, e.a));
function part(e, l, h) {
  return e.o ? arc(e.o, e.r, e.start + l * e.sweep, (h - l) * e.sweep) : segment(at(e, l), at(e, h));
}
function param(e, p) {
  if (!e.o) {
    const v = sub(e.b, e.a);
    return dot(v, sub(p, e.a)) / dot(v, v);
  }
  const a = (Math.atan2(p.y - e.o.y, p.x - e.o.x) - e.start) * Math.sign(e.sweep);
  let angle = ((a % tau) + tau) % tau;
  return (angle > tau - eps ? 0 : angle) / Math.abs(e.sweep);
}
export function closest(e, p) {
  let t = param(e, p);
  return t >= 0 && t <= 1 ? at(e, t) : dist(p, e.a) < dist(p, e.b) ? e.a : e.b;
}
function intersect(e, f, put) {
  if (!e.o && !f.o) {
    const v = sub(e.b, e.a),
      w = sub(f.b, f.a),
      d = cross(v, w),
      a = sub(f.a, e.a);
    if (Math.abs(d) < eps) {
      if (Math.abs(cross(v, a)) < eps) for (let p of [e.a, e.b, f.a, f.b]) put(p);
    } else put(at(e, cross(a, w) / d));
  } else if (e.o && f.o) {
    const r = e.r,
      s = f.r,
      d = dist(e.o, f.o);
    if (d < eps) {
      if (Math.abs(r - s) < eps) for (let p of [e.a, e.b, f.a, f.b]) put(p);
      return;
    }
    if (d > r + s + eps || d < Math.abs(r - s) - eps) return;
    const x = (r * r - s * s + d * d) / (2 * d),
      y = Math.sqrt(Math.max(0, r * r - x * x)),
      a = Math.atan2(f.o.y - e.o.y, f.o.x - e.o.x);
    const p = polar(e.o, x, a);
    put(polar(p, y, a + Math.PI / 2));
    if (y > eps) put(polar(p, y, a - Math.PI / 2));
  } else {
    if (f.o) [e, f] = [f, e];
    const t = param(f, e.o),
      d = dist(at(f, t), e.o);
    if (d > e.r + eps) return;
    const u = Math.sqrt(Math.max(0, e.r * e.r - d * d)) / dist(f.a, f.b);
    put(at(f, t - u));
    if (u > eps) put(at(f, t + u));
  }
}
const num = (v) => +v.toFixed(5);
const xy = (p) => num(p.x) + ' ' + num(p.y);
export const key = (p) => Math.round(p.x * 1e4) + ',' + Math.round(p.y * 1e4);
const command = (e) =>
  e.o
    ? 'A' +
      num(e.r) +
      ' ' +
      num(e.r) +
      ' 0 ' +
      (Math.abs(e.sweep) > Math.PI ? 1 : 0) +
      ' ' +
      (e.sweep > 0 ? 1 : 0) +
      ' ' +
      xy(e.b)
    : 'L' + xy(e.b);
export const path = (e) =>
  'M' +
  xy(e.a) +
  (e.o && Math.abs(e.sweep) >= tau - eps
    ? command(part(e, 0, 0.5)) + command(part(e, 0.5, 1))
    : command(e));
const tangent = (e) =>
  e.o ? e.start + (Math.sign(e.sweep) * Math.PI) / 2 : Math.atan2(e.b.y - e.a.y, e.b.x - e.a.x);
const length = (e) => (e.o ? Math.abs(e.r * e.sweep) : dist(e.a, e.b));
function bounds(e) {
  return e.o
    ? [e.o.x - e.r, e.o.y - e.r, e.o.x + e.r, e.o.y + e.r]
    : [Math.min(e.a.x, e.b.x), Math.min(e.a.y, e.b.y), Math.max(e.a.x, e.b.x), Math.max(e.a.y, e.b.y)];
}
function area(e) {
  return (cross(e.a, e.b) + (e.o ? e.r * e.r * (e.sweep - Math.sin(e.sweep)) : 0)) / 2;
}
export function inside(edges, p) {
  let odd = false;
  for (let e of edges) {
    if (!e.o) {
      const { a, b } = e;
      if (a.y > p.y !== b.y > p.y && p.x < a.x + ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y)) odd = !odd;
    } else {
      const y = (p.y - e.o.y) / e.r;
      if (Math.abs(y) >= 1) continue;
      const x = e.r * Math.sqrt(1 - y * y);
      for (let u of [e.o.x - x, e.o.x + x])
        if (u > p.x) {
          const t = param(e, point(u, p.y));
          if (
            (t > eps && t < 1 - eps) ||
            (t <= eps && (u - e.o.x) * e.sweep > 0) ||
            (Math.abs(t - 1) < eps && (u - e.o.x) * e.sweep < 0)
          )
            odd = !odd;
        }
    }
  }
  return odd;
}
export function arrange(lines, [left, top, right, bottom] = [0, 0, 1000, 1000]) {
  const corners = [point(left, top), point(right, top), point(right, bottom), point(left, bottom)];
  const work = [...lines, ...corners.map((p, i) => segment(p, corners[(i + 1) % 4]))]
    .filter((e) => length(e) > eps)
    .map((e) => ({
      e,
      b: bounds(e),
      ts: e.o && Math.abs(e.sweep) > Math.PI ? [0, 0.25, 0.5, 0.75, 1] : [0, 1],
    }))
    .sort((a, b) => a.b[0] - b.b[0]);
  for (let i = 0; i < work.length; i++) {
    let { e, b, ts } = work[i];
    for (let j = i + 1; j < work.length && work[j].b[0] <= b[2] + eps; j++) {
      const w = work[j];
      if (b[1] > w.b[3] + eps || b[3] < w.b[1] - eps) continue;
      intersect(e, w.e, (p) => {
        let t = param(e, p),
          u = param(w.e, p);
        if (t >= -eps && t <= 1 + eps && u >= -eps && u <= 1 + eps) {
          if (t > eps && t < 1 - eps) ts.push(t);
          if (u > eps && u < 1 - eps) w.ts.push(u);
        }
      });
    }
  }
  // Split into directed twins. Curvature orders tangent arcs sharing the same outgoing angle.
  let vertices = new Map(),
    half = [],
    used = new Set();
  function vertex(p) {
    const k = key(p);
    if (!vertices.has(k)) vertices.set(k, { p, out: [] });
    return vertices.get(k);
  }
  function add(e, a, b) {
    const h = {
      e,
      a,
      b,
      dir: Math.round(((tangent(e) + tau * 3 + 0.123) % tau) * 1e6),
      bend: e.o ? Math.sign(e.sweep) / e.r : 0,
    };
    half.push(h);
    a.out.push(h);
    return h;
  }
  for (let { e, ts } of work) {
    ts.sort((a, b) => a - b);
    for (let j = 1; j < ts.length; j++) {
      const g = part(e, ts[j - 1], ts[j]),
        m = at(g, 0.5);
      if (
        m.x < left - eps ||
        m.y < top - eps ||
        m.x > right + eps ||
        m.y > bottom + eps ||
        length(g) < 1e-4
      )
        continue;
      const a = vertex(g.a),
        b = vertex(g.b),
        id = key(m) + '/' + [key(g.a), key(g.b)].sort().join('/');
      if (a === b || used.has(id)) continue;
      used.add(id);
      const h = add(g, a, b),
        r = add(reverse(g), b, a);
      h.twin = r;
      r.twin = h;
    }
  }
  for (let v of vertices.values()) {
    v.out.sort((a, b) => a.dir - b.dir || a.bend - b.bend);
    v.out.forEach((h, i, l) => (h.twin.next = l[(i + l.length - 1) % l.length]));
  }
  let faces = [],
    holes = [];
  for (let h of half)
    if (!h.loop) {
      let loop = [],
        k = h;
      do {
        loop.push(k);
        k.loop = loop;
        k = k.next;
      } while (k !== h);
      const edges = loop.map((t) => t.e),
        size = edges.reduce((s, e) => s + area(e), 0);
      let e = edges.reduce((a, b) => (length(a) > length(b) ? a : b));
      const sample = polar(
        at(e, 0.49312),
        Math.min(0.0003, length(e) * 0.001),
        tangent(e) + (e.sweep || 0) * 0.49312 + Math.PI / 2
      );
      if (size > eps) {
        const boxes = edges.map(bounds),
          box = [
            Math.min(...boxes.map((b) => b[0])),
            Math.min(...boxes.map((b) => b[1])),
            Math.max(...boxes.map((b) => b[2])),
            Math.max(...boxes.map((b) => b[3])),
          ];
        let f = { edges, loop, sample, size, box, index: faces.length };
        faces.push(f);
        for (let t of loop) t.face = f;
      } else if (size < -eps) holes.push({ loop, sample });
    }
  // Disconnected nested contours belong to the smallest enclosing face.
  const sorted = faces.slice().sort((a, b) => a.size - b.size);
  const bins = new Map();
  const bucket = (v, start, end) =>
    Math.max(0, Math.min(20, Math.floor((20 * (v - start)) / (end - start))));
  const col = (x) => bucket(x, left, right),
    row = (y) => bucket(y, top, bottom);
  for (const f of sorted) {
    let [x, y, r, b] = f.box.map((v, i) => (i % 2 ? row(v) : col(v)));
    for (let i = x; i <= r; i++)
      for (let j = y; j <= b; j++) {
        let id = i * 21 + j;
        if (!bins.has(id)) bins.set(id, []);
        bins.get(id).push(f);
      }
  }
  const hit = (p) =>
    bins
      .get(col(p.x) * 21 + row(p.y))
      ?.find(
        (f) =>
          p.x >= f.box[0] && p.y >= f.box[1] && p.x <= f.box[2] && p.y <= f.box[3] && inside(f.edges, p)
      );
  for (let hole of holes) {
    let f = hit(hole.sample);
    if (f)
      for (let t of hole.loop) {
        t.face = f;
        f.loop.push(t);
      }
  }
  return { faces, hit, points: Array.from(vertices.values(), (v) => v.p) };
}
export function contours(mesh, colors) {
  const result = [],
    seen = new Set();
  for (let f of mesh.faces) {
    const color = colors[f.index];
    if (!color) continue;
    for (let h of f.loop) {
      if (seen.has(h) || colors[h.twin.face?.index] === color) continue;
      const edges = [];
      let k = h;
      do {
        seen.add(k);
        edges.push(k.e);
        k = k.next;
        while (colors[k.twin.face?.index] === color) k = k.twin.next;
      } while (k !== h && !seen.has(k));
      result.push({ color, edges });
    }
  }
  return result;
}
export function colorAt(loops, p) {
  const active = new Set();
  for (let l of loops)
    if (inside(l.edges, p)) {
      if (active.has(l.color)) active.delete(l.color);
      else active.add(l.color);
    }
  return active.values().next().value;
}
function drawLoop(edges, style, handles, color, links) {
  const corners = edges.map((e, i) => {
    const prev = edges[(i + edges.length - 1) % edges.length],
      a = tangent(prev) + (prev.sweep || 0),
      b = tangent(e);
    const bend = Math.atan2(Math.sin(b - a), Math.cos(b - a));
    if (Math.abs(bend) < 0.001) return 0;
    const knot = key(e.a),
      link = links.get(knot),
      id = link || color + '@' + knot,
      max = 0.49 * Math.min(length(prev), length(e));
    const amount = Math.min(max, style.corners?.[id] ?? (bend > 0 || style.inner ? style.radius || 0 : 0));
    if (!link)
      handles.push({
        p: e.a,
        id,
        amount,
        max,
        color,
        handle: polar(e.a, Math.max(10, amount * 0.72), b + (Math.PI - bend) / 2),
      });
    return amount;
  });
  const parts = edges.map((e, i) =>
    part(e, corners[i] / length(e), 1 - corners[(i + 1) % edges.length] / length(e))
  );
  let d = 'M' + xy(parts[0].a);
  parts.forEach((e, i) => {
    d += command(e);
    let j = (i + 1) % edges.length;
    if (corners[j]) d += 'Q' + xy(edges[j].a) + ' ' + xy(parts[j].a);
  });
  return d + 'Z';
}
export function painted(loops, style, handles = []) {
  let by = new Map();
  for (const color of new Set(loops.map((l) => l.color))) {
    const c = style.palette[color - 1];
    const parts = loops.filter((l) => l.color === color).map((l) => l.edges);
    const seen = new Map(),
      links = new Map();
    // Connecting two point-touching outlines swaps the outgoing edges at the shared vertex.
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      for (const e of part) {
        const k = key(e.a),
          other = seen.get(k);
        if (other === undefined || other === i || !parts[other]) {
          seen.set(k, i);
          continue;
        }
        const id = 'join' + color + '@' + k,
          amount = style.corners?.[id] || 0;
        const j = parts[other].findIndex((t) => key(t.a) === k);
        if (j < 0) continue;
        const a = tangent(parts[other][j]),
          b = tangent(e);
        handles.push({
          id,
          p: e.a,
          color,
          join: true,
          handle: polar(
            e.a,
            Math.max(17, amount * 0.75),
            b + Math.atan2(Math.sin(a - b), Math.cos(a - b)) / 2
          ),
        });
        if (!amount) continue;
        links.set(k, id);
        const z = parts[i].indexOf(e);
        parts[i] = [
          ...parts[i].slice(z),
          ...parts[i].slice(0, z),
          ...parts[other].slice(j),
          ...parts[other].slice(0, j),
        ];
        parts[other] = null;
      }
    }
    if (c)
      by.set(
        c,
        (by.get(c) || '') +
          parts
            .filter(Boolean)
            .map((edges) => drawLoop(edges, style, handles, color, links))
            .join('')
      );
  }
  return [...by].map(([color, d]) => ({ color, d }));
}

export function facePath(face) {
  let d = '';
  for (const h of face.loop) {
    if (h === h.loop[0]) d += 'M' + xy(h.e.a);
    d += command(h.e);
    if (h === h.loop.at(-1)) d += 'Z';
  }
  return d;
}
