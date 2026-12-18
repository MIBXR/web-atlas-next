// src/export.ts
import { crestConstruction, crestSteps } from "./load.js";
import { manifest } from "./manifest.js";

// src/path-geometry.ts
var TAU = Math.PI * 2;
var edgesOf = (d, minimum = 0.02) => {
  const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? [];
  const out = [];
  let i = 0;
  let at = [0, 0];
  let start = [0, 0];
  let sub = -1;
  let command = "";
  const take = () => Number(tokens[i++]);
  const line = (to) => {
    if (Math.hypot(to[0] - at[0], to[1] - at[1]) > minimum) out.push({ sub, a: at, b: to });
    at = to;
  };
  while (i < tokens.length) {
    if (/^[A-Za-z]$/.test(tokens[i])) {
      command = tokens[i];
      i += 1;
      if (command.toLowerCase() === "z") {
        line(start);
        continue;
      }
    }
    const rel = command === command.toLowerCase();
    const [ox, oy] = rel ? at : [0, 0];
    const k = command.toLowerCase();
    if (k === "m") {
      at = [ox + take(), oy + take()];
      start = at;
      sub += 1;
      command = rel ? "l" : "L";
    } else if (k === "l") line([ox + take(), oy + take()]);
    else if (k === "h") line([ox + take(), at[1]]);
    else if (k === "v") line([at[0], oy + take()]);
    else if (k === "c") {
      const via = [[ox + take(), oy + take()], [ox + take(), oy + take()]];
      const to = [ox + take(), oy + take()];
      out.push({ sub, a: at, b: to, via });
      at = to;
    } else if (k === "a") {
      let r = take();
      take();
      take();
      const large = take();
      const sweep = take();
      const to = [ox + take(), oy + take()];
      const chord = Math.hypot(to[0] - at[0], to[1] - at[1]);
      if (chord === 0 || chord < minimum) continue;
      r = Math.max(r, chord / 2);
      const u = [(at[1] - to[1]) / chord, (to[0] - at[0]) / chord];
      const h = Math.sqrt(Math.max(0, r * r - chord * chord / 4)) * (large === sweep ? -1 : 1);
      const c = [(at[0] + to[0]) / 2 + h * u[0], (at[1] + to[1]) / 2 + h * u[1]];
      const a0 = Math.atan2(at[1] - c[1], at[0] - c[0]);
      const span = ((Math.atan2(to[1] - c[1], to[0] - c[0]) - a0) * (sweep === 1 ? 1 : -1) % TAU + TAU) % TAU;
      out.push({ sub, a: at, b: to, c, r, a0, da: sweep === 1 ? span : -span });
      at = to;
    } else throw new Error(`edgesOf: ${command} is not a move, a line, an arc or a curve`);
  }
  return out;
};
var pointAt = (e, t) => {
  if (e.c !== void 0) return [e.c[0] + e.r * Math.cos(e.a0 + e.da * t), e.c[1] + e.r * Math.sin(e.a0 + e.da * t)];
  if (e.via === void 0) return [e.a[0] + (e.b[0] - e.a[0]) * t, e.a[1] + (e.b[1] - e.a[1]) * t];
  const s = 1 - t;
  const w = [s * s * s, 3 * s * s * t, 3 * s * t * t, t * t * t];
  return [0, 1].map((x) => w[0] * e.a[x] + w[1] * e.via[0][x] + w[2] * e.via[1][x] + w[3] * e.b[x]);
};

// src/render.ts
var VIEW_BOX = "0 0 200 200";
var shapeAttributes = (shape) => shape.kind === "stroke" ? `fill="none" stroke="currentColor" stroke-width="${shape.width}"${shape.cap === "butt" ? ' stroke-linecap="butt"' : ""}` : shape.rule === "evenodd" ? 'fill-rule="evenodd"' : "";
var pathOf = (shape, extra = "") => {
  const attributes = [shapeAttributes(shape), extra].filter(Boolean).join(" ");
  return `<path${attributes === "" ? "" : ` ${attributes}`} d="${shape.d}"/>`;
};
var outlineOf = (shape, weight = ".6", d = shape.d) => shape.kind === "stroke" ? pathOf(shape) : d === "" ? "" : `<path fill="none" stroke="currentColor" stroke-width="${weight}" d="${d}"/>`;
var whiteSteps = (shapes, run) => run.flatMap((index) => shapes[index].white?.map((_, line) => ({ op: "white", shape: index, line })) ?? []);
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
var placeKey = (shape) => `${shape.part} ${shape.turn} ${shape.flip === true}`;

// src/svg.ts
var escapeText = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// src/version.ts
var VERSION = "1.17.0";

// src/export.ts
var channel = String.raw`(?:\d+(?:\.\d*)?|\.\d+)%?`;
var rgb = new RegExp(String.raw`^rgba?\(\s*(?:${channel}(?:\s*,\s*${channel}){2,3}|${channel}(?:\s+${channel}){2}(?:\s*/\s*${channel})?)\s*\)$`, "i");
var hex = /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;
var colour = (value) => {
  if (typeof value !== "string" || !hex.test(value) && !rgb.test(value)) {
    throw new TypeError("Export colours must be hex or rgb colours");
  }
  return value;
};
var inRange = (value, min, max, name) => {
  if (!Number.isFinite(value) || value < min || value > max) throw new RangeError(`${name} must be between ${min} and ${max}`);
  return value;
};
var croppedBox = (shapes, fill, padding, disc) => {
  const box = [Infinity, Infinity, -Infinity, -Infinity];
  const mark = (x2, y2, stroke) => {
    box[0] = Math.min(box[0], x2 - stroke);
    box[1] = Math.min(box[1], y2 - stroke);
    box[2] = Math.max(box[2], x2 + stroke);
    box[3] = Math.max(box[3], y2 + stroke);
  };
  for (const shape of shapes) {
    const stroke = shape.kind === "stroke" ? (shape.width ?? 0) / 2 : fill ? 0 : 0.3;
    for (const edge of edgesOf(shape.d, 0)) {
      mark(...edge.a, stroke);
      mark(...edge.b, stroke);
      if (edge.c !== void 0) {
        const { c, r = 0, a0 = 0, da = 0 } = edge;
        for (const angle of [-Math.PI / 2, 0, Math.PI / 2, Math.PI]) {
          const turn = ((angle - a0) * Math.sign(da) + TAU) % TAU;
          if (turn < Math.abs(da)) mark(c[0] + r * Math.cos(angle), c[1] + r * Math.sin(angle), stroke);
        }
      }
      if (edge.via === void 0) continue;
      for (const axis of [0, 1]) {
        const [p0, p1, p2, p3] = [edge.a[axis], edge.via[0][axis], edge.via[1][axis], edge.b[axis]];
        const a = p3 - 3 * p2 + 3 * p1 - p0;
        const b = 2 * (p2 - 2 * p1 + p0);
        const c = p1 - p0;
        const root = Math.sqrt(b * b - 4 * a * c);
        const times = Math.abs(a) < 1e-10 ? [-c / b] : [(-b + root) / (2 * a), (-b - root) / (2 * a)];
        for (const t of times) if (t > 0 && t < 1) mark(...pointAt(edge, t), stroke);
      }
    }
  }
  if (disc !== void 0) mark(100, 100, disc);
  if (!box.every(Number.isFinite)) throw new RangeError("The selection has no artwork to crop");
  const span = Math.max(box[2] - box[0], box[3] - box[1]) + 2 * padding;
  const x = Math.floor((box[0] + box[2] - span) / 2 * 1e3) / 1e3;
  const y = Math.floor((box[1] + box[3] - span) / 2 * 1e3) / 1e3;
  const size = Math.ceil(Math.max(box[2] + padding - x, box[3] + padding - y) * 1e3) / 1e3;
  return [x, y, size, size];
};
async function exportCrestSvg(id, options = {}) {
  const record = manifest(id);
  if (record === null) return null;
  const { drawing, part, firstUnit, ring, reversed, discRadius, discColor, fill = true, crop, language, millimeters } = options;
  const [construction, description] = drawing === void 0 ? await Promise.all([crestSteps(record.id), crestConstruction(record.id)]) : [{ guides: [], shapes: [...drawing.shapes], steps: firstUnit ? stepsOf([], drawing.shapes) : [] }, drawing.description];
  if (construction === null || description === null) throw new Error("The crest's construction is missing");
  const revision = inRange(drawing?.revision ?? record.revision, 1, record.revision, "revision");
  if (!Number.isInteger(revision)) throw new RangeError("revision must be an integer");
  const ink = colour(options.color ?? "#000000");
  const paper = options.background === void 0 ? void 0 : colour(options.background);
  const padding = inRange(options.padding ?? 4, 0, 200, "padding");
  const disc = reversed && discRadius !== void 0 ? inRange(discRadius, 1e-3, 100, "discRadius") : void 0;
  const mm = millimeters === void 0 ? void 0 : inRange(millimeters, 1e-3, 1e4, "millimeters");
  const removable = record.frame.startsWith("ring-") && construction.shapes.some((shape) => shape.part !== "frame");
  let shapes = construction.shapes;
  if (part !== void 0) {
    shapes = shapes.filter((shape) => shape.part === part);
    if (firstUnit) {
      const { isolated } = await import("./animate.js");
      const view = isolated(construction, part, "count");
      const selected = new Set(view.steps.slice(0, (view.rest ?? -1) + 1).flatMap((step) => step.op === "draw" || step.op === "turn" ? step.shapes : []));
      if (selected.size > 0) shapes = construction.shapes.filter((_, index) => selected.has(index));
    }
  } else if (ring === false && removable) shapes = shapes.filter((shape) => shape.part !== "frame");
  if (shapes.length === 0) throw new RangeError("The selected part has no artwork");
  const box = crop === "ink" ? croppedBox(shapes, fill, padding, disc) : [0, 0, 200, 200];
  const [x, y, width, height] = box;
  const label = ({ en, ja }) => escapeText(language === "ja" ? `${ja} · ${en}` : `${en} · ${ja}`);
  const dimensions = mm === void 0 ? "" : ` width="${mm}mm" height="${mm}mm"`;
  const ground = reversed && disc === void 0 ? ink : paper;
  const position = x === 0 && y === 0 ? "" : `x="${x}" y="${y}" `;
  const rect = ground === void 0 ? "" : `<rect ${position}width="${width}" height="${height}" fill="${ground}"/>`;
  const circle = disc === void 0 ? "" : `<circle cx="100" cy="100" r="${disc}" fill="${ink}"/>`;
  const metadata = `<title>${label(record.name)}</title><desc>${label(description)}</desc>`;
  const foreground = reversed ? disc !== void 0 && discColor !== void 0 ? colour(discColor) : paper ?? "#ffffff" : ink;
  const svg = staticSvg({ guides: [], shapes }, { fill }).replaceAll("currentColor", foreground).replace(`viewBox="${VIEW_BOX}"`, `viewBox="${box.join(" ")}"${dimensions}`).replace("<svg ", '<svg role="img" ').replace(">", `>${metadata}${rect}${circle}`);
  const detail = part !== void 0 ? `-${part}${firstUnit ? "-unit" : ""}` : ring === false && removable ? "-no-ring" : "";
  return { id: record.id, revision, version: VERSION, filename: `${record.id}${detail}-r${revision}-v${VERSION}.svg`, data: svg };
}
async function exportCrestPng(id, pixels, options = {}) {
  if (!Number.isInteger(pixels)) throw new RangeError("pixels must be an integer");
  inRange(pixels, 1, 4096, "pixels");
  const svg = await exportCrestSvg(id, { ...options, millimeters: void 0 });
  if (svg === null) return null;
  const image = new Image();
  const sized = svg.data.replace("<svg ", `<svg width="${pixels}" height="${pixels}" `);
  const url = URL.createObjectURL(new Blob([sized], { type: "image/svg+xml" }));
  try {
    await new Promise((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("The SVG could not be loaded"));
      image.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = pixels;
    const context = canvas.getContext("2d");
    if (context === null) throw new Error("A canvas is required to export PNG");
    context.drawImage(image, 0, 0, pixels, pixels);
    const data = await new Promise((resolve, reject) => {
      canvas.toBlob((blob) => blob === null ? reject(new Error("The PNG could not be encoded")) : resolve(blob), "image/png");
    });
    return { ...svg, filename: svg.filename.replace(/\.svg$/, `-${pixels}px.png`), data };
  } finally {
    URL.revokeObjectURL(url);
  }
}
export {
  exportCrestPng,
  exportCrestSvg
};
