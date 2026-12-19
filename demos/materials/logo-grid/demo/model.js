import {
  grid,
  generate,
  outline,
  ungrid,
  gridPoint,
  point,
  center,
  transform,
  dist,
  rad,
  tau,
} from './grids.js';
import { arrange, contours, colorAt, closest, path, at } from './geometry.js';
export const palette = ['#215144', '#00a889', '#bde859', '#ff7038', '#4477ec', '#8d56d8'];
export function blank() {
  return {
    name: '未命名设计',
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
    this.d = JSON.parse(from.pop());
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
  rebuild() {
    this.lines = [
      ...this.d.grids.flatMap((g) => (g.hidden ? [] : generate(g))),
      ...this.d.shapes.flatMap(outline),
    ];
    this.wires = this.lines.map(path).join('');
    this.mesh = arrange(this.lines);
    this.patches = null;
  }
  change(kind, fn, group, layer = 0) {
    this.mark(group);
    const d = this.d,
      old = kind === 'grid' ? structuredClone(d.grids[layer]) : structuredClone(this.shape);
    fn();
    if (kind === 'grid' || kind === 'shape') {
      this.rebuild();
      const g = d.grids[layer],
        s = this.shape;
      if (d.ink.length && ((kind === 'grid' && d.followGrid) || (kind === 'shape' && d.followShape))) {
        let map = (p) => p;
        if (kind === 'grid' && old?.id && g?.id)
          map = (p) => {
            let v = ungrid(p, g);
            if (g.id === old.id) v = transform(v, center, 0, g.n / old.n);
            return gridPoint(v, old);
          };
        if (kind === 'shape' && old && s)
          map = (p) => {
            let v = transform(p, s, -s.turn * rad, 1, point(0, 0));
            let y = (v.y * old.h) / s.h,
              x = ((v.x - v.y * Math.tan(s.skew * rad)) * old.w) / s.w + y * Math.tan(old.skew * rad);
            return transform(point(x, y), point(0, 0), old.turn * rad, 1, old);
          };
        d.ink = contours(
          this.mesh,
          this.mesh.faces.map((f) => colorAt(d.ink, map(f.sample)))
        );
        this.patches = null;
        d.corners = {};
      }
    }
    this.update();
  }
  // Keep existing vector boundaries during a grid change. One new cell may cover many fragments.
  paint(p, erase, commit = true) {
    const d = this.d,
      targets = new Set();
    for (let i = 0; i < d.copies; i++) {
      let a = transform(p, center, (tau * i) / d.copies);
      for (let x of d.mirrorX ? [a.x, 1000 - a.x] : [a.x])
        for (let y of d.mirrorY ? [a.y, 1000 - a.y] : [a.y]) {
          let face = this.mesh.hit(point(x, y));
          if (face) targets.add(face.index);
        }
    }
    if (!targets.size && !this.patches?.dirty) return;
    if (!this.patches) {
      let mesh = d.ink.length ? arrange([...this.lines, ...d.ink.flatMap((l) => l.edges)]) : this.mesh;
      const fragments = this.mesh.faces.map(() => []);
      for (const f of mesh.faces) {
        const owner = mesh === this.mesh ? f : this.mesh.hit(f.sample);
        if (owner) fragments[owner.index].push(f.index);
      }
      this.patches = { mesh, fragments, colors: mesh.faces.map((f) => colorAt(d.ink, f.sample)) };
    }
    const { mesh, fragments, colors } = this.patches;
    let changed = false;
    for (let owner of targets)
      for (let i of fragments[owner])
        if (colors[i] !== (erase ? 0 : this.color)) {
          colors[i] = erase ? 0 : this.color;
          changed = true;
        }
    if (changed) this.patches.dirty = true;
    if (commit && this.patches.dirty) {
      d.ink = contours(mesh, colors);
      this.patches.dirty = false;
    }
  }
  magnet(p, max, skip = false) {
    this.guides = [];
    if (skip || !this.snap) return p;
    let best = max,
      v = p,
      points = [center, ...this.mesh.points, ...this.d.shapes];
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
    for (let e of this.lines) {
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
    this.pan = point(0, 0);
    this.zoom = 1;
    this.redraw();
  }
}
