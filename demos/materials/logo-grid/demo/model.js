import {
  grid,
  generate,
  outline,
  initialBox,
  construction,
  ungrid,
  gridPoint,
  point,
  center,
  transform,
  dist,
  rad,
  tau,
} from './grids.js';
import { arrange, contours, colorAt, closest, inside, path, at } from './geometry.js';
export const palette = ['#215144', '#00a889', '#bde859', '#ff7038', '#4477ec', '#8d56d8'];
export function blank() {
  return {
    name: '未命名设计',
    board: initialBox.slice(),
    grids: [grid(2)],
    shapes: [],
    ink: [],
    palette: palette.slice(),
    radius: 0,
    inner: false,
    corners: {},
    stroke: 0,
    weight: 1,
    followGrid: false,
    followShape: false,
    mirrorX: false,
    mirrorY: false,
    copies: 1,
    frame: 'logo',
    margin: 12,
    bg: null,
    show: true,
    sketch: null,
  };
}
export function example() {
  let d = blank();
  d.grids = [grid(24)];
  d.name = '风轮';
  let mesh = arrange(generate(d.grids[0]));
  const colors = mesh.faces.map((f) => {
    const p = point(0, 0);
    for (let h of f.loop) {
      const v = at(h.e, 0.5);
      p.x += v.x / f.loop.length;
      p.y += v.y / f.loop.length;
    }
    const a = Math.atan2(p.y - 500, p.x - 500);
    const sector = Math.floor((a + tau + Math.PI / 12) / (tau / 6)) % 6;
    if (dist(p, center) > 260 && dist(p, center) < 335)
      return Math.floor((a + tau + 0.01) / (tau / 6)) % 2 ? 2 : 1;
    if (dist(p, center) > 140 && dist(p, center) < 195) return 3;
    if (dist(p, center) > 85 && dist(p, center) < 140) return sector % 2 ? 1 : 2;
  });
  d.ink = contours(mesh, colors);
  return d;
}
export class Studio {
  constructor(doc, redraw) {
    this.d = doc;
    this.redraw = redraw;
    this.tools = 'fill';
    this.panel = 'grids';
    this.selected = -1;
    this.color = 1;
    this.undo = [];
    this.redo = [];
    this.zoom = 1;
    this.pan = point(0, 0);
    this.dock = 'left';
    this.snap = true;
    this.rebuild();
  }
  get shape() {
    return this.d.shapes[this.selected];
  }
  mark(group) {
    const now = performance.now();
    if (!group || this.last !== group || now - this.time > 550) {
      this.undo.push(JSON.stringify(this.d));
      if (this.undo.length > 65) this.undo.shift();
    }
    this.last = group;
    this.time = now;
    this.redo = [];
  }
  restore(from, to) {
    if (!from.length) return;
    to.push(JSON.stringify(this.d));
    const before = this.board;
    this.d = JSON.parse(from.pop());
    if (before.some((v, i) => v !== this.board[i])) this.fit?.();
    this.selected = -1;
    this.last = null;
    this.color = Math.min(this.d.palette.length, this.color);
    this.rebuild();
    this.update();
  }
  update() {
    this.redraw();
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.save(), 350);
  }
  get board() {
    return this.d.board ?? initialBox;
  }
  rebuild() {
    this.tiles = new Map();
    this.pending = new Set();
    this.visible = null;
  }
  // Keep an overlap around each working region so ordinary cells straddling a tile stay whole.
  tile(p) {
    const [l, t, r, b] = this.board;
    const full = r - l <= 2000 && b - t <= 2000 && p.x >= l && p.y >= t && p.x <= r && p.y <= b;
    const x = Math.floor(p.x / 500) * 500,
      y = Math.floor(p.y / 500) * 500;
    const key = full ? 'board' : x + ',' + y;
    if (!this.tiles.has(key)) {
      const box = full ? this.board : [x - 500, y - 500, x + 1000, y + 1000];
      const lines = construction(this.d, box);
      if (this.tiles.size >= 16) this.tiles.delete(this.tiles.keys().next().value);
      this.tiles.set(key, { mesh: arrange(lines, box), lines });
    }
    return this.tiles.get(key);
  }
  visibleGrid(view) {
    const [l, t, r, b] = view;
    const hit = this.visible?.box;
    if (!hit || l < hit[0] || t < hit[1] || r > hit[2] || b > hit[3] || hit[2] - hit[0] > 3 * (r - l)) {
      const pad = Math.max(r - l, b - t) * 0.18;
      const box = [l - pad, t - pad, r + pad, b + pad];
      const grids = this.d.grids.filter(
        (g) =>
          [13, 14, 15, 19, 22, 23, 24, 25, 26].includes(g.id) ||
          (Math.max(r - l, b - t) * g.n) / (10 * g.size) < 180
      );
      this.visible = {
        box,
        path: construction({ ...this.d, grids }, box)
          .map(path)
          .join(''),
      };
    }
    return this.visible.path;
  }
  extend(points) {
    let [l, t, r, b] = this.board;
    for (let p of points) {
      l = Math.min(l, Math.floor((p.x + 1e-5) / 500) * 500);
      t = Math.min(t, Math.floor((p.y + 1e-5) / 500) * 500);
      r = Math.max(r, Math.ceil((p.x - 1e-5) / 500) * 500);
      b = Math.max(b, Math.ceil((p.y - 1e-5) / 500) * 500);
    }
    const box = [l, t, r, b];
    if (box.some((n, i) => n !== this.board[i])) {
      this.d.board = box;
      this.tiles.clear();
    }
  }
  copiesOf(p) {
    const { copies, mirrorX, mirrorY } = this.d,
      points = [];
    for (let i = 0; i < copies; i++) {
      const a = transform(p, center, (tau * i) / copies);
      for (let x of mirrorX ? [a.x, 1000 - a.x] : [a.x])
        for (let y of mirrorY ? [a.y, 1000 - a.y] : [a.y]) points.push(point(x, y));
    }
    return points;
  }
  change(kind, fn, group, layer = 0) {
    this.mark(group);
    const d = this.d,
      old = kind === 'grid' ? structuredClone(d.grids[layer]) : structuredClone(this.shape);
    fn();
    if (kind === 'grid' || kind === 'shape') {
      if (kind === 'shape' && this.shape)
        this.extend(
          outline({ ...this.shape, extend: false }).flatMap((e) => [
            e.a,
            at(e, 0.25),
            at(e, 0.5),
            at(e, 0.75),
            e.b,
          ])
        );
      this.rebuild();
      const g = d.grids[layer],
        s = this.shape;
      if (d.ink.length && ((kind === 'grid' && d.followGrid) || (kind === 'shape' && d.followShape))) {
        let forward = (p) => p,
          backward = (p) => p;
        if (kind === 'grid' && old?.id && g?.id) {
          const move = (p, a, b) => {
            let v = ungrid(p, a);
            if (a.id === b.id) v = transform(v, center, 0, a.n / b.n);
            return gridPoint(v, b);
          };
          forward = (p) => move(p, old, g);
          backward = (p) => move(p, g, old);
        }
        if (kind === 'shape' && old && s) {
          const move = (p, a, b) => {
            const v = transform(p, a, -a.turn * rad, 1, point(0, 0));
            const y = (v.y * b.h) / a.h,
              x = ((v.x - v.y * Math.tan(a.skew * rad)) * b.w) / a.w + y * Math.tan(b.skew * rad);
            return transform(point(x, y), point(0, 0), b.turn * rad, 1, b);
          };
          forward = (p) => move(p, old, s);
          backward = (p) => move(p, s, old);
        }
        // Only rebuild cells near the moved ink. Distant motifs do not require meshing the gap.
        const occupied = d.ink.map((loop) => {
          const points = loop.edges.flatMap((e) => [forward(e.a), forward(at(e, 0.5))]);
          this.extend(points);
          const xs = points.map((p) => p.x),
            ys = points.map((p) => p.y);
          return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
        });
        const [l, t, r, b] = this.board;
        const parts = [];
        for (let y = t; y < b; y += 1000) {
          const row = occupied.filter((box) => box[3] >= y && box[1] <= y + 1000);
          if (!row.length) continue;
          for (let x = l; x < r; x += 1000) {
            if (!row.some((box) => box[2] >= x && box[0] <= x + 1000)) continue;
            const region = [x, y, Math.min(x + 1000, r), Math.min(y + 1000, b)];
            const mesh = arrange(construction(d, region), region);
            parts.push(
              ...contours(
                mesh,
                mesh.faces.map((f) => colorAt(d.ink, backward(f.sample)))
              )
            );
          }
        }
        if (parts.length) {
          const combined = arrange(
            parts.flatMap((l) => l.edges),
            this.board
          );
          d.ink = contours(
            combined,
            combined.faces.map((f) => colorAt(parts, f.sample))
          );
        } else d.ink = [];

        d.corners = {};
      }
    }
    this.update();
  }
  // Overlay only the touched cells on the stored artwork, even if they are far apart.
  paint(p, erase, commit = true) {
    const d = this.d;
    for (const q of this.copiesOf(p)) {
      const face = this.tile(q).mesh.hit(q);
      if (face) this.pending.add(face);
    }
    if (!commit || !this.pending.size) return;
    const cells = Array.from(this.pending, (face) => face.loop.map((h) => h.e));
    this.pending.clear();
    const edges = cells.flat();
    if (!erase) this.extend(edges.flatMap((e) => [e.a, at(e, 0.5)]));
    const mesh = arrange([...edges, ...d.ink.flatMap((l) => l.edges)], this.board);
    const colors = mesh.faces.map((f) =>
      cells.some((cell) => inside(cell, f.sample)) ? (erase ? 0 : this.color) : colorAt(d.ink, f.sample)
    );
    d.ink = contours(mesh, colors);
  }
  magnet(p, max, skip = false) {
    this.guides = [];
    if (skip || !this.snap) return p;
    const { mesh, lines } = this.tile(p);
    let best = max,
      v = p,
      points = [center, ...mesh.points, ...this.d.shapes];
    for (let q of points) {
      let r = dist(p, q);
      if (r < best) {
        v = q;
        best = r;
      }
    }
    if (v !== p) {
      this.guides = [
        ['x', v.x],
        ['y', v.y],
      ];
      return point(v.x, v.y);
    }
    for (let e of lines) {
      let q = closest(e, p),
        r = dist(p, q);
      if (r < best) {
        best = r;
        v = q;
      }
    }
    if (v !== p) return v;
    let result = { ...p };
    for (let k of ['x', 'y']) {
      let s = max;
      for (let q of points) {
        let r = Math.abs(q[k] - p[k]);
        if (r < s) {
          s = r;
          result[k] = q[k];
        }
      }
      if (s < max) this.guides.push([k, result[k]]);
    }
    return result;
  }
  duplicate(item = this.shape) {
    if (!item) return;
    this.change('shape', () => {
      this.d.shapes.push({ ...item, x: item.x + 22, y: item.y + 22 });
      this.selected = this.d.shapes.length - 1;
      this.tools = 'select';
      this.panel = 'shapes';
    });
  }
  remove() {
    if (!this.shape) return;
    this.change('shape', () => {
      this.d.shapes.splice(this.selected, 1);
      this.selected = -1;
    });
  }
  resetView() {
    this.fit();
    this.redraw();
  }
}
