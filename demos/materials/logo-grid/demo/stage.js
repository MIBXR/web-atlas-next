import { point, dist, outline, shapePoint, transform, polar, rad, tau, center } from './grids.js';
import { painted, path, inside, closest, facePath } from './geometry.js';
const xy = (p) => p.x + ',' + p.y;
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const angle = (p, q) => Math.atan2(q.y - p.y, q.x - p.x) / rad;
const shapeName = { line: '直线', circle: '椭圆', rect: '矩形', triangle: '三角形' };
export { shapeName };
export function stage(m, el) {
  if (!el) {
    m._cleanup?.();
    return;
  }
  if (m._stageEl === el) return;
  m._cleanup?.();
  m._stageEl = el;
  const svg = el.querySelector('svg'),
    status = el.querySelector('output');
  let size,
    scale,
    drag,
    hover,
    handles = [],
    pinch;
  const pointers = new Map();
  function local(e) {
    const r = el.getBoundingClientRect();
    return point(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2);
  }
  function doc(p) {
    return point(500 + (p.x - m.pan.x) / scale, 500 + (p.y - m.pan.y) / scale);
  }
  const pos = (e) => doc(local(e));
  const snap = (e) => m.magnet(pos(e), 8 / scale, e.ctrlKey || e.metaKey);
  function zoom(value, p = point(0, 0)) {
    const old = m.zoom;
    m.zoom = clamp(value, Math.min(0.15, m.fitZoom || 1), 15);
    m.pan = transform(m.pan, p, 0, m.zoom / old);
    m.redraw();
  }
  m.zoomAt = zoom;
  m.fit = () => {
    const [l, t, r, b] = m.board;
    const size = Math.min(el.clientWidth, el.clientHeight);
    const unit = (size - (size < 460 ? 34 : 90)) / 1000;
    m.fitZoom = Math.min(1000 / (r - l), 1000 / (b - t));
    m.zoom = m.fitZoom;
    m.pan = point((500 - (l + r) / 2) * unit * m.zoom, (500 - (t + b) / 2) * unit * m.zoom);
  };
  m.fit();
  if (m.zoom !== 1) queueMicrotask(m.redraw);
  function render() {
    const { d, tools } = m;
    size = Math.min(el.clientWidth, el.clientHeight);
    if (size < 40) return;
    scale = ((size - (size < 460 ? 34 : 90)) / 1000) * m.zoom;
    const u = 1 / scale;
    const light = m.light ?? document.documentElement.dataset.theme !== 'dark';
    const ink = light ? '#263948' : '#e5ecef',
      accent = light ? '#2464ec' : '#83affe',
      paper = light ? '#fbfcfd' : '#171a1c';
    el.style.background = light ? '#edf0f3' : '#101214';
    el.style.cursor =
      m.space || tools === 'hand'
        ? 'grab'
        : tools === 'select'
          ? 'default'
          : tools === 'sketch'
            ? 'move'
            : 'crosshair';
    let items = [],
      rect = (x, y, w, h, color) =>
        '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + color + '"/>';
    const stroke = (data, color, width, opacity = 1) =>
      '<path fill="none" stroke="' +
      color +
      '" stroke-width="' +
      width * u +
      '" opacity="' +
      opacity +
      '" d="' +
      data +
      '"/>';
    function handle(p, role, detail = {}, kind = 'square') {
      handles.push({ p, role, ...detail });
      const r = (kind === 'dot' ? 3.3 : 4) * u;
      return (
        '<g transform="translate(' +
        xy(p) +
        ') rotate(' +
        (kind === 'diamond' ? 45 : 0) +
        ')" stroke="' +
        accent +
        '" stroke-width="' +
        1.3 * u +
        '" fill="' +
        paper +
        '">' +
        (kind === 'dot' ? '<circle r="' + r + '"/>' : rect(-r, -r, 2 * r, 2 * r, paper)) +
        '</g>'
      );
    }
    handles = [];
    const [l, t, r, b] = m.board,
      w = r - l,
      h = b - t;
    const view = [
      500 - (el.clientWidth / 2 + m.pan.x) * u,
      500 - (el.clientHeight / 2 + m.pan.y) * u,
      500 + (el.clientWidth / 2 - m.pan.x) * u,
      500 + (el.clientHeight / 2 - m.pan.y) * u,
    ];
    items.push(rect(l, t, w, h, d.bg || paper));
    const pic = d.sketch;
    if (pic && pic.visible)
      items.push(
        '<image href="' +
          pic.url +
          '" x="' +
          (pic.x - pic.w / 2) +
          '" y="' +
          (pic.y - pic.h / 2) +
          '" width="' +
          pic.w +
          '" height="' +
          pic.h +
          '" opacity="' +
          pic.opacity / 100 +
          '" transform="rotate(' +
          pic.turn +
          ' ' +
          xy(pic) +
          ')"/>'
      );
    const corners = [];
    for (let { d: data, color } of painted(d.ink, d, corners))
      items.push(
        d.stroke
          ? '<path fill="none" stroke="' +
              color +
              '" stroke-linejoin="round" stroke-width="' +
              d.stroke +
              '" d="' +
              data +
              '"/>'
          : '<path fill="' + color + '" fill-rule="evenodd" d="' + data + '"/>'
      );
    if (d.show) {
      const grid = m.visibleGrid(view);
      items.push(
        stroke(grid, ink, d.weight, 0.14),
        '<g clip-path="url(#board)">' + stroke(grid, ink, d.weight, light ? 0.17 : 0.22) + '</g>'
      );
    }
    const guide = light ? '#7450d3' : '#c4a3ff';
    const ray = (a, b) =>
      '<g stroke-dasharray="' +
      4 * u +
      ' ' +
      4 * u +
      '">' +
      stroke('M' + xy(a) + 'L' + xy(b), guide, 1.25, 0.9) +
      '</g>';
    const dot = (p, r = 3.5) =>
      '<circle cx="' +
      p.x +
      '" cy="' +
      p.y +
      '" r="' +
      r * u +
      '" stroke="' +
      paper +
      '" stroke-width="' +
      1.2 * u +
      '" fill="' +
      guide +
      '"/>';
    const label = (p, text) =>
      '<g transform="translate(' +
      xy(p) +
      ') scale(' +
      u +
      ')"><rect x="-' +
      (text.length * 3.7 + 6) +
      '" y="-11" width="' +
      (text.length * 7.4 + 12) +
      '" height="22" rx="6" fill="' +
      guide +
      '"/><text text-anchor="middle" y="4" font-size="12" font-family="system-ui" fill="' +
      paper +
      '">' +
      text +
      '</text></g>';
    if (m.turnGrid && d.grids.includes(m.turnGrid)) {
      const g = m.turnGrid,
        pivot = point(500 + 10 * g.x, 500 + 10 * g.y);
      const radius = Math.hypot(el.clientWidth, el.clientHeight) * u;
      const theta = g.turn * rad,
        arm = 50 * u;
      for (const a of [0, theta, theta - Math.PI / 2])
        items.push(ray(polar(pivot, radius, a), polar(pivot, radius, a + Math.PI)));
      if (g.turn)
        items.push(
          stroke(
            'M' +
              xy(polar(pivot, arm, 0)) +
              'A' +
              arm +
              ' ' +
              arm +
              ' 0 0 1 ' +
              xy(polar(pivot, arm, theta)),
            guide,
            2
          )
        );
      items.push(dot(pivot, 5), label(point(pivot.x + 65 * u, pivot.y + 28 * u), g.turn + '°'));
    }
    if (d.copies > 1 || d.mirrorX || d.mirrorY) {
      const far = Math.hypot(el.clientWidth, el.clientHeight) * u + dist(center, doc(point(0, 0)));
      if (d.mirrorX) items.push(ray(point(500, view[1]), point(500, view[3])));
      if (d.mirrorY) items.push(ray(point(view[0], 500), point(view[2], 500)));
      if (d.copies > 1) {
        const step = tau / d.copies;
        for (let i = 0; i < d.copies; i++)
          items.push(ray(center, polar(center, far, i * step - Math.PI / 2)));
        items.push(
          label(point(500 + 54 * u, 500 - 18 * u), d.copies + ' × ' + +(360 / d.copies).toFixed(1) + '°')
        );
      }
      items.push(dot(center, 5));
    }
    if (hover && (!drag || drag.role === 'paint') && ['fill', 'erase'].includes(tools)) {
      const copies = m.copiesOf(hover),
        color = tools === 'erase' || drag?.erase ? '#ef5656' : d.palette[m.color - 1];
      const seen = new Set();
      if (d.copies > 1)
        items.push(
          '<circle cx="500" cy="500" r="' +
            dist(center, hover) +
            '" fill="none" stroke="' +
            guide +
            '" stroke-width="' +
            u +
            '" stroke-dasharray="' +
            3 * u +
            ' ' +
            5 * u +
            '"/>'
        );
      for (const p of copies) {
        if (p.x < view[0] || p.x > view[2] || p.y < view[1] || p.y > view[3]) continue;
        const f = m.tile(p).mesh.hit(p);
        if (f && !seen.has(f)) {
          seen.add(f);
          items.push(
            '<path d="' +
              facePath(f) +
              '" fill="' +
              color +
              '" fill-opacity="' +
              (copies.length > 1 ? 0.32 : 0.13) +
              '" fill-rule="evenodd" stroke="' +
              accent +
              '" stroke-width="' +
              1.4 * u +
              '"/>'
          );
        }
        if (copies.length > 1) items.push(dot(p, 3));
      }
    }
    let s = drag?.draft ?? (tools === 'sketch' ? pic : m.shape);
    if ((s && ['select', 'sketch'].includes(tools)) || drag?.draft) {
      if (s.type) items.push(stroke(outline(s).map(path).join(''), accent, 2));
      if (s.type !== 'line')
        items.push(
          stroke(
            outline({ ...s, type: 'rect' })
              .map(path)
              .join(''),
            accent,
            1,
            0.7
          )
        );
      const sides =
        s.type === 'line'
          ? [
              [-0.5, 0],
              [0.5, 0],
            ]
          : [
              [-0.5, -0.5],
              [0.5, -0.5],
              [0.5, 0.5],
              [-0.5, 0.5],
              [0, -0.5],
              [0.5, 0],
              [0, 0.5],
              [-0.5, 0],
            ];
      for (let [x, y] of sides)
        items.push(handle(shapePoint(s, x, y), 'resize', { x, y }, x * y === 0 ? 'diamond' : 'square'));
      let a = shapePoint(s, 0, s.type === 'line' ? 0 : -0.5),
        p = polar(a, 21 * u, (s.turn - 90) * rad);
      if (!drag?.draft) {
        const start = drag?.role === 'rotate' ? drag.orig.turn : 0;
        const delta = ((s.turn - start + 540) % 360) - 180;
        const reach = dist(s, p);
        const angle0 = (start - 90) * rad;
        items.push(ray(s, polar(s, reach, angle0)), ray(s, p), dot(s, 4));
        if (Math.abs(delta) > 0.01) {
          const radius = Math.min(reach, 46 * u);
          items.push(
            stroke(
              'M' +
                xy(polar(s, radius, angle0)) +
                'A' +
                radius +
                ' ' +
                radius +
                ' 0 0 ' +
                (delta > 0 ? 1 : 0) +
                ' ' +
                xy(polar(s, radius, angle0 + delta * rad)),
              guide,
              2
            )
          );
        }
        items.push(label(point(s.x + 40 * u, s.y + 18 * u), +s.turn.toFixed(1) + '°'));
      }
      items.push(stroke('M' + xy(a) + 'L' + xy(p), accent, 1), handle(p, 'rotate', {}, 'dot'));
    }
    if (tools === 'select' && !drag?.draft)
      for (let c of corners)
        items.push(handle(c.handle, 'corner', { corner: c }, c.join ? 'diamond' : 'dot'));
    if (m.measure) {
      const [a, b] = m.measure;
      items.push(
        stroke('M' + xy(a) + 'L' + xy(b), '#ec4573', 2),
        handle(a, 'measure', { i: 0 }, 'dot'),
        handle(b, 'measure', { i: 1 }, 'dot')
      );
    }
    for (let [axis, v] of m.guides || [])
      items.push(
        stroke(
          axis === 'x' ? 'M' + v + ' ' + view[1] + 'V' + view[3] : 'M' + view[0] + ' ' + v + 'H' + view[2],
          '#ed579e',
          1
        )
      );
    svg.setAttribute(
      'viewBox',
      [
        500 - (el.clientWidth / 2 + m.pan.x) * u,
        500 - (el.clientHeight / 2 + m.pan.y) * u,
        el.clientWidth * u,
        el.clientHeight * u,
      ].join(' ')
    );
    svg.innerHTML =
      '<defs><clipPath id="board">' + rect(l, t, w, h, 'white') + '</clipPath></defs>' + items.join('');
    const fmt = (x) => +x.toFixed(1);
    if (m.measure) {
      const [a, b] = m.measure;
      status.textContent =
        '距离 ' +
        fmt(dist(a, b)) +
        ' px · ΔX ' +
        fmt(b.x - a.x) +
        ' · ΔY ' +
        fmt(b.y - a.y) +
        ' · ' +
        fmt(angle(a, b)) +
        '°';
    } else
      status.textContent =
        (s ? fmt(s.w) + ' × ' + fmt(s.h) + ' · ' + fmt(s.turn) + '°  /  ' : '') +
        (hover ? 'X ' + fmt(hover.x) + '   Y ' + fmt(hover.y) + ' · ' : '') +
        w +
        ' × ' +
        h;
  }
  m.render = render;
  const ro = new ResizeObserver(render);
  ro.observe(el);
  const mo = new MutationObserver(render);
  mo.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  m._cleanup = () => {
    ro.disconnect();
    mo.disconnect();
    el.onwheel =
      el.oncontextmenu =
      el.onpointerdown =
      el.onpointermove =
      el.onpointerleave =
      el.onpointerup =
      el.onpointercancel =
        null;
    el.style.background = '';
    el.style.cursor = '';
    if (m._stageEl === el) m._stageEl = null;
  };
  el.onwheel = (e) => {
    e.preventDefault();
    zoom(m.zoom * Math.exp(-e.deltaY * 0.0016), local(e));
  };
  el.oncontextmenu = (e) => {
    e.preventDefault();
    let p = pos(e),
      c = handles.find((h) => h.role === 'corner' && dist(p, h.p) < 9 / scale);
    if (c) m.change('style', () => delete m.d.corners[c.corner.id]);
    else {
      m.context = p;
      m.modal = 'context';
      m.redraw();
    }
  };
  function getPinch() {
    let [a, b] = pointers.values();
    return { mid: point((a.x + b.x) / 2, (a.y + b.y) / 2), d: dist(a, b) || 1 };
  }
  el.onpointerdown = (e) => {
    if (e.button === 2) return;
    el.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, local(e));
    if (pointers.size === 2) {
      if (drag?.role === 'paint') {
        m.d = JSON.parse(m.undo.pop());
        m.rebuild();
      }
      drag = null;
      pinch = { ...getPinch(), zoom: m.zoom, pan: m.pan };
      return;
    }
    let p = pos(e),
      tool = m.tools;
    let h = handles.find((t) => dist(p, t.p) < (e.pointerType === 'touch' ? 14 : 8) / scale);
    if (m.space || e.button === 1 || tool === 'hand') drag = { role: 'hand', start: local(e), pan: m.pan };
    else if (tool === 'measure') {
      if (h?.role === 'measure') drag = h;
      else {
        let a = snap(e);
        m.measure = [a, a];
        drag = { role: 'measure', i: 1 };
      }
    } else if (['fill', 'erase'].includes(tool)) {
      m.mark();
      drag = { role: 'paint', erase: tool === 'erase' || e.altKey, p };
      m.paint(p, drag.erase);
    } else if (shapeName[tool]) {
      drag = { role: 'draw', p: snap(e), type: tool };
    } else if (h?.role === 'corner') {
      m.mark();
      drag = h;
    } else if (tool === 'select' || tool === 'sketch') {
      if (tool === 'select' && !h)
        m.selected = m.d.shapes.findLastIndex((s) => {
          let edges = outline(s);
          return (
            (s.type !== 'line' && inside(edges, p)) || edges.some((t) => dist(closest(t, p), p) < 8 / scale)
          );
        });
      let s = tool === 'select' ? m.shape : m.d.sketch;
      if (s) {
        m.mark();
        drag = { role: 'move', ...h, pointer: p, orig: { ...s }, sketch: tool === 'sketch' };
        if (tool === 'select') m.panel = 'shapes';
      }
      m.redraw();
    }
    render();
  };
  el.onpointermove = (e) => {
    const a = drag,
      p = pos(e);
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, local(e));
    if (pinch && pointers.size === 2) {
      const v = getPinch();
      m.zoom = clamp((pinch.zoom * v.d) / pinch.d, Math.min(0.15, m.fitZoom || 1), 15);
      m.pan = transform(pinch.pan, pinch.mid, 0, m.zoom / pinch.zoom, v.mid);
      render();
      return;
    }
    hover = p;
    if (!a) {
      if (!m.pendingFrame)
        m.pendingFrame = requestAnimationFrame(() => {
          m.pendingFrame = null;
          render();
        });
      return;
    }
    const d = m.d;
    if (a.role === 'hand') {
      let q = local(e);
      m.pan = point(a.pan.x + q.x - a.start.x, a.pan.y + q.y - a.start.y);
    } else if (a.role === 'paint') {
      let n = Math.max(1, Math.ceil((dist(a.p, p) * scale) / 3));
      for (let i = 1; i <= n; i++)
        m.paint(
          point(a.p.x + ((p.x - a.p.x) * i) / n, a.p.y + ((p.y - a.p.y) * i) / n),
          a.erase || e.altKey,
          i === n
        );
      a.p = p;
    } else if (a.role === 'measure') {
      let q = snap(e),
        r = m.measure[1 - a.i];
      if (e.shiftKey) q = polar(r, dist(r, q), Math.round(angle(r, q) / 15) * 15 * rad);
      m.measure[a.i] = q;
    } else if (a.role === 'draw') {
      let q = snap(e),
        x = q.x - a.p.x,
        y = q.y - a.p.y,
        k = e.altKey ? 2 : 1,
        line = a.type === 'line';
      if (e.shiftKey) {
        if (line) {
          q = polar(a.p, dist(a.p, q), Math.round(angle(a.p, q) / 45) * 45 * rad);
          x = q.x - a.p.x;
          y = q.y - a.p.y;
        } else {
          let side = Math.max(Math.abs(x), Math.abs(y));
          x = (Math.sign(x) || 1) * side;
          y = (Math.sign(y) || 1) * side * (a.type === 'triangle' ? Math.sqrt(3) / 2 : 1);
        }
      }
      a.draft = {
        type: a.type,
        x: a.p.x + (e.altKey ? 0 : x / 2),
        y: a.p.y + (e.altKey ? 0 : y / 2),
        w: Math.max(1, k * (line ? Math.hypot(x, y) : Math.abs(x))),
        h: line ? 1 : Math.max(1, k * Math.abs(y)),
        turn: line ? Math.atan2(y, x) / rad : 0,
        skew: 0,
      };
    } else if (a.role === 'corner') {
      const c = a.corner,
        v = clamp(dist(c.p, p), 0, 150);
      if (e.shiftKey && !c.join) {
        for (let h of handles)
          if (h.corner?.color === c.color && !h.corner.join) d.corners[h.corner.id] = v;
      } else d.corners[c.id] = v;
    } else {
      const s = a.sketch ? d.sketch : m.shape,
        o = a.orig;
      if (a.role === 'move') {
        let t = point(o.x + p.x - a.pointer.x, o.y + p.y - a.pointer.y);
        if (!a.sketch) t = m.magnet(t, 6 / scale, e.ctrlKey || e.metaKey);
        s.x = t.x;
        s.y = t.y;
      } else if (a.role === 'rotate') {
        let v = o.turn + angle(o, p) - angle(o, a.pointer);
        s.turn = e.shiftKey ? Math.round(v / 15) * 15 : Math.round(v);
      } else if (a.role === 'resize') {
        if (!a.x && (e.ctrlKey || e.metaKey) && !a.sketch) {
          let v = clamp(o.skew + (((p.x - a.pointer.x) * 90) / o.h) * Math.sign(a.y), -60, 60);
          s.skew = e.shiftKey ? Math.round(v / 15) * 15 : v;
        } else {
          let fixed = shapePoint(o, -a.x, -a.y),
            q = snap(e);
          if (s.type === 'line') {
            s.w = Math.max(1, dist(q, fixed));
            s.turn = angle(fixed, q) + (a.x < 0 ? 180 : 0);
            if (e.shiftKey) s.turn = Math.round(s.turn / 15) * 15;
          } else {
            let t = transform(q, fixed, -o.turn * rad, 1, point(0, 0));
            if (a.x) s.w = Math.max(1, (t.x - t.y * Math.tan(o.skew * rad)) * Math.sign(a.x));
            if (a.y) s.h = Math.max(1, t.y * Math.sign(a.y));
            if (e.shiftKey || a.sketch) {
              if (a.x) s.h = (s.w * o.h) / o.w;
              else s.w = (s.h * o.w) / o.h;
            }
          }
          let v = shapePoint({ ...s, x: 0, y: 0 }, -a.x, -a.y);
          s.x = fixed.x - v.x;
          s.y = fixed.y - v.y;
        }
      }
    }
    render();
  };
  el.onpointerleave = () => {
    hover = null;
    render();
  };
  el.onpointerup = el.onpointercancel = (e) => {
    pointers.delete(e.pointerId);
    pinch = null;
    const a = drag;
    drag = null;
    m.guides = [];
    if (a?.role === 'paint') hover = null;
    if (a?.role === 'draw' && !a.draft && e.type === 'pointerup')
      a.draft = { type: a.type, ...a.p, w: 200, h: a.type === 'line' ? 1 : 200, skew: 0, turn: 0 };
    let edited = a?.draft || (!a?.sketch && a?.orig ? m.shape : null);
    if (edited) {
      const t = edited.turn;
      edited.turn = edited.type === 'line' ? ((t + 809) % 180) - 89 : ((t + 900) % 360) - 180;
    }
    if (a?.draft && e.type === 'pointerup') {
      m.change('shape', () => {
        m.d.shapes.push(a.draft);
        m.selected = m.d.shapes.length - 1;
        m.tools = 'select';
        m.panel = 'shapes';
      });
    } else if (a?.orig && !a.sketch) {
      const current = m.shape;
      m.d.shapes[m.selected] = a.orig;
      m.undo.pop();
      m.change('shape', () => (m.d.shapes[m.selected] = current));
    } else if (!a || a.role === 'hand' || a.role === 'measure') m.redraw();
    else m.update();
  };
  render();
}
