const RUNTIME_PI = 3.1415927;
const RAD$4 = RUNTIME_PI / 180;
const RUNTIME_DEG = 180 / RUNTIME_PI;
const COLLAPSED_X_AXIS_SQ = 1e-5 * 1e-5;
const RUNTIME_ARITHMETIC = {
  radiansPerDegree: RAD$4,
  degreesOf: (radians) => radians * RUNTIME_DEG,
  rotationOnlyFrame: false
};
function frame(rotation, shearX, shearY, scaleX, scaleY, rad = RAD$4) {
  const xAngle = (rotation + shearX) * rad;
  const yAngle = (rotation + 90 + shearY) * rad;
  return [Math.cos(xAngle) * scaleX, Math.cos(yAngle) * scaleY, Math.sin(xAngle) * scaleX, Math.sin(yAngle) * scaleY];
}
function localFrame(arithmetic, rotation, shearX, shearY, scaleX, scaleY) {
  const rad = arithmetic.radiansPerDegree;
  if (arithmetic.rotationOnlyFrame && scaleX === 1 && scaleY === 1 && shearX === 0 && shearY === 0) {
    const cos = Math.cos(rotation * rad);
    const sin = Math.sin(rotation * rad);
    return [cos, -sin, sin, cos];
  }
  return frame(rotation, shearX, shearY, scaleX, scaleY, rad);
}
function times(p, q) {
  return [p[0] * q[0] + p[1] * q[2], p[0] * q[1] + p[1] * q[3], p[2] * q[0] + p[3] * q[2], p[2] * q[1] + p[3] * q[3]];
}
function noScaleDirection(p, rotation, rad = RAD$4) {
  const r = rotation * rad;
  const cos = Math.cos(r);
  const sin = Math.sin(r);
  const ux = p[0] * cos + p[1] * sin;
  const uy = p[2] * cos + p[3] * sin;
  const inverse = 1 / Math.sqrt(ux * ux + uy * uy);
  return [ux * inverse, uy * inverse];
}
function modeMatrix(mode, parent, bone2, arithmetic = RUNTIME_ARITHMETIC) {
  const rotation = bone2.rotation ?? 0;
  const shearX = bone2.shearX ?? 0;
  const shearY = bone2.shearY ?? 0;
  const scaleX = bone2.scaleX ?? 1;
  const scaleY = bone2.scaleY ?? 1;
  const rad = arithmetic.radiansPerDegree;
  const p = [parent.a, parent.b, parent.c, parent.d];
  switch (mode) {
    case "normal":
      return times(p, localFrame(arithmetic, rotation, shearX, shearY, scaleX, scaleY));
    case "onlyTranslation":
      return localFrame(arithmetic, rotation, shearX, shearY, scaleX, scaleY);
    case "noRotationOrReflection": {
      const xLengthSq = p[0] * p[0] + p[2] * p[2];
      let conformal;
      let r;
      if (xLengthSq > COLLAPSED_X_AXIS_SQ) {
        const k = Math.abs(p[0] * p[3] - p[1] * p[2]) / xLengthSq;
        conformal = [p[0], -p[2] * k, p[2], p[0] * k];
        r = rotation - arithmetic.degreesOf(Math.atan2(p[2], p[0]));
      } else {
        conformal = [0, -p[1], 0, p[3]];
        r = rotation - 90 + arithmetic.degreesOf(Math.atan2(p[3], p[1]));
      }
      const xAngle = (r + shearX) * rad;
      const yAngle = (r + shearY + 90) * rad;
      return times(conformal, [Math.cos(xAngle) * scaleX, Math.cos(yAngle) * scaleY, Math.sin(xAngle) * scaleX, Math.sin(yAngle) * scaleY]);
    }
    case "noScale":
    case "noScaleOrReflection": {
      const [ux, uy] = noScaleDirection(p, rotation, rad);
      const flip = mode === "noScale" && p[0] * p[3] - p[1] * p[2] < 0 ? -1 : 1;
      const turned = [ux, -uy * flip, uy, ux * flip];
      return times(turned, frame(0, shearX, shearY, scaleX, scaleY, rad));
    }
  }
}
function modeOf$1(bone2) {
  const stated = bone2.inheritMode;
  if (stated === void 0) return "normal";
  const folded = stated.length === 0 ? stated : stated[0].toLowerCase() + stated.slice(1);
  if (folded === "normal" || folded === "onlyTranslation" || folded === "noRotationOrReflection" || folded === "noScale" || folded === "noScaleOrReflection") return folded;
  throw new Error(`bone "${bone2.name}": inheritMode ${JSON.stringify(stated)} is no mode (readModel refuses it first)`);
}
function worldTransforms(bones, active = null, inherit = modeMatrix, arithmetic = RUNTIME_ARITHMETIC) {
  const out = /* @__PURE__ */ new Map();
  for (const bone2 of bones) {
    if (active !== null && !active.has(bone2.name)) {
      out.set(bone2.name, { a: 0, b: 0, c: 0, d: 0, worldX: 0, worldY: 0 });
      continue;
    }
    const x = bone2.x ?? 0;
    const y = bone2.y ?? 0;
    if (bone2.parent === void 0) {
      const [a2, b2, c2, d2] = localFrame(arithmetic, bone2.rotation ?? 0, bone2.shearX ?? 0, bone2.shearY ?? 0, bone2.scaleX ?? 1, bone2.scaleY ?? 1);
      out.set(bone2.name, { a: a2, b: b2, c: c2, d: d2, worldX: x, worldY: y });
      continue;
    }
    const parent = out.get(bone2.parent);
    if (parent === void 0) throw new Error(`bone "${bone2.name}": parent "${bone2.parent}" is not posed before it`);
    const [a, b, c, d] = inherit(modeOf$1(bone2), parent, bone2, arithmetic);
    out.set(bone2.name, { a, b, c, d, worldX: parent.a * x + parent.b * y + parent.worldX, worldY: parent.c * x + parent.d * y + parent.worldY });
  }
  return out;
}
const CORE_ALL_SKINS = "all";
const CORE_DEFAULT_SKIN = "default";
function appliedSkins(doc) {
  if (doc.skin === null) return [];
  return doc.skin === CORE_ALL_SKINS ? doc.skins : doc.skins.filter((k) => k.name === doc.skin);
}
function lookupSkins(doc) {
  if (doc.skin === CORE_ALL_SKINS) return doc.skins;
  const named = doc.skin === null ? void 0 : doc.skins.find((k) => k.name === doc.skin);
  const fallback = doc.skin === CORE_DEFAULT_SKIN ? void 0 : doc.skins.find((k) => k.name === CORE_DEFAULT_SKIN);
  return [named, fallback].filter((k) => k !== void 0);
}
function fillingSkins(doc, slot, placeholder) {
  if (doc.skin === CORE_ALL_SKINS) return doc.skins.filter((k) => k.attachments[slot]?.[placeholder] !== void 0).map((k) => k.name);
  const first = lookupSkins(doc).find((k) => k.attachments[slot]?.[placeholder] !== void 0);
  return first === void 0 ? [] : [first.name];
}
const slotTimelinesApply = (_doc, slot, active) => active.has(slot.bone);
function listedByAppliedSkin(doc, kind, name) {
  return appliedSkins(doc).some((k) => k.constraints[kind].includes(name));
}
const DEFORM_CURVE_END = 0.99999999;
const SEQUENCE_MODES = ["hold", "once", "loop", "pingpong", "onceReverse", "loopReverse", "pingpongReverse"];
const SEQUENCE_EPSILON = 1e-5;
const isRecord$a = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
const finite$3 = (v) => typeof v === "number" && Number.isFinite(v);
function deformLength(vertices) {
  return vertices.weighted ? 2 * vertices.bindings.reduce((n, b) => n + b.length, 0) : vertices.xy.length;
}
function keyTimes(list, at, problems) {
  let last = -Infinity;
  list.forEach((k, i) => {
    if (!isRecord$a(k)) return;
    const t = k.time;
    if (!finite$3(t) || t < 0) problems.push(`${at}[${i}]: time is ${JSON.stringify(t)}, not a finite time at or after 0`);
    else if (t <= last) problems.push(`${at}[${i}]: time ${t} is not after the key before it — the writer refuses key times that do not strictly increase`);
    if (finite$3(t)) last = Math.max(last, t);
  });
}
function readDeformKeys(value, at, vertices, problems) {
  if (!Array.isArray(value) || value.length === 0) {
    problems.push(`${at}: keys is not a non-empty list`);
    return [];
  }
  keyTimes(value, at, problems);
  const length = deformLength(vertices);
  const out = [];
  value.forEach((k, i) => {
    const kat = `${at}[${i}]`;
    if (!isRecord$a(k)) {
      problems.push(`${kat} is not an object`);
      return;
    }
    for (const key of Object.keys(k)) if (!["time", "offset", "vertices", "curve"].includes(key)) problems.push(`${kat}: field "${key}" is not one a deform key carries; it carries [time, offset, vertices, curve]`);
    const run = k.vertices;
    let vertexRun = [];
    if (run !== void 0) {
      if (!Array.isArray(run) || run.length === 0 || !run.every(finite$3)) problems.push(`${kat}: vertices is not a non-empty list of finite numbers (omit it for the setup geometry)`);
      else vertexRun = run;
    }
    let offset = 0;
    if (k.offset !== void 0) {
      if (run === void 0) problems.push(`${kat}: offset ${JSON.stringify(k.offset)} with no vertices — a key with no run is the setup geometry, and the writer states no start for it`);
      else if (typeof k.offset !== "number" || !Number.isInteger(k.offset) || k.offset < 0) problems.push(`${kat}: offset is ${JSON.stringify(k.offset)}, not a whole index at or after 0`);
      else offset = k.offset;
    }
    if (offset + vertexRun.length > length) problems.push(`${kat}: the run starts at ${offset} and is ${vertexRun.length} long, past the ${length} numbers of the attachment's deform array`);
    let curve = "linear";
    if (k.curve !== void 0) {
      if (i === value.length - 1) problems.push(`${kat}: the last key carries a curve, which eases to no key — the writer refuses it`);
      else if (k.curve === "stepped") curve = "stepped";
      else if (Array.isArray(k.curve) && k.curve.length === 4 && k.curve.every(finite$3)) curve = k.curve;
      else problems.push(`${kat}: curve is ${JSON.stringify(k.curve)}, not "stepped" nor 4 finite numbers (a deform key's curve is one channel)`);
    }
    const time = finite$3(k.time) ? k.time : 0;
    out.push({ time: Math.fround(time), stated: time, curve, offset, vertices: vertexRun });
  });
  return out;
}
function readSequenceKeys(value, at, count, problems) {
  if (!Array.isArray(value) || value.length === 0) {
    problems.push(`${at}: keys is not a non-empty list`);
    return [];
  }
  keyTimes(value, at, problems);
  const out = [];
  value.forEach((k, i) => {
    const kat = `${at}[${i}]`;
    if (!isRecord$a(k)) {
      problems.push(`${kat} is not an object`);
      return;
    }
    for (const key of Object.keys(k)) if (!["time", "mode", "index", "delay"].includes(key)) problems.push(`${kat}: field "${key}" is not one a sequence key carries; it carries [time, mode, index, delay]`);
    let mode = "hold";
    if (k.mode !== void 0) {
      const m = SEQUENCE_MODES.find((x) => x === k.mode);
      if (m === void 0) problems.push(`${kat}: mode is ${JSON.stringify(k.mode)}, none of ${SEQUENCE_MODES.join(", ")}`);
      else mode = m;
    }
    let index = 0;
    if (k.index !== void 0) {
      if (typeof k.index !== "number" || !Number.isInteger(k.index) || k.index < 0 || k.index >= count) problems.push(`${kat}: index is ${JSON.stringify(k.index)}, not a frame of the series' ${count} — the writer refuses an index past the last frame`);
      else index = k.index;
    }
    let delay = out.length === 0 ? 0 : out[out.length - 1].delay;
    if (k.delay !== void 0) {
      if (!finite$3(k.delay) || k.delay < 0) problems.push(`${kat}: delay is ${JSON.stringify(k.delay)}, not a finite number of seconds at or above 0`);
      else delay = Math.fround(k.delay);
    }
    out.push({ time: Math.fround(finite$3(k.time) ? k.time : 0), mode, index, delay });
  });
  return out;
}
function readAttachmentTimelines(value, label, skins, problems) {
  const out = [];
  const where = `${label}.attachments`;
  if (!Array.isArray(value)) {
    problems.push(`${where} is not a list`);
    return out;
  }
  value.forEach((skinEntry, i) => {
    const sat = `${where}[${i}]`;
    if (!isRecord$a(skinEntry) || typeof skinEntry.name !== "string") {
      problems.push(`${sat} names no skin`);
      return;
    }
    const skin = skins.find((k) => k.name === skinEntry.name);
    if (skin === void 0) problems.push(`${sat}: "${skinEntry.name}" is not a skin of this document`);
    if (!Array.isArray(skinEntry.slots)) {
      problems.push(`${sat}: slots is not a list`);
      return;
    }
    skinEntry.slots.forEach((slotEntry, j) => {
      const lat = `${sat}.slots[${j}]`;
      if (!isRecord$a(slotEntry) || typeof slotEntry.name !== "string") {
        problems.push(`${lat} names no slot`);
        return;
      }
      if (!Array.isArray(slotEntry.attachments)) {
        problems.push(`${lat}: attachments is not a list`);
        return;
      }
      const slot = slotEntry.name;
      slotEntry.attachments.forEach((attEntry, m) => {
        const aat = `${lat}.attachments[${m}]`;
        if (!isRecord$a(attEntry) || typeof attEntry.name !== "string") {
          problems.push(`${aat} names no attachment`);
          return;
        }
        for (const key of Object.keys(attEntry)) if (!["name", "deform", "sequence"].includes(key)) problems.push(`${aat}: field "${key}" is not one this reader knows; it reads [name, deform, sequence]`);
        const record2 = skin?.attachments[slot]?.[attEntry.name];
        const label2 = `${aat} "${skinEntry.name}/${slot}/${attEntry.name}"`;
        if (skin !== void 0 && record2 === void 0) problems.push(`${label2}: skin "${skin.name}" files no attachment "${attEntry.name}" under slot "${slot}"`);
        const timeline = { skin: skinEntry.name, slot, attachment: attEntry.name, deform: null, sequence: null };
        if (attEntry.deform !== void 0 && record2 !== void 0) {
          const g = record2.geometry;
          if (g === void 0 || g.kind !== "mesh" && g.kind !== "clipping" && g.kind !== "boundingbox" && g.kind !== "path") problems.push(`${label2}: a deform keys the vertices of a mesh, bounding box, clipping or path attachment, and this one is a ${record2.kind}`);
          else timeline.deform = readDeformKeys(attEntry.deform, `${label2}.deform`, g.vertices, problems);
        }
        if (attEntry.sequence !== void 0 && record2 !== void 0) {
          const count = record2.sequenceCount;
          if (count === void 0) problems.push(`${label2}: a sequence timeline steps a series, and this ${record2.kind} carries no sequence`);
          else timeline.sequence = readSequenceKeys(attEntry.sequence, `${label2}.sequence`, count, problems);
        }
        if (attEntry.deform === void 0 && attEntry.sequence === void 0) problems.push(`${label2}: carries neither a deform nor a sequence timeline`);
        out.push(timeline);
      });
    });
  });
  return out;
}
function heldArray(vertices, key) {
  const out = setupArray(vertices);
  key.vertices.forEach((v, i) => {
    const at = key.offset + i;
    out[at] = vertices.weighted ? Math.fround(v) : Math.fround(out[at] + Math.fround(v));
  });
  return out;
}
function setupArray(vertices) {
  return vertices.weighted ? new Array(deformLength(vertices)).fill(0) : vertices.xy.map((v) => Math.fround(v));
}
function deformPercent(a, b, t) {
  if (a.curve === "stepped") return 0;
  if (a.curve === "linear") return (t - a.time) / (b.time - a.time);
  const c = a.curve;
  const inner = bezierPolyline(a.stated, 0, c[0], c[1], c[2], c[3], b.stated, DEFORM_CURVE_END);
  const points = [a.time, 0, ...inner, b.time, 1];
  let i = 2;
  while (i < points.length - 2 && points[i] < t) i += 2;
  const [x0, y0, x1, y1] = [points[i - 2], points[i - 1], points[i], points[i + 1]];
  if (i === 2) return y1 * (t - x0) / (x1 - x0);
  if (i === points.length - 2) return y0 + (1 - y0) * (t - x0) / (x1 - x0);
  return y0 + (t - x0) / (x1 - x0) * (y1 - y0);
}
function deformAt(vertices, keys, t) {
  const i = keyIndexAt(keys, t);
  if (i < 0) return null;
  const a = keys[i];
  const held = heldArray(vertices, a);
  const b = keys[i + 1];
  if (b === void 0 || a.curve === "stepped") return held;
  const next = heldArray(vertices, b);
  const p = deformPercent(a, b, t);
  return held.map((v, k) => v + (next[k] - v) * p);
}
function blendDeform(vertices, current, target, alpha, additive) {
  const setup = setupArray(vertices);
  const from = current ?? setup;
  if (!additive && alpha === 1) return [...target];
  if (additive && alpha === 1 && current === null) return [...target];
  return from.map((c, k) => additive ? c + (target[k] - setup[k]) * alpha : c + (target[k] - c) * alpha);
}
function deformedVertices(vertices, deform) {
  if (!vertices.weighted) return { weighted: false, xy: [...deform] };
  let k = 0;
  return {
    weighted: true,
    bindings: vertices.bindings.map((influences) => influences.map((b) => {
      const x = Math.fround(b.x) + deform[k];
      const y = Math.fround(b.y) + deform[k + 1];
      k += 2;
      return { ...b, x, y };
    }))
  };
}
function sequenceFrameAt(keys, count, t) {
  const i = keyIndexAt(keys, t);
  if (i < 0) return null;
  const k = keys[i];
  let n = k.index;
  if (k.mode !== "hold" && k.delay > 0) n += Math.floor((t - k.time) / k.delay + SEQUENCE_EPSILON);
  const reverse = k.mode.endsWith("Reverse");
  const base = reverse ? k.mode.slice(0, -"Reverse".length) : k.mode;
  let f;
  if (base === "hold" || base === "once") f = Math.min(n, count - 1);
  else if (base === "loop") f = n % count;
  else {
    const period = 2 * (count - 1);
    f = period === 0 ? 0 : n % period;
    if (f >= count) f = period - f;
  }
  return reverse ? count - 1 - f : f;
}
function timelineIdentity(slot, shown) {
  const g = shown.record.geometry;
  if (g?.kind === "linkedmesh") return shown.record.timelines === true ? `${g.skin}/${g.slot}/${g.source}` : null;
  return `${shown.skin}/${slot}/${shown.placeholder}`;
}
const nameOf = (a) => `${a.skin}/${a.slot}/${a.attachment}`;
const identitiesOfView = /* @__PURE__ */ new WeakMap();
function readIdentity(doc, resolve, slot, placeholder) {
  const s = resolve(doc, { ...slot, setup: placeholder });
  if (s === null || "conflict" in s || s.record.geometry === void 0) return null;
  const g = s.record.geometry;
  const source = g.kind === "linkedmesh" ? doc.skins.find((k) => k.name === g.skin)?.attachments[g.slot]?.[g.source] : s.record;
  const sg = source?.geometry;
  return Object.freeze({
    entry: Object.freeze({ slot: slot.name, bone: slot.bone, name: shownRow(s).name, placeholder: s.placeholder, skin: s.skin, geometry: g }),
    identity: timelineIdentity(slot.name, s),
    vertices: sg !== void 0 && sg.kind !== "region" && sg.kind !== "linkedmesh" ? sg.vertices : null,
    count: source?.sequenceCount,
    fillers: Object.freeze(fillingSkins(doc, slot.name, s.placeholder).map((k) => `"${k}"`))
  });
}
function identityOf(doc, resolve, slot, placeholder) {
  if (placeholder === null) return null;
  if (resolve !== shownAttachment) return readIdentity(doc, resolve, slot, placeholder);
  let slots = identitiesOfView.get(doc);
  if (slots === void 0) identitiesOfView.set(doc, slots = /* @__PURE__ */ new Map());
  let placeholders = slots.get(slot.name);
  if (placeholders === void 0) slots.set(slot.name, placeholders = /* @__PURE__ */ new Map());
  if (placeholders.has(placeholder)) return placeholders.get(placeholder);
  const identity = readIdentity(doc, resolve, slot, placeholder);
  placeholders.set(placeholder, identity);
  return identity;
}
const attachmentsByIdentity = /* @__PURE__ */ new WeakMap();
const switchesBySlot = /* @__PURE__ */ new WeakMap();
function matchingAttachments(timelines, identity) {
  let index = attachmentsByIdentity.get(timelines);
  if (index === void 0) {
    const rows = /* @__PURE__ */ new Map();
    for (const a of timelines) {
      const name = nameOf(a);
      const found = rows.get(name);
      if (found === void 0) rows.set(name, [a]);
      else found.push(a);
    }
    attachmentsByIdentity.set(timelines, index = rows);
  }
  return index.get(identity);
}
function slotSwitches(slots, slot) {
  let index = switchesBySlot.get(slots);
  if (index === void 0) {
    const rows = /* @__PURE__ */ new Map();
    for (const target of slots) {
      for (const tl of target.timelines) {
        if (tl.kind !== "attachment" || tl.keys === void 0) continue;
        const found = rows.get(target.name);
        if (found === void 0) rows.set(target.name, [tl.keys]);
        else found.push(tl.keys);
      }
    }
    switchesBySlot.set(slots, index = rows);
  }
  return index.get(slot);
}
function applyAttachment(now, values2, timelines, t, blend, evalDeform, blendOf2, evalFrame) {
  if (now === null || now.identity === null) return values2;
  const matching = matchingAttachments(timelines, now.identity);
  if (matching === void 0) return values2;
  values2 ??= { deform: null, frame: null, seen: [] };
  if (!values2.seen.includes(now.identity)) values2.seen.push(now.identity);
  for (const a of matching) {
    if (a.deform !== null && now.vertices !== null) {
      const target = evalDeform(now.vertices, a.deform, t);
      if (target !== null) values2.deform = blend === null ? target : blendOf2(now.vertices, values2.deform, target, blend.alpha, blend.additive);
    }
    if (a.sequence !== null && now.count !== void 0) {
      const f = evalFrame(a.sequence, now.count, t);
      if (f !== null) values2.frame = f;
    }
  }
  return values2;
}
function attachmentStates(doc, resolve, placeholders, sample, sliders, plant = {}, mixed) {
  const evalDeform = plant.deform ?? deformAt;
  const blendOf2 = plant.deformBlend ?? blendDeform;
  const evalFrame = plant.sequence ?? sequenceFrameAt;
  const shown = [];
  const why = [];
  const active = activeBones(doc);
  const gate = plant.slotTimelines ?? slotTimelinesApply;
  for (const slot of doc.slots) {
    const live = gate(doc, slot, active);
    let placeholder = placeholders.get(slot.name) ?? null;
    const base = live ? mixed?.get(slot.name) : void 0;
    let values2 = base === void 0 || base.deform === null && base.seen.length === 0 ? null : { deform: base.deform, frame: null, seen: [...base.seen] };
    let now = identityOf(doc, resolve, slot, placeholder);
    if (sample !== null && live) values2 = applyAttachment(now, values2, sample.timelines.attachments, sample.t, null, evalDeform, blendOf2, evalFrame);
    if (live) for (const app of sliders) {
      const switches = slotSwitches(app.timelines.slots, slot.name);
      if (switches !== void 0) for (const keys of switches) {
        const i = keyIndexAt(keys, app.at);
        if (i < 0) continue;
        const next = keys[i].name ?? null;
        if (next !== placeholder) {
          if (values2 !== null) {
            values2.deform = null;
            values2.frame = null;
          }
          placeholder = next;
          now = identityOf(doc, resolve, slot, placeholder);
        }
      }
      values2 = applyAttachment(now, values2, app.timelines.attachments, app.at, app, evalDeform, blendOf2, evalFrame);
    }
    if (now === null) continue;
    const entry = values2 === null || values2.deform === null && values2.frame === null ? now.entry : { ...now.entry };
    shown.push(entry);
    if (values2 !== null && values2.seen.length > 0 && now.fillers.length > 1) {
      why.push(`slot "${slot.name}" shows placeholder "${now.entry.placeholder}", which skins ${now.fillers.join(", ")} fill, and ${values2.seen.map((x) => `"${x}"`).join(", ")} key(s) it — which record --skin all shows, and so whether the timeline moves it, is the Spine file's skin order, not the model's`);
      continue;
    }
    if (values2 !== null) {
      if (values2.deform !== null) entry.deform = values2.deform;
      if (values2.frame !== null) entry.frame = values2.frame;
    }
  }
  return { shown, why };
}
const isRecord$9 = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
function readDrawOrderKeys(value, label, slots, problems) {
  const where = `${label}.drawOrder`;
  if (!Array.isArray(value)) {
    problems.push(`${where} is not a list`);
    return [];
  }
  const indexOf = new Map(slots.map((s, i) => [s.name, i]));
  const out = [];
  let last = -Infinity;
  value.forEach((k, i) => {
    const at = `${where}[${i}]`;
    if (!isRecord$9(k)) {
      problems.push(`${at} is not an object`);
      return;
    }
    for (const key of Object.keys(k)) if (key !== "time" && key !== "offsets") problems.push(`${at}: field "${key}" is not one a draw-order key carries; it carries [time, offsets]`);
    const t = k.time;
    if (typeof t !== "number" || !Number.isFinite(t) || t < 0) problems.push(`${at}: time is ${JSON.stringify(t)}, not a finite time at or after 0`);
    else if (t <= last) problems.push(`${at}: time ${t} is not after the key before it — the writer refuses key times that do not strictly increase`);
    if (typeof t === "number" && Number.isFinite(t)) last = Math.max(last, t);
    const moves = [];
    if (k.offsets !== void 0) {
      if (!Array.isArray(k.offsets)) problems.push(`${at}: offsets is not a list`);
      else {
        const landed = /* @__PURE__ */ new Map();
        k.offsets.forEach((o, j) => {
          const oat = `${at}.offsets[${j}]`;
          if (!isRecord$9(o) || typeof o.slot !== "string") {
            problems.push(`${oat} names no slot`);
            return;
          }
          const index = indexOf.get(o.slot);
          if (index === void 0) {
            problems.push(`${oat}: "${o.slot}" is not a slot of this document`);
            return;
          }
          if (typeof o.offset !== "number" || !Number.isInteger(o.offset)) {
            problems.push(`${oat}: slot "${o.slot}" offset is ${JSON.stringify(o.offset)}, not a whole number`);
            return;
          }
          if (moves.some((m) => m.slot === index)) problems.push(`${oat}: slot "${o.slot}" is moved twice in one key`);
          const to = index + o.offset;
          if (to < 0 || to >= slots.length) problems.push(`${oat}: slot "${o.slot}" is at ${index} and offset ${o.offset} lands at ${to}, outside the ${slots.length} slots`);
          else if (landed.has(to)) problems.push(`${oat}: slot "${o.slot}" lands at ${to}, where slot "${landed.get(to)}" lands too — two moves on one place leave a slot out of the runtime's order`);
          else landed.set(to, o.slot);
          moves.push({ slot: index, offset: o.offset });
        });
      }
    }
    out.push({ time: Math.fround(typeof t === "number" && Number.isFinite(t) ? t : 0), moves });
  });
  return out;
}
function orderOf(count, moves) {
  const order = new Array(count).fill(-1);
  for (const m of moves) order[m.slot + m.offset] = m.slot;
  const moved = new Set(moves.map((m) => m.slot));
  const rest = Array.from({ length: count }, (_v, i) => i).filter((i) => !moved.has(i));
  let next = 0;
  for (let i = 0; i < count; i++) if (order[i] === -1) order[i] = rest[next++];
  return order;
}
function drawOrderAt(count, keys, t) {
  const i = keyIndexAt(keys, t);
  return i < 0 ? null : orderOf(count, keys[i].moves);
}
const isRecord$8 = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
const EVENT_DEF_FIELDS = ["name", "int", "float", "string", "audio", "volume", "balance"];
const EVENT_KEY_FIELDS = ["time", "name", "int", "float", "string", "volume", "balance"];
function payload(raw, at, problems) {
  const out = {};
  if (raw.int !== void 0) {
    if (typeof raw.int !== "number" || !Number.isInteger(raw.int)) problems.push(`${at}: int is ${JSON.stringify(raw.int)}, not a whole number`);
    else out.int = raw.int;
  }
  if (raw.float !== void 0) {
    if (typeof raw.float !== "number" || !Number.isFinite(raw.float)) problems.push(`${at}: float is ${JSON.stringify(raw.float)}, not a finite number`);
    else out.float = raw.float;
  }
  if (raw.string !== void 0) {
    if (typeof raw.string !== "string") problems.push(`${at}: string is ${JSON.stringify(raw.string)}, not a string`);
    else out.string = raw.string;
  }
  for (const key of ["volume", "balance"]) if (raw[key] !== void 0) {
    if (typeof raw[key] !== "number" || !Number.isFinite(raw[key])) problems.push(`${at}: ${key} is ${JSON.stringify(raw[key])}, not a finite number`);
    else out[key] = raw[key];
  }
  return out;
}
function readEventDefs(value, problems) {
  const out = /* @__PURE__ */ new Map();
  if (!Array.isArray(value)) {
    problems.push("events is not a list");
    return out;
  }
  value.forEach((raw, i) => {
    const at = `events[${i}]`;
    if (!isRecord$8(raw) || typeof raw.name !== "string" || raw.name === "") {
      problems.push(`${at} names no event`);
      return;
    }
    for (const key of Object.keys(raw)) if (!EVENT_DEF_FIELDS.includes(key)) problems.push(`${at} "${raw.name}": field "${key}" is not one this reader knows; it reads [${EVENT_DEF_FIELDS.join(", ")}]`);
    if (raw.audio !== void 0 && typeof raw.audio !== "string") problems.push(`${at} "${raw.name}": audio is ${JSON.stringify(raw.audio)}, not a string`);
    if (out.has(raw.name)) problems.push(`${at}: event "${raw.name}" is declared twice`);
    const p = payload(raw, `${at} "${raw.name}"`, problems);
    out.set(raw.name, { audio: typeof raw.audio === "string" ? raw.audio : "", volume: p.volume ?? 0, balance: p.balance ?? 0, name: raw.name, int: p.int ?? 0, float: p.float ?? 0, string: p.string ?? "" });
  });
  return out;
}
function readEventKeys(value, label, defs, problems) {
  const where = `${label}.events`;
  if (!Array.isArray(value)) {
    problems.push(`${where} is not a list`);
    return [];
  }
  const out = [];
  let last = -Infinity;
  value.forEach((raw, i) => {
    const at = `${where}[${i}]`;
    if (!isRecord$8(raw)) {
      problems.push(`${at} is not an object`);
      return;
    }
    for (const key of Object.keys(raw)) if (!EVENT_KEY_FIELDS.includes(key)) problems.push(`${at}: field "${key}" is not one an event key carries; it carries [${EVENT_KEY_FIELDS.join(", ")}]`);
    const t = raw.time;
    if (typeof t !== "number" || !Number.isFinite(t) || t < 0) problems.push(`${at}: time is ${JSON.stringify(t)}, not a finite time at or after 0`);
    else if (t < last) problems.push(`${at}: time ${t} is before the key before it — the writer refuses event times that go backwards`);
    if (typeof t === "number" && Number.isFinite(t)) last = Math.max(last, t);
    const def = typeof raw.name === "string" ? defs.get(raw.name) : void 0;
    if (def === void 0) {
      problems.push(`${at}: event ${JSON.stringify(raw.name)} is not declared in the document's events`);
      return;
    }
    const p = payload(raw, at, problems);
    out.push({ volume: def.audio ? p.volume ?? def.volume ?? 0 : 0, balance: def.audio ? p.balance ?? def.volume ?? 0 : 0, time: Math.fround(typeof t === "number" && Number.isFinite(t) ? t : 0), name: def.name, int: p.int ?? def.int, float: p.float ?? def.float, string: p.string ?? def.string });
  });
  return out;
}
function eventsFired(keys, last, t, round = gridRound, wrapped = false) {
  const row = (k) => [k.name, round(k.time), k.int, round(k.float), k.string];
  if (wrapped) return [...keys.filter((k) => k.time > last), ...keys.filter((k) => k.time <= t)].map(row);
  return keys.filter((k) => k.time > last && k.time <= t).map(row);
}
function signedArea2(polygon) {
  let a = 0;
  const n = polygon.length / 2;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    a += polygon[2 * i] * polygon[2 * j + 1] - polygon[2 * j] * polygon[2 * i + 1];
  }
  return a;
}
function convexWhy(polygon) {
  const n = polygon.length / 2;
  if (n < 3) return `it has ${n} vertex(es)`;
  let sign = 0;
  for (let i = 0; i < n; i++) {
    const [ax, ay] = [polygon[2 * i], polygon[2 * i + 1]];
    const j = (i + 1) % n;
    const k = (i + 2) % n;
    const cross = (polygon[2 * j] - ax) * (polygon[2 * k + 1] - polygon[2 * j + 1]) - (polygon[2 * j + 1] - ay) * (polygon[2 * k] - polygon[2 * j]);
    if (cross === 0) return `vertices ${i}, ${j} and ${k} are collinear or repeated`;
    const s = Math.sign(cross);
    if (sign === 0) sign = s;
    else if (s !== sign) return `vertex ${j} turns against the others (a reflex vertex)`;
  }
  return null;
}
function clockwise(polygon, reading) {
  const pts = [];
  for (let i = 0; i + 1 < polygon.length; i += 2) pts.push([polygon[i], polygon[i + 1]]);
  if (reading.ownWinding === true) return pts;
  const cw = signedArea2(polygon) > 0 ? pts.reverse() : pts;
  return reading.flippedWinding === true ? cw.reverse() : cw;
}
function intersectFromClipEdge(s, e, p, q) {
  const dx = e[0] - s[0];
  const dy = e[1] - s[1];
  const ex = q[0] - p[0];
  const ey = q[1] - p[1];
  const u = (dx * (s[1] - p[1]) - dy * (s[0] - p[0])) / (ey * dx - ex * dy);
  return [p[0] + u * ex, p[1] + u * ey];
}
function intersect(s, e, p, q) {
  const dx = e[0] - s[0];
  const dy = e[1] - s[1];
  const ex = q[0] - p[0];
  const ey = q[1] - p[1];
  const t = (ex * (s[1] - p[1]) - ey * (s[0] - p[0])) / (ey * dx - ex * dy);
  return [s[0] + t * dx, s[1] + t * dy];
}
function clipTriangle(tri, poly, reading) {
  const cross = reading.fromClipEdge === true ? intersectFromClipEdge : intersect;
  let input = [...tri];
  let cut = false;
  for (let i = 0; i < poly.length && input.length > 0; i++) {
    const p = poly[i];
    const q = poly[(i + 1) % poly.length];
    const inside = (v) => (q[0] - p[0]) * (v[1] - p[1]) - (q[1] - p[1]) * (v[0] - p[0]) < 0;
    const out = [];
    for (let k = 0; k < input.length; k++) {
      const s = input[k];
      const e = input[(k + 1) % input.length];
      const si = inside(s);
      const ei = inside(e);
      if (si) {
        if (ei) out.push(e);
        else {
          out.push(cross(s, e, p, q));
          cut = true;
        }
      } else {
        cut = true;
        if (ei) out.push(cross(s, e, p, q), e);
      }
    }
    input = out;
  }
  return { points: cut || reading.insideRotated === true ? input : [...tri], cut };
}
function clipTriangles(polygon, vertices, triangles, uvs, reading = {}) {
  const poly = clockwise(polygon, reading);
  const f = Math.fround;
  const outV = [];
  const outUv = [];
  const outT = [];
  const sources = [];
  let clipped = false;
  for (let k = 0; k + 2 < triangles.length; k += 3) {
    const idx = [triangles[k], triangles[k + 1], triangles[k + 2]];
    const tri = idx.map((i) => [vertices[2 * i], vertices[2 * i + 1]]);
    const tuv = idx.map((i) => [f(uvs[2 * i]), f(uvs[2 * i + 1])]);
    const { points, cut } = clipTriangle(tri, poly, reading);
    for (let j = 1; j + 1 < points.length; j++) sources.push(k / 3);
    clipped ||= cut;
    if (points.length < 3) continue;
    const [a, b, c] = tri;
    const d0 = b[1] - c[1];
    const d1 = c[0] - b[0];
    const d2 = a[0] - c[0];
    const d4 = c[1] - a[1];
    const det = d0 * d2 + d1 * (a[1] - c[1]);
    const d = 1 / det;
    const weigh = (v) => reading.uvByDivision === true ? v / det : v * d;
    const base = outV.length / 2;
    if (!cut && reading.insideRotated !== true) {
      tri.forEach(([x, y], k2) => {
        outV.push(f(x), f(y));
        outUv.push(tuv[k2][0], tuv[k2][1]);
      });
      for (let j = 1; j + 1 < points.length; j++) outT.push(base, base + j, base + j + 1);
      continue;
    }
    for (const [x, y] of points) {
      const wa = weigh(d0 * (x - c[0]) + d1 * (y - c[1]));
      const wb = weigh(d4 * (x - c[0]) + d2 * (y - c[1]));
      const wc = 1 - wa - wb;
      outV.push(f(x), f(y));
      outUv.push(f(tuv[0][0] * wa + tuv[1][0] * wb + tuv[2][0] * wc), f(tuv[0][1] * wa + tuv[1][1] * wb + tuv[2][1] * wc));
    }
    for (let j = 1; j + 1 < points.length; j++) outT.push(base, base + j, base + j + 1);
  }
  return { clipped, vertices: outV, uvs: outUv, triangles: outT, sources };
}
const REGION_UVS = Object.freeze([0, 1, 0, 0, 1, 0, 1, 1]);
const REGION_TRIANGLES = Object.freeze([0, 1, 2, 2, 3, 0]);
function poseClipped(walk, round, clip = clipTriangles, through = (shape, v, t, uv) => clipThrough(shape, v, t, uv, clip)) {
  const rows = [];
  const refused = [];
  const undrawn = [];
  let active = null;
  for (const step of walk) {
    if (step.kind === "clip") {
      if (active !== null && active.end === step.slot) active = null;
      if (step.active && active === null) {
        const why = step.inverse ? "it is inverse" : convexWhy(step.polygon);
        if (why !== null) refused.push(`slot "${step.slot}" starts clip "${step.attachment}", and ${why}`);
        const shape = { polygon: step.polygon, inverse: step.inverse, convex: step.convex };
        const plan = clipShapeOf(shape);
        if (plan.kind === "refused") undrawn.push(`slot "${step.slot}" starts clip "${step.attachment}", and ${plan.why}`);
        active = { end: step.end, shape };
      }
      continue;
    }
    if (step.kind === "draw" && active !== null) {
      const r = through(active.shape, step.vertices, step.triangles, step.uvs);
      if (r !== null) rows.push([step.slot, step.attachment, r.clipped ? 1 : 0, r.vertices.map(round), r.uvs.map(round), r.triangles]);
    }
    if (active !== null && active.end === step.slot) active = null;
  }
  const drawnWhy = undrawn.length === 0 ? null : `${undrawn.join("; ")} — the runtime's coverage of a polygon that is not simple is its own triangulation's, measured not to be the polygon's area (src/core/clipping.ts)`;
  const drawn = drawnWhy === null ? rows : null;
  if (refused.length > 0) {
    return { rows: null, why: `${refused.join("; ")} — the runtime decomposes such a polygon into convex pieces of its own choosing, or clips the outside of an inverse one, and neither was reproduced from the dump (src/core/clipping.ts)`, drawn, drawnWhy };
  }
  return { rows, why: null, drawn, drawnWhy };
}
function pointsOf(polygon) {
  const pts = [];
  for (let i = 0; i + 1 < polygon.length; i += 2) pts.push([polygon[i], polygon[i + 1]]);
  return pts;
}
function cross3(o, a, b) {
  return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
}
function segmentsMeet(a, b, c, d) {
  const d1 = cross3(c, d, a);
  const d2 = cross3(c, d, b);
  const d3 = cross3(a, b, c);
  const d4 = cross3(a, b, d);
  if ((d1 > 0 && d2 < 0 || d1 < 0 && d2 > 0) && (d3 > 0 && d4 < 0 || d3 < 0 && d4 > 0)) return true;
  const on = (p, q, r) => Math.min(p[0], q[0]) <= r[0] && r[0] <= Math.max(p[0], q[0]) && Math.min(p[1], q[1]) <= r[1] && r[1] <= Math.max(p[1], q[1]);
  return d1 === 0 && on(c, d, a) || d2 === 0 && on(c, d, b) || d3 === 0 && on(a, b, c) || d4 === 0 && on(a, b, d);
}
function selfCrossingWhy(pts) {
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % n];
    const c = pts[(i + 2) % n];
    if (cross3(a, b, c) === 0 && (c[0] - b[0]) * (a[0] - b[0]) + (c[1] - b[1]) * (a[1] - b[1]) > 0) return `edges ${i} and ${(i + 1) % n} fold back over each other at vertex ${(i + 1) % n}`;
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      if (segmentsMeet(a, b, pts[j], pts[(j + 1) % n])) return `edges ${i} and ${j} cross or touch (the polygon is not simple)`;
    }
  }
  return null;
}
function withoutCollinear(pts) {
  let out = [...pts];
  for (let changed = true; changed && out.length > 3; ) {
    changed = false;
    for (let i = 0; i < out.length; i++) {
      const prev = out[(i + out.length - 1) % out.length];
      const next = out[(i + 1) % out.length];
      if (cross3(prev, out[i], next) === 0) {
        out = [...out.slice(0, i), ...out.slice(i + 1)];
        changed = true;
        break;
      }
    }
  }
  return out;
}
function convexHull(pts) {
  const sorted = [...pts].sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const half = (list) => {
    const h = [];
    for (const p of list) {
      while (h.length >= 2 && cross3(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop();
      h.push(p);
    }
    h.pop();
    return h;
  };
  return [...half(sorted), ...half([...sorted].reverse())];
}
function ccw(pts) {
  const flat = pts.flat();
  return signedArea2(flat) < 0 ? [...pts].reverse() : [...pts];
}
function piecesOf(pts) {
  const n = pts.length;
  const idx = pts.map((_, i) => i);
  const tris = [];
  const inTri = (p, a, b, c) => cross3(a, b, p) >= 0 && cross3(b, c, p) >= 0 && cross3(c, a, p) >= 0;
  while (idx.length > 3) {
    let cut = false;
    for (let k = 0; k < idx.length; k++) {
      const i0 = idx[(k + idx.length - 1) % idx.length];
      const i1 = idx[k];
      const i2 = idx[(k + 1) % idx.length];
      if (cross3(pts[i0], pts[i1], pts[i2]) <= 0) continue;
      if (idx.some((j) => j !== i0 && j !== i1 && j !== i2 && inTri(pts[j], pts[i0], pts[i1], pts[i2]))) continue;
      tris.push([i0, i1, i2]);
      idx.splice(k, 1);
      cut = true;
      break;
    }
    if (!cut) throw new Error(`convexPieces: no ear left among vertices [${idx.join(", ")}] of a polygon the caller held simple — a defect in src/core/clipping.ts`);
  }
  tris.push([...idx]);
  let pieces = tris.map((t) => [...t]);
  const strictlyConvex = (ring) => ring.every((v, i) => cross3(pts[ring[(i + ring.length - 1) % ring.length]], pts[v], pts[ring[(i + 1) % ring.length]]) > 0);
  for (let merged = true; merged; ) {
    merged = false;
    search: for (let a = 0; a < pieces.length; a++) {
      for (let b = a + 1; b < pieces.length; b++) {
        const A = pieces[a];
        const B = pieces[b];
        for (let i = 0; i < A.length; i++) {
          const u = A[i];
          const v = A[(i + 1) % A.length];
          const j = B.indexOf(v);
          if (j < 0 || B[(j + 1) % B.length] !== u) continue;
          const rest = [];
          for (let k = (j + 2) % B.length; k !== j; k = (k + 1) % B.length) rest.push(B[k]);
          const ring = [...A.slice(0, i + 1), ...rest, ...A.slice(i + 1)];
          if (!strictlyConvex(ring)) continue;
          pieces = [...pieces.slice(0, a), ring, ...pieces.slice(a + 1, b), ...pieces.slice(b + 1)];
          merged = true;
          break search;
        }
      }
    }
  }
  if (n !== new Set(pieces.flat()).size) throw new Error("convexPieces: a vertex is in no piece — a defect in src/core/clipping.ts");
  return pieces.map((ring) => ring.map((v) => pts[v]));
}
function clipShapeOf(shape) {
  const pts = pointsOf(shape.polygon);
  if (pts.length < 3) return { kind: "refused", why: `it has ${pts.length} vertex(es)` };
  const repeated = [];
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) if (pts[i][0] === pts[j][0] && pts[i][1] === pts[j][1]) repeated.push(`${i} and ${j}`);
  if (repeated.length > 0) {
    const distinct = pts.filter((p, i) => {
      const q = pts[(i + 1) % pts.length];
      return p[0] !== q[0] || p[1] !== q[1];
    });
    if (!shape.inverse && distinct.length === pts.length - repeated.length && distinct.length >= 3 && convexWhy(distinct.flat()) === null) return { kind: "convex", polygon: shape.polygon };
    return { kind: "refused", why: `vertices ${repeated.join(", ")} are the same point` };
  }
  const crossing = selfCrossingWhy(pts);
  if (crossing !== null) return { kind: "refused", why: crossing };
  const simple = withoutCollinear(pts);
  if (cross3(simple[0], simple[1], simple[2]) === 0 && simple.length === 3) return { kind: "refused", why: "every vertex lies on one line" };
  if (shape.inverse) return { kind: "inverse", hull: convexHull(simple) };
  if (convexWhy(shape.polygon) === null) return { kind: "convex", polygon: shape.polygon };
  if (shape.convex) return { kind: "convex", polygon: convexHull(simple).flat() };
  const pieces = piecesOf(ccw(simple));
  return pieces.length === 1 ? { kind: "convex", polygon: pieces[0].flat() } : { kind: "pieces", pieces };
}
function clipHalf(input, p, q) {
  const inside = (v) => (q[0] - p[0]) * (v[1] - p[1]) - (q[1] - p[1]) * (v[0] - p[0]) < 0;
  const out = [];
  let cut = false;
  for (let k = 0; k < input.length; k++) {
    const s = input[k];
    const e = input[(k + 1) % input.length];
    const si = inside(s);
    const ei = inside(e);
    if (si) {
      if (ei) out.push(e);
      else {
        out.push(intersect(s, e, p, q));
        cut = true;
      }
    } else {
      cut = true;
      if (ei) out.push(intersect(s, e, p, q), e);
    }
  }
  return { points: out, cut };
}
function clipThrough(shape, vertices, triangles, uvs, clip = clipTriangles, reading = {}) {
  let plan = clipShapeOf(shape);
  if (plan.kind === "pieces") plan = clipShapeOf({ ...shape, polygon: shape.polygon.map(Math.fround) });
  if (plan.kind === "refused") return null;
  if (plan.kind === "convex") return clip(plan.polygon, vertices, triangles, uvs);
  const f = Math.fround;
  const outV = [];
  const outUv = [];
  const outT = [];
  const sources = [];
  let clipped = false;
  const regions = plan.kind === "pieces" ? plan.pieces.map((piece) => clockwise(piece.flat(), {})) : null;
  const hull = plan.kind === "inverse" ? clockwise(plan.hull.flat(), {}) : [];
  for (let k = 0; k + 2 < triangles.length; k += 3) {
    const idx = [triangles[k], triangles[k + 1], triangles[k + 2]];
    const tri = idx.map((i) => [vertices[2 * i], vertices[2 * i + 1]]);
    const tuv = idx.map((i) => [f(uvs[2 * i]), f(uvs[2 * i + 1])]);
    const parts = [];
    if (regions !== null) for (const poly of regions) parts.push(clipTriangle(tri, poly, {}));
    else {
      let remaining = [...tri];
      let cutSoFar = false;
      for (let i = 0; i < hull.length && remaining.length > 0; i++) {
        const p = hull[i];
        const q = hull[(i + 1) % hull.length];
        const outside = clipHalf(remaining, q, p);
        parts.push({ points: outside.cut || cutSoFar ? outside.points : [...tri], cut: outside.cut || cutSoFar });
        const inside = clipHalf(remaining, p, q);
        cutSoFar ||= inside.cut;
        remaining = inside.points;
      }
      clipped = true;
    }
    const [a, b, c] = tri;
    const d0 = b[1] - c[1];
    const d1 = c[0] - b[0];
    const d2 = a[0] - c[0];
    const d4 = c[1] - a[1];
    const d = 1 / (d0 * d2 + d1 * (a[1] - c[1]));
    for (const [r, { points, cut }] of parts.entries()) {
      clipped ||= cut;
      if (r === reading.dropRegion) continue;
      if (points.length < 3) continue;
      const base = outV.length / 2;
      if (!cut) {
        tri.forEach(([x, y], k2) => {
          outV.push(f(x), f(y));
          outUv.push(tuv[k2][0], tuv[k2][1]);
        });
      } else {
        for (const [x, y] of points) {
          const wa = (d0 * (x - c[0]) + d1 * (y - c[1])) * d;
          const wb = (d4 * (x - c[0]) + d2 * (y - c[1])) * d;
          const wc = 1 - wa - wb;
          outV.push(f(x), f(y));
          outUv.push(f(tuv[0][0] * wa + tuv[1][0] * wb + tuv[2][0] * wc), f(tuv[0][1] * wa + tuv[1][1] * wb + tuv[2][1] * wc));
        }
      }
      for (let j = 1; j + 1 < points.length; j++) {
        outT.push(base, base + j, base + j + 1);
        sources.push(k / 3);
      }
    }
  }
  return { clipped, vertices: outV, uvs: outUv, triangles: outT, sources };
}
const RAD$3 = RUNTIME_PI / 180;
const meshArraysByGeometry = /* @__PURE__ */ new WeakMap();
function meshArraysOf(mesh) {
  let kept = meshArraysByGeometry.get(mesh);
  if (kept === void 0) {
    kept = Object.freeze({ uvs: Object.freeze([...mesh.uvs]), triangles: Object.freeze([...mesh.triangles]) });
    meshArraysByGeometry.set(mesh, kept);
  }
  return kept;
}
const EXACT_COORDS = (v) => v;
function regionCorners(region, bone2) {
  const { width: W, height: H } = region;
  const sx = region.scaleX ?? 1;
  const sy = region.scaleY ?? 1;
  const r = region.atlas;
  const kx = W / r.originalWidth * sx;
  const ky = H / r.originalHeight * sy;
  const x1 = -W / 2 * sx + r.offsetX * kx;
  const y1 = -H / 2 * sy + r.offsetY * ky;
  const x2 = x1 + r.width * kx;
  const y2 = y1 + r.height * ky;
  const angle = (region.rotation ?? 0) * RAD$3;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const x = region.x ?? 0;
  const y = region.y ?? 0;
  const out = [];
  for (const [px, py] of [[x1, y1], [x1, y2], [x2, y2], [x2, y1]]) {
    const lx = px * cos + x - py * sin;
    const ly = py * cos + y + px * sin;
    out.push(bone2.a * lx + bone2.b * ly + bone2.worldX, bone2.c * lx + bone2.d * ly + bone2.worldY);
  }
  return out;
}
const compiledWeightedByVertices = /* @__PURE__ */ new WeakMap();
function compileWeightedVertices(vertices, mapIndex) {
  const bones = [];
  const indexByName = /* @__PURE__ */ new Map();
  for (const influences of vertices.bindings) {
    for (const binding of influences) {
      if (!indexByName.has(binding.bone)) {
        indexByName.set(binding.bone, bones.length);
        bones.push(binding.bone);
      }
    }
  }
  bones.length;
  const bindings = vertices.bindings.map(
    (influences) => influences.map((binding) => {
      const idx = indexByName.get(binding.bone);
      return {
        bone: idx,
        x: binding.x,
        y: binding.y,
        fx: Math.fround(binding.x),
        fy: Math.fround(binding.y),
        weight: Math.fround(binding.weight)
      };
    })
  );
  return { bones, bindings };
}
function compiledWeightedOf(vertices) {
  let kept = compiledWeightedByVertices.get(vertices);
  if (kept === void 0) {
    kept = compileWeightedVertices(vertices);
    compiledWeightedByVertices.set(vertices, kept);
  }
  return kept;
}
function resolveBindingBones(bones, world) {
  const transforms = new Array(bones.length);
  for (let i = 0; i < bones.length; i++) {
    const name = bones[i];
    const t = world.get(name);
    if (t === void 0) throw new Error(`a binding names bone "${name}", which has no world transform (readModel refuses it first)`);
    transforms[i] = t;
  }
  return transforms;
}
function compiledWorldVertices(compiled, world, coords = Math.fround) {
  const transforms = resolveBindingBones(compiled.bones, world);
  const out = [];
  const fround = coords === Math.fround;
  for (const influences of compiled.bindings) {
    let wx = 0;
    let wy = 0;
    for (const binding of influences) {
      const t = transforms[binding.bone];
      const x = fround ? binding.fx : coords(binding.x);
      const y = fround ? binding.fy : coords(binding.y);
      const weight = binding.weight;
      wx += (x * t.a + y * t.b + t.worldX) * weight;
      wy += (x * t.c + y * t.d + t.worldY) * weight;
    }
    out.push(wx, wy);
  }
  return out;
}
function compiledDeformedWorldVertices(compiled, deform, world) {
  const transforms = resolveBindingBones(compiled.bones, world);
  const out = [];
  let k = 0;
  for (const influences of compiled.bindings) {
    let wx = 0;
    let wy = 0;
    for (const binding of influences) {
      const t = transforms[binding.bone];
      const x = binding.fx + deform[k];
      const y = binding.fy + deform[k + 1];
      k += 2;
      const weight = binding.weight;
      wx += (x * t.a + y * t.b + t.worldX) * weight;
      wy += (x * t.c + y * t.d + t.worldY) * weight;
    }
    out.push(wx, wy);
  }
  return out;
}
function worldVertices(vertices, bone2, world, coords = Math.fround) {
  if (!vertices.weighted) {
    const out = [];
    for (let i = 0; i + 1 < vertices.xy.length; i += 2) {
      const x = coords(vertices.xy[i]);
      const y = coords(vertices.xy[i + 1]);
      out.push(x * bone2.a + y * bone2.b + bone2.worldX, x * bone2.c + y * bone2.d + bone2.worldY);
    }
    return out;
  }
  return compiledWorldVertices(compiledWeightedOf(vertices), world, coords);
}
function deformedWorldVertices(vertices, deform, bone2, world) {
  if (!vertices.weighted) {
    const out = [];
    for (let i = 0; i + 1 < deform.length; i += 2) {
      const x = deform[i];
      const y = deform[i + 1];
      out.push(x * bone2.a + y * bone2.b + bone2.worldX, x * bone2.c + y * bone2.d + bone2.worldY);
    }
    return out;
  }
  return compiledDeformedWorldVertices(compiledWeightedOf(vertices), deform, world);
}
const isRecord$7 = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
const finite$2 = (v) => typeof v === "number" && Number.isFinite(v);
const RECT_FIELDS = ["width", "height", "offsetX", "offsetY", "originalWidth", "originalHeight"];
function readRect(value, where, problems) {
  if (!isRecord$7(value)) {
    problems.push(`${where} is ${JSON.stringify(value)}, not an atlas rectangle`);
    return void 0;
  }
  const before = problems.length;
  for (const key of Object.keys(value)) if (!RECT_FIELDS.includes(key)) problems.push(`${where}: field "${key}" is not one this reader knows; it reads [${RECT_FIELDS.join(", ")}]`);
  for (const key of RECT_FIELDS) if (!finite$2(value[key])) problems.push(`${where}: ${key} is ${JSON.stringify(value[key]) ?? "absent"}, not a finite number`);
  return problems.length === before ? value : void 0;
}
function readVertices(value, where, bones, problems) {
  if (!isRecord$7(value) || typeof value.weighted !== "boolean") {
    problems.push(`${where} is not { weighted: false, xy } or { weighted: true, bindings }`);
    return void 0;
  }
  const before = problems.length;
  if (!value.weighted) {
    const xy = value.xy;
    if (!Array.isArray(xy) || xy.length % 2 !== 0 || !xy.every(finite$2)) problems.push(`${where}.xy is not an even-length list of finite numbers`);
    return problems.length === before ? { weighted: false, xy } : void 0;
  }
  const bindings = value.bindings;
  if (!Array.isArray(bindings)) {
    problems.push(`${where}.bindings is not a list`);
    return void 0;
  }
  bindings.forEach((influences, i) => {
    if (!Array.isArray(influences) || influences.length === 0) {
      problems.push(`${where}.bindings[${i}] is not a non-empty list of bindings`);
      return;
    }
    influences.forEach((b, j) => {
      const at = `${where}.bindings[${i}][${j}]`;
      if (!isRecord$7(b)) {
        problems.push(`${at} is not an object`);
        return;
      }
      if (typeof b.bone !== "string" || !bones.has(b.bone)) problems.push(`${at}: bone ${JSON.stringify(b.bone)} is not a bone of this document`);
      for (const key of ["x", "y", "weight"]) if (!finite$2(b[key])) problems.push(`${at}: ${key} is ${JSON.stringify(b[key]) ?? "absent"}, not a finite number`);
    });
  });
  if (problems.length !== before) return void 0;
  const weighted = { weighted: true, bindings };
  compiledWeightedByVertices.set(weighted, compileWeightedVertices(weighted));
  return weighted;
}
function readGeometry(raw, kind, where, bones, slots, problems) {
  const before = problems.length;
  switch (kind) {
    case "region": {
      for (const key of ["x", "y", "rotation", "scaleX", "scaleY"]) if (raw[key] !== void 0 && !finite$2(raw[key])) problems.push(`${where}: ${key} is ${JSON.stringify(raw[key])}, not a finite number`);
      for (const key of ["width", "height"]) if (!finite$2(raw[key])) problems.push(`${where}: ${key} is ${JSON.stringify(raw[key]) ?? "absent"}, not a finite number`);
      const hasRect = raw.atlas !== void 0;
      const hasSequence = raw.sequence !== void 0;
      let atlas;
      let frames;
      if (hasRect === hasSequence) {
        problems.push(`${where}: the region carries ${hasRect ? "both an atlas rectangle and a sequence" : "neither an atlas rectangle nor a sequence"}; the writer states exactly one of the two, and a sequence holds a rectangle per frame (issue #935)`);
      } else if (hasRect) {
        atlas = raw.atlas === null ? null : isRecord$7(raw.atlas) ? raw.atlas : void 0;
      } else {
        const seq = raw.sequence;
        if (!isRecord$7(seq)) problems.push(`${where}.sequence is not an object`);
        else {
          const count = seq.count;
          const setup = seq.setup ?? 0;
          if (typeof count !== "number" || !Number.isInteger(count) || count < 1) problems.push(`${where}.sequence: count is ${JSON.stringify(count)}, not a whole number of at least 1`);
          else if (typeof setup !== "number" || !Number.isInteger(setup) || setup < 0 || setup >= count) problems.push(`${where}.sequence: setup is ${JSON.stringify(seq.setup)}, not a frame of the ${count}`);
          if (!Array.isArray(seq.atlas) || seq.atlas.length !== count) problems.push(`${where}.sequence: atlas is not a list of ${JSON.stringify(count)} rectangle(s), one per frame`);
          else {
            const rects = seq.atlas.map((r, i) => readRect(r, `${where}.sequence.atlas[${i}]`, problems));
            if (typeof setup === "number" && Number.isInteger(setup) && setup >= 0 && setup < rects.length) atlas = rects[setup];
            if (rects.every((r) => r !== void 0)) frames = rects;
          }
        }
      }
      if (problems.length !== before || atlas === void 0) return void 0;
      const pick = (key) => raw[key] === void 0 ? {} : { [key]: raw[key] };
      return {
        kind: "region",
        region: { ...pick("x"), ...pick("y"), ...pick("rotation"), ...pick("scaleX"), ...pick("scaleY"), width: raw.width, height: raw.height, atlas, ...frames === void 0 ? {} : { frames } }
      };
    }
    case "linkedmesh": {
      for (const key of ["skin", "slot", "source"]) if (typeof raw[key] !== "string" || raw[key] === "") problems.push(`${where}: ${key} is ${JSON.stringify(raw[key]) ?? "absent"}, not a non-empty string`);
      if (typeof raw.slot === "string" && !slots.has(raw.slot)) problems.push(`${where}: slot "${raw.slot}" is not a slot of this document`);
      if (problems.length !== before) return void 0;
      return { kind: "linkedmesh", skin: raw.skin, slot: raw.slot, source: raw.source };
    }
    case "mesh":
    case "clipping":
    case "boundingbox":
    case "path": {
      const vertices = readVertices(raw.vertices, `${where}.vertices`, bones, problems);
      if (kind === "clipping" && raw.end !== void 0 && (typeof raw.end !== "string" || !slots.has(raw.end))) problems.push(`${where}: end is ${JSON.stringify(raw.end)}, not a slot of this document`);
      if (kind === "clipping") {
        for (const key of ["inverse", "convex"]) if (raw[key] !== void 0 && typeof raw[key] !== "boolean") problems.push(`${where}: ${key} is ${JSON.stringify(raw[key])}, not a boolean`);
      }
      const mesh = kind === "mesh" && vertices !== void 0 ? readMeshTriangles(raw, vertices, where, problems) : void 0;
      if (vertices === void 0 || problems.length !== before) return void 0;
      if (kind === "mesh") return mesh === void 0 ? void 0 : { kind, vertices, ...mesh };
      if (kind === "clipping") return { kind, end: typeof raw.end === "string" ? raw.end : null, vertices, inverse: raw.inverse === true, convex: raw.convex === true };
      if (kind === "boundingbox") return { kind, vertices };
      return readPathGeometry(raw, vertices, where, problems);
    }
  }
}
function readMeshTriangles(raw, vertices, where, problems) {
  const before = problems.length;
  const count = vertices.weighted ? vertices.bindings.length : vertices.xy.length / 2;
  const uvs = raw.uvs;
  const triangles = raw.triangles;
  if (!Array.isArray(uvs) || !uvs.every(finite$2) || uvs.length !== 2 * count) problems.push(`${where}.uvs is not ${2 * count} finite numbers, one pair per vertex`);
  if (!Array.isArray(triangles) || triangles.length % 3 !== 0 || !triangles.every((i) => Number.isInteger(i) && i >= 0 && i < count)) problems.push(`${where}.triangles is not a list of whole indices below ${count}, in threes`);
  const hull = raw.hull;
  if (hull !== void 0 && !(typeof hull === "number" && Number.isInteger(hull) && hull >= 0 && hull <= count)) problems.push(`${where}.hull is ${JSON.stringify(hull)}, not a whole number of vertices from 0 to ${count}`);
  return problems.length === before ? { uvs, triangles, ...hull === void 0 ? {} : { hull } } : void 0;
}
function readPathGeometry(raw, vertices, where, problems) {
  const before = problems.length;
  for (const key of ["closed", "constantSpeed"]) if (raw[key] !== void 0 && typeof raw[key] !== "boolean") problems.push(`${where}: ${key} is ${JSON.stringify(raw[key])}, not a boolean`);
  const count = vertices.weighted ? vertices.bindings.length : vertices.xy.length / 2;
  if (raw.vertexCount !== count) problems.push(`${where}: vertexCount is ${JSON.stringify(raw.vertexCount) ?? "absent"}, and the vertices hold ${count} point(s)`);
  else if (count % 3 !== 0 || count < (raw.closed === true ? 3 : 6)) problems.push(`${where}: vertexCount is ${count}, not a multiple of 3 of at least ${raw.closed === true ? 3 : 6} — the curve walk reads knots and handles in threes`);
  const lengths = raw.lengths;
  if (!Array.isArray(lengths) || !lengths.every(finite$2)) problems.push(`${where}: lengths is not a list of finite numbers`);
  else if (lengths.length !== count / 3) problems.push(`${where}: lengths has ${lengths.length} entry(ies) where the vertices make ${count / 3}`);
  if (problems.length !== before) return void 0;
  return { kind: "path", vertices, closed: raw.closed === true, constantSpeed: raw.constantSpeed !== false, lengths };
}
function roundedRow(values2, round) {
  for (let i = 0; i < values2.length; i++) {
    const r = round(values2[i]);
    if (Object.is(r, values2[i])) continue;
    const out = values2.slice(0, i);
    out.push(r);
    for (let j = i + 1; j < values2.length; j++) out.push(round(values2[j]));
    return out;
  }
  return values2;
}
function poseGeometry(shown, world, sourceOf, round, plant = {}, draw) {
  const region = plant.region ?? regionCorners;
  const vertices = plant.vertices ?? worldVertices;
  const deformPoser = plant.deformedVertices ?? deformedWorldVertices;
  const attachments = [];
  const clips = [];
  const nulls = [];
  const walked = draw !== void 0 && shown.some((s) => s.geometry.kind === "clipping");
  const steps = /* @__PURE__ */ new Map();
  for (const s of shown) {
    const bone2 = world.get(s.bone);
    if (bone2 === void 0) throw new Error(`slot "${s.slot}": bone "${s.bone}" has no world transform`);
    const g = s.geometry;
    const deform = s.deform;
    const drawn = (v) => deform === void 0 ? vertices(v, bone2, world) : plant.vertices === void 0 || plant.deformedVertices !== void 0 ? deformPoser(v, deform, bone2, world) : vertices(deformedVertices(v, deform), bone2, world, EXACT_COORDS);
    if (g.kind === "region") {
      const rect = s.frame === void 0 ? g.region.atlas : g.region.frames?.[s.frame] ?? g.region.atlas;
      if (rect === null) {
        nulls.push(`slot "${s.slot}" shows region "${s.name}" (skin "${s.skin}", placeholder "${s.placeholder}")`);
        continue;
      }
      const corners = region(rect === g.region.atlas ? g.region : { ...g.region, atlas: rect }, bone2);
      attachments.push([s.slot, s.name, "region", roundedRow(corners, round)]);
      if (walked) steps.set(s.slot, { slot: s.slot, kind: "draw", attachment: s.name, vertices: corners, triangles: REGION_TRIANGLES, uvs: REGION_UVS });
    } else if (g.kind === "mesh") {
      const world2 = drawn(g.vertices);
      attachments.push([s.slot, s.name, "mesh", roundedRow(world2, round)]);
      if (walked) steps.set(s.slot, { slot: s.slot, kind: "draw", attachment: s.name, vertices: world2, triangles: g.triangles, uvs: g.uvs });
    } else if (g.kind === "linkedmesh") {
      const source = sourceOf(g.skin, g.slot, g.source);
      if (typeof source === "string") throw new Error(`slot "${s.slot}": ${source} (readModel refuses it first)`);
      const world2 = drawn(source);
      attachments.push([s.slot, s.name, "mesh", roundedRow(world2, round)]);
      const mesh = draw?.meshOf(g.skin, g.slot, g.source);
      if (draw !== void 0 && mesh === void 0) throw new Error(`slot "${s.slot}": the linked mesh's source "${g.source}" carries no triangles (readModel refuses it first)`);
      if (walked && mesh !== void 0) steps.set(s.slot, { slot: s.slot, kind: "draw", attachment: s.name, vertices: world2, triangles: mesh.triangles, uvs: mesh.uvs });
    } else if (g.kind === "clipping") {
      const polygon = drawn(g.vertices);
      clips.push([s.slot, s.name, g.end, roundedRow(polygon, round)]);
      steps.set(s.slot, { slot: s.slot, kind: "clip", attachment: s.name, active: draw?.active.has(s.bone) ?? false, end: g.end, polygon, inverse: g.inverse, convex: g.convex });
    }
  }
  const attachmentsWhy = nulls.length === 0 ? null : `${nulls.join("; ")} — the model states the build had no atlas rectangle for it (atlas: null), and its corners read the trim and original size; a trim of 0 is not assumed`;
  let clipped = null;
  let clippedWhy = draw === void 0 ? "the draw order was not given" : attachmentsWhy;
  let drawnClipped = null;
  let drawnClippedWhy = clippedWhy;
  if (draw !== void 0 && attachmentsWhy === null && !walked) {
    clipped = [];
    clippedWhy = null;
    drawnClipped = [];
    drawnClippedWhy = null;
  } else if (draw !== void 0 && attachmentsWhy === null) {
    const walk = draw.order.map((slot) => steps.get(slot) ?? { slot, kind: "none" });
    const posed = poseClipped(walk, round, draw.clip, draw.through);
    clipped = posed.rows;
    clippedWhy = posed.why;
    drawnClipped = posed.drawn;
    drawnClippedWhy = posed.drawnWhy;
  }
  return { attachments: attachmentsWhy === null ? attachments : null, attachmentsWhy, clips, clipped, clippedWhy, drawnClipped, drawnClippedWhy };
}
const RAD$2 = RUNTIME_PI / 180;
function curveLengthTable(chain, curveCount) {
  const curveEnds = [];
  let total = 0;
  let x1 = chain[0];
  let y1 = chain[1];
  for (let i = 0, w = 2; i < curveCount; i++, w += 6) {
    const cx1 = chain[w];
    const cy1 = chain[w + 1];
    const cx2 = chain[w + 2];
    const cy2 = chain[w + 3];
    const x2 = chain[w + 4];
    const y2 = chain[w + 5];
    const h2x = (x1 - cx1 * 2 + cx2) * 0.1875;
    const h2y = (y1 - cy1 * 2 + cy2) * 0.1875;
    const d3x = ((cx1 - cx2) * 3 - x1 + x2) * 0.09375;
    const d3y = ((cy1 - cy2) * 3 - y1 + y2) * 0.09375;
    let d2x = h2x * 2 + d3x;
    let d2y = h2y * 2 + d3y;
    let d1x = (cx1 - x1) * 0.75 + h2x + d3x * 0.16666667;
    let d1y = (cy1 - y1) * 0.75 + h2y + d3y * 0.16666667;
    total += Math.sqrt(d1x * d1x + d1y * d1y);
    d1x += d2x;
    d1y += d2y;
    d2x += d3x;
    d2y += d3y;
    total += Math.sqrt(d1x * d1x + d1y * d1y);
    d1x += d2x;
    d1y += d2y;
    total += Math.sqrt(d1x * d1x + d1y * d1y);
    d1x += d2x + d3x;
    d1y += d2y + d3y;
    total += Math.sqrt(d1x * d1x + d1y * d1y);
    curveEnds.push(total);
    x1 = x2;
    y1 = y2;
  }
  return curveEnds;
}
const EPSILON = 1e-5;
const PATH_POSITION_MODES = ["fixed", "percent"];
const PATH_SPACING_MODES = ["length", "fixed", "percent", "proportional"];
const PATH_ROTATE_MODES = ["tangent", "chain", "chainScale"];
const PATH_FIELDS = ["bones", "slot", "positionMode", "spacingMode", "rotateMode", "rotation", "position", "spacing", "mixRotate", "mixX", "mixY", "skin"];
const isRecord$6 = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
function fold(raw, key, modes, dflt, where, problems) {
  const v = raw[key];
  if (v === void 0) return dflt;
  const folded = typeof v === "string" && v.length > 0 ? v[0].toLowerCase() + v.slice(1) : "";
  const mode = modes.find((m) => m === folded);
  if (mode === void 0) {
    problems.push(`${where}: ${key} is ${JSON.stringify(v)}, none of ${modes.join(", ")} (first letter in either case)`);
    return dflt;
  }
  return mode;
}
function num$1(raw, key, dflt, where, problems) {
  const v = raw[key];
  if (v === void 0) return dflt;
  if (typeof v !== "number" || !Number.isFinite(v)) {
    problems.push(`${where}: ${key} is ${JSON.stringify(v)}, not a finite number`);
    return dflt;
  }
  return v;
}
function readPathRecord(raw, name, where, bones, slots, problems) {
  const before = problems.length;
  for (const key of Object.keys(raw)) {
    if (key === "kind" || key === "name" || key === "declaredIn") continue;
    if (!PATH_FIELDS.includes(key)) problems.push(`${where}: field "${key}" is not one this reader knows; it reads [${PATH_FIELDS.join(", ")}]`);
  }
  const list = [];
  if (!Array.isArray(raw.bones) || raw.bones.length === 0) problems.push(`${where}: bones is ${JSON.stringify(raw.bones)}, not a non-empty list of bone names`);
  else raw.bones.forEach((b, i) => typeof b === "string" && bones.has(b) ? list.push(b) : problems.push(`${where}: bones[${i}] ${JSON.stringify(b)} is not a bone of this document`));
  const slot = typeof raw.slot === "string" ? raw.slot : "";
  const slotBone = slots.get(slot);
  if (slotBone === void 0) problems.push(`${where}: slot is ${JSON.stringify(raw.slot)}, not a slot of this document`);
  if (raw.skin !== void 0 && typeof raw.skin !== "boolean") problems.push(`${where}: skin is ${JSON.stringify(raw.skin)}, not a boolean`);
  const mixX = num$1(raw, "mixX", 1, where, problems);
  const record2 = {
    kind: "path",
    name,
    bones: list,
    slot,
    slotBone: slotBone ?? "",
    positionMode: fold(raw, "positionMode", PATH_POSITION_MODES, "percent", where, problems),
    spacingMode: fold(raw, "spacingMode", PATH_SPACING_MODES, "length", where, problems),
    rotateMode: fold(raw, "rotateMode", PATH_ROTATE_MODES, "tangent", where, problems),
    offsetRotation: num$1(raw, "rotation", 0, where, problems),
    position: num$1(raw, "position", 0, where, problems),
    spacing: num$1(raw, "spacing", 0, where, problems),
    mixRotate: num$1(raw, "mixRotate", 1, where, problems),
    mixX,
    mixY: num$1(raw, "mixY", mixX, where, problems),
    skin: raw.skin === true,
    listedBySkin: false,
    path: null,
    unresolved: null,
    slotDeps: []
  };
  return problems.length === before ? record2 : void 0;
}
const PATH_TIMELINES = { position: ["value"], spacing: ["value"], mix: ["mixRotate", "mixX", "mixY"] };
function keyCurve$1(raw, channels2, last, at, problems) {
  const curve = raw.curve;
  if (curve === void 0) return "linear";
  if (last) {
    problems.push(`${at}: the last key carries a curve, which eases to no key — the writer refuses it`);
    return "linear";
  }
  if (curve === "stepped") return "stepped";
  if (!Array.isArray(curve) || curve.length !== channels2 * 4 || !curve.every((n) => typeof n === "number" && Number.isFinite(n))) {
    problems.push(`${at}: curve is ${JSON.stringify(curve)}, not "stepped" nor ${channels2 * 4} finite numbers (four per channel)`);
    return "linear";
  }
  return curve;
}
function readPathTimelines(value, label, declared, problems) {
  const out = [];
  if (!Array.isArray(value)) return out;
  value.forEach((entry, i) => {
    const at = `${label}.constraints.path[${i}]`;
    if (!isRecord$6(entry) || typeof entry.name !== "string") {
      problems.push(`${at} names no constraint`);
      return;
    }
    if (!declared.has(entry.name)) problems.push(`${at}: "${entry.name}" is not a path constraint of this document`);
    const tls = { name: entry.name };
    if (!Array.isArray(entry.timelines)) {
      problems.push(`${at}: timelines is not a list`);
      return;
    }
    entry.timelines.forEach((tl, j) => {
      const tat = `${at}.timelines[${j}]`;
      if (!isRecord$6(tl) || typeof tl.name !== "string" || !(tl.name in PATH_TIMELINES)) {
        problems.push(`${tat}: ${isRecord$6(tl) ? JSON.stringify(tl.name) : "it"} is not a path timeline; they are ${Object.keys(PATH_TIMELINES).join(", ")}`);
        return;
      }
      const kind = tl.name;
      if (tls[kind] !== void 0) problems.push(`${tat}: "${kind}" is keyed twice on path constraint "${entry.name}"`);
      const channels2 = PATH_TIMELINES[kind];
      const rawKeys = tl.keys;
      if (!Array.isArray(rawKeys) || rawKeys.length === 0) {
        problems.push(`${tat}: keys is not a non-empty list`);
        return;
      }
      let last = -Infinity;
      const keys = [];
      rawKeys.forEach((k, n) => {
        const kat = `${tat}.keys[${n}]`;
        if (!isRecord$6(k)) {
          problems.push(`${kat} is not an object`);
          return;
        }
        for (const f of Object.keys(k)) if (f !== "time" && f !== "curve" && !channels2.includes(f)) problems.push(`${kat}: field "${f}" is not one this reader knows; it reads [time, ${channels2.join(", ")}, curve]`);
        const time = k.time;
        if (typeof time !== "number" || !Number.isFinite(time) || time < 0) {
          problems.push(`${kat}: time is ${JSON.stringify(time)}, not a finite time at or after 0`);
          return;
        }
        if (time <= last) problems.push(`${kat}: time ${time} is not after the key before it — the writer refuses key times that do not strictly increase`);
        last = Math.max(last, time);
        const stated = channels2.map((c) => {
          if (c === "mixY" && k.mixY === void 0) return num$1(k, "mixX", 1, kat, problems);
          return num$1(k, c, kind === "mix" ? 1 : 0, kat, problems);
        });
        keys.push({ time: Math.fround(time), values: stated.map(Math.fround), stated: { time, values: stated }, curve: keyCurve$1(k, channels2.length, n === rawKeys.length - 1, kat, problems) });
      });
      tls[kind] = keys;
    });
    out.push(tls);
  });
  return out;
}
function pathWorld(state, c, g) {
  return worldVertices(g.vertices, state.world.get(c.slotBone), state.world, g.exact === true ? EXACT_COORDS : Math.fround);
}
function onLineBefore$1(p, x1, y1, x2, y2, out, o) {
  const r = Math.atan2(y2 - y1, x2 - x1);
  out[o] = x1 + p * Math.cos(r);
  out[o + 1] = y1 + p * Math.sin(r);
  out[o + 2] = r;
}
function onLinePast$1(p, x0, y0, x1, y1, out, o) {
  const r = Math.atan2(y1 - y0, x1 - x0);
  out[o] = x1 + p * Math.cos(r);
  out[o + 1] = y1 + p * Math.sin(r);
  out[o + 2] = r;
}
function onCurve$1(p, x1, y1, cx1, cy1, cx2, cy2, x2, y2, out, o, wantsTangent) {
  if (Number.isNaN(p)) {
    out[o] = x1;
    out[o + 1] = y1;
    out[o + 2] = Math.atan2(cy1 - y1, cx1 - x1);
    return;
  }
  const t2 = p * p;
  const t3 = t2 * p;
  const u = 1 - p;
  const u2 = u * u;
  const u3 = u2 * u;
  const ut = u * p;
  const ut3x = ut * 3;
  const w1 = u * ut3x;
  const w2 = ut3x * p;
  const x = x1 * u3 + cx1 * w1 + cx2 * w2 + x2 * t3;
  const y = y1 * u3 + cy1 * w1 + cy2 * w2 + y2 * t3;
  out[o] = x;
  out[o + 1] = y;
  if (wantsTangent) {
    if (p < 1e-3) out[o + 2] = Math.atan2(cy1 - y1, cx1 - x1);
    else out[o + 2] = Math.atan2(y - (y1 * u2 + cy1 * ut * 2 + cy2 * t2), x - (x1 * u2 + cx1 * ut * 2 + cx2 * t2));
  }
}
function positionsOf(state, c, g, spaces, wantsTangent) {
  const spaceCount = spaces.length;
  const pts = pathWorld(state, c, g);
  const n = pts.length / 2;
  const P = (k) => [pts[2 * k], pts[2 * k + 1]];
  const out = new Array(spaceCount * 3 + 2).fill(0);
  const closed = g.closed;
  let position = c.position;
  if (!g.constantSpeed) {
    const lengths = g.lengths;
    const curveCount2 = n / 3 - (closed ? 1 : 2);
    const total2 = lengths[curveCount2];
    if (c.positionMode === "percent") position *= total2;
    const spaceScale2 = c.spacingMode === "percent" ? total2 : c.spacingMode === "proportional" ? total2 / spaceCount : 1;
    let curve = 0;
    for (let i = 0, o = 0; i < spaceCount; i++, o += 3) {
      const space = spaces[i] * spaceScale2;
      position += space;
      let p = position;
      if (closed) {
        p %= total2;
        if (p < 0) p += total2;
        curve = 0;
      } else if (p < 0) {
        const [x13, y13] = P(1);
        const [x23, y23] = P(2);
        onLineBefore$1(p, x13, y13, x23, y23, out, o);
        continue;
      } else if (p > total2) {
        const [x0, y0] = P(n - 3);
        const [x13, y13] = P(n - 2);
        onLinePast$1(p - total2, x0, y0, x13, y13, out, o);
        continue;
      }
      for (; ; curve++) {
        const length = lengths[curve];
        if (p > length) continue;
        if (curve === 0) p /= length;
        else {
          const prev = lengths[curve - 1];
          p = (p - prev) / (length - prev);
        }
        break;
      }
      const k = 3 * curve + 1;
      const q = (m) => P((k + m) % n);
      const [x12, y12] = q(0);
      const [cx12, cy12] = q(1);
      const [cx22, cy22] = q(2);
      const [x22, y22] = q(3);
      onCurve$1(p, x12, y12, cx12, cy12, cx22, cy22, x22, y22, out, o, wantsTangent || i > 0 && space === 0);
    }
    return out;
  }
  const chain = [];
  if (closed) {
    for (let k = 1; k < n; k++) chain.push(...P(k));
    chain.push(...P(0), ...P(1));
  } else for (let k = 1; k < n - 1; k++) chain.push(...P(k));
  const curveCount = closed ? n / 3 : n / 3 - 1;
  const curveEnds = curveLengthTable(chain, curveCount);
  const total = curveEnds.length > 0 ? curveEnds[curveEnds.length - 1] : 0;
  if (c.positionMode === "percent") position *= total;
  const spaceScale = c.spacingMode === "percent" ? total : c.spacingMode === "proportional" ? total / spaceCount : 1;
  const segmentEnds = new Array(10).fill(0);
  let curveTotal = 0;
  let lastCurve = -1;
  let x1 = 0, y1 = 0, cx1 = 0, cy1 = 0, cx2 = 0, cy2 = 0, x2 = 0, y2 = 0;
  for (let i = 0, o = 0, curve = 0, segment = 0; i < spaceCount; i++, o += 3) {
    const space = spaces[i] * spaceScale;
    position += space;
    let p = position;
    if (closed) {
      p %= total;
      if (p < 0) p += total;
      curve = 0;
      segment = 0;
    } else if (p < 0) {
      onLineBefore$1(p, chain[0], chain[1], chain[2], chain[3], out, o);
      continue;
    } else if (p > total) {
      const e = chain.length;
      onLinePast$1(p - total, chain[e - 4], chain[e - 3], chain[e - 2], chain[e - 1], out, o);
      continue;
    }
    for (; ; curve++) {
      const length = curveEnds[curve];
      if (p > length) continue;
      if (curve === 0) p /= length;
      else {
        const prev = curveEnds[curve - 1];
        p = (p - prev) / (length - prev);
      }
      break;
    }
    if (curve !== lastCurve) {
      lastCurve = curve;
      const ii = curve * 6;
      x1 = chain[ii];
      y1 = chain[ii + 1];
      cx1 = chain[ii + 2];
      cy1 = chain[ii + 3];
      cx2 = chain[ii + 4];
      cy2 = chain[ii + 5];
      x2 = chain[ii + 6];
      y2 = chain[ii + 7];
      const h2x = (x1 - cx1 * 2 + cx2) * 0.03;
      const h2y = (y1 - cy1 * 2 + cy2) * 0.03;
      const d3x = ((cx1 - cx2) * 3 - x1 + x2) * 6e-3;
      const d3y = ((cy1 - cy2) * 3 - y1 + y2) * 6e-3;
      let d2x = h2x * 2 + d3x;
      let d2y = h2y * 2 + d3y;
      let d1x = (cx1 - x1) * 0.3 + h2x + d3x * 0.16666667;
      let d1y = (cy1 - y1) * 0.3 + h2y + d3y * 0.16666667;
      curveTotal = Math.sqrt(d1x * d1x + d1y * d1y);
      segmentEnds[0] = curveTotal;
      for (let s = 1; s < 8; s++) {
        d1x += d2x;
        d1y += d2y;
        d2x += d3x;
        d2y += d3y;
        curveTotal += Math.sqrt(d1x * d1x + d1y * d1y);
        segmentEnds[s] = curveTotal;
      }
      d1x += d2x;
      d1y += d2y;
      curveTotal += Math.sqrt(d1x * d1x + d1y * d1y);
      segmentEnds[8] = curveTotal;
      d1x += d2x + d3x;
      d1y += d2y + d3y;
      curveTotal += Math.sqrt(d1x * d1x + d1y * d1y);
      segmentEnds[9] = curveTotal;
      segment = 0;
    }
    p *= curveTotal;
    for (; ; segment++) {
      const length = segmentEnds[segment];
      if (p > length) continue;
      if (segment === 0) p /= length;
      else {
        const prev = segmentEnds[segment - 1];
        p = segment + (p - prev) / (length - prev);
      }
      break;
    }
    onCurve$1(p * 0.1, x1, y1, cx1, cy1, cx2, cy2, x2, y2, out, o, wantsTangent || i > 0 && space === 0);
  }
  return out;
}
function solvePath(state, c, slotWorld) {
  const g = c.path;
  const none = { changed: [], inWorld: [] };
  if (g === null) return none;
  const { mixRotate, mixX, mixY } = c;
  if (mixRotate === 0 && mixX === 0 && mixY === 0) return none;
  const wantsTangent = c.rotateMode === "tangent";
  const scale = c.rotateMode === "chainScale";
  const bones = c.bones.map((n) => state.bones[state.index.get(n)]);
  const boneCount = bones.length;
  const spaceCount = wantsTangent ? boneCount : boneCount + 1;
  const spaces = new Array(spaceCount).fill(0);
  const lengths = scale ? new Array(boneCount).fill(0) : [];
  const spacing = c.spacing;
  const worldOf = (b) => state.world.get(b.name);
  if (c.spacingMode === "percent") {
    if (scale) {
      for (let i = 0; i < spaceCount - 1; i++) {
        const b = bones[i];
        const boneLength = b.length ?? 0;
        const w = worldOf(b);
        const x = boneLength * w.a;
        const y = boneLength * w.c;
        lengths[i] = Math.sqrt(x * x + y * y);
      }
    }
    for (let i = 1; i < spaceCount; i++) spaces[i] = spacing;
  } else if (c.spacingMode === "proportional") {
    let sum = 0;
    for (let i = 0, n = spaceCount - 1; i < n; ) {
      const b = bones[i];
      const boneLength = b.length ?? 0;
      if (boneLength < EPSILON) {
        if (scale) lengths[i] = 0;
        spaces[++i] = spacing;
      } else {
        const w = worldOf(b);
        const x = boneLength * w.a;
        const y = boneLength * w.c;
        const length = Math.sqrt(x * x + y * y);
        if (scale) lengths[i] = length;
        spaces[++i] = length;
        sum += length;
      }
    }
    if (sum > 0) {
      sum = spaceCount / sum * spacing;
      for (let i = 1; i < spaceCount; i++) spaces[i] *= sum;
    }
  } else {
    const addsLength = c.spacingMode === "length";
    for (let i = 0, n = spaceCount - 1; i < n; ) {
      const b = bones[i];
      const boneLength = b.length ?? 0;
      if (boneLength < EPSILON) {
        if (scale) lengths[i] = 0;
        spaces[++i] = spacing;
      } else {
        const w = worldOf(b);
        const x = boneLength * w.a;
        const y = boneLength * w.c;
        const length = Math.sqrt(x * x + y * y);
        if (scale) lengths[i] = length;
        spaces[++i] = (addsLength ? Math.max(0, boneLength + spacing) : spacing) * length / boneLength;
      }
    }
  }
  const positions = positionsOf(state, c, g, spaces, wantsTangent);
  let atX = positions[0];
  let atY = positions[1];
  let offsetRotation = c.offsetRotation;
  let fromTip;
  if (offsetRotation === 0) fromTip = c.rotateMode === "chain";
  else {
    fromTip = false;
    const p = slotWorld;
    offsetRotation *= p.a * p.d - p.b * p.c > 0 ? RAD$2 : -RAD$2;
  }
  const changed = [];
  for (let i = 0, p = 3; i < boneCount; i++, p += 3) {
    const b = bones[i];
    const w = { ...worldOf(b) };
    w.worldX += (atX - w.worldX) * mixX;
    w.worldY += (atY - w.worldY) * mixY;
    const x = positions[p];
    const y = positions[p + 1];
    const dx = x - atX;
    const dy = y - atY;
    if (scale) {
      const length = lengths[i];
      if (length >= EPSILON) {
        const s = (Math.sqrt(dx * dx + dy * dy) / length - 1) * mixRotate + 1;
        w.a *= s;
        w.c *= s;
      }
    }
    atX = x;
    atY = y;
    if (mixRotate > 0) {
      const { a, b: bb, c: cc, d } = w;
      let r;
      if (wantsTangent) r = positions[p - 1];
      else if (spaces[i + 1] === 0) r = positions[p + 2];
      else r = Math.atan2(dy, dx);
      r -= Math.atan2(cc, a);
      if (fromTip) {
        const cos2 = Math.cos(r);
        const sin2 = Math.sin(r);
        const length = b.length ?? 0;
        atX += (length * (cos2 * a - sin2 * cc) - dx) * mixRotate;
        atY += (length * (sin2 * a + cos2 * cc) - dy) * mixRotate;
      } else r += offsetRotation;
      if (r > RUNTIME_PI) r -= RUNTIME_PI * 2;
      else if (r < -RUNTIME_PI) r += RUNTIME_PI * 2;
      r *= mixRotate;
      const cos = Math.cos(r);
      const sin = Math.sin(r);
      w.a = cos * a - sin * cc;
      w.b = cos * bb - sin * d;
      w.c = sin * a + cos * cc;
      w.d = sin * bb + cos * d;
    }
    state.world.set(b.name, w);
    changed.push(b.name);
  }
  return { changed, inWorld: [...changed] };
}
function slotBonePlan(bones, active, records, skipped) {
  const parent = new Map(bones.map((b) => [b.name, b.parent]));
  const children = /* @__PURE__ */ new Map();
  for (const b of bones) if (b.parent !== void 0) children.set(b.parent, [...children.get(b.parent) ?? [], b.name]);
  const ordered = new Map(bones.map((b) => [b.name, !active.has(b.name)]));
  const last = /* @__PURE__ */ new Map();
  const orderBone = (name, m) => {
    if (ordered.get(name)) return;
    const p = parent.get(name);
    if (p !== void 0) orderBone(p, m);
    ordered.set(name, true);
    last.set(name, { at: m, when: "before" });
  };
  const unorder = (names) => {
    for (const n of names) {
      if (!active.has(n)) continue;
      if (ordered.get(n)) unorder(children.get(n) ?? []);
      ordered.set(n, false);
    }
  };
  const plan = /* @__PURE__ */ new Map();
  records.forEach((c, m) => {
    if (skipped.has(m)) return;
    let moved;
    if (c.kind === "slider") {
      unorder(c.timelines.bones.map((t) => t.name));
      return;
    }
    if (c.kind === "ik") {
      moved = c.bones;
      orderBone(c.target, m);
      orderBone(c.bones[0], m);
      if (c.bones.length > 1) orderBone(c.bones[c.bones.length - 1], m);
      unorder(children.get(c.bones[0]) ?? []);
      if (c.bones.length > 1) ordered.set(c.bones[c.bones.length - 1], true);
    } else {
      moved = c.kind === "physics" ? [c.bone] : c.bones;
      if (c.kind === "transform") orderBone(c.source, m);
      else if (c.kind === "path") for (const d of c.slotDeps) orderBone(d, m);
      for (const b of moved) orderBone(b, m);
      if (c.kind === "path") plan.set(m, last.get(c.slotBone) ?? null);
      for (const b of moved) unorder(children.get(b) ?? []);
      for (const b of moved) ordered.set(b, true);
    }
    for (const b of moved) last.set(b, { at: m, when: "after" });
  });
  return plan;
}
const RUNTIME_RAD = RUNTIME_PI / 180;
const PHYSICS_FIELDS = [
  "bone",
  "scaleY",
  "x",
  "y",
  "rotate",
  "scaleX",
  "shearX",
  "limit",
  "fps",
  "inertia",
  "strength",
  "damping",
  "mass",
  "wind",
  "gravity",
  "mix",
  "inertiaGlobal",
  "strengthGlobal",
  "dampingGlobal",
  "massGlobal",
  "windGlobal",
  "gravityGlobal",
  "mixGlobal",
  "skin"
];
const PHYSICS_NUMBERS = ["x", "y", "rotate", "scaleX", "shearX", "limit", "fps", "inertia", "strength", "damping", "mass", "wind", "gravity", "mix"];
const PHYSICS_FLAGS = ["inertiaGlobal", "strengthGlobal", "dampingGlobal", "massGlobal", "windGlobal", "gravityGlobal", "mixGlobal", "skin"];
const SCALE_Y_MODES = ["none", "uniform", "volume"];
const PHYSICS_PARAMETERS = ["inertia", "strength", "damping", "mass", "wind", "gravity", "mix"];
const PHYSICS_TIMELINE_KINDS = [...PHYSICS_PARAMETERS, "reset"];
const EVERY_GLOBAL_PHYSICS = "*";
const PHYSICS_DEFAULTS = { x: 0, y: 0, rotate: 0, scaleX: 0, shearX: 0, limit: 5e3, fps: 60, inertia: 0.5, strength: 100, damping: 0.85, mass: 1, wind: 0, gravity: 0, mix: 1 };
function readPhysicsRecord(raw, name, where, bones, referenceScale, problems) {
  const before = problems.length;
  for (const key of Object.keys(raw)) {
    if (key === "kind" || key === "name" || key === "declaredIn") continue;
    if (!PHYSICS_FIELDS.includes(key)) problems.push(`${where}: field "${key}" is not one this reader knows; it reads [${PHYSICS_FIELDS.join(", ")}]`);
  }
  if (typeof raw.bone !== "string" || !bones.has(raw.bone)) problems.push(`${where}: bone is ${JSON.stringify(raw.bone)}, not a bone of this document`);
  for (const key of PHYSICS_NUMBERS) {
    const v = raw[key];
    if (v !== void 0 && (typeof v !== "number" || !Number.isFinite(v))) problems.push(`${where}: ${key} is ${JSON.stringify(v)}, not a finite number`);
  }
  for (const key of PHYSICS_FLAGS) {
    const v = raw[key];
    if (v !== void 0 && typeof v !== "boolean") problems.push(`${where}: ${key} is ${JSON.stringify(v)}, not a boolean`);
  }
  let scaleYMode = "None";
  if (raw.scaleY !== void 0) {
    const folded = typeof raw.scaleY === "string" && raw.scaleY.length > 0 ? raw.scaleY[0].toLowerCase() + raw.scaleY.slice(1) : "";
    if (!SCALE_Y_MODES.includes(folded)) problems.push(`${where}: scaleY is ${JSON.stringify(raw.scaleY)}, none of ${SCALE_Y_MODES.join(", ")}`);
    else scaleYMode = folded === "uniform" ? "Uniform" : folded === "volume" ? "Volume" : "None";
  }
  if (problems.length !== before) return void 0;
  const n = (key) => typeof raw[key] === "number" ? raw[key] : PHYSICS_DEFAULTS[key];
  const global = {};
  for (const p of PHYSICS_PARAMETERS) global[p] = raw[`${p}Global`] === true;
  return {
    kind: "physics",
    name,
    bone: raw.bone,
    skin: raw.skin === true,
    listedBySkin: false,
    x: n("x"),
    y: n("y"),
    rotate: n("rotate"),
    scaleX: n("scaleX"),
    shearX: n("shearX"),
    limit: n("limit"),
    step: 1 / n("fps"),
    referenceScale,
    inertia: n("inertia"),
    strength: n("strength"),
    damping: n("damping"),
    massInverse: 1 / n("mass"),
    wind: n("wind"),
    gravity: n("gravity"),
    mix: n("mix"),
    global,
    scaleYMode
  };
}
function physicsActive(r, active) {
  return (!r.skin || r.listedBySkin) && active.has(r.bone);
}
const isObject = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
function physicsTimelineCount(value) {
  if (!Array.isArray(value)) return 0;
  let n = 0;
  for (const entry of value) {
    if (typeof entry === "object" && entry !== null && Array.isArray(entry.timelines)) n += entry.timelines.length;
  }
  return n;
}
function readPhysicsTimelines(value, label, declared, problems) {
  const out = [];
  if (!Array.isArray(value)) return out;
  value.forEach((entry, i) => {
    const at = `${label}.constraints.physics[${i}]`;
    if (!isObject(entry) || typeof entry.name !== "string") {
      problems.push(`${at} names no physics constraint`);
      return;
    }
    const name = entry.name;
    if (name !== EVERY_GLOBAL_PHYSICS && !declared.has(name)) problems.push(`${at}: "${name}" is not a physics constraint of this document (nor "${EVERY_GLOBAL_PHYSICS}", the timeline naming none)`);
    if (!Array.isArray(entry.timelines)) {
      problems.push(`${at}: timelines is not a list`);
      return;
    }
    const seen = /* @__PURE__ */ new Set();
    entry.timelines.forEach((raw, j) => {
      const tat = `${at}.timelines[${j}]`;
      const kind = isObject(raw) ? PHYSICS_TIMELINE_KINDS.find((k) => k === raw.name) : void 0;
      if (!isObject(raw) || kind === void 0) {
        problems.push(`${tat}: ${JSON.stringify(isObject(raw) ? raw.name : raw)} is not a physics timeline; one keys ${PHYSICS_TIMELINE_KINDS.join(", ")}`);
        return;
      }
      if (seen.has(kind)) problems.push(`${tat}: "${kind}" is keyed twice on "${name}"`);
      seen.add(kind);
      const keys = [];
      const rawKeys = raw.keys;
      if (!Array.isArray(rawKeys) || rawKeys.length === 0) {
        problems.push(`${tat} "${kind}": keys is not a non-empty list`);
        return;
      }
      let last = -Infinity;
      rawKeys.forEach((k, q) => {
        const kat = `${tat} "${kind}".keys[${q}]`;
        if (!isObject(k)) {
          problems.push(`${kat} is not an object`);
          return;
        }
        const known = kind === "reset" ? ["time"] : ["time", "value", "curve"];
        for (const f of Object.keys(k)) if (!known.includes(f)) problems.push(`${kat}: field "${f}" is not one this reader knows; it reads [${known.join(", ")}]`);
        const time = k.time;
        if (typeof time !== "number" || !Number.isFinite(time) || time < 0) {
          problems.push(`${kat}: time is ${JSON.stringify(time)}, not a finite time at or after 0`);
          return;
        }
        if (time <= last) problems.push(`${kat}: time ${time} is not after the key before it — the writer refuses key times that do not strictly increase`);
        last = Math.max(last, time);
        if (kind === "reset") {
          keys.push({ time: Math.fround(time), values: [], stated: { time, values: [] }, curve: "stepped" });
          return;
        }
        let v = kind === "mix" ? 1 : 0;
        if (k.value !== void 0) {
          if (typeof k.value !== "number" || !Number.isFinite(k.value)) problems.push(`${kat}: value is ${JSON.stringify(k.value)}, not a finite number`);
          else v = k.value;
        }
        let curve = "linear";
        if (k.curve !== void 0) {
          if (q === rawKeys.length - 1) problems.push(`${kat}: the last key carries a curve, which eases to no key — the writer refuses it`);
          else if (k.curve === "stepped") curve = "stepped";
          else if (Array.isArray(k.curve) && k.curve.length === 4 && k.curve.every((c) => typeof c === "number" && Number.isFinite(c))) curve = k.curve;
          else problems.push(`${kat}: curve is ${JSON.stringify(k.curve)}, not "stepped" nor four finite numbers`);
        }
        keys.push({ time: Math.fround(time), values: [Math.fround(v)], stated: { time, values: [v] }, curve });
      });
      out.push({ name, kind, keys });
    });
  });
  return out;
}
function unnamedPhysicsTargets(records, kind, active) {
  return records.filter((r) => active(r) && (kind === "reset" || r.global[kind]));
}
function posedPhysics(records, timelines, t, last, active, plant = {}, wrapped = false) {
  const search = plant.search ?? keyIndexAt;
  const channel2 = plant.channel ?? channelAt;
  const setupOf = new Map(records.map((r) => [r.name, r]));
  const posed = new Map(records.map((r) => [r.name, { ...r }]));
  const reset = /* @__PURE__ */ new Set();
  for (const tl of timelines) {
    const targets = tl.name === EVERY_GLOBAL_PHYSICS ? unnamedPhysicsTargets([...posed.values()], tl.kind, active) : [posed.get(tl.name)].filter((r) => active(r));
    if (tl.kind === "reset") {
      if (resetCrossed(tl.keys, last, t, wrapped)) for (const r of targets) reset.add(r.name);
      continue;
    }
    const i = search(tl.keys, t);
    for (const r of targets) {
      const setup = setupOf.get(r.name);
      if (tl.kind === "mass") {
        const from = 1 / setup.massInverse;
        r.massInverse = i < 0 ? setup.massInverse : 1 / (from + (channel2(tl.keys, i, 0, t) - from));
      } else {
        r[tl.kind] = i < 0 ? setup[tl.kind] : setup[tl.kind] + (channel2(tl.keys, i, 0, t) - setup[tl.kind]);
      }
    }
  }
  return { records: posed, reset };
}
function resetCrossed(keys, last, t, wrapped = false) {
  return wrapped ? keys.some((k) => k.time > last || k.time <= t) : keys.some((k) => last < k.time && k.time <= t);
}
function freshPhysicsState$1() {
  return { pending: true, lastTime: 0, remaining: 0, ux: 0, uy: 0, cx: 0, cy: 0, tx: 0, ty: 0, xOffset: 0, xLag: 0, xVelocity: 0, yOffset: 0, yLag: 0, yVelocity: 0, rotateOffset: 0, rotateLag: 0, rotateVelocity: 0, scaleOffset: 0, scaleLag: 0, scaleVelocity: 0 };
}
function resetPhysicsState$1(s, time) {
  s.remaining = 0;
  s.lastTime = time;
  s.pending = true;
  s.xOffset = s.xLag = s.xVelocity = 0;
  s.yOffset = s.yLag = s.yVelocity = 0;
  s.rotateOffset = s.rotateLag = s.rotateVelocity = 0;
  s.scaleOffset = s.scaleLag = s.scaleVelocity = 0;
}
const DEFAULT_PHYSICS_ENVIRONMENT = Object.freeze({ wind: Object.freeze([1, 0]), gravity: Object.freeze([0, 1]) });
function translatePhysics(ctx, x, y, scope) {
  for (const [name, s] of ctx.states) {
    if (scope !== void 0 && !scope.has(name)) continue;
    s.ux -= x;
    s.uy -= y;
    s.cx -= x;
    s.cy -= y;
  }
}
function rotatePhysics(ctx, x, y, degrees, scope) {
  const r = degrees * RUNTIME_RAD;
  const cos = Math.cos(r);
  const sin = Math.sin(r);
  for (const [name, s] of ctx.states) {
    if (scope !== void 0 && !scope.has(name)) continue;
    const dx = s.cx - x;
    const dy = s.cy - y;
    const tx = dx * cos - dy * sin - dx;
    const ty = dx * sin + dy * cos - dy;
    s.ux -= tx;
    s.uy -= ty;
    s.cx -= tx;
    s.cy -= ty;
  }
}
function physicsState(ctx, name) {
  let s = ctx.states.get(name);
  if (s === void 0) {
    s = freshPhysicsState$1();
    ctx.states.set(name, s);
  }
  return s;
}
const PI2$1 = RUNTIME_PI * 2;
const INV_PI2$1 = 1 / PI2$1;
function physicsDrives(r) {
  return { x: r.x > 0, y: r.y > 0, rotateOrShearX: r.rotate > 0 || r.shearX > 0, scaleX: r.scaleX > 0 };
}
function stepPhysics(r, w, length, ctx) {
  const mix = r.mix;
  if (mix === 0) return false;
  const s = physicsState(ctx, r.name);
  const { x, y, rotateOrShearX, scaleX } = physicsDrives(r);
  const l = length;
  if (ctx.phase === "reset") resetPhysicsState$1(s, ctx.time);
  const delta = Math.max(ctx.time - s.lastTime, 0);
  const shown = Math.max(0, 1 - s.remaining / r.step);
  s.remaining += delta;
  s.lastTime = ctx.time;
  const bx = w.worldX;
  const by = w.worldY;
  const env = ctx.env ?? DEFAULT_PHYSICS_ENVIRONMENT;
  let z = 0;
  if (s.pending) {
    s.pending = false;
    s.ux = bx;
    s.uy = by;
  } else {
    let a = s.remaining;
    const i = r.inertia;
    const t = r.step;
    const f = r.referenceScale;
    let d = -1;
    const qx = r.limit * delta;
    const qy = qx;
    if (x || y) {
      if (x) {
        const u = (s.ux - bx) * i;
        s.xOffset += u > qx ? qx : u < -qx ? -qx : u;
        s.ux = bx;
      }
      if (y) {
        const u = (s.uy - by) * i;
        s.yOffset += u > qy ? qy : u < -qy ? -qy : u;
        s.uy = by;
      }
      if (a >= t) {
        d = Math.pow(r.damping, 60 * t);
        const m = r.massInverse * t;
        const e = r.strength;
        const wind = r.wind * f;
        const g = r.gravity * f;
        const ax = wind * env.wind[0] + g * env.gravity[0];
        const ay = wind * env.wind[1] + g * env.gravity[1];
        const xs = s.xOffset;
        const ys = s.yOffset;
        do {
          if (x) {
            s.xVelocity += (ax - s.xOffset * e) * m;
            s.xOffset += s.xVelocity * t;
            s.xVelocity *= d;
          }
          if (y) {
            s.yVelocity -= (ay + s.yOffset * e) * m;
            s.yOffset += s.yVelocity * t;
            s.yVelocity *= d;
          }
          a -= t;
        } while (a >= t);
        s.xLag = s.xOffset - xs;
        s.yLag = s.yOffset - ys;
      }
      z = Math.max(0, 1 - a / t);
      if (x) w.worldX += (s.xOffset - s.xLag * z) * mix * r.x;
      if (y) w.worldY += (s.yOffset - s.yLag * z) * mix * r.y;
    }
    if (rotateOrShearX || scaleX) {
      const ca = Math.atan2(w.c, w.a);
      let c = 0;
      let sn = 0;
      let mr = 0;
      let dx = s.cx - w.worldX;
      let dy = s.cy - w.worldY;
      if (dx > qx) dx = qx;
      else if (dx < -qx) dx = -qx;
      if (dy > qy) dy = qy;
      else if (dy < -qy) dy = -qy;
      if (rotateOrShearX) {
        mr = (r.rotate + r.shearX) * mix;
        const lagged = s.rotateLag * shown;
        let rr = Math.atan2(dy + s.ty, dx + s.tx) - ca - (s.rotateOffset - lagged) * mr;
        s.rotateOffset += (rr - Math.ceil(rr * INV_PI2$1 - 0.5) * PI2$1) * i;
        rr = (s.rotateOffset - lagged) * mr + ca;
        c = Math.cos(rr);
        sn = Math.sin(rr);
        if (scaleX) {
          rr = l * Math.sqrt(w.a * w.a + w.c * w.c);
          if (rr > 0) s.scaleOffset += (dx * c + dy * sn) * i / rr;
        }
      } else {
        c = Math.cos(ca);
        sn = Math.sin(ca);
        const rr = l * Math.sqrt(w.a * w.a + w.c * w.c) - s.scaleLag * shown;
        if (rr > 0) s.scaleOffset += (dx * c + dy * sn) * i / rr;
      }
      a = s.remaining;
      if (a >= t) {
        if (d === -1) d = Math.pow(r.damping, 60 * t);
        const m = r.massInverse * t;
        const e = r.strength;
        const ax = r.wind * env.wind[0] + r.gravity * env.gravity[0];
        const ay = r.wind * env.wind[1] + r.gravity * env.gravity[1];
        const h = l / f;
        const rs = s.rotateOffset;
        const ss = s.scaleOffset;
        for (; ; ) {
          a -= t;
          if (scaleX) {
            s.scaleVelocity += (ax * c - ay * sn - s.scaleOffset * e) * m;
            s.scaleOffset += s.scaleVelocity * t;
            s.scaleVelocity *= d;
          }
          if (rotateOrShearX) {
            s.rotateVelocity -= ((ax * sn + ay * c) * h + s.rotateOffset * e) * m;
            s.rotateOffset += s.rotateVelocity * t;
            s.rotateVelocity *= d;
            if (a < t) break;
            const rr = s.rotateOffset * mr + ca;
            c = Math.cos(rr);
            sn = Math.sin(rr);
          } else if (a < t) break;
        }
        s.rotateLag = s.rotateOffset - rs;
        s.scaleLag = s.scaleOffset - ss;
      }
      z = Math.max(0, 1 - a / t);
    }
    s.remaining = a;
  }
  s.cx = w.worldX;
  s.cy = w.worldY;
  if (rotateOrShearX) {
    let o = (s.rotateOffset - s.rotateLag * z) * mix;
    let sn = 0;
    let c = 0;
    let a = 0;
    if (r.shearX > 0) {
      let rr = 0;
      if (r.rotate > 0) {
        rr = o * r.rotate;
        sn = Math.sin(rr);
        c = Math.cos(rr);
        a = w.b;
        w.b = c * a - sn * w.d;
        w.d = sn * a + c * w.d;
      }
      rr += o * r.shearX;
      sn = Math.sin(rr);
      c = Math.cos(rr);
      a = w.a;
      w.a = c * a - sn * w.c;
      w.c = sn * a + c * w.c;
    } else {
      o *= r.rotate;
      sn = Math.sin(o);
      c = Math.cos(o);
      a = w.a;
      w.a = c * a - sn * w.c;
      w.c = sn * a + c * w.c;
      a = w.b;
      w.b = c * a - sn * w.d;
      w.d = sn * a + c * w.d;
    }
  }
  if (scaleX) {
    const k = 1 + (s.scaleOffset - s.scaleLag * z) * mix * r.scaleX;
    w.a *= k;
    w.c *= k;
    if (r.scaleYMode === "Uniform") {
      w.b *= k;
      w.d *= k;
    } else if (r.scaleYMode === "Volume") {
      const magnitude = Math.abs(k);
      const transverse = magnitude >= 0.7 ? 1 / magnitude : 4 - 3.67347 * magnitude;
      w.b *= transverse;
      w.d *= transverse;
    }
  }
  s.tx = l * w.a;
  s.ty = l * w.c;
  return true;
}
function stepPhysicsRecords(records, keyed, t, active, ctx, before) {
  const physics = records.filter((r) => r.kind === "physics");
  const posed = posedPhysics(physics, keyed, t, ctx.last, (r) => physicsActive(r, active), {}, ctx.loop === true && t < ctx.last);
  ctx.last = t;
  ctx.setupRecords = new Map(physics.map((r) => [r.name, r]));
  ctx.keyedNow = new Set(keyed.flatMap((tl) => tl.kind === "reset" ? [] : (tl.name === EVERY_GLOBAL_PHYSICS ? unnamedPhysicsTargets(physics, tl.kind, (r) => physicsActive(r, active)).map((r) => r.name) : [tl.name]).map((n) => `${n}/${tl.kind === "mass" ? "massInverse" : tl.kind}`)));
  for (const name of posed.reset) resetPhysicsState$1(physicsState(ctx, name), before);
  return records.map((r) => r.kind === "physics" ? posed.records.get(r.name) : r);
}
function freshStepContext(step) {
  return { phase: "reset", time: 0, states: /* @__PURE__ */ new Map(), last: -1, ...step ? { step } : {} };
}
function steppedPreviousPassWhy(doc) {
  const reads = previousPassSlotBones(doc, activeBones(doc));
  return reads.length === 0 ? null : `${reads.map((r) => `path constraint "${r.constraint}" reads slot bone "${r.bone}" from the previous pose`).join("; ")} — under the step the previous pose is the previous step's, which the stepped walk does not carry`;
}
const SLIDER_FIELDS = ["animation", "additive", "loop", "mix", "bone", "property", "from", "to", "scale", "max", "local", "time", "skin"];
const isRecord$5 = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
function readSliderRecord(raw, name, where, bones, animations, problems) {
  const before = problems.length;
  for (const key of Object.keys(raw)) {
    if (key === "kind" || key === "name" || key === "declaredIn") continue;
    if (!SLIDER_FIELDS.includes(key)) problems.push(`${where}: field "${key}" is not one this reader knows; it reads [${SLIDER_FIELDS.join(", ")}]`);
  }
  const num2 = (key, dflt) => {
    const v = raw[key];
    if (v === void 0) return dflt;
    if (typeof v !== "number" || !Number.isFinite(v)) {
      problems.push(`${where}: ${key} is ${JSON.stringify(v)}, not a finite number`);
      return dflt;
    }
    return v;
  };
  const flag2 = (key) => {
    const v = raw[key];
    if (v === void 0) return false;
    if (typeof v !== "boolean") {
      problems.push(`${where}: ${key} is ${JSON.stringify(v)}, not a boolean`);
      return false;
    }
    return v;
  };
  const anim = animations.find((a) => a.name === raw.animation);
  if (anim === void 0) problems.push(`${where}: a slider's animation is ${JSON.stringify(raw.animation)}, not an animation of this document`);
  const byName = new Map(bones.map((b) => [b.name, b]));
  let bone2 = null;
  if (raw.bone !== void 0) {
    if (typeof raw.bone !== "string" || !byName.has(raw.bone)) problems.push(`${where}: bone is ${JSON.stringify(raw.bone)}, not a bone of this document`);
    else bone2 = raw.bone;
  }
  let property = "rotate";
  if (raw.property !== void 0) {
    const p = TRANSFORM_PROPERTIES.find((x) => x === raw.property);
    if (p === void 0) problems.push(`${where}: property is ${JSON.stringify(raw.property)}, none of ${TRANSFORM_PROPERTIES.join(", ")}`);
    else property = p;
  }
  num2("max", 0);
  const loop = flag2("loop");
  const setup = /* @__PURE__ */ new Map();
  for (const target of anim?.timelines.bones ?? []) {
    const b = byName.get(target.name);
    if (b !== void 0) setup.set(b.name, b);
  }
  const record2 = {
    kind: "slider",
    name,
    animation: anim?.name ?? "",
    timelines: anim?.timelines ?? { declared: 0, duration: 0, bones: [], slots: [], later: [], attachments: [], drawOrder: [], events: [] },
    physics: [],
    setup,
    additive: flag2("additive"),
    loop,
    mix: num2("mix", 1),
    time: num2("time", 0),
    bone: bone2,
    property,
    from: num2("from", 0),
    to: num2("to", 0),
    scale: num2("scale", 1),
    local: flag2("local"),
    skin: flag2("skin"),
    listedBySkin: false
  };
  return problems.length === before ? record2 : void 0;
}
function readSliderTimelines(value, label, declared, problems) {
  const out = [];
  if (!Array.isArray(value)) return out;
  value.forEach((entry, i) => {
    const at = `${label}.constraints.slider[${i}]`;
    if (!isRecord$5(entry) || typeof entry.name !== "string") {
      problems.push(`${at} names no slider`);
      return;
    }
    if (!declared.some((c) => c.kind === "slider" && c.name === entry.name)) problems.push(`${at}: "${entry.name}" is not a slider of this document`);
    const tl = { name: entry.name, time: null, mix: null };
    if (!Array.isArray(entry.timelines)) {
      problems.push(`${at}: timelines is not a list`);
      return;
    }
    entry.timelines.forEach((raw, j) => {
      const tat = `${at}.timelines[${j}]`;
      if (!isRecord$5(raw) || raw.name !== "time" && raw.name !== "mix") {
        problems.push(`${tat}: ${JSON.stringify(isRecord$5(raw) ? raw.name : raw)} is not a slider timeline; a slider keys time and mix`);
        return;
      }
      const which = raw.name;
      if (tl[which] !== null) problems.push(`${tat}: "${which}" is keyed twice on slider "${entry.name}"`);
      tl[which] = readKeys(raw.keys, `${tat} "${which}"`, problems);
    });
    out.push(tl);
  });
  return out;
}
function readKeys(value, at, problems) {
  const keys = [];
  if (!Array.isArray(value) || value.length === 0) {
    problems.push(`${at}: keys is not a non-empty list`);
    return keys;
  }
  let last = -Infinity;
  value.forEach((k, j) => {
    const kat = `${at}.keys[${j}]`;
    if (!isRecord$5(k)) {
      problems.push(`${kat} is not an object`);
      return;
    }
    for (const key of Object.keys(k)) if (key !== "time" && key !== "value" && key !== "curve") problems.push(`${kat}: field "${key}" is not one this reader knows; it reads [time, value, curve]`);
    const time = k.time;
    if (typeof time !== "number" || !Number.isFinite(time) || time < 0) {
      problems.push(`${kat}: time is ${JSON.stringify(time)}, not a finite time at or after 0`);
      return;
    }
    if (time <= last) problems.push(`${kat}: time ${time} is not after the key before it — the writer refuses key times that do not strictly increase`);
    last = Math.max(last, time);
    let v = 1;
    if (k.value !== void 0) {
      if (typeof k.value !== "number" || !Number.isFinite(k.value)) problems.push(`${kat}: value is ${JSON.stringify(k.value)}, not a finite number`);
      else v = k.value;
    }
    let curve = "linear";
    if (k.curve !== void 0) {
      if (j === value.length - 1) problems.push(`${kat}: the last key carries a curve, which eases to no key — the writer refuses it`);
      else if (k.curve === "stepped") curve = "stepped";
      else if (Array.isArray(k.curve) && k.curve.length === 4 && k.curve.every((n) => typeof n === "number" && Number.isFinite(n))) curve = k.curve;
      else problems.push(`${kat}: curve is ${JSON.stringify(k.curve)}, not "stepped" nor 4 finite numbers`);
    }
    keys.push({ time: Math.fround(time), values: [Math.fround(v)], stated: { time, values: [v] }, curve });
  });
  return keys;
}
function posedSlider(r, timelines, t, plant = {}) {
  const tl = timelines.find((x) => x.name === r.name);
  if (tl === void 0) return r;
  const search = plant.search ?? keyIndexAt;
  const channel2 = plant.channel ?? channelAt;
  const at = (keys, own) => {
    if (keys === null) return own;
    const i = search(keys, t);
    return i < 0 ? own : own + (channel2(keys, i, 0, t) - own) * 1;
  };
  return { ...r, time: at(tl.time, r.time), mix: at(tl.mix, r.mix) };
}
function sliderTime(r, value) {
  if (r.bone === null) return value;
  const time = r.to + (value - r.from) * r.scale;
  const d = r.timelines.duration;
  if (r.loop && d === 0) return 0;
  return r.loop ? d + time % d : Math.max(0, time);
}
const ZERO_OFFSETS = { rotate: 0, x: 0, y: 0, scaleX: 0, scaleY: 0, shearY: 0 };
function valuesAt$1(keys, t) {
  const i = keyIndexAt(keys, t);
  if (i < 0) return null;
  return keys[i].values.map((_v, c) => channelAt(keys, i, c, t));
}
function applySlider(state, r, applied, physics) {
  if (r.mix === 0) return [];
  const input = r.bone === null ? r.time : sourceValue(state, { source: r.bone, localSource: r.local, offsets: ZERO_OFFSETS }, r.property);
  const time = sliderTime(r, input);
  const d = r.timelines.duration;
  const at = r.loop && d !== 0 ? time % d : time;
  applied?.push({ name: r.name, input, timelines: r.timelines, at, alpha: r.mix, additive: r.additive, time });
  const alpha = r.mix;
  if (physics !== void 0 && state.rules.sliderWritesPhysics) applySliderPhysics(r, at, alpha, physics);
  const changed = [];
  for (const target of r.timelines.bones) {
    const index = state.index.get(target.name);
    const setup = r.setup.get(target.name);
    if (index === void 0 || setup === void 0) continue;
    const b = state.bones[index];
    let wrote = false;
    for (const tl of target.timelines) {
      if (tl.kind === "inherit") {
        const i = keyIndexAt(tl.keys, at);
        if (i < 0) continue;
        b.inheritMode = tl.keys[i].mode;
        wrote = true;
        continue;
      }
      const v = valuesAt$1(tl.keys, at);
      if (v === null) continue;
      wrote = true;
      const add = (field, i) => {
        const current = b[field] ?? 0;
        b[field] = r.additive ? current + v[i] * alpha : current + ((setup[field] ?? 0) + v[i] - current) * alpha;
      };
      const times2 = (field, i) => {
        const current = b[field] ?? 1;
        const s = setup[field] ?? 1;
        if (r.additive) {
          b[field] = state.rules.sliderAdditiveScaleProduct ? current + (v[i] * s - s) * alpha : current + (v[i] - 1) * s * alpha;
          return;
        }
        const target2 = s * v[i];
        if (alpha === 1 && state.rules.sliderScaleMixOneIsTarget) {
          b[field] = target2;
          return;
        }
        const from = Math.abs(current) * Math.sign(target2);
        b[field] = from + (target2 - from) * alpha;
      };
      switch (tl.kind) {
        case "rotate":
          add("rotation", 0);
          break;
        case "translate":
          add("x", 0);
          add("y", 1);
          break;
        case "translatex":
          add("x", 0);
          break;
        case "translatey":
          add("y", 0);
          break;
        case "shear":
          add("shearX", 0);
          add("shearY", 1);
          break;
        case "shearx":
          add("shearX", 0);
          break;
        case "sheary":
          add("shearY", 0);
          break;
        case "scale":
          times2("scaleX", 0);
          times2("scaleY", 1);
          break;
        case "scalex":
          times2("scaleX", 0);
          break;
        case "scaley":
          times2("scaleY", 0);
          break;
      }
    }
    if (wrote || state.rules.sliderReposesKeyedBones && target.timelines.length > 0) changed.push(target.name);
  }
  return changed;
}
function sliderPhysicsTarget(records, active, ctx, rules) {
  const posed = new Map(records.flatMap((r) => r.kind === "physics" ? [[r.name, r]] : []));
  const out = new Map(posed);
  const written = /* @__PURE__ */ new Map();
  if (!rules.sliderPhysicsLastsOnePass) {
    for (const [name, fields] of ctx.carried ?? /* @__PURE__ */ new Map()) {
      const r = out.get(name);
      if (r === void 0) continue;
      const next = { ...r };
      const kept = {};
      for (const [f, v] of Object.entries(fields)) {
        if (ctx.keyedNow?.has(`${name}/${f}`)) continue;
        next[f] = v;
        kept[f] = v;
      }
      out.set(name, next);
      written.set(name, kept);
    }
    ctx.carried = written;
  }
  return { records: out, setup: ctx.setupRecords ?? posed, active: (r) => physicsActive(r, active), rules, ctx, written };
}
const PHYSICS_ADDS = /* @__PURE__ */ new Set(["wind", "gravity"]);
function applySliderPhysics(r, at, alpha, target) {
  const rules = target.rules;
  for (const tl of r.physics) {
    const named = target.records.get(tl.name);
    const targets = tl.name === EVERY_GLOBAL_PHYSICS ? unnamedPhysicsTargets([...target.records.values()], tl.kind, target.active) : named !== void 0 && target.active(named) ? [named] : [];
    if (tl.kind === "reset") {
      if (!rules.sliderPhysicsResetIsDead && tl.keys.some((k) => k.time <= at)) for (const p of targets) resetPhysicsState$1(physicsState(target.ctx, p.name), target.ctx.time);
      continue;
    }
    const i = keyIndexAt(tl.keys, at);
    if (i < 0) continue;
    const v = channelAt(tl.keys, i, 0, at);
    const adds = r.additive && (PHYSICS_ADDS.has(tl.kind) || !rules.sliderPhysicsAddsWindGravityOnly);
    for (const p of targets) {
      const from = rules.sliderPhysicsFromCurrent ? p : target.setup.get(p.name);
      const next = { ...p };
      let field;
      if (tl.kind === "mass") {
        field = "massInverse";
        if (rules.sliderPhysicsBlendsMass) {
          const m = 1 / from.massInverse;
          next.massInverse = 1 / (adds ? 1 / p.massInverse + v * alpha : m + (v - m) * alpha);
        } else next.massInverse = adds ? p.massInverse + 1 / v * alpha : from.massInverse + (1 / v - from.massInverse) * alpha;
      } else {
        field = tl.kind;
        next[field] = adds ? p[field] + v * alpha : from[field] + (v - from[field]) * alpha;
      }
      target.records.set(p.name, next);
      if (!rules.sliderPhysicsLastsOnePass) target.written.set(p.name, { ...target.written.get(p.name), [field]: next[field] });
    }
  }
}
const clamp01$3 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
const COLOUR_CHANNELS$1 = { rgba: [0, 1, 2, 3], rgb: [0, 1, 2], alpha: [3], rgba2: [0, 1, 2, 3, 4, 5, 6], rgb2: [0, 1, 2, 4, 5, 6] };
function applySliderSlots(slot, pose, applications) {
  for (const app of applications) {
    for (const target of app.timelines.slots) {
      if (target.name !== slot) continue;
      for (const tl of target.timelines) {
        if (tl.kind === "attachment") {
          const i = keyIndexAt(tl.keys, app.at);
          if (i >= 0) pose.placeholder = tl.keys[i].name ?? null;
          continue;
        }
        const v = valuesAt$1(tl.keys, app.at);
        if (v === null) continue;
        COLOUR_CHANNELS$1[tl.kind].forEach((at, i) => {
          if (at < 4) pose.light[at] = app.alpha === 1 ? clamp01$3(v[i]) : clamp01$3(pose.light[at] + (v[i] - pose.light[at]) * app.alpha);
          else if (pose.dark !== null) pose.dark[at - 4] = app.alpha === 1 ? clamp01$3(v[i]) : clamp01$3(pose.dark[at - 4] + (v[i] - pose.dark[at - 4]) * app.alpha);
        });
      }
    }
  }
}
function sliderBonesWhy(doc) {
  const found = [];
  for (const c of doc.constraints) {
    if (c.kind !== "slider") continue;
    const anim = doc.animations.find((a) => a.name === c.animation);
    if (anim === void 0) continue;
    const k = anim.constraints;
    const sliderTimelines = k.slider.reduce((n, s) => n + (s.time === null ? 0 : 1) + (s.mix === null ? 0 : 1), 0);
    const paths = k.path.reduce((n, p) => n + [p.position, p.spacing, p.mix].filter((x) => x !== void 0).length, 0);
    const kinds = [k.ik.length > 0 ? "ik" : null, k.transform.length > 0 ? "transform" : null, paths > 0 ? "path" : null, sliderTimelines > 0 ? "slider" : null].filter((x) => x !== null);
    if (kinds.length > 0) found.push(`slider "${c.name}" applies animation "${c.animation}", which keys ${kinds.join(", ")} constraint timelines — a slider writing a later constraint's pose is not posed by this cut`);
    const walked = doc.constraints.flatMap((p) => p.record?.kind === "path" ? [p.record.slot] : []);
    const deformsPath = anim.timelines.attachments.filter((a) => a.deform !== null && walked.includes(a.slot) && doc.skins.find((s) => s.name === a.skin)?.attachments[a.slot]?.[a.attachment]?.geometry?.kind === "path");
    if (deformsPath.length > 0) found.push(`slider "${c.name}" applies animation "${c.animation}", which deforms walked path attachment(s) ${deformsPath.map((a) => `"${a.skin}/${a.slot}/${a.attachment}"`).join(", ")} — a slider's deform of a curve a path constraint walks is not posed by this cut`);
  }
  return found.length === 0 ? null : found.join("; ");
}
const DEG$1 = 180 / RUNTIME_PI;
const RAD$1 = RUNTIME_PI / 180;
const ADMITTED_CONSTRAINT_KINDS = ["ik", "transform", "path", "physics", "slider"];
const TRANSFORM_PROPERTIES = ["rotate", "x", "y", "scaleX", "scaleY", "shearY"];
const TRANSFORM_MIXES = { rotate: "mixRotate", x: "mixX", y: "mixY", scaleX: "mixScaleX", scaleY: "mixScaleY", shearY: "mixShearY" };
const TRANSFORM_OFFSETS = { rotate: "rotation", x: "x", y: "y", scaleX: "scaleX", scaleY: "scaleY", shearY: "shearY" };
const IK_SCALE_Y_MODES = ["none", "uniform", "volume"];
const CONSTRAINT_FIELDS = {
  ik: ["bones", "target", "scaleY", "mix", "softness", "bendPositive", "compress", "stretch", "skin"],
  transform: ["bones", "source", "properties", "localSource", "localTarget", "additive", "clamp", "rotation", "x", "y", "scaleX", "scaleY", "shearY", "mixRotate", "mixX", "mixY", "mixScaleX", "mixScaleY", "mixShearY", "skin"]
};
const isRecord$4 = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
function unknownFields$1(record2, known, where, problems) {
  for (const key of Object.keys(record2)) if (!known.includes(key)) problems.push(`${where}: field "${key}" is not one this reader knows; it reads [${known.join(", ")}]`);
}
function num(raw, key, dflt, where, problems) {
  const v = raw[key];
  if (v === void 0) return dflt;
  if (typeof v !== "number" || !Number.isFinite(v)) {
    problems.push(`${where}: ${key} is ${JSON.stringify(v)}, not a finite number`);
    return dflt;
  }
  return v;
}
function flag(raw, key, dflt, where, problems) {
  const v = raw[key];
  if (v === void 0) return dflt;
  if (typeof v !== "boolean") {
    problems.push(`${where}: ${key} is ${JSON.stringify(v)}, not a boolean`);
    return dflt;
  }
  return v;
}
function boneList(raw, bones, where, problems) {
  if (!Array.isArray(raw.bones) || raw.bones.length === 0) {
    problems.push(`${where}: bones is ${JSON.stringify(raw.bones)}, not a non-empty list of bone names`);
    return [];
  }
  const out = [];
  raw.bones.forEach((b, i) => {
    if (typeof b !== "string" || !bones.has(b)) problems.push(`${where}: bones[${i}] ${JSON.stringify(b)} is not a bone of this document`);
    else out.push(b);
  });
  return out;
}
function boneRef(raw, key, bones, where, problems) {
  const v = raw[key];
  if (typeof v !== "string" || !bones.has(v)) {
    problems.push(`${where}: ${key} is ${JSON.stringify(v)}, not a bone of this document`);
    return "";
  }
  return v;
}
function resolvedMix(raw, property, driven, where, problems) {
  const stated = raw[TRANSFORM_MIXES[property]];
  if (stated !== void 0) return num(raw, TRANSFORM_MIXES[property], 0, where, problems);
  if (property === "y") return driven.has("x") ? resolvedMix(raw, "x", driven, where, problems) : 0;
  if (property === "scaleY") return driven.has("scaleX") ? resolvedMix(raw, "scaleX", driven, where, problems) : 0;
  return driven.has(property) ? 1 : 0;
}
function readConstraintRecord(raw, kind, name, where, bones, parents, problems) {
  const before = problems.length;
  const rest = { ...raw };
  delete rest.kind;
  delete rest.name;
  delete rest.declaredIn;
  unknownFields$1(rest, CONSTRAINT_FIELDS[kind], where, problems);
  const list = boneList(raw, bones, where, problems);
  const skin = flag(raw, "skin", false, where, problems);
  if (kind === "ik") {
    const target = boneRef(raw, "target", bones, where, problems);
    if (list.length > 2) problems.push(`${where}: an ik constraint names ${list.length} bones; the format takes one or two`);
    if (list.length >= 1 && parents.get(list[0]) === void 0) problems.push(`${where}: its first bone "${list[0]}" is the root; spine-core throws posing an ik constraint on a bone with no parent`);
    if (list.length === 2 && parents.get(list[1]) !== list[0]) problems.push(`${where}: "${list[1]}" is not a child of "${list[0]}"; a two-bone ik needs the second bone directly under the first`);
    let scaleY = "none";
    if (raw.scaleY !== void 0) {
      const folded = typeof raw.scaleY === "string" && raw.scaleY.length > 0 ? raw.scaleY[0].toLowerCase() + raw.scaleY.slice(1) : "";
      const mode = IK_SCALE_Y_MODES.find((m) => m === folded);
      if (mode === void 0) problems.push(`${where}: scaleY is ${JSON.stringify(raw.scaleY)}, none of ${IK_SCALE_Y_MODES.join(", ")}`);
      else scaleY = mode;
    }
    const record22 = {
      kind,
      name,
      bones: list,
      target,
      scaleY,
      skin,
      listedBySkin: false,
      mix: num(raw, "mix", 1, where, problems),
      softness: num(raw, "softness", 0, where, problems),
      bendPositive: flag(raw, "bendPositive", true, where, problems),
      compress: flag(raw, "compress", false, where, problems),
      stretch: flag(raw, "stretch", false, where, problems)
    };
    return problems.length === before ? record22 : void 0;
  }
  const source = boneRef(raw, "source", bones, where, problems);
  const properties = [];
  const driven = /* @__PURE__ */ new Set();
  if (raw.properties !== void 0 && !isRecord$4(raw.properties)) problems.push(`${where}: properties is not an object`);
  else if (isRecord$4(raw.properties)) {
    for (const [fromName, fromRaw] of Object.entries(raw.properties)) {
      const at = `${where}.properties.${fromName}`;
      const from = TRANSFORM_PROPERTIES.find((p) => p === fromName);
      if (from === void 0) {
        problems.push(`${at}: "${fromName}" is none of ${TRANSFORM_PROPERTIES.join(", ")}`);
        continue;
      }
      if (!isRecord$4(fromRaw)) {
        problems.push(`${at} is not an object`);
        continue;
      }
      unknownFields$1(fromRaw, ["offset", "to"], at, problems);
      const to = [];
      if (!isRecord$4(fromRaw.to)) problems.push(`${at}: to is not an object`);
      else {
        for (const [toName, toRaw] of Object.entries(fromRaw.to)) {
          const at2 = `${at}.to.${toName}`;
          const property = TRANSFORM_PROPERTIES.find((p) => p === toName);
          if (property === void 0) {
            problems.push(`${at2}: "${toName}" is none of ${TRANSFORM_PROPERTIES.join(", ")}`);
            continue;
          }
          if (!isRecord$4(toRaw)) {
            problems.push(`${at2} is not an object`);
            continue;
          }
          unknownFields$1(toRaw, ["offset", "scale", "max"], at2, problems);
          to.push({ property, offset: num(toRaw, "offset", 0, at2, problems), scale: num(toRaw, "scale", 1, at2, problems), max: num(toRaw, "max", 1, at2, problems) });
          driven.add(property);
        }
      }
      properties.push({ property: from, offset: num(fromRaw, "offset", 0, at, problems), to });
    }
  }
  const offsets = {};
  const mixes = {};
  for (const p of TRANSFORM_PROPERTIES) {
    offsets[p] = num(raw, TRANSFORM_OFFSETS[p], 0, where, problems);
    mixes[p] = resolvedMix(raw, p, driven, where, problems);
  }
  const record2 = {
    kind,
    name,
    bones: list,
    source,
    properties,
    skin,
    listedBySkin: false,
    offsets,
    mixes,
    localSource: flag(raw, "localSource", false, where, problems),
    localTarget: flag(raw, "localTarget", false, where, problems),
    additive: flag(raw, "additive", false, where, problems),
    clamp: flag(raw, "clamp", false, where, problems)
  };
  return problems.length === before ? record2 : void 0;
}
const IK_KEY_CHANNELS = ["mix", "softness"];
const TRANSFORM_KEY_CHANNELS = ["mixRotate", "mixX", "mixY", "mixScaleX", "mixScaleY", "mixShearY"];
function keyCurve(raw, channels2, last, at, problems) {
  const curve = raw.curve;
  if (curve === void 0) return "linear";
  if (last) {
    problems.push(`${at}: the last key carries a curve, which eases to no key — the writer refuses it`);
    return "linear";
  }
  if (curve === "stepped") return "stepped";
  if (!Array.isArray(curve) || curve.length !== channels2 * 4 || !curve.every((n) => typeof n === "number" && Number.isFinite(n))) {
    problems.push(`${at}: curve is ${JSON.stringify(curve)}, not "stepped" nor ${channels2 * 4} finite numbers (four per channel)`);
    return "linear";
  }
  return curve;
}
function readConstraintTimelines(value, label, declared, problems) {
  const out = { ik: [], transform: [], path: [], physics: 0, slider: [] };
  if (!isRecord$4(value)) return out;
  out.path = readPathTimelines(value.path, label, new Set(declared.filter((c) => c.kind === "path").map((c) => c.name)), problems);
  out.physics = physicsTimelineCount(value.physics);
  out.physicsKeyed = readPhysicsTimelines(value.physics, label, new Set(declared.filter((c) => c.kind === "physics").map((c) => c.name)), problems);
  out.slider = readSliderTimelines(value.slider, label, declared, problems);
  for (const kind of ["ik", "transform"]) {
    const list = value[kind];
    if (!Array.isArray(list)) continue;
    list.forEach((entry, i) => {
      const at = `${label}.constraints.${kind}[${i}]`;
      if (!isRecord$4(entry) || typeof entry.name !== "string") {
        problems.push(`${at} names no constraint`);
        return;
      }
      if (!declared.some((c) => c.kind === kind && c.name === entry.name)) problems.push(`${at}: "${entry.name}" is not a ${kind} constraint of this document`);
      const rawKeys = entry.keys;
      if (!Array.isArray(rawKeys) || rawKeys.length === 0) {
        problems.push(`${at}: keys is not a non-empty list`);
        return;
      }
      const channels2 = kind === "ik" ? IK_KEY_CHANNELS : TRANSFORM_KEY_CHANNELS;
      const known = kind === "ik" ? ["time", ...IK_KEY_CHANNELS, "bendPositive", "compress", "stretch", "curve"] : ["time", ...TRANSFORM_KEY_CHANNELS, "curve"];
      let last = -Infinity;
      const keys = [];
      rawKeys.forEach((k, j) => {
        const kat = `${at}.keys[${j}]`;
        if (!isRecord$4(k)) {
          problems.push(`${kat} is not an object`);
          return;
        }
        unknownFields$1(k, known, kat, problems);
        const time = k.time;
        if (typeof time !== "number" || !Number.isFinite(time) || time < 0) {
          problems.push(`${kat}: time is ${JSON.stringify(time)}, not a finite time at or after 0`);
          return;
        }
        if (time <= last) problems.push(`${kat}: time ${time} is not after the key before it — the writer refuses key times that do not strictly increase`);
        last = Math.max(last, time);
        const stated = channels2.map((c) => {
          if (kind === "transform" && c === "mixY" && k.mixY === void 0) return num(k, "mixX", 1, kat, problems);
          return num(k, c, c === "softness" ? 0 : 1, kat, problems);
        });
        keys.push({
          time: Math.fround(time),
          values: stated.map(Math.fround),
          stated: { time, values: stated },
          curve: keyCurve(k, channels2.length, j === rawKeys.length - 1, kat, problems),
          flags: { bendPositive: flag(k, "bendPositive", true, kat, problems), compress: flag(k, "compress", false, kat, problems), stretch: flag(k, "stretch", false, kat, problems) }
        });
      });
      if (kind === "ik") out.ik.push({ name: entry.name, keys });
      else out.transform.push({ name: entry.name, keys });
    });
  }
  return out;
}
function posedRecords(records, timelines, t, plant = {}) {
  const search = plant.search ?? keyIndexAt;
  const channel2 = plant.channel ?? channelAt;
  return records.map((r) => {
    if (timelines === null || r.kind === "physics") return r;
    if (r.kind === "slider") return posedSlider(r, timelines.slider, t, plant);
    if (r.kind === "path") {
      const tl2 = timelines.path.find((x) => x.name === r.name);
      if (tl2 === void 0) return r;
      const out = { ...r };
      for (const [kind, fields] of [["position", ["position"]], ["spacing", ["spacing"]], ["mix", ["mixRotate", "mixX", "mixY"]]]) {
        const keys = tl2[kind];
        if (keys === void 0) continue;
        const i2 = search(keys, t);
        if (i2 < 0) continue;
        fields.forEach((f, c) => out[f] = r[f] + (channel2(keys, i2, c, t) - r[f]) * 1);
      }
      return out;
    }
    if (r.kind === "ik") {
      const tl2 = timelines.ik.find((x) => x.name === r.name);
      if (tl2 === void 0) return r;
      const i2 = search(tl2.keys, t);
      if (i2 < 0) return r;
      return { ...r, mix: r.mix + (channel2(tl2.keys, i2, 0, t) - r.mix) * 1, softness: r.softness + (channel2(tl2.keys, i2, 1, t) - r.softness) * 1, ...tl2.keys[i2].flags };
    }
    const tl = timelines.transform.find((x) => x.name === r.name);
    if (tl === void 0) return r;
    const i = search(tl.keys, t);
    if (i < 0) return r;
    const mixes = {};
    TRANSFORM_PROPERTIES.forEach((p, c) => mixes[p] = r.mixes[p] + (channel2(tl.keys, i, c, t) - r.mixes[p]) * 1);
    return { ...r, mixes };
  });
}
function wrap180$1(r) {
  return r > 180 ? r - 360 : r <= -180 ? r + 360 : r;
}
const IDENTITY = { a: 1, b: 0, c: 0, d: 1, worldX: 0, worldY: 0 };
function modeOf(bone2) {
  const m = bone2.inheritMode;
  if (m === void 0 || m.length === 0) return "normal";
  const folded = m[0].toLowerCase() + m.slice(1);
  return folded === "onlyTranslation" || folded === "noRotationOrReflection" || folded === "noScale" || folded === "noScaleOrReflection" ? folded : "normal";
}
const RUNTIME_SOLVER_RULES = {
  ikCollapsedDet: 1e-5,
  ikXAxisFloor: 1e-5,
  readBackCollapsed: true,
  offsetNegatedAtZeroDet: true,
  inactiveHoldsItsWorld: true,
  transformIgnoresBoneActivity: true,
  ikOverInactiveFresh: true,
  refuseHistoryLeak: true,
  readBackReflectedShear: true,
  readBackConformalInverse: true,
  readBackNoScaleFrame: true,
  additiveShearRightAngle: true,
  ikZeroScaleSignPositive: true,
  ikStretchMinLength: 1e-5,
  ikTwoBoneNearChild: 1e-5,
  sliderReposesKeyedBones: true,
  sliderAdditiveScaleProduct: true,
  sliderScaleMixOneIsTarget: true,
  sliderWritesPhysics: true,
  sliderPhysicsFromCurrent: true,
  sliderPhysicsAddsWindGravityOnly: true,
  sliderPhysicsBlendsMass: true,
  sliderPhysicsLastsOnePass: true,
  sliderPhysicsResetIsDead: true
};
function solverRules(plant) {
  return plant === void 0 ? RUNTIME_SOLVER_RULES : { ...RUNTIME_SOLVER_RULES, ...plant };
}
function volumeScaleY$1(scaleY, s) {
  return scaleY / (s < 0.7 ? 0.25 + s * 0.642857 : s);
}
function bone(state, name) {
  return state.bones[state.index.get(name)];
}
function parentWorld(state, b) {
  return b.parent === void 0 ? IDENTITY : state.world.get(b.parent);
}
function poseBone(state, b) {
  if (!state.active.has(b.name)) {
    if (!state.rules.inactiveHoldsItsWorld) state.world.set(b.name, { a: 0, b: 0, c: 0, d: 0, worldX: 0, worldY: 0 });
    return;
  }
  if (b.parent === void 0) {
    state.world.set(b.name, worldTransforms([b]).get(b.name));
    return;
  }
  const p = state.world.get(b.parent);
  const [a, bb, c, d] = modeMatrix(modeOf(b), p, b);
  const x = b.x ?? 0;
  const y = b.y ?? 0;
  state.world.set(b.name, { a, b: bb, c, d, worldX: p.a * x + p.b * y + p.worldX, worldY: p.c * x + p.d * y + p.worldY });
}
function localFromWorld(b, p, w, rules = RUNTIME_SOLVER_RULES) {
  const mode = b.parent === void 0 ? "normal" : modeOf(b);
  const pid = 1 / (p.a * p.d - p.b * p.c);
  const dx = w.worldX - p.worldX;
  const dy = w.worldY - p.worldY;
  b.x = dx * (p.d * pid) - dy * (p.b * pid);
  b.y = dy * (p.a * pid) - dx * (p.c * pid);
  b.shearX = 0;
  if (mode === "noScale" || mode === "noScaleOrReflection") {
    const det = p.a * p.d - p.b * p.c;
    const flip = mode === "noScale" && det < 0 ? -1 : 1;
    if (!rules.readBackNoScaleFrame) {
      const length = Math.sqrt(w.a * w.a + w.c * w.c);
      const [ux2, uy2] = [w.a / length, w.c / length];
      decompose(b, length, 0, ux2 * w.b + uy2 * w.d, (ux2 * w.d - uy2 * w.b) * flip, rules);
      b.rotation = Math.atan2((uy2 * p.a - ux2 * p.c) / det, (ux2 * p.d - uy2 * p.b) / det) * DEG$1;
      return;
    }
    const sign = det < 0 ? -1 : 1;
    const rotation = Math.atan2((p.a * w.c - p.c * w.a) * sign, (p.d * w.a - p.b * w.c) * sign) * DEG$1;
    const [ux, uy] = noScaleDirection([p.a, p.b, p.c, p.d], rotation);
    decompose(b, ux * w.a + uy * w.c, (ux * w.c - uy * w.a) * flip, ux * w.b + uy * w.d, (ux * w.d - uy * w.b) * flip, rules, "shearX");
    b.rotation = rotation;
    return;
  }
  let la;
  let lb;
  let lc;
  let ld;
  if (mode === "onlyTranslation") {
    [la, lb, lc, ld] = [w.a, w.b, w.c, w.d];
  } else if (mode === "noRotationOrReflection") {
    if (rules.readBackConformalInverse) {
      const xLengthInverse = 1 / (p.a * p.a + p.c * p.c);
      const detInverse = 1 / Math.abs(p.a * p.d - p.b * p.c);
      [la, lb, lc, ld] = [(p.a * w.a + p.c * w.c) * xLengthInverse, (p.a * w.b + p.c * w.d) * xLengthInverse, (p.a * w.c - p.c * w.a) * detInverse, (p.a * w.d - p.c * w.b) * detInverse];
    } else {
      const k = Math.abs(p.a * p.d - p.b * p.c) / (p.a * p.a + p.c * p.c);
      const [ca, cb, cc, cd] = [p.a, -p.c * k, p.c, p.a * k];
      const cdet = ca * cd - cb * cc;
      [la, lb, lc, ld] = [(cd * w.a - cb * w.c) / cdet, (cd * w.b - cb * w.d) / cdet, (ca * w.c - cc * w.a) / cdet, (ca * w.d - cc * w.b) / cdet];
    }
    decompose(b, la, lc, lb, ld, rules);
    b.rotation = (b.rotation ?? 0) + Math.atan2(p.c, p.a) * DEG$1;
    return;
  } else {
    const [ia, ib, ic, id] = [p.d * pid, p.b * pid, p.c * pid, p.a * pid];
    [la, lb, lc, ld] = [ia * w.a - ib * w.c, ia * w.b - ib * w.d, id * w.c - ic * w.a, id * w.d - ic * w.b];
  }
  decompose(b, la, lc, lb, ld, rules);
}
function decompose(b, la, lc, lb, ld, rules, xAngleIn = "rotation") {
  const sx = Math.sqrt(la * la + lc * lc);
  const yLength = Math.sqrt(lb * lb + ld * ld);
  if (rules.readBackCollapsed ? !(sx > 1e-4) : sx <= 1e-4) {
    b.scaleX = 0;
    b.scaleY = yLength;
    b.shearY = 0;
    b.rotation = !rules.readBackCollapsed || yLength > 1e-5 ? Math.atan2(ld, lb) * DEG$1 - 90 : 0;
    return;
  }
  const xAngle = Math.atan2(lc, la) * DEG$1;
  const det = la * ld - lb * lc;
  let yAngle = Math.atan2(ld, lb) * DEG$1;
  if (xAngleIn === "rotation") b.rotation = xAngle;
  else b.shearX = xAngle;
  b.scaleX = sx;
  b.scaleY = det < 0 ? -yLength : yLength;
  const from = xAngleIn === "rotation" ? xAngle : 0;
  let right = 90;
  if (det < 0) {
    if (rules.readBackReflectedShear) right = -90;
    else yAngle += 180;
  }
  let shear = yAngle - (from + right);
  shear = shear > 180 ? shear - 360 : shear < -180 ? shear + 360 : shear;
  b.shearY = !rules.readBackCollapsed || yLength > 1e-5 ? shear : 0;
}
function solveOne(state, c, frame2 = null) {
  const b = bone(state, c.bones[0]);
  const p = frame2 ?? parentWorld(state, b);
  const bw = state.world.get(b.name);
  const t = state.world.get(c.target);
  const mode = modeOf(b);
  let [pa, pb, pc, pd] = [p.a, p.b, p.c, p.d];
  let turn = 0;
  let lx;
  let ly;
  if (mode === "noRotationOrReflection") {
    const k = Math.abs(pa * pd - pb * pc) / Math.max(state.rules.ikXAxisFloor, pa * pa + pc * pc);
    pb = -pc * k;
    pd = pa * k;
    turn = Math.atan2(pc, pa) * DEG$1;
    const det = pa * pd - pb * pc;
    const x = t.worldX - p.worldX;
    const y = t.worldY - p.worldY;
    [lx, ly] = Math.abs(det) <= state.rules.ikCollapsedDet ? [0, 0] : [(x * pd - y * pb) / det - (b.x ?? 0), (y * pa - x * pc) / det - (b.y ?? 0)];
  } else {
    if (mode === "onlyTranslation") {
      lx = t.worldX - bw.worldX;
      ly = t.worldY - bw.worldY;
    } else {
      const det = pa * pd - pb * pc;
      const x = t.worldX - p.worldX;
      const y = t.worldY - p.worldY;
      [lx, ly] = Math.abs(det) <= state.rules.ikCollapsedDet ? [0, 0] : [(x * pd - y * pb) / det - (b.x ?? 0), (y * pa - x * pc) / det - (b.y ?? 0)];
    }
  }
  const rotation = b.rotation ?? 0;
  const scaleX = b.scaleX ?? 1;
  let r = -(b.shearX ?? 0) - rotation + turn + Math.atan2(ly, lx) * DEG$1;
  if (scaleX < 0) r += 180;
  b.rotation = rotation + wrap180$1(r) * c.mix;
  const len = (b.length ?? 0) * scaleX;
  if ((c.compress || c.stretch) && len > state.rules.ikStretchMinLength) {
    const wx = t.worldX - bw.worldX;
    const wy = t.worldY - bw.worldY;
    const d = mode === "noScale" || mode === "noScaleOrReflection" ? Math.sqrt(wx * wx + wy * wy) : Math.sqrt(lx * lx + ly * ly);
    if (c.compress && d < len || c.stretch && d > len) {
      const s = (d / len - 1) * c.mix + 1;
      b.scaleX = scaleX * s;
      if (c.scaleY === "uniform") b.scaleY = (b.scaleY ?? 1) * s;
      else if (c.scaleY === "volume") b.scaleY = volumeScaleY$1(b.scaleY ?? 1, s);
    }
  }
  return [b.name];
}
function solveTwo(state, c, frame2 = null) {
  const parent = bone(state, c.bones[0]);
  const child = bone(state, c.bones[1]);
  if (modeOf(parent) !== "normal" || modeOf(child) !== "normal") return [];
  const g = frame2 ?? parentWorld(state, parent);
  const pw = state.world.get(parent.name);
  const t = state.world.get(c.target);
  const gdet = g.a * g.d - g.b * g.c;
  const gid = Math.abs(gdet) <= state.rules.ikCollapsedDet ? 0 : 1 / gdet;
  const inGrand = (wx, wy) => {
    const x = wx - g.worldX;
    const y = wy - g.worldY;
    return [(x * g.d - y * g.b) * gid, (y * g.a - x * g.c) * gid];
  };
  const px = parent.x ?? 0;
  const py = parent.y ?? 0;
  const psx = parent.scaleX ?? 1;
  const psy = parent.scaleY ?? 1;
  const csx = child.scaleX ?? 1;
  let sx = psx;
  let sy = psy;
  const cx = child.x ?? 0;
  let cy = child.y ?? 0;
  const uniform = Math.abs(Math.abs(psx) - Math.abs(psy)) <= 1e-5;
  if (!uniform || c.stretch) cy = 0;
  const [ox, oy] = inGrand(pw.a * cx + pw.b * cy + pw.worldX, pw.c * cx + pw.d * cy + pw.worldY);
  const dx = ox - px;
  const dy = oy - py;
  const l1 = Math.sqrt(dx * dx + dy * dy);
  let l2 = (child.length ?? 0) * Math.abs(csx);
  if (l1 < state.rules.ikTwoBoneNearChild) {
    solveOne(state, { ...c, bones: [parent.name], compress: false, scaleY: "none" }, frame2);
    child.rotation = 0;
    child.y = cy;
    return [parent.name];
  }
  let [tx, ty] = inGrand(t.worldX, t.worldY);
  tx -= px;
  ty -= py;
  let d2 = tx * tx + ty * ty;
  const bend = c.bendPositive ? 1 : -1;
  if (c.softness !== 0) {
    const soft = c.softness * (Math.abs(psx) * (Math.abs(csx) + 1) * 0.5);
    const d = Math.sqrt(d2);
    const sd = d - l1 - l2 * Math.abs(psx) + soft;
    if (sd > 0) {
      const q = Math.min(1, sd / (soft * 2)) - 1;
      const pull = (sd - soft * (1 - q * q)) / d;
      tx -= pull * tx;
      ty -= pull * ty;
      d2 = tx * tx + ty * ty;
    }
  }
  let a1;
  let a2;
  if (uniform) {
    l2 *= Math.abs(psx);
    let cos = (d2 - l1 * l1 - l2 * l2) / (2 * l1 * l2);
    if (cos < -1) {
      cos = -1;
      a2 = Math.PI * bend;
    } else if (cos > 1) {
      cos = 1;
      a2 = 0;
      if (c.stretch) {
        const f = (Math.sqrt(d2) / (l1 + l2) - 1) * c.mix + 1;
        sx *= f;
        if (c.scaleY === "uniform") sy *= f;
        else if (c.scaleY === "volume") sy = volumeScaleY$1(sy, f);
      }
    } else a2 = Math.acos(cos) * bend;
    const along = l1 + l2 * cos;
    const across = l2 * Math.sin(a2);
    a1 = Math.atan2(ty * along - tx * across, tx * along + ty * across);
  } else {
    const ea = Math.abs(psx) * l2;
    const eb = Math.abs(psy) * l2;
    const aa = ea * ea;
    const bb = eb * eb;
    const qa = bb - aa;
    const qb = -2 * bb * l1;
    const qc = bb * l1 * l1 + aa * d2 - aa * bb;
    const disc = qb * qb - 4 * qa * qc;
    let solved = false;
    a1 = 0;
    a2 = 0;
    if (disc >= 0) {
      let q = Math.sqrt(disc);
      if (qb < 0) q = -q;
      q = -(qb + q) * 0.5;
      const r0 = q / qa;
      const r1 = qc / q;
      const X = Math.abs(r0) < Math.abs(r1) ? r0 : r1;
      const y2 = d2 - X * X;
      if (y2 >= 0) {
        const Y = Math.sqrt(y2) * bend;
        a1 = Math.atan2(ty, tx) - Math.atan2(Y, X);
        a2 = Math.atan2(Y / Math.abs(psy), (X - l1) / Math.abs(psx));
        solved = true;
      }
    }
    if (!solved) {
      let near = { angle: RUNTIME_PI, x: l1 - ea, y: 0, dist: (l1 - ea) * (l1 - ea) };
      let far = { angle: 0, x: l1 + ea, y: 0, dist: (l1 + ea) * (l1 + ea) };
      const vertex = -ea * l1 / (aa - bb);
      if (vertex >= -1 && vertex <= 1) {
        const angle = Math.acos(vertex);
        const x = ea * Math.cos(angle) + l1;
        const y = eb * Math.sin(angle);
        const dist = x * x + y * y;
        if (dist < near.dist) near = { angle, x, y, dist };
        if (dist > far.dist) far = { angle, x, y, dist };
      }
      const pick = d2 <= (near.dist + far.dist) * 0.5 ? near : far;
      a1 = Math.atan2(ty, tx) - Math.atan2(pick.y * bend, pick.x);
      a2 = pick.angle * bend;
    }
  }
  const signs = state.rules.ikZeroScaleSignPositive ? (psx < 0 ? -1 : 1) * (psy < 0 ? -1 : 1) : Math.sign(psx) * Math.sign(psy);
  const offset = Math.atan2(cy, cx);
  const parentRotation = parent.rotation ?? 0;
  const parentChange = (a1 - signs * offset) * DEG$1 + (psx < 0 ? 180 : 0) - parentRotation;
  parent.rotation = parentRotation + wrap180$1(parentChange) * c.mix;
  parent.scaleX = sx;
  parent.scaleY = sy;
  const childTarget = ((a2 + signs * offset) * DEG$1 - (child.shearX ?? 0)) * signs + (csx < 0 ? 180 : 0);
  const childRotation = child.rotation ?? 0;
  child.y = cy;
  child.rotation = childRotation + wrap180$1(childTarget - childRotation) * c.mix;
  return [parent.name];
}
function sourceValue(state, c, property) {
  const s = bone(state, c.source);
  const o = c.offsets;
  if (c.localSource) {
    switch (property) {
      case "rotate":
        return (s.rotation ?? 0) + o.rotate;
      case "x":
        return (s.x ?? 0) + o.x;
      case "y":
        return (s.y ?? 0) + o.y;
      case "scaleX":
        return (s.scaleX ?? 1) + o.scaleX;
      case "scaleY":
        return (s.scaleY ?? 1) + o.scaleY;
      case "shearY":
        return (s.shearY ?? 0) + o.shearY;
    }
  }
  const w = state.world.get(c.source);
  switch (property) {
    case "rotate": {
      const det = w.a * w.d - w.b * w.c;
      let r = Math.atan2(w.c, w.a) * DEG$1 + ((state.rules.offsetNegatedAtZeroDet ? det > 0 : det >= 0) ? o.rotate : -o.rotate);
      if (r < 0) r += 360;
      return r;
    }
    case "x":
      return w.a * o.x + w.b * o.y + w.worldX;
    case "y":
      return w.c * o.x + w.d * o.y + w.worldY;
    case "scaleX":
      return Math.sqrt(w.a * w.a + w.c * w.c) + o.scaleX;
    case "scaleY":
      return Math.sqrt(w.b * w.b + w.d * w.d) + o.scaleY;
    case "shearY":
      return (Math.atan2(w.d, w.b) - Math.atan2(w.c, w.a)) * DEG$1 - 90 + o.shearY;
  }
}
function applyWorld$1(w, property, v, mix, additive, rules) {
  switch (property) {
    case "rotate": {
      let r = additive ? v * RAD$1 : v * RAD$1 - Math.atan2(w.c, w.a);
      if (r > RUNTIME_PI) r -= 2 * RUNTIME_PI;
      else if (r < -RUNTIME_PI) r += 2 * RUNTIME_PI;
      r *= mix;
      const cos = Math.cos(r);
      const sin = Math.sin(r);
      const [a, b] = [w.a, w.b];
      w.a = cos * a - sin * w.c;
      w.b = cos * b - sin * w.d;
      w.c = sin * a + cos * w.c;
      w.d = sin * b + cos * w.d;
      return;
    }
    case "x":
      w.worldX = additive ? w.worldX + v * mix : w.worldX + (v - w.worldX) * mix;
      return;
    case "y":
      w.worldY = additive ? w.worldY + v * mix : w.worldY + (v - w.worldY) * mix;
      return;
    case "scaleX":
    case "scaleY": {
      const [p, q] = property === "scaleX" ? ["a", "c"] : ["b", "d"];
      const s = Math.sqrt(w[p] * w[p] + w[q] * w[q]);
      if (s === 0) return;
      const k = additive ? 1 + (v - 1) * mix : 1 + (v - s) * mix / s;
      w[p] *= k;
      w[q] *= k;
      return;
    }
    case "shearY": {
      const yAngle = Math.atan2(w.d, w.b);
      const xAngle = Math.atan2(w.c, w.a);
      let r = additive && !rules.additiveShearRightAngle ? v * RAD$1 : (v + 90) * RAD$1 - (additive ? 90 * RAD$1 : yAngle - xAngle);
      if (!additive) r = r > RUNTIME_PI ? r - 2 * RUNTIME_PI : r < -RUNTIME_PI ? r + 2 * RUNTIME_PI : r;
      const angle = yAngle + r * mix;
      const s = Math.sqrt(w.b * w.b + w.d * w.d);
      w.b = Math.cos(angle) * s;
      w.d = Math.sin(angle) * s;
      return;
    }
  }
}
const LOCAL_FIELD = { rotate: "rotation", x: "x", y: "y", scaleX: "scaleX", scaleY: "scaleY", shearY: "shearY" };
function applyLocal(b, property, v, mix, additive) {
  const field = LOCAL_FIELD[property];
  const scale = property === "scaleX" || property === "scaleY";
  const current = b[field] ?? (scale ? 1 : 0);
  if (!additive) b[field] = current + (v - current) * mix;
  else b[field] = scale ? current * (1 + (v - 1) * mix) : current + v * mix;
}
function solveTransform(state, c) {
  const changed = [];
  const inWorld = [];
  for (const name of c.bones) {
    const b = bone(state, name);
    const w = { ...state.world.get(name) };
    let applied = false;
    for (const from of c.properties) {
      const value = sourceValue(state, c, from.property) - from.offset;
      for (const to of from.to) {
        const mix = c.mixes[to.property];
        if (mix === 0) continue;
        let v = value * to.scale + to.offset;
        if (c.clamp) {
          const lo = Math.min(to.offset, to.max);
          const hi = Math.max(to.offset, to.max);
          v = v < lo ? lo : v > hi ? hi : v;
        }
        applied = true;
        if (c.localTarget) applyLocal(b, to.property, v, mix, c.additive);
        else applyWorld$1(w, to.property, v, mix, c.additive, state.rules);
      }
    }
    if (!applied) continue;
    changed.push(name);
    if (!c.localTarget) {
      state.world.set(name, w);
      inWorld.push(name);
    }
  }
  return { changed, inWorld };
}
function inactiveWhy(state, c) {
  return constraintInactiveWhy(c, state.active, state.rules);
}
function constraintInactiveWhy(c, active, rules = RUNTIME_SOLVER_RULES) {
  if (c.skin && !c.listedBySkin) return "skin";
  const named = c.kind === "path" ? [c.slotBone] : c.kind === "ik" ? rules.ikOverInactiveFresh ? [c.target] : [...c.bones, c.target] : c.kind === "transform" ? rules.transformIgnoresBoneActivity ? [c.source] : [...c.bones, c.source] : c.kind === "slider" ? c.bone === null ? [] : [c.bone] : [c.bone];
  return named.every((n) => active.has(n)) ? null : "inactive bone";
}
function frameUpdatedBefore(bones, active, records, skipped) {
  const parent = new Map(bones.map((b) => [b.name, b.parent]));
  const children = /* @__PURE__ */ new Map();
  for (const b of bones) if (b.parent !== void 0) children.set(b.parent, [...children.get(b.parent) ?? [], b.name]);
  const ordered = new Map(bones.map((b) => [b.name, !active.has(b.name)]));
  const ever = /* @__PURE__ */ new Set();
  const orderBone = (name) => {
    if (ordered.get(name)) return;
    const p = parent.get(name);
    if (p !== void 0) orderBone(p);
    ordered.set(name, true);
    ever.add(name);
  };
  const unorder = (names) => {
    for (const n of names) {
      if (!active.has(n)) continue;
      if (ordered.get(n)) unorder(children.get(n) ?? []);
      ordered.set(n, false);
    }
  };
  const out = /* @__PURE__ */ new Map();
  records.forEach((c, m) => {
    if (skipped.has(m)) return;
    if (c.kind === "slider") {
      unorder(c.timelines.bones.map((t) => t.name));
      return;
    }
    if (c.kind === "ik") {
      orderBone(c.target);
      orderBone(c.bones[0]);
      if (c.bones.length > 1) orderBone(c.bones[c.bones.length - 1]);
      if (c.bones.some((b) => !active.has(b))) {
        const f = parent.get(c.bones[0]);
        out.set(m, f === void 0 || ever.has(f));
      }
      unorder(children.get(c.bones[0]) ?? []);
      if (c.bones.length > 1) ordered.set(c.bones[c.bones.length - 1], true);
      return;
    }
    const moved = c.kind === "physics" ? [c.bone] : c.bones;
    if (c.kind === "transform") orderBone(c.source);
    else if (c.kind === "path") for (const d of c.slotDeps) orderBone(d);
    for (const b of moved) orderBone(b);
    for (const b of moved) unorder(children.get(b) ?? []);
    for (const b of moved) ordered.set(b, true);
  });
  return out;
}
function inactiveIkFrame(state, c, i, updated) {
  if (!state.rules.ikOverInactiveFresh || updated.get(i) !== false) return null;
  return { a: 0, b: 0, c: 0, d: 0, worldX: 0, worldY: 0 };
}
function applyConstraints(bones, world, active, records, previous = null, applied, physics, settled, rules = RUNTIME_SOLVER_RULES) {
  if (records.length === 0 && settled === void 0) {
    if (physics !== void 0 && !rules.sliderPhysicsLastsOnePass) physics.carried = /* @__PURE__ */ new Map();
    return new Map(world);
  }
  const state = { bones: bones.map((b) => ({ ...b })), index: boneIndex(bones, active), world: new Map(world), active, rules };
  const skipped = /* @__PURE__ */ new Set();
  records.forEach((c, i) => {
    if (inactiveWhy(state, c) !== null) skipped.add(i);
  });
  const plan = records.some((c) => c.kind === "path") ? keptPlan(slotBonePlans, state, records, skipped, () => slotBonePlan(bones, active, records, skipped)) : /* @__PURE__ */ new Map();
  const updated = records.some((c) => c.kind === "ik" && c.bones.some((b) => !active.has(b))) ? keptPlan(frameUpdates, state, records, skipped, () => frameUpdatedBefore(bones, active, records, skipped)) : /* @__PURE__ */ new Map();
  const snapshots = /* @__PURE__ */ new Map();
  const physicsPose = physics === void 0 ? void 0 : sliderPhysicsTarget(records, active, physics, rules);
  const snap = (i, when) => {
    for (const [k, e] of plan) if (e !== null && e.at === i && e.when === when && !(k === i && when === "before")) snapshots.set(k, { ...state.world.get(records[k].slotBone) });
  };
  for (let i = 0; i < records.length; i++) {
    const c = records[i];
    snap(i, "before");
    if (skipped.has(i)) continue;
    let changed = [];
    let inWorld = [];
    if (c.kind === "physics") {
      if (physics !== void 0) {
        const w = { ...state.world.get(c.bone) };
        const authored = physicsPose?.records.get(c.name) ?? c;
        const posed = physics.parameters?.apply(authored) ?? authored;
        if ((physics.step ?? stepPhysics)(posed, w, bone(state, c.bone).length ?? 0, physics)) {
          state.world.set(c.bone, w);
          changed = [c.bone];
          inWorld = [c.bone];
        }
      }
    } else if (c.kind === "slider") {
      changed = applySlider(state, c, applied, physicsPose);
    } else if (c.kind === "ik") {
      if (c.mix !== 0) {
        const frame2 = inactiveIkFrame(state, c, i, updated);
        changed = c.bones.length === 1 ? solveOne(state, c, frame2) : solveTwo(state, c, frame2);
      }
    } else if (c.kind === "path") {
      const e = plan.get(i) ?? null;
      const stale = previous === null ? { a: 0, b: 0, c: 0, d: 0 } : previous.get(c.slotBone);
      const slotWorld = e !== null && e.at === i ? state.world.get(c.slotBone) : e !== null ? snapshots.get(i) : stale;
      ({ changed, inWorld } = solvePath(state, c, slotWorld));
    } else {
      ({ changed, inWorld } = solveTransform(state, c));
    }
    if (changed.length > 0) repose(state, changed, inWorld);
    snap(i, "after");
  }
  settled?.(state);
  return state.world;
}
function planShape(c) {
  switch (c.kind) {
    case "slider":
      return [c.kind, c.timelines.bones];
    case "ik":
      return [c.kind, c.target, c.bones];
    case "physics":
      return [c.kind, c.bone];
    case "transform":
      return [c.kind, c.source, c.bones];
    case "path":
      return [c.kind, c.bones, c.slotDeps, c.slotBone];
  }
}
const slotBonePlans = /* @__PURE__ */ new WeakMap();
const frameUpdates = /* @__PURE__ */ new WeakMap();
function keptPlan(kept, state, records, skipped, build) {
  const shapes = records.map(planShape);
  const skips = [...skipped];
  const last = kept.get(state.index);
  if (last !== void 0 && last.shapes.length === shapes.length && shapes.every((sh, i) => sh.length === last.shapes[i].length && sh.every((v, j) => v === last.shapes[i][j])) && last.skipped.length === skips.length && skips.every((k, i) => k === last.skipped[i])) {
    return last.plan;
  }
  const plan = build();
  kept.set(state.index, { shapes, skipped: skips, plan });
  return plan;
}
const indexOfView = /* @__PURE__ */ new WeakMap();
function boneIndex(bones, active) {
  const kept = indexOfView.get(active);
  if (kept !== void 0 && kept.names.length === bones.length && bones.every((b, i) => b.name === kept.names[i] && b.parent === kept.parents[i])) return kept.index;
  const index = new Map(bones.map((b, i) => [b.name, i]));
  indexOfView.set(active, { names: bones.map((b) => b.name), parents: bones.map((b) => b.parent), index });
  return index;
}
const subtreesOfIndex = /* @__PURE__ */ new WeakMap();
function subtreesOf(state) {
  const kept = subtreesOfIndex.get(state.index);
  if (kept !== void 0) return kept;
  const lists = state.bones.map(() => []);
  for (let k = 0; k < state.bones.length; k++) {
    let at = k;
    while (at !== void 0) {
      lists[at].push(k);
      const parent = state.bones[at].parent;
      at = parent === void 0 ? void 0 : state.index.get(parent);
    }
  }
  subtreesOfIndex.set(state.index, lists);
  return lists;
}
function repose(state, changed, inWorld) {
  for (const name of inWorld) {
    const b = bone(state, name);
    localFromWorld(b, parentWorld(state, b), state.world.get(name), state.rules);
  }
  const moved = changed;
  const below = new Set(changed);
  const keep = inWorld;
  const subtrees = subtreesOf(state);
  const lists = [];
  for (const name of changed) {
    const at = state.index.get(name);
    if (at !== void 0) lists.push(subtrees[at]);
  }
  const visit = lists.length === 1 ? lists[0] : [...new Set(lists.flat())].sort((x, y) => x - y);
  for (const k of visit) {
    const b = state.bones[k];
    if (b.parent !== void 0 && below.has(b.parent) && (!state.rules.inactiveHoldsItsWorld || state.active.has(b.parent) || moved.includes(b.parent))) below.add(b.name);
    if (below.has(b.name) && !keep.includes(b.name)) poseBone(state, b);
  }
}
function previousPassSlotBones(doc, active) {
  const records = doc.constraints.flatMap((c) => c.record === void 0 ? [] : [c.record]);
  if (!records.some((r) => r.kind === "path")) return [];
  const state = { bones: [...doc.bones], index: new Map(doc.bones.map((b, i) => [b.name, i])), active, rules: RUNTIME_SOLVER_RULES };
  const skipped = /* @__PURE__ */ new Set();
  records.forEach((c, i) => {
    if (inactiveWhy(state, c) !== null) skipped.add(i);
  });
  const out = [];
  for (const [k, e] of slotBonePlan(doc.bones, active, records, skipped)) {
    const r = records[k];
    if (e === null && r.offsetRotation !== 0) out.push({ constraint: r.name, bone: r.slotBone });
  }
  return out;
}
function pathAnimationsWhy(doc) {
  const found = [];
  const paths = doc.constraints.flatMap((c) => c.record?.kind === "path" ? [c.record] : []);
  for (const a of doc.animations) {
    for (const r of paths) {
      if (a.timelines.slots.some((s) => s.name === r.slot && s.timelines.some((t) => t.kind === "attachment"))) found.push(`animation "${a.name}" keys the attachment of slot "${r.slot}", which path constraint "${r.name}" walks — a switch of the walked curve is not measured`);
    }
    for (const d of a.deforms) {
      const [skin, slot, att] = d.split("/");
      const g = doc.skins.find((k) => k.name === skin)?.attachments[slot]?.[att]?.geometry;
      const fillers = fillingSkins(doc, slot, att).map((k) => `"${k}"`);
      if (g?.kind === "path" && fillers.length > 1) found.push(`animation "${a.name}" deforms path attachment "${att}" (skin "${skin}", slot "${slot}"), a placeholder skins ${fillers.join(", ")} fill — which of them --skin all walks, and so whether the deform moves it, is the Spine file's skin order, not the model's`);
    }
  }
  return found.length === 0 ? null : found.join("; ");
}
function constraintsAbsentWhy(doc, rules = RUNTIME_SOLVER_RULES) {
  const unresolved = doc.constraints.flatMap((c) => c.record?.kind === "path" && c.record.unresolved !== null ? [c.record.unresolved] : []);
  if (unresolved.length > 0) return unresolved.join("; ");
  const later = doc.constraints.filter((c) => !ADMITTED_CONSTRAINT_KINDS.includes(c.kind));
  if (later.length === 0) return sliderBonesWhy(doc) ?? (rules.refuseHistoryLeak ? unposedLeakWhy(doc) : null);
  const kinds = [...new Set(doc.constraints.map((c) => c.kind))];
  const laterKinds = [...new Set(later.map((c) => c.kind))];
  return `the document declares ${kinds.map((k) => `${k} ×${doc.constraints.filter((c) => c.kind === k).length}`).join(", ")}, and ${laterKinds.join(", ")} constraints are not admitted (item 5; ${ADMITTED_CONSTRAINT_KINDS.join(", ")} are): the oracle applies them`;
}
function unposedLeakWhy(doc) {
  return historyTaint(doc).refusal;
}
function historyTaint(doc) {
  const records = doc.constraints.flatMap((c) => c.record === void 0 ? [] : [c.record]);
  const active = activeBones(doc);
  if (doc.bones.every((b) => active.has(b.name))) return { refusal: null, tainted: /* @__PURE__ */ new Map() };
  const parent = new Map(doc.bones.map((b) => [b.name, b.parent]));
  const unposed = /* @__PURE__ */ new Set();
  for (const b of doc.bones) if (!active.has(b.name) || b.parent !== void 0 && unposed.has(b.parent)) unposed.add(b.name);
  const below = (root) => doc.bones.filter((b) => {
    for (let at = b.name; at !== void 0; at = parent.get(at)) if (at === root) return true;
    return false;
  }).map((b) => b.name);
  const state = { bones: [...doc.bones], index: new Map(doc.bones.map((b, i) => [b.name, i])), active, rules: RUNTIME_SOLVER_RULES };
  const skipped = /* @__PURE__ */ new Set();
  records.forEach((c, i) => {
    if (inactiveWhy(state, c) !== null) skipped.add(i);
  });
  const updated = frameUpdatedBefore(doc.bones, active, records, skipped);
  const world = /* @__PURE__ */ new Map();
  const local = /* @__PURE__ */ new Map();
  const spell = (w) => `${w.kind} constraint "${w.name}" writes into inactive bone "${w.inactive}"`;
  const union = () => {
    const out = new Map(world);
    for (const [k, v] of local) if (!out.has(k)) out.set(k, v);
    return out;
  };
  const taint = (into, names, origin) => {
    for (const n of names) if (!into.has(n)) into.set(n, origin);
  };
  const label = (c) => `${c.kind} constraint "${c.name}"`;
  for (let i = 0; i < records.length; i++) {
    if (skipped.has(i)) continue;
    const c = records[i];
    const moved = c.kind === "physics" ? [c.bone] : c.kind === "slider" ? c.timelines.bones.map((t) => t.name) : c.bones;
    const readsLocal = c.kind === "transform" && c.localSource || c.kind === "slider" && c.local;
    const operands = c.kind === "ik" ? [c.target] : c.kind === "transform" ? [c.source] : c.kind === "path" ? [c.slotBone, ...c.slotDeps] : c.kind === "slider" ? c.bone === null ? [] : [c.bone] : [];
    const from = readsLocal ? local : world;
    const read = operands.find((o) => from.has(o));
    if (read !== void 0) {
      const posed = moved.find((b) => !unposed.has(b));
      const origin2 = from.get(read);
      if (posed !== void 0) return { refusal: `${label(c)} moves posed bone "${posed}" and reads ${readsLocal ? "the local values" : "the world transform"} of bone "${read}", a bone whose value depends on the runtime's previous pass (${spell(origin2)}) — the runtime's own sample-after-sample and fresh-skeleton readings disagree there, so there is no one value to pose`, tainted: union() };
      taint(world, moved.flatMap(below), origin2);
      taint(local, moved, origin2);
    }
    const inactive = moved.find((b) => !active.has(b));
    if (inactive === void 0 || c.kind === "physics" || c.kind === "slider") continue;
    const origin = { kind: c.kind, name: c.name, inactive };
    if (c.kind === "ik") {
      if (updated.get(i) !== false) continue;
      taint(local, c.bones, origin);
      if (c.bones.length > 1) taint(world, below(c.bones[1]), origin);
    } else if (c.kind === "transform" && c.localTarget) taint(local, moved, origin);
    else {
      taint(world, moved.flatMap(below), origin);
      taint(local, moved, origin);
    }
  }
  return { refusal: null, tainted: union() };
}
const BONE_TIMELINE_CHANNELS = {
  rotate: ["value"],
  translate: ["x", "y"],
  translatex: ["value"],
  translatey: ["value"],
  scale: ["x", "y"],
  scalex: ["value"],
  scaley: ["value"],
  shear: ["x", "y"],
  shearx: ["value"],
  sheary: ["value"]
};
const BONE_TIMELINE_KINDS = [...Object.keys(BONE_TIMELINE_CHANNELS), "inherit"];
const SLOT_COLOUR_TIMELINES = {
  rgba: { fields: [["color", 8]], channels: ["r", "g", "b", "a"] },
  rgb: { fields: [["color", 6]], channels: ["r", "g", "b"] },
  alpha: { fields: [], channels: ["a"] },
  rgba2: { fields: [["light", 8], ["dark", 6]], channels: ["r", "g", "b", "a", "r2", "g2", "b2"] },
  rgb2: { fields: [["light", 6], ["dark", 6]], channels: ["r", "g", "b", "r2", "g2", "b2"] }
};
const SLOT_TIMELINE_KINDS = ["attachment", ...Object.keys(SLOT_COLOUR_TIMELINES)];
const isRecord$3 = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
const isHex = (v, digits) => typeof v === "string" && v.length === digits && /^[0-9a-fA-F]+$/.test(v);
function keyTime(raw, where, problems) {
  const time = raw.time;
  if (typeof time !== "number" || !Number.isFinite(time) || time < 0) {
    problems.push(`${where}: time is ${JSON.stringify(time)}, not a finite time at or after 0`);
    return null;
  }
  return time;
}
function keyList(value, where, problems) {
  if (!Array.isArray(value) || value.length === 0) {
    problems.push(`${where}: keys is not a non-empty list`);
    return [];
  }
  const out = [];
  let last = -Infinity;
  value.forEach((raw, i) => {
    const at = `${where}.keys[${i}]`;
    if (!isRecord$3(raw)) {
      problems.push(`${at} is not an object`);
      return;
    }
    const time = keyTime(raw, at, problems);
    if (time === null) return;
    if (time <= last) problems.push(`${at}: time ${raw.time} is not after the key before it — the writer refuses key times that do not strictly increase`);
    last = Math.max(last, time);
    out.push({ raw, at, time });
  });
  return out;
}
function unknownKeyFields(raw, known, at, problems) {
  for (const key of Object.keys(raw)) if (!known.includes(key)) problems.push(`${at}: field "${key}" is not one this timeline's keys carry; they carry [${known.join(", ")}]`);
}
function readCurve(raw, channels2, last, at, problems) {
  const curve = raw.curve;
  if (curve === void 0) return "linear";
  if (last) {
    problems.push(`${at}: the last key carries a curve, which eases to no key — the writer refuses it`);
    return "linear";
  }
  if (curve === "stepped") return "stepped";
  if (!Array.isArray(curve) || curve.length !== channels2 * 4 || !curve.every((n) => typeof n === "number" && Number.isFinite(n))) {
    problems.push(`${at}: curve is ${JSON.stringify(curve)}, not "stepped" nor ${channels2 * 4} finite numbers (four per channel)`);
    return "linear";
  }
  return curve;
}
function readBoneTimeline(kind, keysValue, where, problems) {
  const listed = keyList(keysValue, where, problems);
  return listed.map(({ raw, at, time }, i) => {
    if (kind === "inherit") {
      unknownKeyFields(raw, ["time", "inherit"], at, problems);
      const mode = typeof raw.inherit === "string" ? foldInheritMode(raw.inherit) : null;
      if (mode === null) problems.push(`${at}: inherit is ${JSON.stringify(raw.inherit)}, which folds to no inherit mode`);
      return { time: Math.fround(time), values: [], stated: { time, values: [] }, curve: "stepped", mode: mode ?? "normal" };
    }
    const channels2 = BONE_TIMELINE_CHANNELS[kind];
    unknownKeyFields(raw, ["time", ...channels2, "curve"], at, problems);
    const values2 = channels2.map((c) => {
      const v = raw[c];
      if (typeof v !== "number" || !Number.isFinite(v)) {
        problems.push(`${at}: ${c} is ${JSON.stringify(v)}, not a finite number — the writer states every channel on every key`);
        return 0;
      }
      return v;
    });
    return { time: Math.fround(time), values: values2.map(Math.fround), stated: { time, values: values2 }, curve: readCurve(raw, channels2.length, i === listed.length - 1, at, problems) };
  });
}
function hexChannels(hex, count) {
  const out = [];
  for (let i = 0; i < count; i++) out.push(Number.parseInt(hex.slice(2 * i, 2 * i + 2), 16) / 255);
  return out;
}
function readSlotTimeline(kind, keysValue, where, problems) {
  const listed = keyList(keysValue, where, problems);
  return listed.map(({ raw, at, time }, i) => {
    if (kind === "attachment") {
      unknownKeyFields(raw, ["time", "name"], at, problems);
      if (raw.name !== null && (typeof raw.name !== "string" || raw.name === "")) problems.push(`${at}: name is ${JSON.stringify(raw.name)}, not a placeholder name or null`);
      return { time: Math.fround(time), values: [], stated: { time, values: [] }, curve: "stepped", name: typeof raw.name === "string" ? raw.name : null };
    }
    const shape = SLOT_COLOUR_TIMELINES[kind];
    let values2 = [];
    if (kind === "alpha") {
      unknownKeyFields(raw, ["time", "value", "curve"], at, problems);
      const v = raw.value;
      if (typeof v !== "number" || !Number.isFinite(v)) problems.push(`${at}: value is ${JSON.stringify(v)}, not a finite number`);
      else values2 = [v];
    } else {
      unknownKeyFields(raw, ["time", ...shape.fields.map(([f]) => f), "curve"], at, problems);
      for (const [field, digits] of shape.fields) {
        const v = raw[field];
        if (!isHex(v, digits)) problems.push(`${at}: ${field} is ${JSON.stringify(v)}, not ${digits} hex digits — the one spelling the writer gives a ${kind} key's ${field}`);
        else values2.push(...hexChannels(v, field === "dark" || digits === 6 ? 3 : 4));
      }
    }
    if (values2.length !== shape.channels.length) values2 = shape.channels.map(() => 0);
    return { time: Math.fround(time), values: values2.map(Math.fround), stated: { time, values: values2 }, curve: readCurve(raw, shape.channels.length, i === listed.length - 1, at, problems) };
  });
}
function constraintKeyTimes(value, where, problems) {
  const times2 = [];
  let timelines = 0;
  const keys = (list, at) => {
    timelines++;
    if (!Array.isArray(list)) {
      problems.push(`${at} is not a list of keys`);
      return;
    }
    list.forEach((k, i) => {
      if (!isRecord$3(k)) problems.push(`${at}[${i}] is not an object`);
      else {
        const t = keyTime(k, `${at}[${i}]`, problems);
        if (t !== null) times2.push(Math.fround(t));
      }
    });
  };
  const named = (list, at, each) => {
    if (!Array.isArray(list)) {
      problems.push(`${at} is not a list`);
      return;
    }
    list.forEach((entry, i) => isRecord$3(entry) ? each(entry, `${at}[${i}]`) : problems.push(`${at}[${i}] is not an object`));
  };
  if (!isRecord$3(value)) problems.push(`${where} is not an object`);
  else {
    for (const kind of ["ik", "transform"]) named(value[kind], `${where}.${kind}`, (e, at) => keys(e.keys, `${at}.keys`));
    for (const kind of ["path", "physics", "slider"]) named(value[kind], `${where}.${kind}`, (e, at) => named(e.timelines, `${at}.timelines`, (tl, at2) => keys(tl.keys, `${at2}.keys`)));
  }
  return { timelines, times: times2 };
}
function readAnimationTimelines(raw, label, bones, slots, problems, context) {
  const declared = typeof raw.duration === "number" && Number.isFinite(raw.duration) ? raw.duration : 0;
  if (typeof raw.duration !== "number" || !Number.isFinite(raw.duration)) problems.push(`${label}: duration is ${JSON.stringify(raw.duration)}, not a finite number`);
  const slotByName = new Map(slots.map((s) => [s.name, s]));
  const times2 = [];
  const targets = (group, kinds, known, read) => {
    const value = raw[group];
    const out = [];
    if (!Array.isArray(value)) {
      problems.push(`${label}: ${group} is not a list`);
      return out;
    }
    value.forEach((entry, i) => {
      const at = `${label}.${group}[${i}]`;
      if (!isRecord$3(entry) || typeof entry.name !== "string") {
        problems.push(`${at} names no target`);
        return;
      }
      const where = `${at} "${entry.name}"`;
      const miss = known(entry.name);
      if (miss !== null) problems.push(`${where}: ${miss}`);
      if (!Array.isArray(entry.timelines)) {
        problems.push(`${where}: timelines is not a list`);
        return;
      }
      const name = entry.name;
      const target = { name, timelines: [] };
      entry.timelines.forEach((tl, j) => {
        const tat = `${where}.timelines[${j}]`;
        if (!isRecord$3(tl) || typeof tl.name !== "string") {
          problems.push(`${tat} names no timeline`);
          return;
        }
        const kind = kinds.find((k) => k === tl.name);
        if (kind === void 0) {
          problems.push(`${tat}: "${tl.name}" is not a ${group === "bones" ? "bone" : "slot"} timeline this core reads; it reads [${kinds.join(", ")}]`);
          return;
        }
        if (target.timelines.some((x) => x.kind === kind)) problems.push(`${tat}: "${kind}" is keyed twice on ${name} — the writer merges one property's tracks into one`);
        const keys = read(kind, tl.keys, `${tat} "${kind}"`, name);
        for (const k of keys) times2.push(k.time);
        target.timelines.push({ kind, keys });
      });
      out.push(target);
    });
    return out;
  };
  const boneTargets = targets("bones", BONE_TIMELINE_KINDS, (n) => bones.has(n) ? null : `"${n}" is not a bone of this document`, (kind, keys, at) => readBoneTimeline(kind, keys, at, problems));
  const slotTargets = targets("slots", SLOT_TIMELINE_KINDS, (n) => slotByName.has(n) ? null : `"${n}" is not a slot of this document`, (kind, keys, at, slot) => {
    if ((kind === "rgba2" || kind === "rgb2") && slotByName.get(slot)?.dark === void 0) {
      problems.push(`${at}: slot "${slot}" states no dark colour, and a ${kind} timeline on such a slot makes the runtime throw while it is applied — the writer refuses it`);
    }
    return readSlotTimeline(kind, keys, at, problems);
  });
  const later = [];
  const constraintTimes = constraintKeyTimes(raw.constraints, `${label}.constraints`, problems);
  times2.push(...constraintTimes.times);
  if (constraintTimes.timelines > 0) later.push(["constraints", constraintTimes.timelines]);
  const attachments = readAttachmentTimelines(raw.attachments, label, context.skins, problems);
  const drawOrder = readDrawOrderKeys(raw.drawOrder, label, slots, problems);
  const events = readEventKeys(raw.events, label, context.events, problems);
  for (const a of attachments) for (const k of [...a.deform ?? [], ...a.sequence ?? []]) times2.push(k.time);
  for (const k of [...drawOrder, ...events]) times2.push(k.time);
  const attachmentTimelines = attachments.reduce((n, a) => n + (a.deform === null ? 0 : 1) + (a.sequence === null ? 0 : 1), 0);
  if (attachmentTimelines > 0) later.push(["attachments", attachmentTimelines]);
  if (drawOrder.length > 0) later.push(["drawOrder", 1]);
  if (events.length > 0) later.push(["events", 1]);
  return { declared, duration: times2.length === 0 ? 0 : Math.max(...times2), bones: boneTargets, slots: slotTargets, later, attachments, drawOrder, events };
}
const BEZIER_SIXTH = 0.16666667;
const BEZIER_PIECES = 10;
function bezierPolyline(t0, v0, cx1, cy1, cx2, cy2, t3, v3) {
  const walk = (p0, p1, p2, p3) => {
    const second = (p0 - 2 * p1 + p2) * 0.03;
    const third = ((p1 - p2) * 3 - p0 + p3) * 6e-3;
    let first = (p1 - p0) * 0.3 + second + third * BEZIER_SIXTH;
    let d2 = second * 2 + third;
    let at = p0;
    const out2 = [];
    for (let i = 1; i < BEZIER_PIECES; i++) {
      at += first;
      first += d2;
      d2 += third;
      out2.push(Math.fround(at));
    }
    return out2;
  };
  const ts = walk(t0, cx1, cx2, t3);
  const vs = walk(v0, cy1, cy2, v3);
  const out = [];
  for (let i = 0; i < ts.length; i++) out.push(ts[i], vs[i]);
  return out;
}
function keyIndexAt(keys, t) {
  let found = -1;
  for (let i = 0; i < keys.length; i++) {
    if (keys[i].time <= t) found = i;
    else break;
  }
  return found;
}
const segmentPolylines = /* @__PURE__ */ new WeakMap();
function channelAt(keys, index, channel2, t) {
  const a = keys[index];
  const b = keys[index + 1];
  if (b === void 0 || a.curve === "stepped") return a.values[channel2];
  if (a.curve === "linear") return a.values[channel2] + (t - a.time) / (b.time - a.time) * (b.values[channel2] - a.values[channel2]);
  let kept = segmentPolylines.get(a);
  if (kept === void 0 || kept.end !== b) {
    kept = { end: b, channels: [] };
    segmentPolylines.set(a, kept);
  }
  let points = kept.channels[channel2];
  if (points === void 0) {
    const c = a.curve.slice(channel2 * 4, channel2 * 4 + 4);
    const inner = bezierPolyline(a.stated.time, a.stated.values[channel2], c[0], c[1], c[2], c[3], b.stated.time, b.stated.values[channel2]);
    points = [a.time, a.values[channel2], ...inner, b.time, b.values[channel2]];
    kept.channels[channel2] = points;
  }
  let i = 2;
  while (i < points.length - 2 && points[i] < t) i += 2;
  const [x0, y0, x1, y1] = [points[i - 2], points[i - 1], points[i], points[i + 1]];
  return y0 + (t - x0) / (x1 - x0) * (y1 - y0);
}
function valuesAt(keys, t, plant) {
  const index = (plant.search ?? keyIndexAt)(keys, t);
  if (index < 0) return null;
  const channel2 = plant.channel ?? channelAt;
  return keys[index].values.map((_v, c) => channel2(keys, index, c, t));
}
function keyAt$1(keys, t, plant) {
  const index = (plant.search ?? keyIndexAt)(keys, t);
  return index < 0 ? null : keys[index];
}
const boneTimelinesByName = /* @__PURE__ */ new WeakMap();
function boneTimelinesOf(timelines) {
  let byName = boneTimelinesByName.get(timelines);
  if (byName === void 0) {
    byName = new Map(timelines.bones.map((b) => [b.name, b]));
    boneTimelinesByName.set(timelines, byName);
  }
  return byName;
}
function posedBones(doc, timelines, t, plant = {}) {
  const byName = boneTimelinesOf(timelines);
  return doc.bones.map((setup) => {
    const target = byName.get(setup.name);
    if (target === void 0) return setup;
    const bone2 = { ...setup };
    for (const tl of target.timelines) {
      if (tl.kind === "inherit") {
        const key = keyAt$1(tl.keys, t, plant);
        if (key === null) {
          if (setup.inheritMode === void 0) delete bone2.inheritMode;
          else bone2.inheritMode = setup.inheritMode;
        } else bone2.inheritMode = key.mode;
        continue;
      }
      const v = valuesAt(tl.keys, t, plant);
      const add = (field, i) => {
        bone2[field] = (setup[field] ?? 0) + (v === null ? 0 : v[i]);
      };
      const times2 = (field, i) => {
        bone2[field] = (setup[field] ?? 1) * (v === null ? 1 : v[i]);
      };
      switch (tl.kind) {
        case "rotate":
          add("rotation", 0);
          break;
        case "translate":
          add("x", 0);
          add("y", 1);
          break;
        case "translatex":
          add("x", 0);
          break;
        case "translatey":
          add("y", 0);
          break;
        case "shear":
          add("shearX", 0);
          add("shearY", 1);
          break;
        case "shearx":
          add("shearX", 0);
          break;
        case "sheary":
          add("shearY", 0);
          break;
        case "scale":
          times2("scaleX", 0);
          times2("scaleY", 1);
          break;
        case "scalex":
          times2("scaleX", 0);
          break;
        case "scaley":
          times2("scaleY", 0);
          break;
      }
    }
    return bone2;
  });
}
const LOCAL_CHANNELS = { rotation: 0, x: 0, y: 0, scaleX: 1, scaleY: 1, shearX: 0, shearY: 0 };
class StepLocals {
  constructor(bones, index, setup) {
    this.bones = bones;
    this.index = index;
    this.setup = setup;
  }
  read(channel2) {
    return this.bones[this.index][channel2] ?? LOCAL_CHANNELS[channel2];
  }
  write(channel2, value) {
    if (typeof value !== "number" || !Number.isFinite(value)) throw new CoreInputError(`the adjustment wrote bone "${this.setup.name}" ${channel2} = ${String(value)}, not a finite number`);
    if (this.bones[this.index] === this.setup) this.bones[this.index] = { ...this.setup };
    this.bones[this.index][channel2] = value;
  }
  get rotation() {
    return this.read("rotation");
  }
  set rotation(v) {
    this.write("rotation", v);
  }
  get x() {
    return this.read("x");
  }
  set x(v) {
    this.write("x", v);
  }
  get y() {
    return this.read("y");
  }
  set y(v) {
    this.write("y", v);
  }
  get scaleX() {
    return this.read("scaleX");
  }
  set scaleX(v) {
    this.write("scaleX", v);
  }
  get scaleY() {
    return this.read("scaleY");
  }
  set scaleY(v) {
    this.write("scaleY", v);
  }
  get shearX() {
    return this.read("shearX");
  }
  set shearX(v) {
    this.write("shearX", v);
  }
  get shearY() {
    return this.read("shearY");
  }
  set shearY(v) {
    this.write("shearY", v);
  }
}
function adjustLocals(doc, bones, adjust, context) {
  const views = /* @__PURE__ */ new Map();
  const names = doc.bones.map((b) => b.name);
  adjust({
    names,
    bone(name) {
      let view = views.get(name);
      if (view === void 0) {
        const index = names.indexOf(name);
        if (index < 0) throw new CoreInputError(`the adjustment asked for bone ${JSON.stringify(name)}, which is not one of this document's bones`);
        view = new StepLocals(bones, index, doc.bones[index]);
        views.set(name, view);
      }
      return view;
    }
  }, context);
}
const clamp01$2 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
function posedSlots(doc, timelines, t, plant = {}, sliders = [], placeholders) {
  const stated = viewColours(doc);
  const colour = plant.colour ?? stated;
  const byName = new Map(timelines.slots.map((s) => [s.name, s]));
  return slotRowsFrom(doc, plant, sliders, placeholders, (slot, live) => {
    let placeholder = slot.setup;
    const setupLight = slot.color === void 0 ? WHITE : colour(slot.color);
    const light = [setupLight[0], setupLight[1], setupLight[2], setupLight[3]];
    const setupDark = slot.dark === void 0 ? null : stated(slot.dark);
    const dark = setupDark === null ? null : [setupDark[0], setupDark[1], setupDark[2]];
    for (const tl of live ? byName.get(slot.name)?.timelines ?? [] : []) {
      if (tl.kind === "attachment") {
        const key = keyAt$1(tl.keys, t, plant);
        placeholder = key === null ? slot.setup : key.name ?? null;
        continue;
      }
      const v = valuesAt(tl.keys, t, plant);
      const channels2 = SLOT_COLOUR_TIMELINES[tl.kind].channels;
      channels2.forEach((name, i) => {
        const at = { r: 0, g: 1, b: 2, a: 3, r2: 4, g2: 5, b2: 6 }[name];
        if (at < 4) light[at] = v === null ? setupLight[at] : clamp01$2(v[i]);
        else if (dark !== null && setupDark !== null) dark[at - 4] = v === null ? setupDark[at - 4] : clamp01$2(v[i]);
      });
    }
    return { placeholder, light, dark };
  });
}
function slotRowsFrom(doc, plant, sliders, placeholders, baseOf) {
  const resolve = plant.shown ?? shownAttachment;
  const blend = plant.blend ?? readBlend;
  const round = plant.round ?? gridRound;
  const rows = [];
  const conflicts = [];
  const active = activeBones(doc);
  const gate = plant.slotTimelines ?? slotTimelinesApply;
  for (const slot of doc.slots) {
    const live = gate(doc, slot, active);
    const base = baseOf(slot, live);
    let placeholder = base.placeholder;
    const { light, dark } = base;
    placeholders?.set(slot.name, placeholder);
    const pose = { placeholder, light, dark };
    if (live) applySliderSlots(slot.name, pose, sliders);
    placeholder = pose.placeholder;
    const shown = placeholder === null ? null : resolve(doc, { ...slot, setup: placeholder });
    if (shown !== null && "conflict" in shown) {
      conflicts.push(`slot "${slot.name}" shows placeholder "${placeholder}", filled by skins ${shown.conflict.map((c) => `"${c.skin}" (shows ${JSON.stringify(c.shown)})`).join(", ")}`);
      continue;
    }
    const row = shown === null ? null : shownRow(shown);
    rows.push([
      slot.name,
      row === null ? null : row.name,
      round(light[0]),
      round(light[1]),
      round(light[2]),
      round(light[3]),
      dark === null ? null : [round(dark[0]), round(dark[1]), round(dark[2])],
      row === null ? null : row.path,
      // The slot's data, not its pose: no timeline moves it (the index header's blend rule).
      blend(slot)
    ]);
  }
  return { rows, conflicts };
}
function posedBoneWorldAlone(doc, timelines, t, plant, constraints, sliders, step) {
  return posedBoneStep(doc, timelines, t, plant, constraints, sliders, step).world;
}
function posedBoneStep(doc, timelines, t, plant, constraints, sliders, step) {
  const stage = plant.stage;
  if (stage !== void 0) stage.begin("timeline");
  const bones = posedBones(doc, timelines, t, plant);
  if (stage !== void 0) stage.end("timeline");
  if (constraints !== void 0 && step !== void 0) {
    return steppedLocals(doc, bones, plant, () => pathDeformed(doc, posedRecords(constraintRecords(doc), constraints, t), timelines, t, plant), constraints.physicsKeyed ?? [], t, sliders, step);
  }
  const active = activeBones(doc);
  if (step?.adjustment !== void 0) {
    if (stage !== void 0) stage.begin("timeline");
    adjustLocals(doc, bones, step.adjustment.callback, step.adjustment.context);
    if (stage !== void 0) stage.end("timeline");
  }
  if (stage !== void 0) stage.begin("world");
  const initialWorld = (plant.evaluate ?? worldTransforms)(bones, active);
  if (stage !== void 0) stage.end("world");
  let world = initialWorld;
  if (constraints !== void 0) {
    if (stage !== void 0) stage.begin("constraints");
    const setupRecords = constraintRecords(doc);
    const records = pathDeformed(doc, posedRecords(setupRecords, constraints, t), timelines, t, plant);
    const previous = setupRecords.some((r) => r.kind === "path") ? applyConstraints(doc.bones, (plant.evaluate ?? worldTransforms)(doc.bones, active), active, plant.constraints ? plant.constraints(setupRecords) : setupRecords, null, void 0, void 0, void 0, solverRules(plant.solver)) : null;
    world = applyConstraints(bones, initialWorld, active, plant.constraints ? plant.constraints(records) : records, previous, sliders, void 0, plant.readLocals === void 0 ? void 0 : (state) => plant.readLocals?.(state.bones, sliders ?? []), solverRules(plant.solver));
    if (stage !== void 0) stage.end("constraints");
  }
  for (const b of bones) if (world.get(b.name) === void 0) throw new CoreInputError(`the evaluator returned no transform for bone "${b.name}"`);
  return { bones, world, active, round: plant.round ?? gridRound };
}
function steppedLocals(doc, bones, plant, records, physicsKeyed, t, sliders, step) {
  const stage = plant.stage;
  const active = activeBones(doc);
  if (step.adjustment !== void 0) {
    if (stage !== void 0) stage.begin("timeline");
    adjustLocals(doc, bones, step.adjustment.callback, step.adjustment.context);
    if (stage !== void 0) stage.end("timeline");
  }
  if (stage !== void 0) stage.begin("world");
  const initialWorld = (plant.evaluate ?? worldTransforms)(bones, active);
  if (stage !== void 0) {
    stage.end("world");
    stage.begin("constraints");
  }
  const stepped = stepPhysicsRecords(records(), physicsKeyed, t, active, step.ctx, step.before);
  const world = applyConstraints(bones, initialWorld, active, plant.constraints ? plant.constraints(stepped) : stepped, null, sliders, step.ctx, plant.readLocals === void 0 ? void 0 : (state) => plant.readLocals?.(state.bones, sliders ?? []), solverRules(plant.solver));
  if (stage !== void 0) stage.end("constraints");
  for (const b of bones) if (world.get(b.name) === void 0) throw new CoreInputError(`the evaluator returned no transform for bone "${b.name}"`);
  return { bones, world, active, round: plant.round ?? gridRound };
}
function steppedLocalsWorld(doc, bones, plant, sliders, step) {
  return steppedLocals(doc, bones, plant, () => constraintRecords(doc), [], 0, sliders, step).world;
}
function pathDeformed(doc, records, timelines, t, plant) {
  if (timelines.attachments.every((a) => a.deform === null)) return records;
  return records.map((r) => {
    if (r.kind !== "path" || r.path === null) return r;
    const slot = doc.slots.find((x) => x.name === r.slot);
    const shown = slot === void 0 ? null : (plant.shown ?? shownAttachment)(doc, slot);
    if (shown === null || "conflict" in shown) return r;
    const identity = timelineIdentity(r.slot, shown);
    const keyed = timelines.attachments.find((a) => a.deform !== null && `${a.skin}/${a.slot}/${a.attachment}` === identity);
    if (keyed === void 0 || keyed.deform === null) return r;
    const d = (plant.deform ?? deformAt)(r.path.vertices, keyed.deform, t);
    return d === null ? r : { ...r, path: { ...r.path, vertices: deformedVertices(r.path.vertices, d), exact: true } };
  });
}
const CORE_DOCUMENT_SPEC = "rigc-compiled/3";
const CORE_DOCUMENT_SPEC_2 = "rigc-compiled/2";
const CORE_DOCUMENT_SPEC_1 = "rigc-compiled/1";
const CORE_DOCUMENT_SPECS = [CORE_DOCUMENT_SPEC, CORE_DOCUMENT_SPEC_2, CORE_DOCUMENT_SPEC_1];
class CoreInputError extends Error {
}
const CORE_SECTIONS = [
  // Issue #1026: `stage` (the header's setup-pose box, or null) and `editorOrder` (the order the Spine file lists skins, slot keys and animations in). `/3` only.
  "referenceScale",
  "stage",
  "bones",
  "slots",
  "skins",
  "constraints",
  "events",
  "animations",
  "editorOrder",
  "images",
  "pageGrids",
  "droppedStates",
  "absentParts",
  "meshBones",
  "meshes",
  "physics",
  "deformTransforms",
  "trackDerivations",
  "rig",
  // Issue #1016: where each region sits on its page, in the atlas written beside the document (`pagesOfAtlas` in `src/model.ts`). `/2` only.
  "pages",
  // Issue #968: the digest of the `skeleton.json` written beside the document (`spineFileSha256` in `src/model.ts`).
  "spine"
];
const CORE_SECTIONS_2 = CORE_SECTIONS.filter((key) => key !== "stage" && key !== "editorOrder");
const CORE_SECTIONS_1 = CORE_SECTIONS_2.filter((key) => key !== "pages");
const CORE_PAGE_FIELDS = ["name", "width", "height", "pma", "scale", "regions"];
const CORE_PAGE_FIELDS_2 = CORE_PAGE_FIELDS.filter((key) => key !== "pma" && key !== "scale");
const CORE_STAGE_FIELDS = ["x", "y", "width", "height"];
const CORE_STAGE_BOX_FIELDS = ["slot", "attachment"];
const CORE_PAGE_REGION_FIELDS = ["name", "x", "y", "width", "height", "offsetX", "offsetY", "originalWidth", "originalHeight", "degrees", "index"];
const CORE_BONE_FIELDS = ["name", "parent", "length", "x", "y", "rotation", "scaleX", "scaleY", "shearX", "shearY", "inheritMode", "skinRequired", "editor"];
const BONE_NUMBERS = ["length", "x", "y", "rotation", "scaleX", "scaleY", "shearX", "shearY"];
const CORE_SLOT_FIELDS = ["name", "bone", "setup", "color", "dark", "blend"];
const CORE_SKIN_FIELDS = ["name", "bones", "constraints", "attachments"];
const CORE_ATTACHMENT_FIELDS = {
  mesh: ["kind", "name", "path", "color", "uvs", "triangles", "vertices", "hull", "edges", "width", "height", "sequence"],
  boundingbox: ["kind", "name", "vertexCount", "vertices", "editorColor"],
  clipping: ["kind", "name", "end", "convex", "inverse", "vertexCount", "vertices", "editorColor"],
  path: ["kind", "name", "closed", "constantSpeed", "vertexCount", "vertices", "lengths", "editorColor"],
  region: ["kind", "name", "path", "x", "y", "rotation", "scaleX", "scaleY", "width", "height", "color", "sequence", "atlas"],
  linkedmesh: ["kind", "name", "path", "source", "skin", "slot", "timelines", "width", "height", "color", "sequence"]
};
const CORE_REGION_KINDS = /* @__PURE__ */ new Set(["region", "mesh", "linkedmesh"]);
const HEX_COLOUR = /^[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/;
const CORE_BLEND_MODES = ["Normal", "Additive", "Multiply", "Screen"];
function foldBlend(stated) {
  const folded = `${stated.slice(0, 1).toUpperCase()}${stated.slice(1)}`;
  return CORE_BLEND_MODES.includes(folded) ? folded : null;
}
const CORE_CONSTRAINT_KINDS = ["ik", "transform", "path", "physics", "slider"];
const CORE_INHERIT_MODES = ["normal", "onlyTranslation", "noRotationOrReflection", "noScale", "noScaleOrReflection"];
const CORE_ATLAS_RECT_FIELDS = ["width", "height", "offsetX", "offsetY", "originalWidth", "originalHeight"];
function readPages(value, problems, flags) {
  if (!Array.isArray(value)) {
    problems.push(`pages is ${JSON.stringify(value) ?? "absent"}, not a list of pages`);
    return [];
  }
  const out = [];
  value.forEach((raw, i) => {
    const where = `pages[${i}]`;
    if (!isRecord$2(raw)) {
      problems.push(`${where} is not an object`);
      return;
    }
    const before = problems.length;
    const label = typeof raw.name === "string" ? `${where} "${raw.name}"` : where;
    unknownFields(raw, flags ? CORE_PAGE_FIELDS : CORE_PAGE_FIELDS_2, label, problems);
    if (typeof raw.name !== "string" || raw.name === "") problems.push(`${where}: name is ${JSON.stringify(raw.name) ?? "absent"}, not a non-empty string`);
    for (const key of ["width", "height"]) {
      const v = raw[key];
      if (typeof v !== "number" || !Number.isFinite(v) || v <= 0) problems.push(`${label}: ${key} is ${JSON.stringify(v) ?? "absent"}, not a positive finite number — a page UV divides by it`);
    }
    if (flags) {
      if (typeof raw.pma !== "boolean") problems.push(`${label}: pma is ${JSON.stringify(raw.pma) ?? "absent"}, not true or false — whether the page's texels are premultiplied`);
      if (raw.scale !== null && (typeof raw.scale !== "number" || !Number.isFinite(raw.scale))) problems.push(`${label}: scale is ${JSON.stringify(raw.scale) ?? "absent"}, not a finite number or null — the number the page's scale: line states, null where it has none`);
    }
    const regions = [];
    if (!Array.isArray(raw.regions)) problems.push(`${label}: regions is not a list`);
    else if (raw.regions.length === 0) problems.push(`${label}: regions is an empty list — a page holds at least one region; the atlas text cannot state a page with none (its block would end before a region line, which A07_ATLAS_TEXT_SHAPE refuses), so no build writes one`);
    else {
      raw.regions.forEach((region, j) => {
        const at = `${label}.regions[${j}]`;
        if (!isRecord$2(region)) {
          problems.push(`${at} is not an object`);
          return;
        }
        const named = typeof region.name === "string" ? `${at} "${region.name}"` : at;
        unknownFields(region, CORE_PAGE_REGION_FIELDS, named, problems);
        if (typeof region.name !== "string" || region.name === "") problems.push(`${at}: name is ${JSON.stringify(region.name) ?? "absent"}, not a non-empty string`);
        for (const key of CORE_PAGE_REGION_FIELDS) {
          if (key === "name") continue;
          const v = region[key];
          if (typeof v !== "number" || !Number.isFinite(v)) problems.push(`${named}: ${key} is ${JSON.stringify(v) ?? "absent"}, not a finite number`);
        }
        regions.push(region);
      });
    }
    if (problems.length === before) {
      out.push(
        flags ? { name: raw.name, width: raw.width, height: raw.height, pma: raw.pma, scale: raw.scale, regions } : { name: raw.name, width: raw.width, height: raw.height, regions }
      );
    }
  });
  return out;
}
function readSpineDigest(value, problems) {
  if (value === void 0) return "";
  if (!isRecord$2(value)) {
    problems.push(`spine is ${JSON.stringify(value)}, not { "sha256": "<64 lowercase hex digits>" }`);
    return "";
  }
  for (const key of Object.keys(value)) if (key !== "sha256") problems.push(`spine: field "${key}" is not one this reader knows; it reads [sha256]`);
  const sha = value.sha256;
  if (typeof sha !== "string" || !/^[0-9a-f]{64}$/.test(sha)) {
    problems.push(`spine.sha256 is ${JSON.stringify(sha) ?? "absent"}, not 64 lowercase hex digits — the SHA-256 of the skeleton.json written beside the document`);
    return "";
  }
  return sha;
}
function readStage(value, problems) {
  if (value === null) return null;
  if (!isRecord$2(value)) {
    problems.push(`stage is ${JSON.stringify(value) ?? "absent"}, not null or { x, y, width, height } — the setup-pose box the Spine header declares`);
    return null;
  }
  const before = problems.length;
  unknownFields(value, [...CORE_STAGE_FIELDS, "box"], "stage", problems);
  for (const key of CORE_STAGE_FIELDS) {
    const v = value[key];
    if (typeof v !== "number" || !Number.isFinite(v)) problems.push(`stage: ${key} is ${JSON.stringify(v) ?? "absent"}, not a finite number`);
  }
  const box = value.box;
  if (box !== void 0) {
    if (!isRecord$2(box)) problems.push(`stage.box is ${JSON.stringify(box)}, not { slot, attachment }`);
    else {
      unknownFields(box, CORE_STAGE_BOX_FIELDS, "stage.box", problems);
      for (const key of CORE_STAGE_BOX_FIELDS) if (typeof box[key] !== "string" || box[key] === "") problems.push(`stage.box: ${key} is ${JSON.stringify(box[key]) ?? "absent"}, not a non-empty string`);
    }
  }
  if (problems.length !== before) return null;
  const stage = { x: value.x, y: value.y, width: value.width, height: value.height };
  if (isRecord$2(box)) stage.box = { slot: box.slot, attachment: box.attachment };
  return stage;
}
function readEditorOrder(value, skins, animations, problems) {
  const out = { skins: [], animations: [] };
  if (!isRecord$2(value)) {
    problems.push(`editorOrder is ${JSON.stringify(value) ?? "absent"}, not { skins, animations }`);
    return out;
  }
  unknownFields(value, ["skins", "animations"], "editorOrder", problems);
  const names = (list, where) => {
    if (!Array.isArray(list) || list.some((n) => typeof n !== "string")) {
      problems.push(`${where} is ${JSON.stringify(list) ?? "absent"}, not a list of names`);
      return null;
    }
    return list;
  };
  const permutation = (stated, held, where, what) => {
    const seen = /* @__PURE__ */ new Set();
    for (const name of stated) {
      if (seen.has(name)) return void problems.push(`${where} lists ${what} "${name}" twice`);
      seen.add(name);
      if (!held.includes(name)) return void problems.push(`${where} lists ${what} "${name}", which the document does not hold`);
    }
    const missing = held.find((name) => !seen.has(name));
    if (missing !== void 0) problems.push(`${where} leaves out ${what} "${missing}"`);
  };
  if (!Array.isArray(value.skins)) problems.push(`editorOrder.skins is ${JSON.stringify(value.skins) ?? "absent"}, not a list`);
  else {
    value.skins.forEach((entry, i) => {
      const at = `editorOrder.skins[${i}]`;
      if (!isRecord$2(entry) || typeof entry.name !== "string") return void problems.push(`${at} is not { name, slots }`);
      unknownFields(entry, ["name", "slots"], at, problems);
      const slots = names(entry.slots, `${at}.slots`);
      const skin = skins.find((k) => k.name === entry.name);
      if (slots !== null && skin !== void 0) permutation(slots, Object.keys(skin.attachments), `${at}.slots`, "slot key");
      out.skins.push({ name: entry.name, slots: slots ?? [] });
    });
    permutation(out.skins.map((k) => k.name), skins.map((k) => k.name), "editorOrder.skins", "skin");
  }
  const order = names(value.animations, "editorOrder.animations");
  if (order !== null) {
    permutation(order, animations.map((a) => a.name), "editorOrder.animations", "animation");
    out.animations = order;
  }
  return out;
}
const isRecord$2 = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
function foldInheritMode(value) {
  const folded = value.length === 0 ? value : value[0].toLowerCase() + value.slice(1);
  return CORE_INHERIT_MODES.find((m) => m === folded) ?? null;
}
function unknownFields(record2, known, where, problems) {
  for (const key of Object.keys(record2)) {
    if (!known.includes(key)) problems.push(`${where}: field "${key}" is not one this reader knows; it reads [${known.join(", ")}]`);
  }
}
function readBones(value, problems) {
  if (!Array.isArray(value)) {
    problems.push("bones is not a list");
    return [];
  }
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  value.forEach((raw, i) => {
    const where = `bones[${i}]`;
    if (!isRecord$2(raw)) {
      problems.push(`${where} is not an object`);
      return;
    }
    const label = typeof raw.name === "string" ? `${where} "${raw.name}"` : where;
    unknownFields(raw, CORE_BONE_FIELDS, label, problems);
    if (typeof raw.name !== "string" || raw.name === "") problems.push(`${where}: name is ${JSON.stringify(raw.name)}, not a non-empty string`);
    else if (seen.has(raw.name)) problems.push(`${label}: the name is declared twice`);
    if (raw.parent !== void 0) {
      if (typeof raw.parent !== "string") problems.push(`${label}: parent is ${JSON.stringify(raw.parent)}, not a bone name`);
      else if (!seen.has(raw.parent)) problems.push(`${label}: parent "${raw.parent}" is not declared before it; bones are parents first`);
    }
    for (const key of BONE_NUMBERS) {
      const v = raw[key];
      if (v !== void 0 && (typeof v !== "number" || !Number.isFinite(v))) problems.push(`${label}: ${key} is ${JSON.stringify(v)}, not a finite number`);
    }
    if (raw.inheritMode !== void 0) {
      if (typeof raw.inheritMode !== "string" || foldInheritMode(raw.inheritMode) === null) {
        problems.push(`${label}: inheritMode is ${JSON.stringify(raw.inheritMode)}, which folds to none of ${CORE_INHERIT_MODES.join(", ")}`);
      }
    }
    if (raw.skinRequired !== void 0 && typeof raw.skinRequired !== "boolean") problems.push(`${label}: skinRequired is ${JSON.stringify(raw.skinRequired)}, not a boolean`);
    if (raw.editor !== void 0) {
      if (!isRecord$2(raw.editor)) problems.push(`${label}: editor is not an object`);
      else {
        unknownFields(raw.editor, ["color", "icon"], `${label}.editor`, problems);
        for (const key of ["color", "icon"]) {
          if (raw.editor[key] !== void 0 && typeof raw.editor[key] !== "string") problems.push(`${label}.editor: ${key} is not a string`);
        }
      }
    }
    if (typeof raw.name === "string" && raw.name !== "") seen.add(raw.name);
    out.push(raw);
  });
  return out;
}
function readSlots(value, bones, problems) {
  if (!Array.isArray(value)) {
    problems.push("slots is not a list");
    return [];
  }
  const out = [];
  value.forEach((raw, i) => {
    const where = `slots[${i}]`;
    if (!isRecord$2(raw)) {
      problems.push(`${where} is not an object`);
      return;
    }
    const label = typeof raw.name === "string" ? `${where} "${raw.name}"` : where;
    unknownFields(raw, CORE_SLOT_FIELDS, label, problems);
    if (typeof raw.name !== "string" || raw.name === "") problems.push(`${where}: name is ${JSON.stringify(raw.name)}, not a non-empty string`);
    if (typeof raw.bone !== "string") problems.push(`${label}: bone is ${JSON.stringify(raw.bone)}, not a bone name`);
    else if (!bones.has(raw.bone)) problems.push(`${label}: bone "${raw.bone}" is not a bone of this document`);
    if (raw.setup !== null && typeof raw.setup !== "string") problems.push(`${label}: setup is ${JSON.stringify(raw.setup)}, not a placeholder name or null`);
    for (const key of ["color", "dark", "blend"]) {
      if (raw[key] !== void 0 && typeof raw[key] !== "string") problems.push(`${label}: ${key} is ${JSON.stringify(raw[key])}, not a string`);
    }
    for (const key of ["color", "dark"]) {
      const v = raw[key];
      if (typeof v === "string" && !HEX_COLOUR.test(v)) problems.push(`${label}: ${key} is ${JSON.stringify(v)}, not six or eight hex digits (rrggbb or rrggbbaa) — the only spellings whose reading was measured to be a colour`);
    }
    if (typeof raw.blend === "string" && foldBlend(raw.blend) === null) {
      problems.push(`${label}: blend is ${JSON.stringify(raw.blend)}, which the runtime reads as no mode — one of ${CORE_BLEND_MODES.join(", ")}, first letter in either case, is the only spelling measured to be one`);
    }
    out.push(raw);
  });
  return out;
}
function readAttachments(value, bones, slots, label, problems) {
  const out = {};
  for (const [slot, table] of Object.entries(value)) {
    const at = `${label}.attachments["${slot}"]`;
    if (!slots.has(slot)) problems.push(`${at}: "${slot}" is not a slot of this document`);
    if (!isRecord$2(table)) {
      problems.push(`${at} is not an object`);
      continue;
    }
    const entries = {};
    for (const [placeholder, raw] of Object.entries(table)) {
      const where = `${at}["${placeholder}"]`;
      if (!isRecord$2(raw)) {
        problems.push(`${where} is not an object`);
        continue;
      }
      const kinds = Object.keys(CORE_ATTACHMENT_FIELDS);
      const kind = kinds.find((k) => k === raw.kind);
      if (kind === void 0) {
        problems.push(`${where}: kind is ${JSON.stringify(raw.kind)}, none of ${kinds.join(", ")}`);
        continue;
      }
      unknownFields(raw, CORE_ATTACHMENT_FIELDS[kind], where, problems);
      const record2 = { kind };
      for (const key of ["name", "path"]) {
        const v = raw[key];
        if (v === void 0) continue;
        if (typeof v !== "string" || v === "") problems.push(`${where}: ${key} is ${JSON.stringify(v)}, not a non-empty string`);
        else record2[key] = v;
      }
      if (kind === "region" && raw.atlas !== void 0) {
        const rect = readAtlasRect(raw.atlas, `${where}.atlas`, problems);
        if (rect !== void 0) record2.atlas = rect;
      }
      const geometry = readGeometry(raw, kind, where, bones, slots, problems);
      if (geometry !== void 0) record2.geometry = geometry;
      if (isRecord$2(raw.sequence)) {
        const count = raw.sequence.count;
        if (typeof count === "number" && Number.isInteger(count) && count >= 1) record2.sequenceCount = count;
        else if (kind !== "region") problems.push(`${where}.sequence: count is ${JSON.stringify(count)}, not a whole number of at least 1`);
        const setupFrame = raw.sequence.setup ?? 0;
        if (typeof setupFrame === "number" && Number.isInteger(setupFrame) && setupFrame >= 0 && (typeof count !== "number" || setupFrame < count)) record2.sequenceSetup = setupFrame;
        else if (kind !== "region") problems.push(`${where}.sequence: setup is ${JSON.stringify(raw.sequence.setup)}, not a frame of the ${JSON.stringify(count)}`);
      }
      if (raw.color !== void 0) {
        if (typeof raw.color !== "string" || !HEX_COLOUR.test(raw.color)) problems.push(`${where}: color is ${JSON.stringify(raw.color)}, not six or eight hex digits`);
        else record2.color = raw.color;
      }
      if (kind === "linkedmesh") {
        if (typeof raw.timelines !== "boolean") problems.push(`${where}: timelines is ${JSON.stringify(raw.timelines) ?? "absent"}, not a boolean — the writer states whether the link plays its source's timelines`);
        else record2.timelines = raw.timelines;
      }
      entries[placeholder] = record2;
    }
    out[slot] = entries;
  }
  return out;
}
function readAtlasRect(value, where, problems) {
  if (value === null) return null;
  if (!isRecord$2(value)) {
    problems.push(`${where} is ${JSON.stringify(value)}, neither null nor an object`);
    return void 0;
  }
  const before = problems.length;
  unknownFields(value, CORE_ATLAS_RECT_FIELDS, where, problems);
  for (const key of CORE_ATLAS_RECT_FIELDS) {
    const v = value[key];
    if (typeof v !== "number" || !Number.isFinite(v)) problems.push(`${where}: ${key} is ${JSON.stringify(v) ?? "absent"}, not a finite number`);
  }
  return problems.length === before ? value : void 0;
}
function readSkins(value, bones, slots, problems) {
  if (!Array.isArray(value)) {
    problems.push("skins is not a list");
    return [];
  }
  const out = [];
  value.forEach((raw, i) => {
    const where = `skins[${i}]`;
    if (!isRecord$2(raw)) {
      problems.push(`${where} is not an object`);
      return;
    }
    const label = typeof raw.name === "string" ? `${where} "${raw.name}"` : where;
    unknownFields(raw, CORE_SKIN_FIELDS, label, problems);
    if (typeof raw.name !== "string" || raw.name === "") problems.push(`${where}: name is ${JSON.stringify(raw.name)}, not a non-empty string`);
    const members = [];
    if (!Array.isArray(raw.bones)) problems.push(`${label}: bones is not a list`);
    else {
      raw.bones.forEach((b, j) => {
        if (typeof b !== "string") problems.push(`${label}: bones[${j}] is not a bone name`);
        else if (!bones.has(b)) problems.push(`${label}: bones[${j}] "${b}" is not a bone of this document`);
        else members.push(b);
      });
    }
    const lists = Object.fromEntries(CORE_CONSTRAINT_KINDS.map((k) => [k, []]));
    if (!isRecord$2(raw.constraints)) problems.push(`${label}: constraints is not an object`);
    else {
      for (const [kind, list] of Object.entries(raw.constraints)) {
        const known = CORE_CONSTRAINT_KINDS.find((k) => k === kind);
        if (known === void 0) problems.push(`${label}.constraints: "${kind}" is not a constraint kind; a skin lists ${CORE_CONSTRAINT_KINDS.join(", ")}`);
        else if (!Array.isArray(list) || list.some((n) => typeof n !== "string")) problems.push(`${label}.constraints.${kind} is not a list of constraint names`);
        else lists[known] = list;
      }
    }
    let attachments = {};
    if (!isRecord$2(raw.attachments)) problems.push(`${label}: attachments is not an object`);
    else attachments = readAttachments(raw.attachments, bones, slots, label, problems);
    out.push({ name: typeof raw.name === "string" ? raw.name : "", bones: members, constraints: lists, attachments });
  });
  return out;
}
function readAnimations(value, bones, slotRecords, skins, events, problems) {
  const slots = new Set(slotRecords.map((s) => s.name));
  if (!Array.isArray(value)) {
    problems.push("animations is not a list");
    return [];
  }
  const out = [];
  value.forEach((raw, i) => {
    const where = `animations[${i}]`;
    if (!isRecord$2(raw)) {
      problems.push(`${where} is not an object`);
      return;
    }
    if (typeof raw.name !== "string" || raw.name === "") problems.push(`${where}: name is ${JSON.stringify(raw.name)}, not a non-empty string`);
    const label = typeof raw.name === "string" ? `${where} "${raw.name}"` : where;
    const keyed = [];
    if (!Array.isArray(raw.slots)) problems.push(`${label}: slots is not a list`);
    else {
      raw.slots.forEach((entry, j) => {
        if (!isRecord$2(entry) || typeof entry.name !== "string") problems.push(`${label}: slots[${j}] names no slot`);
        else if (!slots.has(entry.name)) problems.push(`${label}: slots[${j}] "${entry.name}" is not a slot of this document`);
        else keyed.push(entry.name);
      });
    }
    const deforms = [];
    const list = (v) => Array.isArray(v) ? v.filter(isRecord$2) : [];
    for (const skin of list(raw.attachments)) for (const slot of list(skin.slots)) for (const att of list(slot.attachments)) if (att.deform !== void 0) deforms.push(`${String(skin.name)}/${String(slot.name)}/${String(att.name)}`);
    out.push({ name: typeof raw.name === "string" ? raw.name : "", slots: keyed, timelines: readAnimationTimelines(raw, label, bones, slotRecords, problems, { skins, events }), constraints: { ik: [], transform: [], path: [], physics: 0, slider: [] }, deforms });
  });
  return out;
}
function readConstraints(value, animations, bones, slots, referenceScale, problems) {
  const names = new Set(bones.map((b) => b.name));
  const slotBones = new Map(slots.map((s) => [s.name, s.bone]));
  const parents = new Map(bones.map((b) => [b.name, b.parent]));
  if (!Array.isArray(value)) {
    problems.push("constraints is not a list");
    return [];
  }
  const out = [];
  value.forEach((raw, i) => {
    const where = `constraints[${i}]`;
    if (!isRecord$2(raw)) {
      problems.push(`${where} is not an object`);
      return;
    }
    const kind = CORE_CONSTRAINT_KINDS.find((k) => k === raw.kind);
    if (kind === void 0) problems.push(`${where}: kind is ${JSON.stringify(raw.kind)}, none of ${CORE_CONSTRAINT_KINDS.join(", ")}`);
    if (typeof raw.name !== "string" || raw.name === "") problems.push(`${where}: name is ${JSON.stringify(raw.name)}, not a non-empty string`);
    if (raw.declaredIn !== "rig" && raw.declaredIn !== "motion") problems.push(`${where}: declaredIn is ${JSON.stringify(raw.declaredIn)}, not "rig" or "motion"`);
    const at = `${where} "${String(raw.name)}"`;
    let record2;
    if (typeof raw.name === "string") {
      if (kind === "ik" || kind === "transform") record2 = readConstraintRecord(raw, kind, raw.name, at, names, parents, problems);
      else if (kind === "path") record2 = readPathRecord(raw, raw.name, at, names, slotBones, problems);
      else if (kind === "physics") record2 = readPhysicsRecord(raw, raw.name, at, names, referenceScale, problems);
      else if (kind === "slider") record2 = readSliderRecord(raw, raw.name, at, bones, animations, problems);
    }
    if (kind !== void 0 && typeof raw.name === "string") out.push({ kind, name: raw.name, ...kind === "slider" && typeof raw.animation === "string" ? { animation: raw.animation } : {}, ...record2 !== void 0 ? { record: record2 } : {} });
  });
  return out;
}
function readModel(text, where = "the model document") {
  let value;
  try {
    value = JSON.parse(text);
  } catch (err) {
    throw new CoreInputError(`${where}: not JSON — ${err.message}`);
  }
  if (!isRecord$2(value)) throw new CoreInputError(`${where}: not a JSON object`);
  if (typeof value.spec !== "string" || !CORE_DOCUMENT_SPECS.includes(value.spec)) {
    throw new CoreInputError(
      `${where}: spec is ${JSON.stringify(value.spec)}, not "${CORE_DOCUMENT_SPEC}" (or "${CORE_DOCUMENT_SPEC_2}", read without its stage, editor order and page flags, or "${CORE_DOCUMENT_SPEC_1}", read without its pages too)`
    );
  }
  const spec = value.spec;
  const sections = spec === CORE_DOCUMENT_SPEC ? CORE_SECTIONS : spec === CORE_DOCUMENT_SPEC_2 ? CORE_SECTIONS_2 : CORE_SECTIONS_1;
  const problems = [];
  for (const key of sections) if (!(key in value)) problems.push(`section "${key}" is missing`);
  for (const key of Object.keys(value)) {
    if (key !== "spec" && !sections.includes(key)) problems.push(`section "${key}" is not one a ${spec} document has`);
  }
  const pages = spec !== CORE_DOCUMENT_SPEC_1 && "pages" in value ? readPages(value.pages, problems, spec === CORE_DOCUMENT_SPEC) : null;
  const stage = spec === CORE_DOCUMENT_SPEC && "stage" in value ? readStage(value.stage, problems) : null;
  const referenceScale = typeof value.referenceScale === "number" && Number.isFinite(value.referenceScale) ? value.referenceScale : NaN;
  if ("referenceScale" in value && Number.isNaN(referenceScale)) problems.push(`referenceScale is ${JSON.stringify(value.referenceScale)}, not a finite number — wind and gravity act over it`);
  const spine = readSpineDigest(value.spine, problems);
  const bones = readBones(value.bones, problems);
  const names = new Set(bones.map((b) => b.name));
  const slots = readSlots(value.slots, names, problems);
  const slotNames = new Set(slots.map((x) => x.name));
  const skins = readSkins(value.skins, names, slotNames, problems);
  problems.push(...linkProblems(skins));
  const events = readEventDefs(value.events, problems);
  const animations = readAnimations(value.animations, names, slots, skins, events, problems);
  const constraints = readConstraints(value.constraints, animations, bones, slots, referenceScale, problems);
  for (const skin of skins) {
    for (const kind of CORE_CONSTRAINT_KINDS) {
      for (const name of skin.constraints[kind]) {
        if (!constraints.some((c) => c.kind === kind && c.name === name)) problems.push(`skin "${skin.name}".constraints.${kind}: "${name}" is not a ${kind} constraint of this document — the runtime refuses the file ("Couldn't find … constraint ${name} for skin ${skin.name}.")`);
      }
    }
  }
  if (Array.isArray(value.animations)) {
    value.animations.forEach((raw, i) => {
      if (isRecord$2(raw) && animations[i] !== void 0) animations[i].constraints = readConstraintTimelines(raw.constraints, `animations[${i}] "${animations[i].name}"`, constraints, problems);
    });
  }
  for (const c of constraints) {
    const r = c.record;
    if (r?.kind === "slider") r.physics = animations.find((a) => a.name === r.animation)?.constraints.physicsKeyed ?? [];
  }
  const editorOrder = spec === CORE_DOCUMENT_SPEC && "editorOrder" in value ? readEditorOrder(value.editorOrder, skins, animations, problems) : null;
  if (problems.length > 0) throw new CoreInputError(`${where}: ${problems.length} problem(s): ${problems.join("; ")}`);
  const stated = editorOrder === null ? null : { stage, editorOrder };
  const doc = { spec, skin: CORE_ALL_SKINS, referenceScale, bones, slots, skins, constraints, animations, spine: { sha256: spine }, pages, stated };
  resolveSkinView(doc);
  return doc;
}
function underSkin(doc, name) {
  if (name !== CORE_ALL_SKINS && !doc.skins.some((k) => k.name === name)) {
    throw new CoreInputError(`--skin ${JSON.stringify(name)}: no such skin; this document declares [${doc.skins.map((k) => k.name).join(", ") || "none"}] (or pass ${CORE_ALL_SKINS})`);
  }
  const view = { ...doc, skin: name, constraints: doc.constraints.map((c) => c.record === void 0 ? c : { ...c, record: { ...c.record } }) };
  resolveSkinView(view);
  return view;
}
function underNoSkin(doc) {
  const view = { ...doc, skin: null, constraints: doc.constraints.map((c) => c.record === void 0 ? c : { ...c, record: { ...c.record } }) };
  resolveSkinView(view);
  return view;
}
function resolveSkinView(doc) {
  for (const c of doc.constraints) if (c.record !== void 0) c.record.listedBySkin = listedByAppliedSkin(doc, c.kind, c.name);
  for (const c of doc.constraints) {
    const r = c.record;
    if (r?.kind !== "path") continue;
    r.path = null;
    r.unresolved = null;
    const slot = doc.slots.find((s) => s.name === r.slot);
    const shown = shownAttachment(doc, slot);
    const fills = slot.setup === null ? [] : fillingSkins(doc, slot.name, slot.setup).flatMap((name) => {
      const g = doc.skins.find((k) => k.name === name)?.attachments[slot.name]?.[slot.setup]?.geometry;
      return g === void 0 ? [] : [{ skin: name, g: JSON.stringify(g) }];
    });
    if (fills.length > 1 && fills.some((f) => f.g !== fills[0].g)) r.unresolved = `path constraint "${r.name}" walks slot "${r.slot}", whose placeholder "${slot.setup}" skins ${fills.map((x) => `"${x.skin}"`).join(", ")} fill differently — which one --skin all shows is the Spine file's skin order, not the model's; the per-skin dumps (--skin <name>) judge it`;
    else if (shown !== null && "conflict" in shown) r.unresolved = `path constraint "${r.name}" walks slot "${r.slot}", whose placeholder "${slot.setup}" skins ${shown.conflict.map((x) => `"${x.skin}"`).join(", ")} fill differently — which one --skin all shows is the Spine file's skin order, not the model's; the per-skin dumps (--skin <name>) judge it`;
    else if (shown !== null && shown.record.geometry?.kind === "path") {
      const g = shown.record.geometry;
      r.path = { vertices: g.vertices, closed: g.closed, constantSpeed: g.constantSpeed, lengths: g.lengths };
    }
    const deps = [];
    for (const skin of lookupSkins(doc)) {
      for (const record2 of Object.values(skin.attachments[r.slot] ?? {})) {
        const g = record2.geometry;
        if (g?.kind !== "path") continue;
        for (const b of g.vertices.weighted ? g.vertices.bindings.flatMap((v) => v.map((x) => x.bone)) : [r.slotBone]) if (!deps.includes(b)) deps.push(b);
      }
    }
    r.slotDeps = deps;
  }
}
function linkProblems(skins) {
  const out = [];
  skins.forEach((skin, i) => {
    for (const [slot, table] of Object.entries(skin.attachments)) {
      for (const [placeholder, record2] of Object.entries(table)) {
        const g = record2.geometry;
        if (g?.kind !== "linkedmesh") continue;
        const why = sourceProblem(skins, g.skin, g.slot, g.source);
        if (why !== null) out.push(`skins[${i}] "${skin.name}".attachments["${slot}"]["${placeholder}"]: ${why}`);
      }
    }
  });
  return out;
}
function sourceProblem(skins, skin, slot, source) {
  const found = skins.find((k) => k.name === skin);
  if (found === void 0) return `the linked mesh's skin "${skin}" is not a skin of this document`;
  const record2 = found.attachments[slot]?.[source];
  if (record2 === void 0) return `the linked mesh's source "${source}" is not in skin "${skin}" slot "${slot}"`;
  if (record2.kind !== "mesh") return `the linked mesh's source "${source}" in skin "${skin}" slot "${slot}" is a ${record2.kind}, not a mesh`;
  return null;
}
function gridRound(v) {
  if (!Number.isFinite(v)) return null;
  const out = Math.round(v * 1e6) / 1e6;
  return out === 0 ? 0 : out;
}
function rawNumber(v) {
  if (!Number.isFinite(v)) return null;
  return v === 0 ? 0 : v;
}
function constraintRecords(doc) {
  return doc.constraints.flatMap((c) => c.record === void 0 ? [] : [c.record]);
}
const NOT_ADMITTED = [];
const POSED_BLOCKS = ["setup.bones", "setup.slots", "setup.drawOrder", "setup.attachments", "setup.clips", "setup.clipped"];
const activeOfView = /* @__PURE__ */ new WeakMap();
function activeBones(doc) {
  const kept = activeOfView.get(doc);
  if (kept !== void 0) return kept;
  const made = deriveActiveBones(doc);
  activeOfView.set(doc, made);
  return made;
}
function deriveActiveBones(doc) {
  const named = new Set(appliedSkins(doc).flatMap((s) => s.bones));
  const parentOf = new Map(doc.bones.map((b) => [b.name, b.parent]));
  const reached = /* @__PURE__ */ new Set();
  for (const name of named) {
    for (let at = name; at !== void 0 && !reached.has(at); at = parentOf.get(at)) reached.add(at);
  }
  return new Set(doc.bones.filter((b) => b.skinRequired !== true || reached.has(b.name)).map((b) => b.name));
}
function readColour(hex) {
  const channel2 = (i) => Number.parseInt(hex.slice(2 * i, 2 * i + 2), 16) / 255;
  return [channel2(0), channel2(1), channel2(2), hex.length === 8 ? channel2(3) : 1];
}
const coloursOfView = /* @__PURE__ */ new WeakMap();
function viewColours(doc) {
  let kept = coloursOfView.get(doc);
  if (kept === void 0) {
    kept = /* @__PURE__ */ new Map();
    coloursOfView.set(doc, kept);
  }
  const colours = kept;
  return (hex) => {
    let c = colours.get(hex);
    if (c === void 0) {
      c = readColour(hex);
      colours.set(hex, c);
    }
    return c;
  };
}
const WHITE = [1, 1, 1, 1];
function readBlend(slot) {
  if (slot.blend === void 0) return "Normal";
  const mode = foldBlend(slot.blend);
  if (mode === null) throw new CoreInputError(`slot "${slot.name}": blend ${JSON.stringify(slot.blend)} is no mode the runtime reads`);
  return mode;
}
function shownRow(shown) {
  const name = shown.record.name ?? shown.placeholder;
  return { name, path: CORE_REGION_KINDS.has(shown.record.kind) ? shown.record.path ?? name : null };
}
const shownOfView = /* @__PURE__ */ new WeakMap();
function shownAttachment(doc, slot, placeholder = slot.setup) {
  if (placeholder === null) return null;
  let bySlot = shownOfView.get(doc);
  if (bySlot === void 0) {
    bySlot = /* @__PURE__ */ new Map();
    shownOfView.set(doc, bySlot);
  }
  let byPlaceholder = bySlot.get(slot.name);
  if (byPlaceholder === void 0) {
    byPlaceholder = /* @__PURE__ */ new Map();
    bySlot.set(slot.name, byPlaceholder);
  }
  if (byPlaceholder.has(placeholder)) return byPlaceholder.get(placeholder);
  const resolved = resolveShown(doc, slot.name, placeholder);
  byPlaceholder.set(placeholder, resolved);
  return resolved;
}
function resolveShown(doc, slotName, placeholder) {
  if (doc.skin !== CORE_ALL_SKINS) {
    for (const skin of lookupSkins(doc)) {
      const record2 = skin.attachments[slotName]?.[placeholder];
      if (record2 !== void 0) return { skin: skin.name, placeholder, record: record2 };
    }
    return null;
  }
  const filling = [];
  for (const skin of doc.skins) {
    const record2 = skin.attachments[slotName]?.[placeholder];
    if (record2 !== void 0) filling.push({ skin: skin.name, placeholder, record: record2 });
  }
  if (filling.length === 0) return null;
  const rows = filling.map((f) => ({ skin: f.skin, ...shownRow(f) }));
  const agree = rows.every((r) => r.name === rows[0].name && r.path === rows[0].path);
  return agree ? filling[0] : { conflict: rows.map((r) => ({ skin: r.skin, shown: r.name, path: r.path })) };
}
function poseSetup(doc, plant = {}, physics) {
  const evaluate = plant.evaluate ?? worldTransforms;
  const resolve = plant.shown ?? shownAttachment;
  const colour = plant.colour ?? readColour;
  const blend = plant.blend ?? readBlend;
  const round = plant.round ?? gridRound;
  const bonesWhy = constraintsAbsentWhy(doc, solverRules(plant.solver));
  let bones = null;
  let setupWorld = null;
  const applied = [];
  if (bonesWhy === null) {
    const active = activeBones(doc);
    const records = constraintRecords(doc);
    setupWorld = applyConstraints(doc.bones, evaluate(doc.bones, active), active, plant.constraints ? plant.constraints(records) : records, null, applied, physics, plant.readLocals === void 0 ? void 0 : (state) => plant.readLocals?.(state.bones, applied), solverRules(plant.solver));
    const world = setupWorld;
    bones = doc.bones.map((b) => {
      const t = world.get(b.name);
      if (t === void 0) throw new CoreInputError(`the evaluator returned no transform for bone "${b.name}"`);
      return [b.name, round(t.worldX), round(t.worldY), round(t.a), round(t.b), round(t.c), round(t.d), active.has(b.name) ? 1 : 0, b.parent ?? null];
    });
  }
  const conflicts = [];
  const slotRows = [];
  const liveBones = activeBones(doc);
  const slotGate = plant.slotTimelines ?? slotTimelinesApply;
  for (const slot of doc.slots) {
    const pose = {
      placeholder: slot.setup,
      light: slot.color === void 0 ? [1, 1, 1, 1] : [...colour(slot.color)],
      dark: slot.dark === void 0 ? null : readColour(slot.dark).slice(0, 3)
    };
    if (slotGate(doc, slot, liveBones)) applySliderSlots(slot.name, pose, applied);
    const posedRecord = { ...slot, setup: pose.placeholder };
    const shown = pose.placeholder === null ? null : resolve(doc, posedRecord);
    if (shown !== null && "conflict" in shown) {
      conflicts.push(`slot "${slot.name}" placeholder "${pose.placeholder}" is filled by skins ${shown.conflict.map((c) => `"${c.skin}" (shows ${JSON.stringify(c.shown)}, path ${JSON.stringify(c.path)})`).join(", ")}`);
      continue;
    }
    const row = shown === null ? null : shownRow(shown);
    const [r, g, b, a] = pose.light;
    const dark = pose.dark;
    slotRows.push([
      slot.name,
      row === null ? null : row.name,
      round(r),
      round(g),
      round(b),
      round(a),
      dark === null ? null : [round(dark[0]), round(dark[1]), round(dark[2])],
      row === null ? null : row.path,
      blend(slot)
    ]);
  }
  const slotsWhy = (bonesWhy === null ? null : slidersWhy(doc)) ?? (conflicts.length === 0 ? null : `${conflicts.join("; ")} — under --skin all the LAST of them in the Spine file's skin order wins, and that order is the emitter's (default first, the rest in the editor's order), not the model's; the per-skin dumps (--skin <name>) judge it`);
  const slots = slotsWhy === null ? slotRows : null;
  const upstream = [bonesWhy === null ? null : `setup.bones is absent (${bonesWhy}), and every vertex goes through a bone's world matrix`, slotsWhy === null ? null : "setup.slots is absent, so what a slot shows is not posed"].filter((x) => x !== null);
  const orderWhy = bonesWhy === null ? null : slidersKeyingWhy(doc, "drawOrder");
  let drawOrder = null;
  if (orderWhy === null) {
    let order = doc.slots.map((_s, i) => i);
    for (const app of applied) order = (plant.drawOrder ?? drawOrderAt)(doc.slots.length, app.timelines.drawOrder, app.at) ?? order;
    drawOrder = order.map((i) => doc.slots[i].name);
  }
  let attachments = null;
  let clips = null;
  let clipsWhy = upstream.length === 0 ? null : upstream.join("; ");
  let attachmentsWhy = clipsWhy;
  let clipped = null;
  let clippedWhy = clipsWhy ?? orderWhy;
  let shownInOrder = null;
  if (clipsWhy === null && setupWorld !== null && drawOrder !== null) {
    const world = setupWorld;
    const placeholders = new Map(doc.slots.map((sl) => [sl.name, sl.setup]));
    const states = attachmentStates(doc, resolve, placeholders, null, applied, plant);
    const rank = new Map(drawOrder.map((n, i) => [n, i]));
    const shown = [...states.shown].sort((a, b) => (rank.get(a.slot) ?? 0) - (rank.get(b.slot) ?? 0));
    shownInOrder = states.why.length === 0 ? shown : null;
    const posed = poseGeometry(shown, world, sourceOfDoc(doc), round, { region: plant.region, vertices: plant.vertices }, drawWalkOf(doc, drawOrder, plant));
    const stateWhy = states.why.length === 0 ? null : `${states.why.join("; ")}`;
    attachments = stateWhy === null ? posed.attachments : null;
    attachmentsWhy = stateWhy ?? posed.attachmentsWhy;
    clips = stateWhy === null ? posed.clips : null;
    clipsWhy = stateWhy;
    clipped = stateWhy === null ? posed.clipped : null;
    clippedWhy = stateWhy ?? posed.clippedWhy;
  }
  const why = { "setup.bones": bonesWhy, "setup.slots": slotsWhy, "setup.drawOrder": orderWhy, "setup.attachments": attachmentsWhy, "setup.clips": clipsWhy, "setup.clipped": clippedWhy };
  const absent = NOT_ADMITTED.map(([block, reason]) => [block, reason]);
  for (const block of POSED_BLOCKS) if (why[block] !== null) absent.push([block, why[block]]);
  return { setup: { bones, slots, drawOrder, attachments, clips, clipped }, absent, world: setupWorld, shown: shownInOrder };
}
function drawWalkOf(doc, order, plant = {}) {
  const active = activeBones(doc);
  return {
    order,
    active,
    meshOf: (skin, slot, source) => {
      const g = doc.skins.find((k) => k.name === skin)?.attachments[slot]?.[source]?.geometry;
      return g?.kind === "mesh" ? { uvs: g.uvs, triangles: g.triangles } : void 0;
    },
    ...plant.clip === void 0 ? {} : { clip: plant.clip },
    ...plant.through === void 0 ? {} : { through: plant.through }
  };
}
function sourceOfDoc(doc) {
  return (skin, slot, source) => {
    const g = doc.skins.find((k) => k.name === skin)?.attachments[slot]?.[source]?.geometry;
    return g?.kind === "mesh" ? g.vertices : sourceProblem(doc.skins, skin, slot, source) ?? `the linked mesh's source "${source}" carries no vertices`;
  };
}
function slidersKeyingWhy(doc, group) {
  const keyed = doc.constraints.flatMap((c) => {
    if (c.kind !== "slider") return [];
    const anim = doc.animations.find((a) => a.name === c.animation);
    return anim !== void 0 && anim.timelines[group].length > 0 ? [`slider "${c.name}" applies animation "${c.animation}", which keys the draw order`] : [];
  });
  return keyed.length === 0 ? null : `${keyed.join("; ")} — a slider's time is read off the bones, which are absent`;
}
function slidersWhy(doc) {
  const keyed = doc.constraints.flatMap((c) => {
    if (c.kind !== "slider") return [];
    const slots = doc.animations.find((a) => a.name === c.animation)?.slots ?? [];
    return slots.length === 0 ? [] : [`slider "${c.name}" applies animation "${c.animation}", which keys slot(s) ${slots.map((x) => `"${x}"`).join(", ")}`];
  });
  return keyed.length === 0 ? null : `${keyed.join("; ")} — the oracle's setup applies sliders, and a slider poses the slots its animation keys at a time read off the bones, which are absent`;
}
function drawOrderOf(shown, order) {
  const rank = new Map(order.map((n, r) => [n, r]));
  return [...shown].sort((a, b) => (rank.get(a.slot) ?? 0) - (rank.get(b.slot) ?? 0));
}
function finite$1(v, what) {
  if (v === null) throw new CoreInputError(`the raw pose computed a non-finite ${what}`);
  return v;
}
const RAW_MODE = { loop: false, keep: false };
const keptNumber = (v) => v;
const roundPlant = (mode) => ({ round: mode.keep ? keptNumber : rawNumber });
function numberOf(v, what, mode) {
  return mode.keep ? v === null ? Number.NaN : v : finite$1(v, what);
}
const NO_CLIPPED_ROWS = () => null;
function rawBones(doc, world) {
  const active = activeBones(doc);
  return doc.bones.map((b) => {
    const w = world.get(b.name);
    if (w === void 0) throw new CoreInputError(`bone "${b.name}" has no world transform`);
    return {
      name: b.name,
      parent: b.parent ?? null,
      active: active.has(b.name),
      a: w.a,
      b: w.b,
      c: w.c,
      d: w.d,
      worldX: w.worldX,
      worldY: w.worldY,
      rotationX: Math.atan2(w.c, w.a) * RUNTIME_DEG,
      rotationY: Math.atan2(w.d, w.b) * RUNTIME_DEG,
      scaleX: Math.sqrt(w.a * w.a + w.c * w.c),
      scaleY: Math.sqrt(w.b * w.b + w.d * w.d)
    };
  });
}
function drawnGeometry(doc, shown, world, order, plant, mode) {
  const draw = drawWalkOf(doc, order, plant);
  const geometry = poseGeometry(shown, world, sourceOfDoc(doc), mode.keep ? keptNumber : rawNumber, { region: plant.region, vertices: plant.vertices, deformedVertices: plant.deformedVertices }, mode.loop && mode.live !== true && plant.through === void 0 ? { ...draw, through: NO_CLIPPED_ROWS } : draw);
  if (geometry.attachments === null) throw new CoreInputError(`the raw pose leaves the attachments out: ${geometry.attachmentsWhy}`);
  if (geometry.drawnClipped === null) throw new CoreInputError(`the raw pose leaves the clipped triangles out: ${geometry.drawnClippedWhy}`);
  return { rows: geometry.attachments, clips: geometry.clips, drawnClipped: geometry.drawnClipped };
}
function numbersOf(values2, what, mode) {
  return allNumbers(values2) ? values2 : values2.map((v) => numberOf(v, what, mode));
}
function allNumbers(values2) {
  for (const v of values2) if (v === null) return false;
  return true;
}
function rawDrawn(doc, shown, world, order, plant, mode = RAW_MODE) {
  const stage = plant.stage;
  if (stage !== void 0) stage.begin("geometry");
  const geometry = drawnGeometry(doc, shown, world, order, plant, mode);
  if (stage !== void 0) {
    stage.end("geometry");
    stage.begin("readout");
  }
  const rows = geometry.rows;
  const drawn = [];
  const stated = viewColours(doc);
  let k = 0;
  for (const s of shown) {
    const g = s.geometry;
    if (g.kind !== "region" && g.kind !== "mesh" && g.kind !== "linkedmesh") continue;
    const row = rows[k++];
    if (row === void 0 || row[0] !== s.slot) throw new CoreInputError(`slot "${s.slot}": the attachment rows are not in the shown records' order`);
    const record2 = doc.skins.find((x) => x.name === s.skin)?.attachments[s.slot]?.[s.placeholder];
    const read = record2?.color === void 0 ? WHITE : stated(record2.color);
    const colour = [read[0], read[1], read[2], read[3]];
    let uvs;
    let triangles;
    let hull = null;
    if (g.kind === "region") {
      uvs = REGION_UVS;
      triangles = REGION_TRIANGLES;
    } else {
      const source = g.kind === "mesh" ? g : doc.skins.find((x) => x.name === g.skin)?.attachments[g.slot]?.[g.source]?.geometry;
      if (source === void 0 || source.kind !== "mesh") throw new CoreInputError(`slot "${s.slot}": the linked mesh's source carries no mesh`);
      ({ uvs, triangles } = (plant.meshArrays ?? meshArraysOf)(source));
      hull = source.hull ?? null;
    }
    const sequenceIndex = s.frame ?? record2?.sequenceSetup ?? 0;
    drawn.push({ slot: s.slot, attachment: row[1], kind: row[2], vertices: numbersOf(row[3], `vertex of slot "${s.slot}"`, mode), uvs, triangles, hull, sequenceIndex, colour });
  }
  const clips = geometry.clips.map((c) => [c[0], c[1], c[2], numbersOf(c[3], `clip vertex of slot "${c[0]}"`, mode)]);
  const clipped = geometry.drawnClipped.map((c) => [c[0], c[1], c[2], numbersOf(c[3], `clipped vertex of slot "${c[0]}"`, mode), numbersOf(c[4], `clipped uv of slot "${c[0]}"`, mode), c[5]]);
  if (stage !== void 0) stage.end("readout");
  return { drawn, clips, clipped };
}
function poseRawSetup(doc, plant = {}) {
  return setupPoseIn(doc, plant, RAW_MODE);
}
function sameSetupMeshDefinition(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || a === null || typeof b !== "object" || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a) && Array.isArray(b) && a.length !== b.length) return false;
  const left = a;
  const right = b;
  const keys = Object.keys(left);
  return keys.length === Object.keys(right).length && keys.every((key) => Object.prototype.hasOwnProperty.call(right, key) && sameSetupMeshDefinition(left[key], right[key]));
}
function readSetupMesh$1(doc, target) {
  const view = target.skin === void 0 ? doc : target.skin === null ? underNoSkin(doc) : underSkin(doc, target.skin);
  const where = `setup mesh slot ${JSON.stringify(target.slot)} attachment ${JSON.stringify(target.attachment)} under skin ${JSON.stringify(view.skin)}`;
  const slot = view.slots.find((s) => s.name === target.slot);
  if (slot === void 0) throw new CoreInputError(`${where}: no such slot`);
  const resolved = shownAttachment(view, slot, target.attachment);
  if (resolved === null) throw new CoreInputError(`${where}: no such attachment`);
  const fills = fillingSkins(view, slot.name, target.attachment);
  const definitions = fills.map((name) => view.skins.find((k) => k.name === name)?.attachments[slot.name]?.[target.attachment]);
  if ("conflict" in resolved || definitions.some((r) => !sameSetupMeshDefinition(r, definitions[0]))) {
    throw new CoreInputError(`${where}: skins [${fills.join(", ")}] fill this attachment differently; choose a named skin`);
  }
  const geometry = resolved.record.geometry;
  const mesh = geometry?.kind === "linkedmesh" ? view.skins.find((s) => s.name === geometry.skin)?.attachments[geometry.slot]?.[geometry.source]?.geometry : geometry;
  if (mesh?.kind !== "mesh") throw new CoreInputError(`${where}: ${resolved.record.kind} is not a mesh`);
  const { world, shown, drawOrder } = setupPosed(view, {}, RAW_MODE);
  const selected = shown.find((s) => s.slot === slot.name && s.placeholder === target.attachment && s.skin === resolved.skin);
  const bone2 = world.get(slot.bone);
  if (bone2 === void 0) throw new CoreInputError(`${where}: no setup transform for bone ${JSON.stringify(slot.bone)}`);
  const vertices = selected === void 0 ? numbersOf(worldVertices(mesh.vertices, bone2, world).map(rawNumber), `${where} vertex`, RAW_MODE) : rawDrawn(view, [selected], world, drawOrder, {}).drawn[0].vertices;
  return { slot: slot.name, attachment: target.attachment, skin: resolved.skin, vertices: [...vertices], triangles: [...mesh.triangles], hull: mesh.hull ?? null };
}
function setupPoseIn(doc, plant, mode) {
  const { world, shown, slots, drawOrder } = setupPosed(doc, plant, mode);
  const drawn = rawDrawn(doc, shown, world, drawOrder, plant, mode);
  return { trackTime: 0, animationTime: 0, bones: rawBones(doc, world), slots, drawOrder, ...drawn, events: [], shown: drawOrderOf(shown, drawOrder) };
}
function setupPosed(doc, plant, mode) {
  const posed = poseSetup(doc, { ...plant, ...roundPlant(mode) }, freshStepContext(plant.physicsStep));
  const absent = posed.absent.filter(([block]) => block !== "setup.clipped");
  if (absent.length > 0) throw new CoreInputError(`the raw setup pose leaves ${absent.map(([b, why]) => `${b} out (${why})`).join("; ")}`);
  const { setup, world, shown } = posed;
  if (world === null || shown === null || setup.slots === null || setup.drawOrder === null) throw new CoreInputError("the raw setup pose was not posed");
  return { world, shown, slots: setup.slots, drawOrder: setup.drawOrder };
}
function poseRawAnimation(doc, animation, steps, plant = {}, reset = "animation") {
  return walkIn(doc, animation, steps, plant, reset, RAW_MODE);
}
function setStepEnvironment(ctx, environment, index) {
}
const PHYSICS_CLOCK_LEAD = 2 ** -30;
function physicsClockStep(step) {
  return step + step * PHYSICS_CLOCK_LEAD;
}
function checkedClock(clock, who) {
  return (dt) => {
    const moved = clock(dt);
    if (typeof moved !== "number" || !Number.isFinite(moved) || moved < 0) throw new CoreInputError(`${who} clock moved the physics by ${String(moved)} for a step of ${dt}, not a finite time at or above 0`);
    return moved;
  };
}
function setEnvironmentOn(ctx, env, who) {
  if (typeof env !== "object" || env === null || Array.isArray(env)) throw new CoreInputError(`${who} setEnvironment was given ${env === null ? "null" : Array.isArray(env) ? "an array" : typeof env}, not an object { wind?: [x, y], gravity?: [x, y] }`);
  const given = env;
  for (const key of Object.keys(given)) {
    if (key !== "wind" && key !== "gravity") throw new CoreInputError(`${who} setEnvironment names "${key}", which is not one of [wind, gravity]`);
  }
  const pair = (key) => {
    const v = given[key];
    if (v === void 0) return void 0;
    if (!Array.isArray(v) || v.length !== 2 || v.some((n) => typeof n !== "number" || !Number.isFinite(n))) throw new CoreInputError(`${who} setEnvironment's ${key} is ${JSON.stringify(v)}, not a pair of finite numbers [x, y] (x to the right, y down)`);
    return Object.freeze([v[0], v[1]]);
  };
  const wind = pair("wind");
  const gravity = pair("gravity");
  const standing = ctx.env ?? DEFAULT_PHYSICS_ENVIRONMENT;
  ctx.env = Object.freeze({ wind: wind ?? standing.wind, gravity: gravity ?? standing.gravity });
}
function environmentOf(ctx) {
  return ctx.env ?? DEFAULT_PHYSICS_ENVIRONMENT;
}
function checkedPhysicsScope(doc, scope, who) {
  if (scope === void 0) return void 0;
  if (!Array.isArray(scope)) throw new CoreInputError(`${who} physics movement scope is ${String(scope)}, not an array of physics constraint names`);
  const selected = /* @__PURE__ */ new Set();
  for (const name of scope) {
    if (typeof name !== "string") throw new CoreInputError(`${who} physics movement scope name ${String(name)} is not a string`);
    const constraint = doc.constraints.find((c) => c.kind === "physics" && c.name === name) ?? doc.constraints.find((c) => c.name === name);
    if (constraint === void 0) throw new CoreInputError(`${who} physics movement scope: no constraint "${name}"; this document declares [${doc.constraints.map((c) => c.name).join(", ")}]`);
    if (constraint.kind !== "physics") throw new CoreInputError(`${who} physics movement scope: constraint "${name}" is ${constraint.kind}, not physics`);
    selected.add(name);
  }
  return selected;
}
function translateOn(ctx, x, y, who, scope) {
  for (const [k, v] of [["x", x], ["y", y]]) {
    if (typeof v !== "number" || !Number.isFinite(v)) throw new CoreInputError(`${who} physicsTranslate's ${k} is ${String(v)}, not a finite distance in the skeleton's world`);
  }
  translatePhysics(ctx, x, y, scope);
}
function rotateOn(ctx, x, y, degrees, who, scope) {
  for (const [k, v] of [["x", x], ["y", y], ["degrees", degrees]]) {
    if (typeof v !== "number" || !Number.isFinite(v)) throw new CoreInputError(`${who} physicsRotate's ${k} is ${String(v)}, not a finite number`);
  }
  rotatePhysics(ctx, x, y, degrees, scope);
}
function loopedTime(trackTime, duration) {
  return duration === 0 ? 0 : trackTime % duration;
}
function walkIn(doc, animation, steps, plant, reset, mode) {
  const poses = [];
  walkEach(doc, animation, steps, plant, reset, mode, RAW_SHAPE, (pose) => poses.push(pose));
  return poses;
}
const RAW_SHAPE = {
  setup: (doc, world, slots, drawOrder, shown, plant, mode) => ({ trackTime: 0, animationTime: 0, bones: rawBones(doc, world), slots, drawOrder, ...rawDrawn(doc, shown, world, drawOrder, plant, mode), events: [], shown: drawOrderOf(shown, drawOrder) }),
  step: (doc, p, plant, mode) => {
    const drawn = rawDrawn(doc, p.shown, p.world, p.drawOrder, plant, mode);
    const stage = plant.stage;
    if (stage !== void 0) stage.begin("readout");
    const events = p.events();
    const pose = { trackTime: p.trackTime, animationTime: p.animationTime, bones: rawBones(doc, p.world), slots: p.slots, drawOrder: p.drawOrder, ...drawn, events, shown: p.shown };
    if (stage !== void 0) stage.end("readout");
    return pose;
  }
};
function animationOf(doc, animation) {
  const anim = doc.animations.find((a) => a.name === animation);
  if (anim === void 0) throw new CoreInputError(`animation "${animation}" is not one of this document's [${doc.animations.map((a) => a.name).join(", ")}]`);
  return anim;
}
function openWalk(doc, anim, plant, reset, mode, shape, adjust, before) {
  const why = constraintsAbsentWhy(doc) ?? pathAnimationsWhy(doc) ?? steppedPreviousPassWhy(doc);
  if (why !== null) throw new CoreInputError(`the raw walk leaves the bones out: ${why}`);
  const ctx = freshStepContext(plant.physicsStep);
  before?.(ctx);
  if (mode.loop && mode.wrapResets !== false) ctx.loop = true;
  const track = { doc, anim, duration: anim.timelines.duration, mode, plant, raw: { ...plant, ...roundPlant(mode) }, resolve: plant.shown ?? shownAttachment, shape, ctx, adjust, trackTime: 0, last: -1 };
  if (reset === "setup") {
    const setup = poseSetup(doc, { ...plant, ...roundPlant(mode) }, ctx);
    const absent = setup.absent.filter(([block]) => block !== "setup.clipped");
    if (absent.length > 0) throw new CoreInputError(`the raw walk's reset pose leaves ${absent.map(([b, w]) => `${b} out (${w})`).join("; ")}`);
    if (setup.world === null || setup.shown === null || setup.setup.slots === null || setup.setup.drawOrder === null) throw new CoreInputError("the raw walk's reset pose was not posed");
    ctx.phase = "update";
    return { track, first: shape.setup(doc, setup.world, setup.setup.slots, setup.setup.drawOrder, setup.shown, plant, mode) };
  }
  return { track, first: stepWalk(track, 0, true) };
}
function stepWalk(track, dt, first = false) {
  const { doc, anim, duration, mode, plant, raw, resolve, shape, ctx, adjust } = track;
  track.trackTime += dt;
  const trackTime = track.trackTime;
  const last = track.last;
  const t = mode.loop ? (mode.time ?? loopedTime)(trackTime, duration, trackTime - dt) : trackTime < duration ? trackTime : duration;
  const before = ctx.time;
  ctx.time += mode.clock === void 0 ? dt : mode.clock(dt, t - (first ? 0 : Math.max(last, 0)));
  const fire = plant.events ?? eventsFired;
  const keys = anim.timelines.events;
  const adjustment = adjust === void 0 ? void 0 : { callback: adjust, context: { trackTime, animation: anim.name, globalTime: trackTime } };
  const pose = poseStepFrom(doc, plant, resolve, shape, mode, ctx, first, trackTime, t, {
    world: (sliders) => posedBoneWorldAlone(doc, anim.timelines, t, raw, anim.constraints, sliders, { ctx, before, adjustment }),
    slots: (sliders, placeholders) => posedSlots(doc, anim.timelines, t, raw, sliders, placeholders),
    drawOrder: anim.timelines.drawOrder,
    at: t,
    sample: { timelines: anim.timelines, t },
    events: () => mode.loop && mode.live !== true ? [] : mode.loop ? fire(keys, last, t, rawNumber, t < last) : fire(keys, last, t, rawNumber)
  });
  track.last = t;
  return pose;
}
function poseStepFrom(doc, plant, resolve, shape, mode, ctx, first, trackTime, animationTime, posers) {
  const stage = plant.stage;
  const sliders = [];
  const world = posers.world(sliders);
  if (first) ctx.phase = "update";
  if (stage !== void 0) stage.begin("readout");
  const placeholders = /* @__PURE__ */ new Map();
  const slots = posers.slots(sliders, placeholders);
  if (slots.conflicts.length > 0) throw new CoreInputError(`the raw walk leaves the slots out: ${slots.conflicts.join("; ")}`);
  const evalOrder = plant.drawOrder ?? drawOrderAt;
  const baseOrder = evalOrder(doc.slots.length, posers.drawOrder, posers.at) ?? doc.slots.map((_s, k) => k);
  let order = baseOrder;
  for (const app of sliders) order = evalOrder(doc.slots.length, app.timelines.drawOrder, app.at) ?? order;
  const drawOrder = order.map((k) => doc.slots[k].name);
  if (stage !== void 0) {
    stage.end("readout");
    stage.begin("timeline");
  }
  const states = attachmentStates(doc, resolve, placeholders, posers.sample, sliders, plant, posers.mixed);
  if (stage !== void 0) stage.end("timeline");
  if (states.why.length > 0) throw new CoreInputError(`the raw walk leaves the attachments out: ${states.why.join("; ")}`);
  if (stage !== void 0) stage.begin("readout");
  const rank = new Map(drawOrder.map((n, r) => [n, r]));
  const shown = [...states.shown].sort((a, b) => (rank.get(a.slot) ?? 0) - (rank.get(b.slot) ?? 0));
  if (stage !== void 0) stage.end("readout");
  const events = () => posers.events().map((e) => [e[0], finite$1(e[1], "event time"), e[2], finite$1(e[3], "event float"), e[4]]);
  return shape.step(doc, { trackTime, animationTime, world, slots: slots.rows, drawOrder, shown, events }, plant, mode);
}
function openRawTracksPath(doc, plant) {
  const why = constraintsAbsentWhy(doc) ?? pathAnimationsWhy(doc) ?? steppedPreviousPassWhy(doc);
  if (why !== null) throw new CoreInputError(`the raw walk leaves the bones out: ${why}`);
  const ctx = freshStepContext(plant.physicsStep);
  const raw = { ...plant, ...roundPlant(RAW_MODE) };
  const resolve = plant.shown ?? shownAttachment;
  return {
    ctx,
    raw,
    setupPose: () => {
      const setup = poseSetup(doc, raw, ctx);
      const absent = setup.absent.filter(([block]) => block !== "setup.clipped");
      if (absent.length > 0) throw new CoreInputError(`the raw walk's reset pose leaves ${absent.map(([b, w]) => `${b} out (${w})`).join("; ")}`);
      if (setup.world === null || setup.shown === null || setup.setup.slots === null || setup.setup.drawOrder === null) throw new CoreInputError("the raw walk's reset pose was not posed");
      ctx.phase = "update";
      return RAW_SHAPE.setup(doc, setup.world, setup.setup.slots, setup.setup.drawOrder, setup.shown, plant, RAW_MODE);
    },
    step: (first, trackTime, animationTime, posers) => poseStepFrom(doc, plant, resolve, RAW_SHAPE, RAW_MODE, ctx, first, trackTime, animationTime, posers)
  };
}
function walkEach(doc, animation, steps, plant, reset, mode, shape, visit, environment) {
  const anim = animationOf(doc, animation);
  const bad = steps.findIndex((s) => !Number.isFinite(s) || s < 0);
  if (bad >= 0) throw new CoreInputError(`step ${bad} is ${steps[bad]}, not a finite time at or above 0`);
  const { track, first } = openWalk(doc, anim, plant, reset, mode, shape, void 0, void 0);
  let visited = 0;
  visit(first, visited++);
  for (const dt of steps) {
    setStepEnvironment(track.ctx);
    visit(stepWalk(track, dt), visited++);
  }
}
function openRawTrack(doc, animation, plant, reset, mode, adjust, before) {
  return openWalk(doc, animationOf(doc, animation), plant, reset, mode, RAW_SHAPE, adjust, before);
}
function stepRawTrack(track, dt) {
  return stepWalk(track, dt);
}
const FIELDS = ["strength", "damping", "inertia", "wind", "gravity", "mix"];
const values = (r) => ({ strength: r.strength, damping: r.damping, inertia: r.inertia, wind: r.wind, gravity: r.gravity, mix: r.mix });
class LivePhysicsParameters {
  constructor(doc) {
    this.doc = doc;
    this.overrides = /* @__PURE__ */ new Map();
    this.evaluated = /* @__PURE__ */ new Map();
  }
  named(name) {
    const constraint = this.doc.constraints.find((c) => c.name === name);
    if (constraint === void 0) throw new CoreInputError(`physics parameters: no constraint "${String(name)}"; this document declares [${this.doc.constraints.map((c) => c.name).join(", ")}]`);
    if (constraint.kind !== "physics") throw new CoreInputError(`physics parameters: constraint "${name}" is ${constraint.kind}, not physics`);
  }
  set(name, patch) {
    this.named(name);
    if (typeof patch !== "object" || patch === null || Array.isArray(patch)) throw new CoreInputError(`physics parameters: constraint "${name}" patch is ${String(patch)}, not an object of finite fields [${FIELDS.join(", ")}]`);
    const checked = {};
    for (const key of Reflect.ownKeys(patch)) {
      if (typeof key !== "string" || !FIELDS.includes(key)) throw new CoreInputError(`physics parameters: constraint "${name}" field "${String(key)}" is unknown; expected [${FIELDS.join(", ")}]`);
      const field = key;
      const value = patch[field];
      if (typeof value !== "number" || !Number.isFinite(value)) throw new CoreInputError(`physics parameters: constraint "${name}" field "${field}" is ${String(value)}, not a finite number`);
      checked[field] = value;
    }
    if (Reflect.ownKeys(checked).length > 0) this.overrides.set(name, { ...this.overrides.get(name), ...checked });
  }
  read(name) {
    this.named(name);
    const patch = this.overrides.get(name);
    const effective = this.evaluated.get(name);
    return { override: patch === void 0 ? null : { ...patch }, effective: effective === void 0 ? null : { ...effective } };
  }
  clear(name) {
    this.named(name);
    this.overrides.delete(name);
  }
  /** Called only for an active constraint, after the sliders and immediately before its step. */
  apply(record2) {
    const patch = this.overrides.get(record2.name);
    const posed = patch === void 0 ? record2 : { ...record2, ...patch };
    this.evaluated.set(record2.name, values(posed));
    return posed;
  }
}
const HELD = { loop: false, keep: false };
const LOOPED = { loop: true, keep: false, live: true };
function openTrack(doc, animation, options, plant = {}) {
  if (typeof options !== "object" || options === null || typeof options.loop !== "boolean") throw new CoreInputError(`the live track's options.loop is ${JSON.stringify(options?.loop)}, not true or false`);
  if (options.reset !== "animation" && options.reset !== "setup") throw new CoreInputError(`the live track's options.reset is ${JSON.stringify(options.reset)}, not "animation" or "setup"`);
  if (options.adjust !== void 0 && typeof options.adjust !== "function") throw new CoreInputError(`the live track's options.adjust is ${typeof options.adjust}, not a function`);
  if (options.clock !== void 0 && typeof options.clock !== "function") throw new CoreInputError(`the live track's options.clock is ${typeof options.clock}, not a function`);
  const mode = options.loop ? LOOPED : HELD;
  const clock = options.clock === void 0 ? void 0 : checkedClock(options.clock, "the live track's");
  const parameters = new LivePhysicsParameters(doc);
  const { track, first } = openRawTrack(doc, animation, plant, options.reset, clock === void 0 ? mode : { ...mode, clock: (dt) => clock(dt) }, options.adjust, (ctx) => {
    ctx.parameters = parameters;
  });
  return new Track(track, first, parameters);
}
class Track {
  constructor(track, first, parameters) {
    this.parameters = parameters;
    this.steps = 0;
    this.refused = null;
    this.track = track;
    this.first = first;
    this.latest = first.animationTime;
  }
  get trackTime() {
    return this.track.trackTime;
  }
  get animationTime() {
    return this.latest;
  }
  get duration() {
    return this.track.duration;
  }
  get environment() {
    return environmentOf(this.track.ctx);
  }
  setEnvironment(environment) {
    this.live("setEnvironment");
    setEnvironmentOn(this.track.ctx, environment, "the live track's");
  }
  setPhysicsParameters(name, patch) {
    this.live("setPhysicsParameters");
    this.parameters.set(name, patch);
  }
  readPhysicsParameters(name) {
    return this.parameters.read(name);
  }
  clearPhysicsParameters(name) {
    this.live("clearPhysicsParameters");
    this.parameters.clear(name);
  }
  physicsTranslate(x, y, scope) {
    this.live("physicsTranslate");
    translateOn(this.track.ctx, x, y, "the live track's", checkedPhysicsScope(this.track.doc, scope, "the live track's"));
  }
  physicsRotate(x, y, degrees, scope) {
    this.live("physicsRotate");
    rotateOn(this.track.ctx, x, y, degrees, "the live track's", checkedPhysicsScope(this.track.doc, scope, "the live track's"));
  }
  /** A refused track refuses every call that would move it, naming the step it was refused at. */
  live(call) {
    if (this.refused !== null) throw new CoreInputError(`the live track was refused at step ${this.refused}, after its time and physics had moved; open the track again (${call} not made)`);
  }
  step(dt) {
    const n = this.steps + 1;
    if (this.refused !== null) throw new CoreInputError(`the live track was refused at step ${this.refused}, after its time and physics had moved; open the track again`);
    if (typeof dt !== "number" || !Number.isFinite(dt) || dt < 0) throw new CoreInputError(`the live track's step ${n} is ${String(dt)}, not a finite time at or above 0`);
    try {
      const pose = stepRawTrack(this.track, dt);
      this.steps = n;
      this.latest = pose.animationTime;
      return pose;
    } catch (err) {
      this.refused = `${n} (${err instanceof Error ? err.message : String(err)})`;
      throw err;
    }
  }
}
const CURRENT = 0;
const SETUP = 1;
const FIRST = 2;
const MODE = 3;
const HOLD = 4;
const EMPTY = { name: null, duration: 0, timelines: [], ids: /* @__PURE__ */ new Set() };
function addable(tl) {
  return tl.type === "deform" || tl.type === "bone" && tl.kind !== "inherit";
}
const BONE_PROPERTIES = {
  rotate: ["rotate"],
  translate: ["x", "y"],
  translatex: ["x"],
  translatey: ["y"],
  scale: ["scaleX", "scaleY"],
  scalex: ["scaleX"],
  scaley: ["scaleY"],
  shear: ["shearX", "shearY"],
  shearx: ["shearX"],
  sheary: ["shearY"],
  inherit: ["inherit"]
};
const COLOUR_PROPERTIES = { rgba: ["rgb", "alpha"], rgb: ["rgb"], alpha: ["alpha"], rgba2: ["rgb", "alpha", "rgb2"], rgb2: ["rgb", "rgb2"] };
function mixAnimationOf(doc, name) {
  const anim = doc.animations.find((a) => a.name === name);
  if (anim === void 0) throw new CoreInputError(`animation "${name}" is not one of this document's [${doc.animations.map((a) => a.name).join(", ")}]`);
  const t = anim.timelines;
  const c = anim.constraints;
  const left = [];
  for (const [kind, n] of [["ik", c.ik.length], ["transform", c.transform.length], ["path", c.path.length], ["physics", c.physics + (c.physicsKeyed?.length ?? 0)], ["slider", c.slider.length]]) if (n > 0) left.push(`${kind} constraint timelines`);
  if (t.attachments.some((a) => a.sequence !== null)) left.push("a sequence timeline");
  if (t.drawOrder.length > 0) left.push("the draw order");
  for (const a of t.attachments) {
    if (a.deform === null) continue;
    const g = doc.skins.find((k) => k.name === a.skin)?.attachments[a.slot]?.[a.attachment]?.geometry;
    if (g?.kind === "path") left.push(`a deform of path attachment "${a.skin}/${a.slot}/${a.attachment}"`);
  }
  if (left.length > 0) throw new CoreInputError(`animation "${name}" keys ${left.join(", ")}, which the live tracks do not mix — they mix bone, slot colour, attachment and deform timelines, and fire events (issue #1336)`);
  const boneIndex2 = new Map(doc.bones.map((b, i) => [b.name, i]));
  const slotIndex = new Map(doc.slots.map((s, i) => [s.name, i]));
  const timelines = [];
  for (const target of t.slots) {
    const slot = slotIndex.get(target.name);
    for (const tl of target.timelines) {
      if (tl.kind === "attachment") timelines.push({ type: "attachment", slot, keys: tl.keys, ids: [`attachment|${target.name}`], instant: true });
      else timelines.push({ type: "colour", slot, kind: tl.kind, keys: tl.keys, ids: COLOUR_PROPERTIES[tl.kind].map((p) => `${p}|${target.name}`), instant: false });
    }
  }
  for (const target of t.bones) {
    const bone2 = boneIndex2.get(target.name);
    for (const tl of target.timelines) timelines.push({ type: "bone", bone: bone2, kind: tl.kind, keys: tl.keys, ids: BONE_PROPERTIES[tl.kind].map((p) => `${p}|${target.name}`), instant: tl.kind === "inherit" });
  }
  for (const a of t.attachments) {
    if (a.deform === null) continue;
    const identity = `${a.skin}/${a.slot}/${a.attachment}`;
    timelines.push({ type: "deform", identity, timeline: a, ids: [`deform|${a.slot}|${identity}`], instant: false });
  }
  if (t.events.length > 0) timelines.push({ type: "events", keys: t.events, ids: ["event"], instant: true });
  return { name, duration: t.duration, timelines, ids: new Set(timelines.flatMap((x) => x.ids)) };
}
function newEntry(anim, loop) {
  return {
    anim,
    loop,
    previous: null,
    next: null,
    mixingFrom: null,
    mixingTo: null,
    delay: 0,
    trackTime: 0,
    trackLast: -1,
    nextTrackLast: -1,
    trackEnd: Number.MAX_VALUE,
    animationLast: -1,
    nextAnimationLast: -1,
    mixTime: 0,
    mixDuration: 0,
    totalAlpha: 0,
    alpha: 1,
    additive: false,
    keepHold: false,
    timelineMode: [],
    timelineHoldMix: [],
    timelinesRotation: []
  };
}
function animationTimeOf(e) {
  if (!e.loop) return Math.min(e.trackTime + 0, e.anim.duration);
  const d = e.anim.duration;
  if (d === 0) return 0;
  return e.trackTime % d + 0;
}
function trackComplete(e) {
  const d = e.anim.duration;
  if (d !== 0) {
    if (e.loop) return d * (1 + (e.trackTime / d | 0));
    if (e.trackTime < d) return d;
  }
  return e.trackTime;
}
const signum = (v) => v > 0 ? 1 : v < 0 ? -1 : 0;
const clamp01$1 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
const NO_DARK = [0, 0, 0];
const ATTACH_NONE = 0;
const ATTACH_SETUP = 1;
const ATTACH_RETAIN = 2;
class Pose {
  constructor(doc, plant) {
    this.doc = doc;
    this.plant = plant;
    this.events = [];
    this.resolved = /* @__PURE__ */ new Map();
    this.bones = [...doc.bones];
    this.active = activeBones(doc);
    const stated = viewColours(doc);
    this.stated = stated;
    const colour = plant.colour ?? stated;
    const gate = plant.slotTimelines ?? slotTimelinesApply;
    this.live = doc.slots.map((s) => gate(doc, s, this.active));
    this.slots = doc.slots.map((slot) => {
      const setupDark = slot.dark === void 0 ? null : stated(slot.dark);
      const setupLight = slot.color === void 0 ? WHITE : colour(slot.color);
      return { placeholder: slot.setup, light: [setupLight[0], setupLight[1], setupLight[2], setupLight[3]], dark: setupDark === null ? null : [setupDark[0], setupDark[1], setupDark[2]], deform: null, seen: [], attachmentState: ATTACH_NONE };
    });
  }
  /** Bone `i`'s locals to write: the setup bone copied on its first write, as `posedBones` copies a keyed one. */
  bone(i) {
    const b = this.bones[i];
    if (!this.active.has(b.name)) return null;
    if (b === this.doc.bones[i]) this.bones[i] = { ...b };
    return this.bones[i];
  }
  slotLive(i) {
    return this.live[i];
  }
  /** What `placeholder` shows in slot `i` (`Resolved`). */
  resolve(i, placeholder) {
    if (placeholder === null) return { key: null, vertex: false, timeline: null, vertices: null };
    const slot = this.doc.slots[i];
    const memo = `${i}\0${placeholder}`;
    const known = this.resolved.get(memo);
    if (known !== void 0) return known;
    const s = (this.plant.shown ?? shownAttachment)(this.doc, { ...slot, setup: placeholder });
    let out;
    if (s === null) out = { key: null, vertex: false, timeline: null, vertices: null };
    else if ("conflict" in s) out = { key: `conflict\0${placeholder}`, vertex: false, timeline: null, vertices: null };
    else out = resolvedOf(this.doc, slot, s);
    this.resolved.set(memo, out);
    return out;
  }
  /** `SlotPose.setAttachment`: a different attachment clears the deform unless both play the same record's timelines. */
  setAttachment(i, placeholder) {
    const s = this.slots[i];
    const was = this.resolve(i, s.placeholder);
    const now = this.resolve(i, placeholder);
    s.placeholder = placeholder;
    if (was.key === now.key) return;
    if (!now.vertex || !was.vertex || now.timeline !== was.timeline) s.deform = null;
  }
}
function resolvedOf(doc, slot, s) {
  const g = s.record.geometry;
  const key = `${s.skin}\0${s.placeholder}`;
  if (g === void 0 || g.kind === "region") return { key, vertex: false, timeline: null, vertices: null };
  if (g.kind === "linkedmesh") {
    const source = doc.skins.find((k) => k.name === g.skin)?.attachments[g.slot]?.[g.source]?.geometry;
    const vertices = source !== void 0 && source.kind !== "region" && source.kind !== "linkedmesh" ? source.vertices : null;
    return { key, vertex: true, timeline: s.record.timelines === true ? `${g.skin}/${g.slot}/${g.source}` : `${s.skin}/${slot.name}/${s.placeholder}`, vertices };
  }
  return { key, vertex: true, timeline: `${s.skin}/${slot.name}/${s.placeholder}`, vertices: g.vertices };
}
class Mixer {
  constructor(doc, plant) {
    this.doc = doc;
    this.plant = plant;
    this.tracks = [];
    this.animationsChanged = false;
    this.propertyIds = /* @__PURE__ */ new Map();
    this.anims = /* @__PURE__ */ new Map();
  }
  animation(name) {
    let a = this.anims.get(name);
    if (a === void 0) {
      a = mixAnimationOf(this.doc, name);
      this.anims.set(name, a);
    }
    return a;
  }
  changed() {
    this.animationsChanged = true;
  }
  expandToIndex(index) {
    while (this.tracks.length <= index) this.tracks.push(null);
    return this.tracks[index];
  }
  clearNext(entry) {
    entry.next = null;
  }
  setTrack(index, current) {
    const from = this.expandToIndex(index);
    this.tracks[index] = current;
    current.previous = null;
    if (from !== null) {
      from.next = null;
      current.mixingFrom = from;
      from.mixingTo = current;
      current.mixTime = 0;
      from.timelinesRotation.length = 0;
    }
    this.changed();
  }
  setAnimation(track, anim, loop) {
    let current = this.expandToIndex(track);
    if (current !== null) {
      if (current.nextTrackLast === -1 && current.anim === anim) {
        this.tracks[track] = current.mixingFrom;
        this.changed();
        this.clearNext(current);
        current = current.mixingFrom;
      } else this.clearNext(current);
    }
    const entry = newEntry(anim, loop);
    this.setTrack(track, entry);
    return entry;
  }
  addAnimation(track, anim, loop, delay) {
    let last = this.expandToIndex(track);
    if (last !== null) while (last.next !== null) last = last.next;
    const entry = newEntry(anim, loop);
    if (last === null) {
      this.setTrack(track, entry);
      if (delay < 0) delay = 0;
    } else {
      last.next = entry;
      entry.previous = last;
      if (delay <= 0) delay = Math.max(delay + this.complete(last) - entry.mixDuration, 0);
    }
    entry.delay = delay;
    return entry;
  }
  /** `TrackEntry.setMixDuration(mixDuration, delay)`. */
  setMixDuration(entry, mixDuration, delay) {
    entry.mixDuration = mixDuration;
    if (delay <= 0) delay = entry.previous === null ? 0 : Math.max(delay + this.complete(entry.previous) - mixDuration, 0);
    entry.delay = delay;
  }
  /** `getTrackComplete`, or 0 under the plant that reads a queued delay as "now". */
  complete(e) {
    return this.plant.queueDelayNow === true ? e.trackTime : trackComplete(e);
  }
  /** `TrackEntry.mix()`: `mixTime / mixDuration` clamped to 1, 1 over a mix of 0 — reversed under the plant. */
  mixOf(e) {
    let m;
    if (e.mixDuration === 0) m = 1;
    else {
      m = e.mixTime / e.mixDuration;
      if (m >= 1) m = 1;
    }
    return this.plant.mixReversed === true ? 1 - m : m;
  }
  /** `TrackEntry.alpha` — inverted or ignored under the plants. */
  alphaOf(e) {
    if (this.plant.alphaIgnored === true) return 1;
    return this.plant.alphaInverted === true ? 1 - e.alpha : e.alpha;
  }
  /** `TrackEntry.additive` — never under the plant that applies an additive entry as a replacing one. */
  additiveOf(e) {
    return e.additive && this.plant.additiveAsReplace !== true;
  }
  /** Whether `computeHold` reads an entry as additive — never under the plant that holds as if none were. */
  holdsAdditive(e) {
    return e !== null && this.additiveOf(e) && this.plant.additiveHeld !== true;
  }
  update(delta) {
    const tracks = this.tracks;
    for (let i = 0, n = tracks.length; i < n; i++) {
      const current = tracks[i];
      if (current === null) continue;
      current.animationLast = current.nextAnimationLast;
      current.trackLast = current.nextTrackLast;
      let currentDelta = delta;
      if (current.delay > 0) {
        current.delay -= currentDelta;
        if (current.delay > 0) continue;
        currentDelta = -current.delay;
        current.delay = 0;
      }
      let next = current.next;
      if (next !== null) {
        const nextTime = current.trackLast - next.delay;
        if (nextTime >= 0) {
          next.delay = 0;
          next.trackTime += nextTime + delta;
          current.trackTime += currentDelta;
          this.setTrack(i, next);
          while (next.mixingFrom !== null) {
            next.mixTime += delta;
            next = next.mixingFrom;
          }
          continue;
        }
      } else if (current.trackLast >= current.trackEnd && current.mixingFrom === null) {
        tracks[i] = null;
        this.changed();
        this.clearNext(current);
        continue;
      }
      if (current.mixingFrom !== null && this.updateMixingFrom(current, delta)) {
        const from = current.mixingFrom;
        current.mixingFrom = null;
        if (from !== null) from.mixingTo = null;
        this.changed();
      }
      current.trackTime += currentDelta;
    }
  }
  updateMixingFrom(to, delta) {
    const from = to.mixingFrom;
    if (from === null) return true;
    const finished = this.updateMixingFrom(from, delta);
    from.animationLast = from.nextAnimationLast;
    from.trackLast = from.nextTrackLast;
    if (to.nextTrackLast !== -1 && to.mixTime >= to.mixDuration) {
      if (from.totalAlpha === 0 || to.mixDuration === 0) {
        to.mixingFrom = from.mixingFrom;
        if (from.mixingFrom !== null) from.mixingFrom.mixingTo = to;
        if (from.totalAlpha === 0) for (let next = to; next.mixingTo !== null; next = next.mixingTo) next.keepHold = true;
        this.changed();
      }
      return finished;
    }
    from.trackTime += delta;
    to.mixTime += delta;
    return false;
  }
  /** `AnimationState.apply` onto one step's pose, every track in order; returns track 0's current entry's animation time (0 where it applied none). */
  apply(pose) {
    if (this.animationsChanged) this.computeModes();
    let base = 0;
    const tracks = this.tracks;
    for (let i = 0, n = tracks.length; i < n; i++) {
      const current = tracks[i];
      if (current === null || current.delay > 0) continue;
      let alpha = this.alphaOf(current);
      if (current.mixingFrom !== null) alpha *= this.applyMixingFrom(current, pose, i);
      else if (current.trackTime >= current.trackEnd && current.next === null) alpha = 0;
      const animationLast = current.animationLast;
      const animationTime = animationTimeOf(current);
      const timelines = current.anim.timelines;
      const count = timelines.length;
      if (i === 0 && alpha === 1) {
        for (const tl of timelines) {
          if (tl.type === "attachment") this.applyAttachment(pose, tl, animationTime, SETUP, true);
          else this.applyTimeline(pose, tl, animationLast, animationTime, true, 1, SETUP, false, false);
        }
      } else {
        const modes = current.timelineMode;
        const retain = this.plant.attachmentsBelowHalfAlpha === true ? alpha >= 0.5 : alpha >= 0;
        const add = this.additiveOf(current);
        const shortest = add && this.plant.additiveRotateRemembered !== true;
        const firstFrame = !shortest && current.timelinesRotation.length !== count << 1;
        if (firstFrame) current.timelinesRotation.length = count << 1;
        timelines.forEach((tl, ii) => {
          const from = this.fromOf(modes[ii] & MODE, i);
          if (!shortest && tl.type === "bone" && tl.kind === "rotate") this.applyRotate(pose, tl, animationTime, alpha, from, current.timelinesRotation, ii << 1, firstFrame);
          else if (tl.type === "attachment") {
            if (add && this.plant.additiveAttachmentsDirect === true) this.applyAttachmentDirect(pose, tl, animationTime, from, false);
            else this.applyAttachment(pose, tl, animationTime, from, retain);
          } else this.applyTimeline(pose, tl, animationLast, animationTime, true, alpha, from, false, add);
        });
      }
      if (i === 0) base = animationTime;
      current.nextAnimationLast = animationTime;
      current.nextTrackLast = current.trackTime;
    }
    pose.slots.forEach((s, k) => {
      if (s.attachmentState === ATTACH_SETUP) pose.setAttachment(k, this.doc.slots[k].setup);
    });
    return base;
  }
  /** Where a timeline mixes from — `CURRENT` read as `SETUP` above track 0 under the plant. */
  fromOf(from, track) {
    return this.plant.higherTracksFromSetup === true && track > 0 && from === CURRENT ? SETUP : from;
  }
  applyMixingFrom(to, pose, track) {
    const from = to.mixingFrom;
    const fromMix = from.mixingFrom !== null ? this.applyMixingFrom(from, pose, track) : 1;
    const mix = this.mixOf(to);
    const a = this.alphaOf(from) * fromMix;
    const keep = 1 - mix * (this.plant.holdIgnoresEntryAlpha === true ? 1 : this.alphaOf(to));
    const alphaMix = a * (1 - mix);
    const alphaHold = keep > 0 ? alphaMix / keep : a;
    const timelines = from.anim.timelines;
    const count = timelines.length;
    const modes = from.timelineMode;
    const holdMix = from.timelineHoldMix;
    const add = this.additiveOf(from);
    const shortest = add && this.plant.additiveRotateRemembered !== true;
    const firstFrame = !shortest && from.timelinesRotation.length !== count << 1;
    if (firstFrame) from.timelinesRotation.length = count << 1;
    const animationLast = from.animationLast;
    const animationTime = animationTimeOf(from);
    const fire = this.plant.eventsUntilHalfMix === true && mix < 0.5;
    from.totalAlpha = 0;
    timelines.forEach((tl, i) => {
      const mode = modes[i];
      const mixFrom = this.fromOf(mode & MODE, track);
      let alpha;
      if ((mode & HOLD) !== 0 && this.plant.holdFaded !== true) {
        const h = holdMix[i];
        alpha = h === null || h === void 0 ? alphaHold : alphaHold * (1 - this.mixOf(h));
      } else alpha = alphaMix;
      from.totalAlpha += alpha;
      if (!shortest && tl.type === "bone" && tl.kind === "rotate") this.applyRotate(pose, tl, animationTime, alpha, mixFrom, from.timelinesRotation, i << 1, firstFrame);
      else if (tl.type === "attachment") {
        if (add && this.plant.additiveAttachmentsDirect === true) this.applyAttachmentDirect(pose, tl, animationTime, mixFrom, true);
        else this.applyAttachment(pose, tl, animationTime, mixFrom, false);
      } else this.applyTimeline(pose, tl, animationLast, animationTime, fire, alpha, mixFrom, true, add);
    });
    from.nextAnimationLast = animationTime;
    from.nextTrackLast = from.trackTime;
    return mix;
  }
  /** `_animationsChanged`: every track's entries' modes, oldest first, the property owners cleared after. */
  computeModes() {
    this.animationsChanged = false;
    this.tracks.forEach((top, i) => {
      if (top === null) return;
      let entry = top;
      while (entry.mixingFrom !== null) entry = entry.mixingFrom;
      do {
        this.computeHold(entry, i);
        entry = entry.mixingTo;
      } while (entry !== null);
    });
    this.propertyIds.clear();
  }
  computeHold(entry, track) {
    const timelines = entry.anim.timelines;
    const modes = entry.timelineMode;
    modes.length = timelines.length;
    const holdMix = entry.timelineHoldMix;
    holdMix.length = 0;
    const to = entry.mixingTo;
    const add = this.holdsAdditive(entry);
    const toAdds = this.holdsAdditive(to);
    timelines.forEach((tl, i) => {
      const from = this.propertyFrom(track, tl.ids);
      if (add && addable(tl)) {
        modes[i] = from;
        return;
      }
      let mode;
      if (to === null || tl.instant || toAdds && addable(tl) || !hasAny(to.anim, tl.ids)) mode = from;
      else {
        mode = from | HOLD;
        for (let next = to.mixingTo; next !== null; next = next.mixingTo) {
          if (this.holdsAdditive(next) && addable(tl) || !hasAny(next.anim, tl.ids)) {
            if (next.mixDuration > 0) holdMix[i] = next;
            break;
          }
        }
      }
      if (entry.keepHold) mode = mode & ~HOLD | (modes[i] ?? 0) & HOLD;
      modes[i] = mode;
    });
  }
  /** `AnimationState.from`: `SETUP` for a property no one keyed yet, `FIRST` for one this track keyed first, `CURRENT` for one a lower track keyed. */
  propertyFrom(track, ids) {
    const owners = this.propertyIds;
    let from = SETUP;
    for (let i = 0, n = ids.length; i < n; i++) {
      const owner = owners.get(ids[i]);
      if (owner === void 0) owners.set(ids[i], track);
      else {
        if (owner !== track) {
          while (++i < n) if (!owners.has(ids[i])) owners.set(ids[i], track);
          return CURRENT;
        }
        from = FIRST;
      }
    }
    return from;
  }
  // -------------------------------------------------------------------------
  // the timelines' `apply`
  // -------------------------------------------------------------------------
  values(keys, t) {
    const index = (this.plant.search ?? keyIndexAt)(keys, t);
    if (index < 0) return null;
    const channel2 = this.plant.channel ?? channelAt;
    return keys[index].values.map((_v, c) => channel2(keys, index, c, t));
  }
  /** `Timeline.apply` for every timeline but an attachment's and a rotation mixed below full weight; `add` is the entry's, read only by the timelines the runtime adds (`addable`). */
  applyTimeline(pose, tl, lastTime, time, fire, alpha, from, out, add) {
    switch (tl.type) {
      case "bone":
        return this.applyBone(pose, tl, time, alpha, from, out, add);
      case "colour":
        return this.applyColour(pose, tl, time, alpha, from);
      case "deform":
        return this.applyDeform(pose, tl, time, alpha, from, add);
      case "events":
        if (fire) pose.events.push(...eventsFired(tl.keys, lastTime, time, rawNumber, time < lastTime));
        return;
      case "attachment":
        return;
    }
  }
  applyBone(pose, tl, time, alpha, from, out, add) {
    const bone2 = pose.bone(tl.bone);
    if (bone2 === null) return;
    const setup = this.doc.bones[tl.bone];
    if (tl.kind === "inherit") {
      const restore = () => {
        if (setup.inheritMode === void 0) delete bone2.inheritMode;
        else bone2.inheritMode = setup.inheritMode;
      };
      if (out) {
        if (from !== CURRENT) restore();
        return;
      }
      const index = (this.plant.search ?? keyIndexAt)(tl.keys, time);
      if (index < 0) {
        if (from !== CURRENT) restore();
      } else bone2.inheritMode = tl.keys[index].mode;
      return;
    }
    const v = this.values(tl.keys, time);
    const relative = (field, i) => {
      const s = setup[field] ?? 0;
      const c = bone2[field] ?? 0;
      bone2[field] = v === null ? beforeFirstKey(from, alpha, c, s) : from === SETUP ? s + v[i] * alpha : c + (add ? v[i] : v[i] + s - c) * alpha;
    };
    const pair = (fx, fy) => {
      const sx = setup[fx] ?? 0;
      const sy = setup[fy] ?? 0;
      if (v === null) {
        if (from === SETUP) {
          bone2[fx] = sx;
          bone2[fy] = sy;
        } else if (from === FIRST) {
          bone2[fx] = (bone2[fx] ?? 0) + (sx - (bone2[fx] ?? 0)) * alpha;
          bone2[fy] = (bone2[fy] ?? 0) + (sy - (bone2[fy] ?? 0)) * alpha;
        }
        return;
      }
      if (from === SETUP) {
        bone2[fx] = sx + v[0] * alpha;
        bone2[fy] = sy + v[1] * alpha;
      } else if (add) {
        bone2[fx] = (bone2[fx] ?? 0) + v[0] * alpha;
        bone2[fy] = (bone2[fy] ?? 0) + v[1] * alpha;
      } else {
        bone2[fx] = (bone2[fx] ?? 0) + (sx + v[0] - (bone2[fx] ?? 0)) * alpha;
        bone2[fy] = (bone2[fy] ?? 0) + (sy + v[1] - (bone2[fy] ?? 0)) * alpha;
      }
    };
    const scale = (field, i) => {
      const s = setup[field] ?? 1;
      const c = bone2[field] ?? 1;
      bone2[field] = v === null ? beforeFirstKey(from, alpha, c, s) : scaleValue(v[i] * s, alpha, from, out, add, c, s);
    };
    switch (tl.kind) {
      case "rotate":
        relative("rotation", 0);
        break;
      case "translate":
        pair("x", "y");
        break;
      case "translatex":
        relative("x", 0);
        break;
      case "translatey":
        relative("y", 0);
        break;
      case "shear":
        pair("shearX", "shearY");
        break;
      case "shearx":
        relative("shearX", 0);
        break;
      case "sheary":
        relative("shearY", 0);
        break;
      case "scale":
        if (v === null) {
          const sx = setup.scaleX ?? 1;
          const sy = setup.scaleY ?? 1;
          if (from === SETUP) {
            bone2.scaleX = sx;
            bone2.scaleY = sy;
          } else if (from === FIRST) {
            bone2.scaleX = (bone2.scaleX ?? 1) + (sx - (bone2.scaleX ?? 1)) * alpha;
            bone2.scaleY = (bone2.scaleY ?? 1) + (sy - (bone2.scaleY ?? 1)) * alpha;
          }
        } else {
          bone2.scaleX = scaleValue(v[0] * (setup.scaleX ?? 1), alpha, from, out, add, bone2.scaleX ?? 1, setup.scaleX ?? 1);
          bone2.scaleY = scaleValue(v[1] * (setup.scaleY ?? 1), alpha, from, out, add, bone2.scaleY ?? 1, setup.scaleY ?? 1);
        }
        break;
      case "scalex":
        scale("scaleX", 0);
        break;
      case "scaley":
        scale("scaleY", 0);
        break;
    }
  }
  /** `applyRotateTimeline`: a rotation mixed below full weight turns the way it first turned. */
  applyRotate(pose, tl, time, alpha, from, rotations, i, firstFrame) {
    if (firstFrame) rotations[i] = 0;
    if (alpha === 1) {
      this.applyBone(pose, tl, time, 1, from, false, false);
      return;
    }
    const bone2 = pose.bone(tl.bone);
    if (bone2 === null) return;
    const setup = this.doc.bones[tl.bone].rotation ?? 0;
    const v = this.values(tl.keys, time);
    let r1;
    let r2;
    if (v === null) {
      if (from === SETUP) {
        bone2.rotation = setup;
        return;
      }
      if (from === CURRENT) return;
      r1 = bone2.rotation ?? 0;
      r2 = setup;
    } else {
      r1 = from === SETUP ? setup : bone2.rotation ?? 0;
      r2 = setup + v[0];
    }
    let total;
    let diff = r2 - r1;
    diff -= Math.ceil(diff / 360 - 0.5) * 360;
    if (diff === 0) total = rotations[i];
    else {
      let lastTotal;
      let lastDiff;
      if (firstFrame) {
        lastTotal = 0;
        lastDiff = diff;
      } else {
        lastTotal = rotations[i];
        lastDiff = rotations[i + 1] ?? Number.NaN;
      }
      const loops = lastTotal - lastTotal % 360;
      total = diff + loops;
      const current = diff >= 0;
      let dir = lastTotal >= 0;
      if (Math.abs(lastDiff) <= 90 && signum(lastDiff) !== signum(diff)) {
        if (Math.abs(lastTotal - loops) > 180) {
          total += 360 * signum(lastTotal);
          dir = current;
        } else if (loops !== 0) total -= 360 * signum(lastTotal);
        else dir = current;
      }
      if (dir !== current) total += 360 * signum(lastTotal);
      rotations[i] = total;
    }
    rotations[i + 1] = diff;
    bone2.rotation = r1 + total * alpha;
  }
  /** `applyAttachmentTimeline`: shown for good when retained, else for the deform timelines only and set back at the end of the apply. */
  applyAttachment(pose, tl, time, from, retain) {
    if (!pose.slotLive(tl.slot)) return;
    const s = pose.slots[tl.slot];
    if (!retain && s.attachmentState === ATTACH_RETAIN) return;
    const index = (this.plant.search ?? keyIndexAt)(tl.keys, time);
    let setup = index < 0;
    let name = null;
    if (!setup) {
      name = tl.keys[index].name ?? null;
      setup = !retain && name === null;
    }
    if (setup) {
      if (from === CURRENT) return;
      name = this.doc.slots[tl.slot].setup;
    }
    pose.setAttachment(tl.slot, name);
    if (retain) s.attachmentState = ATTACH_RETAIN;
    else if (!setup) s.attachmentState = ATTACH_SETUP;
  }
  /** `AttachmentTimeline.apply` — the plain timeline, writing no attachment state: only `additiveAttachmentsDirect` reaches it, the reading `CO52` rejects. */
  applyAttachmentDirect(pose, tl, time, from, out) {
    if (!pose.slotLive(tl.slot)) return;
    const index = (this.plant.search ?? keyIndexAt)(tl.keys, time);
    if (out || index < 0) {
      if (from !== CURRENT) pose.setAttachment(tl.slot, this.doc.slots[tl.slot].setup);
    } else pose.setAttachment(tl.slot, tl.keys[index].name ?? null);
  }
  applyColour(pose, tl, time, alpha, from) {
    if (!pose.slotLive(tl.slot)) return;
    const slot = this.doc.slots[tl.slot];
    const s = pose.slots[tl.slot];
    const l = s.light;
    const d = s.dark;
    const sl = slot.color === void 0 ? WHITE : (this.plant.colour ?? pose.stated)(slot.color);
    const sd = slot.dark === void 0 ? NO_DARK : pose.stated(slot.dark);
    const clampLight = () => {
      for (let k = 0; k < 4; k++) l[k] = clamp01$1(l[k]);
    };
    const v = this.values(tl.keys, time);
    const channels2 = SLOT_COLOUR_TIMELINES[tl.kind].channels.length;
    switch (tl.kind) {
      case "rgba": {
        if (v === null) {
          if (from === SETUP) for (let k = 0; k < 4; k++) l[k] = sl[k];
          else if (from === FIRST) {
            for (let k = 0; k < 4; k++) l[k] += (sl[k] - l[k]) * alpha;
            clampLight();
          }
          return;
        }
        if (alpha === 1) for (let k = 0; k < 4; k++) l[k] = v[k];
        else if (from === SETUP) for (let k = 0; k < 4; k++) l[k] = sl[k] + (v[k] - sl[k]) * alpha;
        else for (let k = 0; k < 4; k++) l[k] += (v[k] - l[k]) * alpha;
        clampLight();
        return;
      }
      case "rgb": {
        if (v === null) {
          if (from === SETUP) for (let k = 0; k < 3; k++) l[k] = sl[k];
          else if (from === FIRST) for (let k = 0; k < 3; k++) l[k] += (sl[k] - l[k]) * alpha;
          return;
        }
        const rgb = [v[0], v[1], v[2]];
        if (alpha !== 1) for (let k = 0; k < 3; k++) rgb[k] = from === SETUP ? sl[k] + (rgb[k] - sl[k]) * alpha : l[k] + (rgb[k] - l[k]) * alpha;
        for (let k = 0; k < 3; k++) l[k] = clamp01$1(rgb[k]);
        return;
      }
      case "alpha": {
        if (v === null) {
          if (from === SETUP) l[3] = sl[3];
          else if (from === FIRST) l[3] += (sl[3] - l[3]) * alpha;
          return;
        }
        let a = v[0];
        if (alpha !== 1) a = from === SETUP ? sl[3] + (a - sl[3]) * alpha : l[3] + (a - l[3]) * alpha;
        l[3] = clamp01$1(a);
        return;
      }
      case "rgba2":
      case "rgb2": {
        if (d === null) return;
        const withAlpha = tl.kind === "rgba2";
        const lightN = withAlpha ? 4 : 3;
        if (v === null) {
          if (from === SETUP) {
            for (let k = 0; k < lightN; k++) l[k] = sl[k];
            for (let k = 0; k < 3; k++) d[k] = sd[k];
          } else if (from === FIRST) {
            for (let k = 0; k < lightN; k++) l[k] += (sl[k] - l[k]) * alpha;
            if (withAlpha) clampLight();
            for (let k = 0; k < 3; k++) d[k] += (sd[k] - d[k]) * alpha;
          }
          return;
        }
        const light = v.slice(0, lightN);
        const dark = v.slice(lightN, channels2);
        if (withAlpha) {
          if (alpha === 1) for (let k = 0; k < 4; k++) l[k] = light[k];
          else if (from === SETUP) {
            for (let k = 0; k < 4; k++) l[k] = sl[k] + (light[k] - sl[k]) * alpha;
            for (let k = 0; k < 3; k++) dark[k] = sd[k] + (dark[k] - sd[k]) * alpha;
          } else {
            for (let k = 0; k < 4; k++) l[k] += (light[k] - l[k]) * alpha;
            for (let k = 0; k < 3; k++) dark[k] = d[k] + (dark[k] - d[k]) * alpha;
          }
          clampLight();
        } else {
          if (alpha !== 1) {
            for (let k = 0; k < 3; k++) {
              light[k] = from === SETUP ? sl[k] + (light[k] - sl[k]) * alpha : l[k] + (light[k] - l[k]) * alpha;
              dark[k] = from === SETUP ? sd[k] + (dark[k] - sd[k]) * alpha : d[k] + (dark[k] - d[k]) * alpha;
            }
          }
          for (let k = 0; k < 3; k++) l[k] = clamp01$1(light[k]);
        }
        for (let k = 0; k < 3; k++) d[k] = clamp01$1(dark[k]);
        return;
      }
    }
  }
  /** `DeformTimeline.apply`: every live slot showing the record the timeline keys, its deform array mixed. */
  applyDeform(pose, tl, time, alpha, from, add) {
    const keys = tl.timeline.deform;
    if (keys === null) return;
    pose.slots.forEach((s, k) => {
      if (!pose.slotLive(k)) return;
      const shown = pose.resolve(k, s.placeholder);
      if (!shown.vertex || shown.timeline !== tl.identity || shown.vertices === null) return;
      const vertices = shown.vertices;
      if (!s.seen.includes(tl.identity)) s.seen.push(tl.identity);
      const target = (this.plant.deform ?? deformAt)(vertices, keys, time);
      let mixFrom = from;
      if (s.deform === null) mixFrom = SETUP;
      if (target === null) {
        if (mixFrom === SETUP) s.deform = null;
        else if (mixFrom === FIRST) {
          if (alpha === 1) {
            s.deform = null;
            return;
          }
          const current = s.deform;
          if (!vertices.weighted) {
            const setup = setupArray(vertices);
            s.deform = current.map((c, i) => c + (setup[i] - c) * alpha);
          } else {
            const keep = 1 - alpha;
            s.deform = current.map((c) => c * keep);
          }
        }
        return;
      }
      const fromSetup = mixFrom === SETUP;
      if (alpha === 1) {
        if (add && !fromSetup) {
          const current = s.deform;
          if (!vertices.weighted) {
            const setup = setupArray(vertices);
            s.deform = current.map((c, i) => c + (target[i] - setup[i]));
          } else s.deform = current.map((c, i) => c + target[i]);
        } else s.deform = [...target];
      } else if (fromSetup) {
        if (!vertices.weighted) {
          const setup = setupArray(vertices);
          s.deform = target.map((v, i) => setup[i] + (v - setup[i]) * alpha);
        } else s.deform = target.map((v) => v * alpha);
      } else if (add) {
        const current = s.deform;
        if (!vertices.weighted) {
          const setup = setupArray(vertices);
          s.deform = current.map((c, i) => c + (target[i] - setup[i]) * alpha);
        } else s.deform = current.map((c, i) => c + target[i] * alpha);
      } else {
        const current = s.deform;
        s.deform = current.map((c, i) => c + (target[i] - c) * alpha);
      }
    });
  }
}
function beforeFirstKey(from, alpha, current, setup) {
  if (from === SETUP) return setup;
  if (from === FIRST) return current + (setup - current) * alpha;
  return current;
}
function scaleValue(value, alpha, from, out, add, current, setup) {
  if (alpha === 1 && !add) return value;
  let base = from === SETUP ? setup : current;
  if (add) return base + (value - setup) * alpha;
  if (out) return base + (Math.abs(value) * Math.sign(base) - base) * alpha;
  base = Math.abs(base) * Math.sign(value);
  return base + (value - base) * alpha;
}
function hasAny(anim, ids) {
  for (const id of ids) if (anim.ids.has(id)) return true;
  return false;
}
function trackIndex(track, call) {
  if (typeof track !== "number" || !Number.isInteger(track) || track < 0) throw new CoreInputError(`the live tracks' ${call} names track ${String(track)}, not a whole number at or above 0`);
  return track;
}
function finiteAtOrAbove0(v, what, call) {
  if (typeof v !== "number" || !Number.isFinite(v) || v < 0) throw new CoreInputError(`the live tracks' ${call} ${what} is ${String(v)}, not a finite time at or above 0`);
  return v;
}
function loopOf(options, call) {
  if (typeof options !== "object" || options === null || typeof options.loop !== "boolean") throw new CoreInputError(`the live tracks' ${call} options.loop is ${JSON.stringify(options?.loop)}, not true or false`);
  return options.loop;
}
function alphaValue(v, what, call) {
  if (typeof v !== "number" || !Number.isFinite(v) || v < 0 || v > 1) throw new CoreInputError(`the live tracks' ${call} ${what} is ${typeof v === "number" ? String(v) : JSON.stringify(v)}, not a number from 0 to 1`);
  return v;
}
function blendOf(options, call) {
  const alpha = options.alpha === void 0 ? 1 : alphaValue(options.alpha, "options.alpha", call);
  const additive = options.additive;
  if (additive !== void 0 && typeof additive !== "boolean") throw new CoreInputError(`the live tracks' ${call} options.additive is ${JSON.stringify(additive)}, not true or false — an entry adds or it does not`);
  return { alpha, additive: additive === true };
}
function delayOf(v, call) {
  if (typeof v !== "number" || !Number.isFinite(v)) throw new CoreInputError(`the live tracks' ${call} delay is ${String(v)}, not a finite number`);
  return v;
}
function openTracks(doc, options, plant = {}) {
  if (typeof options !== "object" || options === null || options.reset !== "animation" && options.reset !== "setup") throw new CoreInputError(`the live tracks' options.reset is ${JSON.stringify(options?.reset)}, not "animation" or "setup"`);
  if (options.adjust !== void 0 && typeof options.adjust !== "function") throw new CoreInputError(`the live tracks' options.adjust is ${typeof options.adjust}, not a function`);
  if (options.clock !== void 0 && typeof options.clock !== "function") throw new CoreInputError(`the live tracks' options.clock is ${typeof options.clock}, not a function`);
  const clock = options.clock === void 0 ? void 0 : checkedClock(options.clock, "the live tracks'");
  return new Tracks(doc, options.reset, options.adjust, clock, plant, openRawTracksPath(doc, plant));
}
class Tracks {
  constructor(doc, reset, adjust, clock, plant, path) {
    this.doc = doc;
    this.reset = reset;
    this.adjust = adjust;
    this.clock = clock;
    this.plant = plant;
    this.path = path;
    this.started = false;
    this.steps = 0;
    this.time = 0;
    this.refused = null;
    this.mixer = new Mixer(doc, plant);
    this.parameters = new LivePhysicsParameters(doc);
    this.path.ctx.parameters = this.parameters;
  }
  get trackTime() {
    return this.time;
  }
  get environment() {
    return environmentOf(this.path.ctx);
  }
  setEnvironment(environment) {
    this.live("setEnvironment");
    setEnvironmentOn(this.path.ctx, environment, "the live tracks'");
  }
  setPhysicsParameters(name, patch) {
    this.live("setPhysicsParameters");
    this.parameters.set(name, patch);
  }
  readPhysicsParameters(name) {
    return this.parameters.read(name);
  }
  clearPhysicsParameters(name) {
    this.live("clearPhysicsParameters");
    this.parameters.clear(name);
  }
  physicsTranslate(x, y, scope) {
    this.live("physicsTranslate");
    translateOn(this.path.ctx, x, y, "the live tracks'", checkedPhysicsScope(this.doc, scope, "the live tracks'"));
  }
  physicsRotate(x, y, degrees, scope) {
    this.live("physicsRotate");
    rotateOn(this.path.ctx, x, y, degrees, "the live tracks'", checkedPhysicsScope(this.doc, scope, "the live tracks'"));
  }
  live(call) {
    if (this.refused !== null) throw new CoreInputError(`the live tracks were refused at ${this.refused}, after their entries and physics had moved; open them again (${call} not made)`);
  }
  setAnimation(track, animation, options) {
    this.live("setAnimation");
    const i = trackIndex(track, "setAnimation");
    const loop = loopOf(options, "setAnimation");
    const mix = finiteAtOrAbove0(options.mixDuration, "mixDuration", "setAnimation");
    const blend = blendOf(options, "setAnimation");
    const entry = this.mixer.setAnimation(i, this.mixer.animation(animation), loop);
    entry.mixDuration = mix;
    entry.alpha = blend.alpha;
    entry.additive = blend.additive;
  }
  setEmptyAnimation(track, mixDuration) {
    this.live("setEmptyAnimation");
    const i = trackIndex(track, "setEmptyAnimation");
    const mix = finiteAtOrAbove0(mixDuration, "mixDuration", "setEmptyAnimation");
    const entry = this.mixer.setAnimation(i, EMPTY, false);
    entry.mixDuration = mix;
    entry.trackEnd = mix;
  }
  addAnimation(track, animation, options) {
    this.live("addAnimation");
    const i = trackIndex(track, "addAnimation");
    const loop = loopOf(options, "addAnimation");
    const mix = finiteAtOrAbove0(options.mixDuration, "mixDuration", "addAnimation");
    const delay = delayOf(options.delay, "addAnimation");
    const blend = blendOf(options, "addAnimation");
    const entry = this.mixer.addAnimation(i, this.mixer.animation(animation), loop, delay);
    this.mixer.setMixDuration(entry, mix, delay);
    entry.alpha = blend.alpha;
    entry.additive = blend.additive;
  }
  addEmptyAnimation(track, mixDuration, delay) {
    this.live("addEmptyAnimation");
    const i = trackIndex(track, "addEmptyAnimation");
    const mix = finiteAtOrAbove0(mixDuration, "mixDuration", "addEmptyAnimation");
    const d = delayOf(delay, "addEmptyAnimation");
    const entry = this.mixer.addAnimation(i, EMPTY, false, d);
    if (d <= 0) entry.delay = Math.max(entry.delay + entry.mixDuration - mix, 0);
    entry.mixDuration = mix;
    entry.trackEnd = mix;
  }
  setAlpha(track, alpha) {
    this.live("setAlpha");
    const i = trackIndex(track, "setAlpha");
    const a = alphaValue(alpha, "alpha", "setAlpha");
    const e = this.mixer.tracks[i] ?? null;
    if (e === null) throw new CoreInputError(`the live tracks' setAlpha names track ${i}, which plays nothing — there is no entry to weigh`);
    e.alpha = a;
  }
  current(track) {
    const e = this.mixer.tracks[trackIndex(track, "current")] ?? null;
    if (e === null) return null;
    return { animation: e.anim.name, loop: e.loop, trackTime: e.trackTime, animationTime: animationTimeOf(e), duration: e.anim.duration, alpha: e.alpha, additive: e.additive };
  }
  start() {
    this.live("start");
    if (this.started) throw new CoreInputError("the live tracks were started already; pose 0 is posed once");
    this.started = true;
    return this.guard("start", () => {
      if (this.reset === "setup") return this.path.setupPose();
      return this.pose(0, true);
    });
  }
  step(dt) {
    const n = this.steps + 1;
    this.live(`step ${n}`);
    if (!this.started) throw new CoreInputError(`the live tracks' step ${n} comes before start(), which poses pose 0`);
    if (typeof dt !== "number" || !Number.isFinite(dt) || dt < 0) throw new CoreInputError(`the live tracks' step ${n} is ${String(dt)}, not a finite time at or above 0`);
    return this.guard(`step ${n}`, () => {
      this.time += dt;
      const stage = this.plant.stage;
      if (stage !== void 0) stage.begin("timeline");
      this.mixer.update(dt);
      if (stage !== void 0) stage.end("timeline");
      const pose = this.pose(dt, false);
      this.steps = n;
      return pose;
    });
  }
  /** `f`, the state refused for good if it throws once anything has moved. */
  guard(call, f) {
    try {
      return f();
    } catch (err) {
      this.refused = `${call} (${err instanceof Error ? err.message : String(err)})`;
      throw err;
    }
  }
  /** One pose: the entries applied over the setup pose, then the raw pose path (`openRawTracksPath`). */
  pose(dt, first) {
    const { doc, path } = this;
    const ctx = path.ctx;
    const before = ctx.time;
    ctx.time += this.clock === void 0 ? dt : this.clock(dt);
    const stage = this.plant.stage;
    if (stage !== void 0) stage.begin("timeline");
    const pose = new Pose(doc, this.plant);
    const animationTime = this.mixer.apply(pose);
    const entry = this.mixer.tracks[0] ?? null;
    const adjustment = this.adjust === void 0 ? void 0 : {
      callback: this.adjust,
      context: { trackTime: entry?.trackTime ?? null, animation: entry?.anim.name ?? null, globalTime: this.time }
    };
    const mixed = new Map(doc.slots.map((s, k) => [s.name, { deform: pose.slots[k].deform, seen: pose.slots[k].seen }]));
    if (stage !== void 0) stage.end("timeline");
    return path.step(first, this.time, animationTime, {
      world: (sliders) => steppedLocalsWorld(doc, pose.bones, path.raw, sliders, { ctx, before, adjustment }),
      slots: (sliders, placeholders) => slotRowsFrom(doc, path.raw, sliders, placeholders, (_slot, _live) => {
        const s = pose.slots[doc.slots.indexOf(_slot)];
        return { placeholder: s.placeholder, light: s.light, dark: s.dark };
      }),
      drawOrder: [],
      at: 0,
      sample: null,
      mixed,
      events: () => pose.events
    });
  }
}
function documentPageLookup(pages) {
  const first = /* @__PURE__ */ new Map();
  for (const page of pages) {
    const at = { name: page.name, width: page.width, height: page.height };
    for (const region of page.regions) if (!first.has(region.name)) first.set(region.name, { page: at, region });
  }
  return (name) => first.get(name) ?? null;
}
function regionPageUvs(region, page, reading = {}) {
  const turned = region.degrees === 90 || reading.turned270 === true && region.degrees === 270;
  const u = region.x / page.width;
  const v = region.y / page.height;
  const u2 = (region.x + (turned ? region.height : region.width)) / page.width;
  const v2 = (region.y + (turned ? region.width : region.height)) / page.height;
  let out;
  if (turned) out = reading.rotationFlipped === true ? [u, v, u2, v, u2, v2, u, v2] : [u2, v2, u, v2, u, v, u2, v];
  else out = [u, v2, u, v, u2, v, u2, v2];
  return out.map(Math.fround);
}
function computeUvs(region, page, art, reading = {}) {
  const dropped = reading.trimDropped === true;
  const ox = dropped ? 0 : region.offsetX;
  const oy = dropped ? 0 : region.offsetY;
  const ow = dropped ? region.width : region.originalWidth;
  const oh = dropped ? region.height : region.originalHeight;
  const W = page.width;
  const H = page.height;
  const s = reading.artAsFloat32 === true ? art.map(Math.fround) : art;
  let u = region.x / W;
  let v = region.y / H;
  const out = [];
  switch (region.degrees) {
    case 90: {
      u -= (oh - oy - region.height) / W;
      v -= (ow - ox - region.width) / H;
      const w = oh / W;
      const h = ow / H;
      for (let i = 0; i + 1 < s.length; i += 2) out.push(u + s[i + 1] * w, v + (1 - s[i]) * h);
      return out;
    }
    case 180: {
      u -= (ow - ox - region.width) / W;
      v -= oy / H;
      const w = ow / W;
      const h = oh / H;
      for (let i = 0; i + 1 < s.length; i += 2) out.push(u + (1 - s[i]) * w, v + (1 - s[i + 1]) * h);
      return out;
    }
    case 270: {
      u -= oy / W;
      v -= ox / H;
      const w = oh / W;
      const h = ow / H;
      if (reading.turned270 === true) for (let i = 0; i + 1 < s.length; i += 2) out.push(u + s[i + 1] * w, v + (1 - s[i]) * h);
      else for (let i = 0; i + 1 < s.length; i += 2) out.push(u + (1 - s[i + 1]) * w, v + s[i] * h);
      return out;
    }
    default: {
      u -= ox / W;
      v -= (oh - oy - region.height) / H;
      const w = ow / W;
      const h = oh / H;
      for (let i = 0; i + 1 < s.length; i += 2) out.push(u + s[i] * w, v + s[i + 1] * h);
      return out;
    }
  }
}
function meshPageUvs(region, page, art, reading = {}) {
  return computeUvs(region, page, art, reading).map(Math.fround);
}
function frameRegionName(path, sequence, frame2) {
  return path + String(sequence.start + frame2).padStart(sequence.digits, "0");
}
const isRecord$1 = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
const whole = (v, min) => typeof v === "number" && Number.isInteger(v) && v >= min;
function readUvSequences(document2) {
  const out = /* @__PURE__ */ new Map();
  const problems = [];
  const skins = isRecord$1(document2) && Array.isArray(document2.skins) ? document2.skins : [];
  skins.forEach((skin, k) => {
    if (!isRecord$1(skin) || typeof skin.name !== "string" || !isRecord$1(skin.attachments)) return;
    for (const [slot, table] of Object.entries(skin.attachments)) {
      if (!isRecord$1(table)) continue;
      for (const [placeholder, record2] of Object.entries(table)) {
        if (!isRecord$1(record2) || record2.sequence === void 0) continue;
        const where = `skins[${k}] "${skin.name}".attachments["${slot}"]["${placeholder}"].sequence`;
        const seq = record2.sequence;
        if (!isRecord$1(seq)) {
          problems.push(`${where} is not an object`);
          continue;
        }
        const before = problems.length;
        if (!whole(seq.count, 1)) problems.push(`${where}: count is ${JSON.stringify(seq.count) ?? "absent"}, not a whole number of at least 1`);
        for (const key of ["start", "digits", "setup"]) if (seq[key] !== void 0 && !whole(seq[key], 0)) problems.push(`${where}: ${key} is ${JSON.stringify(seq[key])}, not a whole number of at least 0`);
        if (problems.length !== before) continue;
        const count = seq.count;
        const setup = seq.setup ?? 0;
        if (setup >= count) {
          problems.push(`${where}: setup is ${setup}, and a ${count}-frame series has frames 0 to ${count - 1}`);
          continue;
        }
        out.set(`${skin.name}/${slot}/${placeholder}`, { count, start: seq.start ?? 1, digits: seq.digits ?? 0, setup });
      }
    }
  });
  if (problems.length > 0) throw new CoreInputError(`the model document's sequences: ${problems.join("; ")}`);
  return out;
}
function drawnRegions(doc, shown, order, source) {
  const bySlot = new Map(shown.map((s) => [s.slot, s]));
  const drawn = [];
  const unmeasured = [];
  for (const slot of order) {
    const s = bySlot.get(slot);
    if (s === void 0) continue;
    const g = s.geometry;
    if (g.kind !== "region" && g.kind !== "mesh" && g.kind !== "linkedmesh") continue;
    const record2 = doc.skins.find((k) => k.name === s.skin)?.attachments[s.slot]?.[s.placeholder];
    if (record2 === void 0) throw new CoreInputError(`slot "${s.slot}": skin "${s.skin}" files no record under placeholder "${s.placeholder}" (readModel refuses it first)`);
    const path = record2.path ?? s.name;
    const sequence = source.sequences.get(`${s.skin}/${s.slot}/${s.placeholder}`);
    if (g.kind === "linkedmesh" && sequence !== void 0 && s.frame !== void 0) {
      const sourceCount = doc.skins.find((k) => k.name === g.skin)?.attachments[g.slot]?.[g.source]?.sequenceCount;
      if (sourceCount !== sequence.count) {
        unmeasured.push(`slot "${s.slot}" shows linked mesh "${s.name}", whose own ${sequence.count}-frame series a sequence timeline steps over its source's ${sourceCount ?? "unstated"} frame(s)`);
        continue;
      }
    }
    const frame2 = sequence === void 0 ? null : s.frame ?? sequence.setup;
    const name = sequence === void 0 || frame2 === null ? path : frameRegionName(path, sequence, frame2);
    const found = source.lookup(name);
    if (found === null) {
      throw new CoreInputError(
        `slot "${s.slot}" shows "${s.name}", which draws atlas region "${name}"${frame2 === null ? "" : ` (frame ${frame2} of its series over "${path}")`}, and the atlas has no region of that name — spine-core refuses to load the pair ("Region not found in atlas")`
      );
    }
    let art = null;
    if (g.kind === "mesh") art = g.uvs;
    else if (g.kind === "linkedmesh") {
      const from = doc.skins.find((k) => k.name === g.skin)?.attachments[g.slot]?.[g.source]?.geometry;
      if (from?.kind !== "mesh") throw new CoreInputError(`slot "${s.slot}": the linked mesh's source "${g.source}" carries no uvs (readModel refuses it first)`);
      art = from.uvs;
    }
    drawn.push({ slot: s.slot, name: s.name, kind: g.kind, region: name, frame: frame2, found, art });
  }
  if (unmeasured.length > 0) return { drawn: null, why: `${unmeasured.join("; ")} — which of the two counts the runtime steps it over was not measured` };
  return { drawn, why: null };
}
class CompileError extends Error {
  constructor(message, codeOrOptions, options) {
    super(message, typeof codeOrOptions === "string" ? options : codeOrOptions);
    if (typeof codeOrOptions === "string") this.code = codeOrOptions;
  }
}
const FLOAT32_SCRATCH = new Float32Array(1);
const FLOAT32_BITS = new Uint32Array(FLOAT32_SCRATCH.buffer);
function f32(n) {
  const f = Math.fround(n);
  if (f === 0 || !Number.isFinite(f)) return f === 0 ? 0 : f;
  const magnitude = Math.abs(f);
  const sign = f < 0 ? "-" : "";
  for (let p = 1; p <= 9; p++) {
    const [mantissa, exponent] = magnitude.toExponential(p - 1).split("e");
    const nearest = BigInt(mantissa.replace(".", ""));
    const scale = Number(exponent) - (p - 1);
    const named = [nearest - 1n, nearest, nearest + 1n].filter(
      (digits) => digits > 0n && Math.fround(Number(`${digits}e${scale}`)) === magnitude
    );
    if (named.length === 0) continue;
    const chosen = named.reduce((a, b) => closerDecimal(a, b, scale, magnitude));
    return Number(`${sign}${chosen}e${scale}`);
  }
  throw new CompileError(`no decimal of at most 9 significant digits names the float32 of ${n}`, "CE_COMPILE_FLOAT32_DECIMAL_UNREPRESENTABLE");
}
function closerDecimal(a, b, scale, f) {
  FLOAT32_SCRATCH[0] = f;
  const bits = FLOAT32_BITS[0];
  const biased = bits >>> 23 & 255;
  const fraction = BigInt(bits & 8388607);
  const significand = biased === 0 ? fraction : fraction | 0x800000n;
  const doubled = (biased === 0 ? -149 : biased - 150) + 1;
  let midpoint = a + b;
  let float = significand;
  if (scale >= 0) midpoint *= 10n ** BigInt(scale);
  else float *= 10n ** BigInt(-scale);
  if (doubled >= 0) float <<= BigInt(doubled);
  else midpoint <<= BigInt(-doubled);
  if (midpoint < float) return b;
  if (midpoint > float) return a;
  return a % 2n === 0n ? a : b;
}
const liveDrawings = /* @__PURE__ */ new WeakMap();
function renderFrameOf(frame2) {
  if ("order" in frame2) return frame2;
  void frame2.generation;
  const drawing = liveDrawings.get(frame2);
  if (!drawing) throw new Error("LIVE_FRAME_SOURCE: renderer needs a liveFrame() borrowed from a player");
  return drawing;
}
const SCALE_PROBE_PX = 100;
const PIXEL_RATIO_DEADBAND = 1e-3;
function syncedPixelRatio(root, current) {
  const probe = document.createElement("div");
  probe.style.position = "absolute";
  probe.style.left = "0";
  probe.style.top = "0";
  probe.style.width = `${SCALE_PROBE_PX}px`;
  probe.style.height = `${SCALE_PROBE_PX}px`;
  probe.style.visibility = "hidden";
  probe.style.pointerEvents = "none";
  root.appendChild(probe);
  let width = 0;
  let height = 0;
  try {
    const rect = probe.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
  } finally {
    probe.remove();
  }
  const scale = Math.max(width, height) / SCALE_PROBE_PX;
  if (!(scale > 0)) return current;
  const dpr = typeof devicePixelRatio === "number" ? devicePixelRatio : 1;
  const next = dpr * scale;
  if (current > 0 && Math.abs(next - current) < current * PIXEL_RATIO_DEADBAND) return current;
  return next;
}
function createAtlasRegions(pages, images) {
  const result = /* @__PURE__ */ new Map();
  for (const page of pages) {
    const image = images.get(page.name);
    if (!image) throw new Error(`Missing page image: ${page.name}`);
    for (const region of page.regions) result.set(region.name, { page, region, image });
  }
  return result;
}
function drawAtlasRegion(canvas, entry, ratio) {
  const plan = planCut(entry, entry.image);
  paintRegion(canvas, entry, entry.image, plan, ratio);
}
const ownedUrls = /* @__PURE__ */ new Set();
function revokeOwned(url) {
  if (!ownedUrls.delete(url)) return;
  URL.revokeObjectURL(url);
}
const straightAlphaPages = /* @__PURE__ */ new WeakMap();
function straightAlphaSource(page, pma) {
  if (!pma) return page;
  const cached = straightAlphaPages.get(page);
  if (cached) return cached;
  const width = page.naturalWidth;
  const height = page.naturalHeight;
  if (!(width > 0) || !(height > 0)) return page;
  const derived = unpremultiply(page, width, height);
  straightAlphaPages.set(page, derived);
  return derived;
}
function unpremultiply(page, width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return page;
  ctx.drawImage(page, 0, 0);
  let pixels;
  try {
    pixels = ctx.getImageData(0, 0, width, height);
  } catch {
    return page;
  }
  const data = pixels.data;
  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a === 255) continue;
    if (a === 0) {
      data[i] = 0;
      data[i + 1] = 0;
      data[i + 2] = 0;
      continue;
    }
    const scale = 255 / a;
    data[i] = Math.min(255, Math.round(data[i] * scale));
    data[i + 1] = Math.min(255, Math.round(data[i + 1] * scale));
    data[i + 2] = Math.min(255, Math.round(data[i + 2] * scale));
  }
  ctx.putImageData(pixels, 0, 0);
  return canvas;
}
const CUT_BACKING_BUDGET_PX = 4 * 1024 * 1024;
function planCut({ region, page }, image) {
  const iw = image.naturalWidth;
  const ih = image.naturalHeight;
  const pageW = page.width > 0 ? page.width : iw;
  const pageH = page.height > 0 ? page.height : ih;
  const rotated = region.degrees === 90;
  const packedW = rotated ? region.height : region.width;
  const packedH = rotated ? region.width : region.height;
  if (!page.pma && !rotated && region.x === 0 && region.y === 0 && packedW === pageW && packedH === pageH) {
    return { passThrough: true, sx: 0, sy: 0, sw: iw, sh: ih, cw: iw, ch: ih };
  }
  const scaleX = iw / pageW;
  const scaleY = ih / pageH;
  const x0 = Math.round(region.x * scaleX);
  const y0 = Math.round(region.y * scaleY);
  const sw = Math.max(1, Math.round((region.x + packedW) * scaleX) - x0);
  const sh = Math.max(1, Math.round((region.y + packedH) * scaleY) - y0);
  return {
    passThrough: false,
    sx: x0,
    sy: y0,
    sw,
    sh,
    cw: rotated ? sh : sw,
    ch: rotated ? sw : sh
  };
}
function cutBackingPixels(placed, pageImages) {
  const image = pageImages.get(placed.page.name);
  if (!image) return placed.region.width * placed.region.height;
  const plan = planCut(placed, image);
  return plan.cw * plan.ch;
}
async function cutRegion(placed, pageImages, encoding) {
  const { region, page } = placed;
  const image = pageImages.get(page.name);
  if (!image) throw new Error(`Missing page image: ${page.name}`);
  const w = region.width;
  const h = region.height;
  const plan = planCut(placed, image);
  if (plan.passThrough) return { url: image.src, width: w, height: h };
  const canvas = document.createElement("canvas");
  paintRegion(canvas, placed, image, plan);
  if (encoding === "data") return { url: canvas.toDataURL("image/png"), width: w, height: h };
  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob((b) => b ? resolve(b) : reject(new Error("toBlob failed")), "image/png");
  });
  const url = URL.createObjectURL(blob);
  ownedUrls.add(url);
  return { url, width: w, height: h };
}
function paintRegion(canvas, placed, image, plan, ratio) {
  canvas.width = ratio === void 0 ? plan.cw : Math.min(plan.cw, Math.max(1, Math.ceil(placed.region.width * ratio)));
  canvas.height = ratio === void 0 ? plan.ch : Math.min(plan.ch, Math.max(1, Math.ceil(placed.region.height * ratio)));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2d context unavailable");
  if (ratio !== void 0) {
    ctx.imageSmoothingQuality = "high";
    ctx.scale(canvas.width / plan.cw, canvas.height / plan.ch);
  }
  if (placed.region.degrees === 90) {
    ctx.translate(plan.cw, 0);
    ctx.rotate(Math.PI / 2);
  }
  const source = straightAlphaSource(image, placed.page.pma === true);
  ctx.drawImage(source, plan.sx, plan.sy, plan.sw, plan.sh, 0, 0, plan.sw, plan.sh);
}
async function unpackRegions(pages, pageImages, options = {}) {
  const encoding = options.encoding ?? "blob";
  if (encoding !== "blob" && encoding !== "data") throw new Error(`encoding must be 'blob' or 'data', got ${String(options.encoding)}`);
  const regions = pages.flatMap((page) => page.regions.map((region) => ({ region, page })));
  const cuts = new Array(regions.length);
  let failedIndex = -1;
  let failure;
  let inFlight = [];
  let inFlightPixels = 0;
  for (let index = 0; index < regions.length && failedIndex === -1; index++) {
    const region = regions[index];
    if (!region) continue;
    const pixels = cutBackingPixels(region, pageImages);
    while (inFlight.length > 0 && inFlightPixels + pixels > CUT_BACKING_BUDGET_PX) {
      await Promise.race(inFlight.map((job2) => job2.promise));
      inFlight = inFlight.filter((job2) => !job2.done);
      if (failedIndex !== -1) break;
    }
    if (failedIndex !== -1) break;
    inFlightPixels += pixels;
    const job = { done: false, promise: Promise.resolve() };
    job.promise = (async () => {
      try {
        cuts[index] = await cutRegion(region, pageImages, encoding);
      } catch (error) {
        if (failedIndex === -1 || index < failedIndex) {
          failedIndex = index;
          failure = error;
        }
      } finally {
        inFlightPixels -= pixels;
        job.done = true;
      }
    })();
    inFlight.push(job);
  }
  await Promise.all(inFlight.map((job) => job.promise));
  if (failedIndex !== -1) {
    for (const cut of cuts) if (cut) revokeOwned(cut.url);
    throw failure;
  }
  const result = /* @__PURE__ */ new Map();
  for (let index = 0; index < regions.length; index++) {
    const placed = regions[index];
    const cut = cuts[index];
    if (!placed || !cut) continue;
    const shadowed = result.get(placed.region.name);
    if (shadowed) revokeOwned(shadowed.url);
    result.set(placed.region.name, cut);
  }
  return result;
}
function revokeRegions(images) {
  for (const image of images.values()) revokeOwned(image.url);
}
const triangleReadSources = /* @__PURE__ */ new WeakMap();
function triangleReadSource(source) {
  let kept = triangleReadSources.get(source);
  if (kept === void 0) {
    kept = Object.isFrozen(source) ? Array.from(source) : source;
    triangleReadSources.set(source, kept);
  }
  return kept;
}
const BLEND_FACTORS = {
  Normal: [
    1,
    771
    /* ONE_MINUS_SRC_ALPHA */
  ],
  Additive: [
    1,
    1
    /* ONE */
  ],
  Multiply: [
    774,
    771
    /* ONE_MINUS_SRC_ALPHA */
  ],
  Screen: [
    1,
    769
    /* ONE_MINUS_SRC_COLOR */
  ]
};
const FRAME_VERTEX_SHADER = `
attribute vec2 aPos;
attribute vec2 aUV;
attribute vec4 aColor;
attribute vec3 aDark;
uniform vec2 uScale;
uniform vec2 uOrigin;
varying vec2 vUV;
varying vec4 vColor;
varying vec3 vDark;
void main() {
  vec2 clip = (aPos - uOrigin) * uScale - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  vUV = aUV;
  vColor = aColor;
  vDark = aDark;
}`;
const FRAME_FRAGMENT_SHADER = `
precision mediump float;
uniform sampler2D uTex;
varying vec2 vUV;
varying vec4 vColor;
varying vec3 vDark;
void main() {
  vec4 t = texture2D(uTex, vUV);
  gl_FragColor = vec4(t.rgb * vColor.rgb + (t.a - t.rgb) * vDark, t.a * vColor.a);
}`;
const VERTEX_SHADER = `
attribute vec2 aPos;
attribute vec2 aUV;
uniform vec2 uScale;
uniform vec2 uOrigin;
varying vec2 vUV;
void main() {
  // aPos is in the job's own device px, top-left origin (matching the
  // top-left-origin drawImage read of the same rect); uOrigin is the top-left
  // of the viewport window within the job, 0 unless the job passes maxSize.
  vec2 clip = (aPos - uOrigin) * uScale - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  vUV = aUV;
}`;
const FRAGMENT_SHADER = `
precision mediump float;
uniform sampler2D uTex;
varying vec2 vUV;
void main() {
  gl_FragColor = texture2D(uTex, vUV);
}`;
const GUTTER = 1;
const GROW_STEP = 256;
const MAX_VERTEX_BUFFER_BYTES = 2147483644;
const MAX_VERTEX_BUFFER_SLACK_BYTES = 256 * 1024;
const ALIGN = 32;
function onPhase(v) {
  return v + ((GUTTER - v) % ALIGN + ALIGN) % ALIGN;
}
function shelfPack(pieces, bufW, bufH) {
  const order = pieces.slice().sort((a, b) => b.th - a.th);
  let pass = 0;
  let shelfX = GUTTER;
  let shelfY = GUTTER;
  let shelfH = 0;
  let height = GUTTER;
  for (const piece of order) {
    if (shelfX + piece.tw + GUTTER > bufW) {
      shelfY = onPhase(shelfY + shelfH + GUTTER);
      shelfX = GUTTER;
      shelfH = 0;
    }
    if (shelfY + piece.th + GUTTER > bufH) {
      pass++;
      shelfX = GUTTER;
      shelfY = GUTTER;
      shelfH = 0;
      height = GUTTER;
    }
    piece.bx = shelfX;
    piece.by = shelfY;
    piece.pass = pass;
    shelfX = onPhase(shelfX + piece.tw + GUTTER);
    if (piece.th > shelfH) shelfH = piece.th;
    if (shelfY + piece.th + GUTTER > height) height = shelfY + piece.th + GUTTER;
  }
  return height;
}
class MeshGlBlitter {
  lost = false;
  /**
   * Page textures created minus deleted, i.e. how many uploads are live right
   * now. Deterministic (no GC in the path), which is what the lifetime tests
   * assert against — see tests/gl-textures.spec.ts.
   */
  liveTextureCount = 0;
  canvas = document.createElement("canvas");
  gl;
  uScale;
  uOrigin;
  meshProgram;
  meshPos;
  meshUV;
  frameProgram;
  frameScale;
  frameOrigin;
  framePos;
  frameUV;
  frameColor;
  frameDark;
  /** Which program's attribute layout is bound — each flush binds its own. */
  bound = null;
  /**
   * Weak by the page image on purpose: a consumer that forgets dispose()
   * leaks its texture until context loss, but dropping the image still lets
   * the image (and then the WebGLTexture this entry holds) be collected.
   * Reassigned wholesale on context loss, never iterated.
   */
  textures = /* @__PURE__ */ new WeakMap();
  maxSize;
  /**
   * The smallest drawing-buffer area the browser has refused to grant in full
   * (see the module comment); a growth to this area or more is not attempted.
   */
  refusedArea = Number.POSITIVE_INFINITY;
  /** Test-only caps on the grant, and the tiling plant — see limitForTesting(). */
  testArea = Number.POSITIVE_INFINITY;
  testWidth = Number.POSITIVE_INFINITY;
  testHeight = Number.POSITIVE_INFINITY;
  tiling = true;
  /**
   * What the last flush() or flushFrame() did.
   *
   * @internal Read by the test harness; not part of the package API.
   */
  stats = { jobs: 0, passes: 0, pieces: 0, tiledJobs: 0 };
  vertexData = new Float32Array(8192);
  /** @internal Capacity in bytes of the shared ARRAY_BUFFER. */
  vertexCapacityBytes = 0;
  /** Per-job packed rect origins (a tiled job's first tile), filled by flush(). */
  packX = [];
  packY = [];
  constructor() {
    const gl = this.canvas.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false
    });
    if (!gl) throw new Error("WebGL unavailable");
    this.gl = gl;
    this.canvas.addEventListener("webglcontextlost", () => {
      this.markLost();
    });
    const program = this.link(VERTEX_SHADER, FRAGMENT_SHADER);
    this.meshProgram = program;
    gl.useProgram(program);
    const uScale = gl.getUniformLocation(program, "uScale");
    const uOrigin = gl.getUniformLocation(program, "uOrigin");
    if (!uScale || !uOrigin) throw new Error("mesh program uniforms not found");
    this.uScale = uScale;
    this.uOrigin = uOrigin;
    gl.uniform1i(gl.getUniformLocation(program, "uTex"), 0);
    this.meshPos = gl.getAttribLocation(program, "aPos");
    this.meshUV = gl.getAttribLocation(program, "aUV");
    const frame2 = this.link(FRAME_VERTEX_SHADER, FRAME_FRAGMENT_SHADER);
    this.frameProgram = frame2;
    gl.useProgram(frame2);
    const frameScale = gl.getUniformLocation(frame2, "uScale");
    const frameOrigin = gl.getUniformLocation(frame2, "uOrigin");
    if (!frameScale || !frameOrigin) throw new Error("frame program uniforms not found");
    this.frameScale = frameScale;
    this.frameOrigin = frameOrigin;
    gl.uniform1i(gl.getUniformLocation(frame2, "uTex"), 0);
    this.framePos = gl.getAttribLocation(frame2, "aPos");
    this.frameUV = gl.getAttribLocation(frame2, "aUV");
    this.frameColor = gl.getAttribLocation(frame2, "aColor");
    this.frameDark = gl.getAttribLocation(frame2, "aDark");
    const buffer = gl.createBuffer();
    if (!buffer) throw new Error("createBuffer failed");
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enable(gl.BLEND);
    gl.enable(gl.SCISSOR_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.activeTexture(gl.TEXTURE0);
    const viewport = gl.getParameter(gl.MAX_VIEWPORT_DIMS);
    const side = Math.min(gl.getParameter(gl.MAX_RENDERBUFFER_SIZE) || 4096, 8192, viewport?.[0] || 4096, viewport?.[1] || 4096);
    this.maxSize = Math.floor(side / ALIGN) * ALIGN;
  }
  /**
   * Rasterizes every job and blits it onto its per-part canvas. Returns null
   * on success, or the reason the caller needs to draw on its canvas2d path.
   *
   * A batch that fits one buffer is one pass, shelf-packed as it always was.
   * One that does not — a zoomed-in stage asks for more than the browser
   * grants, or for more than `maxSize` — is drawn in passes through the
   * largest buffer the browser grants in full: its pieces are shelf-packed
   * into that buffer, a pass is drawn and blitted, and the next pass reuses
   * the buffer. A piece is a whole job, or one tile of a job larger than the
   * buffer.
   *
   * Every piece is rastered in its own job's rect (#187): the vertex upload is
   * relative to the job and nothing else, and the viewport is the job's rect
   * wherever the piece sits. A tile is the same viewport moved so that the
   * tile lands in the buffer, scissored to the tile and blitted into the
   * matching sub-rect of the part canvas — so a pixel does not depend on how
   * its job was packed, which pass drew it, or how it was tiled.
   */
  flush(jobs) {
    const gl = this.gl;
    this.stats = { jobs: jobs.length, passes: 0, pieces: 0, tiledJobs: 0 };
    if (this.lost || gl.isContextLost()) return "context-lost";
    let width = Math.max(512, this.canvas.width);
    for (const job of jobs) width = Math.max(width, job.width + GUTTER * 2);
    let pieces = jobs.map((job, i) => ({ job: i, tx: 0, ty: 0, tw: job.width, th: job.height, bx: 0, by: 0, pass: 0 }));
    const height = shelfPack(pieces, width, Number.POSITIVE_INFINITY);
    if (!this.reserve(width, height)) {
      if (!this.acquire(width, height)) return this.bufferFallback();
      const planned = this.plan(jobs, this.canvas.width, this.canvas.height);
      if (!planned) return this.bufferFallback();
      pieces = planned;
    }
    const packX = this.packX = new Array(jobs.length);
    const packY = this.packY = new Array(jobs.length);
    for (let k = pieces.length - 1; k >= 0; k--) {
      packX[pieces[k].job] = pieces[k].bx;
      packY[pieces[k].job] = pieces[k].by;
    }
    this.bindMesh();
    let floats = 0;
    for (const job of jobs) floats += job.triangles.length * 4;
    if (floats * Float32Array.BYTES_PER_ELEMENT > MAX_VERTEX_BUFFER_BYTES) return this.bufferFallback();
    if (this.vertexData.length < floats) {
      this.vertexData = new Float32Array(1 << Math.ceil(Math.log2(floats)));
    }
    const data = this.vertexData;
    const firsts = new Array(jobs.length);
    let f = 0;
    for (let i = 0; i < jobs.length; i++) {
      const { vertices, uvs, ratio } = jobs[i];
      const triangles = triangleReadSource(jobs[i].triangles);
      firsts[i] = f / 4;
      for (let t = 0; t < triangles.length; t++) {
        const vi = triangles[t] * 2;
        data[f++] = vertices[vi] * ratio;
        data[f++] = vertices[vi + 1] * ratio;
        data[f++] = uvs[vi];
        data[f++] = uvs[vi + 1];
      }
    }
    if (!this.uploadVertices(data, floats)) return this.bufferFallback();
    const cleared = new Uint8Array(jobs.length);
    const bufH = this.canvas.height;
    let start = 0;
    while (start < pieces.length) {
      const pass = pieces[start].pass;
      let end = start;
      while (end < pieces.length && pieces[end].pass === pass) end++;
      let boundPage = null;
      for (let k = start; k < end; k++) {
        const piece = pieces[k];
        const job = jobs[piece.job];
        if (job.page !== boundPage) {
          gl.bindTexture(gl.TEXTURE_2D, this.textureFor(job.page, job.pma));
          boundPage = job.page;
        }
        this.placePiece(piece, job.width, job.height, bufH, this.uScale, this.uOrigin);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES, firsts[piece.job], job.triangles.length);
      }
      if (gl.isContextLost()) {
        this.markLost();
        return "context-lost";
      }
      for (let k = start; k < end; k++) {
        const piece = pieces[k];
        const job = jobs[piece.job];
        const ctx = job.canvas.getContext("2d");
        if (!ctx) continue;
        if (!cleared[piece.job]) {
          cleared[piece.job] = 1;
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.clearRect(0, 0, job.canvas.width, job.canvas.height);
        }
        if (piece.tw > 0 && piece.th > 0) {
          ctx.drawImage(this.canvas, piece.bx, piece.by, piece.tw, piece.th, piece.tx, piece.ty, piece.tw, piece.th);
        }
      }
      this.stats.passes++;
      start = end;
    }
    this.stats.pieces = pieces.length;
    for (let i = 0; i < jobs.length; i++) {
      if (cleared[i]) continue;
      const ctx = jobs[i].canvas.getContext("2d");
      if (!ctx) continue;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, jobs[i].canvas.width, jobs[i].canvas.height);
    }
    return null;
  }
  /** @internal Replace only the prefix that the current draws reference. */
  uploadVertices(data, floats) {
    if (floats === 0) return true;
    const bytes = floats * Float32Array.BYTES_PER_ELEMENT;
    if (floats > data.length || bytes > MAX_VERTEX_BUFFER_BYTES) return false;
    if (bytes > this.vertexCapacityBytes) {
      const slack = Math.min(Math.floor(floats / 4) * Float32Array.BYTES_PER_ELEMENT, MAX_VERTEX_BUFFER_SLACK_BYTES);
      const capacity = Math.min(bytes + slack, MAX_VERTEX_BUFFER_BYTES);
      if (!this.allocateVertexBuffer(capacity)) {
        if (capacity === bytes || this.gl.isContextLost() || !this.allocateVertexBuffer(bytes)) return false;
      }
    }
    const gl = this.gl;
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, floats));
    return true;
  }
  /** @internal Confirm storage only on growth, before any upload or draw. */
  allocateVertexBuffer(bytes) {
    const gl = this.gl;
    gl.bufferData(gl.ARRAY_BUFFER, bytes, gl.DYNAMIC_DRAW);
    this.vertexCapacityBytes = gl.getBufferParameter(gl.ARRAY_BUFFER, gl.BUFFER_SIZE) === bytes ? bytes : 0;
    return this.vertexCapacityBytes !== 0;
  }
  bufferFallback() {
    return this.gl.isContextLost() ? "context-lost" : "over-grant";
  }
  /**
   * Sets the viewport, the two uniforms and the scissor for one piece. The
   * viewport is the job's own rect — or, for a job wider or taller than
   * `maxSize`, the `maxSize` window of it that holds the piece, since a
   * viewport cannot be larger — placed so that the piece's sub-rect lands on
   * the piece's rect of the buffer; the scissor is that rect. Scissor and
   * viewport are bottom-left origin; pieces are placed top-left.
   *
   * The clip-space mapping is `(p - origin) * scale - 1` with `scale` the
   * window's 2 / size, a function of the job and the window alone. Written as
   * `(p - origin) / size * 2 - 1` instead, SwiftShader drew the canvas mode's
   * 6,901 px frame differently in two tilings (51,537 pixels); this form drew
   * them identically, and the mesh tier identically either way.
   */
  placePiece(piece, width, height, bufH, scale, origin) {
    const gl = this.gl;
    const wx = piece.tx - piece.tx % this.maxSize;
    const wy = piece.ty - piece.ty % this.maxSize;
    const ww = Math.min(this.maxSize, width - wx);
    const wh = Math.min(this.maxSize, height - wy);
    const left = piece.bx - piece.tx;
    const top = piece.by - piece.ty;
    gl.viewport(left + wx, bufH - (top + wy) - wh, ww, wh);
    gl.uniform2f(scale, 2 / ww, 2 / wh);
    gl.uniform2f(origin, wx, wy);
    gl.scissor(piece.bx, bufH - piece.by - piece.th, piece.tw, piece.th);
  }
  /**
   * Cuts each rect into pieces that fit a `bufW` × `bufH` buffer with its
   * gutter — a rect that fits is one piece, a larger one is tiled, tiles never
   * crossing a `maxSize` window — and shelf-packs them, tallest first, into
   * consecutive passes of that buffer. A tile starts on the `ALIGN` grid of
   * its job, so its job's corner keeps the buffer phase every piece has.
   * Returns the pieces in pass order, or null when a rect needs tiling and
   * tiling is off (a test-only plant) or the buffer is too small to tile.
   */
  plan(rects, bufW, bufH) {
    const tileW = Math.floor((bufW - GUTTER * 2) / ALIGN) * ALIGN;
    const tileH = Math.floor((bufH - GUTTER * 2) / ALIGN) * ALIGN;
    const max = this.maxSize;
    const pieces = [];
    for (let i = 0; i < rects.length; i++) {
      const { width, height } = rects[i];
      if (width + GUTTER * 2 <= bufW && height + GUTTER * 2 <= bufH && width <= max && height <= max) {
        pieces.push({ job: i, tx: 0, ty: 0, tw: width, th: height, bx: 0, by: 0, pass: 0 });
        continue;
      }
      if (!this.tiling || tileW <= 0 || tileH <= 0) return null;
      this.stats.tiledJobs++;
      for (let wy = 0; wy < height; wy += max) {
        const wh = Math.min(max, height - wy);
        for (let wx = 0; wx < width; wx += max) {
          const ww = Math.min(max, width - wx);
          for (let ty = wy; ty < wy + wh; ty += tileH) {
            for (let tx = wx; tx < wx + ww; tx += tileW) {
              pieces.push({ job: i, tx, ty, tw: Math.min(tileW, wx + ww - tx), th: Math.min(tileH, wy + wh - ty), bx: 0, by: 0, pass: 0 });
            }
          }
        }
      }
    }
    shelfPack(pieces, bufW, bufH);
    return pieces.sort((a, b) => a.pass - b.pass);
  }
  /** The buffer sides this module will use: `maxSize`, or a test cap below it. */
  get limitW() {
    return Math.floor(Math.min(this.maxSize, this.testWidth) / ALIGN) * ALIGN;
  }
  get limitH() {
    return Math.floor(Math.min(this.maxSize, this.testHeight) / ALIGN) * ALIGN;
  }
  /**
   * Makes the drawing buffer hold at least `width` × `height`, growing it
   * grow-only and quantized, and returns whether it does — as granted, not as
   * asked. A growth the browser grants only in part is undone (the previous
   * size was granted in full) and its area remembered, so a zoom held past
   * the cap declines each frame without reallocating the buffer twice per
   * frame. Resizing clears the buffer, which is fine: every rect is cleared
   * and redrawn anyway.
   */
  reserve(width, height) {
    const canvas = this.canvas;
    const gl = this.gl;
    const limitW = this.limitW;
    const limitH = this.limitH;
    if (width > limitW || height > limitH) return false;
    if (width > canvas.width || height > canvas.height) {
      const w = Math.min(limitW, Math.ceil(Math.max(width, canvas.width) / GROW_STEP) * GROW_STEP);
      const h = Math.min(limitH, Math.ceil(Math.max(height, canvas.height) / GROW_STEP) * GROW_STEP);
      if (w * h >= this.refusedArea) return false;
      if (w * h > this.testArea) {
        this.refusedArea = w * h;
        return false;
      }
      const previousW = canvas.width;
      const previousH = canvas.height;
      canvas.width = w;
      canvas.height = h;
      if (gl.drawingBufferWidth < w || gl.drawingBufferHeight < h) {
        this.refusedArea = Math.min(this.refusedArea, w * h);
        canvas.width = previousW;
        canvas.height = previousH;
        return false;
      }
    }
    return gl.drawingBufferWidth === canvas.width && gl.drawingBufferHeight === canvas.height;
  }
  /**
   * Grows the buffer toward `width` × `height` as far as the browser grants
   * in full, for a batch that one buffer cannot hold. The request is shrunk a
   * quantum at a time, larger side first, never below the buffer already
   * held, past every area the browser has refused; each refusal lowers that
   * area, so the search ends — at worst on the buffer already held. Returns
   * false only when even that is not granted in full.
   */
  acquire(width, height) {
    const canvas = this.canvas;
    let w = Math.max(canvas.width, Math.min(this.limitW, Math.ceil(width / GROW_STEP) * GROW_STEP));
    let h = Math.max(canvas.height, Math.min(this.limitH, Math.ceil(height / GROW_STEP) * GROW_STEP));
    for (; ; ) {
      const held = w <= canvas.width && h <= canvas.height;
      if (held || w * h < this.refusedArea) {
        if (this.reserve(w, h)) return true;
        if (held) return false;
      }
      if (w >= h && w - GROW_STEP >= canvas.width) w -= GROW_STEP;
      else if (h - GROW_STEP >= canvas.height) h -= GROW_STEP;
      else if (w - GROW_STEP >= canvas.width) w -= GROW_STEP;
      else {
        w = canvas.width;
        h = canvas.height;
      }
    }
  }
  /**
   * Test-only limits: `area` caps the drawing-buffer area this module will
   * take as granted (a browser that grants less), `width` and `height` cap
   * its sides below `maxSize`, and `tiling: false` is the planted control that declines a job
   * larger than the buffer instead of tiling it. Setting limits drops the
   * buffer held so far, so they hold from the next flush; null lifts them.
   * Viewport windows stay `maxSize`: the caps stand for a smaller grant, not
   * a different GPU.
   *
   * @internal Read by the test harness; not part of the package API.
   */
  limitForTesting(limits) {
    this.testArea = limits?.area ?? Number.POSITIVE_INFINITY;
    this.testWidth = limits?.width ?? Number.POSITIVE_INFINITY;
    this.testHeight = limits?.height ?? Number.POSITIVE_INFINITY;
    this.tiling = limits?.tiling ?? true;
    this.refusedArea = Number.POSITIVE_INFINITY;
    if (limits) {
      this.canvas.width = 1;
      this.canvas.height = 1;
    }
  }
  /**
   * Draws one player's frame (the canvas render mode) and blits it onto
   * `job.canvas`, whose full backing is cleared first. Returns null on success
   * or a canvas2d fallback reason. The frame is one job, drawn into one rect
   * if it fits, otherwise tiled through passes exactly as flush() tiles a mesh.
   * Every tile re-issues the frame's runs under its own scissor.
   */
  flushFrame(job) {
    const gl = this.gl;
    this.stats = { jobs: 1, passes: 0, pieces: 0, tiledJobs: 0 };
    if (this.lost || gl.isContextLost()) return "context-lost";
    let pieces;
    if (this.reserve(job.width + GUTTER * 2, job.height + GUTTER * 2)) {
      pieces = [{ job: 0, tx: 0, ty: 0, tw: job.width, th: job.height, bx: GUTTER, by: GUTTER, pass: 0 }];
    } else {
      if (!this.acquire(job.width + GUTTER * 2, job.height + GUTTER * 2)) return this.bufferFallback();
      const planned = this.plan([job], this.canvas.width, this.canvas.height);
      if (!planned) return this.bufferFallback();
      pieces = planned;
    }
    const bufH = this.canvas.height;
    this.bindFrame(job.stride);
    let vertices = 0;
    for (const run of job.runs) vertices = Math.max(vertices, run.first + run.count);
    if (!this.uploadVertices(job.data, vertices * job.stride)) return this.bufferFallback();
    const ctx = job.canvas.getContext("2d");
    if (ctx) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    }
    let cleared = false;
    let boundPage = null;
    let boundBlend = null;
    let start = 0;
    while (start < pieces.length) {
      const pass = pieces[start].pass;
      let end = start;
      while (end < pieces.length && pieces[end].pass === pass) end++;
      for (let k = start; k < end; k++) {
        this.placePiece(pieces[k], job.width, job.height, bufH, this.frameScale, this.frameOrigin);
        gl.clear(gl.COLOR_BUFFER_BIT);
        for (const run of job.runs) {
          if (run.page !== boundPage) {
            gl.bindTexture(gl.TEXTURE_2D, this.textureFor(run.page, run.pma));
            boundPage = run.page;
          }
          if (run.blend !== boundBlend) {
            const [src, dst] = BLEND_FACTORS[run.blend];
            gl.blendFuncSeparate(src, dst, gl.ONE, dst);
            boundBlend = run.blend;
          }
          gl.drawArrays(gl.TRIANGLES, run.first, run.count);
        }
      }
      if (gl.isContextLost()) {
        this.markLost();
        return "context-lost";
      }
      if (ctx) {
        if (!cleared) {
          cleared = true;
          ctx.clearRect(0, 0, job.canvas.width, job.canvas.height);
        }
        for (let k = start; k < end; k++) {
          const piece = pieces[k];
          if (piece.tw > 0 && piece.th > 0) {
            ctx.drawImage(this.canvas, piece.bx, piece.by, piece.tw, piece.th, piece.tx, piece.ty, piece.tw, piece.th);
          }
        }
      }
      this.stats.passes++;
      start = end;
    }
    this.stats.pieces = pieces.length;
    if (ctx && !cleared) ctx.clearRect(0, 0, job.canvas.width, job.canvas.height);
    return null;
  }
  /** The mesh tier's layout, [x, y, u, v], and its premultiplied source-over. */
  bindMesh() {
    const gl = this.gl;
    if (this.bound !== "mesh") {
      gl.useProgram(this.meshProgram);
      this.disableAttributes();
      gl.enableVertexAttribArray(this.meshPos);
      gl.enableVertexAttribArray(this.meshUV);
      gl.vertexAttribPointer(this.meshPos, 2, gl.FLOAT, false, 16, 0);
      gl.vertexAttribPointer(this.meshUV, 2, gl.FLOAT, false, 16, 8);
      this.bound = "mesh";
    }
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  /** The frame layout: [x, y, u, v, r, g, b, a], and [dr, dg, db] at stride 11. */
  bindFrame(stride) {
    const gl = this.gl;
    gl.useProgram(this.frameProgram);
    this.disableAttributes();
    const bytes = stride * 4;
    gl.enableVertexAttribArray(this.framePos);
    gl.enableVertexAttribArray(this.frameUV);
    gl.enableVertexAttribArray(this.frameColor);
    gl.vertexAttribPointer(this.framePos, 2, gl.FLOAT, false, bytes, 0);
    gl.vertexAttribPointer(this.frameUV, 2, gl.FLOAT, false, bytes, 8);
    gl.vertexAttribPointer(this.frameColor, 4, gl.FLOAT, false, bytes, 16);
    if (stride === 11) {
      gl.enableVertexAttribArray(this.frameDark);
      gl.vertexAttribPointer(this.frameDark, 3, gl.FLOAT, false, bytes, 32);
    } else {
      gl.vertexAttrib3f(this.frameDark, 0, 0, 0);
    }
    this.bound = "frame";
  }
  disableAttributes() {
    const gl = this.gl;
    for (const location of [this.meshPos, this.meshUV, this.framePos, this.frameUV, this.frameColor, this.frameDark]) {
      if (location >= 0) gl.disableVertexAttribArray(location);
    }
  }
  link(vertex, fragment) {
    const gl = this.gl;
    const program = gl.createProgram();
    if (!program) throw new Error("createProgram failed");
    gl.attachShader(program, this.compile(gl.VERTEX_SHADER, vertex));
    gl.attachShader(program, this.compile(gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(`program link failed: ${gl.getProgramInfoLog(program)}`);
    }
    return program;
  }
  /**
   * Declares one more user of `page`. The upload itself stays lazy (the first
   * flush that binds the page does it) — this only counts, so that the last
   * release() can free the texture instead of the module holding it forever.
   * Callers retain once per page and hand the same page back exactly once;
   * DomRenderer and CanvasRenderer each keep that ledger and settle it in dispose().
   */
  retain(page) {
    const entry = this.textures.get(page);
    if (entry) entry.users++;
    else this.textures.set(page, { texture: null, users: 1, pma: false });
  }
  /**
   * Gives back one retain(). The GL texture goes when the last user of the
   * page is gone; a later job for the same page simply uploads it again. A
   * page the cache does not know (a release after a context loss dropped
   * everything, or a double dispose) is a no-op, so this is safe to call
   * unconditionally.
   */
  release(page) {
    const entry = this.textures.get(page);
    if (!entry) return;
    if (--entry.users > 0) return;
    this.textures.delete(page);
    if (!entry.texture) return;
    if (!this.lost && !this.gl.isContextLost()) this.gl.deleteTexture(entry.texture);
    this.liveTextureCount--;
  }
  /**
   * Context loss invalidates every texture handle at once. Drop the cache and
   * the count instead of carrying dead handles (deleting them is pointless —
   * the GPU side is already gone) and let the next frames re-upload if the
   * caller keeps drawing; the renderer meanwhile falls back to canvas2d.
   */
  markLost() {
    this.lost = true;
    this.vertexCapacityBytes = 0;
    this.textures = /* @__PURE__ */ new WeakMap();
    this.liveTextureCount = 0;
  }
  compile(type, source) {
    const gl = this.gl;
    const shader = gl.createShader(type);
    if (!shader) throw new Error("createShader failed");
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(`shader compile failed: ${gl.getShaderInfoLog(shader)}`);
    }
    return shader;
  }
  /**
   * The page's GL texture, uploaded on demand.
   *
   * `pma` is a property of the page's *pixels*, so one image cannot honestly be
   * both: two atlases naming the same image with different `pma:` lines are not
   * a mixed page, one of them is simply wrong about the file. The cache is keyed
   * by the image, so rather than trusting that, a flag that disagrees with the
   * live upload re-uploads under the new one — the pathological case stays
   * correct (at the price of re-uploading while it lasts) instead of silently
   * drawing one of the two atlases wrong.
   */
  textureFor(page, pma) {
    let entry = this.textures.get(page);
    if (entry?.texture) {
      if (entry.pma === pma) return entry.texture;
      this.gl.deleteTexture(entry.texture);
      entry.texture = null;
      this.liveTextureCount--;
    }
    const gl = this.gl;
    const texture = gl.createTexture();
    if (!texture) throw new Error("createTexture failed");
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pma ? 0 : 1);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, page);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (!entry) {
      entry = { texture: null, users: 0, pma };
      this.textures.set(page, entry);
    }
    entry.pma = pma;
    entry.texture = texture;
    this.liveTextureCount++;
    return texture;
  }
}
let shared;
function getMeshGlBlitter() {
  if (shared === void 0) {
    try {
      shared = new MeshGlBlitter();
    } catch {
      shared = null;
    }
  }
  return shared && !shared.lost ? shared : null;
}
function meshGlUnavailableReason() {
  return shared?.lost ? "context-lost" : "creation-failed";
}
function defaultMeshSourceRect(userAgent = typeof navigator === "object" ? navigator.userAgent : "") {
  const linuxWebKit = /AppleWebKit/.test(userAgent) && /Linux|X11/.test(userAgent) && !/Android|Chrome|Chromium|CriOS|Edg/.test(userAgent);
  return linuxWebKit ? "triangle" : "page";
}
const regionVertices = new Float32Array(8);
const SVG_NS = "http://www.w3.org/2000/svg";
let tintFilterSeq = 0;
const MITRE_LIMIT = 4;
const offsetCorners = new Float64Array(6);
function offsetTriangle(x0, y0, x1, y1, x2, y2, amount) {
  const out = offsetCorners;
  out[0] = x0;
  out[1] = y0;
  out[2] = x1;
  out[3] = y1;
  out[4] = x2;
  out[5] = y2;
  const area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
  if (amount === 0 || area === 0) return out;
  const sign = area > 0 ? 1 : -1;
  let len = Math.hypot(x1 - x0, y1 - y0);
  const n0x = (y1 - y0) / len * sign, n0y = -(x1 - x0) / len * sign;
  len = Math.hypot(x2 - x1, y2 - y1);
  const n1x = (y2 - y1) / len * sign, n1y = -(x2 - x1) / len * sign;
  len = Math.hypot(x0 - x2, y0 - y2);
  const n2x = (y0 - y2) / len * sign, n2y = -(x0 - x2) / len * sign;
  offsetCorner(out, 0, n2x, n2y, n0x, n0y, amount);
  offsetCorner(out, 2, n0x, n0y, n1x, n1y, amount);
  offsetCorner(out, 4, n1x, n1y, n2x, n2y, amount);
  return out;
}
function offsetCorner(out, i, ax, ay, bx, by, amount) {
  const k = amount / (1 + ax * bx + ay * by);
  let dx = (ax + bx) * k, dy = (ay + by) * k;
  const reach = Math.hypot(dx, dy);
  const limit = MITRE_LIMIT * amount;
  if (reach > limit) {
    dx *= limit / reach;
    dy *= limit / reach;
  }
  out[i] += dx;
  out[i + 1] += dy;
}
function clipCoord(v) {
  return `${clipNum(v)}px`;
}
function clipNum(v) {
  return Math.round(v * 1e3) / 1e3;
}
const CLIP_COORD_LIMIT = 1e9;
function float32HalfUlp(value) {
  if (!Number.isFinite(value)) return 0;
  return 2 ** (Math.max(-149, Math.floor(Math.log2(Math.abs(value))) - 23) - 1);
}
function sameMeshCoordinate(relative, cached, world, offset) {
  if (relative === cached) return true;
  if (offset === 0) return false;
  const tolerance = float32HalfUlp(world);
  const residual = Math.abs(relative - cached);
  return residual < 0.5 && residual <= tolerance;
}
const BLEND_CSS = {
  Normal: "",
  Additive: "plus-lighter",
  Multiply: "multiply",
  Screen: "screen"
};
class DomRenderer {
  /**
   * @param root Positioned element (e.g. position:absolute) that becomes the
   *   skeleton origin. The renderer only appends slot elements to it — layout
   *   and scaling of the root belong to the caller.
   * @param regionImages Unpacked per-region bitmaps (for the rigid tier),
   *   keyed by region name — `PosedRegion.region`.
   * @param atlasRegions Optional page-backed rigid sources, from createAtlasRegions
   *   or ModelAssets.atlasRegions. A matching entry takes precedence over regionImages.
   * @param pages Page images (for the mesh tier), keyed by page name —
   *   `PosedMesh.page`. Read on every mesh draw, so a caller may fill it after
   *   construction.
   */
  constructor(root, regionImages, pages = /* @__PURE__ */ new Map(), atlasRegions = /* @__PURE__ */ new Map()) {
    this.root = root;
    this.regionImages = regionImages;
    this.pages = pages;
    this.atlasRegions = atlasRegions;
  }
  /**
   * Apply the clips the frame carries (default). Each element drawn inside a
   * clip gets a CSS `clip-path` in its own local frame — an element-level
   * feature, so both mesh backends see exactly the same thing and neither
   * raster path knows clipping exists.
   *
   * Which slots a clip covers is the frame's, decided by the adapter on the
   * runtime's semantics (`clipCover` in posedFrame.ts: one clip in force at a
   * time, a second one met while one is in force ignored, a clip covering the
   * slots after its own through its end slot inclusive, an end slot that is
   * the clip's own slot — or one already passed — never ending it). A clip
   * that covers every slot of the frame is the whole-skeleton clip, and it
   * takes a fast path: one `clip-path` on the root instead of one per element.
   * The root is the caller's element, so its inline `clip-path` is borrowed —
   * saved on the first write and restored when the clip stops covering the
   * frame, when `clipping` goes false, and by `dispose()`.
   *
   * False restores the pre-0.6 behaviour: clips are counted in clipSkipCount
   * and nothing is clipped, with any clip-path this renderer wrote removed.
   */
  clipping = true;
  /** Clips applied last frame — distinct clip polygons over the drawn slots. */
  clipCount = 0;
  /** Atlas rigid canvases rasterized in the last frame; never includes meshes. */
  rigidRasterCount = 0;
  /**
   * Clips in the frame NOT applied last frame: `clipping` is false, or the
   * polygon has fewer than three points. A clip the runtime itself ignores (a
   * second one met while one is in force, one on an inactive bone) never
   * reaches the frame, so it is not counted here.
   */
  clipSkipCount = 0;
  /**
   * `clip-path` style writes performed last frame, across slot elements and
   * the root, clears included. A static polygon over static elements settles
   * at zero: every clip-path is cached per element exactly as `transform` is.
   */
  clipWriteCount = 0;
  /** Mesh canvases rasterized last frame. */
  meshCount = 0;
  /** Mesh canvases that reused their previous raster last frame. */
  meshReuseCount = 0;
  /**
   * Mesh canvas backing stores (re)allocated last frame. Should drop to zero
   * once an animation reaches its steady state; a persistent nonzero value
   * means GPU surfaces are being recreated per frame (a Safari killer).
   */
  canvasReallocCount = 0;
  /** Triangles rasterized last frame. */
  triangleCount = 0;
  /**
   * How far (canvas px) each edge of a triangle's clip polygon is moved
   * outward along its normal. Closes the antialiased-clip cracks between
   * adjacent triangles, through which the background shows (#104); set to 0
   * to see them.
   */
  triangleExpand = 0.5;
  /**
   * What the canvas2d mesh backend draws each triangle from (`MeshSourceRect`):
   * by default the sub-rect on Linux WebKit and the whole page elsewhere.
   * Re-rasters every mesh once when changed.
   */
  meshSourceRect = defaultMeshSourceRect();
  /**
   * Mesh-canvas backing-store pixels per CSS pixel. Defaults to the device
   * pixel ratio. If the caller scales the root element, fold that scale in
   * (e.g. devicePixelRatio * rootScale) so the raster matches the on-screen
   * resolution instead of over- or under-sampling — syncPixelRatio() measures
   * that scale and folds it in for you.
   */
  pixelRatio = typeof devicePixelRatio === "number" ? devicePixelRatio : 1;
  /**
   * Rasterizer for the mesh (deform) tier. 'canvas2d' maps each triangle
   * with clip+transform+drawImage directly on the per-part canvas. 'webgl'
   * (default) rasterizes every dirty mesh into one shared offscreen WebGL
   * canvas and rect-blits each mesh back onto its per-part canvas — the DOM
   * structure and all element-level behavior (z-index interleave, tint
   * filter, mix-blend-mode, dirty-skip) are identical, only the raster step
   * changes. Motivation: Safari antialiases canvas2d clip paths, so the
   * per-triangle clip mapping pays a per-triangle AA-mask cost in the GPU
   * process that rAF-limits heavy scenes; GL rasterizes shared edges
   * seamlessly (no clip, no crack overdraw) and the blit is an unclipped
   * rect copy. Falls back to 'canvas2d' when WebGL is unavailable or the
   * shared context is lost — see meshBackendActive. The default since 1.9
   * (#109); before it, 'canvas2d'. Set 'canvas2d' to keep the 2d raster.
   */
  meshBackend = "webgl";
  /** Backend that actually rasterized the mesh tier during the last render(). */
  meshBackendActive = "webgl";
  /** Why the last render selected canvas2d for meshes. Null before rendering or when WebGL was selected. */
  meshBackendFallbackReason = null;
  views = /* @__PURE__ */ new Map();
  /** Counts render() calls: the stamp a view drawn this frame carries (`SlotView.drawnIn`). */
  frameNumber = 0;
  pendingJobs = [];
  pendingViews = [];
  /**
   * Atlas page images this renderer has retained from the shared blitter,
   * one retain each. Allocated on the first webgl mesh job, so a renderer
   * that never leaves canvas2d holds nothing and gives nothing back.
   */
  glPages = null;
  /**
   * World vertices copied out of the frame. Float32, as the rigid and mesh
   * paths have always read them: the raster, the dirty signature and the
   * clip-path quantization below are calibrated on single-precision
   * coordinates, and the frame's doubles are rounded here once rather than
   * changing what those paths see.
   */
  scratchVertices = new Float32Array(256);
  tintDefs = null;
  /** The clip whose polygon is loaded in `clipPolygon`, if any. */
  clipActive = null;
  /** The clips counted so far this frame, applied or skipped — one count each. */
  clipsSeen = /* @__PURE__ */ new Set();
  clipInverse = false;
  /** True while the active clip is served by one clip-path on the root. */
  clipOnRoot = false;
  /** The active clip polygon in CSS space (Y already negated), flat x,y. */
  clipPolygon = new Float64Array(0);
  clipPolygonLength = 0;
  /**
   * The root's inline `clip-path` before this renderer borrowed it; null means
   * not borrowed. The root belongs to the caller, so the fast path gives back
   * exactly the string it found.
   */
  rootClipSaved = null;
  /** Last clip-path string written to the root, to skip no-op style writes. */
  rootClipWritten = "";
  /**
   * Backing-store pixels currently allocated across the mesh canvases
   * (Σ width × height). Computed on demand from the views — nothing is
   * tracked per frame — so reading it is cheap but not free; the demo reads it
   * with the other counters, twice a second.
   *
   * This is the quantity `pixelRatio` moves quadratically, and the one that
   * makes an oversampling stage visible before the frame rate does: a root
   * scaled down by CSS without that scale folded into `pixelRatio` holds
   * 1/scale² of the backing it needs. Hidden slots are included — their
   * canvases keep their allocation.
   */
  get meshBackingPixels() {
    let total = 0;
    for (const view of this.views.values()) {
      if (view.kind === "canvas") total += view.canvasW * view.canvasH;
    }
    return total;
  }
  /**
   * Re-derives `pixelRatio` from the root's effective on-screen scale, so the
   * mesh tier rasters at the resolution the screen actually shows.
   *
   * Mesh canvases are sized in the root's own coordinates, and a CSS transform
   * anywhere above the root — the natural way to build a pan/zoom stage is
   * `transform: scale(zoom)` on an ancestor — rescales them on screen without
   * the renderer seeing it. At zoom z the raster is then oversampled by 1/z per
   * axis, 1/z² in backing pixels: GPU memory and fill rate, not correctness.
   * This folds the measured scale in, `devicePixelRatio × scale`.
   *
   * One layout read per call. The root itself is usually 0×0 (slot elements are
   * absolutely positioned and posed by transforms), so there is no box to
   * measure: a hidden 100×100 px child is appended, measured once with
   * getBoundingClientRect(), and removed again — nothing of it is left behind.
   * It cannot disturb the slot elements either: they interleave by z-index,
   * which applyCommon() writes explicitly on every visible one, so DOM order is
   * not what orders them; and the probe is `visibility: hidden` and gone before
   * anything can paint.
   *
   * The scale is the larger axis of the measured box. An ancestor rotation
   * inflates that axis-aligned box, so the ratio errs high — the safe side:
   * oversampling costs pixels, undersampling costs picture.
   *
   * A move smaller than 0.1% (see PIXEL_RATIO_DEADBAND) changes nothing, and a
   * root that is not laid out (a `display: none` ancestor — the probe measures
   * 0) changes nothing either. Both matter because writing `pixelRatio`
   * reallocates every mesh canvas on the next frame.
   *
   * The renderer never calls this itself. It is a forced synchronous layout,
   * which has no business in a render path — and there is no per-frame layout
   * read anywhere in this class. Call it when a zoom or a layout settles: after
   * a wheel/pinch gesture ends, on a debounced resize, not during the drag.
   *
   * @returns the pixel ratio now in effect (the current one if nothing moved).
   */
  syncPixelRatio() {
    this.pixelRatio = syncedPixelRatio(this.root, this.pixelRatio);
    return this.pixelRatio;
  }
  /**
   * Draws one frame. Slots the frame does not carry — no attachment, a
   * clipping attachment, an inactive bone, a kind the DOM tier does not draw —
   * are hidden, their elements kept for when they draw again.
   */
  render(input) {
    const frame2 = renderFrameOf(input);
    this.clipCount = 0;
    this.rigidRasterCount = 0;
    this.clipSkipCount = 0;
    this.clipWriteCount = 0;
    this.meshCount = 0;
    this.meshReuseCount = 0;
    this.canvasReallocCount = 0;
    this.triangleCount = 0;
    this.clipActive = null;
    this.clipInverse = false;
    this.clipOnRoot = false;
    this.clipsSeen.clear();
    const stamp = ++this.frameNumber;
    const blitter = this.meshBackend === "webgl" ? getMeshGlBlitter() : null;
    this.meshBackendActive = blitter ? "webgl" : "canvas2d";
    this.meshBackendFallbackReason = blitter ? null : this.meshBackend === "webgl" ? meshGlUnavailableReason() : "not-requested";
    const order = frame2.order;
    const first = order.length > 0 ? order[0].clip : void 0;
    if (first && !first.inverse && this.clipping && first.polygon.length >= 6) {
      let whole2 = true;
      for (let i = 1, n = order.length; i < n && whole2; i++) whole2 = order[i].clip === first;
      if (whole2) {
        this.useClip(first);
        this.clipOnRoot = true;
        this.writeRootClip(this.rootClipPath());
      }
    }
    for (let i = 0, n = order.length; i < n; i++) {
      const slot = order[i];
      if (!this.clipOnRoot) this.useClip(slot.clip);
      const drawn = slot.kind === "region" ? this.renderRegion(slot) : this.renderMesh(slot);
      if (drawn) drawn.drawnIn = stamp;
    }
    for (const view of this.views.values()) if (view.drawnIn !== stamp) this.hide(view);
    if (!this.clipOnRoot) this.releaseRootClip();
    if (this.pendingJobs.length) {
      const reason = blitter ? blitter.flush(this.pendingJobs) : this.meshBackendFallbackReason;
      if (reason !== null) {
        this.meshBackendActive = "canvas2d";
        this.meshBackendFallbackReason = reason;
        for (let i = 0; i < this.pendingJobs.length; i++) {
          const job = this.pendingJobs[i];
          this.pendingViews[i].meshBackendDrawn = "canvas2d";
          this.rasterizeMesh2d(
            job.canvas,
            // The 2d path wants straight alpha where the upload wanted it
            // premultiplied; the derivation is cached, so this costs a lookup.
            straightAlphaSource(job.page, job.pma),
            job.vertices,
            job.uvs,
            job.triangles,
            job.ratio
          );
        }
      }
      this.pendingJobs.length = 0;
      this.pendingViews.length = 0;
    }
  }
  /**
   * Removes every element this renderer added to the root (slot elements and
   * the tint filter defs), restores the root's own inline `clip-path` if the
   * whole-skeleton clip path borrowed it, and hands the atlas pages it
   * uploaded back to the shared GL blitter — the one resource here that outlives the instance, so
   * the one that has to be given back explicitly (GPU memory, and no garbage
   * collector feels pressure from it). The pages are reference-counted there:
   * a page another live renderer still draws stays uploaded, and the texture
   * is deleted only when the last user of it is disposed.
   *
   * The region bitmaps are deliberately untouched: the map is the caller's,
   * and one map is normally shared by many renderers (disposing one instance
   * must not blind the others). Free the unpacked blob URLs with
   * revokeRegions() once no renderer needs them.
   *
   * Idempotent: the retained-page ledger is cleared here, so a second call
   * releases nothing a second time.
   */
  dispose() {
    this.releaseRootClip();
    for (const view of this.views.values()) view.el.remove();
    this.views.clear();
    this.tintDefs?.remove();
    this.tintDefs = null;
    if (this.glPages) {
      const blitter = getMeshGlBlitter();
      if (blitter) for (const page of this.glPages) blitter.release(page);
      this.glPages = null;
    }
  }
  // --- rigid tier -----------------------------------------------------------
  renderRegion(slot) {
    const atlas = this.atlasRegions.get(slot.region);
    const regionImage = atlas ? atlas.region : this.regionImages.get(slot.region);
    if (!regionImage) return null;
    const view = this.view(slot.slot, atlas ? "region-canvas" : "image");
    const corners = slot.corners;
    for (let v = 0; v < 8; v++) regionVertices[v] = corners[v];
    const blx = regionVertices[0], bly = -regionVertices[1];
    const ulx = regionVertices[2], uly = -regionVertices[3];
    const urx = regionVertices[4], ury = -regionVertices[5];
    const w = regionImage.width;
    const h = regionImage.height;
    const a = (urx - ulx) / w;
    const b = (ury - uly) / w;
    const c = (blx - ulx) / h;
    const d = (bly - uly) / h;
    const effective = this.pixelRatio * Math.max(Math.hypot(a, b), Math.hypot(c, d));
    const band = effective > 0 && effective < 1 ? 1.25 ** Math.ceil(Math.log(effective) / Math.log(1.25)) : 1;
    if (view.regionName !== slot.region || atlas && view.regionRatio !== band) {
      view.regionName = slot.region;
      view.regionRatio = band;
      if (atlas) {
        drawAtlasRegion(view.el, atlas, band < 1 ? band : void 0);
        view.el.style.width = `${w}px`;
        view.el.style.height = `${h}px`;
        this.rigidRasterCount++;
      } else {
        const img = view.el;
        img.src = this.regionImages.get(slot.region).url;
        img.width = w;
        img.height = h;
      }
    }
    this.setTransform(view, `matrix(${a},${b},${c},${d},${ulx},${uly})`);
    this.applyClip(view, a, b, c, d, ulx, uly, w, h);
    this.applyCommon(view, slot);
    return view;
  }
  // --- deform tier ----------------------------------------------------------
  renderMesh(slot) {
    const sequenceIndex = slot.sequence;
    const page = this.pages.get(slot.page);
    if (!page) return null;
    const pma = slot.pma;
    const source = slot.vertices;
    const count = source.length;
    if (this.scratchVertices.length < count) this.scratchVertices = new Float32Array(count);
    const vertices = this.scratchVertices;
    for (let v = 0; v < count; v++) vertices[v] = source[v];
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (let v = 0; v < count; v += 2) {
      const x = vertices[v];
      const y = -vertices[v + 1];
      vertices[v + 1] = y;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const pad = 1;
    minX = Math.floor(minX) - pad;
    minY = Math.floor(minY) - pad;
    const w = Math.ceil(maxX) + pad - minX;
    const h = Math.ceil(maxY) + pad - minY;
    if (w <= 0 || h <= 0) return null;
    const view = this.view(slot.slot, "canvas");
    const canvas = view.el;
    const ratio = this.pixelRatio;
    const uvs = slot.uvs;
    const triangles = slot.triangles;
    let dirty = view.meshUvs !== uvs || view.meshTriangles !== triangles || view.meshPage !== page || view.meshSequenceIndex !== sequenceIndex || view.meshExpand !== this.triangleExpand || view.meshSourceRect !== this.meshSourceRect || view.meshVertexCount !== count || view.meshBackendDrawn !== this.meshBackendActive;
    const needW = Math.max(1, Math.round(w * ratio));
    const needH = Math.max(1, Math.round(h * ratio));
    const ratioChanged = view.meshRatio !== ratio;
    if (needW > view.canvasW || needH > view.canvasH || ratioChanged) {
      const step = 32;
      const floorW = ratioChanged ? 0 : view.canvasW;
      const floorH = ratioChanged ? 0 : view.canvasH;
      view.canvasW = Math.ceil(Math.max(needW * 1.25, floorW) / step) * step;
      view.canvasH = Math.ceil(Math.max(needH * 1.25, floorH) / step) * step;
      view.meshRatio = ratio;
      canvas.width = view.canvasW;
      canvas.height = view.canvasH;
      canvas.style.width = `${view.canvasW / ratio}px`;
      canvas.style.height = `${view.canvasH / ratio}px`;
      this.canvasReallocCount++;
      dirty = true;
    }
    if (view.meshVertices.length < count) {
      view.meshVertices = new Float64Array(count);
      dirty = true;
    }
    const rel = view.meshVertices;
    if (!dirty) {
      const offsetX = minX - view.meshOriginX;
      const offsetY = minY - view.meshOriginY;
      for (let v = 0; v < count && !dirty; v += 2) {
        dirty = !sameMeshCoordinate(vertices[v] - minX, rel[v], vertices[v], offsetX) || !sameMeshCoordinate(vertices[v + 1] - minY, rel[v + 1], vertices[v + 1], offsetY);
      }
    }
    this.setTransform(view, `translate(${minX}px,${minY}px)`);
    this.applyClip(view, 1, 0, 0, 1, minX, minY, view.canvasW / ratio, view.canvasH / ratio);
    if (!dirty) {
      this.meshReuseCount++;
    } else {
      for (let v = 0; v < count; v += 2) {
        rel[v] = vertices[v] - minX;
        rel[v + 1] = vertices[v + 1] - minY;
      }
      view.meshOriginX = minX;
      view.meshOriginY = minY;
      view.meshUvs = uvs;
      view.meshTriangles = triangles;
      view.meshPage = page;
      view.meshSequenceIndex = sequenceIndex;
      view.meshExpand = this.triangleExpand;
      view.meshSourceRect = this.meshSourceRect;
      view.meshVertexCount = count;
      view.meshBackendDrawn = this.meshBackendActive;
      if (this.meshBackendActive === "webgl") {
        this.pendingJobs.push({
          canvas,
          page,
          pma,
          vertices: rel,
          uvs,
          triangles,
          ratio,
          width: Math.min(view.canvasW, Math.ceil(w * ratio)),
          height: Math.min(view.canvasH, Math.ceil(h * ratio))
        });
        this.pendingViews.push(view);
        this.retainPage(page);
      } else {
        this.rasterizeMesh2d(canvas, straightAlphaSource(page, pma), rel, uvs, triangles, ratio);
      }
      this.meshCount++;
      this.triangleCount += triangles.length / 3;
    }
    this.applyCommon(view, slot);
    return view;
  }
  /**
   * Declares this renderer a user of `page` with the shared blitter, once per
   * page — the counterpart of the release in dispose(). The set is this
   * renderer's own ledger, so sharing one page across renderers works by
   * counting rather than by guessing. On the render path this costs one
   * Set.has per queued mesh job and allocates nothing after the first page.
   */
  retainPage(page) {
    const pages = this.glPages ??= /* @__PURE__ */ new Set();
    if (pages.has(page)) return;
    const blitter = getMeshGlBlitter();
    if (!blitter) return;
    pages.add(page);
    blitter.retain(page);
  }
  /** The canvas2d raster path: clear the backing, map each triangle. */
  rasterizeMesh2d(canvas, page, vertices, uvs, triangles, ratio) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const uw = page.width;
    const uh = page.height;
    triangles = triangleReadSource(triangles);
    for (let t = 0; t < triangles.length; t += 3) {
      const i0 = triangles[t] * 2;
      const i1 = triangles[t + 1] * 2;
      const i2 = triangles[t + 2] * 2;
      this.drawTriangle(
        ctx,
        page,
        vertices[i0],
        vertices[i0 + 1],
        uvs[i0] * uw,
        uvs[i0 + 1] * uh,
        vertices[i1],
        vertices[i1 + 1],
        uvs[i1] * uw,
        uvs[i1 + 1] * uh,
        vertices[i2],
        vertices[i2 + 1],
        uvs[i2] * uw,
        uvs[i2 + 1] * uh
      );
    }
  }
  /**
   * Standard canvas triangle texture mapping (same math as the official
   * spine-canvas renderer): derive the affine that sends the triangle's
   * texture-space corners to its screen-space corners, clip, draw the page —
   * but only the part of the page this triangle can show (see below).
   *
   * The clip polygon is expanded outward from the centroid by a fraction of
   * a pixel. Browsers that antialias clip paths (Safari) otherwise leave
   * hairline cracks between adjacent triangles; the expanded clips overlap
   * into the neighbouring triangle, and since the texture is continuous
   * across the shared edge the overlap draws the same pixels — cracks close
   * with no visible cost. The texture-mapping affine itself stays exact.
   *
   * ## Why a source sub-rect instead of the whole page
   *
   * The draw is a 9-argument `drawImage` whose source rect covers exactly what
   * the clip can reveal, placed at the same texture-space position, so the
   * mapping is identical to drawing the whole page — the same affine, the same
   * texels, only fewer of them offered to the rasterizer.
   *
   * That is not an optimization. Linux WebKit — the software rasterizer, the
   * only engine this has been observed on; Chromium and macOS WebKit never show
   * it — garbles individual triangles when the whole page is drawn under a
   * steep per-triangle affine: read off the parity dump, head/goggles/foot
   * triangles land with displaced texture while the webgl capture of the same
   * pose stays clean. Switching this one call to a source sub-rect — the only
   * variable changed — took that platform's bad-pixel counts from 1042 to 2
   * (hoverboard), 231 to 4 (portal) and 803 to 3 (walk + tint), and left every
   * Chromium capture byte-identical. [measured on the ubuntu CI runner through
   * PARITY_DUMP: first with a fixed 2-texel pad (run 35209262693), then with
   * the derived rect below — the same counts (run 35213286993).] WHY that
   * rasterizer garbles the whole-page form is not identified; steep affines
   * making whole-page coordinates large is a suspicion, not a measurement. The
   * sub-rect sidesteps it. (Moving `clip()` before `transform()` was tried as a
   * separate one-variable experiment: every number came back identical, so the
   * clip path is not the cause.)
   *
   * ## How the sub-rect is derived
   *
   * It must provably cover everything the clip can reveal, which is the
   * *expanded* polygon, not the triangle. So each clip corner's canvas-space
   * displacement is pushed back through the inverse of the 2×2 affine into
   * texture space, the bounding box is taken over the displaced corners, one
   * texel of bilinear support is added, and the result is floor/ceil'd to texel
   * boundaries (so the sub-rect itself resamples nothing) and clamped to the
   * page. A fixed pad would not do: the texture-space reach of the expansion is
   * `triangleExpand` times the local texels-per-canvas-unit (up to
   * `MITRE_LIMIT` times that at a sharp corner), which on the demo's own meshes
   * ranged from ~0.26 texels on a typical triangle to ~8.6 on a foreshortened
   * one. Under-padding lets the rim of the overdraw sample
   * nothing, which brings back the very seams the overdraw exists to close.
   *
   * No half-texel offset is applied to the incoming u/v: the `(i + 0.5) / size`
   * texel-centre convention belongs to *sampling* (landing inside the intended
   * texel instead of on a filter boundary). This solves for the affine that
   * sends three source corners to three destination corners; the rasterizer
   * then samples continuously along that map. Biasing all three corners by
   * half a texel would translate the texture against the geometry — the very
   * class of offset the `uv * size` addressing removes.
   */
  drawTriangle(ctx, img, x0, y0, u0, v0, x1, y1, u1, v1, x2, y2, u2, v2) {
    drawTexturedTriangle(ctx, img, this.triangleExpand, this.meshSourceRect, x0, y0, u0, v0, x1, y1, u1, v1, x2, y2, u2, v2);
  }
  // --- clipping tier ---------------------------------------------------------
  /**
   * Makes `clip` the clip in force for the slot about to be drawn, loading its
   * polygon when it is not the one already loaded. Each clip object is counted
   * once per frame — in clipCount when applied, in clipSkipCount when
   * `clipping` is off or the polygon has fewer than three points (no clip is
   * in force then, so the slot draws unclipped, as the runtime would).
   *
   * The polygon is the poser's world-space one, and the only things done to it
   * here are the single-precision read the vertex paths share and the Y
   * negation the rest of the renderer already applies. It is NOT convexified
   * or triangulated the way the CPU clipper does — CSS `polygon()` takes a
   * concave polygon directly, so the decomposition that exists to feed a
   * triangle rasterizer has no job here.
   */
  useClip(clip) {
    if (!clip) {
      this.clipActive = null;
      return;
    }
    if (clip === this.clipActive) return;
    const count = clip.polygon.length;
    const counted = this.clipsSeen.has(clip);
    if (!this.clipping || count < 6) {
      if (!counted) {
        this.clipsSeen.add(clip);
        this.clipSkipCount++;
      }
      this.clipActive = null;
      return;
    }
    if (!counted) {
      this.clipsSeen.add(clip);
      this.clipCount++;
    }
    const polygon = clip.polygon;
    if (this.scratchVertices.length < count) this.scratchVertices = new Float32Array(count);
    const world = this.scratchVertices;
    for (let v = 0; v < count; v++) world[v] = polygon[v];
    if (this.clipPolygon.length < count) this.clipPolygon = new Float64Array(count);
    const poly = this.clipPolygon;
    for (let v = 0; v < count; v += 2) {
      poly[v] = world[v];
      poly[v + 1] = -world[v + 1];
    }
    this.clipPolygonLength = count;
    this.clipActive = clip;
    this.clipInverse = clip.inverse;
  }
  /**
   * Writes (or clears) this element's clip-path. `a…f` is the element's own
   * CSS transform, and the world polygon is carried through its INVERSE:
   * clip-path is resolved in the element's local frame and then transformed
   * along with the element, so the polygon has to arrive there already.
   *
   * `transform-origin` is `0 0` on every slot element (see view()), so the
   * matrix maps local (0,0) to (e,f) with no origin term to undo, and
   * `left/top: 0` puts the border box — clip-path's reference box — on that
   * same local origin.
   */
  applyClip(view, a, b, c, d, e, f, boxW, boxH) {
    if (!this.clipActive || this.clipOnRoot) {
      this.setClipPath(view, "");
      return;
    }
    const det = a * d - b * c;
    if (det === 0) return;
    const inv = 1 / det;
    const poly = this.clipPolygon;
    const n = this.clipPolygonLength;
    const inverse = this.clipInverse;
    let s = inverse ? `path(evenodd,'M0 0H${clipNum(boxW)}V${clipNum(boxH)}H0Z` : "polygon(";
    for (let v = 0; v < n; v += 2) {
      const dx = poly[v] - e;
      const dy = poly[v + 1] - f;
      const lx = (d * dx - c * dy) * inv;
      const ly = (a * dy - b * dx) * inv;
      if (!(Math.abs(lx) <= CLIP_COORD_LIMIT) || !(Math.abs(ly) <= CLIP_COORD_LIMIT)) return;
      if (inverse) {
        s += `${v > 0 ? "L" : "M"}${clipNum(lx)} ${clipNum(ly)}`;
      } else {
        s += `${v > 0 ? "," : ""}${clipCoord(lx)} ${clipCoord(ly)}`;
      }
    }
    this.setClipPath(view, inverse ? `${s}Z')` : `${s})`);
  }
  setClipPath(view, clipPath) {
    if (view.clipPath === clipPath) return;
    view.clipPath = clipPath;
    view.el.style.clipPath = clipPath;
    this.clipWriteCount++;
  }
  /** The active polygon in the root's own frame — no element transform. */
  rootClipPath() {
    const poly = this.clipPolygon;
    let s = "polygon(";
    for (let v = 0, n = this.clipPolygonLength; v < n; v += 2) {
      if (v > 0) s += ",";
      s += `${clipCoord(poly[v])} ${clipCoord(poly[v + 1])}`;
    }
    return `${s})`;
  }
  writeRootClip(clipPath) {
    if (this.rootClipSaved === null) this.rootClipSaved = this.root.style.clipPath;
    if (this.rootClipWritten === clipPath) return;
    this.rootClipWritten = clipPath;
    this.root.style.clipPath = clipPath;
    this.clipWriteCount++;
  }
  releaseRootClip() {
    if (this.rootClipSaved === null) return;
    this.root.style.clipPath = this.rootClipSaved;
    this.rootClipSaved = null;
    this.rootClipWritten = "";
    this.clipWriteCount++;
  }
  // --- shared plumbing -------------------------------------------------------
  setTransform(view, transform) {
    if (view.transform !== transform) {
      view.transform = transform;
      view.el.style.transform = transform;
    }
  }
  applyCommon(view, slot) {
    const zIndex = slot.z;
    const tint = slot.tint;
    if (view.zIndex !== zIndex) {
      view.zIndex = zIndex;
      view.el.style.zIndex = String(zIndex);
    }
    const alpha = tint[3];
    if (view.opacity !== alpha) {
      view.opacity = alpha;
      view.el.style.opacity = alpha === 1 ? "" : String(alpha);
    }
    const r = tint[0];
    const g = tint[1];
    const b = tint[2];
    if (view.tintR !== r || view.tintG !== g || view.tintB !== b) {
      view.tintR = r;
      view.tintG = g;
      view.tintB = b;
      if (r === 1 && g === 1 && b === 1) {
        view.el.style.filter = "";
      } else {
        this.tintMatrixFor(view).setAttribute(
          "values",
          `${r} 0 0 0 0 0 ${g} 0 0 0 0 0 ${b} 0 0 0 0 0 1 0`
        );
        view.el.style.filter = `url(#${view.tintId})`;
      }
    }
    const blendMode = slot.blend;
    if (view.blendMode !== blendMode) {
      view.blendMode = blendMode;
      view.el.style.mixBlendMode = BLEND_CSS[blendMode];
    }
    if (!view.visible) {
      view.visible = true;
      view.el.style.display = "";
    }
  }
  tintMatrixFor(view) {
    if (view.tintMatrix) return view.tintMatrix;
    if (!this.tintDefs) {
      const svg = document.createElementNS(SVG_NS, "svg");
      svg.setAttribute("width", "0");
      svg.setAttribute("height", "0");
      svg.style.position = "absolute";
      this.root.appendChild(svg);
      this.tintDefs = svg;
    }
    const filter = document.createElementNS(SVG_NS, "filter");
    view.tintId = `rig-play-tint-${tintFilterSeq++}`;
    filter.setAttribute("id", view.tintId);
    filter.setAttribute("color-interpolation-filters", "sRGB");
    const matrix = document.createElementNS(SVG_NS, "feColorMatrix");
    matrix.setAttribute("in", "SourceGraphic");
    matrix.setAttribute("type", "matrix");
    filter.appendChild(matrix);
    this.tintDefs.appendChild(filter);
    view.tintMatrix = matrix;
    return matrix;
  }
  view(slot, kind) {
    let view = this.views.get(slot);
    if (view && view.kind !== kind) {
      view.el.remove();
      view.tintMatrix?.parentElement?.remove();
      view = void 0;
    }
    if (!view) {
      const el = kind === "image" ? document.createElement("img") : document.createElement("canvas");
      if (el instanceof HTMLImageElement) el.draggable = false;
      el.style.position = "absolute";
      el.style.left = "0";
      el.style.top = "0";
      el.style.transformOrigin = "0 0";
      el.style.pointerEvents = "none";
      el.style.userSelect = "none";
      el.style.display = "none";
      view = {
        kind,
        el,
        regionName: "",
        regionRatio: -1,
        visible: false,
        zIndex: -1,
        opacity: 1,
        blendMode: "Normal",
        transform: "",
        clipPath: "",
        tintR: 1,
        tintG: 1,
        tintB: 1,
        tintId: "",
        tintMatrix: null,
        canvasW: 0,
        canvasH: 0,
        meshRatio: -1,
        meshUvs: null,
        meshTriangles: null,
        meshPage: null,
        meshSequenceIndex: -1,
        meshExpand: -1,
        meshSourceRect: "",
        meshVertexCount: -1,
        meshBackendDrawn: "",
        meshVertices: new Float64Array(0),
        meshOriginX: 0,
        meshOriginY: 0,
        drawnIn: 0
      };
      this.views.set(slot, view);
      this.root.appendChild(el);
    }
    return view;
  }
  hide(view) {
    if (view.visible) {
      view.visible = false;
      view.el.style.display = "none";
    }
    this.setClipPath(view, "");
  }
}
function drawTexturedTriangle(ctx, img, expand, sourceRect, x0, y0, u0, v0, x1, y1, u1, v1, x2, y2, u2, v2) {
  const corners = offsetTriangle(x0, y0, x1, y1, x2, y2, expand);
  const px0 = corners[0], py0 = corners[1];
  const px1 = corners[2], py1 = corners[3];
  const px2 = corners[4], py2 = corners[5];
  ctx.beginPath();
  ctx.moveTo(px0, py0);
  ctx.lineTo(px1, py1);
  ctx.lineTo(px2, py2);
  ctx.closePath();
  const ex1 = x1 - x0, ey1 = y1 - y0;
  const ex2 = x2 - x0, ey2 = y2 - y0;
  const eu1 = u1 - u0, ev1 = v1 - v0;
  const eu2 = u2 - u0, ev2 = v2 - v0;
  let det = eu1 * ev2 - eu2 * ev1;
  if (det === 0) return;
  det = 1 / det;
  const a = (ev2 * ex1 - ev1 * ex2) * det;
  const b = (ev2 * ey1 - ev1 * ey2) * det;
  const c = (eu1 * ex2 - eu2 * ex1) * det;
  const d = (eu1 * ey2 - eu2 * ey1) * det;
  const e = x0 - a * u0 - c * v0;
  const f = y0 - b * u0 - d * v0;
  if (sourceRect === "page") {
    ctx.save();
    ctx.transform(a, b, c, d, e, f);
    ctx.clip();
    ctx.drawImage(img, 0, 0);
    ctx.restore();
    return;
  }
  let minU = Math.min(u0, u1, u2);
  let maxU = Math.max(u0, u1, u2);
  let minV = Math.min(v0, v1, v2);
  let maxV = Math.max(v0, v1, v2);
  const detM = a * d - b * c;
  if (detM !== 0) {
    const im = 1 / detM;
    const ia = d * im, ic = -c * im, ib = -b * im, id = a * im;
    let gx = px0 - x0, gy = py0 - y0;
    let tu = u0 + ia * gx + ic * gy, tv = v0 + ib * gx + id * gy;
    minU = Math.min(minU, tu);
    maxU = Math.max(maxU, tu);
    minV = Math.min(minV, tv);
    maxV = Math.max(maxV, tv);
    gx = px1 - x1;
    gy = py1 - y1;
    tu = u1 + ia * gx + ic * gy;
    tv = v1 + ib * gx + id * gy;
    minU = Math.min(minU, tu);
    maxU = Math.max(maxU, tu);
    minV = Math.min(minV, tv);
    maxV = Math.max(maxV, tv);
    gx = px2 - x2;
    gy = py2 - y2;
    tu = u2 + ia * gx + ic * gy;
    tv = v2 + ib * gx + id * gy;
    minU = Math.min(minU, tu);
    maxU = Math.max(maxU, tu);
    minV = Math.min(minV, tv);
    maxV = Math.max(maxV, tv);
  }
  const sx = Math.max(0, Math.floor(minU - 1));
  const sy = Math.max(0, Math.floor(minV - 1));
  const sw = Math.min(img.width, Math.ceil(maxU + 1)) - sx;
  const sh = Math.min(img.height, Math.ceil(maxV + 1)) - sy;
  if (!(sw > 0) || !(sh > 0)) return;
  ctx.save();
  ctx.transform(a, b, c, d, e, f);
  ctx.clip();
  ctx.drawImage(img, sx, sy, sw, sh, sx, sy, sw, sh);
  ctx.restore();
}
const BLEND_CODE = { Normal: 0, Additive: 1, Multiply: 2, Screen: 3 };
const COMPOSITE = {
  Normal: "source-over",
  Additive: "lighter",
  Multiply: "multiply",
  Screen: "screen"
};
const GROW_PAD = 16;
const composedClips = /* @__PURE__ */ new WeakMap();
function rememberComposedClip(slot, source, shift, origin, scale) {
  if (source.clip) composedClips.set(slot, { source, shift, origin, scale });
  return slot;
}
class CanvasRenderer {
  /**
   * @param root Positioned element that becomes the skeleton origin, exactly as
   *   for `DomRenderer`: the canvas is appended to it and placed in its own
   *   coordinates; layout and scaling of the root belong to the caller.
   * @param pages Page images keyed by page name — `PosedRegion.page` and
   *   `PosedMesh.page`. Read on every draw.
   */
  constructor(root, pages) {
    this.root = root;
    this.pages = pages;
    const canvas = document.createElement("canvas");
    canvas.style.position = "absolute";
    canvas.style.left = "0";
    canvas.style.top = "0";
    canvas.style.transformOrigin = "0 0";
    canvas.style.pointerEvents = "none";
    canvas.style.userSelect = "none";
    canvas.width = 0;
    canvas.height = 0;
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    root.appendChild(canvas);
  }
  /**
   * Backing-store pixels per root CSS pixel; defaults to the device pixel
   * ratio. A root under a CSS-scaled ancestor rasters at the wrong resolution
   * until the scale is folded in — `syncPixelRatio()` measures it, as for the
   * DOM tier. The next `render` sizes the backing store to the new ratio.
   */
  pixelRatio = typeof devicePixelRatio === "number" ? devicePixelRatio : 1;
  /** Apply the clips the frame carries (default). False draws every slot unclipped and counts the clips in `clipSkipCount`. */
  clipping = true;
  /**
   * The world rect the canvas covers. Null (default) sizes it from the frames
   * themselves: it grows to cover everything drawn and never shrinks. Set it to
   * pin the canvas to a stage box; what falls outside is not drawn.
   */
  viewport = null;
  /** The backend to draw with: 'webgl' (default) through the shared context, or 'canvas2d' to force the fallback. */
  backend = "webgl";
  /** What the canvas2d fallback draws each mesh triangle from — as `DomRenderer.meshSourceRect`, with the same default. */
  meshSourceRect = defaultMeshSourceRect();
  /** What drew the last frame (or would have, had it not been reused). */
  backendActive = "webgl";
  /** Why the last render selected canvas2d. Null before rendering or when WebGL was selected. */
  backendFallbackReason = null;
  /** The visible canvas — the renderer's one element in the root. */
  canvas;
  /** Draw calls issued last frame — one per run of one page under one blend. */
  drawCalls = 0;
  /** Of those runs, how many began because the blend mode changed. */
  blendFlushes = 0;
  /** Triangles drawn last frame, clipped pieces counted as cut. */
  trianglesDrawn = 0;
  /** 1 when the last render() found the record unchanged and drew nothing, else 0. */
  framesReused = 0;
  /** Blits onto the visible canvas last frame (0 or 1). */
  blits = 0;
  /** Visible-canvas backing reallocations last frame; settles at zero. */
  canvasReallocCount = 0;
  /** Distinct clips applied last frame. */
  clipCount = 0;
  /** Clips in the frame not applied last frame: `clipping` off, fewer than three points, or a polygon the core refuses to cut. */
  clipSkipCount = 0;
  ctx;
  /** The rect in root units the canvas covers: left, top, right, bottom (Y down). Empty until the first frame. */
  left = 0;
  top = 0;
  right = 0;
  bottom = 0;
  hasRect = false;
  backingW = 0;
  backingH = 0;
  backingRatio = -1;
  data = new Float32Array(4096);
  runs = [];
  /** Pages retained from the shared blitter, one retain each, released by dispose(). */
  glPages = /* @__PURE__ */ new Set();
  /** The dirty signature of the last frame drawn: its numbers, and the objects it compares by identity. */
  sig = new Float64Array(256);
  sigLength = -1;
  sigRefs = [];
  nextSig = new Float64Array(256);
  nextRefs = [];
  /** Grows the automatic viewport to cover `box` (world units, Y up) ahead of the frames reaching it. */
  /**
   * Measures the root's effective on-screen scale and sets `pixelRatio` to
   * `devicePixelRatio × scale`, returning the ratio now in effect — the same
   * call, the same meaning and the same deadband as `DomRenderer`'s, so code
   * written against `player.renderer` survives a `mode` change. One forced
   * layout per call (a hidden box appended to the root, read, removed), which
   * is why the renderer never calls it for you. The backing store follows on
   * the next `render`; a root that is not laid out leaves the ratio alone.
   */
  syncPixelRatio() {
    this.pixelRatio = syncedPixelRatio(this.root, this.pixelRatio);
    return this.pixelRatio;
  }
  reserve(box) {
    this.growTo(box.x, -(box.y + box.height), box.x + box.width, -box.y);
  }
  /** Draws one frame. */
  render(input) {
    const frame2 = renderFrameOf(input);
    this.drawCalls = 0;
    this.blendFlushes = 0;
    this.trianglesDrawn = 0;
    this.framesReused = 0;
    this.blits = 0;
    this.canvasReallocCount = 0;
    this.clipCount = 0;
    this.clipSkipCount = 0;
    const blitter = this.backend === "webgl" ? getMeshGlBlitter() : null;
    this.backendActive = blitter ? "webgl" : "canvas2d";
    this.backendFallbackReason = blitter ? null : this.backend === "webgl" ? meshGlUnavailableReason() : "not-requested";
    const order = frame2.order;
    const view = this.viewport;
    if (view) {
      this.setRect(Math.floor(view.x), Math.floor(-(view.y + view.height)), Math.ceil(view.x + view.width), Math.ceil(-view.y));
    } else {
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (let i = 0; i < order.length; i++) {
        const slot = order[i];
        const v = slot.kind === "region" ? slot.corners : slot.vertices;
        for (let k = 0; k + 1 < v.length; k += 2) {
          const x = v[k];
          const y = -v[k + 1];
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
      if (minX <= maxX && minY <= maxY) this.growTo(minX, minY, maxX, maxY);
    }
    this.sizeBacking();
    if (!this.signatureChanged(order)) {
      this.framesReused = 1;
      this.countClips(order);
      return;
    }
    if (this.backingW === 0 || this.backingH === 0) return;
    if (blitter) {
      this.buildVertices(order);
      const reason = blitter.flushFrame({ canvas: this.canvas, width: this.backingW, height: this.backingH, data: this.data, stride: this.stride, runs: this.runs });
      if (reason === null) {
        this.blits = 1;
        return;
      }
      this.backendActive = "canvas2d";
      this.backendFallbackReason = reason;
      this.sigLength = -1;
      if (order.some((slot) => composedClips.has(slot))) {
        this.drawCalls = this.blendFlushes = this.trianglesDrawn = 0;
        this.clipCount = this.clipSkipCount = 0;
      }
    }
    this.draw2d(order);
  }
  /** Removes the canvas from the root and hands the pages it uploaded back to the shared blitter. Idempotent. */
  dispose() {
    this.canvas.remove();
    if (this.glPages.size) {
      const blitter = getMeshGlBlitter();
      if (blitter) for (const page of this.glPages) blitter.release(page);
      this.glPages.clear();
    }
    this.sigLength = -1;
  }
  // --- the rect -------------------------------------------------------------
  growTo(minX, minY, maxX, maxY) {
    if (this.hasRect && minX >= this.left && minY >= this.top && maxX <= this.right && maxY <= this.bottom) return;
    if (!this.hasRect) {
      this.setRect(Math.floor(minX) - GROW_PAD, Math.floor(minY) - GROW_PAD, Math.ceil(maxX) + GROW_PAD, Math.ceil(maxY) + GROW_PAD);
      return;
    }
    const slackX = Math.max(GROW_PAD, Math.round((this.right - this.left) / 4));
    const slackY = Math.max(GROW_PAD, Math.round((this.bottom - this.top) / 4));
    this.setRect(
      minX < this.left ? Math.floor(minX) - slackX : this.left,
      minY < this.top ? Math.floor(minY) - slackY : this.top,
      maxX > this.right ? Math.ceil(maxX) + slackX : this.right,
      maxY > this.bottom ? Math.ceil(maxY) + slackY : this.bottom
    );
  }
  setRect(left, top, right, bottom) {
    if (this.hasRect && left === this.left && top === this.top && right === this.right && bottom === this.bottom) return;
    this.left = left;
    this.top = top;
    this.right = Math.max(left, right);
    this.bottom = Math.max(top, bottom);
    this.hasRect = true;
    this.canvas.style.transform = `translate(${left}px,${top}px)`;
  }
  /** The backing store at `rect × pixelRatio`; reallocated only when that changes. */
  sizeBacking() {
    const ratio = this.pixelRatio;
    const w = this.hasRect ? Math.max(0, Math.ceil((this.right - this.left) * ratio)) : 0;
    const h = this.hasRect ? Math.max(0, Math.ceil((this.bottom - this.top) * ratio)) : 0;
    if (w === this.backingW && h === this.backingH && ratio === this.backingRatio) return;
    this.backingW = w;
    this.backingH = h;
    this.backingRatio = ratio;
    this.canvas.width = w;
    this.canvas.height = h;
    this.canvas.style.width = `${w / ratio}px`;
    this.canvas.style.height = `${h / ratio}px`;
    this.canvasReallocCount++;
    this.sigLength = -1;
  }
  // --- dirty-skip -----------------------------------------------------------
  /** Writes this frame's signature and compares it with the last one drawn; keeps it when it differs. */
  signatureChanged(order) {
    let n = 0;
    const refs = this.nextRefs;
    refs.length = 0;
    let sig = this.nextSig;
    const need = (k) => {
      if (n + k > sig.length) {
        const grown = new Float64Array(Math.max(sig.length * 2, n + k));
        grown.set(sig.subarray(0, n));
        sig = grown;
        this.nextSig = grown;
      }
    };
    need(9);
    sig[n++] = this.meshSourceRect === "triangle" ? 1 : 0;
    sig[n++] = this.left;
    sig[n++] = this.top;
    sig[n++] = this.backingW;
    sig[n++] = this.backingH;
    sig[n++] = this.backingRatio;
    sig[n++] = this.backendActive === "webgl" ? 1 : 0;
    sig[n++] = this.clipping ? 1 : 0;
    sig[n++] = order.length;
    const stockClipping = this.backendActive === "canvas2d" && this.clipping;
    let lastClip;
    for (let i = 0; i < order.length; i++) {
      const slot = order[i];
      const v = slot.kind === "region" ? slot.corners : slot.vertices;
      const clip = slot.clip;
      need(10 + v.length + (clip && clip !== lastClip ? clip.polygon.length + 3 : 1));
      sig[n++] = slot.kind === "region" ? 0 : 1;
      sig[n++] = BLEND_CODE[slot.blend];
      const t = slot.tint;
      sig[n++] = t[0];
      sig[n++] = t[1];
      sig[n++] = t[2];
      sig[n++] = t[3];
      const d = slot.dark;
      sig[n++] = d ? d[0] : -1;
      sig[n++] = d ? d[1] : -1;
      sig[n++] = d ? d[2] : -1;
      sig[n++] = v.length;
      for (let k = 0; k < v.length; k++) sig[n++] = v[k];
      if (!clip) {
        sig[n++] = 0;
      } else if (clip === lastClip) {
        sig[n++] = 1;
      } else {
        sig[n++] = 2;
        sig[n++] = (clip.inverse ? 1 : 0) + (clip.convex ? 2 : 0);
        sig[n++] = clip.polygon.length;
        for (let k = 0; k < clip.polygon.length; k++) sig[n++] = clip.polygon[k];
        lastClip = clip;
      }
      if (stockClipping && clip && clip.polygon.length >= 6) {
        const composed = composedClips.get(slot);
        need(1);
        sig[n++] = composed ? 1 : 0;
        if (composed) {
          const { source, shift, origin, scale } = composed;
          const vertices = source.kind === "region" ? source.corners : source.vertices;
          const polygon = source.clip.polygon;
          need(8 + vertices.length + polygon.length);
          sig[n++] = shift.x;
          sig[n++] = shift.y;
          sig[n++] = origin.x;
          sig[n++] = origin.y;
          sig[n++] = scale.x;
          sig[n++] = scale.y;
          sig[n++] = vertices.length;
          for (let k = 0; k < vertices.length; k++) sig[n++] = vertices[k];
          sig[n++] = polygon.length;
          for (let k = 0; k < polygon.length; k++) sig[n++] = polygon[k];
        }
      }
      refs.push(this.pages.get(slot.page), slot.uvs);
      if (slot.kind === "mesh") refs.push(slot.triangles);
    }
    let same = n === this.sigLength && refs.length === this.sigRefs.length;
    for (let k = 0; same && k < n; k++) same = sig[k] === this.sig[k];
    for (let k = 0; same && k < refs.length; k++) same = refs[k] === this.sigRefs[k];
    if (same) return false;
    this.nextSig = this.sig;
    this.sig = sig;
    this.sigLength = n;
    this.nextRefs = this.sigRefs;
    this.sigRefs = refs;
    return true;
  }
  /** The clip counters for a reused frame — what drawing it would have counted. */
  countClips(order) {
    const seen = /* @__PURE__ */ new Set();
    for (const slot of order) {
      const clip = slot.clip;
      if (!clip || seen.has(clip)) continue;
      seen.add(clip);
      if (this.clipping && clip.polygon.length >= 6) this.clipCount++;
      else this.clipSkipCount++;
    }
  }
  // --- geometry ---------------------------------------------------------------
  stride = 8;
  /**
   * The slot's triangles in world space with their page UVs — cut by the clip
   * over it when one applies — or null when the slot draws nothing.
   */
  piecesOf(slot, clips) {
    const vertices = slot.kind === "region" ? slot.corners : slot.vertices;
    const triangles = slot.kind === "region" ? REGION_TRIANGLES : slot.triangles;
    const clip = slot.clip;
    if (!clip) return { vertices, uvs: slot.uvs, triangles };
    let applies = clips.get(clip);
    if (applies === void 0) {
      applies = this.clipping && clip.polygon.length >= 6;
      clips.set(clip, applies);
      if (applies) this.clipCount++;
      else this.clipSkipCount++;
    }
    if (!applies) return { vertices, uvs: slot.uvs, triangles };
    const cut = clipThrough({ polygon: clip.polygon, inverse: clip.inverse, convex: clip.convex }, vertices, triangles, slot.uvs);
    if (cut === null) {
      clips.set(clip, false);
      this.clipCount--;
      this.clipSkipCount++;
      return { vertices, uvs: slot.uvs, triangles };
    }
    return cut.clipped ? cut : { vertices, uvs: slot.uvs, triangles };
  }
  /** Fills `data` and `runs` for the GL path. */
  buildVertices(order) {
    let dark = false;
    for (let i = 0; i < order.length && !dark; i++) dark = order[i].dark !== void 0;
    const stride = dark ? 11 : 8;
    this.stride = stride;
    const runs = this.runs;
    runs.length = 0;
    const clips = /* @__PURE__ */ new Map();
    const ratio = this.backingRatio;
    const left = this.left;
    const top = this.top;
    const blitter = getMeshGlBlitter();
    let vertex = 0;
    let run = null;
    for (let i = 0; i < order.length; i++) {
      const slot = order[i];
      const page = this.pages.get(slot.page);
      if (!page) continue;
      const piece = this.piecesOf(slot, clips);
      if (!piece) continue;
      const { vertices, uvs } = piece;
      const triangles = triangleReadSource(piece.triangles);
      const count = triangles.length;
      if (count === 0) continue;
      if (!this.glPages.has(page) && blitter) {
        this.glPages.add(page);
        blitter.retain(page);
      }
      if (!run || run.page !== page || run.blend !== slot.blend) {
        if (run && run.blend !== slot.blend) this.blendFlushes++;
        run = { page, pma: slot.pma, blend: slot.blend, first: vertex, count: 0 };
        runs.push(run);
      }
      const need = (vertex + count) * stride;
      if (this.data.length < need) {
        const grown = new Float32Array(1 << Math.ceil(Math.log2(need)));
        grown.set(this.data.subarray(0, vertex * stride));
        this.data = grown;
      }
      const data = this.data;
      const [r, g, b, a] = slot.tint;
      const d = slot.dark;
      let f = vertex * stride;
      for (let t = 0; t < count; t++) {
        const vi = triangles[t] * 2;
        data[f++] = (vertices[vi] - left) * ratio;
        data[f++] = (-vertices[vi + 1] - top) * ratio;
        data[f++] = uvs[vi];
        data[f++] = uvs[vi + 1];
        data[f++] = r * a;
        data[f++] = g * a;
        data[f++] = b * a;
        data[f++] = a;
        if (stride === 11) {
          data[f++] = d ? d[0] * a : 0;
          data[f++] = d ? d[1] * a : 0;
          data[f++] = d ? d[2] * a : 0;
        }
      }
      vertex += count;
      run.count += count;
      this.trianglesDrawn += count / 3;
    }
    this.drawCalls = runs.length;
  }
  // --- the canvas2d fallback -----------------------------------------------
  draw2d(order) {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    const clips = /* @__PURE__ */ new Map();
    const ratio = this.backingRatio;
    const left = this.left;
    const top = this.top;
    const X = (x) => (x - left) * ratio;
    const Y = (y) => (-y - top) * ratio;
    let blend = null;
    for (let i = 0; i < order.length; i++) {
      const slot = order[i];
      const image = this.pages.get(slot.page);
      if (!image) continue;
      const composed = this.clipping && slot.clip ? composedClips.get(slot) : void 0;
      const sourceSlot = composed?.source ?? slot;
      const piece = this.piecesOf(sourceSlot, clips);
      if (!piece) continue;
      const sourceVertices = sourceSlot.kind === "region" ? sourceSlot.corners : sourceSlot.vertices;
      const cut = piece.vertices !== sourceVertices;
      const project = cut ? composed : void 0;
      const drawX = project ? (x) => X((x + project.shift.x - project.origin.x) * project.scale.x) : X;
      const drawY = project ? (y) => Y((y - project.shift.y - project.origin.y) * project.scale.y) : Y;
      const source = straightAlphaSource(image, slot.pma);
      const uw = source.width;
      const uh = source.height;
      if (slot.blend !== blend) {
        if (blend !== null) this.blendFlushes++;
        blend = slot.blend;
        ctx.globalCompositeOperation = COMPOSITE[blend];
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, slot.tint[3]));
      this.drawCalls++;
      const { uvs } = piece;
      const triangles = triangleReadSource(piece.triangles);
      if (slot.kind === "region" && !cut) {
        const c = slot.corners;
        const sx0 = uvs[2] * uw, sy0 = uvs[3] * uh;
        const sx1 = uvs[4] * uw, sy1 = uvs[5] * uh;
        const sx2 = uvs[0] * uw, sy2 = uvs[1] * uh;
        const m = affine(sx0, sy0, sx1, sy1, sx2, sy2, X(c[2]), Y(c[3]), X(c[4]), Y(c[5]), X(c[0]), Y(c[1]));
        if (m) {
          const minU = Math.min(uvs[0], uvs[2], uvs[4], uvs[6]) * uw;
          const minV = Math.min(uvs[1], uvs[3], uvs[5], uvs[7]) * uh;
          const maxU = Math.max(uvs[0], uvs[2], uvs[4], uvs[6]) * uw;
          const maxV = Math.max(uvs[1], uvs[3], uvs[5], uvs[7]) * uh;
          ctx.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]);
          if (maxU > minU && maxV > minV) ctx.drawImage(source, minU, minV, maxU - minU, maxV - minV, minU, minV, maxU - minU, maxV - minV);
          ctx.setTransform(1, 0, 0, 1, 0, 0);
        }
        this.trianglesDrawn += 2;
        continue;
      }
      const vertices = cut ? piece.vertices : slot.kind === "region" ? slot.corners : slot.vertices;
      for (let t = 0; t + 2 < triangles.length; t += 3) {
        const i0 = triangles[t] * 2;
        const i1 = triangles[t + 1] * 2;
        const i2 = triangles[t + 2] * 2;
        drawTexturedTriangle(
          ctx,
          source,
          0.5,
          this.meshSourceRect,
          drawX(vertices[i0]),
          drawY(vertices[i0 + 1]),
          uvs[i0] * uw,
          uvs[i0 + 1] * uh,
          drawX(vertices[i1]),
          drawY(vertices[i1 + 1]),
          uvs[i1] * uw,
          uvs[i1 + 1] * uh,
          drawX(vertices[i2]),
          drawY(vertices[i2 + 1]),
          uvs[i2] * uw,
          uvs[i2 + 1] * uh
        );
      }
      this.trianglesDrawn += triangles.length / 3;
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }
}
function affine(u0, v0, u1, v1, u2, v2, x0, y0, x1, y1, x2, y2) {
  const eu1 = u1 - u0, ev1 = v1 - v0, eu2 = u2 - u0, ev2 = v2 - v0;
  const det = eu1 * ev2 - eu2 * ev1;
  if (det === 0) return null;
  const inv = 1 / det;
  const ex1 = x1 - x0, ey1 = y1 - y0, ex2 = x2 - x0, ey2 = y2 - y0;
  const a = (ev2 * ex1 - ev1 * ex2) * inv;
  const b = (ev2 * ey1 - ev1 * ey2) * inv;
  const c = (eu1 * ex2 - eu2 * ex1) * inv;
  const d = (eu1 * ey2 - eu2 * ey1) * inv;
  return [a, b, c, d, x0 - a * u0 - c * v0, y0 - b * u0 - d * v0];
}
function readSetupMesh(assets, target) {
  return readSetupMesh$1(underNoSkin(assets.document.doc), target);
}
const SETS_SPECS = ["spine-parts-sets/1", "rig-parts-sets/1"];
const SET_KEYS_NOT_POSED = ["drawnLength", "registration", "threshold", "focus"];
const SET_KEYS = ["slots", "hides", "drawn", ...SET_KEYS_NOT_POSED];
const SETS_DOCUMENT_KEYS = ["spec", "sets", "threshold"];
function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function readSetsText(text, where, doc) {
  let raw;
  try {
    raw = JSON.parse(text);
  } catch (error) {
    throw new Error(`${where}: not JSON — ${error.message}`);
  }
  if (!isRecord(raw)) {
    throw new Error(`${where}: sets document must be a JSON object`);
  }
  if (raw.spec !== SETS_SPECS[0] && raw.spec !== SETS_SPECS[1]) {
    throw new Error(
      `${where}: spec is ${JSON.stringify(raw.spec)}, not "${SETS_SPECS[0]}" or "${SETS_SPECS[1]}"`
    );
  }
  for (const key of Object.keys(raw)) {
    if (!SETS_DOCUMENT_KEYS.includes(key)) {
      throw new Error(`${where}: unknown key ${JSON.stringify(key)} (known: ${SETS_DOCUMENT_KEYS.join(", ")})`);
    }
  }
  if (!isRecord(raw.sets) && !Array.isArray(raw.sets)) {
    throw new Error(`${where}: "sets" must be an object or an array`);
  }
  const knownSlots = new Set(doc.slots.map((slot) => slot.name));
  const knownBones = new Set(doc.bones.map((bone2) => bone2.name));
  const attachmentsBySlot = /* @__PURE__ */ new Map();
  for (const skin of doc.skins) {
    for (const [slotName, table] of Object.entries(skin.attachments)) {
      let set = attachmentsBySlot.get(slotName);
      if (!set) {
        set = /* @__PURE__ */ new Set();
        attachmentsBySlot.set(slotName, set);
      }
      for (const attName of Object.keys(table)) set.add(attName);
    }
  }
  const entries = [];
  if (Array.isArray(raw.sets)) {
    for (let i = 0; i < raw.sets.length; i++) {
      const item = raw.sets[i];
      if (!isRecord(item) || typeof item.name !== "string" || item.name.length === 0) {
        throw new Error(`${where}: sets[${i}] must be an object with a non-empty "name"`);
      }
      entries.push([item.name, item]);
    }
  } else {
    for (const [name, item] of Object.entries(raw.sets)) {
      if (name.length === 0 || !isRecord(item)) {
        throw new Error(`${where}: set "${name}" must be an object`);
      }
      entries.push([name, item]);
    }
  }
  const out = [];
  const seenNames = /* @__PURE__ */ new Set();
  for (const [name, item] of entries) {
    if (seenNames.has(name)) {
      throw new Error(`${where}: duplicate set "${name}"`);
    }
    seenNames.add(name);
    for (const key of Object.keys(item)) {
      if (Array.isArray(raw.sets) && key === "name") continue;
      if (!SET_KEYS.includes(key)) {
        throw new Error(`${where}: set "${name}" has unknown key ${JSON.stringify(key)} (known: ${SET_KEYS.join(", ")})`);
      }
    }
    if (!isRecord(item.slots)) {
      throw new Error(`${where}: set "${name}" must have a "slots" object`);
    }
    const slots = {};
    for (const [slotName, attName] of Object.entries(item.slots)) {
      if (!knownSlots.has(slotName)) {
        throw new Error(`${where}: set "${name}" names unknown slot "${slotName}"`);
      }
      if (typeof attName !== "string" || attName.length === 0) {
        throw new Error(`${where}: set "${name}" slot "${slotName}" attachment must be a non-empty string`);
      }
      if (!attachmentsBySlot.get(slotName)?.has(attName)) {
        throw new Error(`${where}: set "${name}" maps slot "${slotName}" to unknown attachment "${attName}"`);
      }
      slots[slotName] = attName;
    }
    const hides = [];
    if (item.hides !== void 0) {
      if (!Array.isArray(item.hides)) {
        throw new Error(`${where}: set "${name}" "hides" must be an array of slot names`);
      }
      for (const hidden of item.hides) {
        if (typeof hidden !== "string" || hidden.length === 0) {
          throw new Error(`${where}: set "${name}" "hides" entries must be non-empty strings`);
        }
        if (!knownSlots.has(hidden)) {
          throw new Error(`${where}: set "${name}" hides unknown slot "${hidden}"`);
        }
        if (Object.prototype.hasOwnProperty.call(slots, hidden)) {
          throw new Error(`${where}: set "${name}" both replaces and hides slot "${hidden}"`);
        }
        if (!hides.includes(hidden)) hides.push(hidden);
      }
    }
    let drawn;
    if (item.drawn !== void 0) {
      if (!isRecord(item.drawn)) {
        throw new Error(`${where}: set "${name}" "drawn" must be an object of bone name → degrees`);
      }
      drawn = {};
      for (const [boneName, degrees] of Object.entries(item.drawn)) {
        if (!knownBones.has(boneName)) {
          throw new Error(`${where}: set "${name}" draws unknown bone "${boneName}"`);
        }
        if (typeof degrees !== "number" || !Number.isFinite(degrees)) {
          throw new Error(`${where}: set "${name}" drawn bone "${boneName}" must be a finite number of degrees`);
        }
        drawn[boneName] = degrees;
      }
    }
    if (item.focus !== void 0) {
      if (!Array.isArray(item.focus) || item.focus.length !== 2 || typeof item.focus[0] !== "number" || !Number.isFinite(item.focus[0]) || typeof item.focus[1] !== "number" || !Number.isFinite(item.focus[1])) {
        throw new Error(`${where}: set "${name}" "focus" must be [x, y] of two finite numbers`);
      }
    }
    out.push(
      Object.freeze({
        name,
        slots: Object.freeze(slots),
        hides: Object.freeze(hides),
        ...drawn === void 0 || Object.keys(drawn).length === 0 ? {} : { drawn: Object.freeze(drawn) }
      })
    );
  }
  return Object.freeze(out);
}
async function loadSets(fetchImpl, modelUrl, setsUrlOption, doc) {
  if (setsUrlOption === null) return Object.freeze([]);
  if (typeof setsUrlOption === "string") {
    const text2 = await fetchText(fetchImpl, setsUrlOption);
    return readSetsText(text2, setsUrlOption, doc);
  }
  const url = resolveAgainstModel("sets.json", modelUrl);
  let response;
  try {
    response = await fetchImpl(url);
  } catch {
    return Object.freeze([]);
  }
  if (!response.ok) return Object.freeze([]);
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("text/html")) return Object.freeze([]);
  const text = await response.text();
  const trimmed = text.trimStart();
  if (trimmed.length === 0 || trimmed.startsWith("<")) return Object.freeze([]);
  try {
    const parsed = JSON.parse(trimmed);
    if (isRecord(parsed) && typeof parsed.spec === "string" && parsed.spec.startsWith("rigc-compiled/")) {
      return Object.freeze([]);
    }
  } catch {
  }
  return readSetsText(text, url, doc);
}
function stageOf(doc) {
  const stage = doc.stated?.stage;
  return stage ? { x: stage.x, y: stage.y, width: stage.width, height: stage.height } : null;
}
function resolveAgainstModel(pageName, modelUrl) {
  return new URL(pageName, new URL(modelUrl, document.baseURI)).href;
}
async function fetchText(fetchImpl, url) {
  const response = await fetchImpl(url);
  if (!response.ok) throw new Error(`Failed to fetch ${url}: ${response.status}`);
  return response.text();
}
function loadImage(url, crossOrigin) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    if (crossOrigin !== void 0) image.crossOrigin = crossOrigin;
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Failed to load page image: ${url}`));
    image.src = url;
  });
}
function pathOf(url) {
  return url.split(/[?#]/, 1)[0].toLowerCase();
}
function readModelText(text, where) {
  let doc;
  try {
    doc = readModel(text, where);
  } catch (error) {
    if (error instanceof CoreInputError) {
      throw new CoreInputError(`${error.message} — build it with \`rigc build\``);
    }
    throw error;
  }
  if (doc.pages === null) {
    throw new CoreInputError(
      `${where}: a ${doc.spec} document does not state where each region sits on its page — build it with \`rigc build\``
    );
  }
  return { spec: doc.spec, doc, parsed: JSON.parse(text) };
}
async function loadModel(options) {
  const { modelUrl, crossOrigin } = options;
  const path = pathOf(modelUrl);
  if (path.endsWith(".skel") || path.endsWith(".json") && !path.endsWith(".model.json")) {
    throw new CoreInputError(
      `${modelUrl} is a Spine export; this player reads a compiled model document (${CORE_DOCUMENT_SPECS[0]}, skeleton.model.json) — build it with \`rigc build\``
    );
  }
  const regions = options.regions ?? "blob";
  if (regions !== "atlas" && regions !== "blob" && regions !== "data" && regions !== "none") {
    throw new Error(`regions must be 'atlas', 'blob', 'data' or 'none', got ${String(options.regions)}`);
  }
  const fetchImpl = options.fetch ?? globalThis.fetch.bind(globalThis);
  const resolvePage = options.resolvePage ?? resolveAgainstModel;
  const read = readModelText(await fetchText(fetchImpl, modelUrl), modelUrl);
  const pages = read.doc.pages ?? [];
  const pageImages = /* @__PURE__ */ new Map();
  await Promise.all(
    pages.map(async (page) => {
      pageImages.set(page.name, await loadImage(resolvePage(page.name, modelUrl), crossOrigin));
    })
  );
  const sets = await loadSets(fetchImpl, modelUrl, options.setsUrl, read.doc);
  const regionImages = regions === "none" || regions === "atlas" ? /* @__PURE__ */ new Map() : await unpackRegions(pages, pageImages, { encoding: regions });
  let disposed = false;
  return {
    spec: read.spec,
    animations: read.doc.animations.map((a) => ({ name: a.name, duration: a.timelines.duration })),
    skins: read.doc.skins.map((s) => s.name),
    sets,
    stage: stageOf(read.doc),
    regions,
    regionImages,
    atlasRegions: regions === "atlas" ? createAtlasRegions(pages, pageImages) : /* @__PURE__ */ new Map(),
    pageImages,
    document: read,
    dispose() {
      if (disposed) return;
      disposed = true;
      revokeRegions(regionImages);
    }
  };
}
const CURVE_LINEAR = 0;
const CURVE_STEPPED = 1;
const CURVE_BEZIER = 2;
const POLYLINE = 2 * (BEZIER_PIECES + 1);
function compileCurve(keys, channels2) {
  const n = keys.length;
  const times2 = new Float64Array(n);
  const values2 = new Float64Array(n * channels2);
  const kinds = new Uint8Array(n);
  const polylines = new Float64Array(n * channels2 * POLYLINE);
  for (let i = 0; i < n; i++) {
    const a = keys[i];
    times2[i] = a.time;
    const av = a.values;
    if (av !== void 0) for (let c = 0; c < channels2; c++) values2[i * channels2 + c] = av[c];
    const curve = a.curve ?? "stepped";
    kinds[i] = curve === "linear" ? CURVE_LINEAR : curve === "stepped" ? CURVE_STEPPED : CURVE_BEZIER;
    if (typeof curve === "string" || i + 1 >= n) continue;
    const b = keys[i + 1];
    const aStated = a.stated;
    const bStated = b.stated;
    const bValues = b.values;
    for (let c = 0; c < channels2; c++) {
      const inner = bezierPolyline(aStated.time, aStated.values[c], curve[c * 4], curve[c * 4 + 1], curve[c * 4 + 2], curve[c * 4 + 3], bStated.time, bStated.values[c]);
      const o = (i * channels2 + c) * POLYLINE;
      polylines[o] = a.time;
      polylines[o + 1] = av[c];
      for (let q = 0; q < inner.length; q++) polylines[o + 2 + q] = inner[q];
      polylines[o + POLYLINE - 2] = b.time;
      polylines[o + POLYLINE - 1] = bValues[c];
    }
  }
  return { keys: n, channels: channels2, times: times2, values: values2, kinds, polylines };
}
function keyAt(curve, cursors, slot, t) {
  const times2 = curve.times;
  let i = Math.min(cursors[slot], curve.keys - 1);
  while (i >= 0 && times2[i] > t) i--;
  while (i + 1 < curve.keys && times2[i + 1] <= t) i++;
  cursors[slot] = i;
  return i;
}
function channelValue(curve, i, c, t) {
  const ch = curve.channels;
  const values2 = curve.values;
  const v0 = values2[i * ch + c];
  if (i + 1 >= curve.keys) return v0;
  const kind = curve.kinds[i];
  if (kind === CURVE_STEPPED) return v0;
  if (kind === CURVE_LINEAR) {
    const t0 = curve.times[i];
    return v0 + (t - t0) / (curve.times[i + 1] - t0) * (values2[(i + 1) * ch + c] - v0);
  }
  const p = curve.polylines;
  const o = (i * ch + c) * POLYLINE;
  let q = 2;
  while (q < POLYLINE - 2 && p[o + q] < t) q += 2;
  const x0 = p[o + q - 2];
  const y0 = p[o + q - 1];
  return y0 + (t - x0) / (p[o + q] - x0) * (p[o + q + 1] - y0);
}
function compileDeformCurve(keys) {
  const curve = compileCurve(keys.map((k) => ({ time: k.time, values: [0], curve: "linear", stated: { time: k.stated, values: [0] } })), 1);
  for (let i = 0; i < keys.length; i++) {
    const a = keys[i];
    curve.kinds[i] = a.curve === "linear" ? CURVE_LINEAR : a.curve === "stepped" ? CURVE_STEPPED : CURVE_BEZIER;
    if (typeof a.curve === "string" || i + 1 === keys.length) continue;
    const b = keys[i + 1];
    const c = a.curve;
    const inner = bezierPolyline(a.stated, 0, c[0], c[1], c[2], c[3], b.stated, DEFORM_CURVE_END);
    const o = i * POLYLINE;
    curve.polylines[o] = a.time;
    curve.polylines[o + 1] = 0;
    curve.polylines.set(inner, o + 2);
    curve.polylines[o + POLYLINE - 2] = b.time;
    curve.polylines[o + POLYLINE - 1] = 1;
  }
  return curve;
}
function deformFraction(curve, i, t) {
  if (curve.kinds[i] === CURVE_STEPPED) return 0;
  if (curve.kinds[i] === CURVE_LINEAR) return (t - curve.times[i]) / (curve.times[i + 1] - curve.times[i]);
  const p = curve.polylines;
  const o = i * POLYLINE;
  let q = 2;
  while (q < POLYLINE - 2 && p[o + q] < t) q += 2;
  const x0 = p[o + q - 2], y0 = p[o + q - 1], x1 = p[o + q], y1 = p[o + q + 1];
  if (q === 2) return y1 * (t - x0) / (x1 - x0);
  if (q === POLYLINE - 2) return y0 + (1 - y0) * (t - x0) / (x1 - x0);
  return y0 + (t - x0) / (x1 - x0) * (y1 - y0);
}
const RUNTIME_STAGE = 9;
function missingText(m) {
  return `${m.feature}: ${m.detail}${m.animation === null ? "" : ` (animation "${m.animation}")`}`;
}
class RuntimeRefusal extends Error {
  constructor(missing) {
    super(`not posed by the runtime poser (stage ${RUNTIME_STAGE}), ${missing.length} construct(s) missing: ${missing.map(missingText).join("; ")}`);
    this.missing = missing;
  }
}
class RuntimeInputError extends Error {
}
const L_X = 0;
const L_Y = 1;
const L_ROTATION = 2;
const L_SCALE_X = 3;
const L_SCALE_Y = 4;
const L_SHEAR_X = 5;
const L_SHEAR_Y = 6;
const LOCALS = 7;
const W_A = 0;
const W_B = 1;
const W_C = 2;
const W_D = 3;
const W_X = 4;
const W_Y = 5;
const WORLDS = 6;
const MODE_NORMAL = 0;
const MODE_ONLY_TRANSLATION = 1;
const MODE_NO_ROTATION_OR_REFLECTION = 2;
const MODE_NO_SCALE = 3;
const MODE_NO_SCALE_OR_REFLECTION = 4;
const MODE_CODES = { normal: MODE_NORMAL, onlyTranslation: MODE_ONLY_TRANSLATION, noRotationOrReflection: MODE_NO_ROTATION_OR_REFLECTION, noScale: MODE_NO_SCALE, noScaleOrReflection: MODE_NO_SCALE_OR_REFLECTION };
const DRAW_NONE = 0;
const DRAW_REGION = 1;
const DRAW_MESH = 2;
const DRAW_WEIGHTED = 3;
const SCALE_Y_NONE = 0;
const SCALE_Y_UNIFORM = 1;
const SCALE_Y_VOLUME = 2;
const IK_BEND_POSITIVE = 1;
const IK_COMPRESS = 2;
const IK_STRETCH = 4;
const PATH_POSITION_FIXED = 0;
const PATH_POSITION_PERCENT = 1;
const PATH_SPACING_LENGTH = 0;
const PATH_SPACING_FIXED = 1;
const PATH_SPACING_PERCENT = 2;
const PATH_SPACING_PROPORTIONAL = 3;
const PATH_ROTATE_TANGENT = 0;
const PATH_ROTATE_CHAIN = 1;
const PATH_ROTATE_CHAIN_SCALE = 2;
const RAD = RUNTIME_PI / 180;
const BONE_KINDS = {
  rotate: [[L_ROTATION, 0]],
  translate: [[L_X, 0], [L_Y, 0]],
  translatex: [[L_X, 0]],
  translatey: [[L_Y, 0]],
  scale: [[L_SCALE_X, 1], [L_SCALE_Y, 1]],
  scalex: [[L_SCALE_X, 1]],
  scaley: [[L_SCALE_Y, 1]],
  shear: [[L_SHEAR_X, 0], [L_SHEAR_Y, 0]],
  shearx: [[L_SHEAR_X, 0]],
  sheary: [[L_SHEAR_Y, 0]]
};
const COLOUR_CHANNELS = { rgba: [0, 1, 2, 3], rgb: [0, 1, 2], alpha: [3], rgba2: [0, 1, 2, 3, 4, 5, 6], rgb2: [0, 1, 2, 4, 5, 6] };
class Refusals {
  constructor(admitted) {
    this.admitted = admitted;
    this.model = [];
    this.byAnimation = /* @__PURE__ */ new Map();
  }
  /** Records the construct unless a plant admits it. The caller poses the construct as absent either way. */
  note(feature, detail, animation = null) {
    if (this.admitted.has(feature)) return;
    const m = { feature, detail, animation };
    if (animation === null) this.model.push(m);
    else {
      const list = this.byAnimation.get(animation) ?? [];
      list.push(m);
      this.byAnimation.set(animation, list);
    }
  }
}
function compileRuntime(doc, options = {}, plant = {}) {
  const refusals = new Refusals(new Set(plant.admit ?? []));
  const ignoreEvents = (options.ignore ?? []).includes("events");
  const absentWhy = constraintsAbsentWhy(doc) ?? pathAnimationsWhy(doc) ?? steppedPreviousPassWhy(doc);
  if (absentWhy !== null) refusals.note("oracle-absent", `the oracle leaves the bones out: ${absentWhy}`);
  const nb = doc.bones.length;
  const boneIndex2 = new Map(doc.bones.map((b, i) => [b.name, i]));
  const indexOf = (name) => {
    const i = boneIndex2.get(name);
    if (i === void 0) throw new RuntimeInputError(`bone "${name}" is not a bone of this document (readModel refuses it first)`);
    return i;
  };
  const slotIndex = new Map(doc.slots.map((s, i) => [s.name, i]));
  const slotIndexOf = (name) => {
    const i = slotIndex.get(name);
    if (i === void 0) throw new RuntimeInputError(`slot "${name}" is not a slot of this document (readModel refuses it first)`);
    return i;
  };
  const active = activeBones(doc);
  const parents = new Int32Array(nb);
  const modes = new Uint8Array(nb);
  const activeFlags = new Uint8Array(nb);
  const lengths = new Float64Array(nb);
  const setup = new Float64Array(nb * LOCALS);
  doc.bones.forEach((b, i) => {
    parents[i] = b.parent === void 0 ? -1 : indexOf(b.parent);
    if (parents[i] >= i) throw new RuntimeInputError(`bone "${b.name}" is listed before its parent (readModel refuses it first)`);
    const mode = b.inheritMode === void 0 ? "normal" : foldInheritMode(b.inheritMode);
    if (mode === null) throw new RuntimeInputError(`bone "${b.name}": inheritMode ${JSON.stringify(b.inheritMode)} is no mode (readModel refuses it first)`);
    modes[i] = MODE_CODES[mode];
    activeFlags[i] = active.has(b.name) ? 1 : 0;
    lengths[i] = b.length ?? 0;
    const o = i * LOCALS;
    setup[o + L_X] = b.x ?? 0;
    setup[o + L_Y] = b.y ?? 0;
    setup[o + L_ROTATION] = b.rotation ?? 0;
    setup[o + L_SCALE_X] = b.scaleX ?? 1;
    setup[o + L_SCALE_Y] = b.scaleY ?? 1;
    setup[o + L_SHEAR_X] = b.shearX ?? 0;
    setup[o + L_SHEAR_Y] = b.shearY ?? 0;
  });
  if (plant.setupNudge !== void 0) setup[indexOf(plant.setupNudge.bone) * LOCALS + plant.setupNudge.field] += plant.setupNudge.delta;
  const lists = doc.bones.map(() => []);
  for (let k = 0; k < nb; k++) for (let at = k; at >= 0; at = parents[at]) lists[at].push(k);
  const subtreeStart = new Int32Array(nb + 1);
  const flat = [];
  for (let k = 0; k < nb; k++) {
    subtreeStart[k] = flat.length;
    for (const x of lists[k]) flat.push(x);
  }
  subtreeStart[nb] = flat.length;
  const constraints = [];
  const records = constraintRecords(doc);
  const skipped = /* @__PURE__ */ new Set();
  records.forEach((r, i) => {
    if (constraintInactiveWhy(r, active) !== null) skipped.add(i);
  });
  const pathPlan = records.some((r) => r.kind === "path") ? slotBonePlan(doc.bones, active, records, skipped) : /* @__PURE__ */ new Map();
  for (const r of records) {
    const applied = constraintInactiveWhy(r, active) === null;
    const bones = Int32Array.from((r.kind === "physics" ? [r.bone] : r.kind === "slider" ? r.timelines.bones.filter((t) => t.timelines.length > 0).map((t) => t.name) : r.bones).map(indexOf));
    const index = constraints.length;
    if (r.kind === "physics") {
      constraints.push({ kind: "physics", name: r.name, index, applied, bones, setup: r });
      continue;
    }
    if (r.kind === "slider") {
      constraints.push({ kind: "slider", name: r.name, index, applied, bones, setup: r, bone: r.bone === null ? -1 : indexOf(r.bone), property: TRANSFORM_PROPERTIES.indexOf(r.property), animation: null });
      continue;
    }
    if (applied && r.bones.some((b) => !active.has(b))) refusals.note("inactive-constrained-bone", `${r.kind} constraint "${r.name}" names bone(s) ${r.bones.filter((b) => !active.has(b)).map((b) => `"${b}"`).join(", ")}, which the view leaves inactive — what the oracle writes there depends on the pass before`);
    if (r.kind === "ik") constraints.push(compileIk(r, index, applied, bones, indexOf));
    else if (r.kind === "path") {
      constraints.push(compilePath(r, index, applied, bones, indexOf, slotIndexOf, pathPlan.get(index) ?? null));
    } else {
      const noScaleWorld = !r.localTarget && bones.some((b) => parents[b] >= 0 && (modes[b] === MODE_NO_SCALE || modes[b] === MODE_NO_SCALE_OR_REFLECTION));
      const t = compileTransform(r, index, applied && !(plant.omitLocalTransform && (r.localSource || r.localTarget)) && !(plant.omitNoScaleWorldTransform && noScaleWorld) && !(plant.omitAdditiveTransform && r.additive), bones, indexOf);
      constraints.push(t);
    }
  }
  const hasClipping = doc.skins.some((s) => Object.values(s.attachments).some((table) => Object.values(table).some((at) => at.geometry?.kind === "clipping")));
  const attachments = [];
  let vertexCount = 0;
  let deformCount = 0;
  const sourceOf = sourceOfDoc(doc);
  const attachmentView = plant.attachmentSkin === void 0 ? doc : underSkin(doc, plant.attachmentSkin);
  const resolvedBySlot = doc.slots.map(() => /* @__PURE__ */ new Map());
  const resolve = (si, placeholder, animation) => {
    const cache = resolvedBySlot[si];
    let kept = cache.get(placeholder);
    if (kept === void 0) {
      kept = resolveRecord(si, placeholder);
      cache.set(placeholder, kept);
    }
    if (kept.missing !== null) refusals.note(kept.missing[0], kept.missing[1], animation);
    return kept.index;
  };
  const resolveRecord = (si, placeholder) => {
    const slot = doc.slots[si];
    const shown = placeholder === null ? null : shownAttachment(attachmentView, slot, placeholder);
    if (shown === null) return { index: -1, missing: null };
    if ("conflict" in shown) return { index: -1, missing: ["skin-conflict", `slot "${slot.name}" placeholder "${placeholder}" is filled by skins that disagree`] };
    const row = shownRow(shown);
    const g = shown.record.geometry;
    const at = { timeline: timelineIdentity(slot.name, shown), deformOffset: deformCount, slot: si, name: row.name, skin: shown.skin, placeholder: shown.placeholder, path: CORE_REGION_KINDS.has(shown.record.kind) ? row.path : null, bone: indexOf(slot.bone), offset: vertexCount };
    let made = null;
    let missing = null;
    if (g?.kind === "clipping") {
      made = { ...meshAttachment(at, g.vertices, indexOf, plant.bindingIndex, nb), clip: { end: g.end, inverse: g.inverse, convex: g.convex } };
    } else if (g?.kind === "region") {
      const r = g.region;
      if (r.atlas === null) missing = ["null-atlas-region", `slot "${slot.name}" shows region "${row.name}", whose atlas rectangle the model states as null`];
      else {
        const W = r.width;
        const H = r.height;
        const sx = r.scaleX ?? 1;
        const sy = r.scaleY ?? 1;
        const rect = r.atlas;
        const kx = W / rect.originalWidth * sx;
        const ky = H / rect.originalHeight * sy;
        const x1 = -W / 2 * sx + rect.offsetX * kx;
        const y1 = -H / 2 * sy + rect.offsetY * ky;
        const x2 = x1 + rect.width * kx;
        const y2 = y1 + rect.height * ky;
        const angle = (r.rotation ?? 0) * RAD;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const x = r.x ?? 0;
        const y = r.y ?? 0;
        const local = new Float64Array(8);
        const corners = [x1, y1, x1, y2, x2, y2, x2, y1];
        for (let k = 0; k < 8; k += 2) {
          const px = corners[k];
          const py = corners[k + 1];
          local[k] = px * cos + x - py * sin;
          local[k + 1] = py * cos + y + px * sin;
        }
        made = vertexAttachment(at, DRAW_REGION, local, 8);
      }
    } else if (g?.kind === "mesh" || g?.kind === "linkedmesh") {
      const source = g.kind === "mesh" ? g.vertices : sourceOf(g.skin, g.slot, g.source);
      if (typeof source === "string") throw new RuntimeInputError(`slot "${slot.name}": ${source} (readModel refuses it first)`);
      made = meshAttachment(at, source, indexOf, plant.bindingIndex, nb);
    } else if (g?.kind === "path") {
      made = pathAttachment(at, g.vertices, indexOf, plant.bindingIndex, nb);
    }
    if (made === null) made = vertexAttachment(at, DRAW_NONE, new Float64Array(0), 0);
    if (hasClipping) {
      if (g?.kind === "region") made = { ...made, clipTopology: { triangles: new Int32Array([0, 1, 2, 2, 3, 0]), uvs: new Float64Array([0, 1, 0, 0, 1, 0, 1, 1]) } };
      else if (g?.kind === "mesh" || g?.kind === "linkedmesh") {
        const mesh = g.kind === "mesh" ? g : doc.skins.find((s) => s.name === g.skin)?.attachments[g.slot]?.[g.source]?.geometry;
        if (mesh?.kind !== "mesh") throw new RuntimeInputError("clipping topology: linked source is not a mesh (readModel refuses it first)");
        made = { ...made, clipTopology: { triangles: Int32Array.from(mesh.triangles), uvs: Float64Array.from(mesh.uvs) } };
      }
    }
    attachments.push(made);
    vertexCount += made.count;
    deformCount += made.deformCount;
    return { index: attachments.length - 1, missing };
  };
  const slots = doc.slots.map((slot, si) => {
    const bone2 = indexOf(slot.bone);
    const light = slot.color === void 0 ? [1, 1, 1, 1] : readColour(slot.color);
    return {
      name: slot.name,
      bone: bone2,
      // A slot on a bone the view leaves inactive is not animated (`slotTimelinesApply` in src/core/skins.ts).
      live: active.has(slot.bone),
      setupAttachment: resolve(si, slot.setup, null),
      light: Float64Array.from(light),
      dark: slot.dark === void 0 ? null : Float64Array.from(readColour(slot.dark).slice(0, 3)),
      blend: readBlend(slot)
    };
  });
  let hasPath = false;
  let maxPathSpaces = 0;
  let maxPathVertices = 0;
  for (const c of constraints) {
    if (c.kind !== "path") continue;
    hasPath = true;
    c.attachment = c.setup.path === null ? -1 : slots[c.slot].setupAttachment;
    const spaceCount = c.rotateMode === PATH_ROTATE_TANGENT ? c.bones.length : c.bones.length + 1;
    if (spaceCount > maxPathSpaces) maxPathSpaces = spaceCount;
    if (c.attachment >= 0) {
      const at = attachments[c.attachment];
      c.pathVertices = at.bindingCounts.length > 0 ? at.bindingCounts.length * 2 : at.local.length;
      if (c.pathVertices > maxPathVertices) maxPathVertices = c.pathVertices;
    }
  }
  const animations = /* @__PURE__ */ new Map();
  const refused = [];
  let cursorMax = 0;
  for (const anim of doc.animations) {
    const compiled = compileAnimation(anim, refusals, ignoreEvents, boneIndex2, slotIndex, slots, constraints, doc, (si, ph) => resolve(si, ph, anim.name));
    const missing = refusals.byAnimation.get(anim.name);
    if (missing !== void 0 && missing.length > 0) refused.push({ animation: anim.name, missing });
    else {
      animations.set(anim.name, compiled);
      cursorMax = Math.max(cursorMax, compiled.cursors);
    }
  }
  for (const c of constraints) if (c.kind === "slider") {
    const a = animations.get(c.setup.animation);
    if (a !== void 0) c.animation = a;
    else for (const m of refusals.byAnimation.get(c.setup.animation) ?? []) refusals.note(m.feature, `slider "${c.name}" applies refused animation "${c.setup.animation}": ${m.detail}`);
  }
  if (refusals.model.length > 0) throw new RuntimeRefusal(refusals.model);
  const names = doc.animations.map((a) => a.name);
  return {
    omitPhysics: plant.omitPhysics === true,
    sliderAsTrack: plant.sliderAsTrack === true,
    omitDeform: plant.omitDeform === true,
    deformAfterWeights: plant.deformAfterWeights === true,
    omitPath: plant.omitPath === true,
    ignorePhysicsScope: plant.ignorePhysicsScope === true,
    omitDrawOrder: plant.omitDrawOrder === true,
    omitDarkColour: plant.omitDarkColour === true,
    hasPath,
    maxPathSpaces,
    maxPathVertices,
    deformCount,
    eventWrapOffByOne: plant.eventWrapOffByOne === true,
    restoreEventsFromStart: plant.restoreEventsFromStart === true,
    doc,
    boneNames: doc.bones.map((b) => b.name),
    parents,
    modes,
    active: activeFlags,
    lengths,
    setup,
    subtreeStart,
    subtrees: Int32Array.from(flat),
    slots,
    attachments,
    vertexCount,
    constraints,
    animations,
    refused,
    cursors: cursorMax,
    scratch: plant.scratchByBones === true ? Math.max(1, nb) : Math.max(1, nb, ...constraints.map((c) => c.bones.length)),
    animation(name) {
      const found = animations.get(name);
      if (found !== void 0) return found;
      const no = refused.find((r) => r.animation === name);
      if (no !== void 0) throw new RuntimeRefusal(no.missing);
      throw new RuntimeInputError(`animation ${JSON.stringify(name)} is not one of this document's [${names.join(", ")}]`);
    }
  };
}
const NO_INTS = new Int32Array(0);
const NO_NUMBERS = new Float64Array(0);
function vertexAttachment(at, draw, local, count) {
  return { ...at, draw, local, count, deformCount: draw === DRAW_MESH ? count : 0, bindingCounts: NO_INTS, bindingBones: NO_INTS, bindingX: NO_NUMBERS, bindingY: NO_NUMBERS, bindingWeights: NO_NUMBERS };
}
function meshAttachment(at, vertices, indexOf, rewrite, bones) {
  if (!vertices.weighted) {
    const n = vertices.xy.length - vertices.xy.length % 2;
    const local = new Float64Array(n);
    for (let i = 0; i < n; i++) local[i] = Math.fround(vertices.xy[i]);
    return vertexAttachment(at, DRAW_MESH, local, n);
  }
  const counts = [];
  const ids = [];
  const xs = [];
  const ys = [];
  const ws = [];
  for (const influences of vertices.bindings) {
    counts.push(influences.length);
    for (const b of influences) {
      const i = indexOf(b.bone);
      ids.push(rewrite === void 0 ? i : rewrite(i, bones));
      xs.push(Math.fround(b.x));
      ys.push(Math.fround(b.y));
      ws.push(Math.fround(b.weight));
    }
  }
  return { ...at, deformCount: ids.length * 2, draw: DRAW_WEIGHTED, local: NO_NUMBERS, count: counts.length * 2, bindingCounts: Int32Array.from(counts), bindingBones: Int32Array.from(ids), bindingX: Float64Array.from(xs), bindingY: Float64Array.from(ys), bindingWeights: Float64Array.from(ws) };
}
function pathAttachment(at, vertices, indexOf, rewrite, bones) {
  const m = meshAttachment(at, vertices, indexOf, rewrite, bones);
  return { ...m, draw: DRAW_NONE, count: 0 };
}
function compileIk(r, index, applied, bones, indexOf) {
  return {
    kind: "ik",
    name: r.name,
    index,
    applied,
    bones,
    target: indexOf(r.target),
    scaleY: r.scaleY === "uniform" ? SCALE_Y_UNIFORM : r.scaleY === "volume" ? SCALE_Y_VOLUME : SCALE_Y_NONE,
    mix: r.mix,
    softness: r.softness,
    flags: ikFlags(r.bendPositive, r.compress, r.stretch)
  };
}
function ikFlags(bendPositive, compress, stretch) {
  return (bendPositive ? IK_BEND_POSITIVE : 0) | (compress ? IK_COMPRESS : 0) | (stretch ? IK_STRETCH : 0);
}
function compilePath(r, index, applied, bones, indexOf, slotIndexOf, ev) {
  return {
    kind: "path",
    name: r.name,
    index,
    applied,
    bones,
    slot: slotIndexOf(r.slot),
    slotBone: indexOf(r.slotBone),
    attachment: -1,
    pathVertices: 0,
    closed: r.path?.closed ?? false,
    constantSpeed: r.path?.constantSpeed ?? true,
    lengths: Float64Array.from(r.path?.lengths ?? []),
    positionMode: r.positionMode === "fixed" ? PATH_POSITION_FIXED : PATH_POSITION_PERCENT,
    spacingMode: r.spacingMode === "fixed" ? PATH_SPACING_FIXED : r.spacingMode === "percent" ? PATH_SPACING_PERCENT : r.spacingMode === "proportional" ? PATH_SPACING_PROPORTIONAL : PATH_SPACING_LENGTH,
    rotateMode: r.rotateMode === "chain" ? PATH_ROTATE_CHAIN : r.rotateMode === "chainScale" ? PATH_ROTATE_CHAIN_SCALE : PATH_ROTATE_TANGENT,
    offsetRotation: r.offsetRotation,
    position: r.position,
    spacing: r.spacing,
    mixRotate: r.mixRotate,
    mixX: r.mixX,
    mixY: r.mixY,
    slotEventAt: ev === null ? -1 : ev.at,
    slotEventAfter: ev?.when === "after",
    setup: r
  };
}
function compileTransform(r, index, applied, bones, indexOf) {
  const fromProperty = [];
  const fromOffset = [];
  const toStart = [];
  const toEnd = [];
  const toProperty = [];
  const toOffset = [];
  const toScale = [];
  const toMax = [];
  for (const from of r.properties) {
    fromProperty.push(TRANSFORM_PROPERTIES.indexOf(from.property));
    fromOffset.push(from.offset);
    toStart.push(toProperty.length);
    for (const to of from.to) {
      toProperty.push(TRANSFORM_PROPERTIES.indexOf(to.property));
      toOffset.push(to.offset);
      toScale.push(to.scale);
      toMax.push(to.max);
    }
    toEnd.push(toProperty.length);
  }
  return {
    kind: "transform",
    name: r.name,
    index,
    applied,
    bones,
    source: indexOf(r.source),
    fromProperty: Int32Array.from(fromProperty),
    fromOffset: Float64Array.from(fromOffset),
    toStart: Int32Array.from(toStart),
    toEnd: Int32Array.from(toEnd),
    toProperty: Int32Array.from(toProperty),
    toOffset: Float64Array.from(toOffset),
    toScale: Float64Array.from(toScale),
    toMax: Float64Array.from(toMax),
    offsets: Float64Array.from(TRANSFORM_PROPERTIES.map((p) => r.offsets[p])),
    mixes: Float64Array.from(TRANSFORM_PROPERTIES.map((p) => r.mixes[p])),
    clamp: r.clamp,
    localSource: r.localSource,
    localTarget: r.localTarget,
    additive: r.additive
  };
}
function compileAnimation(anim, refusals, ignoreEvents, boneIndex2, slotIndex, slots, constraints, doc, resolve) {
  const tl = anim.timelines;
  const name = anim.name;
  let cursors = 0;
  const deform = tl.attachments.filter((a) => a.deform !== null);
  const sequence = tl.attachments.filter((a) => a.sequence !== null);
  if (sequence.length > 0) refusals.note("sequence-timeline", `${sequence.length} sequence timeline(s): ${sequence.slice(0, 3).map((a) => `${a.skin}/${a.slot}/${a.attachment}`).join(", ")}${sequence.length > 3 ? ", …" : ""}`, name);
  let drawOrder = null;
  if (tl.drawOrder.length > 0) {
    const ns = slots.length;
    const orders = new Int32Array(tl.drawOrder.length * ns).fill(-1);
    const moved = new Uint8Array(ns);
    for (let i = 0; i < tl.drawOrder.length; i++) {
      const base = i * ns;
      moved.fill(0);
      for (const m of tl.drawOrder[i].moves) {
        orders[base + m.slot + m.offset] = m.slot;
        moved[m.slot] = 1;
      }
      for (let s = 0, d = 0; s < ns; s++) {
        if (moved[s] !== 0) continue;
        while (orders[base + d] !== -1) d++;
        orders[base + d] = s;
        d++;
      }
    }
    drawOrder = { curve: compileCurve(tl.drawOrder, 0), cursor: cursors++, orders };
  }
  const lastBy = (targets) => new Map(targets.map((t) => [t.name, t]));
  const bones = [];
  const byTarget = /* @__PURE__ */ new Map();
  const compileBones = (target, forSlider) => {
    const cached = byTarget.get(target);
    if (cached !== void 0) return cached;
    const keyed = [];
    byTarget.set(target, keyed);
    const bone2 = boneIndex2.get(target.name);
    if (bone2 === void 0) return keyed;
    for (const t of target.timelines) {
      if (t.kind === "inherit") {
        if (!forSlider) refusals.note("inherit-timeline", `bone "${target.name}" keys its inherit mode`, name);
        else for (const c of constraints) if (c.kind === "slider" && c.setup.animation === name) {
          refusals.note("inherit-timeline", `slider "${c.name}" applies animation "${name}" whose bone "${target.name}" keys its inherit mode`);
        }
        continue;
      }
      const spec = BONE_KINDS[t.kind];
      keyed.push({ bone: bone2, curve: compileCurve(t.keys, spec.length), cursor: cursors++, fields: Int32Array.from(spec.map((s) => s[0])), multiply: Uint8Array.from(spec.map((s) => s[1])) });
    }
    return keyed;
  };
  for (const target of lastBy(tl.bones).values()) bones.push(...compileBones(target, false));
  const sliderBones = constraints.some((c) => c.kind === "slider" && c.setup.animation === name) ? tl.bones.flatMap((target) => compileBones(target, true)) : [];
  const slotTimelines = [];
  const keyedSlots = [...lastBy(tl.slots).values()].flatMap((target) => {
    const si = slotIndex.get(target.name);
    return si === void 0 ? [] : [{ si, target }];
  }).sort((a, b) => a.si - b.si);
  for (const { si, target } of keyedSlots) {
    if (!slots[si].live) continue;
    for (const t of target.timelines) {
      if (t.kind === "attachment") {
        const ids = Int32Array.from(t.keys.map((k) => resolve(si, k.name ?? null)));
        slotTimelines.push({ slot: si, curve: compileCurve(t.keys, 0), cursor: cursors++, attachments: ids, channels: null });
      } else {
        const channels2 = COLOUR_CHANNELS[t.kind];
        slotTimelines.push({ slot: si, curve: compileCurve(t.keys, channels2.length), cursor: cursors++, attachments: null, channels: Int32Array.from(channels2) });
      }
    }
  }
  const constraintTimelines = constraints.map(() => null);
  for (const c of constraints) {
    if (c.kind === "ik") {
      const keyed = anim.constraints.ik.find((x) => x.name === c.name);
      if (keyed === void 0) continue;
      constraintTimelines[c.index] = { constraint: c.index, curve: compileCurve(keyed.keys, 2), cursor: cursors++, flags: Uint8Array.from(keyed.keys.map((k) => ikFlags(k.flags.bendPositive, k.flags.compress, k.flags.stretch))) };
    } else if (c.kind === "transform") {
      const keyed = anim.constraints.transform.find((x) => x.name === c.name);
      if (keyed === void 0) continue;
      constraintTimelines[c.index] = { constraint: c.index, curve: compileCurve(keyed.keys, TRANSFORM_PROPERTIES.length), cursor: cursors++, flags: null };
    }
  }
  const sliders = constraints.map((c) => {
    if (c.kind !== "slider") return null;
    const keyed = anim.constraints.slider.find((t) => t.name === c.name);
    if (keyed === void 0) return null;
    return { time: keyed.time === null ? null : compileCurve(keyed.time, 1), mix: keyed.mix === null ? null : compileCurve(keyed.mix, 1), timeCursor: cursors++, mixCursor: cursors++ };
  });
  const paths = constraints.map((c) => {
    if (c.kind !== "path") return null;
    const keyed = anim.constraints.path.find((t) => t.name === c.name);
    if (keyed === void 0) return null;
    return {
      position: keyed.position === void 0 ? null : compileCurve(keyed.position, 1),
      spacing: keyed.spacing === void 0 ? null : compileCurve(keyed.spacing, 1),
      mix: keyed.mix === void 0 ? null : compileCurve(keyed.mix, 3),
      positionCursor: cursors++,
      spacingCursor: cursors++,
      mixCursor: cursors++
    };
  });
  const physics = (anim.constraints.physicsKeyed ?? []).map((t) => ({
    kind: t.kind,
    cursor: cursors++,
    curve: compileCurve(t.keys, t.kind === "reset" ? 0 : 1),
    targets: Int32Array.from(constraints.filter((c) => c.kind === "physics" && c.applied && (t.name === "*" ? t.kind === "reset" || c.setup.global[t.kind] : c.name === t.name)).map((c) => c.index))
  }));
  const deforms = deform.map((a) => {
    const g = doc.skins.find((s) => s.name === a.skin)?.attachments[a.slot]?.[a.attachment]?.geometry;
    if (g === void 0 || g.kind === "region" || g.kind === "linkedmesh") throw new RuntimeInputError(`deform "${a.skin}/${a.slot}/${a.attachment}" has no vertex geometry (readModel refuses it first)`);
    const keys = a.deform;
    const arrays = keys.map((k) => heldArray(g.vertices, k));
    return { identity: `${a.skin}/${a.slot}/${a.attachment}`, cursor: cursors++, curve: compileDeformCurve(keys), count: arrays[0].length, held: Float64Array.from(arrays.flat()) };
  });
  return { name, duration: tl.duration, physics, sliders, paths, deforms, bones, sliderBones, slots: slotTimelines, drawOrder, constraints: constraintTimelines, cursors, events: tl.events.length, eventKeys: Object.freeze(ignoreEvents ? [] : tl.events.map((key) => Object.freeze({ name: key.name, time: key.time, int: key.int, float: key.float, string: key.string, volume: key.volume ?? 0, balance: key.balance ?? 0 }))) };
}
class RuntimeClipBuffer {
  constructor(triangles, polygonVertices) {
    this.vertexCount = 0;
    this.triangleCount = 0;
    this.clipped = false;
    const points = triangles * Math.max(3, polygonVertices * (polygonVertices + 3));
    if (!Number.isSafeInteger(points) || points < 0) throw new Error("runtime clip: output capacity is not a safe non-negative integer");
    this.vertices = new Float32Array(points * 2);
    this.uvs = new Float32Array(points * 2);
    this.triangles = new Int32Array(points * 3);
    this.sources = new Int32Array(points);
  }
}
class RuntimeClipper {
  constructor(maxPolygonVertices) {
    this.maxPolygonVertices = maxPolygonVertices;
    this.nativeRows = false;
    this.tri = new Float64Array(6);
    this.uv = new Float64Array(6);
    this.regionsCount = 0;
    this.inverse = false;
    this.cut = false;
    this.n = 0;
    const n = Math.max(3, maxPolygonVertices);
    this.points = new Float64Array(n * 2);
    this.ring = new Int32Array(n);
    this.work = new Int32Array(n);
    this.sorted = new Int32Array(n);
    this.hull = new Int32Array(n * 2);
    this.pieces = new Int32Array(n * n);
    this.sizes = new Int32Array(n);
    this.merged = new Int32Array(n * 2);
    this.regions = new Float64Array(n * n * 2);
    this.regionSizes = new Int32Array(n);
    this.a = new Float64Array((n * 2 + 16) * 2);
    this.b = new Float64Array(this.a.length);
    this.outside = new Float64Array(this.a.length);
  }
  cross(a, b, c) {
    const p = this.points;
    return (p[b * 2] - p[a * 2]) * (p[c * 2 + 1] - p[a * 2 + 1]) - (p[b * 2 + 1] - p[a * 2 + 1]) * (p[c * 2] - p[a * 2]);
  }
  area(indices, n) {
    const p = this.points;
    let area = 0;
    for (let i = 0; i < n; i++) {
      const a = indices[i] * 2, b = indices[(i + 1) % n] * 2;
      area += p[a] * p[b + 1] - p[b] * p[a + 1];
    }
    return area;
  }
  convex(indices, n, start = 0) {
    let sign = 0;
    for (let i = 0; i < n; i++) {
      const p = this.points, a = indices[start + i] * 2, b = indices[start + (i + 1) % n] * 2, c = indices[start + (i + 2) % n] * 2;
      const cross = (p[b] - p[a]) * (p[c + 1] - p[b + 1]) - (p[b + 1] - p[a + 1]) * (p[c] - p[b]);
      if (cross === 0) return false;
      const next = Math.sign(cross);
      if (sign === 0) sign = next;
      else if (sign !== next) return false;
    }
    return true;
  }
  on(a, b, r) {
    const p = this.points;
    return Math.min(p[a * 2], p[b * 2]) <= p[r * 2] && p[r * 2] <= Math.max(p[a * 2], p[b * 2]) && Math.min(p[a * 2 + 1], p[b * 2 + 1]) <= p[r * 2 + 1] && p[r * 2 + 1] <= Math.max(p[a * 2 + 1], p[b * 2 + 1]);
  }
  meet(a, b, c, d) {
    const d1 = this.cross(c, d, a), d2 = this.cross(c, d, b), d3 = this.cross(a, b, c), d4 = this.cross(a, b, d);
    if ((d1 > 0 && d2 < 0 || d1 < 0 && d2 > 0) && (d3 > 0 && d4 < 0 || d3 < 0 && d4 > 0)) return true;
    return d1 === 0 && this.on(c, d, a) || d2 === 0 && this.on(c, d, b) || d3 === 0 && this.on(a, b, c) || d4 === 0 && this.on(a, b, d);
  }
  region(indices, n, r, start = 0) {
    const p = this.points;
    let area = 0;
    for (let i = 0; i < n; i++) {
      const a = indices[start + i] * 2, b = indices[start + (i + 1) % n] * 2;
      area += p[a] * p[b + 1] - p[b] * p[a + 1];
    }
    const base = r * this.maxPolygonVertices * 2;
    for (let i = 0; i < n; i++) {
      const j = indices[start + (area > 0 ? n - 1 - i : i)] * 2;
      this.regions[base + i * 2] = p[j];
      this.regions[base + i * 2 + 1] = p[j + 1];
    }
    this.regionSizes[r] = n;
  }
  makeHull(count) {
    const idx = this.sorted, p = this.points, h = this.hull;
    for (let i = 0; i < count; i++) {
      const v = this.ring[i];
      let j = i;
      while (j > 0) {
        const u = idx[j - 1];
        if (p[u * 2] < p[v * 2] || p[u * 2] === p[v * 2] && p[u * 2 + 1] <= p[v * 2 + 1]) break;
        idx[j] = u;
        j--;
      }
      idx[j] = v;
    }
    let used = 0;
    for (let i = 0; i < count; i++) {
      const v = idx[i];
      while (used >= 2 && this.cross(h[used - 2], h[used - 1], v) <= 0) used--;
      h[used++] = v;
    }
    used--;
    const lower = used;
    for (let i = count - 1; i >= 0; i--) {
      const v = idx[i];
      while (used >= lower + 2 && this.cross(h[used - 2], h[used - 1], v) <= 0) used--;
      h[used++] = v;
    }
    return used - 1;
  }
  plan(inverse, convex) {
    this.nativeRows = false;
    const n = this.n, p = this.points, ring = this.ring;
    let repeats = 0, distinct = 0;
    for (let i = 0; i < n; i++) {
      ring[i] = i;
      for (let j2 = i + 1; j2 < n; j2++) if (p[i * 2] === p[j2 * 2] && p[i * 2 + 1] === p[j2 * 2 + 1]) repeats++;
      const j = (i + 1) % n;
      if (p[i * 2] !== p[j * 2] || p[i * 2 + 1] !== p[j * 2 + 1]) this.work[distinct++] = i;
    }
    if (repeats > 0) {
      if (!inverse && distinct === n - repeats && distinct >= 3 && this.convex(this.work, distinct)) {
        this.regionsCount = 1;
        this.inverse = false;
        this.region(ring, n, 0);
        return false;
      }
      throw new Error("runtime clip: polygon has repeated vertices unsupported by clipShapeOf");
    }
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, k = (i + 2) % n;
      if (this.cross(i, j, k) === 0 && (p[k * 2] - p[j * 2]) * (p[i * 2] - p[j * 2]) + (p[k * 2 + 1] - p[j * 2 + 1]) * (p[i * 2 + 1] - p[j * 2 + 1]) > 0) throw new Error("runtime clip: neighbouring polygon edges fold back");
      for (let q = i + 2; q < n; q++) if (!(i === 0 && q === n - 1) && this.meet(i, j, q, (q + 1) % n)) throw new Error("runtime clip: polygon edges cross or touch");
    }
    const originalConvex = this.convex(ring, n);
    this.nativeRows = !inverse && originalConvex;
    let count = n;
    for (let changed = true; changed && count > 3; ) {
      changed = false;
      for (let i = 0; i < count; i++) if (this.cross(ring[(i + count - 1) % count], ring[i], ring[(i + 1) % count]) === 0) {
        ring.copyWithin(i, i + 1, count);
        count--;
        changed = true;
        break;
      }
    }
    if (count === 3 && this.cross(ring[0], ring[1], ring[2]) === 0) throw new Error("runtime clip: every polygon vertex lies on one line");
    this.inverse = inverse;
    if (inverse || !originalConvex && convex) {
      this.regionsCount = 1;
      this.region(this.hull, this.makeHull(count), 0);
      return false;
    }
    if (originalConvex) {
      for (let i = 0; i < n; i++) ring[i] = i;
      this.regionsCount = 1;
      this.region(ring, n, 0);
      return false;
    }
    if (this.area(ring, count) < 0) for (let i = 0; i < count / 2; i++) {
      const j = count - 1 - i, v = ring[i];
      ring[i] = ring[j];
      ring[j] = v;
    }
    this.work.set(ring);
    let left = count, pieces = 0;
    while (left > 3) {
      let found = false;
      for (let k = 0; k < left; k++) {
        const a = this.work[(k + left - 1) % left], b = this.work[k], c = this.work[(k + 1) % left];
        if (this.cross(a, b, c) <= 0) continue;
        let inside = false;
        for (let j = 0; j < left; j++) {
          const v = this.work[j];
          if (v !== a && v !== b && v !== c && this.cross(a, b, v) >= 0 && this.cross(b, c, v) >= 0 && this.cross(c, a, v) >= 0) {
            inside = true;
            break;
          }
        }
        if (inside) continue;
        const base = pieces * this.maxPolygonVertices;
        this.pieces[base] = a;
        this.pieces[base + 1] = b;
        this.pieces[base + 2] = c;
        this.sizes[pieces++] = 3;
        this.work.copyWithin(k, k + 1, left);
        left--;
        found = true;
        break;
      }
      if (!found) throw new Error("runtime clip: no ear left in a polygon held simple");
    }
    for (let i = 0; i < 3; i++) this.pieces[pieces * this.maxPolygonVertices + i] = this.work[i];
    this.sizes[pieces++] = 3;
    for (let changed = true; changed; ) {
      changed = false;
      search: for (let a = 0; a < pieces; a++) for (let b = a + 1; b < pieces; b++) {
        const an = this.sizes[a], bn = this.sizes[b], ab = a * this.maxPolygonVertices, bb = b * this.maxPolygonVertices;
        for (let i = 0; i < an; i++) {
          const u = this.pieces[ab + i], v = this.pieces[ab + (i + 1) % an];
          let j = -1;
          for (let k = 0; k < bn; k++) if (this.pieces[bb + k] === v) {
            j = k;
            break;
          }
          if (j < 0 || this.pieces[bb + (j + 1) % bn] !== u) continue;
          let size = 0;
          for (let k = 0; k <= i; k++) this.merged[size++] = this.pieces[ab + k];
          for (let k = (j + 2) % bn; k !== j; k = (k + 1) % bn) this.merged[size++] = this.pieces[bb + k];
          for (let k = i + 1; k < an; k++) this.merged[size++] = this.pieces[ab + k];
          let strict = true;
          for (let k = 0; k < size; k++) if (this.cross(this.merged[(k + size - 1) % size], this.merged[k], this.merged[(k + 1) % size]) <= 0) {
            strict = false;
            break;
          }
          if (!strict) continue;
          for (let k = 0; k < size; k++) this.pieces[ab + k] = this.merged[k];
          this.sizes[a] = size;
          this.pieces.copyWithin(bb, bb + this.maxPolygonVertices, pieces * this.maxPolygonVertices);
          this.sizes.copyWithin(b, b + 1, pieces);
          pieces--;
          changed = true;
          break search;
        }
      }
    }
    this.regionsCount = pieces;
    for (let i = 0; i < pieces; i++) this.region(this.pieces, this.sizes[i], i, i * this.maxPolygonVertices);
    return pieces > 1;
  }
  /** Plan again after float32 conversion exactly when clipThrough first finds pieces. */
  prepare(polygon, offset, count, inverse, convex) {
    this.n = count / 2;
    if (!Number.isInteger(this.n) || this.n < 3 || this.n > this.maxPolygonVertices) throw new Error("runtime clip: polygon vertex count exceeds its load-time capacity");
    for (let i = 0; i < count; i++) {
      const value = polygon[offset + i];
      if (!Number.isFinite(value)) throw new Error("runtime clip: polygon contains a non-finite coordinate");
      this.points[i] = value;
    }
    const replan = this.plan(inverse, convex), nativeRows = this.nativeRows;
    if (replan) {
      for (let i = 0; i < count; i++) this.points[i] = Math.fround(polygon[offset + i]);
      this.plan(inverse, convex);
    }
    this.nativeRows = nativeRows;
  }
  half(input, n, px, py, qx, qy, out) {
    let size = 0;
    this.cut = false;
    const ex = qx - px, ey = qy - py;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, sx = input[i * 2], sy = input[i * 2 + 1], tx = input[j * 2], ty = input[j * 2 + 1];
      const si = ex * (sy - py) - ey * (sx - px) < 0, ei = ex * (ty - py) - ey * (tx - px) < 0;
      if (!si || !ei) this.cut = true;
      if (si !== ei) {
        const dx = tx - sx, dy = ty - sy, t = (ex * (sy - py) - ey * (sx - px)) / (ey * dx - ex * dy);
        if (size * 2 + 2 > out.length) throw new Error("runtime clip: scratch polygon exceeds its load-time capacity");
        out[size * 2] = sx + t * dx;
        out[size * 2 + 1] = sy + t * dy;
        size++;
      }
      if (ei) {
        if (size * 2 + 2 > out.length) throw new Error("runtime clip: scratch polygon exceeds its load-time capacity");
        out[size * 2] = tx;
        out[size * 2 + 1] = ty;
        size++;
      }
    }
    return size;
  }
  emit(points, count, cut, source, out) {
    if (count < 3) return;
    if ((out.vertexCount + count) * 2 > out.vertices.length || out.triangleCount + count - 2 > out.sources.length) throw new Error("runtime clip: output exceeds its load-time capacity");
    const tri = this.tri, uv = this.uv, base = out.vertexCount;
    const d0 = tri[3] - tri[5], d1 = tri[4] - tri[2], d2 = tri[0] - tri[4], d4 = tri[5] - tri[1], d = 1 / (d0 * d2 + d1 * (tri[1] - tri[5]));
    for (let i = 0; i < count; i++) {
      const x = cut ? points[i * 2] : tri[i * 2], y = cut ? points[i * 2 + 1] : tri[i * 2 + 1], at = out.vertexCount++ * 2;
      out.vertices[at] = x;
      out.vertices[at + 1] = y;
      if (!cut) {
        out.uvs[at] = uv[i * 2];
        out.uvs[at + 1] = uv[i * 2 + 1];
      } else {
        const a = (d0 * (x - tri[4]) + d1 * (y - tri[5])) * d, b = (d4 * (x - tri[4]) + d2 * (y - tri[5])) * d, c = 1 - a - b;
        out.uvs[at] = uv[0] * a + uv[2] * b + uv[4] * c;
        out.uvs[at + 1] = uv[1] * a + uv[3] * b + uv[5] * c;
      }
    }
    for (let i = base * 2; i < out.vertexCount * 2; i++) if (!Number.isFinite(out.vertices[i]) || !Number.isFinite(out.uvs[i])) throw new Error(`runtime clip: triangle ${source} produced a non-finite clipped coordinate or UV`);
    for (let i = 1; i + 1 < count; i++) {
      const at = out.triangleCount * 3;
      out.triangles[at] = base;
      out.triangles[at + 1] = base + i;
      out.triangles[at + 2] = base + i + 1;
      out.sources[out.triangleCount++] = source;
    }
  }
  clip(vertices, offset, triangles, uvs, out) {
    out.vertexCount = 0;
    out.triangleCount = 0;
    out.clipped = this.inverse;
    for (let k = 0; k < triangles.length; k += 3) {
      for (let j = 0; j < 3; j++) {
        const n = triangles[k + j] * 2;
        this.tri[j * 2] = vertices[offset + n];
        this.tri[j * 2 + 1] = vertices[offset + n + 1];
        this.uv[j * 2] = Math.fround(uvs[n]);
        this.uv[j * 2 + 1] = Math.fround(uvs[n + 1]);
      }
      if (!this.inverse) for (let r = 0; r < this.regionsCount; r++) {
        let input = this.a, output = this.b, count = 3, cut = false;
        for (let i = 0; i < 6; i++) input[i] = this.tri[i];
        const n = this.regionSizes[r], base = r * this.maxPolygonVertices * 2;
        for (let e = 0; e < n && count > 0; e++) {
          const p = base + e * 2, q = base + (e + 1) % n * 2;
          count = this.half(input, count, this.regions[p], this.regions[p + 1], this.regions[q], this.regions[q + 1], output);
          cut ||= this.cut;
          const swap = input;
          input = output;
          output = swap;
        }
        out.clipped ||= cut;
        this.emit(input, count, cut, k / 3, out);
      }
      else {
        let input = this.a, output = this.b, count = 3, cutSoFar = false;
        for (let i = 0; i < 6; i++) input[i] = this.tri[i];
        const n = this.regionSizes[0];
        for (let e = 0; e < n && count > 0; e++) {
          const p = e * 2, q = (e + 1) % n * 2, px = this.regions[p], py = this.regions[p + 1], qx = this.regions[q], qy = this.regions[q + 1];
          const outside = this.half(input, count, qx, qy, px, py, this.outside), cut = this.cut || cutSoFar;
          this.emit(this.outside, outside, cut, k / 3, out);
          count = this.half(input, count, px, py, qx, qy, output);
          cutSoFar ||= this.cut;
          const swap = input;
          input = output;
          output = swap;
        }
      }
    }
  }
}
class RuntimeDrawClipper {
  constructor(model) {
    this.model = model;
    this.nativeRows = true;
    this.clipCount = 0;
    this.drawCount = 0;
    const triangles = [], uvs = [], maxTriangles = new Int32Array(model.slots.length);
    let maxPolygon = 3;
    for (const at of model.attachments) {
      const t = at.clipTopology?.triangles ?? null, uv = at.clipTopology?.uvs ?? null;
      if (at.clip !== void 0) maxPolygon = Math.max(maxPolygon, at.count / 2);
      triangles.push(t);
      uvs.push(uv);
      if (t !== null) maxTriangles[at.slot] = Math.max(maxTriangles[at.slot], t.length / 3);
    }
    this.triangles = triangles;
    this.uvs = uvs;
    this.clipper = new RuntimeClipper(maxPolygon);
    this.clipSlots = new Int32Array(model.slots.length);
    this.drawSlots = new Int32Array(model.slots.length);
    this.outputs = Array.from(maxTriangles, (n) => new RuntimeClipBuffer(n, maxPolygon));
  }
  /** pose.computeVertices() must precede this walk. Omission is a diagnostic plant only. */
  frame(pose, omit = false) {
    if (pose.model !== this.model) throw new Error("runtime clip draw: pose differs from the prepared model");
    this.clipCount = 0;
    this.drawCount = 0;
    this.nativeRows = true;
    let active = false, end = null;
    for (let i = 0; i < pose.drawOrder.length; i++) {
      const s = pose.drawOrder[i], slot = this.model.slots[s], shown = pose.shown[s], at = shown < 0 ? null : this.model.attachments[shown];
      if (at?.clip !== void 0) {
        this.clipSlots[this.clipCount++] = s;
        if (active && end === slot.name) active = false;
        if (!omit && !active && this.model.active[at.bone] === 1) {
          this.clipper.prepare(pose.vertices, at.offset, at.count, at.clip.inverse, at.clip.convex);
          this.nativeRows &&= this.clipper.nativeRows;
          active = true;
          end = at.clip.end;
        }
        continue;
      }
      if (active && at !== null) {
        const triangles = this.triangles[shown], uvs = this.uvs[shown];
        if (triangles !== null && uvs !== null) {
          this.clipper.clip(pose.vertices, at.offset, triangles, uvs, this.outputs[s]);
          this.drawSlots[this.drawCount++] = s;
        }
      }
      if (active && end === slot.name) active = false;
    }
  }
}
const PI2 = RUNTIME_PI * 2;
const INV_PI2 = 1 / PI2;
function freshPhysicsState() {
  return { pending: true, lastTime: 0, remaining: 0, ux: 0, uy: 0, cx: 0, cy: 0, tx: 0, ty: 0, xOffset: 0, xLag: 0, xVelocity: 0, yOffset: 0, yLag: 0, yVelocity: 0, rotateOffset: 0, rotateLag: 0, rotateVelocity: 0, scaleOffset: 0, scaleLag: 0, scaleVelocity: 0 };
}
function resetPhysicsState(s, time) {
  s.remaining = 0;
  s.lastTime = time;
  s.pending = true;
  s.xOffset = s.xLag = s.xVelocity = 0;
  s.yOffset = s.yLag = s.yVelocity = 0;
  s.rotateOffset = s.rotateLag = s.rotateVelocity = 0;
  s.scaleOffset = s.scaleLag = s.scaleVelocity = 0;
}
function stepRuntimePhysics(r, s, w, boneOffset, length, time, reset, env) {
  const mix = r.mix;
  if (mix === 0) return false;
  const x = r.x > 0, y = r.y > 0, rotateOrShearX = r.rotate > 0 || r.shearX > 0, scaleX = r.scaleX > 0;
  const l = length;
  if (reset) resetPhysicsState(s, time);
  const delta = Math.max(time - s.lastTime, 0);
  const shown = Math.max(0, 1 - s.remaining / r.step);
  s.remaining += delta;
  s.lastTime = time;
  const bx = w[boneOffset + 4];
  const by = w[boneOffset + 5];
  let z = 0;
  if (s.pending) {
    s.pending = false;
    s.ux = bx;
    s.uy = by;
  } else {
    let a = s.remaining;
    const i = r.inertia;
    const t = r.step;
    const f = r.referenceScale;
    let d = -1;
    const qx = r.limit * delta;
    const qy = qx;
    if (x || y) {
      if (x) {
        const u = (s.ux - bx) * i;
        s.xOffset += u > qx ? qx : u < -qx ? -qx : u;
        s.ux = bx;
      }
      if (y) {
        const u = (s.uy - by) * i;
        s.yOffset += u > qy ? qy : u < -qy ? -qy : u;
        s.uy = by;
      }
      if (a >= t) {
        d = Math.pow(r.damping, 60 * t);
        const m = r.massInverse * t;
        const e = r.strength;
        const wind = r.wind * f;
        const g = r.gravity * f;
        const ax = wind * env[0] + g * env[2];
        const ay = wind * env[1] + g * env[3];
        const xs = s.xOffset;
        const ys = s.yOffset;
        do {
          if (x) {
            s.xVelocity += (ax - s.xOffset * e) * m;
            s.xOffset += s.xVelocity * t;
            s.xVelocity *= d;
          }
          if (y) {
            s.yVelocity -= (ay + s.yOffset * e) * m;
            s.yOffset += s.yVelocity * t;
            s.yVelocity *= d;
          }
          a -= t;
        } while (a >= t);
        s.xLag = s.xOffset - xs;
        s.yLag = s.yOffset - ys;
      }
      z = Math.max(0, 1 - a / t);
      if (x) w[boneOffset + 4] += (s.xOffset - s.xLag * z) * mix * r.x;
      if (y) w[boneOffset + 5] += (s.yOffset - s.yLag * z) * mix * r.y;
    }
    if (rotateOrShearX || scaleX) {
      const ca = Math.atan2(w[boneOffset + 2], w[boneOffset + 0]);
      let c = 0;
      let sn = 0;
      let mr = 0;
      let dx = s.cx - w[boneOffset + 4];
      let dy = s.cy - w[boneOffset + 5];
      if (dx > qx) dx = qx;
      else if (dx < -qx) dx = -qx;
      if (dy > qy) dy = qy;
      else if (dy < -qy) dy = -qy;
      if (rotateOrShearX) {
        mr = (r.rotate + r.shearX) * mix;
        const lagged = s.rotateLag * shown;
        let rr = Math.atan2(dy + s.ty, dx + s.tx) - ca - (s.rotateOffset - lagged) * mr;
        s.rotateOffset += (rr - Math.ceil(rr * INV_PI2 - 0.5) * PI2) * i;
        rr = (s.rotateOffset - lagged) * mr + ca;
        c = Math.cos(rr);
        sn = Math.sin(rr);
        if (scaleX) {
          rr = l * Math.sqrt(w[boneOffset + 0] * w[boneOffset + 0] + w[boneOffset + 2] * w[boneOffset + 2]);
          if (rr > 0) s.scaleOffset += (dx * c + dy * sn) * i / rr;
        }
      } else {
        c = Math.cos(ca);
        sn = Math.sin(ca);
        const rr = l * Math.sqrt(w[boneOffset + 0] * w[boneOffset + 0] + w[boneOffset + 2] * w[boneOffset + 2]) - s.scaleLag * shown;
        if (rr > 0) s.scaleOffset += (dx * c + dy * sn) * i / rr;
      }
      a = s.remaining;
      if (a >= t) {
        if (d === -1) d = Math.pow(r.damping, 60 * t);
        const m = r.massInverse * t;
        const e = r.strength;
        const ax = r.wind * env[0] + r.gravity * env[2];
        const ay = r.wind * env[1] + r.gravity * env[3];
        const h = l / f;
        const rs = s.rotateOffset;
        const ss = s.scaleOffset;
        for (; ; ) {
          a -= t;
          if (scaleX) {
            s.scaleVelocity += (ax * c - ay * sn - s.scaleOffset * e) * m;
            s.scaleOffset += s.scaleVelocity * t;
            s.scaleVelocity *= d;
          }
          if (rotateOrShearX) {
            s.rotateVelocity -= ((ax * sn + ay * c) * h + s.rotateOffset * e) * m;
            s.rotateOffset += s.rotateVelocity * t;
            s.rotateVelocity *= d;
            if (a < t) break;
            const rr = s.rotateOffset * mr + ca;
            c = Math.cos(rr);
            sn = Math.sin(rr);
          } else if (a < t) break;
        }
        s.rotateLag = s.rotateOffset - rs;
        s.scaleLag = s.scaleOffset - ss;
      }
      z = Math.max(0, 1 - a / t);
    }
    s.remaining = a;
  }
  s.cx = w[boneOffset + 4];
  s.cy = w[boneOffset + 5];
  if (rotateOrShearX) {
    let angle = (s.rotateOffset - s.rotateLag * z) * mix;
    let sn = 0;
    let c = 0;
    let a = 0;
    if (r.shearX > 0) {
      let rr = 0;
      if (r.rotate > 0) {
        rr = angle * r.rotate;
        sn = Math.sin(rr);
        c = Math.cos(rr);
        a = w[boneOffset + 1];
        w[boneOffset + 1] = c * a - sn * w[boneOffset + 3];
        w[boneOffset + 3] = sn * a + c * w[boneOffset + 3];
      }
      rr += angle * r.shearX;
      sn = Math.sin(rr);
      c = Math.cos(rr);
      a = w[boneOffset + 0];
      w[boneOffset + 0] = c * a - sn * w[boneOffset + 2];
      w[boneOffset + 2] = sn * a + c * w[boneOffset + 2];
    } else {
      angle *= r.rotate;
      sn = Math.sin(angle);
      c = Math.cos(angle);
      a = w[boneOffset + 0];
      w[boneOffset + 0] = c * a - sn * w[boneOffset + 2];
      w[boneOffset + 2] = sn * a + c * w[boneOffset + 2];
      a = w[boneOffset + 1];
      w[boneOffset + 1] = c * a - sn * w[boneOffset + 3];
      w[boneOffset + 3] = sn * a + c * w[boneOffset + 3];
    }
  }
  if (scaleX) {
    const k = 1 + (s.scaleOffset - s.scaleLag * z) * mix * r.scaleX;
    w[boneOffset + 0] *= k;
    w[boneOffset + 2] *= k;
    if (r.scaleYMode === "Uniform") {
      w[boneOffset + 1] *= k;
      w[boneOffset + 3] *= k;
    } else if (r.scaleYMode === "Volume") {
      const magnitude = Math.abs(k);
      const transverse = magnitude >= 0.7 ? 1 / magnitude : 4 - 3.67347 * magnitude;
      w[boneOffset + 1] *= transverse;
      w[boneOffset + 3] *= transverse;
    }
  }
  s.tx = l * w[boneOffset + 0];
  s.ty = l * w[boneOffset + 2];
  return true;
}
const DEG = RUNTIME_DEG;
const TWO_PI = 2 * RUNTIME_PI;
const PATH_EPSILON = 1e-5;
const P_ROTATE = 0;
const P_X = 1;
const P_Y = 2;
const P_SCALE_X = 3;
const P_SCALE_Y = 4;
const PROPERTY_LOCAL = new Int32Array([L_ROTATION, L_X, L_Y, L_SCALE_X, L_SCALE_Y, L_SHEAR_Y]);
function wrap180(r) {
  return r > 180 ? r - 360 : r <= -180 ? r + 360 : r;
}
function volumeScaleY(scaleY, s) {
  return scaleY / (s < 0.7 ? 0.25 + s * 0.642857 : s);
}
const clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
class RuntimePose {
  constructor(model, options = {}) {
    this.trackTime = 0;
    this.time = 0;
    this.fired = [];
    this.eventTime = -1;
    this.current = null;
    this.pathSegmentEnds = new Float64Array(10);
    this.w = new Float64Array(WORLDS);
    this.physicsTime = 0;
    this.physicsLast = -1;
    this.physicsPhase = "none";
    this.physicsReady = false;
    this.environment = new Float64Array([1, 0, 0, 1]);
    this.model = model;
    this.clipping = model.attachments.some((at) => at.clip !== void 0) ? new RuntimeDrawClipper(model) : null;
    this.clock = options.clock;
    this.hasPhysics = model.constraints.some((c) => c.kind === "physics");
    this.physicsStates = model.constraints.map(() => freshPhysicsState());
    this.physicsRecords = model.constraints.map((c) => c.kind === "physics" ? { ...c.setup } : null);
    this.sliderTime = new Float64Array(model.constraints.length);
    this.sliderMix = new Float64Array(model.constraints.length);
    this.sliderAt = new Float64Array(model.constraints.length);
    const nb = model.boneNames.length;
    const ns = model.slots.length;
    const nc = model.constraints.length;
    this.physicsScope = new Uint8Array(nc);
    this.locals = new Float64Array(nb * LOCALS);
    this.world = new Float64Array(nb * WORLDS);
    this.light = new Float64Array(ns * 4);
    this.dark = new Float64Array(ns * 3);
    this.shown = new Int32Array(ns);
    this.drawOrder = new Int32Array(ns);
    for (let s = 0; s < ns; s++) this.drawOrder[s] = s;
    this.vertices = new Float64Array(model.vertexCount);
    this.deform = new Float64Array(model.deformCount);
    this.deformed = new Uint8Array(model.attachments.length);
    this.cursors = new Int32Array(Math.max(1, model.cursors)).fill(-1);
    this.ikMix = new Float64Array(nc);
    this.ikSoftness = new Float64Array(nc);
    this.ikFlags = new Uint8Array(nc);
    this.mixes = new Float64Array(nc * 6);
    this.pathValues = new Float64Array(nc * 5);
    this.pathSlotSign = new Int8Array(nc);
    const ms = model.maxPathSpaces;
    const mv = model.maxPathVertices;
    this.pathSpaces = new Float64Array(ms);
    this.pathLengths = new Float64Array(ms);
    this.pathPositions = new Float64Array(ms > 0 ? ms * 3 + 2 : 0);
    this.pathWorldPts = new Float64Array(mv);
    this.pathChain = new Float64Array(mv > 0 ? mv + 4 : 0);
    this.pathCurveEnds = new Float64Array(mv > 0 ? Math.ceil(mv / 6) + 1 : 0);
    this.changed = new Int32Array(model.scratch);
    this.inWorld = new Int32Array(model.scratch);
    this.changedMark = new Uint8Array(nb);
    this.inWorldMark = new Uint8Array(nb);
    this.below = new Uint8Array(nb);
    this.visit = new Uint8Array(nb);
  }
  /** Borrowed immutable event records, in delivery order, until the next apply/step. */
  get events() {
    return this.fired;
  }
  /** The animation this pose plays (a covered one: `model.animation` throws a `RuntimeRefusal` for a refused one), from track time 0. */
  setAnimation(name) {
    this.current = this.model.animation(name);
    this.physicsTime = 0;
    this.physicsLast = -1;
    this.physicsReady = false;
    for (let k = 0; k < this.physicsStates.length; k++) resetPhysicsState(this.physicsStates[k], 0);
    this.cursors.fill(-1);
    this.trackTime = 0;
    this.time = 0;
    this.eventTime = -1;
    this.fired.length = 0;
  }
  /**
   * Restore one animation's two clocks without delivering keys already passed.
   * A skin/view replacement uses the old pose's trackTime and wrapped time.
   * Unlike setAnimation + apply, restoration never replays the initial interval.
   */
  restore(name, trackTime, animationTime) {
    if (!Number.isFinite(trackTime)) throw new RuntimeInputError(`restore: track time ${trackTime} is not finite`);
    if (!Number.isFinite(animationTime)) throw new RuntimeInputError(`restore: animation time ${animationTime} is not finite`);
    this.setAnimation(name);
    this.trackTime = trackTime;
    if (!this.model.restoreEventsFromStart) this.eventTime = animationTime;
    this.apply(animationTime);
  }
  /** The setup pose: every constraint applied with its own values, every slot as it is set up. */
  setupPose(physics = "none") {
    this.physicsPhase = physics;
    this.current = null;
    this.time = 0;
    this.eventTime = -1;
    this.fired.length = 0;
    this.physicsValues(null, 0, false);
    this.locals.set(this.model.setup);
    this.hierarchy();
    this.slotValues(null, 0);
    this.deformValues(null, 0);
    this.constraintValues(null, 0);
    this.solveConstraints();
    this.sliderAttachments();
  }
  /** The animation posed at its time `t`, from the setup pose (the header). */
  apply(t, physics = "none", delta = 0) {
    const anim = this.current;
    if (anim === null) throw new RuntimeInputError("apply: no animation is set (setAnimation first)");
    if (!Number.isFinite(t)) throw new RuntimeInputError(`apply: the time ${t} is not finite`);
    if (!Number.isFinite(delta) || delta < 0) throw new RuntimeInputError(`apply: physics delta ${delta} is not finite and at or above 0`);
    this.physicsPhase = physics;
    this.physicsValues(anim, t, physics !== "none");
    if (physics !== "none") {
      this.physicsTime += delta;
      this.physicsReady = true;
    }
    this.collectEvents(anim, t);
    this.time = t;
    this.boneTimelines(anim, t);
    this.hierarchy();
    this.slotValues(anim, t);
    this.deformValues(anim, t);
    this.constraintValues(anim, t);
    this.solveConstraints();
    this.sliderAttachments();
  }
  /** One step of a looping track: the track time moved by `dt`, the animation posed at it wrapped by the duration (`loopedTime` in src/core/raw.ts). */
  step(dt) {
    const anim = this.current;
    if (anim === null) throw new RuntimeInputError("step: no animation is set (setAnimation first)");
    if (!Number.isFinite(dt) || dt < 0) throw new RuntimeInputError(`step: delta ${dt} is not finite and at or above 0`);
    if (!this.physicsReady && this.hasPhysics) {
      const lastEventTime = this.eventTime;
      this.apply(this.time, "reset", 0);
      this.eventTime = lastEventTime;
    }
    const moved = this.clock === void 0 ? dt : this.clock(dt);
    if (!Number.isFinite(moved) || moved < 0) throw new RuntimeInputError(`step: physics clock moved by ${moved}, not finite and at or above 0`);
    this.trackTime += dt;
    this.apply(anim.duration === 0 ? 0 : this.trackTime % anim.duration, "update", moved);
  }
  /** The oracle interval (last,t], tail then head on a wrap; never copies a payload. */
  collectEvents(anim, t) {
    const last = this.eventTime;
    const wrapped = t < last;
    const keys = anim.eventKeys;
    let count = 0;
    if (wrapped) {
      for (let i = 0; i < keys.length; i++) if (keys[i].time > last) this.fired[count++] = keys[i];
    }
    for (let i = 0; i < keys.length; i++) {
      const key = keys[i];
      if (key.time <= t && (wrapped ? !this.model.eventWrapOffByOne || key.time > 0 : key.time > last)) this.fired[count++] = key;
    }
    this.fired.length = count;
    this.eventTime = t;
  }
  // ---------------------------------------------------------------------------
  // the bones
  // ---------------------------------------------------------------------------
  /** The setup locals with the bone timelines' values at `t` (`posedBones`): added, or multiplied for a scale; a channel before its timeline's first key at setup plus 0, or times 1. */
  boneTimelines(anim, t) {
    const L = this.locals;
    const S = this.model.setup;
    L.set(S);
    const timelines = anim.bones;
    for (let k = 0; k < timelines.length; k++) {
      const tl = timelines[k];
      const i = keyAt(tl.curve, this.cursors, tl.cursor, t);
      const o = tl.bone * LOCALS;
      const fields = tl.fields;
      for (let c = 0; c < fields.length; c++) {
        const at = o + fields[c];
        if (tl.multiply[c] === 1) L[at] = S[at] * (i < 0 ? 1 : channelValue(tl.curve, i, c, t));
        else L[at] = S[at] + (i < 0 ? 0 : channelValue(tl.curve, i, c, t));
      }
    }
  }
  /** Every bone's world transform from its locals, parents first (`worldTransforms`): an inactive bone as zeros. */
  hierarchy() {
    const nb = this.model.boneNames.length;
    for (let i = 0; i < nb; i++) this.poseBone(i, true);
  }
  /**
   * One bone's world transform from its locals under its parent's current
   * world (`worldTransforms` and the update order's `poseBone`). An inactive
   * bone is zeroed by the hierarchy (`fresh`) and left as it is by a repose.
   */
  poseBone(i, fresh) {
    const m = this.model;
    const W = this.world;
    const o = i * WORLDS;
    if (m.active[i] === 0) {
      if (fresh) {
        W[o + W_A] = 0;
        W[o + W_B] = 0;
        W[o + W_C] = 0;
        W[o + W_D] = 0;
        W[o + W_X] = 0;
        W[o + W_Y] = 0;
      }
      return;
    }
    const L = this.locals;
    const l = i * LOCALS;
    const x = L[l + L_X];
    const y = L[l + L_Y];
    const rotation = L[l + L_ROTATION];
    const scaleX = L[l + L_SCALE_X];
    const scaleY = L[l + L_SCALE_Y];
    const shearX = L[l + L_SHEAR_X];
    const shearY = L[l + L_SHEAR_Y];
    const parent = m.parents[i];
    if (parent < 0) {
      const xAngle = (rotation + shearX) * RAD;
      const yAngle = (rotation + 90 + shearY) * RAD;
      W[o + W_A] = Math.cos(xAngle) * scaleX;
      W[o + W_B] = Math.cos(yAngle) * scaleY;
      W[o + W_C] = Math.sin(xAngle) * scaleX;
      W[o + W_D] = Math.sin(yAngle) * scaleY;
      W[o + W_X] = x;
      W[o + W_Y] = y;
      return;
    }
    const q = parent * WORLDS;
    const pa = W[q + W_A];
    const pb = W[q + W_B];
    const pc = W[q + W_C];
    const pd = W[q + W_D];
    const px = W[q + W_X];
    const py = W[q + W_Y];
    switch (m.modes[i]) {
      case MODE_NORMAL: {
        const xAngle = (rotation + shearX) * RAD;
        const yAngle = (rotation + 90 + shearY) * RAD;
        const la = Math.cos(xAngle) * scaleX;
        const lb = Math.cos(yAngle) * scaleY;
        const lc = Math.sin(xAngle) * scaleX;
        const ld = Math.sin(yAngle) * scaleY;
        W[o + W_A] = pa * la + pb * lc;
        W[o + W_B] = pa * lb + pb * ld;
        W[o + W_C] = pc * la + pd * lc;
        W[o + W_D] = pc * lb + pd * ld;
        break;
      }
      case MODE_ONLY_TRANSLATION: {
        const xAngle = (rotation + shearX) * RAD;
        const yAngle = (rotation + 90 + shearY) * RAD;
        W[o + W_A] = Math.cos(xAngle) * scaleX;
        W[o + W_B] = Math.cos(yAngle) * scaleY;
        W[o + W_C] = Math.sin(xAngle) * scaleX;
        W[o + W_D] = Math.sin(yAngle) * scaleY;
        break;
      }
      case MODE_NO_ROTATION_OR_REFLECTION: {
        const xLengthSq = pa * pa + pc * pc;
        let c0;
        let c1;
        let c2;
        let c3;
        let r;
        if (xLengthSq > COLLAPSED_X_AXIS_SQ) {
          const k = Math.abs(pa * pd - pb * pc) / xLengthSq;
          c0 = pa;
          c1 = -pc * k;
          c2 = pc;
          c3 = pa * k;
          r = rotation - Math.atan2(pc, pa) * DEG;
        } else {
          c0 = 0;
          c1 = -pb;
          c2 = 0;
          c3 = pd;
          r = rotation - 90 + Math.atan2(pd, pb) * DEG;
        }
        const xAngle = (r + shearX) * RAD;
        const yAngle = (r + shearY + 90) * RAD;
        const la = Math.cos(xAngle) * scaleX;
        const lb = Math.cos(yAngle) * scaleY;
        const lc = Math.sin(xAngle) * scaleX;
        const ld = Math.sin(yAngle) * scaleY;
        W[o + W_A] = c0 * la + c1 * lc;
        W[o + W_B] = c0 * lb + c1 * ld;
        W[o + W_C] = c2 * la + c3 * lc;
        W[o + W_D] = c2 * lb + c3 * ld;
        break;
      }
      default: {
        const rr = rotation * RAD;
        const cos = Math.cos(rr);
        const sin = Math.sin(rr);
        const ux0 = pa * cos + pb * sin;
        const uy0 = pc * cos + pd * sin;
        const inverse = 1 / Math.sqrt(ux0 * ux0 + uy0 * uy0);
        const ux = ux0 * inverse;
        const uy = uy0 * inverse;
        const flip = m.modes[i] === MODE_NO_SCALE && pa * pd - pb * pc < 0 ? -1 : 1;
        const t0 = ux;
        const t1 = -uy * flip;
        const t2 = uy;
        const t3 = ux * flip;
        const xAngle = (0 + shearX) * RAD;
        const yAngle = (0 + 90 + shearY) * RAD;
        const la = Math.cos(xAngle) * scaleX;
        const lb = Math.cos(yAngle) * scaleY;
        const lc = Math.sin(xAngle) * scaleX;
        const ld = Math.sin(yAngle) * scaleY;
        W[o + W_A] = t0 * la + t1 * lc;
        W[o + W_B] = t0 * lb + t1 * ld;
        W[o + W_C] = t2 * la + t3 * lc;
        W[o + W_D] = t2 * lb + t3 * ld;
      }
    }
    W[o + W_X] = pa * x + pb * y + px;
    W[o + W_Y] = pc * x + pd * y + py;
  }
  // ---------------------------------------------------------------------------
  // the constraints
  // ---------------------------------------------------------------------------
  /** Each constraint's values at `t` (`posedRecords`): its own before its timeline's first key, else the keyed values through the setup blend and the key's flags. */
  constraintValues(anim, t) {
    const cs = this.model.constraints;
    for (let k = 0; k < cs.length; k++) {
      const c = cs[k];
      const tl = anim === null ? null : anim.constraints[k];
      const i = tl === null ? -1 : keyAt(tl.curve, this.cursors, tl.cursor, t);
      if (c.kind === "ik") {
        if (tl === null || i < 0) {
          this.ikMix[k] = c.mix;
          this.ikSoftness[k] = c.softness;
          this.ikFlags[k] = c.flags;
        } else {
          this.ikMix[k] = c.mix + (channelValue(tl.curve, i, 0, t) - c.mix) * 1;
          this.ikSoftness[k] = c.softness + (channelValue(tl.curve, i, 1, t) - c.softness) * 1;
          this.ikFlags[k] = tl.flags[i];
        }
      } else if (c.kind === "transform") {
        const o = k * 6;
        for (let p = 0; p < 6; p++) this.mixes[o + p] = tl === null || i < 0 ? c.mixes[p] : c.mixes[p] + (channelValue(tl.curve, i, p, t) - c.mixes[p]) * 1;
      } else if (c.kind === "slider") {
        const keyed = anim === null ? null : anim.sliders[k];
        let time = c.setup.time, mix = c.setup.mix;
        if (keyed !== null) {
          if (keyed.time !== null) {
            const q = keyAt(keyed.time, this.cursors, keyed.timeCursor, t);
            if (q >= 0) time += (channelValue(keyed.time, q, 0, t) - time) * 1;
          }
          if (keyed.mix !== null) {
            const q = keyAt(keyed.mix, this.cursors, keyed.mixCursor, t);
            if (q >= 0) mix += (channelValue(keyed.mix, q, 0, t) - mix) * 1;
          }
        }
        this.sliderTime[k] = time;
        this.sliderMix[k] = mix;
      } else if (c.kind === "path") {
        const keyed = anim === null ? null : anim.paths[k];
        let position = c.position;
        let spacing = c.spacing;
        let mixRotate = c.mixRotate;
        let mixX = c.mixX;
        let mixY = c.mixY;
        if (keyed !== null) {
          if (keyed.position !== null) {
            const q = keyAt(keyed.position, this.cursors, keyed.positionCursor, t);
            if (q >= 0) position = c.position + (channelValue(keyed.position, q, 0, t) - c.position) * 1;
          }
          if (keyed.spacing !== null) {
            const q = keyAt(keyed.spacing, this.cursors, keyed.spacingCursor, t);
            if (q >= 0) spacing = c.spacing + (channelValue(keyed.spacing, q, 0, t) - c.spacing) * 1;
          }
          if (keyed.mix !== null) {
            const q = keyAt(keyed.mix, this.cursors, keyed.mixCursor, t);
            if (q >= 0) {
              mixRotate = c.mixRotate + (channelValue(keyed.mix, q, 0, t) - c.mixRotate) * 1;
              mixX = c.mixX + (channelValue(keyed.mix, q, 1, t) - c.mixX) * 1;
              mixY = c.mixY + (channelValue(keyed.mix, q, 2, t) - c.mixY) * 1;
            }
          }
        }
        const o = k * 5;
        this.pathValues[o] = position;
        this.pathValues[o + 1] = spacing;
        this.pathValues[o + 2] = mixRotate;
        this.pathValues[o + 3] = mixX;
        this.pathValues[o + 4] = mixY;
      }
    }
  }
  /** Every applied constraint in the document's order, each followed by the update order's repose (`applyConstraints`). */
  solveConstraints() {
    const cs = this.model.constraints;
    const hasPath = this.model.hasPath;
    for (let k = 0; k < cs.length; k++) {
      if (hasPath) this.snapSlotBones(k, false);
      const c = cs[k];
      if (!c.applied) continue;
      if (c.kind === "ik") this.solveIk(c, k);
      else if (c.kind === "transform") this.solveTransform(c, k);
      else if (c.kind === "slider") this.solveSlider(c, k);
      else if (c.kind === "path") this.solvePath(c, k);
      else if (this.physicsPhase !== "none" && !this.model.omitPhysics) {
        const b = c.bones[0];
        if (stepRuntimePhysics(this.physicsRecords[k], this.physicsStates[k], this.world, b * WORLDS, this.model.lengths[b], this.physicsTime, this.physicsPhase === "reset", this.environment)) {
          this.changed[0] = this.inWorld[0] = b;
          this.repose(1, 1);
        }
      }
      if (hasPath) this.snapSlotBones(k, true);
    }
  }
  snapSlotBones(at, after) {
    const cs = this.model.constraints;
    const W = this.world;
    for (let k = 0; k < cs.length; k++) {
      const c = cs[k];
      if (c.kind !== "path" || c.slotEventAt !== at || c.slotEventAfter !== after || k === at && !after) continue;
      const sb = c.slotBone * WORLDS;
      this.pathSlotSign[k] = W[sb + W_A] * W[sb + W_D] - W[sb + W_B] * W[sb + W_C] > 0 ? 1 : -1;
    }
  }
  /** Reset where the consumer starts: the setup pose or animation pose zero. */
  resetPhysics(at = "animation") {
    this.physicsTime = 0;
    this.physicsLast = -1;
    for (let k = 0; k < this.physicsStates.length; k++) resetPhysicsState(this.physicsStates[k], 0);
    if (at === "animation") this.apply(0, "reset", 0);
    else {
      const current = this.current;
      this.setupPose("reset");
      this.current = current;
    }
    this.physicsReady = true;
  }
  checkPhysicsScope(scope) {
    if (scope === void 0) return null;
    if (!Array.isArray(scope)) throw new RuntimeInputError(`physics movement scope is ${String(scope)}, not an array of physics constraint names`);
    const selected = this.physicsScope;
    selected.fill(0);
    const cs = this.model.constraints;
    for (let i = 0; i < scope.length; i++) {
      const name = scope[i];
      if (typeof name !== "string") throw new RuntimeInputError(`physics movement scope name ${String(name)} is not a string`);
      let found;
      for (let k = 0; k < cs.length; k++) {
        if (cs[k].kind === "physics" && cs[k].name === name) {
          found = cs[k];
          break;
        }
      }
      if (found === void 0) {
        for (let k = 0; k < cs.length; k++) {
          if (cs[k].name === name) {
            found = cs[k];
            break;
          }
        }
      }
      if (found === void 0) throw new RuntimeInputError(`physics movement scope: no constraint "${name}"; this document declares [${cs.map((c) => c.name).join(", ")}]`);
      if (found.kind !== "physics") throw new RuntimeInputError(`physics movement scope: constraint "${name}" is ${found.kind}, not physics`);
      selected[found.index] = 1;
    }
    return this.model.ignorePhysicsScope ? null : selected;
  }
  /** External motion changes the previous origin, never the authored locals. */
  physicsTranslate(x, y, scope) {
    const selected = this.checkPhysicsScope(scope);
    if (!Number.isFinite(x) || !Number.isFinite(y)) throw new RuntimeInputError("physicsTranslate: x and y must be finite");
    for (let k = 0; k < this.physicsStates.length; k++) {
      if (selected !== null && selected[k] === 0) continue;
      const s = this.physicsStates[k];
      s.ux -= x;
      s.uy -= y;
      s.cx -= x;
      s.cy -= y;
    }
  }
  physicsRotate(x, y, degrees, scope) {
    const selected = this.checkPhysicsScope(scope);
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(degrees)) throw new RuntimeInputError("physicsRotate: x, y and degrees must be finite");
    const r = degrees * RAD, cos = Math.cos(r), sin = Math.sin(r);
    for (let k = 0; k < this.physicsStates.length; k++) {
      if (selected !== null && selected[k] === 0) continue;
      const s = this.physicsStates[k];
      const dx = s.cx - x, dy = s.cy - y;
      const tx = dx * cos - dy * sin - dx, ty = dx * sin + dy * cos - dy;
      s.ux -= tx;
      s.uy -= ty;
      s.cx -= tx;
      s.cy -= ty;
    }
  }
  setEnvironment(env) {
    if (!Number.isFinite(env.wind[0]) || !Number.isFinite(env.wind[1]) || !Number.isFinite(env.gravity[0]) || !Number.isFinite(env.gravity[1])) throw new RuntimeInputError("setEnvironment: wind and gravity must be finite");
    this.environment[0] = env.wind[0];
    this.environment[1] = env.wind[1];
    this.environment[2] = env.gravity[0];
    this.environment[3] = env.gravity[1];
  }
  /** The per-pass values start at setup, before any slider writes. */
  physicsValues(anim, t, resets) {
    const cs = this.model.constraints;
    for (let k = 0; k < cs.length; k++) {
      const c = cs[k];
      if (c.kind !== "physics") continue;
      const r = this.physicsRecords[k];
      r.inertia = c.setup.inertia;
      r.strength = c.setup.strength;
      r.damping = c.setup.damping;
      r.massInverse = c.setup.massInverse;
      r.wind = c.setup.wind;
      r.gravity = c.setup.gravity;
      r.mix = c.setup.mix;
    }
    if (anim !== null) this.physicsTimelines(anim.physics, t, 1, false, true, resets);
    if (resets) this.physicsLast = t;
  }
  physicsTimelines(timelines, t, alpha, additive, setup, resets = false) {
    for (let q = 0; q < timelines.length; q++) {
      const tl = timelines[q];
      if (tl.kind === "reset") {
        if (!resets) continue;
        let crossed = false;
        const last = this.physicsLast;
        for (let i2 = 0; i2 < tl.curve.keys; i2++) {
          const time = tl.curve.times[i2];
          if (t < last ? time > last || time <= t : time > last && time <= t) crossed = true;
        }
        if (crossed) for (let j = 0; j < tl.targets.length; j++) resetPhysicsState(this.physicsStates[tl.targets[j]], this.physicsTime);
        continue;
      }
      const i = keyAt(tl.curve, this.cursors, tl.cursor, t);
      if (i < 0) {
        if (setup) for (let j = 0; j < tl.targets.length; j++) {
          const k = tl.targets[j], r = this.physicsRecords[k];
          const original = this.model.constraints[k].setup;
          if (tl.kind === "mass") r.massInverse = original.massInverse;
          else r[tl.kind] = original[tl.kind];
        }
        continue;
      }
      const v = channelValue(tl.curve, i, 0, t);
      for (let j = 0; j < tl.targets.length; j++) {
        const k = tl.targets[j], r = this.physicsRecords[k];
        const from = setup ? this.model.constraints[k].setup : r;
        if (tl.kind === "mass") {
          const mass = 1 / from.massInverse;
          r.massInverse = 1 / (mass + (v - mass) * alpha);
        } else {
          r[tl.kind] = additive && (tl.kind === "wind" || tl.kind === "gravity") ? r[tl.kind] + v * alpha : from[tl.kind] + (v - from[tl.kind]) * alpha;
        }
      }
    }
  }
  /** Read the dial where previous constraints left it; this value is never track time. */
  solveSlider(c, k) {
    const alpha = this.sliderMix[k];
    if (alpha === 0) return;
    let time = this.sliderTime[k];
    const r = c.setup, a = c.animation;
    if (c.bone >= 0) {
      const b = c.bone, w = b * WORLDS, l = b * LOCALS;
      let value;
      if (r.local) {
        const field = c.property === 0 ? L_ROTATION : c.property === 1 ? L_X : c.property === 2 ? L_Y : c.property === 3 ? L_SCALE_X : c.property === 4 ? L_SCALE_Y : L_SHEAR_Y;
        value = this.locals[l + field] + 0;
      } else {
        const W = this.world, x = W[w], y = W[w + 2], bx = W[w + 1], by = W[w + 3];
        switch (c.property) {
          case 0:
            value = Math.atan2(y, x) * DEG + (x * by - bx * y > 0 ? 0 : -0);
            if (value < 0) value += 360;
            break;
          case 1:
            value = x * 0 + bx * 0 + W[w + W_X];
            break;
          case 2:
            value = y * 0 + by * 0 + W[w + W_Y];
            break;
          case 3:
            value = Math.sqrt(x * x + y * y) + 0;
            break;
          case 4:
            value = Math.sqrt(bx * bx + by * by) + 0;
            break;
          default:
            value = (Math.atan2(by, bx) - Math.atan2(y, x)) * DEG - 90 + 0;
        }
      }
      time = r.to + (value - r.from) * r.scale;
      time = r.loop ? a.duration === 0 ? 0 : a.duration + time % a.duration : Math.max(0, time);
    }
    const at = this.model.sliderAsTrack ? this.time : r.loop && a.duration !== 0 ? time % a.duration : time;
    this.sliderAt[k] = at;
    if (this.physicsPhase !== "none") this.physicsTimelines(a.physics, at, alpha, r.additive, false);
    const L = this.locals, S = this.model.setup;
    for (let q = 0; q < a.sliderBones.length; q++) {
      const tl = a.sliderBones[q], i = keyAt(tl.curve, this.cursors, tl.cursor, at);
      if (i < 0) continue;
      const o = tl.bone * LOCALS;
      for (let f = 0; f < tl.fields.length; f++) {
        const n = o + tl.fields[f], v = channelValue(tl.curve, i, f, at), current = L[n], setup = S[n];
        if (tl.multiply[f]) {
          if (r.additive) L[n] = current + (v * setup - setup) * alpha;
          else {
            const target = setup * v, from = Math.abs(current) * Math.sign(target);
            L[n] = alpha === 1 ? target : from + (target - from) * alpha;
          }
        } else L[n] = r.additive ? current + v * alpha : current + (setup + v - current) * alpha;
      }
    }
    for (let q = 0; q < c.bones.length; q++) this.changed[q] = c.bones[q];
    if (c.bones.length > 0) this.repose(c.bones.length, 0);
  }
  /** A path constraint (`solvePath` in `src/core/constraints_path.ts`), every buffer overwritten in place. */
  solvePath(c, k) {
    if (c.attachment < 0 || this.model.omitPath) return;
    const o5 = k * 5;
    const position = this.pathValues[o5];
    const spacing = this.pathValues[o5 + 1];
    const mixRotate = this.pathValues[o5 + 2];
    const mixX = this.pathValues[o5 + 3];
    const mixY = this.pathValues[o5 + 4];
    if (mixRotate === 0 && mixX === 0 && mixY === 0) return;
    const wantsTangent = c.rotateMode === PATH_ROTATE_TANGENT;
    const scale = c.rotateMode === PATH_ROTATE_CHAIN_SCALE;
    const bones = c.bones;
    const boneCount = bones.length;
    const spaceCount = wantsTangent ? boneCount : boneCount + 1;
    const spaces = this.pathSpaces;
    const lengths = this.pathLengths;
    const W = this.world;
    const modelLengths = this.model.lengths;
    spaces[0] = 0;
    if (c.spacingMode === PATH_SPACING_PERCENT) {
      if (scale) {
        for (let i = 0; i < spaceCount - 1; i++) {
          const bi = bones[i];
          const boneLength = modelLengths[bi];
          const w = bi * WORLDS;
          const x = boneLength * W[w + W_A];
          const y = boneLength * W[w + W_C];
          lengths[i] = Math.sqrt(x * x + y * y);
        }
      }
      for (let i = 1; i < spaceCount; i++) spaces[i] = spacing;
    } else if (c.spacingMode === PATH_SPACING_PROPORTIONAL) {
      let sum = 0;
      for (let i = 0, n = spaceCount - 1; i < n; ) {
        const bi = bones[i];
        const boneLength = modelLengths[bi];
        if (boneLength < PATH_EPSILON) {
          if (scale) lengths[i] = 0;
          spaces[++i] = spacing;
        } else {
          const w = bi * WORLDS;
          const x = boneLength * W[w + W_A];
          const y = boneLength * W[w + W_C];
          const length = Math.sqrt(x * x + y * y);
          if (scale) lengths[i] = length;
          spaces[++i] = length;
          sum += length;
        }
      }
      if (sum > 0) {
        sum = spaceCount / sum * spacing;
        for (let i = 1; i < spaceCount; i++) spaces[i] *= sum;
      }
    } else {
      const addsLength = c.spacingMode === PATH_SPACING_LENGTH;
      for (let i = 0, n = spaceCount - 1; i < n; ) {
        const bi = bones[i];
        const boneLength = modelLengths[bi];
        if (boneLength < PATH_EPSILON) {
          if (scale) lengths[i] = 0;
          spaces[++i] = spacing;
        } else {
          const w = bi * WORLDS;
          const x = boneLength * W[w + W_A];
          const y = boneLength * W[w + W_C];
          const length = Math.sqrt(x * x + y * y);
          if (scale) lengths[i] = length;
          spaces[++i] = (addsLength ? Math.max(0, boneLength + spacing) : spacing) * length / boneLength;
        }
      }
    }
    this.positionsOfPath(c, position, spaceCount, wantsTangent);
    const positions = this.pathPositions;
    let atX = positions[0];
    let atY = positions[1];
    let offsetRotation = c.offsetRotation;
    let fromTip;
    if (offsetRotation === 0) fromTip = c.rotateMode === PATH_ROTATE_CHAIN;
    else {
      fromTip = false;
      let positive;
      if (c.slotEventAt === k && !c.slotEventAfter) {
        const sb = c.slotBone * WORLDS;
        positive = W[sb + W_A] * W[sb + W_D] - W[sb + W_B] * W[sb + W_C] > 0;
      } else {
        positive = c.slotEventAt >= 0 && this.pathSlotSign[k] > 0;
      }
      offsetRotation *= positive ? RAD : -RAD;
    }
    for (let i = 0, p = 3; i < boneCount; i++, p += 3) {
      const bi = bones[i];
      const o = bi * WORLDS;
      let wa = W[o + W_A];
      let wb = W[o + W_B];
      let wc = W[o + W_C];
      let wd = W[o + W_D];
      const wx = W[o + W_X] + (atX - W[o + W_X]) * mixX;
      const wy = W[o + W_Y] + (atY - W[o + W_Y]) * mixY;
      const x = positions[p];
      const y = positions[p + 1];
      const dx = x - atX;
      const dy = y - atY;
      if (scale) {
        const length = lengths[i];
        if (length >= PATH_EPSILON) {
          const s = (Math.sqrt(dx * dx + dy * dy) / length - 1) * mixRotate + 1;
          wa *= s;
          wc *= s;
        }
      }
      atX = x;
      atY = y;
      if (mixRotate > 0) {
        const a = wa;
        const bb = wb;
        const cc = wc;
        const d = wd;
        let r;
        if (wantsTangent) r = positions[p - 1];
        else if (spaces[i + 1] === 0) r = positions[p + 2];
        else r = Math.atan2(dy, dx);
        r -= Math.atan2(cc, a);
        if (fromTip) {
          const cos2 = Math.cos(r);
          const sin2 = Math.sin(r);
          const length = modelLengths[bi];
          atX += (length * (cos2 * a - sin2 * cc) - dx) * mixRotate;
          atY += (length * (sin2 * a + cos2 * cc) - dy) * mixRotate;
        } else r += offsetRotation;
        if (r > RUNTIME_PI) r -= TWO_PI;
        else if (r < -RUNTIME_PI) r += TWO_PI;
        r *= mixRotate;
        const cos = Math.cos(r);
        const sin = Math.sin(r);
        wa = cos * a - sin * cc;
        wb = cos * bb - sin * d;
        wc = sin * a + cos * cc;
        wd = sin * bb + cos * d;
      }
      W[o + W_A] = wa;
      W[o + W_B] = wb;
      W[o + W_C] = wc;
      W[o + W_D] = wd;
      W[o + W_X] = wx;
      W[o + W_Y] = wy;
      this.changed[i] = bi;
      this.inWorld[i] = bi;
    }
    if (boneCount > 0) this.repose(boneCount, boneCount);
  }
  computePathWorld(c) {
    const at = this.model.attachments[c.attachment];
    const W = this.world;
    const pts = this.pathWorldPts;
    const deformed = this.deformed[c.attachment] !== 0;
    if (at.bindingCounts.length === 0) {
      const b = c.slotBone * WORLDS;
      const a = W[b + W_A];
      const bb = W[b + W_B];
      const cc = W[b + W_C];
      const d = W[b + W_D];
      const wx = W[b + W_X];
      const wy = W[b + W_Y];
      const local = deformed ? this.deform : at.local;
      const lo = deformed ? at.deformOffset : 0;
      for (let q = 0; q < c.pathVertices; q += 2) {
        const x = local[lo + q];
        const y = local[lo + q + 1];
        pts[q] = x * a + y * bb + wx;
        pts[q + 1] = x * cc + y * d + wy;
      }
      return;
    }
    const counts = at.bindingCounts;
    const bones = at.bindingBones;
    const xs = at.bindingX;
    const ys = at.bindingY;
    const weights = at.bindingWeights;
    let n = 0;
    let o = 0;
    for (let v = 0; v < counts.length; v++) {
      let wx = 0;
      let wy = 0;
      const end = n + counts[v];
      for (; n < end; n++) {
        const b = bones[n] * WORLDS;
        const weight = weights[n];
        const x = deformed ? xs[n] + this.deform[at.deformOffset + n * 2] : xs[n];
        const y = deformed ? ys[n] + this.deform[at.deformOffset + n * 2 + 1] : ys[n];
        wx += (x * W[b + W_A] + y * W[b + W_B] + W[b + W_X]) * weight;
        wy += (x * W[b + W_C] + y * W[b + W_D] + W[b + W_Y]) * weight;
      }
      pts[o++] = wx;
      pts[o++] = wy;
    }
  }
  positionsOfPath(c, position, spaceCount, wantsTangent) {
    this.computePathWorld(c);
    const pts = this.pathWorldPts;
    const vc = c.pathVertices;
    const n = vc / 2;
    const spaces = this.pathSpaces;
    const out = this.pathPositions;
    const outLen = spaceCount * 3 + 2;
    for (let i = 0; i < outLen; i++) out[i] = 0;
    const closed = c.closed;
    if (!c.constantSpeed) {
      const lengths = c.lengths;
      const curveCount2 = n / 3 - (closed ? 1 : 2);
      const total2 = lengths[curveCount2];
      if (c.positionMode === PATH_POSITION_PERCENT) position *= total2;
      const spaceScale2 = c.spacingMode === PATH_SPACING_PERCENT ? total2 : c.spacingMode === PATH_SPACING_PROPORTIONAL ? total2 / spaceCount : 1;
      let curve = 0;
      for (let i = 0, o = 0; i < spaceCount; i++, o += 3) {
        const space = spaces[i] * spaceScale2;
        position += space;
        let p = position;
        if (closed) {
          p %= total2;
          if (p < 0) p += total2;
          curve = 0;
        } else if (p < 0) {
          onLineBefore(p, pts[2], pts[3], pts[4], pts[5], out, o);
          continue;
        } else if (p > total2) {
          const m0 = 2 * (n - 3);
          const m1 = 2 * (n - 2);
          onLinePast(p - total2, pts[m0], pts[m0 + 1], pts[m1], pts[m1 + 1], out, o);
          continue;
        }
        for (; ; curve++) {
          const length = lengths[curve];
          if (p > length) continue;
          if (curve === 0) p /= length;
          else {
            const prev = lengths[curve - 1];
            p = (p - prev) / (length - prev);
          }
          break;
        }
        const kk = 3 * curve + 1;
        const i0 = kk % n * 2;
        const i1 = (kk + 1) % n * 2;
        const i2 = (kk + 2) % n * 2;
        const i3 = (kk + 3) % n * 2;
        onCurve(p, pts[i0], pts[i0 + 1], pts[i1], pts[i1 + 1], pts[i2], pts[i2 + 1], pts[i3], pts[i3 + 1], out, o, wantsTangent || i > 0 && space === 0);
      }
      return;
    }
    const chain = this.pathChain;
    let chainLen = 0;
    if (closed) {
      for (let q = 2; q < vc; q++) chain[chainLen++] = pts[q];
      chain[chainLen++] = pts[0];
      chain[chainLen++] = pts[1];
      chain[chainLen++] = pts[2];
      chain[chainLen++] = pts[3];
    } else {
      for (let q = 2; q < vc - 2; q++) chain[chainLen++] = pts[q];
    }
    const curveCount = closed ? n / 3 : n / 3 - 1;
    const curveEnds = this.pathCurveEnds;
    let total = 0;
    let cx0 = chain[0];
    let cy0 = chain[1];
    for (let i = 0, w = 2; i < curveCount; i++, w += 6) {
      const cx12 = chain[w];
      const cy12 = chain[w + 1];
      const cx22 = chain[w + 2];
      const cy22 = chain[w + 3];
      const x22 = chain[w + 4];
      const y22 = chain[w + 5];
      const h2x = (cx0 - cx12 * 2 + cx22) * 0.1875;
      const h2y = (cy0 - cy12 * 2 + cy22) * 0.1875;
      const d3x = ((cx12 - cx22) * 3 - cx0 + x22) * 0.09375;
      const d3y = ((cy12 - cy22) * 3 - cy0 + y22) * 0.09375;
      let d2x = h2x * 2 + d3x;
      let d2y = h2y * 2 + d3y;
      let d1x = (cx12 - cx0) * 0.75 + h2x + d3x * 0.16666667;
      let d1y = (cy12 - cy0) * 0.75 + h2y + d3y * 0.16666667;
      total += Math.sqrt(d1x * d1x + d1y * d1y);
      d1x += d2x;
      d1y += d2y;
      d2x += d3x;
      d2y += d3y;
      total += Math.sqrt(d1x * d1x + d1y * d1y);
      d1x += d2x;
      d1y += d2y;
      total += Math.sqrt(d1x * d1x + d1y * d1y);
      d1x += d2x + d3x;
      d1y += d2y + d3y;
      total += Math.sqrt(d1x * d1x + d1y * d1y);
      curveEnds[i] = total;
      cx0 = x22;
      cy0 = y22;
    }
    const pathTotal = curveCount > 0 ? curveEnds[curveCount - 1] : 0;
    if (c.positionMode === PATH_POSITION_PERCENT) position *= pathTotal;
    const spaceScale = c.spacingMode === PATH_SPACING_PERCENT ? pathTotal : c.spacingMode === PATH_SPACING_PROPORTIONAL ? pathTotal / spaceCount : 1;
    const segmentEnds = this.pathSegmentEnds;
    for (let s = 0; s < 10; s++) segmentEnds[s] = 0;
    let curveTotal = 0;
    let lastCurve = -1;
    let x1 = 0, y1 = 0, cx1 = 0, cy1 = 0, cx2 = 0, cy2 = 0, x2 = 0, y2 = 0;
    for (let i = 0, o = 0, curve = 0, segment = 0; i < spaceCount; i++, o += 3) {
      const space = spaces[i] * spaceScale;
      position += space;
      let p = position;
      if (closed) {
        p %= pathTotal;
        if (p < 0) p += pathTotal;
        curve = 0;
        segment = 0;
      } else if (p < 0) {
        onLineBefore(p, chain[0], chain[1], chain[2], chain[3], out, o);
        continue;
      } else if (p > pathTotal) {
        onLinePast(p - pathTotal, chain[chainLen - 4], chain[chainLen - 3], chain[chainLen - 2], chain[chainLen - 1], out, o);
        continue;
      }
      for (; ; curve++) {
        const length = curveEnds[curve];
        if (p > length) continue;
        if (curve === 0) p /= length;
        else {
          const prev = curveEnds[curve - 1];
          p = (p - prev) / (length - prev);
        }
        break;
      }
      if (curve !== lastCurve) {
        lastCurve = curve;
        const ii = curve * 6;
        x1 = chain[ii];
        y1 = chain[ii + 1];
        cx1 = chain[ii + 2];
        cy1 = chain[ii + 3];
        cx2 = chain[ii + 4];
        cy2 = chain[ii + 5];
        x2 = chain[ii + 6];
        y2 = chain[ii + 7];
        const h2x = (x1 - cx1 * 2 + cx2) * 0.03;
        const h2y = (y1 - cy1 * 2 + cy2) * 0.03;
        const d3x = ((cx1 - cx2) * 3 - x1 + x2) * 6e-3;
        const d3y = ((cy1 - cy2) * 3 - y1 + y2) * 6e-3;
        let d2x = h2x * 2 + d3x;
        let d2y = h2y * 2 + d3y;
        let d1x = (cx1 - x1) * 0.3 + h2x + d3x * 0.16666667;
        let d1y = (cy1 - y1) * 0.3 + h2y + d3y * 0.16666667;
        curveTotal = Math.sqrt(d1x * d1x + d1y * d1y);
        segmentEnds[0] = curveTotal;
        for (let s = 1; s < 8; s++) {
          d1x += d2x;
          d1y += d2y;
          d2x += d3x;
          d2y += d3y;
          curveTotal += Math.sqrt(d1x * d1x + d1y * d1y);
          segmentEnds[s] = curveTotal;
        }
        d1x += d2x;
        d1y += d2y;
        curveTotal += Math.sqrt(d1x * d1x + d1y * d1y);
        segmentEnds[8] = curveTotal;
        d1x += d2x + d3x;
        d1y += d2y + d3y;
        curveTotal += Math.sqrt(d1x * d1x + d1y * d1y);
        segmentEnds[9] = curveTotal;
        segment = 0;
      }
      p *= curveTotal;
      for (; ; segment++) {
        const length = segmentEnds[segment];
        if (p > length) continue;
        if (segment === 0) p /= length;
        else {
          const prev = segmentEnds[segment - 1];
          p = segment + (p - prev) / (length - prev);
        }
        break;
      }
      onCurve(p * 0.1, x1, y1, cx1, cy1, cx2, cy2, x2, y2, out, o, wantsTangent || i > 0 && space === 0);
    }
  }
  sliderAttachments() {
    for (let k = 0; k < this.model.constraints.length; k++) {
      this.sliderSlots(k);
      this.sliderDeforms(k);
    }
  }
  sliderSlots(index) {
    const cs = this.model.constraints;
    {
      const k = index, c = cs[k];
      if (c.kind !== "slider" || !c.applied || this.sliderMix[k] === 0) return;
      const a = c.animation, t = this.sliderAt[k], alpha = this.sliderMix[k];
      if (!this.model.omitDrawOrder && a.drawOrder !== null) {
        const di = keyAt(a.drawOrder.curve, this.cursors, a.drawOrder.cursor, t);
        if (di >= 0) {
          const ns = this.drawOrder.length, orders = a.drawOrder.orders, base = di * ns;
          for (let s = 0; s < ns; s++) this.drawOrder[s] = orders[base + s];
        }
      }
      for (let q = 0; q < a.slots.length; q++) {
        const tl = a.slots[q], i = keyAt(tl.curve, this.cursors, tl.cursor, t);
        if (i < 0) continue;
        if (tl.attachments !== null) {
          const next = tl.attachments[i];
          if (next !== this.shown[tl.slot] && next >= 0) this.deformed[next] = 0;
          this.shown[tl.slot] = next;
        } else {
          const channels2 = tl.channels;
          const slot = this.model.slots[tl.slot];
          const o = tl.slot * 4, d = tl.slot * 3;
          for (let f = 0; f < channels2.length; f++) {
            const at = channels2[f], v = channelValue(tl.curve, i, f, t);
            if (at < 4) {
              const n = o + at;
              this.light[n] = clamp01(alpha === 1 ? v : this.light[n] + (v - this.light[n]) * alpha);
            } else if (slot.dark !== null && !this.model.omitDarkColour) {
              const n = d + (at - 4);
              this.dark[n] = clamp01(alpha === 1 ? v : this.dark[n] + (v - this.dark[n]) * alpha);
            }
          }
        }
      }
    }
  }
  sliderDeforms(index) {
    if (this.model.omitDeform) return;
    const cs = this.model.constraints;
    {
      const k = index, c = cs[k];
      if (c.kind !== "slider" || !c.applied || this.sliderMix[k] === 0) return;
      const a = c.animation, t = this.sliderAt[k], alpha = this.sliderMix[k];
      for (let q = 0; q < a.deforms.length; q++) {
        const tl = a.deforms[q], i = keyAt(tl.curve, this.cursors, tl.cursor, t);
        if (i < 0) continue;
        const held = i + 1 === tl.curve.keys || tl.curve.kinds[i] === CURVE_STEPPED;
        const p = held ? 0 : deformFraction(tl.curve, i, t), start = i * tl.count;
        for (let slot = 0; slot < this.shown.length; slot++) {
          const index2 = this.shown[slot];
          if (index2 < 0 || !this.model.slots[slot].live) continue;
          const at = this.model.attachments[index2];
          if (at.timeline !== tl.identity || at.deformCount === 0) continue;
          const current = this.deformed[index2] !== 0;
          for (let f = 0; f < tl.count; f++) {
            const v = tl.held[start + f], target = held ? v : v + (tl.held[start + tl.count + f] - v) * p;
            const setup = at.draw === DRAW_MESH ? at.local[f] : 0, n = at.deformOffset + f;
            const from = current ? this.deform[n] : setup;
            this.deform[n] = alpha === 1 && (!c.setup.additive || !current) ? target : c.setup.additive ? from + (target - setup) * alpha : from + (target - from) * alpha;
          }
          this.deformed[index2] = 1;
        }
      }
    }
  }
  solveIk(c, k) {
    const mix = this.ikMix[k];
    if (mix === 0) return;
    const flags = this.ikFlags[k];
    if (c.bones.length === 1) {
      this.solveOne(c.bones[0], c.target, mix, (flags & IK_COMPRESS) !== 0, (flags & IK_STRETCH) !== 0, c.scaleY);
      this.changed[0] = c.bones[0];
      this.repose(1, 0);
    } else if (this.solveTwo(c, mix, this.ikSoftness[k], flags)) {
      this.changed[0] = c.bones[0];
      this.repose(1, 0);
    }
  }
  /** A one-bone ik (`solveOne`). */
  solveOne(bi, ti, mix, compress, stretch, scaleYMode) {
    const m = this.model;
    const L = this.locals;
    const W = this.world;
    const parent = m.parents[bi];
    const q = parent * WORLDS;
    let pa = 1;
    let pb = 0;
    let pc = 0;
    let pd = 1;
    let pwx = 0;
    let pwy = 0;
    if (parent >= 0) {
      pa = W[q + W_A];
      pb = W[q + W_B];
      pc = W[q + W_C];
      pd = W[q + W_D];
      pwx = W[q + W_X];
      pwy = W[q + W_Y];
    }
    const bw = bi * WORLDS;
    const tw = ti * WORLDS;
    const l = bi * LOCALS;
    const mode = m.modes[bi];
    let turn = 0;
    let lx;
    let ly;
    if (mode === MODE_NO_ROTATION_OR_REFLECTION) {
      const k = Math.abs(pa * pd - pb * pc) / Math.max(1e-5, pa * pa + pc * pc);
      pb = -pc * k;
      pd = pa * k;
      turn = Math.atan2(pc, pa) * DEG;
      const det = pa * pd - pb * pc;
      const x = W[tw + W_X] - pwx;
      const y = W[tw + W_Y] - pwy;
      if (Math.abs(det) <= 1e-5) {
        lx = 0;
        ly = 0;
      } else {
        lx = (x * pd - y * pb) / det - L[l + L_X];
        ly = (y * pa - x * pc) / det - L[l + L_Y];
      }
    } else if (mode === MODE_ONLY_TRANSLATION) {
      lx = W[tw + W_X] - W[bw + W_X];
      ly = W[tw + W_Y] - W[bw + W_Y];
    } else {
      const det = pa * pd - pb * pc;
      const x = W[tw + W_X] - pwx;
      const y = W[tw + W_Y] - pwy;
      if (Math.abs(det) <= 1e-5) {
        lx = 0;
        ly = 0;
      } else {
        lx = (x * pd - y * pb) / det - L[l + L_X];
        ly = (y * pa - x * pc) / det - L[l + L_Y];
      }
    }
    const rotation = L[l + L_ROTATION];
    const scaleX = L[l + L_SCALE_X];
    let r = -L[l + L_SHEAR_X] - rotation + turn + Math.atan2(ly, lx) * DEG;
    if (scaleX < 0) r += 180;
    L[l + L_ROTATION] = rotation + wrap180(r) * mix;
    const len = m.lengths[bi] * scaleX;
    if ((compress || stretch) && len > 1e-5) {
      const wx = W[tw + W_X] - W[bw + W_X];
      const wy = W[tw + W_Y] - W[bw + W_Y];
      const d = mode === MODE_NO_SCALE || mode === MODE_NO_SCALE_OR_REFLECTION ? Math.sqrt(wx * wx + wy * wy) : Math.sqrt(lx * lx + ly * ly);
      if (compress && d < len || stretch && d > len) {
        const s = (d / len - 1) * mix + 1;
        L[l + L_SCALE_X] = scaleX * s;
        if (scaleYMode === SCALE_Y_UNIFORM) L[l + L_SCALE_Y] = L[l + L_SCALE_Y] * s;
        else if (scaleYMode === SCALE_Y_VOLUME) L[l + L_SCALE_Y] = volumeScaleY(L[l + L_SCALE_Y], s);
      }
    }
  }
  /** A two-bone ik (`solveTwo`): whether it changed the parent. */
  solveTwo(c, mix, softness, flags) {
    const m = this.model;
    const L = this.locals;
    const W = this.world;
    const pi = c.bones[0];
    const ci = c.bones[1];
    if (m.modes[pi] !== MODE_NORMAL || m.modes[ci] !== MODE_NORMAL) return false;
    const stretch = (flags & IK_STRETCH) !== 0;
    const g = m.parents[pi] * WORLDS;
    const pw = pi * WORLDS;
    const tw = c.target * WORLDS;
    const pl = pi * LOCALS;
    const cl = ci * LOCALS;
    const ga = W[g + W_A];
    const gb = W[g + W_B];
    const gc = W[g + W_C];
    const gd = W[g + W_D];
    const gx = W[g + W_X];
    const gy = W[g + W_Y];
    const gdet = ga * gd - gb * gc;
    const gid = Math.abs(gdet) <= 1e-5 ? 0 : 1 / gdet;
    const px = L[pl + L_X];
    const py = L[pl + L_Y];
    const psx = L[pl + L_SCALE_X];
    const psy = L[pl + L_SCALE_Y];
    const csx = L[cl + L_SCALE_X];
    let sx = psx;
    let sy = psy;
    const cx = L[cl + L_X];
    let cy = L[cl + L_Y];
    const uniform = Math.abs(Math.abs(psx) - Math.abs(psy)) <= 1e-5;
    if (!uniform || stretch) cy = 0;
    let x = W[pw + W_A] * cx + W[pw + W_B] * cy + W[pw + W_X] - gx;
    let y = W[pw + W_C] * cx + W[pw + W_D] * cy + W[pw + W_Y] - gy;
    const ox = (x * gd - y * gb) * gid;
    const oy = (y * ga - x * gc) * gid;
    const dx = ox - px;
    const dy = oy - py;
    const l1 = Math.sqrt(dx * dx + dy * dy);
    let l2 = m.lengths[ci] * Math.abs(csx);
    if (l1 < 1e-5) {
      this.solveOne(pi, c.target, mix, false, stretch, 0);
      L[cl + L_ROTATION] = 0;
      L[cl + L_Y] = cy;
      return true;
    }
    x = W[tw + W_X] - gx;
    y = W[tw + W_Y] - gy;
    let tx = (x * gd - y * gb) * gid;
    let ty = (y * ga - x * gc) * gid;
    tx -= px;
    ty -= py;
    let d2 = tx * tx + ty * ty;
    const bend = (flags & IK_BEND_POSITIVE) !== 0 ? 1 : -1;
    if (softness !== 0) {
      const soft = softness * (Math.abs(psx) * (Math.abs(csx) + 1) * 0.5);
      const d = Math.sqrt(d2);
      const sd = d - l1 - l2 * Math.abs(psx) + soft;
      if (sd > 0) {
        const q = Math.min(1, sd / (soft * 2)) - 1;
        const pull = (sd - soft * (1 - q * q)) / d;
        tx -= pull * tx;
        ty -= pull * ty;
        d2 = tx * tx + ty * ty;
      }
    }
    let a1;
    let a2;
    if (uniform) {
      l2 *= Math.abs(psx);
      let cos = (d2 - l1 * l1 - l2 * l2) / (2 * l1 * l2);
      if (cos < -1) {
        cos = -1;
        a2 = Math.PI * bend;
      } else if (cos > 1) {
        cos = 1;
        a2 = 0;
        if (stretch) {
          const f = (Math.sqrt(d2) / (l1 + l2) - 1) * mix + 1;
          sx *= f;
          if (c.scaleY === SCALE_Y_UNIFORM) sy *= f;
          else if (c.scaleY === SCALE_Y_VOLUME) sy = volumeScaleY(sy, f);
        }
      } else a2 = Math.acos(cos) * bend;
      const along = l1 + l2 * cos;
      const across = l2 * Math.sin(a2);
      a1 = Math.atan2(ty * along - tx * across, tx * along + ty * across);
    } else {
      const ea = Math.abs(psx) * l2;
      const eb = Math.abs(psy) * l2;
      const aa = ea * ea;
      const bb = eb * eb;
      const qa = bb - aa;
      const qb = -2 * bb * l1;
      const qc = bb * l1 * l1 + aa * d2 - aa * bb;
      const disc = qb * qb - 4 * qa * qc;
      let solved = false;
      a1 = 0;
      a2 = 0;
      if (disc >= 0) {
        let q = Math.sqrt(disc);
        if (qb < 0) q = -q;
        q = -(qb + q) * 0.5;
        const r0 = q / qa;
        const r1 = qc / q;
        const X = Math.abs(r0) < Math.abs(r1) ? r0 : r1;
        const y2 = d2 - X * X;
        if (y2 >= 0) {
          const Y = Math.sqrt(y2) * bend;
          a1 = Math.atan2(ty, tx) - Math.atan2(Y, X);
          a2 = Math.atan2(Y / Math.abs(psy), (X - l1) / Math.abs(psx));
          solved = true;
        }
      }
      if (!solved) {
        let nearAngle = RUNTIME_PI;
        let nearX = l1 - ea;
        let nearY = 0;
        let nearDist = (l1 - ea) * (l1 - ea);
        let farAngle = 0;
        let farX = l1 + ea;
        let farY = 0;
        let farDist = (l1 + ea) * (l1 + ea);
        const vertex = -ea * l1 / (aa - bb);
        if (vertex >= -1 && vertex <= 1) {
          const angle = Math.acos(vertex);
          const vx = ea * Math.cos(angle) + l1;
          const vy = eb * Math.sin(angle);
          const dist = vx * vx + vy * vy;
          if (dist < nearDist) {
            nearAngle = angle;
            nearX = vx;
            nearY = vy;
            nearDist = dist;
          }
          if (dist > farDist) {
            farAngle = angle;
            farX = vx;
            farY = vy;
            farDist = dist;
          }
        }
        if (d2 <= (nearDist + farDist) * 0.5) {
          a1 = Math.atan2(ty, tx) - Math.atan2(nearY * bend, nearX);
          a2 = nearAngle * bend;
        } else {
          a1 = Math.atan2(ty, tx) - Math.atan2(farY * bend, farX);
          a2 = farAngle * bend;
        }
      }
    }
    const signs = (psx < 0 ? -1 : 1) * (psy < 0 ? -1 : 1);
    const offset = Math.atan2(cy, cx);
    const parentRotation = L[pl + L_ROTATION];
    const parentChange = (a1 - signs * offset) * DEG + (psx < 0 ? 180 : 0) - parentRotation;
    L[pl + L_ROTATION] = parentRotation + wrap180(parentChange) * mix;
    L[pl + L_SCALE_X] = sx;
    L[pl + L_SCALE_Y] = sy;
    const childTarget = ((a2 + signs * offset) * DEG - L[cl + L_SHEAR_X]) * signs + (csx < 0 ? 180 : 0);
    const childRotation = L[cl + L_ROTATION];
    L[cl + L_Y] = cy;
    L[cl + L_ROTATION] = childRotation + wrap180(childTarget - childRotation) * mix;
    return true;
  }
  /** Absolute/additive transform, matching `solveTransform` in src/core/constraints.ts:
   * read the source per target/property, edit locals or the scratch world,
   * then repose the union in bone order (`repose` in that module). No read-back for a local target.
   */
  solveTransform(c, k) {
    const W = this.world;
    const w = this.w;
    const mixes = this.mixes;
    const o6 = k * 6;
    let n = 0;
    for (let bk = 0; bk < c.bones.length; bk++) {
      const bi = c.bones[bk];
      const o = bi * WORLDS;
      w[W_A] = W[o + W_A];
      w[W_B] = W[o + W_B];
      w[W_C] = W[o + W_C];
      w[W_D] = W[o + W_D];
      w[W_X] = W[o + W_X];
      w[W_Y] = W[o + W_Y];
      let applied = false;
      for (let f = 0; f < c.fromProperty.length; f++) {
        const value = this.sourceValue(c, c.fromProperty[f]) - c.fromOffset[f];
        for (let q = c.toStart[f]; q < c.toEnd[f]; q++) {
          const property = c.toProperty[q];
          const mix = mixes[o6 + property];
          if (mix === 0) continue;
          let v = value * c.toScale[q] + c.toOffset[q];
          if (c.clamp) {
            const lo = Math.min(c.toOffset[q], c.toMax[q]);
            const hi = Math.max(c.toOffset[q], c.toMax[q]);
            v = v < lo ? lo : v > hi ? hi : v;
          }
          applied = true;
          if (c.localTarget) {
            const at = bi * LOCALS + PROPERTY_LOCAL[property];
            const current = this.locals[at];
            this.locals[at] = c.additive ? property === P_SCALE_X || property === P_SCALE_Y ? current * (1 + (v - 1) * mix) : current + v * mix : current + (v - current) * mix;
          } else applyWorld(w, property, v, mix, c.additive);
        }
      }
      if (!applied) continue;
      if (!c.localTarget) {
        W[o + W_A] = w[W_A];
        W[o + W_B] = w[W_B];
        W[o + W_C] = w[W_C];
        W[o + W_D] = w[W_D];
        W[o + W_X] = w[W_X];
        W[o + W_Y] = w[W_Y];
      }
      this.changed[n] = bi;
      this.inWorld[n] = bi;
      n++;
    }
    if (n > 0) this.repose(n, c.localTarget ? 0 : n);
  }
  /** The source's current local or world value (`sourceValue` in src/core/constraints.ts). */
  sourceValue(c, property) {
    if (c.localSource) return this.locals[c.source * LOCALS + PROPERTY_LOCAL[property]] + c.offsets[property];
    const W = this.world;
    const s = c.source * WORLDS;
    const o = c.offsets;
    const a = W[s + W_A];
    const b = W[s + W_B];
    const cc = W[s + W_C];
    const d = W[s + W_D];
    switch (property) {
      case P_ROTATE: {
        const det = a * d - b * cc;
        let r = Math.atan2(cc, a) * DEG + (det > 0 ? o[P_ROTATE] : -o[P_ROTATE]);
        if (r < 0) r += 360;
        return r;
      }
      case P_X:
        return a * o[P_X] + b * o[P_Y] + W[s + W_X];
      case P_Y:
        return cc * o[P_X] + d * o[P_Y] + W[s + W_Y];
      case P_SCALE_X:
        return Math.sqrt(a * a + cc * cc) + o[P_SCALE_X];
      case P_SCALE_Y:
        return Math.sqrt(b * b + d * d) + o[P_SCALE_Y];
      default:
        return (Math.atan2(d, b) - Math.atan2(cc, a)) * DEG - 90 + o[5];
    }
  }
  /**
   * After a constraint (`repose`): the `nInWorld` bones it moved in world space
   * (the first of `inWorld`) read back into local values, then every bone below
   * one of the `nChanged` it changed (`changed`) posed again, in bone order —
   * but not through an inactive bone it did not move itself, and not a bone it
   * moved in world space.
   */
  repose(nChanged, nInWorld) {
    const m = this.model;
    const changed = this.changed;
    const changedMark = this.changedMark;
    const inWorldMark = this.inWorldMark;
    const below = this.below;
    for (let k = 0; k < nInWorld; k++) {
      this.localFromWorld(this.inWorld[k]);
      inWorldMark[this.inWorld[k]] = 1;
    }
    for (let k = 0; k < nChanged; k++) {
      changedMark[changed[k]] = 1;
      below[changed[k]] = 1;
    }
    const starts = m.subtreeStart;
    const list = m.subtrees;
    const parents = m.parents;
    const active = m.active;
    if (nChanged === 1) {
      const e = starts[changed[0] + 1];
      for (let q = starts[changed[0]]; q < e; q++) this.reposeOne(list[q], parents, active);
      for (let q = starts[changed[0]]; q < e; q++) below[list[q]] = 0;
    } else {
      const visit = this.visit;
      let first = parents.length;
      for (let k = 0; k < nChanged; k++) {
        const b = changed[k];
        if (b < first) first = b;
        const e = starts[b + 1];
        for (let q = starts[b]; q < e; q++) visit[list[q]] = 1;
      }
      for (let b = first; b < parents.length; b++) if (visit[b] === 1) this.reposeOne(b, parents, active);
      for (let b = first; b < parents.length; b++) {
        visit[b] = 0;
        below[b] = 0;
      }
    }
    for (let k = 0; k < nChanged; k++) changedMark[changed[k]] = 0;
    for (let k = 0; k < nInWorld; k++) inWorldMark[this.inWorld[k]] = 0;
  }
  reposeOne(b, parents, active) {
    const below = this.below;
    const p = parents[b];
    if (p >= 0 && below[p] === 1 && (active[p] === 1 || this.changedMark[p] === 1)) below[b] = 1;
    if (below[b] === 1 && this.inWorldMark[b] === 0) this.poseBone(b, false);
  }
  /** A bone's locals read back from its world transform (`localFromWorld` in src/core/constraints.ts).
   * All five inherit modes: the no-scale forms read rotation first, rebuild
   * `noScaleDirection`, and retain the x-angle residual as shearX in `decompose`.
   */
  localFromWorld(bi) {
    const m = this.model;
    const W = this.world;
    const L = this.locals;
    const w = bi * WORLDS;
    const l = bi * LOCALS;
    const parent = m.parents[bi];
    const mode = parent < 0 ? MODE_NORMAL : m.modes[bi];
    let pa = 1;
    let pb = 0;
    let pc = 0;
    let pd = 1;
    let px = 0;
    let py = 0;
    if (parent >= 0) {
      const q = parent * WORLDS;
      pa = W[q + W_A];
      pb = W[q + W_B];
      pc = W[q + W_C];
      pd = W[q + W_D];
      px = W[q + W_X];
      py = W[q + W_Y];
    }
    const pid = 1 / (pa * pd - pb * pc);
    const dx = W[w + W_X] - px;
    const dy = W[w + W_Y] - py;
    L[l + L_X] = dx * (pd * pid) - dy * (pb * pid);
    L[l + L_Y] = dy * (pa * pid) - dx * (pc * pid);
    L[l + L_SHEAR_X] = 0;
    const wa = W[w + W_A];
    const wb = W[w + W_B];
    const wc = W[w + W_C];
    const wd = W[w + W_D];
    if (mode === MODE_NO_SCALE || mode === MODE_NO_SCALE_OR_REFLECTION) {
      const det = pa * pd - pb * pc;
      const flip = mode === MODE_NO_SCALE && det < 0 ? -1 : 1;
      const sign = det < 0 ? -1 : 1;
      const rotation = Math.atan2((pa * wc - pc * wa) * sign, (pd * wa - pb * wc) * sign) * DEG;
      const rr = rotation * RAD;
      const cos = Math.cos(rr), sin = Math.sin(rr);
      let ux = pa * cos + pb * sin, uy = pc * cos + pd * sin;
      const length = 1 / Math.sqrt(ux * ux + uy * uy);
      ux *= length;
      uy *= length;
      this.decompose(l, ux * wa + uy * wc, (ux * wc - uy * wa) * flip, ux * wb + uy * wd, (ux * wd - uy * wb) * flip, true);
      L[l + L_ROTATION] = rotation;
      return;
    }
    if (mode === MODE_ONLY_TRANSLATION) {
      this.decompose(l, wa, wc, wb, wd);
      return;
    }
    if (mode === MODE_NO_ROTATION_OR_REFLECTION) {
      const xLengthInverse = 1 / (pa * pa + pc * pc);
      const detInverse = 1 / Math.abs(pa * pd - pb * pc);
      this.decompose(l, (pa * wa + pc * wc) * xLengthInverse, (pa * wc - pc * wa) * detInverse, (pa * wb + pc * wd) * xLengthInverse, (pa * wd - pc * wb) * detInverse);
      L[l + L_ROTATION] = L[l + L_ROTATION] + Math.atan2(pc, pa) * DEG;
      return;
    }
    const ia = pd * pid;
    const ib = pb * pid;
    const ic = pc * pid;
    const id = pa * pid;
    this.decompose(l, ia * wa - ib * wc, id * wc - ic * wa, ia * wb - ib * wd, id * wd - ic * wb);
  }
  /** A local matrix with columns `(la, lc)` and `(lb, ld)` as rotation, scales and shear (`decompose`). */
  decompose(l, la, lc, lb, ld, shearX = false) {
    const L = this.locals;
    const sx = Math.sqrt(la * la + lc * lc);
    const yLength = Math.sqrt(lb * lb + ld * ld);
    if (!(sx > 1e-4)) {
      L[l + L_SCALE_X] = 0;
      L[l + L_SCALE_Y] = yLength;
      L[l + L_SHEAR_Y] = 0;
      L[l + L_ROTATION] = yLength > 1e-5 ? Math.atan2(ld, lb) * DEG - 90 : 0;
      return;
    }
    const xAngle = Math.atan2(lc, la) * DEG;
    const det = la * ld - lb * lc;
    const yAngle = Math.atan2(ld, lb) * DEG;
    L[l + (shearX ? L_SHEAR_X : L_ROTATION)] = xAngle;
    L[l + L_SCALE_X] = sx;
    L[l + L_SCALE_Y] = det < 0 ? -yLength : yLength;
    const right = det < 0 ? -90 : 90;
    let shear = yAngle - ((shearX ? 0 : xAngle) + right);
    shear = shear > 180 ? shear - 360 : shear < -180 ? shear + 360 : shear;
    L[l + L_SHEAR_Y] = yLength > 1e-5 ? shear : 0;
  }
  // ---------------------------------------------------------------------------
  // the slots and the vertices
  // ---------------------------------------------------------------------------
  /** Every slot's colour and what it shows (`posedSlots`): the setup's, then each of its timelines at `t` in order. */
  slotValues(anim, t) {
    const slots = this.model.slots;
    const light = this.light;
    const dark = this.dark;
    for (let s = 0; s < slots.length; s++) {
      const slot = slots[s];
      this.shown[s] = slot.setupAttachment;
      this.drawOrder[s] = s;
      const o = s * 4;
      light[o] = slot.light[0];
      light[o + 1] = slot.light[1];
      light[o + 2] = slot.light[2];
      light[o + 3] = slot.light[3];
      const setupDark = slot.dark;
      if (setupDark !== null) {
        const d = s * 3;
        dark[d] = setupDark[0];
        dark[d + 1] = setupDark[1];
        dark[d + 2] = setupDark[2];
      }
    }
    if (anim === null) return;
    if (!this.model.omitDrawOrder && anim.drawOrder !== null) {
      const di = keyAt(anim.drawOrder.curve, this.cursors, anim.drawOrder.cursor, t);
      if (di >= 0) {
        const ns = slots.length, orders = anim.drawOrder.orders, base = di * ns;
        for (let s = 0; s < ns; s++) this.drawOrder[s] = orders[base + s];
      }
    }
    const timelines = anim.slots;
    for (let k = 0; k < timelines.length; k++) {
      const tl = timelines[k];
      const i = keyAt(tl.curve, this.cursors, tl.cursor, t);
      const attachments = tl.attachments;
      if (attachments !== null) {
        this.shown[tl.slot] = i < 0 ? slots[tl.slot].setupAttachment : attachments[i];
        continue;
      }
      const channels2 = tl.channels;
      const slot = slots[tl.slot];
      const setup = slot.light;
      const setupDark = slot.dark;
      const o = tl.slot * 4;
      const d = tl.slot * 3;
      for (let c = 0; c < channels2.length; c++) {
        const at = channels2[c];
        if (at < 4) {
          light[o + at] = i < 0 ? setup[at] : clamp01(channelValue(tl.curve, i, c, t));
        } else if (setupDark !== null && !this.model.omitDarkColour) {
          dark[d + (at - 4)] = i < 0 ? setupDark[at - 4] : clamp01(channelValue(tl.curve, i, c, t));
        }
      }
    }
  }
  /** Reset on every pose, then match source identity after switches; no old frame's offsets survive. */
  deformValues(anim, t) {
    this.deformed.fill(0);
    this.deform.fill(0);
    if (anim === null || this.model.omitDeform) return;
    for (let k = 0; k < anim.deforms.length; k++) {
      const tl = anim.deforms[k];
      const i = keyAt(tl.curve, this.cursors, tl.cursor, t);
      if (i < 0) continue;
      const held = i + 1 === tl.curve.keys || tl.curve.kinds[i] === CURVE_STEPPED;
      const p = held ? 0 : deformFraction(tl.curve, i, t);
      const start = i * tl.count;
      for (let s = 0; s < this.shown.length; s++) {
        const index = this.shown[s];
        if (index < 0 || !this.model.slots[s].live) continue;
        const at = this.model.attachments[index];
        if (at.timeline !== tl.identity || at.deformCount === 0) continue;
        this.deformed[index] = 1;
        for (let q = 0; q < tl.count; q++) {
          const v = tl.held[start + q];
          this.deform[at.deformOffset + q] = held ? v : v + (tl.held[start + tl.count + q] - v) * p;
        }
      }
    }
  }
  /** Recompute vertices and overwrite clipping output, without per-frame allocation.
   * Concave/inverse rows describe the core's drawn coverage, not Spine's native triangle list.
   */
  computeClipped() {
    this.computeVertices();
    this.clipping?.frame(this);
  }
  /** Every shown attachment's world vertices into `vertices` at its offset (`regionCorners`, `worldVertices`). */
  computeVertices() {
    const m = this.model;
    const W = this.world;
    const out = this.vertices;
    const shown = this.shown;
    const attachments = m.attachments;
    for (let s = 0; s < shown.length; s++) {
      const index = shown[s];
      if (index < 0) continue;
      const at = attachments[index];
      if (at.draw === DRAW_NONE) continue;
      let o = at.offset;
      if (at.draw === DRAW_REGION || at.draw === DRAW_MESH) {
        const b = at.bone * WORLDS;
        const a = W[b + W_A];
        const bb = W[b + W_B];
        const c = W[b + W_C];
        const d = W[b + W_D];
        const wx = W[b + W_X];
        const wy = W[b + W_Y];
        const local = this.deformed[index] && at.draw === DRAW_MESH ? this.deform : at.local;
        const lo = this.deformed[index] && at.draw === DRAW_MESH ? at.deformOffset : 0;
        if (at.draw === DRAW_REGION) {
          for (let q = 0; q < 8; q += 2) {
            const lx = local[q];
            const ly = local[q + 1];
            out[o++] = a * lx + bb * ly + wx;
            out[o++] = c * lx + d * ly + wy;
          }
        } else {
          for (let q = 0; q < at.count; q += 2) {
            const x = local[lo + q];
            const y = local[lo + q + 1];
            out[o++] = x * a + y * bb + wx;
            out[o++] = x * c + y * d + wy;
          }
        }
        continue;
      }
      const counts = at.bindingCounts;
      const bones = at.bindingBones;
      const xs = at.bindingX;
      const ys = at.bindingY;
      const weights = at.bindingWeights;
      let n = 0;
      for (let v = 0; v < counts.length; v++) {
        let wx = 0;
        let wy = 0;
        const end = n + counts[v];
        for (; n < end; n++) {
          const b = bones[n] * WORLDS;
          const weight = weights[n];
          const deformed = this.deformed[index] !== 0;
          const x = deformed ? xs[n] + this.deform[at.deformOffset + n * 2] : xs[n];
          const y = deformed ? ys[n] + this.deform[at.deformOffset + n * 2 + 1] : ys[n];
          if (deformed && m.deformAfterWeights) {
            wx += (xs[n] * W[b + W_A] + ys[n] * W[b + W_B] + W[b + W_X]) * weight + this.deform[at.deformOffset + n * 2];
            wy += (xs[n] * W[b + W_C] + ys[n] * W[b + W_D] + W[b + W_Y]) * weight + this.deform[at.deformOffset + n * 2 + 1];
            continue;
          }
          wx += (x * W[b + W_A] + y * W[b + W_B] + W[b + W_X]) * weight;
          wy += (x * W[b + W_C] + y * W[b + W_D] + W[b + W_Y]) * weight;
        }
        out[o++] = wx;
        out[o++] = wy;
      }
    }
  }
}
function applyWorld(w, property, v, mix, additive) {
  switch (property) {
    case P_ROTATE: {
      let r = additive ? v * RAD : v * RAD - Math.atan2(w[W_C], w[W_A]);
      if (r > RUNTIME_PI) r -= TWO_PI;
      else if (r < -RUNTIME_PI) r += TWO_PI;
      r *= mix;
      const cos = Math.cos(r);
      const sin = Math.sin(r);
      const a = w[W_A];
      const b = w[W_B];
      w[W_A] = cos * a - sin * w[W_C];
      w[W_B] = cos * b - sin * w[W_D];
      w[W_C] = sin * a + cos * w[W_C];
      w[W_D] = sin * b + cos * w[W_D];
      return;
    }
    case P_X:
      w[W_X] = additive ? w[W_X] + v * mix : w[W_X] + (v - w[W_X]) * mix;
      return;
    case P_Y:
      w[W_Y] = additive ? w[W_Y] + v * mix : w[W_Y] + (v - w[W_Y]) * mix;
      return;
    case P_SCALE_X:
    case P_SCALE_Y: {
      const p = property === P_SCALE_X ? W_A : W_B;
      const q = property === P_SCALE_X ? W_C : W_D;
      const s = Math.sqrt(w[p] * w[p] + w[q] * w[q]);
      if (s === 0) return;
      const k = additive ? 1 + (v - 1) * mix : 1 + (v - s) * mix / s;
      w[p] *= k;
      w[q] *= k;
      return;
    }
    default: {
      const yAngle = Math.atan2(w[W_D], w[W_B]);
      const xAngle = Math.atan2(w[W_C], w[W_A]);
      let r = (v + 90) * RAD - (additive ? 90 * RAD : yAngle - xAngle);
      if (!additive) r = r > RUNTIME_PI ? r - TWO_PI : r < -RUNTIME_PI ? r + TWO_PI : r;
      const angle = yAngle + r * mix;
      const s = Math.sqrt(w[W_B] * w[W_B] + w[W_D] * w[W_D]);
      w[W_B] = Math.cos(angle) * s;
      w[W_D] = Math.sin(angle) * s;
    }
  }
}
function onLineBefore(p, x1, y1, x2, y2, out, o) {
  const r = Math.atan2(y2 - y1, x2 - x1);
  out[o] = x1 + p * Math.cos(r);
  out[o + 1] = y1 + p * Math.sin(r);
  out[o + 2] = r;
}
function onLinePast(p, x0, y0, x1, y1, out, o) {
  const r = Math.atan2(y1 - y0, x1 - x0);
  out[o] = x1 + p * Math.cos(r);
  out[o + 1] = y1 + p * Math.sin(r);
  out[o + 2] = r;
}
function onCurve(p, x1, y1, cx1, cy1, cx2, cy2, x2, y2, out, o, wantsTangent) {
  if (Number.isNaN(p)) {
    out[o] = x1;
    out[o + 1] = y1;
    out[o + 2] = Math.atan2(cy1 - y1, cx1 - x1);
    return;
  }
  const t2 = p * p;
  const t3 = t2 * p;
  const u = 1 - p;
  const u2 = u * u;
  const u3 = u2 * u;
  const ut = u * p;
  const ut3x = ut * 3;
  const w1 = u * ut3x;
  const w2 = ut3x * p;
  const x = x1 * u3 + cx1 * w1 + cx2 * w2 + x2 * t3;
  const y = y1 * u3 + cy1 * w1 + cy2 * w2 + y2 * t3;
  out[o] = x;
  out[o + 1] = y;
  if (wantsTangent) {
    if (p < 1e-3) out[o + 2] = Math.atan2(cy1 - y1, cx1 - x1);
    else out[o + 2] = Math.atan2(y - (y1 * u2 + cy1 * ut * 2 + cy2 * t2), x - (x1 * u2 + cx1 * ut * 2 + cx2 * t2));
  }
}
function frameSource(doc, parsed) {
  if (doc.pages === null) {
    throw new CoreInputError(
      `a ${doc.spec} document does not state where each region sits on its page; build it with \`rigc build\``
    );
  }
  const pages = new Map(doc.pages.map((page) => [page.name, page]));
  const boneOf = /* @__PURE__ */ new Map();
  const slotIndex = /* @__PURE__ */ new Map();
  for (let i = 0; i < doc.slots.length; i++) {
    const slot = doc.slots[i];
    boneOf.set(slot.name, slot.bone);
    slotIndex.set(slot.name, i);
  }
  return {
    doc,
    uv: { lookup: documentPageLookup(doc.pages), sequences: readUvSequences(parsed) },
    pages,
    active: activeBones(doc),
    boneOf,
    slotIndex,
    uvs: /* @__PURE__ */ new WeakMap(),
    regionUvs: /* @__PURE__ */ new WeakMap(),
    triangles: /* @__PURE__ */ new Map()
  };
}
function channel(value, slot) {
  if (value === null) throw new CoreInputError(`slot "${slot}": the pose computed a colour channel that is not finite`);
  return value;
}
function meshUvs(source, found) {
  const art = found.art;
  let byArt = source.uvs.get(found.found);
  if (byArt === void 0) {
    byArt = /* @__PURE__ */ new Map();
    source.uvs.set(found.found, byArt);
  }
  let kept = byArt.get(art);
  if (kept === void 0) {
    kept = meshPageUvs(found.found.region, found.found.page, art);
    byArt.set(art, kept);
  }
  return kept;
}
function regionUvs(source, found) {
  let kept = source.regionUvs.get(found.found);
  if (kept === void 0) {
    kept = regionPageUvs(found.found.region, found.found.page);
    source.regionUvs.set(found.found, kept);
  }
  return kept;
}
function trianglesOf(source, drawn) {
  let byAttachment = source.triangles.get(drawn.slot);
  if (byAttachment === void 0) {
    byAttachment = /* @__PURE__ */ new Map();
    source.triangles.set(drawn.slot, byAttachment);
  }
  let cache = byAttachment.get(drawn.attachment);
  if (cache === void 0) {
    cache = { byRef: /* @__PURE__ */ new WeakMap(), lists: [] };
    byAttachment.set(drawn.attachment, cache);
  }
  const wanted = drawn.triangles;
  const fast = cache.byRef.get(wanted);
  if (fast !== void 0) return fast;
  const frozen = Object.isFrozen(wanted);
  let kept = cache.lists.find((list) => list.length === wanted.length && list.every((v, i) => v === wanted[i]));
  if (kept === void 0) {
    kept = frozen ? wanted : Object.freeze([...wanted]);
    cache.lists.push(kept);
    cache.byRef.set(kept, kept);
  }
  if (frozen) cache.byRef.set(wanted, kept);
  return kept;
}
function regionMap(regions) {
  const map = /* @__PURE__ */ new Map();
  for (let i = 0; i < regions.length; i++) map.set(regions[i].slot, regions[i]);
  return map;
}
function slotRowMap(slots) {
  const map = /* @__PURE__ */ new Map();
  for (let i = 0; i < slots.length; i++) map.set(slots[i][0], slots[i]);
  return map;
}
function drawOrderMap(drawOrder) {
  const map = /* @__PURE__ */ new Map();
  for (let i = 0; i < drawOrder.length; i++) map.set(drawOrder[i], i);
  return map;
}
function clipCover(pose, active, draws = () => true) {
  const cover = /* @__PURE__ */ new Map();
  if (pose.clips.length === 0) return cover;
  const polygons = /* @__PURE__ */ new Map();
  for (let i = 0; i < pose.clips.length; i++) {
    const c = pose.clips[i];
    polygons.set(c[0], { end: c[2], polygon: c[3] });
  }
  const shownOf = /* @__PURE__ */ new Map();
  for (let i = 0; i < pose.shown.length; i++) {
    const s = pose.shown[i];
    shownOf.set(s.slot, s);
  }
  let current = null;
  for (const slot of pose.drawOrder) {
    const shown = shownOf.get(slot);
    const g = shown?.geometry;
    const clip = g?.kind === "clipping" ? polygons.get(slot) : void 0;
    if (shown !== void 0 && g?.kind === "clipping" && clip !== void 0) {
      if (current !== null && current.end === slot) current = null;
      if (active.has(shown.bone) && current === null && draws(slot)) {
        current = { end: clip.end, clip: { polygon: clip.polygon, inverse: g.inverse, convex: g.convex } };
      }
      continue;
    }
    if (current !== null) cover.set(slot, current.clip);
    if (current !== null && current.end === slot) current = null;
  }
  return cover;
}
function frameOf(source, pose, color = [1, 1, 1, 1], draws = () => true) {
  const { drawn: regions, why } = drawnRegions(source.doc, pose.shown, pose.drawOrder, source.uv);
  if (regions === null) throw new CoreInputError(`the page UVs are not posed: ${why}`);
  let regionOf = null;
  let rows = null;
  let z = null;
  const cover = pose.clips.length === 0 ? null : clipCover(pose, source.active, draws);
  const [sr, sg, sb, sa] = color;
  const order = [];
  for (let i = 0; i < pose.drawn.length; i++) {
    const d = pose.drawn[i];
    if (!draws(d.slot)) continue;
    const bone2 = source.boneOf.get(d.slot);
    if (bone2 === void 0 || !source.active.has(bone2)) continue;
    const directRegion = regions[i];
    const found = directRegion !== void 0 && directRegion.slot === d.slot ? directRegion : (regionOf ??= regionMap(regions)).get(d.slot);
    if (found === void 0) throw new CoreInputError(`slot "${d.slot}" drew "${d.attachment}", and no atlas region was resolved for it`);
    const slotIdx = source.slotIndex.get(d.slot);
    const directRow = slotIdx !== void 0 ? pose.slots[slotIdx] : void 0;
    const row = directRow !== void 0 && directRow[0] === d.slot ? directRow : (rows ??= slotRowMap(pose.slots)).get(d.slot);
    if (row === void 0) throw new CoreInputError(`slot "${d.slot}" drew and has no slot row`);
    const slotZ = slotIdx !== void 0 && pose.drawOrder[slotIdx] === d.slot ? slotIdx : (z ??= drawOrderMap(pose.drawOrder)).get(d.slot);
    const tint = [
      channel(row[2], d.slot) * d.colour[0] * sr,
      channel(row[3], d.slot) * d.colour[1] * sg,
      channel(row[4], d.slot) * d.colour[2] * sb,
      channel(row[5], d.slot) * d.colour[3] * sa
    ];
    const darkRow = row[6];
    const clip = cover === null ? void 0 : cover.get(d.slot);
    const common = {
      slot: d.slot,
      z: slotZ,
      blend: row[8] ?? "Normal",
      tint,
      ...darkRow === null ? {} : { dark: [channel(darkRow[0], d.slot), channel(darkRow[1], d.slot), channel(darkRow[2], d.slot)] },
      ...clip === void 0 ? {} : { clip }
    };
    const page = source.pages.get(found.found.page.name);
    if (d.kind === "region") {
      order.push({
        ...common,
        kind: "region",
        region: found.region,
        corners: d.vertices,
        page: found.found.page.name,
        pma: page?.pma === true,
        uvs: regionUvs(source, found)
      });
    } else {
      order.push({
        ...common,
        kind: "mesh",
        page: found.found.page.name,
        pma: page?.pma === true,
        vertices: d.vertices,
        uvs: meshUvs(source, found),
        triangles: trianglesOf(source, d),
        sequence: d.sequenceIndex
      });
    }
  }
  return { order };
}
function numbers(buffer, offset, count) {
  const result = new Array(count);
  for (let i = 0; i < count; i++) Object.defineProperty(result, i, {
    enumerable: true,
    get: () => buffer[offset + i]
  });
  return Object.freeze(result);
}
function checkedLiveFrame(frame2, current) {
  const generation = current();
  const frameGeneration = frame2.generation;
  const proxies = /* @__PURE__ */ new WeakMap();
  const check = () => {
    if (current() !== generation) throw new Error(`LIVE_FRAME_STALE: borrowed generation ${frameGeneration} was invalidated; call liveFrame() again`);
  };
  const wrap = (value) => {
    const found = proxies.get(value);
    if (found) return found;
    const proxy = new Proxy(Array.isArray(value) ? [] : {}, {
      get(_target, property) {
        check();
        if (property === "buffer" || property === "set" || property === "fill" || property === "copyWithin" || property === "reverse" || property === "sort") {
          throw new Error(`LIVE_FRAME_READONLY: ${String(property)} does not expose the live backing store`);
        }
        const item = Reflect.get(value, property, value);
        if (typeof item === "function") {
          if (ArrayBuffer.isView(value) && property !== Symbol.iterator) throw new Error(`LIVE_FRAME_READONLY: ${String(property)} is not part of the indexed live buffer interface`);
          return (...args) => {
            check();
            const returned = Reflect.apply(item, Array.isArray(value) ? proxy : value, args);
            return returned !== null && typeof returned === "object" ? wrap(returned) : returned;
          };
        }
        return item !== null && typeof item === "object" ? wrap(item) : item;
      },
      set() {
        check();
        throw new Error("LIVE_FRAME_READONLY: live frame values cannot be assigned");
      },
      defineProperty() {
        check();
        throw new Error("LIVE_FRAME_READONLY: live frame values cannot be redefined");
      },
      deleteProperty() {
        check();
        throw new Error("LIVE_FRAME_READONLY: live frame values cannot be deleted");
      },
      preventExtensions() {
        check();
        throw new Error("LIVE_FRAME_READONLY: live frame objects cannot be reconfigured");
      },
      setPrototypeOf() {
        check();
        throw new Error("LIVE_FRAME_READONLY: live frame prototypes cannot be changed");
      },
      has(_target, property) {
        check();
        return Reflect.has(value, property);
      },
      ownKeys() {
        check();
        return Reflect.ownKeys(value);
      },
      getOwnPropertyDescriptor(_target, property) {
        check();
        if (property === "length" && Array.isArray(value)) return { value: value.length, writable: true, configurable: false, enumerable: false };
        const descriptor = Reflect.getOwnPropertyDescriptor(value, property);
        return descriptor ? { configurable: true, enumerable: descriptor.enumerable, get: () => Reflect.get(proxy, property) } : void 0;
      }
    });
    proxies.set(value, proxy);
    return proxy;
  };
  const lease = wrap(frame2);
  const drawing = liveDrawings.get(frame2);
  if (drawing) liveDrawings.set(lease, drawing);
  return lease;
}
function withLiveClip(metadata, template) {
  Object.defineProperty(metadata, "clip", { get: () => template?.clip ?? null });
  return metadata;
}
class RuntimeFrames {
  model;
  pose;
  renderFrame = { order: [] };
  live;
  order;
  tint;
  templates;
  clips;
  colours;
  /** Incremented when a draw refresh changes colour without a pose step. */
  revision = 0;
  previousColor = new Float64Array(4).fill(Number.NaN);
  drawn = 0;
  epoch = 0;
  constructor(source, model) {
    this.model = model ?? compileRuntime(source.doc);
    this.pose = new RuntimePose(this.model);
    this.order = new Int32Array(this.model.slots.length);
    this.tint = new Float64Array(this.model.slots.length * 4);
    const colours = [];
    const metadata = [];
    this.clips = this.model.attachments.map((attachment) => attachment.clip === void 0 ? null : {
      polygon: numbers(this.pose.vertices, attachment.offset, attachment.count),
      inverse: attachment.clip.inverse,
      convex: attachment.clip.convex
    });
    this.templates = this.model.attachments.map((attachment, index) => {
      const identity = attachment;
      if (identity.skin === void 0 || identity.placeholder === void 0) {
        throw new Error(`RUNTIME_DRAW_IDENTITY: attachment ${index} on slot "${this.model.slots[attachment.slot].name}" needs resolved skin and placeholder from rig-c/runtime`);
      }
      const slot = this.model.slots[attachment.slot];
      const doc = { ...source.doc, slots: source.doc.slots.map((value, si) => ({ ...value, setup: si === attachment.slot ? identity.placeholder : null })) };
      const setup = poseRawSetup(doc);
      const raw = setup.drawn.find((value) => value.slot === slot.name);
      const template = frameOf(source, setup).order.find((value) => value.slot === slot.name) ?? null;
      const colour = raw?.colour ?? [1, 1, 1, 1];
      colours.push(colour);
      if (template) {
        const vertices = numbers(this.pose.vertices, attachment.offset, attachment.count);
        if (template.kind === "region") template.corners = vertices;
        else template.vertices = vertices;
        template.tint = numbers(this.tint, attachment.slot * 4, 4);
        if (slot.dark !== null) template.dark = numbers(this.pose.dark, attachment.slot * 3, 3);
      }
      const item = {
        slot: slot.name,
        slotIndex: attachment.slot,
        attachment: attachment.name,
        skin: identity.skin,
        placeholder: identity.placeholder,
        kind: template?.kind ?? "none",
        region: template?.kind === "region" ? template.region : null,
        page: template?.page ?? null,
        pma: template?.pma ?? false,
        blend: slot.blend,
        offset: attachment.offset,
        count: attachment.count,
        uvs: Object.freeze(template?.uvs ?? []),
        triangles: Object.freeze(template?.kind === "mesh" ? template.triangles : []),
        dark: template?.dark ?? null,
        clip: null
      };
      metadata.push(Object.freeze(this.pose.clipping === null ? item : withLiveClip(item, template)));
      return template;
    });
    this.colours = colours;
    const owner = this;
    this.live = Object.freeze({
      get generation() {
        return owner.epoch;
      },
      get count() {
        return owner.drawn;
      },
      drawOrder: this.order,
      vertices: this.pose.vertices,
      tint: this.tint,
      attachments: Object.freeze(metadata)
    });
    liveDrawings.set(this.live, this.renderFrame);
  }
  update(generation, color, draws, poseChanged = true) {
    if (poseChanged) this.pose.computeVertices();
    let colorChanged = false;
    for (let c = 0; c < 4; c++) {
      if (!Object.is(this.previousColor[c], color[c])) colorChanged = true;
      this.previousColor[c] = color[c];
    }
    if (colorChanged) this.revision++;
    let count = 0;
    let clip = null;
    let end = null;
    for (let z = 0; z < this.pose.drawOrder.length; z++) {
      const si = this.pose.drawOrder[z];
      const ai = this.pose.shown[si];
      const slot = this.model.slots[si];
      const attachment = ai < 0 ? null : this.model.attachments[ai];
      if (attachment?.clip !== void 0) {
        if (clip !== null && end === slot.name) clip = null;
        if (clip === null && this.model.active[attachment.bone] && draws(slot.name)) {
          clip = this.clips[ai];
          end = attachment.clip.end;
        }
        continue;
      }
      const template = ai < 0 ? null : this.templates[ai];
      if (template && this.model.active[slot.bone]) {
        template.z = z;
        if (clip === null) {
          if (template.clip !== void 0) delete template.clip;
        } else template.clip = clip;
        const offset = si * 4;
        const colour = this.colours[ai];
        for (let c = 0; c < 4; c++) this.tint[offset + c] = this.pose.light[offset + c] * colour[c] * color[c];
        if (draws(template.slot)) {
          this.order[count] = ai;
          this.renderFrame.order[count++] = template;
        }
      }
      if (clip !== null && end === slot.name) clip = null;
    }
    this.renderFrame.order.length = count;
    this.drawn = count;
    this.epoch = generation;
  }
  snapshot(draws) {
    const order = [];
    const copies = /* @__PURE__ */ new Map();
    let clip = null;
    let end = null;
    for (let z = 0; z < this.pose.drawOrder.length; z++) {
      const si = this.pose.drawOrder[z];
      const ai = this.pose.shown[si];
      const attachment = ai < 0 ? null : this.model.attachments[ai];
      const name = this.model.slots[si].name;
      if (attachment?.clip !== void 0) {
        if (clip !== null && end === name) clip = null;
        if (clip === null && this.model.active[attachment.bone] && (draws === void 0 || draws(name))) {
          clip = this.clips[ai];
          end = attachment.clip.end;
        }
        continue;
      }
      const slot = ai < 0 ? null : this.templates[ai];
      if (slot && this.model.active[this.model.slots[si].bone] && (draws === void 0 || draws(name))) {
        const common = { ...slot, z, tint: slot.tint.slice() };
        if (slot.dark) common.dark = slot.dark.slice();
        delete common.clip;
        if (clip !== null) {
          let copy = copies.get(clip);
          if (!copy) {
            copy = { ...clip, polygon: clip.polygon.slice() };
            copies.set(clip, copy);
          }
          common.clip = copy;
        }
        order.push(slot.kind === "region" ? { ...common, kind: "region", region: slot.region, corners: slot.corners.slice(), page: slot.page, pma: slot.pma, uvs: slot.uvs } : { ...common, kind: "mesh", vertices: slot.vertices.slice(), page: slot.page, pma: slot.pma, uvs: slot.uvs, triangles: slot.triangles, sequence: slot.sequence });
      }
      if (clip !== null && end === name) clip = null;
    }
    return { order };
  }
}
function oracleLiveFrame(frame2, identities, indices) {
  let size = 0;
  for (const slot of frame2.order) size += (slot.kind === "region" ? slot.corners : slot.vertices).length;
  const vertices = new Float64Array(size);
  const tint = new Float64Array(indices.size * 4);
  const drawOrder = new Int32Array(frame2.order.length);
  let offset = 0;
  const attachments = frame2.order.map((slot, index) => {
    const points = slot.kind === "region" ? slot.corners : slot.vertices;
    const slotIndex = indices.get(slot.slot);
    if (slotIndex === void 0) throw new Error(`LIVE_FRAME_SLOT: drawn slot "${slot.slot}" has no setup index`);
    vertices.set(points, offset);
    tint.set(slot.tint, slotIndex * 4);
    drawOrder[index] = index;
    const identity = identities.get(slot.slot);
    if (!identity) throw new Error(`LIVE_FRAME_IDENTITY: drawn slot "${slot.slot}" has no coherent identity`);
    const metadata = {
      slot: slot.slot,
      slotIndex,
      attachment: identity.attachment,
      skin: identity.skin,
      placeholder: null,
      kind: slot.kind,
      region: slot.kind === "region" ? slot.region : null,
      page: slot.page,
      pma: slot.pma,
      blend: slot.blend,
      offset,
      count: points.length,
      uvs: slot.uvs,
      triangles: slot.kind === "mesh" ? slot.triangles : [],
      dark: slot.dark ?? null,
      clip: slot.clip ?? null
    };
    offset += points.length;
    return metadata;
  });
  const live = { generation: frame2.generation ?? 0, count: attachments.length, drawOrder, vertices, tint, attachments };
  liveDrawings.set(live, frame2);
  return live;
}
const DEFAULT_ENVIRONMENT = Object.freeze({ wind: Object.freeze([1, 0]), gravity: Object.freeze([0, 1]) });
function setEaseOption(call, options) {
  const ease = options?.ease;
  if (ease === void 0) return 0;
  if (typeof ease !== "number" || !Number.isFinite(ease) || ease < 0) {
    throw new Error(`${call}: options.ease must be a finite number of seconds at or above 0, got ${typeof ease === "number" ? String(ease) : JSON.stringify(ease)}`);
  }
  return ease;
}
function easeProgress(ease) {
  return Math.min(Math.max(ease.elapsed / ease.duration, 0), 1);
}
function smoothstep(u) {
  return u * u * (3 - 2 * u);
}
function setPhysicsOption(call, options) {
  if (options === void 0) return void 0;
  if (options === null || typeof options !== "object") {
    throw new Error(`${call}: options must be an object like { physics: 'carry' }, got ${JSON.stringify(options)}`);
  }
  const physics = options.physics;
  if (physics === void 0 || physics === "carry" || physics === "reset") return physics;
  throw new Error(`${call}: options.physics must be 'carry' or 'reset', got ${JSON.stringify(physics)}`);
}
function drawnChanged(before, after) {
  const changed = /* @__PURE__ */ new Set();
  if (before !== null) {
    for (const [bone2, rotation] of before) if (after?.get(bone2) !== rotation) changed.add(bone2);
  }
  if (after !== null) {
    for (const [bone2, rotation] of after) if (before?.get(bone2) !== rotation) changed.add(bone2);
  }
  return changed;
}
function physicsContextOf(stepper) {
  return "first" in stepper ? stepper.track.ctx : stepper.path.ctx;
}
function predicateOf(names) {
  const allowed = new Set(names);
  return (slot) => allowed.has(slot);
}
function hiddenBySet(slotName, set) {
  if (set.hides.includes(slotName)) return true;
  if (slotName.endsWith("_still") && !(slotName in set.slots)) {
    const base = slotName.slice(0, -"_still".length);
    if (base in set.slots || set.hides.includes(base)) return true;
  }
  return false;
}
function touchedBySet(view, set) {
  const touched = /* @__PURE__ */ new Set();
  for (const slot of view.slots) {
    if (slot.name in set.slots || hiddenBySet(slot.name, set)) touched.add(slot.name);
  }
  return touched;
}
function normaliseDegrees(deg) {
  let v = (deg % 360 + 360) % 360;
  if (v > 180) v -= 360;
  return v;
}
function drawnLocals(view, drawn) {
  const names = new Set(view.bones.map((b) => b.name));
  const realParent = (parent) => parent !== void 0 && parent.endsWith("_d") && names.has(parent.slice(0, -2)) ? parent.slice(0, -2) : parent;
  const bones = view.bones.map((b) => ({ ...b, parent: realParent(b.parent) }));
  const locals = /* @__PURE__ */ new Map();
  for (let i = 0; i < bones.length; i++) {
    const target = drawn[bones[i].name];
    if (target === void 0) continue;
    bones[i] = { ...bones[i], rotation: 0 };
    const pose = poseRawSetup({ ...view, bones, slots: [], constraints: [] });
    const world = pose.bones.find((b) => b.name === bones[i].name);
    if (world === void 0) throw new Error(`drawn bone ${JSON.stringify(bones[i].name)} was not posed`);
    const rotation = normaliseDegrees(target - normaliseDegrees(Math.atan2(world.c, world.a) * 180 / Math.PI));
    bones[i] = { ...bones[i], rotation };
    locals.set(bones[i].name, rotation);
  }
  return locals;
}
function composeSets(sets) {
  if (sets.length === 0) return null;
  if (sets.length === 1) return sets[0];
  const drawn = sets.filter((s) => s.drawn !== void 0);
  return {
    name: sets.map((s) => s.name).join("+"),
    slots: Object.assign({}, ...sets.map((s) => s.slots)),
    hides: sets.flatMap((s) => s.hides),
    ...drawn.length === 0 ? {} : { drawn: Object.assign({}, ...drawn.map((s) => s.drawn)) }
  };
}
function applySetToPose(view, raw, set) {
  const coveredNames = new Set(Object.keys(set.slots));
  const overrideSlots = view.slots.flatMap((slot) => {
    const setup = set.slots[slot.name];
    return setup !== void 0 ? [{ ...slot, setup }] : [];
  });
  const world = new Map(
    raw.bones.map((bone2) => [
      bone2.name,
      { a: bone2.a, b: bone2.b, c: bone2.c, d: bone2.d, worldX: bone2.worldX, worldY: bone2.worldY }
    ])
  );
  const overridePose = overrideSlots.length > 0 ? poseRawSetup(
    { ...view, slots: overrideSlots, constraints: [] },
    { evaluate: () => world, constraints: () => [] }
  ) : null;
  const overRowBySlot = /* @__PURE__ */ new Map();
  const overShownBySlot = /* @__PURE__ */ new Map();
  const overDrawnBySlot = /* @__PURE__ */ new Map();
  const overClipBySlot = /* @__PURE__ */ new Map();
  if (overridePose !== null) {
    for (const row of overridePose.slots) overRowBySlot.set(row[0], row);
    for (const s of overridePose.shown) overShownBySlot.set(s.slot, s);
    for (const d of overridePose.drawn) overDrawnBySlot.set(d.slot, d);
    for (const c of overridePose.clips) overClipBySlot.set(c[0], c);
  }
  const rawShownBySlot = new Map(raw.shown.map((s) => [s.slot, s]));
  const rawDrawnBySlot = new Map(raw.drawn.map((d) => [d.slot, d]));
  const rawClipBySlot = new Map(raw.clips.map((c) => [c[0], c]));
  const hiddenSlot = (slotName) => hiddenBySet(slotName, set);
  const slots = raw.slots.map((rawRow) => {
    const slotName = rawRow[0];
    if (hiddenSlot(slotName)) {
      return [slotName, null, rawRow[2], rawRow[3], rawRow[4], rawRow[5], rawRow[6], null, rawRow[8]];
    }
    const overRow = overRowBySlot.get(slotName);
    if (overRow !== void 0) {
      return [slotName, overRow[1], rawRow[2], rawRow[3], rawRow[4], rawRow[5], rawRow[6], overRow[7], rawRow[8]];
    }
    return rawRow;
  });
  const shown = [];
  const drawn = [];
  const clips = [];
  for (const slotName of raw.drawOrder) {
    if (hiddenSlot(slotName)) continue;
    if (coveredNames.has(slotName)) {
      const s = overShownBySlot.get(slotName);
      if (s !== void 0) shown.push(s);
      const d = overDrawnBySlot.get(slotName);
      if (d !== void 0) drawn.push(d);
      const c = overClipBySlot.get(slotName);
      if (c !== void 0) clips.push(c);
    } else {
      const s = rawShownBySlot.get(slotName);
      if (s !== void 0) shown.push(s);
      const d = rawDrawnBySlot.get(slotName);
      if (d !== void 0) drawn.push(d);
      const c = rawClipBySlot.get(slotName);
      if (c !== void 0) clips.push(c);
    }
  }
  return {
    ...raw,
    slots,
    shown,
    drawn,
    clips
  };
}
const SEEK_FINE_STEP_LIMIT = 4096;
const SEEK_COARSE_STRIDE = 8;
const SEEK_EXACT_LIMIT = 1024;
function capturePhysicsContext(ctx) {
  const states = /* @__PURE__ */ new Map();
  for (const [name, s] of ctx.states) states.set(name, { ...s });
  return {
    phase: ctx.phase,
    time: ctx.time,
    last: ctx.last,
    loop: ctx.loop,
    env: ctx.env,
    states
  };
}
function restorePhysicsContext(ctx, snap) {
  ctx.phase = snap.phase;
  ctx.time = snap.time;
  ctx.last = snap.last;
  if (snap.loop === void 0) delete ctx.loop;
  else ctx.loop = snap.loop;
  if (snap.env === void 0) delete ctx.env;
  else ctx.env = snap.env;
  ctx.states.clear();
  for (const [name, s] of snap.states) ctx.states.set(name, { ...s });
}
function captureStepperState(stepper) {
  if ("first" in stepper) {
    const internal2 = stepper;
    return {
      kind: "track",
      steps: internal2.steps,
      latest: internal2.latest,
      refused: internal2.refused,
      trackTime: internal2.track.trackTime,
      last: internal2.track.last,
      ctx: capturePhysicsContext(internal2.track.ctx)
    };
  }
  const internal = stepper;
  const entry = internal.mixer.tracks[0] ?? null;
  return {
    kind: "tracks",
    started: internal.started,
    steps: internal.steps,
    time: internal.time,
    refused: internal.refused,
    animationsChanged: internal.mixer.animationsChanged,
    propertyIds: new Map(internal.mixer.propertyIds),
    entry: entry === null ? null : {
      delay: entry.delay,
      trackTime: entry.trackTime,
      trackLast: entry.trackLast,
      nextTrackLast: entry.nextTrackLast,
      trackEnd: entry.trackEnd,
      animationLast: entry.animationLast,
      nextAnimationLast: entry.nextAnimationLast,
      mixTime: entry.mixTime,
      mixDuration: entry.mixDuration,
      totalAlpha: entry.totalAlpha,
      alpha: entry.alpha,
      additive: entry.additive,
      keepHold: entry.keepHold,
      timelineMode: [...entry.timelineMode],
      timelineHoldMix: [...entry.timelineHoldMix],
      timelinesRotation: [...entry.timelinesRotation]
    },
    ctx: capturePhysicsContext(internal.path.ctx)
  };
}
function restoreStepperState(stepper, snap) {
  if (snap.kind === "track") {
    const internal2 = stepper;
    internal2.steps = snap.steps;
    internal2.latest = snap.latest;
    internal2.refused = snap.refused;
    internal2.track.trackTime = snap.trackTime;
    internal2.track.last = snap.last;
    restorePhysicsContext(internal2.track.ctx, snap.ctx);
    return;
  }
  const internal = stepper;
  internal.started = snap.started;
  internal.steps = snap.steps;
  internal.time = snap.time;
  internal.refused = snap.refused;
  internal.mixer.animationsChanged = snap.animationsChanged;
  internal.mixer.propertyIds.clear();
  for (const [k, v] of snap.propertyIds) internal.mixer.propertyIds.set(k, v);
  const entry = internal.mixer.tracks[0] ?? null;
  if (entry !== null && snap.entry !== null) {
    entry.delay = snap.entry.delay;
    entry.trackTime = snap.entry.trackTime;
    entry.trackLast = snap.entry.trackLast;
    entry.nextTrackLast = snap.entry.nextTrackLast;
    entry.trackEnd = snap.entry.trackEnd;
    entry.animationLast = snap.entry.animationLast;
    entry.nextAnimationLast = snap.entry.nextAnimationLast;
    entry.mixTime = snap.entry.mixTime;
    entry.mixDuration = snap.entry.mixDuration;
    entry.totalAlpha = snap.entry.totalAlpha;
    entry.alpha = snap.entry.alpha;
    entry.additive = snap.entry.additive;
    entry.keepHold = snap.entry.keepHold;
    entry.timelineMode = [...snap.entry.timelineMode];
    entry.timelineHoldMix = [...snap.entry.timelineHoldMix];
    entry.timelinesRotation = [...snap.entry.timelinesRotation];
  }
  restorePhysicsContext(internal.path.ctx, snap.ctx);
}
class RigPlayer {
  /**
   * The renderer this player draws through — its knobs and counters are the
   * caller's to read and set. A `DomRenderer` in the DOM mode, a
   * `CanvasRenderer` in the canvas mode; a new object after `mode` changes.
   */
  get renderer() {
    return this.active;
  }
  /** Multiplies every step. 0 holds the pose (nothing is re-posed); negative is refused by the track. */
  timeScale = 1;
  /** The player's whole-rig colour, r g b a — multiplied into every slot's tint. Not a document value. */
  color = [1, 1, 1, 1];
  active;
  root;
  assets;
  meshBackend;
  view;
  source;
  read;
  skinName;
  seekStep;
  /** The environment the page set, or null for the runtime's start values (`environment`). */
  env = null;
  /**
   * The single live track (`openTrack`): what a plain `play` on track 0 runs
   * on, as every 1.x player did — one animation, every construct the core
   * poses, `seek` and a skin change by reopening. Null once the player is
   * composed.
   */
  track = null;
  /**
   * The live tracks (`openTracks`): opened by the first composing call — a
   * `play` with a mix or on another track, a `queue`, a `clear` — from the
   * single track's animation stepped to its time. The mixing is the Spine
   * runtime's, which does not mix a constraint, sequence, draw-order or
   * path-deform timeline, so such an animation is refused here and plays on
   * the single track only.
   */
  tracks = null;
  /** Track 0's animation and loop as `play` last set them — what `seek` and a skin change reopen. */
  animation = null;
  loop = true;
  /** One past the highest track touched — how many `current(track)` reads a step takes. */
  trackCount = 0;
  /** `RigPlayerOptions.tracks`: every play opens the live tracks, never the single track. */
  trackMode;
  /** Set once anything beyond a plain play on track 0 happened: a mix, another track, a queue, a clear. `seek` and `skin` then cannot replay and refuse. */
  beyondBase = false;
  paused = false;
  /** `hold(true)`: `advance` moves the physics clock and re-poses at the same track time (#248). */
  holding = false;
  /** Set only while a held step is in flight: the step the physics clock moves by in place of the track's zero step. */
  heldClockStep = null;
  /** Test-only (#248's planted controls): the held step as a plain advance, as nothing, or a release that replays the time as `seek` does. Not API. */
  heldPlant = null;
  /** Handed to every track the player opens as its physics clock: rig-c's render clock of the step, or of the held step while one is in flight. */
  clockHook = (dt) => physicsClockStep(this.heldClockStep ?? dt);
  pose = null;
  /** The un-overridden pose from the track/tracks (or setup pose when `setSet` is called before `play`). */
  rawPose = null;
  setup = null;
  seekCache = null;
  poseGeneration = 0;
  runtimeModel = null;
  runtimeFrames = null;
  runtimeReadback = null;
  runtimeCompletionClock = { trackTime: 0 };
  poserLabel = "oracle: not selected";
  oracleOnly;
  liveChecks;
  liveDisposed = false;
  cachedIdentity = null;
  cachedIdentityGen = -1;
  setList;
  setsByName;
  /** The active sets in declaration order (#168); `activeSet` is their composition. */
  activeList = [];
  activeSet = null;
  touchedSets = /* @__PURE__ */ new Map();
  /** The active sets' drawn bones as local rotations, applied before `adjust` on every pose (#170); null when none draws. */
  drawnPose = null;
  /** Test-only (#173's planted control): `carry` maps every state through the identity instead of the anchor's turn. Not API. */
  carryPlant = false;
  /** An eased set switch in flight (#174), or null. */
  easing = null;
  /** The last positive step `advance` took: what predicts the next one when an ease starts. */
  lastStep = 0;
  /** Test-only (#174's planted controls): swap the attachments at u = 0, or ease by w = 1.2u (1 at u = 1). Not API. */
  easePlant = null;
  adjustFn = null;
  /** Current preview patches, reapplied through the public core API on replay; no edit history. */
  physicsPatches = /* @__PURE__ */ new Map();
  /** Public read snapshots belonging to a restored seek pose, not the core's private evaluation cache. */
  heldParameters = null;
  slotFilter = null;
  /** `slotFilter` as a predicate; every slot when null. */
  draws = () => true;
  /** Reads the current `adjust` and set ease during live evaluation. */
  adjustHook = (locals, ctx) => this.adjustLocals(locals, ctx, this.easing);
  adjustLocals(locals, ctx, easing) {
    if (easing !== null) this.applyEase(easing, locals);
    else if (this.drawnPose !== null) for (const [bone2, rotation] of this.drawnPose) locals.bone(bone2).rotation = rotation;
    if (this.adjustFn !== null) this.adjustFn(locals, ctx);
  }
  listeners = {
    event: /* @__PURE__ */ new Set(),
    complete: /* @__PURE__ */ new Set()
  };
  constructor(root, assets, options = {}) {
    const read = assets.document;
    this.read = read;
    if (options.poser !== void 0 && options.poser !== "auto" && options.poser !== "oracle") throw new Error(`poser must be auto or oracle, got ${String(options.poser)}`);
    this.oracleOnly = options.poser === "oracle";
    this.liveChecks = options.liveFrameChecks ?? false;
    this.skinName = options.skin;
    this.view = options.skin === void 0 ? underNoSkin(read.doc) : underSkin(read.doc, options.skin);
    this.source = frameSource(this.view, read.parsed);
    this.seekStep = options.seekStep ?? 1 / 60;
    this.trackMode = options.tracks === true;
    if (!(this.seekStep > 0)) throw new Error(`seekStep must be a positive number of seconds, got ${String(options.seekStep)}`);
    this.root = root;
    this.assets = assets;
    this.setList = assets.sets ?? [];
    this.setsByName = new Map(this.setList.map((s) => [s.name, s]));
    this.meshBackend = options.meshBackend;
    this.adjustFn = options.adjust ?? null;
    if (options.slots !== void 0 && options.slots !== null) this.slots = options.slots;
    this.poseGeneration = 0;
    this.cachedIdentity = null;
    this.active = this.create(options.mode ?? "dom");
    this.selectRuntime();
  }
  /**
   * How the player draws. Setting it swaps the renderer without reloading
   * anything: the old one is disposed (its elements removed, its GPU pages
   * handed back), the new one is created over the same root and the same
   * assets, `pixelRatio` and `clipping` carry over, and the pose the player
   * holds is drawn again at once.
   */
  get mode() {
    return this.active instanceof CanvasRenderer ? "canvas" : "dom";
  }
  set mode(mode) {
    if (mode !== "dom" && mode !== "canvas") throw new Error(`mode must be 'dom' or 'canvas', got ${String(mode)}`);
    if (mode === this.mode) return;
    const old = this.active;
    const next = this.create(mode);
    next.pixelRatio = old.pixelRatio;
    next.clipping = old.clipping;
    old.dispose();
    this.active = next;
    this.draw();
  }
  create(mode) {
    if (mode === "canvas") {
      const renderer2 = new CanvasRenderer(this.root, this.assets.pageImages);
      if (this.assets.stage) renderer2.reserve(this.assets.stage);
      return renderer2;
    }
    if (mode !== "dom") throw new Error(`mode must be 'dom' or 'canvas', got ${String(mode)}`);
    if (this.assets.regions === "none") {
      throw new Error(
        "these assets were loaded with regions: 'none' (no region bitmaps, for the canvas mode only); the DOM mode needs a load with regions 'atlas', 'blob' or 'data'"
      );
    }
    const renderer = new DomRenderer(this.root, this.assets.regionImages, this.assets.pageImages, this.assets.atlasRegions);
    if (this.meshBackend) renderer.meshBackend = this.meshBackend;
    return renderer;
  }
  /** What track 0 plays, or null before `play` and after a `clear` of track 0 has mixed out. */
  get current() {
    return this.tracks !== null ? this.tracks.current(0)?.animation ?? null : this.animation;
  }
  /** The player's time — the running sum of the steps since `play` (or the last `seek`). */
  get time() {
    return this.runtimeFrames?.pose.trackTime ?? this.tracks?.trackTime ?? this.track?.trackTime ?? 0;
  }
  /**
   * Plays `name` on a track — track 0 by default, which is what `play(name)`
   * has always meant: the first `play` opens the tracks at their first pose
   * with the physics reset there, and the pose is drawn on the next `frame`.
   * Later calls replace what the track plays: the entry it replaces mixes out
   * over `mix` seconds (0 cuts), and every entry queued on that track is
   * dropped. The pose the player holds is re-posed at once, so a held player
   * shows the change on its next `draw`. The mixing is the Spine runtime's,
   * which rig-c holds at tolerance 0; an animation keying what the tracks do
   * not mix — a constraint, a sequence, the draw order, a path's deform — is
   * refused here, by name, in the core's words.
   */
  play(name, options = {}) {
    const track = options.track ?? 0;
    const loop = options.loop ?? true;
    const mix = options.mix ?? 0;
    const alpha = options.alpha ?? 1;
    const additive = options.additive ?? false;
    this.paused = false;
    this.holding = false;
    this.clearSeekCache();
    const plain = track === 0 && mix === 0 && alpha === 1 && !additive;
    if (!plain) this.beyondBase = true;
    if (this.tracks === null && plain && !this.trackMode) {
      if (this.tryRuntimePlay(name, loop)) return;
      this.oracle("animation not supported by the runtime");
      this.animation = name;
      this.loop = loop;
      this.track = openTrack(this.view, name, { loop, reset: "animation", adjust: this.adjustHook, clock: this.clockHook });
      this.setRawPose(this.initializeSingle(this.track));
      this.applyEnvironment(this.track);
      return;
    }
    const tracks = this.compose();
    tracks.setAnimation(track, name, { loop, mixDuration: mix, alpha, additive });
    this.trackCount = Math.max(this.trackCount, track + 1);
    if (track === 0) {
      this.animation = name;
      this.loop = loop;
    }
    this.setRawPose(tracks.step(0));
  }
  /**
   * Queues `name` after the last entry on `track` (`QueueOptions`): with
   * `delay` at or below 0 it starts when that entry completes less its own
   * `mix`, so a one-shot hands over to it across a mix; on an empty track it
   * is set. Before any `play`, the tracks are opened for it.
   */
  queue(name, options = {}) {
    const track = options.track ?? 0;
    this.beyondBase = true;
    this.clearSeekCache();
    const tracks = this.compose();
    tracks.addAnimation(track, name, { loop: options.loop ?? true, mixDuration: options.mix ?? 0, delay: options.delay ?? 0, alpha: options.alpha ?? 1, additive: options.additive ?? false });
    this.trackCount = Math.max(this.trackCount, track + 1);
    this.setRawPose(tracks.step(0));
  }
  /**
   * Mixes `track` out to nothing over `mix` seconds — the layer or one-shot
   * gone and the tracks below showing through. Track 0 cleared shows the
   * setup pose. The pose the player holds is re-posed at once.
   */
  clear(track = 0, options = {}) {
    this.beyondBase = true;
    this.clearSeekCache();
    const tracks = this.compose();
    tracks.setEmptyAnimation(track, options.mix ?? 0);
    this.trackCount = Math.max(this.trackCount, track + 1);
    this.setRawPose(tracks.step(0));
  }
  /**
   * Queues a mix out to nothing after the last entry on `track`, over `mix`
   * seconds; with `delay` 0 (the default) the mix ends as that entry
   * completes, so a one-shot queued this way plays once and fades out over
   * its last `mix` seconds.
   */
  queueClear(track = 0, options = {}) {
    this.beyondBase = true;
    this.clearSeekCache();
    const tracks = this.compose();
    tracks.addEmptyAnimation(track, options.mix ?? 0, options.delay ?? 0);
    this.trackCount = Math.max(this.trackCount, track + 1);
    this.setRawPose(tracks.step(0));
  }
  /**
   * Sets the weight of `track`'s current entry, from 0 to 1, from the next pose
   * on — the pose the player holds is re-posed at once, so a held player shows
   * it on its next `draw`. An entry it is mixing from keeps its own weight. A
   * track playing nothing, or a weight outside 0..1, is refused in the core's
   * words. On the single track this composes: the player moves onto the tracks.
   */
  setAlpha(track, alpha) {
    this.beyondBase = true;
    this.clearSeekCache();
    const tracks = this.compose();
    tracks.setAlpha(track, alpha);
    this.setRawPose(tracks.step(0));
  }
  /** `track`'s current entry, or null where it plays nothing (and before `play`). */
  entry(track = 0) {
    if (this.runtimeFrames !== null) {
      if (track !== 0 || this.animation === null) return null;
      const pose = this.runtimeFrames.pose;
      return { animation: this.animation, loop: this.loop, trackTime: pose.trackTime, animationTime: pose.time, duration: this.runtimeFrames.model.animation(this.animation).duration, alpha: 1, additive: false };
    }
    if (this.tracks !== null) {
      const view = this.tracks.current(track);
      return view === null ? null : { animation: view.animation, loop: view.loop, trackTime: view.trackTime, animationTime: view.animationTime, duration: view.duration, alpha: view.alpha, additive: view.additive };
    }
    const single = this.track;
    if (track !== 0 || single === null) return null;
    return { animation: this.animation, loop: this.loop, trackTime: single.trackTime, animationTime: single.animationTime, duration: single.duration, alpha: 1, additive: false };
  }
  /** Whether the player is composed: on the live tracks rather than the single track. */
  get composed() {
    return this.tracks !== null;
  }
  /**
   * The live tracks, opened by the first composing call (or by the first
   * `play` under `tracks: true`). A single track in play is carried over by
   * replay: track 0 set to its animation, pose 0 taken by `start()` (the
   * player's — nothing steps before it) and the tracks stepped to the single
   * track's time in `seekStep` increments, so a physics rig's history
   * restarts there and nothing is fired on the way. The core offers no
   * hand-over of a live track's state, so that replay costs one pose per
   * `seekStep` of time played — which `tracks: true` avoids entirely.
   */
  compose() {
    this.oracle("track composition");
    if (this.tracks !== null) return this.tracks;
    this.clearSeekCache();
    const tracks = openTracks(this.view, { reset: "animation", adjust: this.adjustHook, clock: this.clockHook });
    const single = this.track;
    const time = single?.trackTime ?? 0;
    if (single !== null && this.animation !== null) {
      tracks.setAnimation(0, this.animation, { loop: this.loop, mixDuration: 0 });
      this.trackCount = 1;
    }
    this.tracks = tracks;
    this.track = null;
    this.setRawPose(tracks.start());
    this.applyPhysicsParameters(tracks);
    this.applyEnvironment(tracks);
    if (time > 0) this.stepTo(time);
    return tracks;
  }
  /** Stores `raw` and applies the shown set (`activeSet`, or before an ease's swap the composition it eases from). Zero work when none. */
  setRawPose(raw, set = this.shownSet()) {
    const pose = set === null ? raw : applySetToPose(this.view, raw, set);
    this.rawPose = raw;
    this.heldParameters = null;
    this.pose = pose;
    this.poseGeneration++;
    this.cachedIdentity = null;
  }
  /**
   * Sets a named physics constraint's pending patch, after keyed/slider values
   * and before the integrator on the next evaluation. No pose or clock change.
   * Unknown names/kinds/fields and non-finite values are refused atomically by
   * the core. Requires a live track (call play/queue first).
   */
  setPhysicsParameters(name, patch) {
    const live = this.requirePhysicsTrack("setPhysicsParameters", name);
    live.setPhysicsParameters(name, patch);
    const standing = live.readPhysicsParameters(name).override;
    if (standing !== null) this.physicsPatches.set(name, standing);
    this.clearSeekCache();
  }
  /** Pending override and the held pose's last active evaluation, detached. Does not evaluate a pose. */
  readPhysicsParameters(name) {
    const read = this.requirePhysicsTrack("readPhysicsParameters", name).readPhysicsParameters(name);
    if (this.heldParameters === null) return read;
    const effective = this.heldParameters.get(name)?.effective ?? null;
    return { override: read.override, effective: effective === null ? null : { ...effective } };
  }
  /** Removes only the patch; authored values resume next evaluation. Physics history is retained. */
  clearPhysicsParameters(name) {
    this.requirePhysicsTrack("clearPhysicsParameters", name).clearPhysicsParameters(name);
    this.physicsPatches.delete(name);
    this.clearSeekCache();
  }
  requirePhysicsTrack(operation, name) {
    const live = this.stepper();
    if (live === null) throw new Error(`${operation}(${JSON.stringify(name)}) before play: no live track`);
    return live;
  }
  /** No private parameter state is copied into the core's seek snapshots. */
  readParameters(live) {
    return new Map(this.view.constraints.filter((c) => c.kind === "physics").map((c) => [c.name, live.readPhysicsParameters(c.name)]));
  }
  applyPhysicsParameters(live) {
    for (const [name, patch] of this.physicsPatches) live.setPhysicsParameters(name, patch);
  }
  /** Like the environment, standing patches are pending after the ordinary first pose; no extra evaluation. */
  initializeSingle(live) {
    this.applyPhysicsParameters(live);
    return live.first;
  }
  /**
   * The world the rig's physics answers (#121): `wind` and `gravity`, as
   * spine-core's skeleton-level `windX/windY` and `gravityX/gravityY` — x to
   * the right and **y down**, the runtime's axes — to which each physics
   * constraint's authored `wind` / `gravity` is the response. The runtime's
   * start values are `{ wind: [1, 0], gravity: [0, 1] }`; a player never given
   * one poses exactly as it did without this method. A half left out keeps its
   * standing value, `null` returns both to the start values, and the call
   * applies from the next step on, at any time, with no ramp of the player's
   * own — the springs are the smoothing. It is the player's, not a track's:
   * every track and layer answers the same world, and ordinary replays use the
   * environment as it stands (no history is kept). `seek` accepts a schedule
   * for that replay alone. Returns the environment now standing.
   */
  environment(environment) {
    if (environment === null) {
      this.env = null;
      this.clearSeekCache();
      this.stepper()?.setEnvironment(DEFAULT_ENVIRONMENT);
    } else if (environment !== void 0) {
      this.clearSeekCache();
      const live = this.stepper();
      if (live) {
        live.setEnvironment(environment);
        this.env = live.environment;
      } else {
        const base = this.env ?? DEFAULT_ENVIRONMENT;
        this.env = { wind: environment.wind ?? base.wind, gravity: environment.gravity ?? base.gravity };
      }
    }
    return this.stepper()?.environment ?? this.env ?? DEFAULT_ENVIRONMENT;
  }
  /**
   * The page moved or turned the whole rig since the last step (#121), in the
   * skeleton's world — units, y up, degrees counter-clockwise — so physics
   * sees it the way spine-core's `Skeleton.physicsTranslate` /
   * `physicsRotate(0, 0, Δ)` make it: a rig dragged across the page trails
   * its cloth. The root element's layout stays the caller's; this tells the
   * physics what the caller did to it (a page-pixel delta divided by the
   * root's scale, its y negated). Applies to the next step; before `play`
   * there is nothing to move.
   */
  moved(motion) {
    if (this.runtimeFrames !== null && Number.isFinite(motion.x ?? 0) && Number.isFinite(motion.y ?? 0) && Number.isFinite(motion.rotation ?? 0)) return;
    const live = this.stepper();
    if (!live) return;
    const x = motion.x ?? 0;
    const y = motion.y ?? 0;
    if (x !== 0 || y !== 0) live.physicsTranslate(x, y);
    if (motion.rotation) live.physicsRotate(0, 0, motion.rotation);
  }
  /**
   * Extra apparent motion for selected physics, synchronously before evaluation.
   * World distances are X right/Y up; rotation is XY roll around an explicit
   * world pivot, not yaw/pitch. Does not move bones or draw. A step(0), reset,
   * seek/skin replay or track promotion may consume/discard external history.
   * Writes outside the selection are untouched; solver dependencies still apply.
   */
  physicsMoved(scope, motion) {
    const object = (value, fields, where) => {
      if (value === null || typeof value !== "object" || Array.isArray(value)) throw new Error(`physicsMoved: ${where} must be an object`);
      for (const key of Reflect.ownKeys(value)) if (typeof key !== "string" || !fields.includes(key)) throw new Error(`physicsMoved: unknown ${where} field ${String(key)}`);
      return value;
    };
    const finite2 = (value, field) => {
      if (typeof value !== "number" || !Number.isFinite(value)) throw new Error(`physicsMoved: ${field} must be a finite number, got ${String(value)}`);
      return value;
    };
    const selection = object(scope, ["bone", "subtree", "constraints"], "scope");
    const keys = Object.keys(selection);
    if (keys.length !== 1) throw new Error("physicsMoved: scope must name exactly one of bone, subtree, constraints");
    const kind = keys[0];
    let names;
    if (kind === "constraints") {
      if (!Array.isArray(selection.constraints)) throw new Error("physicsMoved: constraints must be an array of exact physics names");
      names = [];
      for (const name of selection.constraints) {
        if (typeof name !== "string") throw new Error(`physicsMoved: constraint name ${String(name)} must be a string`);
        const c = this.view.constraints.find((c2) => c2.kind === "physics" && c2.name === name) ?? this.view.constraints.find((c2) => c2.name === name);
        if (c === void 0) throw new Error(`physicsMoved: no constraint ${JSON.stringify(name)}`);
        if (c.kind !== "physics") throw new Error(`physicsMoved: constraint ${JSON.stringify(name)} is ${c.kind}, not physics`);
        if (!names.includes(name)) names.push(name);
      }
    } else {
      const name = selection[kind];
      if (typeof name !== "string" || !this.view.bones.some((b) => b.name === name)) throw new Error(`physicsMoved: no bone ${JSON.stringify(name)}`);
      const parents = new Map(this.view.bones.map((b) => [b.name, b.parent]));
      const includes = (bone2) => {
        if (kind === "bone") return bone2 === name;
        for (let at = bone2; at !== void 0; at = parents.get(at)) if (at === name) return true;
        return false;
      };
      names = this.view.constraints.filter((c) => c.kind === "physics" && includes(c.record?.bone)).map((c) => c.name);
    }
    const input = object(motion, ["translation", "rotation"], "motion");
    if (Object.keys(input).length !== 1) throw new Error("physicsMoved: motion must name exactly one of translation, rotation");
    let x, y, degrees;
    if ("translation" in input) {
      const t = object(input.translation, ["x", "y"], "translation");
      x = finite2(t.x, "translation.x");
      y = finite2(t.y, "translation.y");
    } else {
      const r = object(input.rotation, ["degrees", "pivot"], "rotation");
      degrees = finite2(r.degrees, "rotation.degrees");
      if (!Array.isArray(r.pivot) || r.pivot.length !== 2) throw new Error("physicsMoved: rotation.pivot must be two finite world coordinates");
      x = finite2(r.pivot[0], "rotation.pivot[0]");
      y = finite2(r.pivot[1], "rotation.pivot[1]");
    }
    if (names.length === 0 || (degrees === void 0 ? x === 0 && y === 0 : degrees === 0)) return;
    const live = this.stepper();
    if (live === null) return;
    if (degrees === void 0) live.physicsTranslate(x, y, names);
    else live.physicsRotate(x, y, degrees, names);
    this.clearSeekCache();
  }
  /** Stops stepping; `frame` keeps drawing the pose it holds. */
  pause() {
    this.paused = true;
  }
  /** Resumes stepping after `pause`. */
  resume() {
    this.paused = false;
  }
  /**
   * Holds the track time while the physics keeps running (#248). While held,
   * `advance(dt)` and `frame(dt)` move the physics clock by `dt × timeScale`
   * (on rig-c's render clock, as a plain step does) and re-pose at the
   * **same** track time: every animation timeline — bone keys, slot colour,
   * attachments, deform, draw order — reads what it read, and only what the
   * physics drives moves, so a rig settles and stays alive on a held frame.
   * No event or complete fires, `time` stands, and an eased set switch holds
   * where it is. `hold(false)` releases it: the next step continues from the
   * physics state the held steps left, with no reset. A rig with no physics
   * constraint ignores held steps outright — nothing is re-posed. `pause()`
   * still stops everything, held or not; `play` releases the hold, as it
   * releases a pause; `seek` keeps it, and replays the time as it always does.
   */
  hold(on = true) {
    if (on !== true && on !== false) throw new Error(`hold expects true or false, got ${JSON.stringify(on)}`);
    const releasing = this.holding && !on;
    this.holding = on;
    if (releasing && this.heldPlant === "reset" && this.animation !== null && this.runtimeFrames === null && !this.beyondBase) this.seek(this.time);
  }
  /** Whether `hold(true)` is in force. */
  get held() {
    return this.holding;
  }
  /** One held step (`hold`): the open track or tracks stepped by 0 while their physics clock moves by `step`. */
  heldStep(step) {
    if (!Number.isFinite(step)) throw new Error(`advance step must be finite, got ${String(step)}`);
    if (this.heldPlant === "freeze") return;
    if (!this.view.constraints.some((constraint) => constraint.kind === "physics")) return;
    const live = this.tracks ?? this.track;
    if (live === null) return;
    this.heldClockStep = step;
    let raw;
    try {
      raw = live.step(0);
    } finally {
      this.heldClockStep = null;
    }
    this.setRawPose(raw);
  }
  /**
   * Moves a single animation on track 0 to `time` with the pose and physics
   * state of reopening at 0 and stepping in `seekStep` increments (the last
   * one can be shorter). Ordinary seeks reuse snapshots (#141). Events and
   * completes crossed on the way are not fired.
   * It has a meaning for one animation on one track only — the player cannot
   * replay when a mix, a second track or a queue was asked for — so after any
   * of those it refuses by name; step the player forward instead.
   * On the oracle, `environmentAt` runs an uncached replay and supplies wind
   * and gravity at the start of each positive step, including a shorter last
   * step. On success the resulting physics state continues under the standing
   * environment. A failed replay leaves the held state in place. The runtime
   * poser seeks as usual and does not call `environmentAt`.
   */
  seek(time, environmentAt) {
    if (this.animation === null) throw new Error("seek before play: no animation is open");
    if (!(time >= 0) || !Number.isFinite(time)) throw new Error(`seek time must be a finite time at or above 0, got ${String(time)}`);
    if (this.beyondBase) throw new Error("seek is defined for a single animation on track 0; after a mix, another track, a queue or a clear the player cannot replay to a time — step it forward with frame/advance instead");
    if (this.runtimeFrames !== null) {
      const steps2 = Math.floor(time / this.seekStep);
      let replayTime = 0;
      for (let i = 0; i < steps2; i++) replayTime += this.seekStep;
      const rest2 = time - replayTime;
      if (rest2 > 0) replayTime += rest2;
      this.runtimeFrames.pose.trackTime = replayTime;
      this.applyRuntimeTime();
      return;
    }
    if (environmentAt !== void 0) {
      this.seekWithEnvironment(time, environmentAt);
      return;
    }
    this.easing = null;
    const cache = this.ensureSeekCache();
    const stepper = this.tracks ?? this.track;
    const exactHit = cache.exact.get(time);
    if (exactHit !== void 0) {
      restoreStepperState(stepper, exactHit.state);
      this.rawPose = exactHit.rawPose;
      this.pose = exactHit.pose;
      this.heldParameters = exactHit.parameters;
      this.poseGeneration++;
      this.cachedIdentity = null;
      return;
    }
    const steps = Math.floor(time / this.seekStep);
    while (cache.frontierSteps < steps) {
      const raw = cache.frontier.step(this.seekStep);
      cache.frontierSteps++;
      if (cache.frontierSteps <= SEEK_FINE_STEP_LIMIT || cache.frontierSteps % SEEK_COARSE_STRIDE === 0) {
        cache.grid.set(cache.frontierSteps, {
          state: captureStepperState(cache.frontier),
          rawPose: raw,
          parameters: this.readParameters(cache.frontier)
        });
      }
    }
    let parameters;
    const gridHit = cache.grid.get(steps);
    if (gridHit !== void 0) {
      restoreStepperState(stepper, gridHit.state);
      this.rawPose = gridHit.rawPose;
      parameters = gridHit.parameters;
    } else {
      const baseStep = steps - steps % SEEK_COARSE_STRIDE;
      const baseSnap = cache.grid.get(baseStep);
      restoreStepperState(stepper, baseSnap.state);
      this.rawPose = baseSnap.rawPose;
      for (let i = baseStep; i < steps; i++) this.rawPose = stepper.step(this.seekStep);
      parameters = this.readParameters(stepper);
    }
    const rest = time - stepper.trackTime;
    if (rest > 0) {
      this.rawPose = stepper.step(rest);
      parameters = this.readParameters(stepper);
    }
    if (this.rawPose !== null) this.setRawPose(this.rawPose);
    this.heldParameters = parameters;
    if (this.rawPose !== null && this.pose !== null) {
      if (cache.exact.size >= SEEK_EXACT_LIMIT) {
        const oldest = cache.exact.keys().next().value;
        if (oldest !== void 0) cache.exact.delete(oldest);
      }
      cache.exact.set(time, {
        state: captureStepperState(stepper),
        rawPose: this.rawPose,
        pose: this.pose,
        parameters
      });
    }
  }
  seekWithEnvironment(time, environmentAt) {
    let replaying = true;
    const { stepper, firstPose } = this.openReplay((locals, ctx) => this.adjustLocals(locals, ctx, replaying ? null : this.easing));
    const standing = stepper.environment;
    let rawPose = firstPose;
    this.replaySteps(stepper, time, (dt) => {
      stepper.setEnvironment(environmentAt(stepper.trackTime));
      rawPose = stepper.step(dt);
    });
    stepper.setEnvironment(standing);
    this.setRawPose(rawPose, this.activeSet);
    this.easing = null;
    replaying = false;
    if ("first" in stepper) this.track = stepper;
    else this.tracks = stepper;
  }
  clearSeekCache() {
    this.seekCache = null;
  }
  ensureSeekCache() {
    const mode = this.tracks !== null ? "tracks" : "track";
    if (this.seekCache !== null && this.seekCache.mode === mode) {
      return this.seekCache;
    }
    if (this.tracks === null && this.track === null) {
      this.reopen();
    }
    const { stepper: frontier, firstPose } = this.openReplay();
    const grid = /* @__PURE__ */ new Map();
    grid.set(0, { state: captureStepperState(frontier), rawPose: firstPose, parameters: this.readParameters(frontier) });
    this.seekCache = {
      mode,
      frontier,
      frontierSteps: 0,
      grid,
      exact: /* @__PURE__ */ new Map()
    };
    return this.seekCache;
  }
  /** Opens a separate stepper at pose 0 for a seek, without publishing it. */
  openReplay(adjust = this.adjustHook) {
    if (this.tracks !== null) {
      const tracks = openTracks(this.view, { reset: "animation", adjust, clock: this.clockHook });
      tracks.setAnimation(0, this.animation, { loop: this.loop, mixDuration: 0 });
      const firstPose2 = tracks.start();
      this.applyPhysicsParameters(tracks);
      this.applyEnvironment(tracks);
      return { stepper: tracks, firstPose: firstPose2 };
    }
    const track = openTrack(this.view, this.animation, { loop: this.loop, reset: "animation", adjust, clock: this.clockHook });
    const firstPose = this.initializeSingle(track);
    this.applyEnvironment(track);
    return { stepper: track, firstPose };
  }
  /** Whatever is open, opened again with track 0's animation as `play` last set it, at pose 0: the single track, or the tracks under `tracks: true`. */
  reopen() {
    if (this.tracks !== null) {
      const tracks = openTracks(this.view, { reset: "animation", adjust: this.adjustHook, clock: this.clockHook });
      tracks.setAnimation(0, this.animation, { loop: this.loop, mixDuration: 0 });
      this.trackCount = 1;
      this.tracks = tracks;
      this.setRawPose(tracks.start());
      this.applyPhysicsParameters(tracks);
      this.applyEnvironment(tracks);
      return;
    }
    this.track = openTrack(this.view, this.animation, { loop: this.loop, reset: "animation", adjust: this.adjustHook, clock: this.clockHook });
    this.setRawPose(this.initializeSingle(this.track));
    this.applyEnvironment(this.track);
  }
  /** What is open: the tracks, the single track, or nothing before `play`. */
  stepper() {
    this.oracle("oracle track operation");
    return this.tracks ?? this.track;
  }
  /** A newly opened track or tracks answer the environment the player stands in; one never set leaves it untouched. */
  applyEnvironment(live) {
    if (this.env !== null) live.setEnvironment(this.env);
  }
  /** Steps whatever is open forward to `time` in `seekStep` increments, the last one shorter. */
  stepTo(time) {
    const stepper = this.tracks ?? this.track;
    this.replaySteps(stepper, time, (dt) => {
      this.rawPose = stepper.step(dt);
    });
    if (this.rawPose !== null) this.setRawPose(this.rawPose);
  }
  replaySteps(stepper, time, step) {
    const steps = Math.floor(time / this.seekStep);
    for (let i = 0; i < steps; i++) step(this.seekStep);
    const rest = time - stepper.trackTime;
    if (rest > 0) step(rest);
  }
  on(type, listener) {
    const set = this.listeners[type];
    set.add(listener);
    return () => set.delete(listener);
  }
  /**
   * Advances the track by `dt × timeScale` seconds and draws the pose —
   * `advance(dt)` then `draw()`.
   */
  frame(dt) {
    this.advance(dt);
    this.draw();
  }
  /**
   * Steps the track by `dt × timeScale` seconds and fires the step's listeners,
   * without drawing. A paused player, or a step of zero, keeps the pose it
   * holds without re-posing it, so a held rig costs the renderer's dirty
   * checks and nothing else. The physics clock moves by `physicsClockStep`
   * of the step — the step and 2⁻³⁰ of it more, rig-c's render clock — so a
   * caller stepping at a fixed rate whose frame is a whole number of physics
   * steps (`frame(1/60)`, a capture) shows no spring jump; the animation time,
   * the events and `time` stay on the steps themselves (#103).
   */
  advance(dt) {
    if (this.runtimeFrames !== null) {
      const step2 = dt * this.timeScale;
      if (this.paused || !(step2 > 0)) return;
      if (!Number.isFinite(step2)) throw new Error(`advance step must be finite, got ${String(step2)}`);
      if (this.holding && this.heldPlant !== "advance") return;
      const before2 = this.runtimeFrames.pose.trackTime;
      const duration = this.runtimeFrames.model.animations.get(this.animation).duration;
      this.runtimeFrames.pose.trackTime += step2;
      this.lastStep = step2;
      this.applyRuntimeTime();
      const completionClock = this.runtimeCompletionClock;
      if (this.listeners.event.size > 0) {
        const events = this.runtimeFrames.pose.events.slice();
        for (const key of events) {
          const payload2 = { name: key.name, time: key.time, int: key.int, float: key.float, string: key.string, track: 0 };
          for (const listener of this.listeners.event) listener(payload2);
        }
      }
      if (this.listeners.complete.size > 0) {
        const after = completionClock.trackTime;
        const complete = this.loop ? duration === 0 || Math.floor(after / duration) > Math.floor(before2 / duration) : before2 < duration && after >= duration;
        if (complete) {
          const payload2 = { animation: this.animation, track: 0 };
          for (const listener of this.listeners.complete) listener(payload2);
        }
      }
      return;
    }
    if (this.pose === null) return;
    const step = dt * this.timeScale;
    if (this.paused || !(step > 0)) return;
    if (this.holding && this.heldPlant !== "advance") {
      this.heldStep(step);
      return;
    }
    this.lastStep = step;
    if (this.easing !== null) this.advanceEase(this.easing, step);
    const tracks = this.tracks;
    if (tracks !== null) {
      const before2 = [];
      for (let t = 0; t < this.trackCount; t++) before2.push(tracks.current(t));
      const raw2 = tracks.step(step);
      this.setRawPose(raw2);
      this.dispatch(raw2, before2, tracks);
      return;
    }
    const track = this.track;
    if (track === null) return;
    const before = track.trackTime;
    const raw = track.step(step);
    this.setRawPose(raw);
    this.dispatchSingle(raw, before, track);
  }
  /** Draws the pose the player holds. */
  draw() {
    if (this.runtimeFrames !== null) {
      this.runtimeFrames.update(this.poseGeneration, this.color, this.draws, false);
      this.renderer.render(this.runtimeFrames.live);
      return;
    }
    if (this.pose === null) return;
    this.renderer.render(this.posedFrame());
  }
  /**
   * The skin the rig is posed under — `RigPlayerOptions.skin`, or undefined
   * for no skin set. Setting it re-resolves the pose under the new skin
   * (which attachment each slot shows, which bones and constraints are
   * active) and keeps the animation, its loop and its track time: the track
   * is reopened under the new skin and stepped to the same time the way
   * `seek` does, so a physics rig's history restarts there and nothing is
   * fired on the way. The pose is drawn on the next `draw`/`frame`. An
   * unknown skin is refused by name, and the player is left as it was.
   */
  get skin() {
    return this.skinName;
  }
  set skin(name) {
    if (name === this.skinName) return;
    if (this.beyondBase) throw new Error("skin cannot change after a mix, another track, a queue or a clear: the player cannot replay those to the current time — set it before composing, or play again");
    const view = name === void 0 ? underNoSkin(this.read.doc) : underSkin(this.read.doc, name);
    this.oracle("skin change");
    this.view = view;
    this.source = frameSource(view, this.read.parsed);
    this.selectRuntime();
    this.skinName = name;
    this.setup = null;
    this.easing = null;
    this.clearSeekCache();
    if (this.animation !== null && (this.track !== null || this.tracks !== null)) {
      const time = this.time;
      const animation = this.animation;
      const animationTime = this.entry(0).animationTime;
      if (this.tryRuntimePlay(animation, this.loop)) {
        const frames = this.runtimeFrames;
        frames.pose.restore(animation, time, animationTime);
        this.poseGeneration++;
        this.cachedIdentity = null;
        this.runtimeReadback = null;
        frames.update(this.poseGeneration, this.color, this.draws);
        return;
      }
      this.reopen();
      this.stepTo(time);
    } else if (this.rawPose !== null) {
      this.setRawPose(this.drawnSetup());
    } else {
      this.poseGeneration++;
      this.cachedIdentity = null;
    }
  }
  /**
   * The named attachment sets declared in `sets.json` (`ModelAssets.sets`),
   * with the slots each covers (`slots`) and hides (`hides`). Empty (`[]`)
   * when the build has no `sets.json`.
   */
  sets() {
    return this.setList;
  }
  /**
   * The active attachment set's name when exactly one is active; `null` when
   * the base attachments are active or when several sets are (read
   * `activeSets` for the list).
   */
  get set() {
    return this.activeList.length === 1 ? this.activeList[0].name : null;
  }
  /** Every active attachment set's name, in `sets.json` declaration order (`[]` when none). */
  get activeSets() {
    return this.activeList.map((s) => s.name);
  }
  /**
   * Switches the active attachment set (#134): every slot the set covers takes
   * the set's attachment (`null` restores the base / track attachments), and
   * every slot the set `hides` (plus any `<base>_still` slot of a covered or
   * hidden base slot) is hidden. Applied immediately to the pose the player
   * holds (including the setup pose before `play`) and after track evaluation
   * on every subsequent `advance`, so a track key on a covered slot is
   * overridden while the set is active and restored when cleared (`setSet(null)`).
   * Uncovered slots keep their track attachments, mesh deforms and sequence
   * frames untouched; when no set is active (`null`), track evaluation runs
   * with zero overhead and produces byte-identical poses.
   *
   * A set with `drawn` (#170) also poses its bones at those world angles, as
   * `@rig-c/parts check --set` does, replacing a clip's rotation of them.
   *
   * `setSet(name)` means exactly this one set: any other active sets are
   * cleared (`setSets([name])`), and `setSet(null)` is `setSets([])`.
   *
   * A name not in `sets.json` throws by name; a build without `sets.json` has
   * `sets()` empty and `setSet` throws.
   */
  setSet(name, options) {
    if (this.setList.length === 0) {
      throw new Error(`cannot setSet(${JSON.stringify(name)}): this model has no sets.json`);
    }
    const physics = setPhysicsOption("setSet", options);
    const ease = setEaseOption("setSet", options);
    this.activate(name === null ? [] : [this.namedSet(name)], physics, ease);
  }
  /**
   * Makes exactly `names` the active attachment sets (#168), together: each
   * set covers and hides its slots as it does alone, provided no two of them
   * touch the same slot (cover it, hide it, or hide it as a `<base>_still`
   * companion). Composition does not depend on the order of `names`. An
   * unknown name, a repeated name or two sets touching one slot throw by name
   * and leave the active sets as they were; `[]` restores the base.
   *
   * `options.physics` (#173) decides what a switch that re-poses `drawn` bones
   * does to the physics constraints hung under them — on a bone whose drawn
   * rotation this call adds, removes or changes, or on a descendant of one:
   * `'carry'` moves each one's remembered state (where its bone was and
   * pointed) by the rigid turn of its deepest re-posed ancestor, so the chain
   * keeps its pose relative to the bone; `'reset'` restarts each one at the
   * new pose, as a physics `reset` key does. Absent, the constraints read the
   * jump as motion and kick, as they always have. Anything else throws before
   * anything changes. Nothing to do before `play` or when no physics hangs
   * under a re-posed bone. A later `seek` replays from the start with the sets
   * then active and does not reproduce a carried switch. `setSet`, `addSet`
   * and `removeSet` take the same option.
   *
   * `options.ease` (#174, seconds, a finite number at or above 0) eases the
   * bones the call re-poses instead of snapping them. Each bone whose drawn
   * rotation the call adds, removes or changes turns from what it shows to
   * its new local rotation along the shorter way, as
   * `start + shortestΔ(start, end) · smoothstep(elapsed / ease)`: going on,
   * from the clip's value at the time to the drawn local; going off, from the
   * drawn local to the clip's value. The attachments the pose draws stay the
   * previous ones until the frame whose `elapsed / ease` is nearest ½ (the
   * next step predicted from the current one; a tie goes to the later frame),
   * then become the call's; `activeSets` and `slotIdentity().sets` name the
   * call's sets at once, while `slotIdentity().slots` follows what is drawn.
   * On the frame the elapsed time reaches `ease` the player is in exactly the
   * instant switch's state. The elapsed time is the player's step
   * (`dt × timeScale`), so a paused player or a zero step holds the ease;
   * before `play`, or when no bone's rotation changes, the switch is instant.
   * A call during an ease eases again from the angles shown (a call without
   * `ease` lands it at once), and `seek` or a skin change lands it at once.
   * With `physics: 'carry'` the chains under the eased bones are carried on
   * every eased frame, by the turn that frame's blend makes; with `'reset'`
   * they restart once, at the call. `0` or absent is the instant switch on
   * the same code path; anything else throws by name before anything changes.
   */
  setSets(names, options) {
    if (this.setList.length === 0) {
      throw new Error(`cannot setSets(${JSON.stringify(names)}): this model has no sets.json`);
    }
    const physics = setPhysicsOption("setSets", options);
    const ease = setEaseOption("setSets", options);
    const sets = names.map((name) => this.namedSet(name));
    for (let i = 0; i < sets.length; i++) {
      for (let j = 0; j < i; j++) {
        if (sets[i] === sets[j]) throw new Error(`set ${JSON.stringify(sets[i].name)} is named twice in setSets`);
      }
    }
    this.activate(sets, physics, ease);
  }
  /**
   * Activates `name` beside the sets already active (#168): a set already
   * active is left as it is; one touching a slot an active set touches throws
   * by name (the slot and both sets) and changes nothing.
   */
  addSet(name, options) {
    if (this.setList.length === 0) {
      throw new Error(`cannot addSet(${JSON.stringify(name)}): this model has no sets.json`);
    }
    const physics = setPhysicsOption("addSet", options);
    const ease = setEaseOption("addSet", options);
    const found = this.namedSet(name);
    if (this.activeList.includes(found)) return;
    this.activate([...this.activeList, found], physics, ease);
  }
  /**
   * Deactivates `name`, keeping every other active set (#168). An unknown name
   * throws by name; a set that is not active is left as it is.
   */
  removeSet(name, options) {
    if (this.setList.length === 0) {
      throw new Error(`cannot removeSet(${JSON.stringify(name)}): this model has no sets.json`);
    }
    const physics = setPhysicsOption("removeSet", options);
    const ease = setEaseOption("removeSet", options);
    const found = this.namedSet(name);
    if (!this.activeList.includes(found)) return;
    this.activate(this.activeList.filter((s) => s !== found), physics, ease);
  }
  /** The declared set named `name`, or a throw naming it and the available sets. */
  namedSet(name) {
    const found = this.setsByName.get(name);
    if (found === void 0) {
      throw new Error(
        `no set named ${JSON.stringify(name)} in sets.json (available: ${this.setList.map((s) => s.name).join(", ")})`
      );
    }
    return found;
  }
  /**
   * Poses again after the drawn bones changed (#170): through the tracks at
   * the same time when the player has played, else the setup pose with the
   * drawn bones at their rotations.
   */
  reposeDrawn() {
    const stepper = this.tracks ?? this.track;
    if (stepper !== null && this.pose !== null) {
      this.setRawPose(stepper.step(0));
      return;
    }
    this.setRawPose(this.drawnSetup());
  }
  /** The setup pose with the active sets' drawn bones at their rotations (#170); the plain setup pose when none draws. */
  drawnSetup() {
    const setup = this.setup ?? (this.setup = poseRawSetup(this.view));
    if (this.drawnPose === null) return setup;
    return poseRawSetup({
      ...this.view,
      bones: this.view.bones.map((b) => {
        const rotation = this.drawnPose?.get(b.name);
        return rotation === void 0 ? b : { ...b, rotation };
      })
    });
  }
  /** The slots `set` touches, computed once per set. */
  touched(set) {
    let touched = this.touchedSets.get(set.name);
    if (touched === void 0) {
      touched = touchedBySet(this.view, set);
      this.touchedSets.set(set.name, touched);
    }
    return touched;
  }
  /**
   * The physics under the bones a set switch re-poses (#173), before the
   * repose step: the `changed` bones' rotations went from what the held pose
   * shows to what the player now applies (`drawnPose`, or an ease's next
   * blend, #174), and every physics constraint whose bone is one of the
   * changed bones or a descendant of one is carried or reset. Nothing to do
   * before `play` (the setup pose carries no physics state) or when no
   * constraint hangs under a changed bone.
   */
  handOverPhysics(changed, mode) {
    const stepper = this.tracks ?? this.track;
    if (stepper === null || this.pose === null || this.rawPose === null) return;
    if (changed.size === 0) return;
    const parentOf = new Map(this.view.bones.map((b) => [b.name, b.parent]));
    const anchorOf = (bone2) => {
      for (let b = bone2; b !== void 0; b = parentOf.get(b)) if (changed.has(b)) return b;
      return void 0;
    };
    const ctx = physicsContextOf(stepper);
    const affected = [];
    for (const c of this.view.constraints) {
      if (c.kind !== "physics") continue;
      const bone2 = c.record?.bone;
      const anchor = bone2 === void 0 ? void 0 : anchorOf(bone2);
      if (anchor === void 0) continue;
      const state = ctx.states.get(c.name);
      if (state === void 0 || state.pending) continue;
      affected.push({ name: c.name, anchor });
    }
    if (affected.length === 0) return;
    if (mode === "reset") {
      for (const { name } of affected) {
        const s = ctx.states.get(name);
        s.remaining = 0;
        s.lastTime = ctx.time;
        s.pending = true;
        s.xOffset = s.xLag = s.xVelocity = 0;
        s.yOffset = s.yLag = s.yVelocity = 0;
        s.rotateOffset = s.rotateLag = s.rotateVelocity = 0;
        s.scaleOffset = s.scaleLag = s.scaleVelocity = 0;
      }
      return;
    }
    const anchors = new Set(affected.map((a) => a.anchor));
    const worlds = (pose) => {
      const out = /* @__PURE__ */ new Map();
      for (const b of pose.bones) if (anchors.has(b.name)) out.set(b.name, b);
      return out;
    };
    const old = worlds(this.rawPose);
    const snapshot = captureStepperState(stepper);
    const now = worlds(stepper.step(0));
    restoreStepperState(stepper, snapshot);
    const maps = /* @__PURE__ */ new Map();
    for (const anchor of anchors) {
      const o = old.get(anchor);
      const n = now.get(anchor);
      if (o === void 0 || n === void 0) continue;
      if (this.carryPlant) {
        maps.set(anchor, [1, 0, 0, 1, 0, 0]);
        continue;
      }
      const det = o.a * o.d - o.b * o.c;
      if (!Number.isFinite(det) || det === 0) continue;
      const ia = o.d / det;
      const ib = -o.b / det;
      const ic = -o.c / det;
      const id = o.a / det;
      const a = n.a * ia + n.b * ic;
      const b = n.a * ib + n.b * id;
      const c = n.c * ia + n.d * ic;
      const d = n.c * ib + n.d * id;
      maps.set(anchor, [a, b, c, d, n.worldX - (a * o.worldX + b * o.worldY), n.worldY - (c * o.worldX + d * o.worldY)]);
    }
    const states = physicsContextOf(stepper).states;
    for (const { name, anchor } of affected) {
      const m = maps.get(anchor);
      const s = states.get(name);
      if (m === void 0 || s === void 0) continue;
      const [a, b, c, d, x, y] = m;
      const ux = s.ux;
      s.ux = a * ux + b * s.uy + x;
      s.uy = c * ux + d * s.uy + y;
      const cx = s.cx;
      s.cx = a * cx + b * s.cy + x;
      s.cy = c * cx + d * s.cy + y;
      const tx = s.tx;
      s.tx = a * tx + b * s.ty;
      s.ty = c * tx + d * s.ty;
    }
  }
  /**
   * The composition the held pose draws: `activeSet`, except before an ease's
   * swap (#174), when it is the composition the ease started from.
   */
  shownSet() {
    const easing = this.easing;
    return easing === null || easing.swapped ? this.activeSet : easing.fromSet;
  }
  /** The local an eased bone shows at the ease's current progress, given the clip's local `clip`. */
  easedLocal(easing, from, to, clip) {
    const start = from ?? clip;
    const end = to ?? clip;
    const u = easeProgress(easing);
    const w = this.easePlant === "overshoot" ? u < 1 ? 1.2 * u : 1 : smoothstep(u);
    return start + normaliseDegrees(end - start) * w;
  }
  /**
   * The ease's part of `adjustHook` (#174): every drawn bone the ease does not
   * turn takes its drawn local, as without an ease; every eased bone reads
   * the clip's local (what the timelines left) and then takes its blend.
   */
  applyEase(easing, locals) {
    for (const bone2 of easing.bones.keys()) easing.clip.set(bone2, locals.bone(bone2).rotation);
    if (this.drawnPose !== null) {
      for (const [bone2, rotation] of this.drawnPose) if (!easing.bones.has(bone2)) locals.bone(bone2).rotation = rotation;
    }
    for (const [bone2, { from, to }] of easing.bones) {
      locals.bone(bone2).rotation = this.easedLocal(easing, from, to, easing.clip.get(bone2));
    }
  }
  /**
   * Starts an eased switch (#174) to the sets already made active, from what
   * the held pose shows: an eased bone's start is the local it shows (fixed),
   * or the clip's value for a bone that showed the clip's; its end is the new
   * drawn local, or the clip's value for a bone whose set went. Returns false,
   * changing nothing, when there is nothing to ease — before `play` (no step
   * to ease over) or when no bone's rotation changes — and the call is then
   * an instant one.
   */
  startEase(duration, shownBefore, drawn, physics) {
    const stepper = this.tracks ?? this.track;
    if (stepper === null || this.pose === null) return false;
    const before = this.drawnPose;
    const after = drawn === void 0 ? null : drawnLocals(this.view, drawn);
    const previous = this.easing;
    const candidates = drawnChanged(before, after);
    if (previous !== null) for (const bone2 of previous.bones.keys()) candidates.add(bone2);
    const bones = /* @__PURE__ */ new Map();
    for (const bone2 of candidates) {
      const to = after?.get(bone2) ?? null;
      let from;
      const eased = previous?.bones.get(bone2);
      if (previous !== null && eased !== void 0) {
        from = previous.elapsed > 0 ? this.easedLocal(previous, eased.from, eased.to, previous.clip.get(bone2)) : eased.from;
      } else {
        from = before?.get(bone2) ?? null;
      }
      if (from === to) continue;
      bones.set(bone2, { from, to });
    }
    if (bones.size === 0) return false;
    const easing = {
      duration,
      elapsed: 0,
      bones,
      clip: /* @__PURE__ */ new Map(),
      fromSet: shownBefore,
      swapped: false,
      physics
    };
    if (this.easePlant === "swap-at-0" || this.swapsNow(0, this.lastStep / duration)) easing.swapped = true;
    this.easing = easing;
    this.drawnPose = after;
    if (physics === "reset") this.handOverPhysics(new Set(bones.keys()), "reset");
    this.reposeDrawn();
    return true;
  }
  /**
   * Whether the frame at progress `u` is the one nearest ½, the next frame
   * being at `next`: it is when `u` reached ½ or the next one would be
   * farther from it; a tie (within 1e-9) goes to the later frame.
   */
  swapsNow(u, next) {
    if (u >= 0.5) return true;
    return next > u && 0.5 - u < next - 0.5 - 1e-9;
  }
  /**
   * One step of an eased switch (#174), before the track steps: the elapsed
   * time advances by the step, the attachments swap when this is the frame
   * nearest ½ (`swapsNow`, the next step predicted by this one), and the
   * ease ends — the instant switch's state, `drawnPose` alone — on the frame
   * it reaches its duration. With `physics: 'carry'`, the chains under the
   * eased bones are carried by the turn this frame's blend makes, read by a
   * trial `step(0)` at the previous time (`handOverPhysics`).
   */
  advanceEase(easing, step) {
    easing.elapsed += step;
    if (easing.elapsed >= easing.duration) this.easing = null;
    else if (!easing.swapped && this.swapsNow(easing.elapsed / easing.duration, (easing.elapsed + step) / easing.duration)) easing.swapped = true;
    if (easing.physics === "carry") this.handOverPhysics(new Set(easing.bones.keys()), "carry");
  }
  /**
   * Makes `sets` (distinct) the active sets: refuses any two touching one slot
   * before changing anything, then applies their composition to the held pose.
   */
  activate(sets, physics, ease = 0) {
    this.oracle("attachment sets");
    for (let i = 0; i < sets.length; i++) {
      for (let j = 0; j < i; j++) {
        const other = this.touched(sets[j]);
        for (const slot of this.touched(sets[i])) {
          if (other.has(slot)) {
            throw new Error(
              `sets ${JSON.stringify(sets[j].name)} and ${JSON.stringify(sets[i].name)} both touch slot ${JSON.stringify(slot)}; active sets must cover and hide disjoint slots`
            );
          }
        }
        const otherDrawn = sets[j].drawn;
        for (const bone2 of Object.keys(sets[i].drawn ?? {})) {
          if (otherDrawn !== void 0 && bone2 in otherDrawn) {
            throw new Error(
              `sets ${JSON.stringify(sets[j].name)} and ${JSON.stringify(sets[i].name)} both pose bone ${JSON.stringify(bone2)}; active sets must draw disjoint bones`
            );
          }
        }
      }
    }
    const drawnBefore = this.activeSet?.drawn;
    const shownBefore = this.shownSet();
    this.activeList = this.setList.filter((s) => sets.includes(s));
    this.activeSet = composeSets(this.activeList);
    this.clearSeekCache();
    const drawn = this.activeSet?.drawn;
    if (ease > 0 && this.startEase(ease, shownBefore, drawn, physics)) return;
    const easing = this.easing;
    if (easing !== null) {
      this.easing = null;
      const posedBefore = this.drawnPose;
      this.drawnPose = drawn === void 0 ? null : drawnLocals(this.view, drawn);
      const changed = drawnChanged(posedBefore, this.drawnPose);
      for (const bone2 of easing.bones.keys()) changed.add(bone2);
      if (physics !== void 0) this.handOverPhysics(changed, physics);
      this.reposeDrawn();
      return;
    }
    if (drawn !== drawnBefore && !(drawn === void 0 && drawnBefore === void 0)) {
      const posedBefore = this.drawnPose;
      this.drawnPose = drawn === void 0 ? null : drawnLocals(this.view, drawn);
      if (physics !== void 0) this.handOverPhysics(drawnChanged(posedBefore, this.drawnPose), physics);
      this.reposeDrawn();
      return;
    }
    const base = this.rawPose ?? (this.setup ?? (this.setup = poseRawSetup(this.view)));
    this.rawPose = base;
    this.pose = this.activeSet === null ? base : applySetToPose(this.view, base, this.activeSet);
    this.poseGeneration++;
    this.cachedIdentity = null;
  }
  /**
   * Which slots this player draws (`SlotFilter`), or null for every slot.
   * Settable on a live player: the next `draw` shows it, and `bounds()` reads
   * the drawn slots. An allow list naming a slot the document does not have
   * is refused by name. The pose is the whole rig's: `bone()`, `adjust`, the
   * events and the tracks see no filter.
   */
  get slots() {
    return this.slotFilter;
  }
  set slots(filter) {
    if (filter === null) {
      this.slotFilter = null;
      this.draws = () => true;
      this.poseGeneration++;
      this.cachedIdentity = null;
      return;
    }
    if (typeof filter === "function") {
      this.slotFilter = filter;
      this.draws = filter;
      this.poseGeneration++;
      this.cachedIdentity = null;
      return;
    }
    if (!Array.isArray(filter)) throw new Error(`slots must be an array of slot names, a function, or null, got ${typeof filter}`);
    const known = new Set(this.read.doc.slots.map((slot) => slot.name));
    const unknown = filter.filter((name) => !known.has(name));
    if (unknown.length > 0) {
      throw new Error(`no slot named ${unknown.map((n) => JSON.stringify(n)).join(", ")} in this document (slots: ${[...known].join(", ")})`);
    }
    const allowed = new Set(filter);
    this.slotFilter = [...filter];
    this.draws = (slot) => allowed.has(slot);
    this.poseGeneration++;
    this.cachedIdentity = null;
  }
  /**
   * The per-pose adjustment of bone locals (`BoneAdjust`), or null for none.
   * It is applied by every track the player opens — `play`, the reopen inside
   * `seek` — and by the pose drawn again after `mode` changes, on every pose
   * the animation is applied to, the first one included. Setting it re-poses
   * the pose the player holds at once (`repose`), so a held or paused player
   * shows the change on its next `draw` without a step.
   */
  get adjust() {
    return this.adjustFn;
  }
  set adjust(fn) {
    if (fn !== null && typeof fn !== "function") throw new Error(`adjust must be a function or null, got ${typeof fn}`);
    this.oracle("local adjustment");
    this.adjustFn = fn;
    this.clearSeekCache();
    this.repose();
  }
  /**
   * Poses the held pose again at the same track time, through the current
   * `adjust`, without stepping, firing or drawing. A paused player and a zero
   * step re-pose nothing, so a caller whose adjustment reads its own state
   * (a mouth driven while the body is held) calls this when that state
   * changed, then `draw`. Nothing before `play`.
   */
  repose() {
    if (this.runtimeFrames !== null) {
      this.applyRuntimeTime();
      return;
    }
    this.clearSeekCache();
    const stepper = this.tracks ?? this.track;
    if (stepper === null || this.pose === null) return;
    this.setRawPose(stepper.step(0));
  }
  /**
   * Where `name` is in the pose the player holds — the pose of the last
   * `advance`/`frame`/`seek`, or the setup pose before `play`. Read off the
   * core's pose, so it is the same in `dom` and `canvas` mode and costs nothing
   * until called. An unknown bone is refused by name.
   */
  bone(name) {
    const pose = this.posed();
    for (const bone2 of pose.bones) {
      if (bone2.name !== name) continue;
      return {
        name,
        active: bone2.active,
        x: bone2.worldX,
        y: bone2.worldY,
        a: bone2.a,
        b: bone2.b,
        c: bone2.c,
        d: bone2.d,
        rotationX: bone2.rotationX,
        rotationY: bone2.rotationY,
        scaleX: bone2.scaleX,
        scaleY: bone2.scaleY
      };
    }
    throw new Error(`no bone named ${JSON.stringify(name)} in this document (bones: ${pose.bones.map((b) => b.name).join(", ")})`);
  }
  /**
   * The box of what the pose the player holds draws, in world units, Y up:
   * every region's four corners and every mesh's vertices, in the same frame
   * record the renderer takes (`posedFrame`). A slot under a clip counts only
   * inside the clip polygon's own box (an inverse clip removes nothing from
   * the count); bounding boxes, paths and points are not drawn and do not
   * count. `null` when nothing draws. The same numbers in `dom` and `canvas`
   * mode; nothing is computed until called.
   */
  bounds() {
    const frame2 = this.runtimeFrames !== null ? this.posedFrame() : this.pose === null ? frameOf(this.source, this.posed(), this.color, this.draws) : this.posedFrame();
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const slot of frame2.order) {
      const points = slot.kind === "region" ? slot.corners : slot.vertices;
      let lo = -Infinity, lb = -Infinity, hi = Infinity, hb = Infinity;
      if (slot.clip && !slot.clip.inverse) {
        const c = slot.clip.polygon;
        lo = Infinity;
        lb = Infinity;
        hi = -Infinity;
        hb = -Infinity;
        for (let i = 0; i < c.length; i += 2) {
          if (c[i] < lo) lo = c[i];
          if (c[i] > hi) hi = c[i];
          if (c[i + 1] < lb) lb = c[i + 1];
          if (c[i + 1] > hb) hb = c[i + 1];
        }
      }
      for (let i = 0; i < points.length; i += 2) {
        const x = Math.min(Math.max(points[i], lo), hi);
        const y = Math.min(Math.max(points[i + 1], lb), hb);
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
    if (minX === Infinity) return null;
    return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
  }
  /** The pose the reads above see: the track's, or the setup pose before `play` (posed once). */
  posed() {
    if (this.runtimeFrames !== null && this.animation !== null) {
      if (this.runtimeReadback === null) {
        const track = openTrack(this.view, this.animation, { loop: this.loop, reset: "animation", clock: physicsClockStep });
        this.runtimeReadback = this.time > 0 ? track.step(this.time) : track.first;
      }
      return this.runtimeReadback;
    }
    if (this.pose !== null) return this.pose;
    if (this.setup === null) this.setup = poseRawSetup(this.view);
    return this.activeSet === null ? this.setup : applySetToPose(this.view, this.setup, this.activeSet);
  }
  /** Selected poser, including the named reason when the oracle is required. */
  get poser() {
    return this.runtimeFrames !== null ? "runtime" : this.poserLabel === "runtime" ? "oracle: no runtime animation is active" : this.poserLabel;
  }
  selectRuntime() {
    this.runtimeModel = null;
    if (this.oracleOnly) {
      this.poserLabel = "oracle: explicitly selected";
      return;
    }
    const physics = this.view.constraints.find((constraint) => constraint.kind === "physics");
    if (physics) {
      this.poserLabel = `oracle: physics constraint "${physics.name}" requires player clock, seek and movement integration`;
      return;
    }
    try {
      this.runtimeModel = compileRuntime(this.view);
      this.poserLabel = this.trackMode ? "oracle: track composition" : this.adjustFn !== null ? "oracle: local adjustment" : "runtime";
    } catch (error) {
      if (!(error instanceof RuntimeRefusal)) throw error;
      this.poserLabel = `oracle: ${error.message}`;
    }
  }
  tryRuntimePlay(name, loop) {
    if (this.runtimeModel === null) return false;
    const blocked = this.trackMode ? "track composition" : this.adjustFn !== null ? "local adjustment" : this.activeSet !== null ? "attachment sets" : this.easing !== null ? "set easing" : this.env !== null ? "environment configuration" : null;
    if (blocked !== null) {
      this.poserLabel = `oracle: ${blocked}`;
      return false;
    }
    if (!this.runtimeModel.animations.has(name)) {
      const refused = this.runtimeModel.refused.find((value) => value.animation === name);
      if (refused) this.poserLabel = `oracle: ${new RuntimeRefusal(refused.missing).message}`;
      return false;
    }
    const frames = this.runtimeFrames ?? new RuntimeFrames(this.source, this.runtimeModel);
    frames.pose.setAnimation(name);
    frames.pose.apply(0);
    this.runtimeFrames = frames;
    this.runtimeCompletionClock = { trackTime: 0 };
    this.animation = name;
    this.loop = loop;
    this.track = null;
    this.tracks = null;
    this.pose = null;
    this.rawPose = null;
    this.poserLabel = "runtime";
    this.poseGeneration++;
    this.cachedIdentity = null;
    this.runtimeReadback = null;
    frames.update(this.poseGeneration, this.color, this.draws);
    return true;
  }
  applyRuntimeTime() {
    const frames = this.runtimeFrames;
    const duration = frames.model.animations.get(this.animation).duration;
    const time = frames.pose.trackTime;
    this.runtimeCompletionClock.trackTime = time;
    frames.pose.apply(duration === 0 ? 0 : this.loop ? time % duration : Math.min(time, duration));
    this.poseGeneration++;
    this.cachedIdentity = null;
    this.runtimeReadback = null;
    frames.update(this.poseGeneration, this.color, this.draws);
  }
  /** Materialize the old track only at an operation stage 0 cannot execute. */
  oracle(reason) {
    if (this.runtimeFrames === null || this.animation === null) return;
    const time = this.runtimeFrames.pose.trackTime;
    const generation = this.poseGeneration;
    this.runtimeFrames = null;
    this.runtimeReadback = null;
    if (this.poserLabel === "runtime") this.poserLabel = `oracle: ${reason}`;
    this.track = openTrack(this.view, this.animation, { loop: this.loop, reset: "animation", adjust: this.adjustHook, clock: this.clockHook });
    this.setRawPose(this.track.first);
    if (time > 0) this.setRawPose(this.track.step(time));
    this.poseGeneration = generation;
    this.applyEnvironment(this.track);
  }
  /** Borrow buffers until the next pose mutation. Request posedFrame() to retain a snapshot. */
  liveFrame() {
    if (this.liveDisposed) throw new Error("LIVE_FRAME_DISPOSED: cannot borrow a frame after dispose");
    let frame2;
    if (this.runtimeFrames !== null) {
      this.runtimeFrames.update(this.poseGeneration, this.color, this.draws, false);
      frame2 = this.runtimeFrames.live;
    } else {
      const identities = new Map(this.slotIdentity().slots.map((slot) => [slot.slot, slot]));
      frame2 = oracleLiveFrame(this.posedFrame(), identities, this.source.slotIndex);
    }
    return this.liveChecks ? this.checkedFrame(frame2) : frame2;
  }
  /** Keep lease closures out of the production borrow's call environment. */
  checkedFrame(frame2) {
    const generation = this.poseGeneration;
    const state = this.runtimeFrames;
    const revision = state?.revision;
    return checkedLiveFrame(frame2, () => this.poseGeneration === generation && (state === null || state.revision === revision) ? generation : -1);
  }
  /** Monotonic pose generation counter matching `posedFrame().generation` and `slotIdentity().generation`. */
  get generation() {
    return this.poseGeneration;
  }
  /**
   * The pose the player holds, as the frame record the renderer draws — under
   * this player's `slots` filter, or under `slots` given here instead (a
   * second renderer over the same assets drawing this player's pose on
   * another root: `other.render(player.posedFrame(['hand_f']))`, the one rig
   * posed once).
   */
  posedFrame(slots) {
    const draws = slots === void 0 ? this.draws : slots === null ? () => true : typeof slots === "function" ? slots : predicateOf(slots);
    if (this.runtimeFrames !== null) this.runtimeFrames.update(this.poseGeneration, this.color, this.draws, false);
    const frame2 = this.runtimeFrames !== null ? this.runtimeFrames.snapshot(draws) : this.pose === null ? { order: [] } : frameOf(this.source, this.pose, this.color, draws);
    Object.defineProperty(frame2, "generation", {
      value: this.poseGeneration,
      enumerable: false,
      configurable: true
    });
    return frame2;
  }
  /**
   * A read-only slot identity snapshot coherent with `posedFrame()` (#144):
   * for every slot in the posed draw order (`z = 0 .. slots.length - 1`, hidden
   * and null slots included), its resolved attachment key (`string | null`),
   * the skin that owns that attachment (`string | null`), and `reason` (`null`
   * when drawn in `posedFrame().order`, or `'hidden' | 'no-attachment' | 'timeline-null' | 'set-hide'`
   * when not drawn), together with the active `set`, active `skin`, and frame
   * `generation`. Read off the held pose without `seek`, `repose`, or physics
   * restart.
   */
  slotIdentity() {
    if (this.cachedIdentity !== null && this.cachedIdentityGen === this.poseGeneration) {
      return this.cachedIdentity;
    }
    const setupPose = this.setup ?? (this.setup = poseRawSetup(this.view));
    const pose = this.posed();
    const raw = this.runtimeFrames !== null ? pose : this.rawPose ?? setupPose;
    const shownBySlot = new Map(pose.shown.map((s) => [s.slot, s]));
    const setupShownSlots = new Set(setupPose.shown.map((s) => s.slot));
    const rawRowBySlot = new Map(raw.slots.map((r) => [r[0], r]));
    const slots = [];
    const shownSet = this.shownSet();
    for (let z = 0; z < pose.drawOrder.length; z++) {
      const slotName = pose.drawOrder[z];
      if (shownSet !== null && hiddenBySet(slotName, shownSet)) {
        slots.push(Object.freeze({
          slot: slotName,
          z,
          attachment: null,
          skin: null,
          reason: "set-hide"
        }));
        continue;
      }
      const shown = shownBySlot.get(slotName);
      const isDrawableKind = shown !== void 0 && (shown.geometry.kind === "region" || shown.geometry.kind === "mesh" || shown.geometry.kind === "linkedmesh");
      if (shown !== void 0 && isDrawableKind) {
        const bone2 = this.source.boneOf.get(slotName);
        const boneActive = bone2 !== void 0 && this.source.active.has(bone2);
        if (this.draws(slotName) && boneActive) {
          slots.push(Object.freeze({
            slot: slotName,
            z,
            attachment: shown.name,
            skin: shown.skin,
            reason: null
          }));
        } else {
          slots.push(Object.freeze({
            slot: slotName,
            z,
            attachment: null,
            skin: null,
            reason: "hidden"
          }));
        }
        continue;
      }
      const rawRow = rawRowBySlot.get(slotName);
      const overriddenBySet = shownSet !== null && slotName in shownSet.slots;
      const setupHadAttachment = setupShownSlots.has(slotName);
      const isTimelineNull = !overriddenBySet && (setupHadAttachment && rawRow?.[1] === null || this.isSlotKeyedNullByTimeline(slotName, raw.animationTime));
      slots.push(Object.freeze({
        slot: slotName,
        z,
        attachment: null,
        skin: null,
        reason: isTimelineNull ? "timeline-null" : "no-attachment"
      }));
    }
    const snapshot = Object.freeze({
      generation: this.poseGeneration,
      set: this.set,
      sets: Object.freeze(this.activeSets),
      skin: this.skinName ?? null,
      slots: Object.freeze(slots)
    });
    this.cachedIdentity = snapshot;
    this.cachedIdentityGen = this.poseGeneration;
    return snapshot;
  }
  /** Whether an active animation's attachment timeline explicitly keyed `null` on `slotName` at `animationTime`. */
  isSlotKeyedNullByTimeline(slotName, animationTime) {
    const checkAnimation = (animName, time) => {
      if (animName === null) return void 0;
      const anim = this.view.animations.find((a) => a.name === animName);
      if (anim === void 0) return void 0;
      const target = anim.timelines.slots.find((s) => s.name === slotName);
      if (target === void 0) return void 0;
      let keyed;
      for (const tl of target.timelines) {
        if (tl.kind !== "attachment") continue;
        let activeKey = null;
        for (const k of tl.keys) {
          if (k.time <= time) activeKey = k;
          else break;
        }
        if (activeKey !== null) {
          keyed = activeKey.name === null || activeKey.name === void 0;
        }
      }
      return keyed;
    };
    if (this.tracks !== null) {
      let result = false;
      for (let t = 0; t < this.trackCount; t++) {
        const cur = this.tracks.current(t);
        if (cur !== null && cur.animation !== null) {
          const k = checkAnimation(cur.animation, cur.animationTime);
          if (k !== void 0) result = k;
        }
      }
      return result;
    }
    if ((this.track !== null || this.runtimeFrames !== null) && this.animation !== null) {
      return checkAnimation(this.animation, animationTime) === true;
    }
    return false;
  }
  /** Removes the renderer's elements and hands its GPU pages back. The assets stay the caller's. */
  dispose() {
    this.runtimeFrames = null;
    this.runtimeReadback = null;
    this.liveDisposed = true;
    this.poseGeneration++;
    this.renderer.dispose();
    this.clearSeekCache();
    this.cachedIdentity = null;
    this.easing = null;
    this.tracks = null;
    this.track = null;
    this.pose = null;
    this.rawPose = null;
  }
  /** The single track's step: its events (track 0) and its complete, as every 1.x player fired them. */
  dispatchSingle(pose, before, track) {
    if (this.listeners.event.size > 0) {
      for (const [name, time, int, float, string] of pose.events) {
        const event = { name, time, int, float, string, track: 0 };
        for (const listener of this.listeners.event) listener(event);
      }
    }
    if (this.listeners.complete.size > 0) {
      const d = track.duration;
      const after = track.trackTime;
      const cycles = d > 0 ? Math.floor(after / d) : Infinity;
      const was = d > 0 ? Math.floor(before / d) : -Infinity;
      if (this.loop ? cycles > 0 && cycles > was : before < d && after >= d) {
        const payload2 = { animation: this.animation, track: 0 };
        for (const listener of this.listeners.complete) listener(payload2);
      }
    }
  }
  /**
   * The step's events, then its completes, each with its track. The core
   * fires a track's keys from its current entry (`pose.events`, in track
   * order and in the runtime's order across a wrap) — an entry mixing out
   * fires none — and leaves `complete` to the player, which derives it per
   * track from that track's current entry: on a looping entry, once on a step
   * whose whole cycles rose; on a held one, on the step that reaches its
   * duration. An entry replaced inside the step — by `play`, or by a queued
   * entry starting at its completion less the mix — is no longer current and
   * completes no more than it fires, which is the runtime's rule too.
   */
  dispatch(pose, before, tracks) {
    const after = [];
    for (let t = 0; t < this.trackCount; t++) after.push(tracks.current(t));
    const same = (b, a) => b !== null && a !== null && b.animation === a.animation && b.loop === a.loop && a.trackTime >= b.trackTime;
    if (this.listeners.event.size > 0 && pose.events.length > 0) {
      const counts = [];
      let total = 0;
      for (let t = 0; t < this.trackCount; t++) {
        const a = after[t];
        const b = before[t];
        let n = 0;
        if (a !== null && a.animation !== null) {
          const keys = this.view.animations.find((anim) => anim.name === a.animation)?.timelines.events ?? [];
          if (keys.length > 0) {
            const last = same(b, a) ? b.animationTime : -1;
            n = eventsFired(keys, last, a.animationTime, void 0, a.animationTime < last).length;
          }
        }
        counts.push(n);
        total += n;
      }
      const attributed = total === pose.events.length;
      let track = 0;
      let left = counts[0] ?? 0;
      for (const [name, time, int, float, string] of pose.events) {
        if (attributed) {
          while (left === 0 && track < counts.length - 1) {
            track++;
            left = counts[track];
          }
          left--;
        }
        const event = attributed ? { name, time, int, float, string, track } : { name, time, int, float, string };
        for (const listener of this.listeners.event) listener(event);
      }
    }
    if (this.listeners.complete.size > 0) {
      for (let t = 0; t < this.trackCount; t++) {
        const a = after[t];
        const b = before[t];
        if (!same(b, a) || a === null || a.animation === null) continue;
        const d = a.duration;
        const cycles = d > 0 ? Math.floor(a.trackTime / d) : Infinity;
        const was = d > 0 ? Math.floor(b.trackTime / d) : -Infinity;
        const fired = a.loop ? cycles > 0 && cycles > was : b.trackTime < d && a.trackTime >= d;
        if (!fired) continue;
        const payload2 = { animation: a.animation, track: t };
        for (const listener of this.listeners.complete) listener(payload2);
      }
    }
  }
}
const canonicalBones = {
  yaw: "yaw_dial",
  pitch: "pitch_dial",
  body: "body_yaw_dial"
};
const channels = /* @__PURE__ */ new Map([
  ["rotate", "rotation"],
  ["x", "x"],
  ["y", "y"],
  ["scaleX", "scaleX"],
  ["scaleY", "scaleY"],
  ["shearY", "shearY"]
]);
function record(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value : void 0;
}
function unprefixed(name) {
  const separator = name.indexOf(":");
  return separator > 0 ? name.slice(separator + 1) : name;
}
function finite(value) {
  return typeof value === "number" && Number.isFinite(value);
}
function discoverTurnDials(model, durations) {
  const doc = record(model);
  if (!doc || !Array.isArray(doc.bones) || !Array.isArray(doc.constraints)) return [];
  const bones = new Set(doc.bones.map((row) => record(row)?.name));
  const sliders = doc.constraints.flatMap((row) => {
    const constraint = record(row);
    if (constraint?.kind !== "slider") return [];
    const { name, bone: bone2, animation } = constraint;
    if (typeof name !== "string" || typeof bone2 !== "string" || !bones.has(bone2)) return [];
    return [{ constraint, name, bone: bone2, animation }];
  });
  const animationRows = durations ?? (Array.isArray(doc.animations) ? doc.animations : []);
  const animations = animationRows.map(record);
  const result = [];
  for (const axis of ["yaw", "pitch", "body"]) {
    const canonical = canonicalBones[axis];
    const candidates = sliders.filter(({ bone: bone22, animation: animation2 }) => unprefixed(bone22) === canonical || axis === "body" && typeof animation2 === "string" && unprefixed(animation2) === "body_turn");
    if (candidates.length !== 1) continue;
    const { constraint, name, bone: bone2, animation } = candidates[0];
    if (!constraint.local || constraint.loop || typeof animation !== "string") continue;
    const property = constraint.property ?? "rotate";
    const channel2 = typeof property === "string" ? channels.get(property) : void 0;
    const duration = animations.find((row) => row?.name === animation)?.duration;
    const from = constraint.from ?? 0;
    const to = constraint.to ?? 0;
    const scale = constraint.scale ?? 1;
    if (!channel2 || !finite(duration) || duration <= 0 || !finite(from) || !finite(to) || !finite(scale) || scale === 0) continue;
    const start = from - to / scale;
    const end = from + (duration - to) / scale;
    const min = Math.min(start, end);
    const max = Math.max(start, end);
    if (!finite(min) || !finite(max) || min === max || min > 0 || max < 0) continue;
    if (result.some((dial) => dial.bone === bone2 && dial.channel === channel2)) continue;
    const binding = unprefixed(bone2) === canonical ? "" : " (compiled body_turn binding)";
    result.push({
      axis,
      bone: bone2,
      slider: name,
      channel: channel2,
      min,
      max,
      provenance: `model slider ${name} → bone ${bone2}, ${property}, animation ${animation}${binding}`
    });
  }
  return result;
}
function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value)) || 0;
}
function normalizedDial(value, range) {
  const input = clamp(value, -1, 1);
  const neutral = clamp(0, range.min, range.max);
  const endpoint = input < 0 ? range.min : range.max;
  return clamp(neutral + Math.abs(input) * (endpoint - neutral), range.min, range.max);
}
export {
  CoreInputError as C,
  DomRenderer as D,
  RigPlayer as R,
  activeBones as a,
  bezierPolyline as b,
  documentPageLookup as c,
  drawnRegions as d,
  readModel as e,
  f32 as f,
  CORE_DOCUMENT_SPEC as g,
  CanvasRenderer as h,
  discoverTurnDials as i,
  poseRawSetup as j,
  frameOf as k,
  loadModel as l,
  frameSource as m,
  normalizedDial as n,
  openTrack as o,
  poseRawAnimation as p,
  rememberComposedClip as q,
  regionPageUvs as r,
  createAtlasRegions as s,
  readSetupMesh as t,
  underNoSkin as u,
  revokeRegions as v,
  unpackRegions as w
};
//# sourceMappingURL=_play-runtime.js.map
