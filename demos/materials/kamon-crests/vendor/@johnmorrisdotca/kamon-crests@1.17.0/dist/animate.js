// src/animate.ts
import { termName } from "./parts.js";

// src/render.ts
var VIEW_BOX = "0 0 200 200";
var escapeText = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
var shapeAttributes = (shape) => shape.kind === "stroke" ? `fill="none" stroke="currentColor" stroke-width="${shape.width}"${shape.cap === "butt" ? ' stroke-linecap="butt"' : ""}` : shape.rule === "evenodd" ? 'fill-rule="evenodd"' : "";
var pathOf = (shape, extra = "") => {
  const attributes = [shapeAttributes(shape), extra].filter(Boolean).join(" ");
  return `<path${attributes === "" ? "" : ` ${attributes}`} d="${shape.d}"/>`;
};
var outlineOf = (shape, weight = ".6", d = shape.d) => shape.kind === "stroke" ? pathOf(shape) : d === "" ? "" : `<path fill="none" stroke="currentColor" stroke-width="${weight}" d="${d}"/>`;
var whiteSteps = (shapes, run) => run.flatMap((index) => shapes[index].white?.map((_, line) => ({ op: "white", shape: index, line })) ?? []);
var whitePath = (d, width, extra = "") => `<path fill="none" stroke="currentColor" stroke-linecap="butt" stroke-width="${width}"${extra} d="${d}"/>`;
var stepsOf = (guides, shapes) => {
  const steps = [];
  let stepped = [];
  guides.forEach((guide, i) => {
    if (guide.type !== "circle") return;
    const last = steps[steps.length - 1];
    const before = last?.op === "guide" ? guides[last.guide] : void 0;
    if (guide.at !== void 0 && !(before?.type === "circle" && before.part === guide.part && before.width === guide.width)) {
      const run = [];
      for (let k = i; k < guides.length && guides[k].type === "circle" && guides[k].part === guide.part && guides[k].width === guide.width; k += 1) run.push(k);
      steps.push(...stepped.splice(0), { op: "centres", guides: run });
    }
    steps.push({ op: "guide", guide: i });
    if (guide.marks !== void 0) stepped.push({ op: "mark", guide: i });
  });
  steps.push(...stepped);
  stepped = [];
  guides.forEach((guide, i) => {
    if (guide.type !== "circle") steps.push({ op: "guide", guide: i });
  });
  const inked = [];
  for (let i = 0; i < shapes.length; ) {
    let end = i;
    const turned = (shape) => shape.turn !== void 0;
    while (end + 1 < shapes.length && turned(shapes[end + 1]) === turned(shapes[i]) && (turned(shapes[i]) || shapes[end + 1].group === shapes[i].group && shapes[end + 1].part === shapes[i].part)) end += 1;
    const run = Array.from({ length: end - i + 1 }, (_, k) => i + k);
    if (!turned(shapes[i])) {
      steps.push({ op: "trace", shapes: run }, ...whiteSteps(shapes, run));
      inked.push({ op: "draw", part: shapes[i].part, shapes: run });
    } else if (whiteSteps(shapes, run).length === 0) inked.push({ op: "turn", shapes: run });
    else {
      const places = /* @__PURE__ */ new Map();
      for (const index of run) {
        const key = placeKey(shapes[index]);
        const place = places.get(key) ?? [];
        place.push(index);
        places.set(key, place);
      }
      const clockwise = (index) => ((shapes[index].turn ?? 0) % 360 + 360) % 360;
      for (const place of [...places.values()].sort(([a], [b]) => clockwise(a) - clockwise(b))) {
        const white = whiteSteps(shapes, place);
        if (white.length === 0) inked.push({ op: "turn", shapes: place });
        else inked.push({ op: "turn", shapes: place, outlineOnly: true }, ...white, { op: "draw", part: shapes[place[0]].part, shapes: place });
      }
    }
    i = end + 1;
  }
  const unit = shapes.flatMap((shape, i) => shape.turn === void 0 ? [i] : []);
  if (unit.length > 0) steps.push({ op: "thicken", shapes: unit });
  steps.push(...inked);
  if (guides.length > 0) steps.push({ op: "fade" });
  return steps;
};
var staticSvg = (construction, options = {}) => {
  const guides = options.guides === true ? construction.guides.map((g) => `<path fill="none" stroke="#c0392b" stroke-width=".6" d="${g.d}"/>`).join("") : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEW_BOX}" fill="currentColor" stroke-linecap="round" stroke-linejoin="round">${construction.shapes.map((s) => options.fill === false ? outlineOf(s) : pathOf(s)).join("")}${guides}</svg>`;
};
var EXITS = ["fade", "scatter", "spin", "twirl", "fall", "close"];
var arcsOf = (d) => {
  const tokens = d.match(/[a-z]|-?\d*\.?\d+/gi) ?? [];
  const arcs = [];
  let [x, y, sx, sy, length, i, k] = [0, 0, 0, 0, 0, 0, ""];
  const take = () => Number(tokens[i++]);
  while (i < tokens.length) {
    if (/[a-z]/i.test(tokens[i])) k = tokens[i++].toLowerCase();
    let [nx, ny, r, large, sweep] = [x, y, 0, 0, 0];
    if (k === "z") [nx, ny] = [sx, sy];
    else if (k === "h") nx += take();
    else if (k === "v") ny += take();
    else if (k === "c") {
      const [ax, ay, bx, by, dx, dy] = [take(), take(), take(), take(), take(), take()];
      length += Math.hypot(ax, ay) + Math.hypot(bx - ax, by - ay) + Math.hypot(dx - bx, dy - by);
      [x, y] = [x + dx, y + dy];
      continue;
    } else {
      if (k === "a") [r, , , large, sweep] = [take(), take(), take(), take(), take()];
      [nx, ny] = [x + take(), y + take()];
    }
    const chord = Math.hypot(nx - x, ny - y);
    if (k === "m") [sx, sy, k] = [nx, ny, "l"];
    else if (r > 0 && chord >= 0.02) {
      const h = Math.sqrt(Math.max(0, r * r - chord * chord / 4)) * (large === sweep ? -1 : 1) / chord;
      const [cx, cy] = [(x + nx) / 2 + h * (y - ny), (y + ny) / 2 + h * (nx - x)];
      const round = ((Math.atan2(ny - cy, nx - cx) - Math.atan2(y - cy, x - cx)) * 180 / Math.PI + 720) % 360;
      arcs.push({ cx, cy, x, y, turn: sweep ? round : round - 360, from: length, to: length += r * (sweep ? round : 360 - round) * Math.PI / 180 });
    } else length += chord;
    [x, y] = [nx, ny];
  }
  return arcs.map((arc) => ({ ...arc, from: arc.from / length, to: arc.to / length }));
};
var roundOf = (guide) => guide.at === void 0 ? [] : [{ cx: guide.at[0], cy: guide.at[1], x: guide.at[0], y: guide.at[1] - Number(/a([\d.]+)/.exec(guide.d)?.[1]), turn: 360, from: 0, to: 1 }];
var armOf = (construction, arc, attributes, end = false, shape) => {
  const a = end ? arc.turn * Math.PI / 180 : 0;
  const [dx, dy] = [arc.x - arc.cx, arc.y - arc.cy];
  const centre = `${n3(arc.cx)}" cy="${n3(arc.cy)}`;
  const back = -(shape?.turn ?? 0) * Math.PI / 180;
  const home = (x, y) => {
    const hx = (x - 100) * Math.cos(back) - (y - 100) * Math.sin(back);
    return [100 + (shape?.flip === true ? -hx : hx), 100 + (x - 100) * Math.sin(back) + (y - 100) * Math.cos(back)];
  };
  const [at, from, r] = [home(arc.cx, arc.cy), home(arc.x, arc.y), Math.hypot(dx, dy)];
  const loose = r * Math.abs(arc.turn) < 230 || Math.abs(arc.turn) > 165;
  const marked = construction.guides.some((guide) => {
    const off = Math.hypot((guide.at?.[0] ?? 999) - at[0], (guide.at?.[1] ?? 0) - at[1]);
    const width = Number(/a([\d.]+)/.exec(guide.d)?.[1]);
    return off < 0.1 || loose && off < 1.5 && Math.abs(width - r) < 0.15 && Math.abs(Math.hypot(guide.at[0] - from[0], guide.at[1] - from[1]) - width) < 0.05;
  });
  return `<g ${attributes}><path fill="none" d="M${centre.replace('" cy="', " ")}L${n3(arc.cx + dx * Math.cos(a) - dy * Math.sin(a))} ${n3(arc.cy + dx * Math.sin(a) + dy * Math.cos(a))}"/>${marked ? `<circle cx="${centre}" r="1.8"/>` : ""}</g>`;
};
var sanitize = (id) => id.replace(/[^A-Za-z0-9-]/g, "").slice(0, 40) || "k";
var n3 = (n) => String(Math.round(n * 1e3) / 1e3);
var KEY_LOOK = 'fill="currentColor" stroke="currentColor" font-size="5" font-family="sans-serif"';
var DIGIT = 2.8;
var LABEL_GAP = 1.2;
var UPRIGHT_HALF = 2;
var TO_SCALE = 168;
var PAST_BREAK = 20;
var rulerAt = (radii) => {
  const over = [...radii].filter(([, r]) => r > TO_SCALE).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  const step = Math.min(6, (PAST_BREAK - 10) / Math.max(1, over.length - 1));
  const at = new Map([...radii].map(([width, r]) => [width, r <= TO_SCALE ? r : TO_SCALE + 10 + over.findIndex(([one]) => one === width) * step]));
  return { at, broken: over.length > 0 };
};
var keyOf = (construction, where) => {
  if (where === void 0 || where === false) return null;
  const radii = /* @__PURE__ */ new Map();
  for (const step of construction.steps) {
    for (const i of step.op === "centres" ? step.guides : step.op === "guide" || step.op === "mark" ? [step.guide] : []) {
      const guide = construction.guides[i];
      if (guide.type === "circle" && guide.width !== void 0) radii.set(guide.width, Number(/a([\d.]+)/.exec(guide.d)?.[1]));
    }
  }
  let next = Math.max(0, ...radii.keys()) + 1;
  for (const step of construction.steps) {
    if (step.op !== "white") continue;
    const radius = Number(/a([\d.]+)/.exec(construction.shapes[step.shape].white[step.line][0])?.[1]);
    if (radius > 0 && ![...radii.values()].some((r) => Math.abs(radius - r) < 0.05)) radii.set(next++, radius);
  }
  if (radii.size === 0) return null;
  const { at, broken } = rulerAt(radii);
  const longest = Math.max(...at.values());
  const labels = /* @__PURE__ */ new Map();
  const last = [[Infinity, 0], [Infinity, 0]];
  const upright = where !== "below";
  for (const [width, r] of [...at].sort((a, b) => b[1] - a[1] || b[0] - a[0])) {
    const half = upright ? UPRIGHT_HALF : String(width).length * DIGIT / 2;
    const row = [0, 1].find((one) => r + half + LABEL_GAP <= last[one][0] - last[one][1]) ?? null;
    if (row !== null) last[row] = [r, half];
    labels.set(width, row);
  }
  if (!upright) return { box: "0 0 200 226", x: (200 - longest) / 2, y: 207, upright, radii, at, longest, broken, labels };
  const digits = Math.max(...[...radii.keys()].map((width) => String(width).length));
  const height = 200;
  const x = 206 + digits * DIGIT + 3;
  return { box: `0 0 ${Math.ceil(x + 3.5 + 2 * columnOf(digits) + 2)} ${height}`, x, y: height - 8, upright, radii, at, longest, broken, labels };
};
var columnOf = (digits) => digits * DIGIT + 1.6;
var labelOf = (key, width, row) => {
  const r = key.at.get(width);
  if (!key.upright) return `<text x="${n3(key.x + r)}" y="${n3(row === -1 ? key.y - 2.6 : key.y + 6.4 + row * 5.2)}" text-anchor="middle" stroke="none">${width}</text>`;
  const digits = Math.max(...[...key.radii.keys()].map((one) => String(one).length));
  const x = row === -1 ? key.x - 3 : key.x + 3.5 + row * columnOf(digits);
  return `<text x="${n3(x)}" y="${n3(key.y - r + 1.8)}" text-anchor="${row === -1 ? "end" : "start"}" stroke="none">${width}</text>`;
};
var rulerOf = (key) => `<path fill="none" d="M${n3(key.x)} ${n3(key.y)}${key.upright ? "v-" : "h"}${n3(key.longest)}"/><circle cx="${n3(key.x)}" cy="${n3(key.y)}" r=".9"/>${key.broken ? breakOf(key) : ""}<g opacity=".4" stroke-width=".5"><path fill="none" d="${[...key.at.values()].map((r) => key.upright ? `M${n3(key.x - 1.2)} ${n3(key.y - r)}h2.4` : `M${n3(key.x + r)} ${n3(key.y - 1.2)}v2.4`).join("")}"/>${[...key.labels].map(([width, row]) => row === null ? "" : labelOf(key, width, row)).join("")}</g>`;
var breakOf = (key) => {
  const along = TO_SCALE + 4;
  const mark = (o) => key.upright ? `M${n3(key.x - 2)} ${n3(key.y - along - o + 1)}l4 -2` : `M${n3(key.x + along + o - 1)} ${n3(key.y + 2)}l2 -4`;
  return `<path fill="none" stroke-width=".6" d="${mark(-1.2)}${mark(1.2)}"/>`;
};
var widthOfArc = (key, arc) => {
  const r = Math.hypot(arc.x - arc.cx, arc.y - arc.cy);
  let best;
  for (const [width, radius] of key.radii) if (Math.abs(radius - r) < 0.05 && (best === void 0 || Math.abs(radius - r) < best[1])) best = [width, Math.abs(radius - r)];
  return best?.[0];
};
var markOf = (key, width, attributes = "") => `<g${attributes} font-weight="bold"><path fill="none" d="${key.upright ? `M${n3(key.x - 2)} ${n3(key.y - key.at.get(width))}h4` : `M${n3(key.x + key.at.get(width))} ${n3(key.y - 2)}v4`}"/>${labelOf(key, width, -1)}</g>`;
var durationOf = (construction) => timeline(construction).total;
var LOOP_HOLD = 1.4;
var EXIT_HOLD = 2;
var EXIT_GO = 1.1;
var EXIT_GAP = 0.4;
var loopSeconds = (construction, exit = false) => durationOf(construction) + (exit ? EXIT_HOLD + EXIT_GO + EXIT_GAP : LOOP_HOLD);
var GUIDE_TRACE = 0.45;
var GUIDE_GAP = 0.16;
var GUIDE_ALL = 7;
var FADE = 0.7;
var FADE_MOST = 10;
var FLASH = 0.3;
var PLACE = 0.7;
var PLACES = 4.5;
var PACE = { centres: [0.3, 0.3], mark: [0.6, 0.6], trace: [0.9, 0.42], thicken: [0.5, 0.5], draw: [0.4, 0.25] };
var placeKey = (shape) => `${shape.part} ${shape.turn} ${shape.flip === true}`;
var rubOf = (construction) => {
  const asked = construction.rubOutSeconds;
  return asked === void 0 || !Number.isFinite(asked) ? FADE : Math.min(FADE_MOST, Math.max(0, asked));
};
var ARITY = { m: 2, l: 2, h: 1, v: 1, a: 7, c: 6, z: 0 };
var measure = (d) => {
  let [x, y, sx, sy, total] = [0, 0, 0, 0, 0];
  const box = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [, letter, args] of d.matchAll(/([a-z])([^a-z]*)/gi)) {
    const k = letter.toLowerCase();
    const n = ARITY[k] ?? 0;
    const numbers = (args.match(/-?\d*\.?\d+/g) ?? []).map(Number);
    if (k === "z") total += Math.hypot(sx - x, sy - y);
    if (k === "z") [x, y] = [sx, sy];
    for (let i = 0; n > 0 && i + n <= numbers.length; i += n) {
      const p = numbers.slice(i, i + n);
      const [ox, oy] = letter === k ? [x, y] : [0, 0];
      const [nx, ny] = k === "h" ? [ox + p[0], y] : k === "v" ? [x, oy + p[0]] : [ox + p[n - 2], oy + p[n - 1]];
      const chord = Math.hypot(nx - x, ny - y);
      if (k === "m" && i === 0) [sx, sy] = [nx, ny];
      else if (k === "a" && p[0] > 0) total += p[0] * (p[3] === 1 ? 2 * Math.PI - 2 * Math.asin(Math.min(1, chord / (2 * p[0]))) : 2 * Math.asin(Math.min(1, chord / (2 * p[0]))));
      else if (k === "c") total += (chord + Math.hypot(ox + p[0] - x, oy + p[1] - y) + Math.hypot(p[2] - p[0], p[3] - p[1]) + Math.hypot(nx - ox - p[2], ny - oy - p[3])) / 2;
      else total += chord;
      [x, y] = [nx, ny];
      [box[0], box[1], box[2], box[3]] = [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)];
    }
  }
  return [total, x, y, box];
};
var lengthOf = (d) => measure(d)[0];
var endOf = (d) => {
  const [, x, y] = measure(d);
  return [x, y];
};
var piecesOf = (d) => {
  const parts = d.split(/(?=[mM])/).filter((part) => part.trim() !== "");
  let [x, y] = [0, 0];
  const pieces = parts.map((part) => {
    const head = /^([mM])\s*(-?\d*\.?\d+)[\s,]*(-?\d*\.?\d+)([\s\S]*)$/.exec(part);
    if (head === null) return part;
    const [, letter, a, b, rest] = head;
    const [sx, sy] = letter === "M" ? [Number(a), Number(b)] : [x + Number(a), y + Number(b)];
    const piece = `M${n3(sx)} ${n3(sy)}${/^[\s,]*[-.\d]/.test(rest) ? letter === "M" ? "L" : "l" : ""}${rest}`;
    [x, y] = endOf(piece);
    return piece;
  });
  const lengths = pieces.map(lengthOf);
  const total = lengths.reduce((sum, one) => sum + one, 0) || 1;
  let at = 0;
  return pieces.map((piece, i) => ({ d: piece, from: at / total, to: (at += lengths[i]) / total }));
};
var INK_SPEED = 110;
var INK_ALL = 20;
var inkLengths = (construction) => construction.steps.map(
  (step) => step.op === "trace" || step.op === "thicken" ? step.shapes.map((i) => {
    const shape = construction.shapes?.[i];
    return shape === void 0 || step.op === "thicken" && shape.kind !== "fill" ? 0 : lengthOf(shape.outline ?? shape.d);
  }) : []
);
var inkTimes = (construction) => {
  const wanted = construction.inkDraw !== true ? [] : inkLengths(construction).map((lengths) => lengths.reduce((a, b) => a + b, 0) / INK_SPEED);
  const clamped = wanted.map((seconds) => seconds > 0 ? Math.min(4, Math.max(2.5, seconds)) : 0);
  const scale = Math.min(1, INK_ALL / Math.max(1, clamped.reduce((a, b) => a + b, 0)));
  return construction.steps.map((_, i) => clamped[i] > 0 ? Math.max(0.9, clamped[i] * scale) : 0);
};
var REPEATABLE = /* @__PURE__ */ new Set(["trace", "thicken", "draw"]);
var REPEAT = 2;
var repeats = (construction) => {
  const seen = /* @__PURE__ */ new Set();
  return construction.steps.map((step) => {
    if (!REPEATABLE.has(step.op) || !("shapes" in step) || construction.shapes === void 0) return false;
    const shapes = step.shapes.map((i) => construction.shapes?.[i]);
    if (shapes.length === 0 || shapes.some((shape) => shape === void 0)) return false;
    const key = `${step.op} ${shapes.map((shape) => `${shape.kind}:${Math.round(lengthOf(shape.d) * 2) / 2}`).sort().join(" ")}`;
    const again = seen.has(key);
    seen.add(key);
    return again;
  });
};
var timeline = (construction) => {
  const steps = construction.steps;
  const ink = inkTimes(construction);
  const rub = rubOf(construction);
  const again = repeats(construction);
  const count = (op) => steps.filter((step) => step.op === op).length;
  const gap = Math.min(GUIDE_GAP, GUIDE_ALL / count("guide"));
  const mark = Math.min(PACE.centres[1], 3 / count("centres"));
  const white = Math.min(0.5, 4 / count("white"));
  const turnPace = Math.min(PLACE, PLACES / steps.filter((step) => step.op === "turn" && step.outlineOnly === true).length);
  let t = 0.2;
  let end = t;
  let fade = -1;
  const at = steps.map((step, i) => {
    const kind = (one) => one.op === "centres" || one.op === "mark" ? "guide" : one.op === "white" ? "trace" : one.op;
    if (step.op === "white") t = Math.max(t, end);
    if (i > 0 && kind(steps[i - 1]) !== kind(step)) t = Math.max(t, end) + 0.2;
    if (step.op === "turn") {
      const places = new Set(step.shapes.map((k) => construction.shapes?.[k] === void 0 ? "" : placeKey(construction.shapes[k]))).size;
      const per = Math.min(step.outlineOnly === true ? turnPace : PLACE, PLACES / places);
      t = Math.max(t, end);
      end = t + places * per;
      t = end;
      return { t0: end - places * per, t1: end, per };
    }
    const [full, after] = ink[i] > 0 ? [ink[i], ink[i]] : step.op === "guide" ? [GUIDE_TRACE, gap] : step.op === "centres" ? [PACE.centres[0], mark] : step.op === "white" ? [white, white] : step.op === "fade" ? [FLASH + rub, FLASH + rub] : PACE[step.op];
    const [lasts, next] = again[i] ? [full / REPEAT, after / REPEAT] : [full, after];
    if (step.op === "fade") fade = t;
    const timed = { t0: t, t1: t + lasts };
    end = Math.max(end, timed.t1);
    t += next;
    return timed;
  });
  const total = Math.max(t, end) + 0.3;
  const drawingEnd = fade < 0 ? total - 0.3 : fade;
  const limit = construction.inkDraw === true ? 38 : 23;
  if (drawingEnd <= limit || count("white") === 0 || steps.some((step) => step.place !== void 0)) return { at, fade, rub, total, ink };
  const scale = limit / drawingEnd;
  const time = (value) => value <= drawingEnd ? value * scale : value - drawingEnd + limit;
  return { at: at.map(({ t0, t1, per }) => ({ t0: time(t0), t1: time(t1), ...per === void 0 ? {} : { per: per * scale } })), fade: fade < 0 ? fade : limit, rub, total: time(total), ink };
};
var stepTimes = (construction) => timeline(construction).at.map((timed) => timed.t0);
var placesOf = (construction, step) => {
  if (step.op !== "turn") return [];
  const struck = new Set(construction.steps.flatMap((one) => one.op === "guide" ? [one.guide] : []));
  const places = /* @__PURE__ */ new Map();
  for (const index of step.shapes) {
    const shape = construction.shapes[index];
    const key = placeKey(shape);
    const ids = construction.guides.flatMap((guide, i) => {
      const about = /^M100 ([\d.]+)a([\d.]+) /.exec(guide.d);
      return struck.has(i) && guide.unit === 0 && guide.part === shape.part && !(about !== null && Math.abs(Number(about[1]) + Number(about[2]) - 100) < 0.01) ? [i] : [];
    });
    if (!places.has(key)) places.set(key, { turn: ((shape.turn ?? 0) % 360 + 360) % 360, transform: `rotate(${n3(shape.turn ?? 0)} 100 100)${shape.flip === true ? " matrix(-1 0 0 1 200 0)" : ""}`, guides: ids.map((i) => construction.guides[i]), ids, shapes: [] });
    places.get(key).shapes.push(index);
  }
  return [...places.values()].sort((a, b) => a.turn - b.turn);
};
var placed = (x, y, turn, flip) => {
  const [dx, dy, a] = [(flip ? 200 - x : x) - 100, y - 100, turn * Math.PI / 180];
  return [100 + dx * Math.cos(a) - dy * Math.sin(a), 100 + dx * Math.sin(a) + dy * Math.cos(a)];
};
var guideAt = (guide, turn, flip) => {
  const rest = { ...guide, unit: void 0 };
  const to = (point) => placed(point[0], point[1], turn, flip).map((n) => Math.round(n * 100) / 100);
  if (guide.type === "circle") {
    const r = Number(/a([\d.]+)/.exec(guide.d)?.[1]);
    const at = to(guide.at ?? [100, 100]);
    return { ...rest, at, d: `M${at[0]} ${n3(at[1] - r)}a${r} ${r} 0 1 1 0 ${n3(2 * r)} ${r} ${r} 0 1 1 0-${n3(2 * r)}z`, ...guide.marks === void 0 ? {} : { marks: guide.marks.map(to) } };
  }
  const [x, y, dx, dy = 0] = (guide.d.match(/-?[\d.]+/g) ?? []).map(Number);
  const [from, end] = [to([x, y]), to(/h/.test(guide.d) ? [x + dx, y] : /v/.test(guide.d) ? [x, y + dx] : [x + dx, y + dy])];
  return { ...rest, d: `M${from[0]} ${from[1]}l${n3(end[0] - from[0])} ${n3(end[1] - from[1])}` };
};
var fullBuilt = (construction) => {
  if (!construction.steps.some((step) => step.op === "turn")) return construction;
  const guides = [...construction.guides];
  const steps = [];
  const last = [];
  const turns = construction.steps.map((step) => placesOf(construction, step));
  const total = /* @__PURE__ */ new Map();
  const named = /* @__PURE__ */ new Map();
  for (const place of turns.flat()) {
    const { part } = construction.shapes[place.shapes[0]];
    if (!named.has(placeKey(construction.shapes[place.shapes[0]]))) {
      named.set(placeKey(construction.shapes[place.shapes[0]]), 0);
      total.set(part, (total.get(part) ?? 1) + 1);
    }
  }
  const counted = /* @__PURE__ */ new Map();
  construction.steps.forEach((step, i) => {
    if (step.op !== "turn") {
      const index = step.op === "white" ? step.shape : step.op === "draw" ? step.shapes[0] : void 0;
      const shape = index === void 0 ? void 0 : construction.shapes[index];
      const place = shape?.turn === void 0 ? void 0 : named.get(placeKey(shape));
      if (place === void 0) steps.push(step);
      else {
        const at = { place: [place, total.get(shape.part)] };
        if (step.op === "draw") steps.push({ op: "thicken", shapes: step.shapes, ...at });
        steps.push({ ...step, ...at });
      }
    }
    for (const place of turns[i]) {
      const { part, turn = 0, flip } = construction.shapes[place.shapes[0]];
      const key = placeKey(construction.shapes[place.shapes[0]]);
      const again = named.get(key) > 0;
      if (!again) {
        named.set(key, (counted.get(part) ?? 1) + 1);
        counted.set(part, named.get(key));
      }
      const at = { place: [named.get(key), total.get(part)] };
      const copy = /* @__PURE__ */ new Map();
      for (const id of again ? [] : place.ids) {
        copy.set(id, guides.length);
        guides.push(guideAt(construction.guides[id], turn, flip === true));
      }
      for (const one of construction.steps) {
        if (one.op === "centres" && one.guides.some((k) => copy.has(k))) steps.push({ op: "centres", guides: one.guides.filter((k) => copy.has(k)).map((k) => copy.get(k)), ...at });
        if ((one.op === "guide" || one.op === "mark") && copy.has(one.guide)) steps.push({ op: one.op, guide: copy.get(one.guide), ...at });
      }
      const runs = [];
      for (const index of place.shapes) {
        const before = runs[runs.length - 1]?.[0];
        if (before !== void 0 && construction.shapes[before].group === construction.shapes[index].group && construction.shapes[before].part === part) runs[runs.length - 1].push(index);
        else runs.push([index]);
      }
      if (step.op === "turn" && step.outlineOnly === true) steps.push({ op: "trace", shapes: place.shapes, ...at });
      else {
        for (const run of runs) steps.push({ op: "trace", shapes: run, ...at });
        steps.push({ op: "thicken", shapes: place.shapes, ...at });
        for (const run of runs) steps.push({ op: "draw", part, shapes: run, ...at });
      }
    }
    last.push(steps.length - 1);
  });
  return { ...construction, guides, steps, ...construction.rest === void 0 ? {} : { rest: last[construction.rest] } };
};
var stepSvg = (source, step, options = {}) => {
  if (source.redrawing === true) return staticSvg(source, { fill: options.fill });
  const construction = options.fullBuild === true ? fullBuilt(source) : source;
  const done = construction.steps.slice(0, Math.max(0, Math.floor(step) + 1));
  const shown = options.guides !== false && !done.some((one) => one.op === "fade");
  const guides = shown ? done.flatMap((one) => one.op === "guide" ? [construction.guides[one.guide]] : []) : [];
  const level = /* @__PURE__ */ new Map();
  for (const one of done) if (one.op === "trace" || one.op === "thicken" || one.op === "draw" || one.op === "turn") for (const i of one.shapes) level.set(i, one.op === "trace" || one.op === "turn" && one.outlineOnly === true ? 1 : one.op === "thicken" ? 2 : 3);
  const shapes = construction.shapes.map((shape, i) => {
    const at = level.get(i);
    if (at === void 0) return "";
    if (at === 3) return options.fill === false ? outlineOf(shape, ".6", shape.outline) : pathOf(shape);
    return outlineOf(shape, at === 1 ? ".5" : "1.3", shape.outline);
  });
  const white = done.flatMap((one) => {
    if (one.op === "white" && level.get(one.shape) !== 3) return [whitePath(...construction.shapes[one.shape].white[one.line])];
    if (one.op === "draw" && options.fill === false) return one.shapes.flatMap((i) => construction.shapes[i].white?.map(([d, w]) => whitePath(d, w)) ?? []);
    return [];
  });
  const line = (g) => `<path fill="none" stroke="currentColor" stroke-width=".8" opacity=".55" d="${g.d}"/>`;
  const places = guides.length === 0 ? [] : done.flatMap((one) => placesOf(construction, one));
  const layout = `${guides.map(line).join("")}${places.filter((place) => place.guides.length > 0).map((place) => `<g transform="${place.transform}">${place.guides.map(line).join("")}</g>`).join("")}`;
  const marks = shown ? marksOf(construction, done).map((mark) => `${options.centres === false ? "" : `<circle cx="${mark.x}" cy="${mark.y}" r=".9"/>`}${options.widths === false ? "" : `<text x="${mark.tx}" y="${mark.ty}" font-size="5" font-family="sans-serif">${mark.width}</text>`}`) : [];
  const last = done[done.length - 1];
  const curve = options.compassArm === false || last === void 0 ? [] : last.op === "guide" ? roundOf(construction.guides[last.guide]) : last.op === "trace" ? last.shapes.flatMap((i) => arcsOf(construction.shapes[i].outline ?? construction.shapes[i].d)) : last.op === "white" ? arcsOf(construction.shapes[last.shape].white[last.line][0]) : [];
  const arm = curve.length === 0 ? "" : armOf(construction, curve[curve.length - 1], 'stroke="currentColor" stroke-width=".5"', true, last?.op === "white" ? construction.shapes[last.shape] : void 0);
  const key = options.guides !== false ? keyOf(construction, options.widthsKey) : null;
  const set = key === null ? void 0 : done.flatMap(
    (one) => one.op === "centres" || one.op === "guide" || one.op === "mark" ? [construction.guides[one.op === "centres" ? one.guides[one.guides.length - 1] : one.guide]].flatMap((guide) => guide.type === "circle" && guide.width !== void 0 ? [guide.width] : []) : one.op === "trace" || one.op === "thicken" ? one.shapes.flatMap((i) => one.op === "thicken" && construction.shapes[i].kind !== "fill" ? [] : arcsOf(construction.shapes[i].outline ?? construction.shapes[i].d).flatMap((arc) => widthOfArc(key, arc) ?? [])) : one.op === "white" ? arcsOf(construction.shapes[one.shape].white[one.line][0]).flatMap((arc) => widthOfArc(key, arc) ?? []) : []
  ).pop();
  const rows = key === null || set === void 0 || !shown ? "" : `<g ${KEY_LOOK} stroke-width=".8">${rulerOf(key)}${markOf(key, set)}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${key?.box ?? VIEW_BOX}" fill="currentColor" stroke-linecap="round" stroke-linejoin="round">${faint(construction)}${layout}${marks.join("")}${shapes.join("")}${white.join("")}${arm}${rows}</svg>`;
};
var marksOf = (construction, steps) => {
  const seen = /* @__PURE__ */ new Map();
  return steps.flatMap(
    (step) => (step.op === "centres" ? step.guides : step.op === "mark" ? [step.guide] : []).flatMap((i) => {
      const guide = construction.guides[i];
      return (step.op === "mark" ? guide.marks ?? [] : guide.at === void 0 ? [] : [guide.at]).map((at) => {
        const nth = seen.get(String(at)) ?? 0;
        seen.set(String(at), nth + 1);
        return { step, x: at[0], y: at[1], tx: n3(at[0] + 1.6 + 3.6 * nth), ty: n3(at[1] - 1.4), width: guide.width ?? 0 };
      });
    })
  );
};
var faint = (construction) => {
  const drawn = new Set(construction.steps.flatMap((step) => step.op === "draw" || step.op === "turn" ? step.shapes : []));
  return construction.shapes.map((shape, i) => drawn.has(i) ? "" : pathOf(shape, 'opacity=".12"')).join("");
};
var animatedSvg = (source, options = {}) => {
  if (source.redrawing === true) return staticSvg(source, { fill: options.fill });
  const built = options.fullBuild === true ? fullBuilt(source) : source;
  const construction = { ...built, ...options.inkDraw === void 0 ? {} : { inkDraw: options.inkDraw }, ...options.rubOutSeconds === void 0 ? {} : { rubOutSeconds: options.rubOutSeconds } };
  const speed = options.speed !== void 0 && options.speed > 0 ? options.speed : 1;
  const loop = options.loop === true;
  const prefix = sanitize(options.id ?? "k");
  const showGuides = options.guides !== false;
  const plan = timeline(construction);
  const key = showGuides ? keyOf(construction, options.widthsKey) : null;
  const set = [];
  const inked = /* @__PURE__ */ new Set();
  const lengths = inkLengths(construction);
  const exits = loop && options.exit !== void 0 && options.exit !== false;
  const hold = exits ? EXIT_HOLD + EXIT_GO + EXIT_GAP : loop ? LOOP_HOLD : 0;
  const total = plan.total + hold;
  const pct = (seconds2) => `${n3(seconds2 / total * 100)}%`;
  const seconds = n3(total / speed);
  const rules = [];
  const keyframes = [];
  const iterations = loop ? "infinite" : "1";
  const ease = "animation-timing-function:ease-in-out";
  const classOf = (name) => `.${prefix}-${name}`;
  const animate = (name, extra = "") => `${classOf(name)}{${extra}animation:${prefix}-${name} ${seconds}s linear ${iterations} both}`;
  const drawings = construction.shapes.map(() => []);
  const guideBody = [];
  const strike = (name, at, trace) => {
    rules.push(animate(name));
    keyframes.push(
      `@keyframes ${prefix}-${name}{0%{opacity:0;stroke-dashoffset:1}${pct(at)}{opacity:1;stroke-dashoffset:1;${ease}}${pct(at + trace)}{opacity:1;stroke-dashoffset:0}${pct(plan.fade + FLASH)}{opacity:1;${ease}}${pct(plan.fade + FLASH + plan.rub)}{opacity:0;stroke-dashoffset:0}100%{opacity:0;stroke-dashoffset:0}}`
    );
  };
  const marks = [];
  const arms = [];
  const setFor = (arcs, from, to) => {
    if (key === null) return;
    for (const arc of arcs) {
      const width = widthOfArc(key, arc);
      if (width !== void 0) set.push([from + (to - from) * arc.from, width]);
    }
  };
  const arm = (arcs, from, to, timing = "", shape) => {
    if (options.compassArm === false) return;
    for (const arc of arcs) {
      const name = `a${arms.length}`;
      const [t0, t1] = [from + (to - from) * arc.from, from + (to - from) * arc.to];
      arms.push(armOf(construction, arc, `class="${prefix}-a ${prefix}-${name}"`, false, shape));
      rules.push(animate(name, `transform-origin:${n3(arc.cx)}px ${n3(arc.cy)}px;`));
      keyframes.push(`@keyframes ${prefix}-${name}{0%,${pct(t0 - 1e-3)}{opacity:0;rotate:0deg}${pct(t0)}{opacity:1;rotate:0deg;${timing}}${pct(t1)}{opacity:1;rotate:${n3(arc.turn)}deg}${pct(t1 + 1e-3)},100%{opacity:0;rotate:${n3(arc.turn)}deg}}`);
    }
  };
  const traced = /* @__PURE__ */ new Map();
  const thickened = /* @__PURE__ */ new Map();
  const whiteAt = [];
  const turnFill = /* @__PURE__ */ new Map();
  construction.steps.forEach((step, i) => {
    const times = plan.at[i];
    if (step.op === "white") (whiteAt[step.shape] ??= [])[step.line] = times;
    if (step.op === "trace" || step.op === "thicken") {
      const sum = lengths[i].reduce((a, b) => a + b, 0);
      let cum = 0;
      step.shapes.forEach((index, j) => {
        const from = times.t0 + (times.t1 - times.t0) * cum / (sum || 1);
        cum += lengths[i][j];
        (step.op === "trace" ? traced : thickened).set(index, plan.ink[i] > 0 ? { t0: from, t1: times.t0 + (times.t1 - times.t0) * cum / sum } : times);
        if (step.op === "thicken" && plan.ink[i] > 0 && construction.shapes[index].kind === "fill") inked.add(index);
      });
    }
    if (!showGuides) return;
    if (key !== null && (step.op === "centres" || step.op === "guide" || step.op === "mark")) {
      const struck = construction.guides[step.op === "centres" ? step.guides[step.guides.length - 1] : step.guide];
      if (struck.type === "circle" && struck.width !== void 0) set.push([times.t0, struck.width]);
    }
    if (step.op === "guide") {
      const name = `g${step.guide}`;
      guideBody.push(`<path class="${prefix}-${name} ${prefix}-g" pathLength="1" d="${construction.guides[step.guide].d}"/>`);
      strike(name, times.t0, times.t1 - times.t0);
      arm(roundOf(construction.guides[step.guide]), times.t0, times.t1, ease);
    }
    if (step.op === "centres" || step.op === "mark") {
      const name = `c${i}`;
      strike(name, times.t0, 0.15);
      for (const mark of marksOf(construction, construction.steps.slice(0, i + 1)).filter((one) => one.step === step)) {
        marks.push(`<circle class="${prefix}-${name} ${prefix}-c" cx="${mark.x}" cy="${mark.y}" r=".9"/><text class="${prefix}-${name} ${prefix}-w" x="${mark.tx}" y="${mark.ty}">${mark.width}</text>`);
      }
    }
  });
  let placed2 = 0;
  construction.steps.forEach((step, i) => {
    if (step.op !== "draw" && step.op !== "turn") return;
    const times = plan.at[i];
    placesOf(construction, step).forEach((place, k) => {
      const per = times.per ?? 0;
      const from = times.t0 + k * per;
      for (const index of place.shapes) {
        traced.set(index, { t0: from + per * 0.4, t1: from + per * 0.8 });
        if (step.op === "turn" && step.outlineOnly !== true) turnFill.set(index, { t0: from + per * 0.8, t1: from + per });
      }
      if (!showGuides || place.guides.length === 0) return;
      const name = `p${placed2++}`;
      guideBody.push(`<g transform="${place.transform}">${place.guides.map((guide) => `<path class="${prefix}-${name} ${prefix}-g" pathLength="1" d="${guide.d}"/>`).join("")}</g>`);
      strike(name, from, per * 0.4);
    });
    if (step.op === "turn" && step.outlineOnly === true) return;
    for (const index of step.shapes) {
      const shape = construction.shapes[index];
      const name = `s${index}`;
      const body = drawings[index];
      const trace = traced.get(index) ?? { t0: times.t0, t1: times.t0 + (times.t1 - times.t0) * 0.6 };
      const thick = thickened.get(index);
      const pen = thick !== void 0 && inked.has(index);
      const fill = turnFill.get(index) ?? { t0: Math.max(times.t0, trace.t1), t1: times.t1 };
      const pieces = piecesOf(shape.outline ?? shape.d);
      const share = (span, piece) => ({ t0: span.t0 + (span.t1 - span.t0) * piece.from, t1: span.t0 + (span.t1 - span.t0) * piece.to });
      const ruled = (own, span, heavy = "", weight = "") => {
        rules.push(animate(own, weight));
        keyframes.push(`@keyframes ${prefix}-${own}{0%{opacity:0;stroke-dashoffset:1}${pct(span.t0)}{opacity:1;stroke-dashoffset:1;${ease}}${pct(span.t1)}{opacity:1;stroke-dashoffset:0}${heavy}${pct(fill.t0)}{opacity:1;${ease}}${pct(fill.t1)},100%{opacity:var(--paper-lines,0);stroke-dashoffset:0}}`);
      };
      if (shape.kind === "stroke") {
        pieces.forEach((piece, k) => {
          const own = pieces.length === 1 ? name : `${name}-${k}`;
          const span = share(trace, piece);
          rules.push(animate(own, "stroke-dasharray:1 1;"));
          body.push(pathOf({ ...shape, d: piece.d }, `class="${prefix}-${own}" pathLength="1"`));
          keyframes.push(
            `@keyframes ${prefix}-${own}{0%{stroke-opacity:0;stroke-dashoffset:1}${pct(span.t0)}{stroke-opacity:1;stroke-dashoffset:1;${ease}}${pct(span.t1)}{stroke-opacity:1;stroke-dashoffset:0}100%{stroke-opacity:1;stroke-dashoffset:0}}`
          );
        });
      } else {
        rules.push(animate(name));
        const heavy = thick === void 0 || pen ? "" : `${pct(thick.t0)}{stroke-width:.5;${ease}}${pct(thick.t1)}{stroke-width:1.3}`;
        const weight = thick === void 0 || pen ? ".5" : "1.3";
        const several = pieces.length > 1;
        const follow = (whole) => {
          for (const piece of pieces) {
            const span = share(whole, piece);
            arm(arcsOf(piece.d), span.t0, span.t1, "", shape);
            if (step.op === "draw") setFor(arcsOf(piece.d), span.t0, span.t1);
          }
        };
        follow(trace);
        const cut = shape.outline !== void 0;
        body.push(pathOf(shape, `class="${prefix}-${name} ${prefix}-${cut ? "v" : "f"}" pathLength="1"`));
        if (several || cut) {
          pieces.forEach((piece, k) => {
            const own = `o${index}-${k}`;
            const span = share(trace, piece);
            body.push(`<path fill="none" stroke="currentColor" class="${prefix}-${own} ${prefix}-${cut ? "b" : "o"}" pathLength="1" d="${piece.d}"/>`);
            if (cut) ruled(own, span, heavy, "stroke-width:.5;");
            else {
              rules.push(animate(own));
              keyframes.push(`@keyframes ${prefix}-${own}{0%{stroke-opacity:0;stroke-dashoffset:1}${pct(span.t0)}{stroke-opacity:1;stroke-dashoffset:1}${pct(span.t1)}{stroke-opacity:1;stroke-dashoffset:0}${pct(trace.t1)}{stroke-opacity:1;stroke-dashoffset:0}${pct(trace.t1 + 1e-3)},100%{stroke-opacity:0;stroke-dashoffset:0}}`);
            }
          });
        }
        if (pen) {
          follow(thick);
          pieces.forEach((piece, k) => {
            const over = several ? `h${index}-${k}` : `h${index}`;
            const span = share(thick, piece);
            body.push(`<path fill="none" class="${prefix}-${over} ${prefix}-h" pathLength="1" d="${piece.d}"/>`);
            rules.push(animate(over));
            keyframes.push(`@keyframes ${prefix}-${over}{0%{stroke-opacity:0;stroke-dashoffset:1}${pct(span.t0)}{stroke-opacity:1;stroke-dashoffset:1}${pct(span.t1)}{stroke-opacity:1;stroke-dashoffset:0}${pct(fill.t0)}{stroke-opacity:1}${pct(fill.t1)},100%{stroke-opacity:0;stroke-dashoffset:0}}`);
          });
        }
        const traced2 = several ? `${pct(trace.t0)}{fill-opacity:0;stroke-opacity:0;stroke-dashoffset:1;stroke-width:.5}${pct(trace.t1 - 1e-3)}{fill-opacity:0;stroke-opacity:0;stroke-dashoffset:1;stroke-width:.5}` : `${pct(trace.t0)}{fill-opacity:0;stroke-opacity:1;stroke-dashoffset:1;stroke-width:.5}`;
        keyframes.push(cut ? `@keyframes ${prefix}-${name}{0%{fill-opacity:0}${pct(trace.t0)}{fill-opacity:0}${pct(trace.t1)}{fill-opacity:0}${pct(fill.t0)}{fill-opacity:0;${ease}}${pct(fill.t1)}{fill-opacity:1}100%{fill-opacity:1}}` : `@keyframes ${prefix}-${name}{0%{fill-opacity:0;stroke-opacity:0;stroke-dashoffset:1;stroke-width:.5}${traced2}${pct(trace.t1)}{fill-opacity:0;stroke-opacity:1;stroke-dashoffset:0;stroke-width:.5}${heavy}${pct(fill.t0)}{fill-opacity:0;stroke-opacity:1;stroke-dashoffset:0;stroke-width:${weight};${ease}}${pct(fill.t1)}{fill-opacity:1;stroke-opacity:0;stroke-dashoffset:0;stroke-width:${weight}}100%{fill-opacity:1;stroke-opacity:0;stroke-dashoffset:0}}`);
        shape.white?.forEach(([d, width], j) => {
          const span = whiteAt[index]?.[j];
          if (span === void 0) return;
          const own = `b${index}-${j}`;
          const arcs = arcsOf(d);
          arm(arcs, span.t0, span.t1, "", shape);
          setFor(arcs, span.t0, span.t1);
          body.push(whitePath(d, width, ` class="${prefix}-${own} ${prefix}-b" pathLength="1"`));
          ruled(own, span);
        });
      }
    }
  });
  let drawn = `${faint(construction)}${drawings.flat().join("")}`;
  const exitCss = [];
  if (exits) {
    const go = plan.total + EXIT_HOLD;
    const groups = /* @__PURE__ */ new Map();
    drawings.forEach((pieces, i) => {
      if (pieces.length === 0) return;
      const shape = construction.shapes[i];
      const named = placeKey(shape);
      const group = groups.get(named) ?? { pieces: [], box: [Infinity, Infinity, -Infinity, -Infinity] };
      group.pieces.push(...pieces);
      const [, , , box] = measure(shape.d);
      group.box = [Math.min(group.box[0], box[0]), Math.min(group.box[1], box[1]), Math.max(group.box[2], box[2]), Math.max(group.box[3], box[3])];
      groups.set(named, group);
    });
    const parts = [...groups.values()].map((group, n) => {
      const [x, y] = [(group.box[0] + group.box[2]) / 2 - 100, (group.box[1] + group.box[3]) / 2 - 100];
      const far = Math.hypot(x, y);
      const side = n % 2 === 0 ? 1 : -1;
      const out = far < 12 ? [0, 0, 2.4, 0] : [x / far * 280, y / far * 280, 1, 1];
      const drop = (200 - (Number.isFinite(group.box[1]) ? group.box[1] : 0)) * 1.5 + 40 + n % 3 * 30;
      exitCss.push(
        `${classOf(`x${n}`)}{--sx:${n3(out[0])}px;--sy:${n3(out[1])}px;--ss:${out[2]};--so:${out[3]};--sr:${side * (40 + n * 29 % 50)}deg;--tw:${side * (240 + n * 37 % 120)}deg;--fy:${n3(drop)}px;--fr:${side * (10 + n * 7 % 20)}deg}`
      );
      return `<g class="${prefix}-x ${prefix}-x${n}">${group.pieces.join("")}</g>`;
    });
    const behind = faint(construction);
    drawn = `<g class="${prefix}-xc">${behind === "" ? "" : `<g class="${prefix}-x ${prefix}-xf">${behind}</g>`}${parts.join("")}</g>`;
    const whole = "circle(101px at 100px 100px) view-box";
    rules.push(animate("x"), animate("xc"));
    keyframes.push(
      `@keyframes ${prefix}-x{0%,${pct(go)}{transform:none;opacity:1;animation-timing-function:ease-in}${pct(go + EXIT_GO)},100%{transform:var(--kx,none);opacity:var(--ko,1)}}`,
      `@keyframes ${prefix}-xc{0%,${pct(go)}{clip-path:${whole};animation-timing-function:ease-in}${pct(go + EXIT_GO)},100%{clip-path:var(--kc,${whole})}}`
    );
    const centred = "transform-box:fill-box;transform-origin:center;";
    const rule = {
      fade: `${classOf("x")}{--ko:0}`,
      scatter: `${classOf("x")}{${centred}--kx:translate(var(--sx),var(--sy)) rotate(var(--sr)) scale(var(--ss));--ko:var(--so)}`,
      spin: `${classOf("x")}{transform-box:view-box;transform-origin:100px 100px;--kx:rotate(300deg) scale(0)}`,
      twirl: `${classOf("x")}{${centred}--kx:rotate(var(--tw)) scale(0)}`,
      fall: `${classOf("x")}{${centred}--kx:translateY(var(--fy)) rotate(var(--fr))}`,
      close: `${classOf("xc")}{--kc:circle(0px at 100px 100px) view-box}`
    };
    for (const name of EXITS) exitCss.push(`[data-exit=${name}] ${rule[name]}`);
  }
  const chosen = !exits ? "" : typeof options.exit === "string" ? options.exit : EXITS[[...prefix].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % EXITS.length];
  let keyed = "";
  if (key !== null) {
    set.sort((a, b) => a[0] - b[0]);
    const runs = set.filter((one, j) => j === 0 || one[1] !== set[j - 1][1]);
    const first = runs[0]?.[0] ?? 0;
    rules.push(animate("k"));
    keyframes.push(`@keyframes ${prefix}-k{0%,${pct(Math.max(0, first - 1e-3))}{opacity:0}${pct(first)},${pct(plan.fade + FLASH)}{opacity:1}${pct(plan.fade + FLASH + plan.rub)},100%{opacity:0}}`);
    const marks2 = [...new Set(runs.map(([, width]) => width))].map((width) => {
      rules.push(animate(`kn${width}`));
      const stops = runs.flatMap(([at, one], j) => one !== width ? [] : [`${pct(Math.max(0, at - 1e-3))}{opacity:0}${pct(at)}{opacity:1}${runs[j + 1] === void 0 ? "" : `${pct(runs[j + 1][0] - 1e-3)}{opacity:1}${pct(runs[j + 1][0])}{opacity:0}`}`]);
      keyframes.push(`@keyframes ${prefix}-kn${width}{0%{opacity:0}${stops.join("")}${runs[runs.length - 1][1] === width ? "100%{opacity:1}" : "100%{opacity:0}"}}`);
      return markOf(key, width, ` class="${prefix}-kn${width}"`);
    });
    keyed = `<g class="${prefix}-k" ${KEY_LOOK} stroke-width=".8">${rulerOf(key)}${marks2.join("")}</g>`;
  }
  if (guideBody.length > 0 && plan.fade >= 0) {
    rules.push(animate("gs"));
    keyframes.push(`@keyframes ${prefix}-gs{0%,${pct(plan.fade)}{opacity:.55;${ease}}${pct(plan.fade + FLASH * 0.4)},${pct(plan.fade + FLASH + plan.rub)}{opacity:.85}100%{opacity:.55}}`);
  }
  const base = `${key === null ? "" : `${classOf("k")}{opacity:0}`}${classOf("h")}{fill:none;stroke:currentColor;stroke-width:1.3;stroke-opacity:0;stroke-dasharray:1 1}${classOf("o")}{fill:none;stroke:currentColor;stroke-width:.5;stroke-opacity:0;stroke-dasharray:1 1}${classOf("g")}{fill:none;stroke:currentColor;stroke-width:.8;stroke-dasharray:1 1;opacity:0}${classOf("f")}{stroke:currentColor;stroke-width:1.1;stroke-opacity:0;stroke-dasharray:1 1}${classOf("c")},${classOf("w")},${classOf("a")}{opacity:0;font:5px sans-serif;stroke:currentColor;stroke-width:.5}`;
  const off = (name, set2, style) => `${set2 === false ? "" : `[${name}=off] `}${classOf(name[0])}{${style}}`;
  const lineArt = options.fill === false ? "" : "[fill=off] ";
  const switches = `${off("centres", options.centres, "display:none")}${off("widths", options.widths, "display:none")}${off("fill", options.fill, "fill:none!important;stroke-opacity:1!important;stroke-width:.6!important")}${classOf("b")}{opacity:var(--paper-lines,0);stroke-dasharray:1 1}${lineArt}${classOf("b")}{--paper-lines:1}${lineArt}${classOf("v")}{display:none}[compass-arm=off] ${classOf("a")}{display:none}`;
  const held = `[class^="${prefix}-"]{animation-play-state:var(--kamon-play,running);animation-delay:var(--kamon-at,0s)}`;
  const reduced = `@media (prefers-reduced-motion:reduce){[class^="${prefix}-"]{animation:none!important}}`;
  const css = `${base}${rules.join("")}${exitCss.join("")}${held}${keyframes.join("")}${reduced}${switches}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${key?.box ?? VIEW_BOX}" fill="currentColor" stroke-linecap="round" stroke-linejoin="round"${chosen === "" ? "" : ` data-exit="${chosen}"`}><style>${escapeText(css)}</style>${guideBody.length === 0 ? "" : `<g class="${prefix}-gs" opacity=".55">${guideBody.join("")}</g>`}${marks.join("")}${drawn}${arms.join("")}${keyed}</svg>`;
};

// src/animate.ts
var CAPTIONS = {
  en: {
    place: "Place {n} of {total}, clockwise: ",
    under: "Guide lines: ",
    centreOne: "mark the centre for width {width}",
    centreMany: "mark the centres for width {width}",
    mark: "keep the compass at width {width} and step it round the circle from the top, clockwise, to mark the six corners",
    ruleCentre: "rule the lines through the centre, edge to edge, clockwise",
    ruleParallel: "rule the parallel lines, edge to edge, from the top down",
    circle: "strike a circle with the compass",
    gap: "strike the gap circles, where one piece passes under another (compass at width {width}, its point on {width})",
    strike: "set the compass to width {width}, put its point on {width}, strike the circle",
    trace: "Trace only what is needed: the {name}",
    thicken: "Thicken the outline",
    fade: "Finished: erase the guide lines",
    mirror: "Build its mirror on the other side: the same circles and lines, then the ink",
    turn: "Build it at each other place, clockwise: the same circles and lines, then the ink",
    fill: "Fill the {name}"
  },
  ja: {
    place: "{total}か所の{n}か所目、時計回り：",
    under: "下書き：",
    centreOne: "幅{width}の円の中心に印をつける",
    centreMany: "幅{width}の円の中心に印をつける",
    mark: "コンパスを幅{width}のまま、円の上をいちばん上から時計回りに進めて、六つの角に印をつける",
    ruleCentre: "定規で、中心を通る直線を端から端まで、時計回りに引く",
    ruleParallel: "定規で、平行な直線を端から端まで、上から順に引く",
    circle: "コンパスで円を描く",
    gap: "重なりのすき間の円を描く（コンパスは幅{width}、針は{width}の印）",
    strike: "コンパスを幅{width}に合わせ、{width}の印に針を置いて、円を描く",
    trace: "必要な部分だけなぞる：{name}",
    thicken: "線を太くする",
    fade: "仕上げ：下書きを消す",
    mirror: "反対側にも、同じ円と線を描いて作る",
    turn: "ほかの位置にも時計回りに一つずつ、同じ円と線を描いて作る",
    fill: "色を塗る：{name}"
  },
  "zh-Hans": {
    place: "第{n}处，共{total}处，顺时针：",
    under: "底稿：",
    centreOne: "标出宽度{width}的圆心",
    centreMany: "标出宽度{width}的各圆心",
    mark: "圆规保持宽度{width}不变，从最上端起顺时针沿圆周依次截取，标出六个角点",
    ruleCentre: "用直尺画经过圆心的直线，从边到边，顺时针",
    ruleParallel: "用直尺画平行直线，从一端到另一端，从上到下",
    circle: "用圆规画圆",
    gap: "画重叠处的间隙圆，一件从另一件下面穿过（圆规宽度{width}，针尖放在标有{width}的点上）",
    strike: "把圆规调到宽度{width}，针尖放在标有{width}的圆心上，画圆",
    trace: "只描需要的部分：{name}",
    thicken: "把轮廓加粗",
    fade: "完成：擦去底稿",
    mirror: "在另一侧画出它的镜像：同样的圆和直线，然后上墨",
    turn: "按顺时针方向，在其余每个位置各画一次：同样的圆和直线，然后上墨",
    fill: "填色：{name}"
  },
  "zh-Hant": {
    place: "第{n}處，共{total}處，順時針：",
    under: "底稿：",
    centreOne: "標出寬度{width}的圓心",
    centreMany: "標出寬度{width}的各圓心",
    mark: "圓規保持寬度{width}不變，從最上端起順時針沿圓周依次截取，標出六個角點",
    ruleCentre: "用直尺畫經過圓心的直線，從邊到邊，順時針",
    ruleParallel: "用直尺畫平行直線，從一端到另一端，從上到下",
    circle: "用圓規畫圓",
    gap: "畫重疊處的間隙圓，一件從另一件下面穿過（圓規寬度{width}，針尖放在標有{width}的點上）",
    strike: "把圓規調到寬度{width}，針尖放在標有{width}的圓心上，畫圓",
    trace: "只描需要的部分：{name}",
    thicken: "把輪廓加粗",
    fade: "完成：擦去底稿",
    mirror: "在另一側畫出它的鏡像：同樣的圓和直線，然後上墨",
    turn: "依順時針方向，在其餘每個位置各畫一次：同樣的圓和直線，然後上墨",
    fill: "填色：{name}"
  },
  de: {
    place: "Stelle {n} von {total}, im Uhrzeigersinn: ",
    under: "Vorzeichnung: ",
    centreOne: "die Mitte für Breite {width} markieren",
    centreMany: "die Mitten für Breite {width} markieren",
    mark: "den Zirkel auf Breite {width} lassen und ihn von oben im Uhrzeigersinn auf dem Kreis abtragen, um die sechs Ecken zu markieren",
    ruleCentre: "mit dem Lineal die Geraden durch die Mitte ziehen, von Rand zu Rand, im Uhrzeigersinn",
    ruleParallel: "mit dem Lineal die parallelen Geraden ziehen, von Rand zu Rand, von oben nach unten",
    circle: "mit dem Zirkel einen Kreis schlagen",
    gap: "die Lückenkreise schlagen, wo ein Teil unter einem anderen hindurchgeht (Zirkel auf Breite {width}, seine Spitze auf {width})",
    strike: "den Zirkel auf Breite {width} stellen, die Spitze auf {width} setzen, den Kreis schlagen",
    trace: "Nur das Nötige nachziehen: {name}",
    thicken: "Die Kontur verdicken",
    fade: "Fertig: die Vorzeichnung ausradieren",
    mirror: "Auf der anderen Seite das Spiegelbild konstruieren: dieselben Kreise und Geraden, dann mit Tusche nachziehen",
    turn: "Es an jeder weiteren Stelle im Uhrzeigersinn konstruieren: dieselben Kreise und Geraden, dann mit Tusche nachziehen",
    fill: "Ausmalen: {name}"
  },
  fr: {
    place: "Position {n} sur {total}, dans le sens horaire : ",
    under: "Tracé de construction : ",
    centreOne: "marquer le centre pour la largeur {width}",
    centreMany: "marquer les centres pour la largeur {width}",
    mark: "garder le compas à la largeur {width} et le reporter sur le cercle, à partir du haut, dans le sens horaire, pour marquer les six sommets",
    ruleCentre: "à la règle, tirer les droites passant par le centre, d'un bord à l'autre, dans le sens horaire",
    ruleParallel: "à la règle, tirer les droites parallèles, d'un bord à l'autre, de haut en bas",
    circle: "tracer un cercle au compas",
    gap: "tracer les cercles de coupure, là où une pièce passe sous une autre (compas à la largeur {width}, sa pointe sur {width})",
    strike: "régler le compas à la largeur {width}, poser la pointe sur {width}, tracer le cercle",
    trace: "Repasser à l'encre seulement ce qui est nécessaire : {name}",
    thicken: "Épaissir le contour",
    fade: "Terminé : effacer le tracé de construction",
    mirror: "Construire son symétrique de l'autre côté : mêmes cercles et mêmes droites, puis l'encrage",
    turn: "Le construire à chacune des autres positions, dans le sens horaire : mêmes cercles et mêmes droites, puis l'encrage",
    fill: "Remplir : {name}"
  },
  es: {
    place: "Posición {n} de {total}, en sentido horario: ",
    under: "Dibujo preparatorio: ",
    centreOne: "marcar el centro para la anchura {width}",
    centreMany: "marcar los centros para la anchura {width}",
    mark: "dejar el compás en la anchura {width} y llevarlo por el círculo desde arriba, en sentido horario, para marcar las seis esquinas",
    ruleCentre: "con la regla, trazar las rectas por el centro, de borde a borde, en sentido horario",
    ruleParallel: "con la regla, trazar las rectas paralelas, de borde a borde, de arriba abajo",
    circle: "trazar un círculo con el compás",
    gap: "trazar los círculos del hueco, donde una pieza pasa bajo otra (compás en la anchura {width}, su punta en {width})",
    strike: "poner el compás en la anchura {width}, apoyar su punta en {width}, trazar el círculo",
    trace: "Repasar solo lo necesario: {name}",
    thicken: "Engrosar el contorno",
    fade: "Terminado: borrar el dibujo preparatorio",
    mirror: "Construir su simétrico en el otro lado: los mismos círculos y rectas, y luego pasarlo a tinta",
    turn: "Construirlo en cada uno de los demás lugares, en sentido horario: los mismos círculos y rectas, y luego pasarlo a tinta",
    fill: "Rellenar: {name}"
  },
  ko: {
    place: "{total}곳 중 {n}번째, 시계 방향: ",
    under: "밑그림: ",
    centreOne: "너비 {width}인 원의 중심을 표시한다",
    centreMany: "너비 {width}인 원들의 중심을 표시한다",
    mark: "컴퍼스 너비는 {width} 그대로 두고, 원 둘레를 맨 위에서부터 시계 방향으로 차례로 옮기며 여섯 꼭짓점을 표시한다",
    ruleCentre: "자로, 중심을 지나는 직선을 끝에서 끝까지 시계 방향으로 긋는다",
    ruleParallel: "자로, 평행한 직선을 끝에서 끝까지 위에서부터 차례로 긋는다",
    circle: "컴퍼스로 원을 그린다",
    gap: "한 조각이 다른 조각 아래를 지나는 곳의 틈 원을 그린다 (컴퍼스 너비 {width}, 침은 {width} 표시에)",
    strike: "컴퍼스를 너비 {width}에 맞추고, 침을 {width}의 표시에 놓아 원을 그린다",
    trace: "필요한 부분만 따라 그린다: {name}",
    thicken: "윤곽을 굵게 그린다",
    fade: "완성: 밑그림을 지운다",
    mirror: "반대쪽에 거울상을 만든다: 같은 원과 직선을 그린 다음 잉크로 그린다",
    turn: "나머지 자리마다 시계 방향으로 만든다: 같은 원과 직선을 그린 다음 잉크로 그린다",
    fill: "색을 칠한다: {name}"
  }
};
var stepCaption = (step, construction, lang = "en") => {
  const say = (key, values = {}) => CAPTIONS[lang][key].replace(/\{([a-z]+)\}/g, (_slot, name) => {
    const value = values[name];
    return value === void 0 ? "undefined" : String(value);
  });
  if (step.place !== void 0) return say("place", { n: step.place[0], total: step.place[1] }) + stepCaption({ ...step, place: void 0 }, construction, lang);
  const named = (part) => {
    const name = termName(part, lang);
    if (lang === "en") return name.toLowerCase();
    return lang === "es" || lang === "fr" ? name.charAt(0).toLowerCase() + name.slice(1) : name;
  };
  const under = (key, values = {}) => say("under") + say(key, values);
  if (step.op === "centres") {
    const width = construction.guides[step.guides[0]]?.width;
    return under(step.guides.length === 1 ? "centreOne" : "centreMany", { width });
  }
  if (step.op === "mark") {
    const width = construction.guides[step.guide]?.width;
    return under("mark", { width });
  }
  if (step.op === "guide") {
    const guide = construction.guides[step.guide];
    if (guide?.type !== "circle") {
      const [x, y, dx, dy = 0] = (guide?.d.match(/-?[\d.]+/g) ?? []).map(Number);
      const across = /h/.test(guide?.d ?? "") ? [dx, 0] : /v/.test(guide?.d ?? "") ? [0, dx] : [dx, dy];
      const centred = Math.abs((x - 100) * across[1] - (y - 100) * across[0]) < 0.05 * Math.hypot(across[0], across[1]);
      return under(centred ? "ruleCentre" : "ruleParallel");
    }
    if (guide.width === void 0) return under("circle");
    if (guide.gap === true) return under("gap", { width: guide.width });
    return under("strike", { width: guide.width });
  }
  if (step.op === "trace") return say("trace", { name: named(construction.shapes[step.shapes[0]]?.part ?? "") });
  if (step.op === "white") return lang === "ja" ? "白い線を一筆で引く" : "Rule the white line in one stroke";
  if (step.op === "thicken") return say("thicken");
  if (step.op === "fade") return say("fade");
  if (step.op === "turn") {
    return step.shapes.every((i) => construction.shapes[i]?.flip === true && construction.shapes[i].turn === 0) ? say("mirror") : say("turn");
  }
  return say("fill", { name: named(step.part) });
};
var stepAt = (construction, seconds) => {
  const times = stepTimes(construction);
  let at = -1;
  for (let i = 0; i < times.length; i += 1) if (times[i] <= seconds) at = i;
  return at;
};
var isolated = (construction, part, show) => {
  const guides = [...construction.guides];
  const axes = show === "arrangement";
  const mine = construction.shapes.map((shape) => shape.part === part);
  if (axes) {
    const at = (deg) => `${Math.round(1e4 + 9600 * Math.sin(deg * Math.PI / 180)) / 100} ${Math.round(1e4 - 9600 * Math.cos(deg * Math.PI / 180)) / 100}`;
    const turned = construction.shapes.filter((shape, i) => mine[i] && shape.turn !== void 0);
    const angles = turned.flatMap((shape) => shape.flip === true ? [shape.turn / 2] : [0, shape.turn]);
    const once = new Set(angles.map((deg) => Math.round((deg % 180 + 180) % 180 * 1e3) / 1e3));
    for (const deg of [...once].sort((a, b) => a - b)) guides.push({ type: "line", d: `M${at(deg)}L${at(deg + 180)}`, part });
  }
  const steps = [];
  const begins = construction.steps.findIndex((step) => (step.op === "guide" || step.op === "mark") && construction.guides[step.guide].part === part || step.op === "centres" && step.guides.some((i) => construction.guides[i].part === part) || (step.op === "trace" || step.op === "thicken") && step.shapes.some((i) => mine[i]));
  const before = new Set(construction.steps.slice(0, Math.max(0, begins)).flatMap((step) => step.op === "guide" || step.op === "mark" ? [step.guide] : step.op === "centres" ? step.guides : []));
  const own = (i) => i < construction.guides.length && (guides[i].part === part || before.has(i));
  let ruled = !axes;
  let rest = -1;
  for (const step of construction.steps) {
    if ((step.op === "guide" || step.op === "mark") && own(step.guide)) steps.push(step);
    if (step.op === "centres" && step.guides.some(own)) steps.push({ ...step, guides: step.guides.filter(own) });
    if (step.op === "white" && mine[step.shape]) steps.push(step);
    if ((step.op === "trace" || step.op === "thicken") && step.shapes.some((i) => mine[i])) {
      if (!ruled) for (let i = construction.guides.length; i < guides.length; i += 1) steps.push({ op: "guide", guide: i });
      ruled = true;
      steps.push({ ...step, shapes: step.shapes.filter((i) => mine[i]) });
    }
    if (step.op !== "draw" && step.op !== "turn") continue;
    const shapes = step.shapes.filter((i) => mine[i]);
    const whole = step.op === "turn" ? shapes.filter((i) => construction.shapes[i].turn === 0) : shapes;
    const others = shapes.filter((i) => !whole.includes(i));
    if (whole.length > 0) steps.push({ ...step, shapes: whole });
    if (others.length > 0 && rest < 0 && show === "count") rest = steps.length - 1;
    if (others.length > 0) steps.push({ ...step, shapes: others });
  }
  if (rest < 0) rest = steps.length - 1;
  if (steps.some((step) => step.op === "guide")) steps.push({ op: "fade" });
  return { guides, shapes: construction.shapes, steps, rest };
};
export {
  EXITS,
  animatedSvg,
  durationOf,
  fullBuilt,
  isolated,
  loopSeconds,
  staticSvg,
  stepAt,
  stepCaption,
  stepSvg,
  stepTimes,
  stepsOf
};
