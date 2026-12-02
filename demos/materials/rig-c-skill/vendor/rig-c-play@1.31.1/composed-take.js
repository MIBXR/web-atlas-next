import { u as underNoSkin, o as openTrack, C as CoreInputError, f as f32, b as bezierPolyline, a as activeBones, d as drawnRegions, c as documentPageLookup, r as regionPageUvs, e as readModel, g as CORE_DOCUMENT_SPEC, p as poseRawAnimation, l as loadModel, h as CanvasRenderer, R as RigPlayer, i as discoverTurnDials, n as normalizedDial, j as poseRawSetup, k as frameOf, m as frameSource, q as rememberComposedClip } from "./_play-runtime.js";
const ORIGIN = { x: 0, y: 0 };
const GAINS = { background: -0.55, figure: 0, foreground: 0.55 };
const TIME_CONSTANT = 0.12;
const NEUTRAL_THRESHOLD = 1e-5;
function pointerTarget(clientX, clientY, viewport) {
  const clamp = (value) => Math.max(-1, Math.min(1, value));
  return {
    x: clamp(2 * (clientX - viewport.left) / viewport.width - 1),
    y: clamp(1 - 2 * (clientY - viewport.top) / viewport.height)
  };
}
function cameraEaseWeight(elapsed, timeConstant) {
  return -Math.expm1(-elapsed / timeConstant);
}
function easeCamera(current, target, elapsed) {
  const weight = cameraEaseWeight(elapsed, TIME_CONSTANT);
  const ease = (value, goal) => {
    const next = value + (goal - value) * weight;
    return goal === 0 && Math.abs(next) <= NEUTRAL_THRESHOLD ? 0 : next;
  };
  return { x: ease(current.x, target.x), y: ease(current.y, target.y) };
}
function cameraLimits(width, height) {
  return { x: Math.min(64, width * 0.1), y: Math.min(40, height * 0.1) };
}
function planeShift(camera, gain) {
  const x = -gain * camera.x;
  const y = gain * camera.y;
  return { x: x === 0 ? 0 : x, y: y === 0 ? 0 : y };
}
function createCameraHandoff(transitionSeconds) {
  let phase = "automatic";
  let weight = 0;
  let pointer = ORIGIN;
  let fromWeight = 0;
  let fromPointer = ORIGIN;
  let elapsed = 0;
  function retarget(next) {
    phase = next;
    fromWeight = weight;
    fromPointer = pointer;
    elapsed = 0;
  }
  return {
    get weight() {
      return weight;
    },
    get pointer() {
      return pointer;
    },
    enter() {
      retarget("acquiring");
    },
    leave() {
      retarget("releasing");
    },
    reset() {
      phase = "automatic";
      pointer = ORIGIN;
      weight = 0;
    },
    painted() {
      if (phase === "centered") phase = "tracking";
    },
    advance(dt, target) {
      if (!(dt > 0)) return;
      if (phase === "tracking") pointer = easeCamera(pointer, target, dt);
      if (phase !== "acquiring" && phase !== "releasing") return;
      elapsed += dt;
      const entering = phase === "acquiring";
      if (elapsed >= transitionSeconds * (1 - Number.EPSILON)) {
        weight = entering ? 1 : 0;
        pointer = ORIGIN;
        phase = entering ? "centered" : "automatic";
        return;
      }
      const u = elapsed / transitionSeconds;
      const s = u * u * (3 - 2 * u);
      weight = (1 - s) * fromWeight + s * Number(entering);
      if (entering) pointer = { x: (1 - s) * fromPointer.x, y: (1 - s) * fromPointer.y };
    }
  };
}
function createSceneClock(time, transitionSeconds, inside, initialPhase = time) {
  let phase = initialPhase;
  let last = time;
  let from = inside ? 0 : 1;
  let to = from;
  let elapsed = transitionSeconds;
  const integral = (u) => u * u * u * (1 - u / 2);
  const rate = () => {
    const u = transitionSeconds === 0 ? 1 : Math.min(1, elapsed / transitionSeconds);
    return from + (to - from) * u * u * (3 - 2 * u);
  };
  return {
    get phase() {
      return phase;
    },
    aim(hover) {
      const target = hover ? 0 : 1;
      if (target === to) return;
      from = rate();
      to = target;
      elapsed = 0;
    },
    advance(time2) {
      const dt = time2 - last;
      if (!(dt > 0)) return;
      last = time2;
      const ramp = Math.min(dt, Math.max(0, transitionSeconds - elapsed));
      if (ramp > 0) {
        const a = elapsed / transitionSeconds;
        elapsed += ramp;
        const b = elapsed / transitionSeconds;
        const advance = ramp * from + (to - from) * transitionSeconds * (integral(b) - integral(a));
        phase += Math.min(ramp, Math.max(0, advance));
      }
      phase += (dt - ramp) * to;
    }
  };
}
function createPointerSceneClock(time, transitionSeconds, inside, travel, pointerX) {
  const [min, max] = travel.range;
  const span = max - min;
  let phase = time;
  let last = time;
  const normalizedX = () => Math.max(-1, Math.min(1, 2 * (travel.xAt(phase) - min) / span - 1));
  let displayed = inside ? normalizedX() : 0;
  let automatic = inside ? null : createSceneClock(time, transitionSeconds, false);
  return {
    get phase() {
      return phase;
    },
    aim(hover) {
      if (hover && automatic !== null) {
        displayed = normalizedX();
        automatic = null;
      } else if (!hover && automatic === null) {
        automatic = createSceneClock(last, transitionSeconds, true, phase);
        automatic.aim(false);
      }
    },
    advance(time2) {
      const dt = time2 - last;
      if (!(dt > 0)) return;
      last = time2;
      if (automatic !== null) {
        automatic.advance(time2);
        phase = automatic.phase;
        return;
      }
      const target = pointerX();
      const eased = displayed + (target - displayed) * cameraEaseWeight(dt, transitionSeconds);
      const next = Math.abs(target - eased) <= NEUTRAL_THRESHOLD ? target : eased;
      if (next !== displayed) {
        displayed = next;
        const x = next === 1 ? max : min + (next + 1) / 2 * span;
        phase = travel.phaseAt(x, phase);
      }
    }
  };
}
function planeOffsets(camera, mode) {
  if (mode === "fixed") return { background: ORIGIN, figure: ORIGIN, foreground: ORIGIN };
  return {
    background: planeShift(camera, mode === "pan" ? 1 : GAINS.background),
    figure: planeShift(camera, mode === "pan" ? 1 : GAINS.figure),
    foreground: planeShift(camera, mode === "pan" ? 1 : GAINS.foreground)
  };
}
const SCENE_CAMERA_REPORT_MAX_BYTES = 8 * 1024 * 1024;
const PAN_CURVE_LENGTH = 8;
const SHA256 = /^[a-f0-9]{64}$/;
const floatBits = new DataView(new ArrayBuffer(4));
const typedArrayPrototype = Object.getPrototypeOf(Uint8Array.prototype);
const phaseKeyTimeUnits = /* @__PURE__ */ new WeakMap();
function isReportBytes(value) {
  return ArrayBuffer.isView(value) && Reflect.get(typedArrayPrototype, Symbol.toStringTag, value) === "Uint8Array";
}
function checkSceneCameraReportSize(byteLength, refuse) {
  if (byteLength > SCENE_CAMERA_REPORT_MAX_BYTES) {
    refuse(
      "SCENE_CAMERA_REPORT_TOO_LARGE",
      `observed ${byteLength} raw report bytes with a cap of ${SCENE_CAMERA_REPORT_MAX_BYTES} bytes`
    );
  }
}
function decodeSceneCameraReport(bytes, refuse, observePhaseKeyTimes = false) {
  const byteLength = Reflect.get(typedArrayPrototype, "byteLength", bytes);
  checkSceneCameraReportSize(byteLength, refuse);
  try {
    const buffer = Reflect.get(typedArrayPrototype, "buffer", bytes);
    const byteOffset = Reflect.get(typedArrayPrototype, "byteOffset", bytes);
    const view = new Uint8Array(buffer, byteOffset, byteLength);
    const text = new TextDecoder("utf-8", { fatal: true }).decode(view);
    const report = JSON.parse(text);
    if (observePhaseKeyTimes) recordPhaseKeyTimeUnits(report, text);
    return report;
  } catch (error) {
    return refuse("SCENE_CAMERA_REPORT_INVALID", "the scene report is not valid UTF-8 JSON", error);
  }
}
const isRecord = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
const finite = (value) => typeof value === "number" && Number.isFinite(value);
const durationValue = (value) => finite(value) && value >= 0;
const positive = (value) => finite(value) && value > 0;
const usableZoom = (zoom) => positive(zoom) && positive(1 / zoom);
const isDigest = (value) => typeof value === "string" && SHA256.test(value);
const matchesSample = (a, b) => a.pan[0] === b.pan[0] && a.pan[1] === b.pan[1] && a.zoom === b.zoom;
function recordPhaseKeyTimeUnits(report, text) {
  if (!isRecord(report) || report.spec !== "spine-parts-scene-report/2" || !isRecord(report.camera) || !isRecord(report.camera.tracks)) return;
  const quoted = text.replace(
    /("(?:t|\\u0074)"\s*:\s*)(-?\d+(?:\.\d+(?:[eE][+-]?\d+)?|[eE][+-]?\d+))|"[^"\\]*(?:\\[\s\S][^"\\]*)*"/g,
    (token, prefix, source) => source === void 0 ? token : `${prefix}"${source}"`
  );
  if (quoted === text) return;
  const written = JSON.parse(quoted);
  for (const [name, track] of Object.entries(report.camera.tracks)) {
    const writtenTrack = written.camera.tracks[name];
    if (!isRecord(track) || !Array.isArray(track.keys) || !isRecord(writtenTrack) || !Array.isArray(writtenTrack.keys)) continue;
    let place = 0;
    for (const [i, key] of track.keys.entries()) {
      if (!isRecord(key) || !finite(key.t)) continue;
      const writtenKey = writtenTrack.keys[i];
      if (!isRecord(writtenKey) || typeof writtenKey.t !== "string") continue;
      const [mantissa, exponent = "0"] = writtenKey.t.split(/[eE]/);
      const fraction = mantissa.split(".")[1]?.length ?? 0;
      place = Math.min(place, Number(exponent) - fraction);
    }
    if (place < 0) phaseKeyTimeUnits.set(track, 10 ** place);
  }
}
function readCameraHeader(report, refuse) {
  if (isRecord(report) && report.spec === "spine-parts-scene-report/1") return null;
  if (!isRecord(report) || report.spec !== "spine-parts-scene-report/2" || !isRecord(report.camera)) {
    return refuse("SCENE_CAMERA_REPORT_INVALID", "expected a scene report /1 or a scene report /2 with a camera record");
  }
  const { canvas, camera } = report;
  const { backdrop, fps, coverage, tracks, model_sha256: digest } = camera;
  if (typeof backdrop !== "string" || !backdrop.length || fps !== 12 || !isRecord(tracks) || Object.keys(tracks).length === 0 || !isRecord(coverage) || coverage.status !== "PASS" || coverage.max_edge_overrun_px !== 0 || coverage.nonopaque_source_texels !== 0 || coverage.nonopaque_output_pixels !== 0 || !isRecord(canvas) || !positive(canvas.width) || !positive(canvas.height)) {
    return refuse("SCENE_CAMERA_REPORT_INVALID", "expected a canvas and a keyed 12 fps camera with PASS coverage and zero overruns and alpha counts");
  }
  return { width: canvas.width, height: canvas.height, backdrop, fps, tracks, digest };
}
function requireDigest(digest, refuse) {
  if (digest === void 0 || digest === null) {
    return refuse("SCENE_CAMERA_MODEL_MISMATCH", "the scene camera report needs a model SHA-256");
  }
  if (!isDigest(digest)) return refuse("SCENE_CAMERA_REPORT_INVALID", "the model SHA-256 must be 64 lowercase hexadecimal digits");
  return digest;
}
function sceneCameraModelDigest(report, refuse) {
  const camera = readCameraHeader(report, refuse);
  return camera === null ? null : requireDigest(camera.digest, refuse);
}
const numericBoneChannels = {
  translate: ["x", "y"],
  translatex: ["x"],
  translatey: ["y"],
  scale: ["scaleX", "scaleY"],
  scalex: ["scaleX"],
  scaley: ["scaleY"],
  shear: ["shearX", "shearY"],
  shearx: ["shearX"],
  sheary: ["shearY"],
  rotate: ["rotation"]
};
const nameEscapes = { "%25": "%", "%20": " ", "%2E": ".", "%2F": "/" };
const encodedBone = /^bone ((?:[^%. /]|%25|%20|%2E|%2F)+)\.([a-z]+)$/;
function bindSceneHold(report, doc, name, view, loop, backdrop, dialBones) {
  const reject = (reason) => ({ behavior: "refused", reason });
  const rejectBackdrop = (reason) => ({ behavior: "refused", reason, phaseKind: "coverage" });
  if (!isRecord(report) || !Object.hasOwn(report, "scene_driven")) return { behavior: "additive" };
  const declaration = report.scene_driven;
  if (!isRecord(declaration)) return reject("invalid scene_driven declaration");
  if (!Object.hasOwn(declaration, name)) return { behavior: "additive" };
  const take = declaration[name];
  if (!isRecord(take) || typeof take.view !== "boolean" || !Array.isArray(take.timelines)) {
    return reject(`invalid scene_driven entry for ${JSON.stringify(name)}`);
  }
  if (report.spec !== "spine-parts-scene-report/2") return reject("scene report /1 has no digest-bound keyed camera");
  if (take.view !== (view !== null)) return reject(`scene_driven.view disagrees with keyed camera for ${JSON.stringify(name)}`);
  if (!take.view) return reject(`scene_driven.view is false for ${JSON.stringify(name)}`);
  if (!loop) return reject(`non-looping take ${JSON.stringify(name)}`);
  const animation = doc.animations.find((row) => row.name === name);
  if (animation === void 0) return reject(`unknown take ${JSON.stringify(name)}`);
  const source = animation.timelines;
  const selected = /* @__PURE__ */ new Map();
  const channels = /* @__PURE__ */ new Map();
  for (const address of take.timelines) {
    const match = typeof address === "string" ? encodedBone.exec(address) : null;
    if (match === null || match[0] !== address || !Object.hasOwn(numericBoneChannels, match[2])) {
      return reject(`unsupported or malformed timeline address ${JSON.stringify(address)}`);
    }
    const bone = match[1].replace(/%25|%20|%2E|%2F/g, (escape) => nameEscapes[escape]);
    const property = match[2];
    const target = source.bones.find((row) => row.name === bone);
    if (!target?.timelines.some((timeline) => timeline.kind === property) || selected.get(bone)?.has(property)) {
      return reject(`unresolved or repeated timeline address ${JSON.stringify(address)}`);
    }
    const properties = selected.get(bone) ?? /* @__PURE__ */ new Set();
    properties.add(property);
    selected.set(bone, properties);
    const fields = channels.get(bone) ?? /* @__PURE__ */ new Set();
    for (const field of numericBoneChannels[property]) {
      fields.add(field);
    }
    channels.set(bone, fields);
  }
  for (const target of source.bones) {
    const fields = channels.get(target.name);
    if (!fields) continue;
    for (const { kind } of target.timelines) {
      if (kind === "inherit" || selected.get(target.name)?.has(kind)) continue;
      if (numericBoneChannels[kind].some((field) => fields.has(field))) {
        return reject(`scene and life timelines share a local on bone ${JSON.stringify(target.name)}.${kind}`);
      }
    }
  }
  const slot = doc.slots.find((row) => row.name === backdrop);
  if (!slot) return rejectBackdrop(`unresolved backdrop slot ${JSON.stringify(backdrop)}`);
  const skin = doc.skins.find((row) => row.name === "default");
  const region = slot.setup === null ? void 0 : skin?.attachments[slot.name]?.[slot.setup];
  if (region?.kind !== "region") return rejectBackdrop(`backdrop slot ${JSON.stringify(backdrop)} needs a stable setup region`);
  const ancestry = /* @__PURE__ */ new Set();
  const bonesByName = new Map(doc.bones.map((bone) => [bone.name, bone]));
  for (let bone = bonesByName.get(slot.bone); bone !== void 0; bone = bone.parent === void 0 ? void 0 : bonesByName.get(bone.parent)) {
    ancestry.add(bone.name);
  }
  for (const bone of ancestry) {
    const live = source.bones.find((row) => row.name === bone)?.timelines.find((timeline) => !selected.get(bone)?.has(timeline.kind));
    if (live) return rejectBackdrop(`backdrop ${JSON.stringify(backdrop)} depends on live bone ${JSON.stringify(bone)}.${live.kind}`);
    if (dialBones.has(bone)) return rejectBackdrop(`backdrop ${JSON.stringify(backdrop)} depends on pointer dial bone ${JSON.stringify(bone)}`);
  }
  const slotKey = source.slots.find((row) => row.name === backdrop)?.timelines[0];
  if (slotKey) return rejectBackdrop(`backdrop slot ${JSON.stringify(backdrop)} has a live ${slotKey.kind} timeline`);
  if (source.attachments.some((row) => row.slot === backdrop)) {
    return rejectBackdrop(`backdrop slot ${JSON.stringify(backdrop)} has a live attachment timeline`);
  }
  if (source.drawOrder.length) return rejectBackdrop("backdrop depends on live drawOrder");
  const backdropIndex = doc.slots.indexOf(slot);
  for (const [index, earlier] of doc.slots.slice(0, backdropIndex).entries()) {
    for (const attachment of Object.values(skin?.attachments[earlier.name] ?? {})) {
      const geometry = attachment.geometry;
      if (geometry?.kind !== "clipping") continue;
      const end = doc.slots.findIndex((row) => row.name === geometry.end);
      if (end <= index || end >= backdropIndex) {
        return rejectBackdrop(`backdrop ${JSON.stringify(backdrop)} depends on clipping slot ${JSON.stringify(earlier.name)}`);
      }
    }
  }
  for (const { record } of doc.constraints) {
    if (record === void 0) continue;
    const writesBackdrop = record.kind === "slider" ? record.timelines.bones.some((row) => ancestry.has(row.name)) || record.timelines.slots.some((row) => row.name === backdrop) || record.timelines.attachments.some((row) => row.slot === backdrop) || record.timelines.drawOrder.length > 0 : record.kind === "physics" ? ancestry.has(record.bone) : record.bones.some((bone) => ancestry.has(bone));
    if (writesBackdrop) return rejectBackdrop(`backdrop ${JSON.stringify(backdrop)} depends on ${record.kind} constraint ${JSON.stringify(record.name)}`);
  }
  const backdropSteps = /* @__PURE__ */ new Set();
  for (const { name: name2, timelines } of source.bones) {
    if (!ancestry.has(name2)) continue;
    for (const { keys } of timelines) {
      for (let i = 1; i < keys.length; i++) {
        if (keys[i - 1].curve === "stepped") backdropSteps.add(keys[i].time);
      }
    }
  }
  const owned = [...channels].map(([name2, fields]) => ({ name: name2, fields: [...fields], values: [] }));
  const sampleDoc = underNoSkin(doc);
  let sampler;
  const openSampler = () => openTrack(sampleDoc, name, {
    loop: true,
    reset: "animation",
    // Read authored values before the solve. The sampler has no physics history
    // to advance and its raw poses and events are discarded.
    clock: () => 0,
    adjust(locals) {
      for (const { name: name2, fields, values } of owned) {
        const local = locals.bone(name2);
        for (const [i, field] of fields.entries()) values[i] = local[field];
      }
    }
  });
  return {
    behavior: "hold",
    backdropSteps,
    channels,
    backdropAncestry: ancestry,
    apply(bones, time) {
      if (owned.length === 0) return;
      const previous = sampler?.trackTime ?? 0;
      if (sampler === void 0 || time < previous || previous + (time - previous) !== time) {
        sampler = openSampler();
      }
      if (time !== sampler.trackTime) sampler.step(time - sampler.trackTime);
      for (const { name: name2, fields, values } of owned) {
        const live = bones.bone(name2);
        for (const [i, field] of fields.entries()) live[field] = values[i];
      }
    }
  };
}
function finiteTuple(value, length) {
  return Array.isArray(value) && value.length === length && [...value].every(finite);
}
function sceneCameraDriftEvidence(report, refuse) {
  const camera = readCameraHeader(report, refuse);
  if (!camera) return null;
  const { backdrop, width, height, fps, tracks } = camera;
  return {
    backdrop,
    failure(animation, pointer, sweep, backingPixel) {
      const track = tracks[animation];
      if (!isRecord(track) || !durationValue(track.duration) || !durationValue(track.compiled_duration) || !Array.isArray(track.frames)) return "missing sampled backdrop geometry";
      const { duration, compiled_duration: compiled, frames } = track;
      const ticks = Math.ceil(duration * fps);
      const terminal = ticks > 0 && (ticks - 1) / fps >= duration ? ticks - 1 : ticks;
      if (ticks >= 4294967295 || frames.length !== terminal + 1) {
        return `incomplete sampled backdrop geometry at ${fps} fps through ${duration} s`;
      }
      for (const [i, row] of frames.entries()) {
        const at = i === terminal ? duration : i / fps;
        const label = `sample ${i} at ${at} authored s`;
        if (!isRecord(row) || row.frame !== i || row.authored_time !== at || row.compiled_time !== (i === terminal ? compiled : at / duration * compiled) || !usableZoom(row.zoom) || !finiteTuple(row.view, 4) || !Array.isArray(row.backdrop_quad) || row.backdrop_quad.length !== 4 || ![...row.backdrop_quad].every((point) => finiteTuple(point, 2))) {
          return `${label} has invalid backdrop evidence`;
        }
        const { zoom, view: [left, top, right, bottom], backdrop_quad: quad } = row;
        const viewWidth = right - left, viewHeight = bottom - top;
        const tolerance = 4 * Number.EPSILON * Math.max(1, Math.abs(left), Math.abs(top), Math.abs(right), Math.abs(bottom));
        if (!positive(viewWidth) || !positive(viewHeight) || Math.abs(viewWidth - width / zoom) > tolerance || Math.abs(viewHeight - height / zoom) > tolerance) {
          return `${label} has a view inconsistent with its output size and zoom`;
        }
        const px = pointer.x / zoom, py = pointer.y / zoom;
        const sx = sweep.x / zoom, sy = sweep.y / zoom;
        if (![px, py, sx, sy].every(finite)) return `${label} has a nonfinite scene excursion`;
        const gx = backingPixel.x / zoom, gy = backingPixel.y / zoom;
        if (!positive(gx) || !positive(gy)) return `${label} has an invalid backing-pixel edge guard`;
        const edgeTolerance2 = Math.max(tolerance, 4 * Number.EPSILON * Math.max(...quad.flat().map(Math.abs)));
        let winding = 0;
        for (const [edge, [x, y]] of quad.entries()) {
          const [nextX, nextY] = quad[(edge + 1) % 4];
          const dx = nextX - x, dy = nextY - y;
          const length = Math.hypot(dx, dy);
          const nx = -dy / length, ny = dx / length;
          const distance = ([a2, b2]) => nx * (a2 - x) + ny * (b2 - y);
          const a = distance(quad[(edge + 2) % 4]), b = distance(quad[(edge + 3) % 4]);
          if (edge === 0) winding = Math.sign(a);
          const side = ["left", "top", "right", "bottom"][edge];
          if (!positive(length) || !finite(a) || !finite(b) || !(a * winding > 0 && b * winding > 0)) {
            return `${label} has an invalid convex backdrop quad at its ${side} edge`;
          }
          const margin = winding * distance([nx * winding >= 0 ? left : right, ny * winding >= 0 ? top : bottom]);
          const excursion = Math.max(Math.abs(nx * px) + Math.abs(ny * py), Math.abs(nx * sx + ny * sy));
          if (!finite(margin) || !finite(excursion)) return `${label} has nonfinite ${side} edge margin or excursion`;
          const guard = Math.abs(nx) * gx + Math.abs(ny) * gy;
          const requiredExcursion = excursion + guard;
          if (!positive(guard) || !finite(requiredExcursion)) return `${label} has an invalid ${side} edge guard or guarded excursion`;
          if (margin - requiredExcursion < -edgeTolerance2) {
            return `${label}, ${side} edge margin ${margin} scene px, required excursion ${excursion} scene px, edge guard ${guard} scene px`;
          }
        }
      }
      return void 0;
    }
  };
}
function storedTime(time) {
  const named = f32(time);
  const nearest = Math.fround(time);
  if (named === time || nearest <= time || !Number.isFinite(nearest)) return named;
  floatBits.setFloat32(0, nearest);
  floatBits.setUint32(0, floatBits.getUint32(0) - 1);
  return f32(floatBits.getFloat32(0));
}
function coreSampler(keys, duration, label, refuse) {
  const times = keys.map((key) => storedTime(key.t));
  for (const [i, key] of keys.entries()) {
    if (!Number.isFinite(times[i]) || i > 0 && times[i] <= times[i - 1] || !key.pan.every((value) => Number.isFinite(Math.fround(value))) || !positive(Math.fround(1 / key.zoom))) {
      refuse("SCENE_CAMERA_REPORT_INVALID", `${label} key ${i} cannot be stored in a float32 translation timeline`);
    }
  }
  const name = "camera";
  try {
    const doc = readModel(JSON.stringify({
      spec: CORE_DOCUMENT_SPEC,
      referenceScale: 1,
      stage: null,
      bones: [{ name: "pan" }, { name: "span" }],
      slots: [],
      skins: [],
      constraints: [],
      events: [],
      animations: [{
        name,
        duration,
        slots: [],
        constraints: { ik: [], transform: [], path: [], physics: [], slider: [] },
        attachments: [],
        drawOrder: [],
        events: [],
        bones: [
          { name: "pan", timelines: [{ name: "translate", keys: keys.map((key, i) => ({
            time: times[i],
            x: f32(key.pan[0]),
            y: f32(key.pan[1]),
            curve: Array.isArray(key.curve) ? key.curve.slice(0, PAN_CURVE_LENGTH) : key.curve
          })) }] },
          { name: "span", timelines: [{ name: "translatex", keys: keys.map((key, i) => ({
            time: times[i],
            value: f32(1 / key.zoom),
            curve: Array.isArray(key.curve) ? key.curve.slice(PAN_CURVE_LENGTH) : key.curve
          })) }] }
        ]
      }],
      editorOrder: { skins: [], animations: [name] },
      images: [],
      pageGrids: [],
      droppedStates: [],
      absentParts: [],
      meshBones: [],
      meshes: [],
      physics: [],
      deformTransforms: [],
      trackDerivations: [],
      rig: {},
      pages: [],
      spine: { sha256: "0".repeat(64) }
    }), label);
    const sample = (time) => {
      try {
        const [pan, span] = poseRawAnimation(doc, name, time === 0 ? [] : [time]).at(-1).bones;
        const zoom = 1 / span.worldX;
        if (!finite(pan.worldX) || !finite(pan.worldY) || !usableZoom(zoom)) {
          return refuse("SCENE_CAMERA_VIEW_INVALID", `${label} evaluates at ${time} s to nonfinite pan or unusable zoom`);
        }
        return { pan: [pan.worldX, pan.worldY], zoom };
      } catch (error) {
        if (!(error instanceof CoreInputError)) throw error;
        return refuse("SCENE_CAMERA_VIEW_INVALID", `${label} cannot be evaluated at ${time} s`, error);
      }
    };
    return { sample, timelines: doc.animations[0].timelines.bones.flatMap((bone) => bone.timelines) };
  } catch (error) {
    if (!(error instanceof CoreInputError)) throw error;
    return refuse("SCENE_CAMERA_REPORT_INVALID", `${label} cannot be read as a Core timeline`, error);
  }
}
function validViewport(view) {
  return isRecord(view) && finite(view.x) && finite(view.y) && positive(view.width) && positive(view.height) && finite(view.x + view.width) && view.x + view.width > view.x && finite(view.y + view.height) && view.y + view.height > view.y;
}
function cameraView(stage, { pan, zoom }, label, refuse) {
  const centerX = stage.x + stage.width / 2 + pan[0];
  const centerY = stage.y + (stage.height - (stage.height / 2 + pan[1]));
  const halfWidth = stage.width / zoom / 2;
  const halfHeight = stage.height / zoom / 2;
  const x = centerX - halfWidth;
  const y = centerY - halfHeight;
  const width = centerX + halfWidth - x;
  const height = centerY + halfHeight - y;
  const view = { x, y, width, height };
  if (!usableZoom(zoom) || !validViewport(view) || !positive(width * zoom) || !positive(height * zoom)) {
    refuse("SCENE_CAMERA_VIEW_INVALID", `${label} needs a finite, positive, noncollapsed camera view`);
  }
  return view;
}
function readTrack(raw, compiled, stage, label, refuse) {
  if (!isRecord(raw) || !durationValue(raw.duration) || !durationValue(raw.compiled_duration) || typeof raw.loop !== "boolean" || !Array.isArray(raw.keys) || raw.keys.length === 0 || !Array.isArray(raw.frames)) {
    return refuse("SCENE_CAMERA_REPORT_INVALID", `${label} needs keys, durations, a loop flag and a frames list`);
  }
  const { duration, loop } = raw;
  if (raw.compiled_duration !== compiled || duration === 0 !== (compiled === 0)) {
    refuse("SCENE_CAMERA_CLIP_MISMATCH", `${label} cannot map ${duration} authored s and ${raw.compiled_duration} reported compiled s to ${compiled} model s`);
  }
  const keys = [];
  for (const [i, key] of raw.keys.entries()) {
    const at = `${label} key ${i}`;
    if (!isRecord(key) || Object.keys(key).some((field) => !["t", "pan", "zoom", "curve"].includes(field))) {
      return refuse("SCENE_CAMERA_REPORT_INVALID", `${at} needs normalized t, pan, zoom and an optional outgoing curve`);
    }
    const { t, pan, zoom, curve } = key;
    if (!finite(t) || (i === 0 ? t !== 0 : t <= keys[i - 1].t) || !Array.isArray(pan) || pan.length !== 2 || !finite(pan[0]) || !finite(pan[1]) || !usableZoom(zoom)) {
      return refuse("SCENE_CAMERA_REPORT_INVALID", `${at} needs ordered finite seconds from zero, finite pan and positive zoom`);
    }
    if (curve !== void 0) {
      const validCurve = curve === "stepped" || Array.isArray(curve) && curve.length === 12 && [...curve].every(
        (value) => finite(value) && Number.isFinite(Math.fround(value)) && f32(value) === value
      );
      if (!validCurve || i === raw.keys.length - 1) {
        return refuse("SCENE_CAMERA_REPORT_INVALID", `${at} needs a nonterminal outgoing curve (stepped or twelve float32 decimals)`);
      }
    }
    const normalized = { t, pan: [pan[0], pan[1]], zoom, curve: Array.isArray(curve) ? [...curve] : curve };
    cameraView(stage, normalized, at, refuse);
    keys.push(normalized);
  }
  const first = keys[0], last = keys[keys.length - 1];
  if (last.t !== duration || loop && !matchesSample(first, last)) {
    refuse("SCENE_CAMERA_REPORT_INVALID", `${label} must end at its authored duration and close exactly when looped`);
  }
  const sampler = keys.some((key) => key.curve !== void 0) ? coreSampler(keys, duration, label, refuse) : void 0;
  const core = sampler?.sample;
  const start = core?.(0), end = core?.(Math.fround(storedTime(duration)));
  if (start && end && loop && !matchesSample(start, end)) {
    refuse("SCENE_CAMERA_REPORT_INVALID", `${label} must close exactly at the Core-evaluated loop endpoints`);
  }
  const easedStart = first.curve !== void 0;
  const easedEnd = keys.at(-2)?.curve !== void 0;
  const easedSeam = loop && (easedStart || easedEnd);
  if (start && (easedSeam || easedStart)) cameraView(stage, start, label, refuse);
  if (end && (easedSeam || easedEnd)) cameraView(stage, end, label, refuse);
  const compiledKeys = keys.map((key) => key.t === duration ? compiled : key.t / duration * compiled);
  const authoredKeys = new Map(compiledKeys.map((time, i) => [time, keys[i].t]));
  const authoredTime = (time) => authoredKeys.get(time) ?? time / compiled * duration;
  const boundary = (i, steps) => sharedStep(i, steps) ? Math.fround(compiledKeys[i]) : compiledKeys[i];
  const sharedStep = (i, steps) => i > 0 && i < keys.length - 1 && keys[i - 1].curve === "stepped" && steps?.has(Math.fround(compiledKeys[i])) === true;
  function segment(time, compiledTime, steps, left = false) {
    let low = 0, high = keys.length - 1;
    while (low < high) {
      const mid = Math.ceil((low + high) / 2);
      const start2 = compiledTime === void 0 ? keys[mid].t : boundary(mid, steps);
      const at = compiledTime ?? time;
      if (start2 < at || start2 === at && !left) low = mid;
      else high = mid - 1;
    }
    return low;
  }
  function sampleSegment(low, time, compiledTime, steps) {
    const from = keys[low], to = keys[low + 1];
    if (compiledTime !== void 0 && sharedStep(low, steps)) time = Math.max(from.t, time);
    if (from.curve === "stepped" && core && compiledTime !== void 0) return core(from.t);
    if (from.curve !== void 0 && core) return core(time);
    if (time === from.t || to === void 0) return from;
    const phase = (time - from.t) / (to.t - from.t);
    const mix = (a, b) => a + (b - a) * phase;
    return { pan: [mix(from.pan[0], to.pan[0]), mix(from.pan[1], to.pan[1])], zoom: 1 / mix(1 / from.zoom, 1 / to.zoom) };
  }
  return {
    duration,
    compiledDuration: compiled,
    loop,
    authoredTime,
    sample(time, compiledTime, backdropSteps) {
      if (time === 0 && (easedSeam || easedStart) && start) return start;
      if (time === duration && (easedSeam || easedEnd) && end) return end;
      return sampleSegment(segment(time, compiledTime, backdropSteps), time, compiledTime, backdropSteps);
    },
    phaseKnots(steps) {
      const knots = new Set(compiledKeys);
      let previous = -Infinity;
      for (const [i, key] of keys.entries()) {
        const at = boundary(i, steps);
        if (at <= previous) throw new PhaseRefusal("unavailable", `${label} has collapsed camera key times`);
        if (key.curve === "stepped" && !matchesSample(key, keys[i + 1])) {
          throw new PhaseRefusal("unavailable", `${label} has a changing camera step at ${boundary(i + 1, steps)} compiled s`);
        }
        knots.add(at);
        previous = at;
      }
      for (const timeline of sampler?.timelines ?? []) {
        for (let channel = 0; channel < timeline.keys[0].values.length; channel++) {
          for (const time of runtimeKnots(timeline.keys, channel, label)) {
            if (time > 0 && time < duration) knots.add(time / duration * compiled);
          }
        }
      }
      return knots;
    },
    phaseLimit(phase, left, steps) {
      const time = authoredTime(phase);
      return sampleSegment(segment(time, phase, steps, left), time, phase, steps);
    }
  };
}
function cameraTimes(track, clock, refuse) {
  const { duration, compiledDuration, loop } = track;
  if (isRecord(clock) && clock.endpoint === "terminal" && !("basis" in clock) && !("seconds" in clock)) {
    return { authoredSeconds: duration, compiledSeconds: compiledDuration };
  }
  if (!isRecord(clock) || clock.endpoint !== void 0 && clock.endpoint !== "phase" || clock.basis !== "authored" && clock.basis !== "compiled" || !durationValue(clock.seconds)) {
    return refuse("SCENE_CAMERA_CLOCK_INVALID", "expected terminal or finite nonnegative phase seconds on the authored or compiled clock");
  }
  const authored = clock.basis === "authored";
  const limit = authored ? duration : compiledDuration;
  const otherLimit = authored ? compiledDuration : duration;
  const time = limit === 0 || clock.seconds === 0 ? 0 : loop ? clock.seconds % limit : Math.min(clock.seconds, limit);
  const otherTime = time === limit ? otherLimit : authored ? time / limit * otherLimit : track.authoredTime(time);
  return authored ? { authoredSeconds: time, compiledSeconds: otherTime } : { authoredSeconds: otherTime, compiledSeconds: time };
}
function bindSceneCameraReport(report, model, refuse) {
  const document = isReportBytes(report) ? decodeSceneCameraReport(report, refuse) : report;
  const camera = readCameraHeader(document, refuse);
  if (camera === null) return null;
  if (!validViewport(model?.stage)) return refuse("SCENE_CAMERA_VIEW_INVALID", "the model needs a finite, positive, noncollapsed stage");
  if (model.sha256 !== requireDigest(camera.digest, refuse)) {
    refuse("SCENE_CAMERA_MODEL_MISMATCH", "the scene camera SHA-256 does not match the consumed model");
  }
  const { x, y, width, height } = model.stage;
  const stage = { x, y, width, height };
  if (camera.width !== stage.width || camera.height !== stage.height) {
    refuse("SCENE_CAMERA_MODEL_MISMATCH", "the report canvas dimensions must match the model stage");
  }
  const durations = /* @__PURE__ */ new Map();
  if (!Array.isArray(model.animations)) refuse("SCENE_CAMERA_CLIP_MISMATCH", "the model needs an animation list");
  for (const animation of model.animations) {
    if (!isRecord(animation) || typeof animation.name !== "string" || !animation.name.length || durations.has(animation.name) || !durationValue(animation.duration)) {
      refuse("SCENE_CAMERA_CLIP_MISMATCH", "the model needs unique animation names with finite nonnegative durations");
    }
    durations.set(animation.name, animation.duration);
  }
  const bound = /* @__PURE__ */ new Map();
  for (const [animation, raw] of Object.entries(camera.tracks)) {
    const label = `scene camera track ${JSON.stringify(animation)}`;
    const duration = durations.get(animation);
    if (duration === void 0) return refuse("SCENE_CAMERA_CLIP_MISMATCH", `${label} is absent from the model`);
    bound.set(animation, readTrack(raw, duration, stage, label, refuse));
  }
  const output = Object.freeze({ width: stage.width, height: stage.height });
  return Object.freeze({
    sample(animation, clock, backdropSteps) {
      if (!durations.has(animation)) refuse("SCENE_CAMERA_CLIP_MISMATCH", `unknown model animation ${JSON.stringify(animation)}`);
      const track = bound.get(animation);
      if (!track) return null;
      const times = cameraTimes(track, clock, refuse);
      const compiledPhase = "basis" in clock && clock.basis === "compiled" ? times.compiledSeconds : void 0;
      const { pan, zoom } = track.sample(times.authoredSeconds, compiledPhase, backdropSteps);
      const viewWorld = cameraView(stage, { pan, zoom }, `scene camera track ${JSON.stringify(animation)} at ${times.authoredSeconds} s`, refuse);
      return Object.freeze({
        animation,
        ...times,
        pan: Object.freeze([pan[0], pan[1]]),
        zoom,
        viewWorld: Object.freeze(viewWorld),
        output,
        loop: track.loop
      });
    }
  });
}
function sceneCameraTransform(frame, refuse) {
  if (!frame || !validViewport(frame.viewWorld) || !usableZoom(frame.zoom) || !frame.output || !positive(frame.output.width) || !positive(frame.output.height) || !positive(frame.viewWorld.width * frame.zoom) || !positive(frame.viewWorld.height * frame.zoom)) {
    return refuse("SCENE_CAMERA_VIEW_INVALID", "expected finite authored output dimensions and a positive, noncollapsed camera view");
  }
  const { viewWorld, zoom, output } = frame;
  return { origin: { x: viewWorld.x, y: viewWorld.y + viewWorld.height }, zoom, width: output.width, height: output.height };
}
function projectSceneCamera(frame, refuse) {
  const { origin, zoom, width, height } = sceneCameraTransform(frame, refuse);
  return {
    worldToOutput: ({ x, y }) => ({ x: (x - origin.x) * zoom, y: (origin.y - y) * zoom }),
    outputToWorld: ({ x, y }) => ({ x: origin.x + x / zoom, y: origin.y - y / zoom }),
    outputClip: { x: 0, y: 0, width, height }
  };
}
class PhaseRefusal extends Error {
  constructor(kind, reason) {
    super(reason);
    this.kind = kind;
  }
}
function runtimeKnots(keys, channel, label) {
  const knots = [];
  for (const [i, key] of keys.entries()) {
    if (!finite(key.time) || !finite(key.values[channel]) || i > 0 && !(keys[i - 1].time < key.time)) {
      throw new PhaseRefusal("unavailable", `${label} has invalid Core key times or values`);
    }
    knots.push(key.time);
    if (!Array.isArray(key.curve)) continue;
    const to = keys[i + 1];
    const [x1, y1, x2, y2] = key.curve.slice(channel * 4, channel * 4 + 4);
    const points = bezierPolyline(
      key.stated.time,
      key.stated.values[channel],
      x1,
      y1,
      x2,
      y2,
      to.stated.time,
      to.stated.values[channel]
    );
    for (let j = 0; j < points.length; j += 2) {
      const time = points[j];
      if (!(knots[knots.length - 1] < time && time < to.time) || !finite(points[j + 1])) {
        throw new PhaseRefusal("unavailable", `${label} has unordered or nonfinite Core curve knots`);
      }
      knots.push(time);
    }
  }
  return knots;
}
function effectiveChannels(source, binding) {
  const effective = [];
  for (const { name, timelines } of source.timelines.bones) {
    const fields = binding.channels.get(name);
    if (fields === void 0) continue;
    const found = /* @__PURE__ */ new Set();
    for (const timeline of [...timelines].reverse()) {
      if (timeline.kind === "inherit") continue;
      for (const [channel, field] of numericBoneChannels[timeline.kind].entries()) {
        if (!fields.has(field) || found.has(field)) continue;
        found.add(field);
        effective.push({ bone: name, field, timeline, channel });
      }
    }
  }
  return effective;
}
const SCENE_PHASE_CHANNEL_TOLERANCE = 1e-5;
const SCENE_PHASE_ENDPOINT_TOLERANCE = 1e-5;
const edgeTolerance$1 = (...values) => 4 * Number.EPSILON * Math.max(1, ...values.map(Math.abs));
const matchesLimits = (a, b) => a.every((value, i) => Math.abs(value - b[i]) <= edgeTolerance$1(value, b[i]));
const viewValues = ({ pan, zoom }) => [pan[0], pan[1], 1 / zoom];
function bracket(nodes, target, value) {
  let low = 0, high = nodes.length - 1;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (value(nodes[mid]) <= target) low = mid;
    else high = mid - 1;
  }
  return low;
}
function between(a, b, u) {
  return a + (b - a) * u;
}
function phaseSlopeWindows(knots, duration, timeQuantum) {
  const count = knots.length - 1;
  const tree = new Array(2 * count);
  for (let i = 0; i < count; i++) {
    const from = knots[i], to = knots[i + 1];
    tree[count + i] = from.values.map((value, channel) => Math.abs(to.values[channel] - value) / (to.time - from.time));
  }
  for (let i = count - 1; i > 0; i--) {
    tree[i] = tree[2 * i].map((slope, channel) => Math.max(slope, tree[2 * i + 1][channel]));
  }
  return (first, last) => {
    const slopes = knots[0].values.map(() => 0);
    function includeNode(index) {
      for (const [channel, slope] of tree[index].entries()) slopes[channel] = Math.max(slopes[channel], slope);
    }
    function includeRange(from2, to2) {
      if (!(from2 < to2 && to2 > 0 && from2 < duration)) return;
      const start = bracket(knots, from2, (knot) => knot.time);
      const end = bracket(knots, to2, (knot) => knot.time);
      const pastEnd = knots[end].time < to2 ? Math.min(count, end + 1) : end;
      for (let left = start + count, right = pastEnd + count; left < right; left >>>= 1, right >>>= 1) {
        if (left % 2 === 1) includeNode(left++);
        if (right % 2 === 1) includeNode(--right);
      }
    }
    const from = knots[first % count].time - timeQuantum;
    const to = knots[last % count].time + timeQuantum;
    if (Math.floor(first / count) !== Math.floor(last / count)) {
      includeRange(from, duration);
      includeRange(0, to);
    } else {
      includeRange(from, to);
      if (from < 0) includeRange(duration + from, duration);
      if (to > duration) includeRange(0, to - duration);
    }
    return slopes;
  };
}
function compareArcChannels(a, b, min, max, channels, timeQuantum) {
  function valueAt({ from, to }, x, channel) {
    if (x === from.x) return from.values[channel];
    if (x === to.x) return to.values[channel];
    return between(from.values[channel], to.values[channel], (x - from.x) / (to.x - from.x));
  }
  let i = 0, j = 0, left = min;
  while (left < max) {
    const first = a[i], second = b[j];
    const right = Math.min(first.to.x, second.to.x);
    const boundaries = [left, right];
    for (const [channel, name] of channels.entries()) {
      const maxSlope = Math.max(first.slopes[channel], second.slopes[channel]);
      const tolerance = SCENE_PHASE_CHANNEL_TOLERANCE + 2 * (maxSlope * timeQuantum);
      for (const x of boundaries) {
        const firstValue = valueAt(first, x, channel), secondValue = valueAt(second, x, channel);
        const difference = Math.abs(firstValue - secondValue);
        if (!finite(tolerance) || !finite(difference) || difference > tolerance) {
          throw new PhaseRefusal(
            "unavailable",
            `scene-driven channels disagree between arcs at view-centre x ${x}. ${name} values ${firstValue} and ${secondValue}, difference ${difference}, allowed tolerance ${tolerance}`
          );
        }
      }
    }
    left = right;
    if (right === first.to.x) i++;
    if (right === second.to.x) j++;
  }
}
function sceneArcs(knots, duration, channels, timeQuantum) {
  const last = knots.length - 1;
  const edges = knots.slice(0, last).flatMap((knot, i) => {
    const sign = Math.sign(knots[i + 1].x - knot.x);
    return sign === 0 ? [] : [{ i, sign }];
  });
  const changes = edges.filter((edge, j) => edge.sign !== edges[(j + edges.length - 1) % edges.length].sign);
  if (changes.length < 2 || changes.length % 2 !== 0) {
    throw new PhaseRefusal("unavailable", "view-centre x needs an even number of monotonic arcs (at least two)");
  }
  let min = knots[0].x, max = min;
  for (const { x } of knots) {
    min = Math.min(min, x);
    max = Math.max(max, x);
  }
  if (!positive(max - min)) {
    throw new PhaseRefusal("unavailable", "view-centre x has an invalid travel range");
  }
  const slopesInWindow = phaseSlopeWindows(knots, duration, timeQuantum);
  const segmentSlopes = knots.slice(0, last).map((_, i) => slopesInWindow(i, i + 1));
  function buildArc(start, end, rising) {
    const walk = [];
    const segments = [];
    let lastMovingEnd = start;
    for (let index = start; index <= end; index++) {
      const i = index % last;
      const knot = knots[i];
      walk.push({ ...knot, time: knot.time + (index >= last ? duration : 0) });
      const next = knots[i + 1];
      if (index < end && knot.x !== next.x) {
        const slopes = segmentSlopes[i];
        segments.push(rising ? { from: knot, to: next, slopes } : { from: next, to: knot, slopes });
        lastMovingEnd = index + 1;
      }
    }
    if (!rising) {
      walk.reverse();
      segments.reverse();
    }
    const nodes = [];
    for (const knot of walk) {
      const node = nodes[nodes.length - 1];
      if (!node || knot.x !== node.x) {
        nodes.push({ x: knot.x, first: knot.time, last: knot.time, values: knot.values });
        continue;
      }
      if (!matchesLimits(knot.values, node.values)) {
        throw new PhaseRefusal("unavailable", `scene-driven channels change at fixed view-centre x ${knot.x}`);
      }
      node.first = Math.min(node.first, knot.time);
      node.last = Math.max(node.last, knot.time);
    }
    const left = segments[0].from, right = segments[segments.length - 1].to;
    if (min < left.x) {
      const slopes = rising ? slopesInWindow(start, start) : slopesInWindow(lastMovingEnd, end);
      segments.unshift({ from: { ...left, x: min }, to: left, slopes });
    }
    if (right.x < max) {
      const slopes = rising ? slopesInWindow(lastMovingEnd, end) : slopesInWindow(start, start);
      segments.push({ from: right, to: { ...right, x: max }, slopes });
    }
    return { rising, nodes, segments };
  }
  for (const { i, sign } of changes) {
    const x = knots[i].x;
    if (Math.abs(x - (sign === 1 ? min : max)) > SCENE_PHASE_ENDPOINT_TOLERANCE) {
      throw new PhaseRefusal("unavailable", `view-centre x arc endpoint ${x} does not reach its global extremum`);
    }
  }
  const arcs = changes.map(({ i, sign }, j) => {
    const next = changes[(j + 1) % changes.length].i;
    return buildArc(i, next > i ? next : next + last, sign === 1);
  });
  for (const [i, { segments }] of arcs.entries()) {
    for (let j = i + 1; j < arcs.length; j++) {
      compareArcChannels(segments, arcs[j].segments, min, max, channels, timeQuantum);
    }
  }
  return { arcs, range: [min, max] };
}
function proveOpaqueBackdrop(doc, pose, backdrop, pageImages) {
  const slot = doc.slots.find((slot2) => slot2.name === backdrop);
  const attachment = slot?.setup == null ? void 0 : doc.skins.find((skin) => skin.name === "default")?.attachments[backdrop]?.[slot.setup];
  const drawn = pose.drawn.find((drawn2) => drawn2.slot === backdrop);
  const row = pose.slots.find((row2) => row2[0] === backdrop);
  if (!slot || !activeBones(doc).has(slot.bone) || attachment?.kind !== "region" || attachment.sequenceCount !== void 0 || drawn?.kind !== "region" || drawn.colour[3] !== 1 || row?.[5] !== 1 || row[8] !== "Normal" || doc.pages === null) {
    throw new PhaseRefusal("coverage", `backdrop ${JSON.stringify(backdrop)} needs a stable opaque normal-blend region`);
  }
  const { drawn: regions } = drawnRegions(doc, pose.shown, [backdrop], {
    lookup: documentPageLookup(doc.pages),
    sequences: /* @__PURE__ */ new Map()
  });
  const found = regions?.[0]?.found;
  const image = found && pageImages.get(found.page.name);
  if (!found || !image || !positive(image.naturalWidth) || !positive(image.naturalHeight)) {
    throw new PhaseRefusal("coverage", "the backdrop atlas page has no loaded image");
  }
  const uv = regionPageUvs(found.region, found.page);
  const xs = uv.filter((_, i) => i % 2 === 0), ys = uv.filter((_, i) => i % 2 === 1);
  function footprint(values, size) {
    const lo = Math.min(...values), hi = Math.max(...values);
    if (!(0 <= lo && lo < hi && hi <= 1)) throw new PhaseRefusal("coverage", "invalid backdrop atlas UV bounds");
    const float32Guard = 4 * 2 ** -24 * size;
    return [
      Math.max(0, Math.floor(lo * size - 0.5 - float32Guard)),
      Math.min(size, Math.floor(hi * size - 0.5 + float32Guard) + 2)
    ];
  }
  const [left, right] = footprint(xs, image.naturalWidth);
  const [top, bottom] = footprint(ys, image.naturalHeight);
  const width = right - left, height = bottom - top;
  const canvas = image.ownerDocument.createElement("canvas");
  try {
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (context === null) throw new Error("no 2D context");
    context.drawImage(image, left, top, width, height, 0, 0, width, height);
    const pixels = context.getImageData(0, 0, width, height).data;
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] !== 255) throw new PhaseRefusal("coverage", "the backdrop atlas region or its bilinear support has nonopaque texels");
    }
  } catch (error) {
    if (error instanceof PhaseRefusal) throw error;
    throw new PhaseRefusal("coverage", "the backdrop atlas pixels could not be read");
  } finally {
    canvas.width = canvas.height = 0;
  }
}
function coverageProof(quad) {
  if (quad.length !== 8 || !quad.every(finite)) throw new PhaseRefusal("coverage", "invalid backdrop quad");
  const edges = [0, 2, 4, 6].map((i) => {
    const next = (i + 2) % 8;
    const dx = quad[next] - quad[i], dy = quad[next + 1] - quad[i + 1];
    const length = Math.hypot(dx, dy);
    const nx = -dy / length, ny = dx / length;
    const opposite = (i + 4) % 8, far = (i + 6) % 8;
    const winding = Math.sign(nx * (quad[opposite] - quad[i]) + ny * (quad[opposite + 1] - quad[i + 1]));
    if (!positive(length) || winding === 0 || !(winding * (nx * (quad[far] - quad[i]) + ny * (quad[far + 1] - quad[i + 1])) > 0)) {
      throw new PhaseRefusal("coverage", "backdrop needs a convex, nondegenerate quad");
    }
    return { i, x: nx * winding, y: ny * winding, dx, dy };
  });
  return (at, corners, view, output, zoom) => {
    const left = view.x, top = view.y + view.height;
    const right = left + output.width / zoom, bottom = top - output.height / zoom;
    if (corners.length !== 8 || !corners.every(finite) || ![left, top, right, bottom].every(finite) || !(left < right && bottom < top)) {
      throw new PhaseRefusal("coverage", `nonfinite backdrop or view at ${at} compiled s`);
    }
    const tolerance = edgeTolerance$1(left, top, right, bottom, ...corners, ...quad);
    for (const { i, x, y, dx, dy } of edges) {
      const next = (i + 2) % 8;
      if (Math.abs(corners[next] - corners[i] - dx) > tolerance || Math.abs(corners[next + 1] - corners[i + 1] - dy) > tolerance) {
        throw new PhaseRefusal("coverage", `backdrop quad changes shape at ${at} compiled s`);
      }
      const a = x >= 0 ? left : right, b = y >= 0 ? bottom : top;
      const margin = x * (a - corners[i]) + y * (b - corners[i + 1]);
      if (!finite(margin) || margin < -tolerance) {
        throw new PhaseRefusal("coverage", `backdrop edge ${i / 2} has margin ${margin} scene px at ${at} compiled s`);
      }
    }
  };
}
function sceneInverse(knots, duration, arcs, range) {
  function nearest({ nodes, rising }, x, near) {
    x = Math.max(nodes[0].x, Math.min(nodes[nodes.length - 1].x, x));
    const i = bracket(nodes, x, (point) => point.x);
    const a = nodes[i], b = nodes[i + 1];
    let { first, last } = a;
    if (x !== a.x) {
      first = last = between(rising ? a.last : a.first, rising ? b.first : b.last, (x - a.x) / (b.x - a.x));
    }
    const turn = Math.floor((near - first) / duration);
    let phase = near, distance = Infinity;
    for (const copy of [turn - 1, turn, turn + 1]) {
      const offset = copy * duration;
      const candidate = Math.max(first + offset, Math.min(near, last + offset));
      const delta = Math.abs(candidate - near);
      if (delta < distance) {
        phase = candidate;
        distance = delta;
      }
    }
    return phase;
  }
  return {
    ok: true,
    range,
    xAt(phase) {
      const time = phase % duration;
      const i = bracket(knots, time, (knot) => knot.time);
      const a = knots[i], b = knots[i + 1];
      return time === a.time ? a.x : between(a.x, b.x, (time - a.time) / (b.time - a.time));
    },
    phaseAt(x, near) {
      let phase = near, distance = Infinity, rising = false;
      for (const arc of arcs) {
        const candidate = nearest(arc, x, near);
        const delta = Math.abs(candidate - near);
        if (delta < distance || delta === distance && (arc.rising === rising ? candidate < phase : arc.rising)) {
          phase = candidate;
          distance = delta;
          rising = arc.rising;
        }
      }
      return phase < 0 ? phase + Math.ceil(-phase / duration) * duration : phase;
    }
  };
}
function buildScenePhase({ report, doc, animation, viewAt, backdrop, pageImages, binding }) {
  try {
    let poseAt = function(at, left) {
      leftAt = left ? at : void 0;
      const previous = track?.trackTime ?? 0;
      if (!track || at <= previous || previous + (at - previous) !== at) {
        track = openTrack(poseDoc, animation, {
          loop: false,
          reset: "animation",
          clock: () => 0,
          adjust(locals) {
            values = owned.map(({ bone, field }) => locals.bone(bone)[field]);
          }
        }, {
          search(keys, time) {
            let lo = -1, hi = keys.length;
            while (hi - lo > 1) {
              const mid = lo + hi >>> 1;
              if (keys[mid].time < time || keys[mid].time === time && time !== leftAt) lo = mid;
              else hi = mid;
            }
            return lo;
          }
        });
      }
      const pose = at === 0 ? track.first : track.step(at - track.trackTime);
      return { pose, values };
    };
    const refuse = (_code, reason) => {
      throw new PhaseRefusal("unavailable", reason);
    };
    const header = readCameraHeader(report, refuse);
    const stage = doc.stated?.stage;
    const source = doc.animations.find((take) => take.name === animation);
    const duration = source?.timelines.duration;
    if (!source || !positive(duration) || !header || header.backdrop !== backdrop || !validViewport(stage)) {
      return { ok: false, kind: "unavailable", reason: "horizontal travel needs a keyed, positive-duration scene camera loop" };
    }
    const rawTrack = header.tracks[animation];
    const camera = readTrack(rawTrack, duration, stage, `scene camera track ${JSON.stringify(animation)}`, refuse);
    if (!camera.loop) return { ok: false, kind: "unavailable", reason: "horizontal travel needs a looping camera track" };
    const steps = binding.backdropSteps;
    const cameraKnots = camera.phaseKnots(steps);
    const times = new Set(cameraKnots);
    const modelKeys = /* @__PURE__ */ new Set();
    const modelSteps = /* @__PURE__ */ new Map();
    const owned = effectiveChannels(source, binding);
    for (const [index, { bone, timeline, channel }] of owned.entries()) {
      const label = `bone ${JSON.stringify(bone)}.${timeline.kind}`;
      for (const at of runtimeKnots(timeline.keys, channel, label)) {
        if (at >= 0 && at <= duration) times.add(at);
      }
      for (const [i, { time }] of timeline.keys.entries()) {
        if (time <= 0) continue;
        modelKeys.add(time);
        if (i > 0 && timeline.keys[i - 1].curve !== "stepped") continue;
        const fields = modelSteps.get(time) ?? [];
        fields.push(index);
        modelSteps.set(time, fields);
      }
    }
    const poseDoc = underNoSkin(doc);
    let track;
    let values = [];
    let leftAt;
    const firstPose = poseAt(0, false);
    const knots = [];
    const coverage = [];
    let rotating = false;
    const fixed = owned.map(({ bone, field }) => binding.backdropAncestry.has(bone) && field !== "x" && field !== "y");
    const centreX = stage.x + stage.width / 2;
    let previousLimit;
    for (const at of [...times].sort((a, b) => a - b)) {
      const view = viewAt(at);
      if (view === null || view.animation !== animation || !view.loop || view.compiledSeconds !== at) {
        throw new PhaseRefusal("unavailable", `missing compiled camera view at ${at} s`);
      }
      const actual = viewValues(view);
      const right = at === 0 ? firstPose : poseAt(at, false);
      const steppedFields = modelSteps.get(at);
      const left = modelKeys.has(at) ? poseAt(at, true) : right;
      if (steppedFields?.some((i) => left.values[i] !== right.values[i]) || !matchesLimits(left.values, right.values)) {
        throw new PhaseRefusal("unavailable", `scene-driven channels have a step at ${at} compiled s`);
      }
      rotating ||= fixed.some((mustBeFixed, i) => mustBeFixed && (left.values[i] !== firstPose.values[i] || right.values[i] !== firstPose.values[i]));
      const x = centreX + actual[0];
      const quad = right.pose.drawn.find((row) => row.slot === backdrop)?.vertices ?? [];
      if (at > 0) {
        const sample = cameraKnots.has(at) ? camera.phaseLimit(at, true, steps) : view;
        if (!matchesLimits(viewValues(sample), actual)) {
          throw new PhaseRefusal("unavailable", `camera has a discontinuity before ${at} compiled s`);
        }
        const sign = Math.sign(sample.pan[0] - previousLimit.pan[0]);
        if (sign !== Math.sign(x - knots[knots.length - 1].x)) {
          throw new PhaseRefusal("unavailable", `the camera slope cannot be resolved at ${at} compiled s`);
        }
        const leftQuad = left.pose.drawn.find((row) => row.slot === backdrop)?.vertices ?? [];
        coverage.push({ at, quad: leftQuad, view: cameraView(stage, sample, animation, refuse), output: view.output, zoom: sample.zoom });
      }
      if (at < duration) {
        const sample = cameraKnots.has(at) ? camera.phaseLimit(at, false, steps) : view;
        if (!matchesLimits(viewValues(sample), actual)) {
          throw new PhaseRefusal("unavailable", `camera has a discontinuity after ${at} compiled s`);
        }
        previousLimit = sample;
        coverage.push({ at, quad, view: cameraView(stage, sample, animation, refuse), output: view.output, zoom: sample.zoom });
      }
      coverage.push({ at, quad, view: view.viewWorld, output: view.output, zoom: view.zoom });
      knots.push({ time: at, x, values: [actual[1], actual[2], ...right.values] });
    }
    const first = knots[0], terminal = knots[knots.length - 1];
    if (!matchesLimits([first.x, ...first.values], [terminal.x, ...terminal.values])) {
      throw new PhaseRefusal("unavailable", "view and scene-driven channels need a continuous loop seam");
    }
    terminal.x = first.x;
    const coreTimeUnit = 2 ** Math.max(-149, Math.floor(Math.log2(duration)) - 23);
    const authoredTimeUnit = isRecord(rawTrack) ? phaseKeyTimeUnits.get(rawTrack) : void 0;
    const timeQuantum = coreTimeUnit + (authoredTimeUnit ?? 0) / camera.duration * duration;
    const channels = ["view y", "reciprocal zoom", ...owned.map(({ bone, field }) => `${bone}.${field}`)];
    const { arcs, range } = sceneArcs(knots, duration, channels, timeQuantum);
    if (rotating) throw new PhaseRefusal("coverage", "backdrop ancestry needs constant rotation, scale and shear");
    proveOpaqueBackdrop(poseDoc, firstPose.pose, backdrop, pageImages);
    const proveCoverage = coverageProof(coverage[0].quad);
    for (const { at, quad, view, output, zoom } of coverage) proveCoverage(at, quad, view, output, zoom);
    return sceneInverse(knots, duration, arcs, range);
  } catch (error) {
    if (error instanceof PhaseRefusal) return { ok: false, kind: error.kind, reason: error.message };
    if (error instanceof CoreInputError) return { ok: false, kind: "unavailable", reason: error.message };
    throw error;
  }
}
class ComposedTakeError extends Error {
  constructor(code, detail, cause) {
    super(`${code}: ${detail}`, { cause });
    this.code = code;
  }
}
function refuseSceneCamera(code, detail, cause) {
  throw new ComposedTakeError(code, detail, cause);
}
function bindSceneCamera(report, model) {
  return bindSceneCameraReport(report, model, refuseSceneCamera);
}
function sceneCameraProjection(frame) {
  return projectSceneCamera(frame, refuseSceneCamera);
}
const NEUTRAL = { x: 0, y: 0 };
const PLANES = ["background", "figure", "foreground"];
const DEFAULT_TRANSITION_MS = 120;
const BACKDROP_GAIN = -0.55;
const TURN_FULL_RANGE_AT_STAGE_EDGE = 1;
function turnCoordinate(axis, point) {
  return axis === "pitch" ? point.y : point.x;
}
const ZERO_RANGE = { minX: 0, maxX: 0, minY: 0, maxY: 0 };
function checkMode(mode) {
  if (mode !== "fixed" && mode !== "pan" && mode !== "parallax") {
    throw new ComposedTakeError("COMPOSED_INVALID_CAMERA", `unknown camera mode ${String(mode)}`);
  }
}
function bindSlots(assets, options) {
  const { doc } = assets.document;
  const skin = doc.skins.find((skin2) => skin2.name === "default");
  const drawable = new Set(doc.slots.filter(({ name }) => {
    const entries2 = Object.values(skin?.attachments[name] ?? {});
    return entries2.some(({ kind }) => kind === "region" || kind === "mesh" || kind === "linkedmesh");
  }).map((slot) => slot.name));
  const named = options.planes;
  if (named === void 0 === (options.slots === void 0)) {
    throw new ComposedTakeError("COMPOSED_SLOT_PARTITION", "declare either slots or named planes");
  }
  if (named !== void 0 && (!named || typeof named !== "object" || Array.isArray(named))) {
    throw new ComposedTakeError("COMPOSED_SLOT_PARTITION", "named planes must be a record keyed by plane ID");
  }
  const entries = named === void 0 ? PLANES.map((id) => [id, options.slots?.[id]]).filter(([id, slots]) => id !== "foreground" || slots !== void 0) : Object.entries(named).map(([id, plane]) => [id, plane?.slots]);
  if (named !== void 0) {
    const records = Object.values(named);
    if (records.filter((record) => record?.role === "backdrop").length !== 1 || records.filter((record) => record?.role === "figure").length !== 1) {
      throw new ComposedTakeError("COMPOSED_SLOT_PARTITION", "named planes need one backdrop and one figure");
    }
  }
  const planes = /* @__PURE__ */ new Map();
  for (const [plane, slots] of entries) {
    const role = named?.[plane]?.role;
    if (named && (!plane.trim() || role !== "backdrop" && role !== "overlay" && role !== "figure")) {
      throw new ComposedTakeError("COMPOSED_SLOT_PARTITION", `${JSON.stringify(plane)} needs a valid plane ID and role`);
    }
    if (!Array.isArray(slots) || (named ? slots.length === 0 : plane !== "foreground" && slots.length === 0)) {
      throw new ComposedTakeError("COMPOSED_SLOT_PARTITION", `${plane} needs an explicit slot list`);
    }
    if (named && role !== "figure" && slots.length !== 1) {
      throw new ComposedTakeError("COMPOSED_SLOT_PARTITION", `${plane} must bind exactly one compiled plate slot`);
    }
    for (const slot of slots) {
      if (!drawable.has(slot) || planes.has(slot)) {
        throw new ComposedTakeError("COMPOSED_SLOT_PARTITION", `${plane} has a non-drawable or duplicate slot ${JSON.stringify(slot)}`);
      }
      planes.set(slot, plane);
    }
  }
  const missing = [...drawable].filter((slot) => !planes.has(slot));
  if (missing.length) {
    throw new ComposedTakeError("COMPOSED_SLOT_PARTITION", `unbound drawable slots ${missing.join(", ")}`);
  }
  return planes;
}
function checkFrame(frame, planes, backdropPlane = "background", allowSharedClip = false) {
  const seen = /* @__PURE__ */ new Set();
  const clipPlanes = /* @__PURE__ */ new Map();
  const backdrop = [];
  for (const slot of frame.order) {
    const plane = planes.get(slot.slot);
    if (plane === void 0 || seen.has(slot.slot)) {
      throw new ComposedTakeError("COMPOSED_SLOT_PARTITION", `unbound or repeated posed slot ${JSON.stringify(slot.slot)}`);
    }
    seen.add(slot.slot);
    if (slot.clip && !allowSharedClip) {
      const owner = clipPlanes.get(slot.clip);
      if (owner !== void 0 && owner !== plane) {
        throw new ComposedTakeError("COMPOSED_CROSS_PLANE_CLIP", `one clip covers ${owner} and ${plane} at ${JSON.stringify(slot.slot)}`);
      }
      clipPlanes.set(slot.clip, plane);
    }
    if (plane === backdropPlane) backdrop.push(slot);
  }
  return backdrop;
}
function trackError(id, detail) {
  return new ComposedTakeError("COMPOSED_PLATE_TRACK", `plane ${JSON.stringify(id)} ${detail}`);
}
function namedPlanes(assets, options, animationName = options.animation) {
  if (!options.planes) return void 0;
  const read = assets.document;
  const doc = underNoSkin(read.doc);
  const skin = doc.skins.find((skin2) => skin2.name === "default");
  const animation = doc.animations.find((animation2) => animation2.name === animationName);
  const setup = poseRawSetup(doc);
  const setupFrame = frameOf(frameSource(doc, read.parsed), setup);
  const bones = new Map(doc.bones.map((bone) => [bone.name, bone]));
  const gains = /* @__PURE__ */ new Map();
  const plates = [];
  const figureSlots = /* @__PURE__ */ new Set();
  const drivers = /* @__PURE__ */ new Set();
  function checkStable(id, slot, chain, driver, { name, timelines }) {
    if (timelines.bones.some((row) => chain.has(row.name) && row.name !== driver && row.timelines.length) || timelines.slots.some((row) => row.name === slot && row.timelines.some((timeline) => timeline.kind === "attachment")) || timelines.attachments.some((row) => row.slot === slot && row.sequence)) {
      throw trackError(id, `has non-translation motion or an unstable attachment in ${JSON.stringify(name)}`);
    }
  }
  for (const [id, { role, slots, gain, baked }] of Object.entries(options.planes)) {
    if (gain !== void 0 && !Number.isFinite(gain)) {
      throw new ComposedTakeError("COMPOSED_INVALID_DISPLACEMENT", `plane ${JSON.stringify(id)} needs a finite gain`);
    }
    if (role === "figure") {
      if (baked !== void 0 || gain !== void 0 && gain !== 0) {
        throw trackError(id, "must stay at focal gain 0 without a baked camera track");
      }
      gains.set(id, 0);
      for (const slot2 of slots) figureSlots.add(slot2);
      continue;
    }
    const slot = doc.slots.find((slot2) => slot2.name === slots[0]);
    const region = setupFrame.order.find((drawn) => drawn.slot === slot.name);
    if (region?.kind !== "region") {
      throw new ComposedTakeError("COMPOSED_BACKDROP_COVERAGE", `plane ${JSON.stringify(id)} has no rigid setup quad (all edges)`);
    }
    const plate = { id, role, setup: region };
    plates.push(plate);
    if (gain !== void 0 || role === "backdrop") gains.set(id, gain ?? BACKDROP_GAIN);
    if (role === "overlay" && baked === void 0) continue;
    const attachment = slot.setup === null ? void 0 : skin?.attachments[slot.name]?.[slot.setup];
    if (attachment?.kind !== "region" || (attachment.sequenceCount ?? 1) !== 1) {
      throw trackError(id, "needs one stable setup region");
    }
    const chain = /* @__PURE__ */ new Set();
    for (let bone = bones.get(slot.bone); bone; bone = bone.parent === void 0 ? void 0 : bones.get(bone.parent)) {
      chain.add(bone.name);
    }
    const driver = baked?.bone;
    checkStable(id, slot.name, chain, driver, animation);
    for (const { record } of doc.constraints) {
      if (!record) continue;
      if (record.kind === "slider") {
        checkStable(id, slot.name, chain, void 0, { name: record.animation, timelines: record.timelines });
      } else if (record.kind === "physics" ? chain.has(record.bone) : record.bones.some((bone) => chain.has(bone))) {
        throw trackError(id, `has a moving or constrained plate ancestry (${JSON.stringify(record.name)})`);
      }
    }
    if (baked === void 0) continue;
    const parentName = bones.get(slot.bone)?.parent;
    const parent = setup.bones.find((bone) => bone.name === parentName);
    if (driver !== slot.bone || !parent?.active || parent.parent !== null || drivers.has(driver)) {
      throw trackError(id, "needs an independent translate track on its compiled slot’s direct root-child bone");
    }
    drivers.add(driver);
    const rows = animation.timelines.bones.filter((row) => row.name === driver);
    const timelines = rows[0]?.timelines;
    const keys = timelines?.[0]?.keys;
    const duration = animation.timelines.duration;
    const isCenter = (key) => key.values[0] === 0 && key.values[1] === 0;
    if (rows.length !== 1 || timelines?.length !== 1 || timelines[0].kind !== "translate" || !keys || keys.length < 2 || keys[0].time !== 0 || keys[keys.length - 1].time !== duration || !isCenter(keys[0]) || !isCenter(keys[keys.length - 1]) || keys.some((key, i) => key.curve !== "linear" || !Number.isFinite(key.time) || key.values.length !== 2 || !key.values.every(Number.isFinite) || i > 0 && key.time <= keys[i - 1].time)) {
      throw trackError(id, "needs a finite linear translate loop with ordered keys and setup-center endpoints");
    }
    const range = { ...ZERO_RANGE };
    let amplitudeX = 0;
    let horizontal = parent.c === 0 && parent.a !== 0;
    for (const { values: [x, y] } of keys) {
      horizontal &&= y === 0;
      amplitudeX = Math.max(amplitudeX, Math.abs(x));
      const dx = parent.a * x + parent.b * y;
      const dy = -(parent.c * x + parent.d * y);
      range.minX = Math.min(range.minX, dx);
      range.maxX = Math.max(range.maxX, dx);
      range.minY = Math.min(range.minY, dy);
      range.maxY = Math.max(range.maxY, dy);
    }
    if (!Object.values(range).every(Number.isFinite)) throw trackError(id, "has a non-finite world translation envelope");
    plate.baked = { range, amplitudeX, horizontalRoot: horizontal ? parent.name : void 0, keys };
  }
  const backdrop = plates.find((plate) => plate.role === "backdrop");
  const backdropGain = gains.get(backdrop.id);
  const reference = backdrop.baked;
  if (options.autoSweep && plates.some((plate) => plate.baked)) {
    throw trackError(backdrop.id, "cannot combine a camera-only autoSweep with baked plate motion");
  }
  for (const { id, baked } of plates) {
    if (gains.has(id)) continue;
    const comparable = baked && reference && reference.horizontalRoot !== void 0 && baked.horizontalRoot === reference.horizontalRoot && reference.amplitudeX > 0 && baked.amplitudeX > 0 && baked.keys.length === reference.keys.length && baked.keys.every((key, i) => key.time === reference.keys[i].time && Math.sign(key.values[0]) === Math.sign(reference.keys[i].values[0]));
    const gain = comparable ? backdropGain * (baked.amplitudeX / reference.amplitudeX) : NaN;
    if (!Number.isFinite(gain)) {
      throw trackError(id, `needs an explicit gain for motion relative to backdrop plane ${JSON.stringify(backdrop.id)}`);
    }
    gains.set(id, gain);
  }
  return { plates, backdrop: backdrop.id, figureSlots, gains };
}
function transformFrame(frame, shiftFor, { origin = NEUTRAL, scale = { x: 1, y: 1 }, centered, clipInStockSpace = false } = {}) {
  const clips = /* @__PURE__ */ new Map();
  const native = origin.x === 0 && origin.y === 0 && scale.x === 1 && scale.y === 1;
  return { order: frame.order.map((slot) => {
    const shift = shiftFor(slot);
    const setup = centered?.get(slot.slot);
    if (native && shift.x === 0 && shift.y === 0 && !setup) {
      return clipInStockSpace && slot.clip ? rememberComposedClip({ ...slot }, slot, shift, origin, scale) : slot;
    }
    const transform = (xy, delta = shift) => xy.map((value, i) => i % 2 === 0 ? (value + delta.x - origin.x) * scale.x : (value - delta.y - origin.y) * scale.y);
    let clip = slot.clip;
    if (clip) {
      const variants = clips.get(clip) ?? [];
      const existing = variants.find((entry) => entry.shift.x === shift.x && entry.shift.y === shift.y);
      if (existing) clip = existing.clip;
      else {
        const source2 = clip;
        clip = { ...source2, polygon: transform(source2.polygon) };
        variants.push({ shift, clip });
        clips.set(source2, variants);
      }
    }
    const positioned = slot.kind === "mesh" ? { ...slot, clip, vertices: transform(slot.vertices) } : { ...slot, clip, corners: setup ? native ? setup.corners : transform(setup.corners, NEUTRAL) : transform(slot.corners) };
    if (!clipInStockSpace || !slot.clip) return positioned;
    const source = slot.kind === "region" && setup ? { ...slot, corners: setup.corners.map((value, i) => i % 2 === 0 ? value - shift.x : value + shift.y) } : slot;
    return rememberComposedClip(positioned, source, shift, origin, scale);
  }) };
}
function drawSceneCamera(renderer, pose, frame, backing, shiftFor = () => NEUTRAL) {
  const { origin, zoom, width, height } = sceneCameraTransform(frame, refuseSceneCamera);
  const pixels = backing === void 0 ? { width: Math.ceil(width), height: Math.ceil(height) } : backing;
  const backingDimension = (value) => Number.isInteger(value) && value > 0 && value <= 4294967295;
  if (!pixels || !backingDimension(pixels.width) || !backingDimension(pixels.height)) {
    refuseSceneCamera("SCENE_CAMERA_VIEW_INVALID", "the backing needs positive integer canvas dimensions");
  }
  const scale = { x: zoom * (pixels.width / width), y: zoom * (pixels.height / height) };
  if (!Object.values(scale).every((value) => Number.isFinite(value) && value > 0)) {
    refuseSceneCamera("SCENE_CAMERA_VIEW_INVALID", "the view cannot be projected into this backing");
  }
  const projected = transformFrame(pose, shiftFor, { origin, scale, clipInStockSpace: true });
  const { viewport, pixelRatio } = renderer;
  try {
    renderer.viewport = { x: 0, y: -pixels.height, width: pixels.width, height: pixels.height };
    renderer.pixelRatio = 1;
    renderer.render(projected);
  } finally {
    renderer.viewport = viewport;
    renderer.pixelRatio = pixelRatio;
  }
}
function renderSceneCameraFrame(renderer, pose, frame, backing) {
  drawSceneCamera(renderer, pose, frame, backing);
}
const stageTop = (stage) => stage.y + stage.height;
const edgeTolerance = (a, b) => Math.max(Math.abs(a), Math.abs(b), 1) * 2 ** -23;
function requireStage(stage) {
  if (!stage || ![stage.x, stage.y, stage.width, stage.height, stage.x + stage.width, stageTop(stage)].every(Number.isFinite) || stage.x + stage.width <= stage.x || stageTop(stage) <= stage.y) {
    throw new ComposedTakeError("COMPOSED_STAGE_REQUIRED", "the compiled model needs a positive stage with finite coordinates");
  }
  return stage;
}
function backdropAlphaAudit(renderer) {
  let lastNonOpaque;
  let renderFailure;
  return (frame, viewport, pixelRatio = 1) => {
    renderer.viewport = viewport;
    renderer.pixelRatio = pixelRatio;
    try {
      renderer.render(frame);
    } catch (error) {
      renderFailure = { error };
      lastNonOpaque = void 0;
      throw error;
    }
    if (renderer.framesReused && renderFailure) throw renderFailure.error;
    renderFailure = void 0;
    if (!renderer.framesReused || lastNonOpaque === void 0) {
      lastNonOpaque = void 0;
      const ctx = renderer.canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas 2D readback is unavailable");
      const { data } = ctx.getImageData(0, 0, renderer.canvas.width, renderer.canvas.height);
      let count = 0;
      for (let i = 3; i < data.length; i += 4) count += Number(data[i] !== 255);
      lastNonOpaque = count;
    }
    return lastNonOpaque;
  };
}
function backdropGuard(audit, stage) {
  return (order, layout, mode) => {
    if (mode === "fixed") return;
    const shift = planeOffsets(layout.excursion, mode).background;
    const requested = { x: Math.abs(shift.x), y: Math.abs(shift.y) };
    const x = requested.x * stage.width / layout.cssWidth;
    const y = requested.y * stage.height / layout.cssHeight;
    const stageRight = stage.x + stage.width;
    const topOfStage = stageTop(stage);
    const bounds = { left: stage.x - x, right: stageRight + x, top: topOfStage + y, bottom: stage.y - y };
    let left = Infinity, right = -Infinity, top = -Infinity, bottom = Infinity;
    for (const slot of order) {
      const points = slot.kind === "region" ? slot.corners : slot.vertices;
      for (let i = 0; i < points.length; i += 2) {
        left = Math.min(left, points[i]);
        right = Math.max(right, points[i]);
        bottom = Math.min(bottom, points[i + 1]);
        top = Math.max(top, points[i + 1]);
      }
    }
    const fail = (detail) => {
      const cssPixels = (value) => Number.isFinite(value) ? String(Number(value.toFixed(3))) : "unavailable";
      const available = (edge, stageEdge, sign, cssPerUnit) => {
        if (!Number.isFinite(edge)) return "unavailable";
        const margin = (edge - stageEdge) * sign;
        return cssPixels(Math.abs(margin) <= edgeTolerance(edge, stageEdge) ? 0 : margin * cssPerUnit);
      };
      const cssPerX = layout.cssWidth / stage.width;
      const cssPerY = layout.cssHeight / stage.height;
      const horizontal = `left=${available(left, stage.x, -1, cssPerX)}, right=${available(right, stageRight, 1, cssPerX)}`;
      const vertical = `top=${available(top, topOfStage, 1, cssPerY)}, bottom=${available(bottom, stage.y, -1, cssPerY)}`;
      return new ComposedTakeError(
        "COMPOSED_BACKDROP_COVERAGE",
        `${mode} at ${cssPixels(layout.cssWidth)} × ${cssPixels(layout.cssHeight)} CSS px needs an opaque backdrop (camera excursion ${cssPixels(layout.excursion.x)} × ${cssPixels(layout.excursion.y)} CSS px); requested shift per edge X=${cssPixels(requested.x)}, Y=${cssPixels(requested.y)} CSS px; available geometric overscan ${horizontal}, ${vertical} CSS px; ${detail}`
      );
    };
    if (!Object.values(bounds).every(Number.isFinite)) throw fail("the requested envelope has non-finite world bounds");
    const outside = (edge, expected, sign) => !Number.isFinite(edge) || (edge - expected) * sign > edgeTolerance(edge, expected);
    const uncovered = [
      outside(left, bounds.left, 1) && "left",
      outside(right, bounds.right, -1) && "right",
      outside(top, bounds.top, -1) && "top",
      outside(bottom, bounds.bottom, 1) && "bottom"
    ].filter(Boolean);
    if (uncovered.length) throw fail(`uncovered geometric edges ${uncovered.join(", ")}`);
    const width = Math.ceil(layout.width + 2 * x * layout.width / stage.width);
    const height = Math.ceil(layout.height + 2 * y * layout.height / stage.height);
    const envelope = transformFrame({ order }, () => NEUTRAL, {
      origin: { x: bounds.left, y: bounds.top },
      scale: { x: width / (bounds.right - bounds.left), y: height / (bounds.top - bounds.bottom) }
    });
    let lastNonOpaque;
    try {
      lastNonOpaque = audit(envelope, { x: 0, y: -height, width, height });
    } catch (error) {
      throw fail(`backdrop alpha cannot be read (${String(error)})`);
    }
    if (lastNonOpaque) throw fail(`${lastNonOpaque} envelope pixels have alpha below 255`);
  };
}
function plateCoverageError(id, mode, detail) {
  return new ComposedTakeError("COMPOSED_BACKDROP_COVERAGE", `plane ${JSON.stringify(id)} in ${mode}: ${detail}`);
}
function livePlates(frame, named, mode) {
  const slots = new Map(frame.order.map((slot) => [slot.slot, slot]));
  return named.plates.map((plate) => {
    const { id, role, setup, baked } = plate;
    const slot = slots.get(setup.slot);
    if (slot?.kind !== "region") throw plateCoverageError(id, mode, "missing live rigid quad (all edges)");
    if (!baked && role === "overlay") return { plate, slot, live: NEUTRAL };
    const { corners } = slot;
    const x = corners[0] - setup.corners[0];
    const y = setup.corners[1] - corners[1];
    const range = baked?.range ?? ZERO_RANGE;
    const tolerance = Math.max(...corners.map((value, i) => edgeTolerance(value, setup.corners[i])));
    if (slot.region !== setup.region || slot.page !== setup.page || corners.length !== 8 || !corners.every((value, i) => Math.abs(value - (setup.corners[i] + (i % 2 === 0 ? x : -y))) <= tolerance) || x < range.minX - tolerance || x > range.maxX + tolerance || y < range.minY - tolerance || y > range.maxY + tolerance) {
      throw plateCoverageError(id, mode, "live quad is outside its stable translation contract (all edges)");
    }
    return { plate, slot, live: { x, y } };
  });
}
function plateEnvelope(baked, pointer, sweep, mode) {
  if (mode === "fixed") return baked;
  if (mode === "pan") return {
    minX: baked.minX - pointer.x,
    maxX: baked.maxX + pointer.x,
    minY: baked.minY - pointer.y,
    maxY: baked.maxY + pointer.y
  };
  const x = Math.max(pointer.x, sweep.x);
  const y = Math.max(pointer.y, sweep.y);
  return {
    minX: Math.min(baked.minX, -x),
    maxX: Math.max(baked.maxX, x),
    minY: Math.min(baked.minY, -y),
    maxY: Math.max(baked.maxY, y)
  };
}
function checkPlateEnvelopes(stage, layout, mode, excursion, plates, gains, sweep) {
  const backingX = layout.width / stage.width;
  const backingY = layout.height / stage.height;
  const cssToBacking = { x: layout.width / layout.cssWidth, y: layout.height / layout.cssHeight };
  for (const { plate: { id, setup, baked, role }, slot } of plates) {
    const stable = baked || role === "backdrop";
    const gain = Math.abs(mode === "pan" ? 1 : gains.get(id));
    const range = baked?.range ?? ZERO_RANGE;
    const requested = plateEnvelope(
      {
        minX: range.minX * backingX,
        maxX: range.maxX * backingX,
        minY: range.minY * backingY,
        maxY: range.maxY * backingY
      },
      { x: gain * excursion.x * cssToBacking.x, y: gain * excursion.y * cssToBacking.y },
      { x: gain * sweep.x * cssToBacking.x, y: gain * sweep.y * cssToBacking.y },
      mode
    );
    const left = -requested.maxX;
    const right = layout.width - requested.minX;
    const top = -requested.maxY;
    const bottom = layout.height - requested.minY;
    const corners = stable ? setup.corners : slot.corners;
    const xs = [0, 2, 4, 6].map((i) => (corners[i] - stage.x) * backingX);
    const ys = [1, 3, 5, 7].map((i) => (stageTop(stage) - corners[i]) * backingY);
    const bounds = (numbers) => `[${numbers.map((n) => Number(n.toFixed(4))).join(", ")}]`;
    const fail = (detail) => plateCoverageError(id, mode, `${detail}; at ${layout.width} × ${layout.height} backing px, swept stage X=${bounds([left, right])}, Y=${bounds([top, bottom])}, quad X=${bounds([Math.min(...xs), Math.max(...xs)])}, Y=${bounds([Math.min(...ys), Math.max(...ys)])}`);
    if (corners.length !== 8 || ![left, right, top, bottom, ...xs, ...ys].every((value) => Number.isFinite(Math.fround(value)))) {
      throw fail("non-finite swept quad bounds (all edges)");
    }
    if (!xs.every((x) => [requested.minX, requested.maxX].every((shift) => Number.isFinite(Math.fround(x + shift)))) || !ys.every((y) => [requested.minY, requested.maxY].every((shift) => Number.isFinite(Math.fround(y + shift))))) {
      throw fail("swept quad exceeds finite backing coordinates (all edges)");
    }
    const edgeNames = ["left", "top", "right", "bottom"];
    const distances = xs.map((x, i) => {
      const next = (i + 1) % 4;
      const dx = xs[next] - x;
      const dy = ys[next] - ys[i];
      const length = Math.hypot(dx, dy);
      return (px, py) => (dx * (py - ys[i]) - dy * (px - x)) / length;
    });
    const winding = Math.sign(distances[0](xs[2], ys[2]));
    const invalid = distances.findIndex((distance, i) => [2, 3].some((step) => {
      const corner = (i + step) % 4;
      return !(distance(xs[corner], ys[corner]) * winding > 0);
    }));
    if (invalid !== -1) throw fail(`invalid quad at ${edgeNames[invalid]} edge`);
    if (role === "overlay") continue;
    const tolerance = Math.max(1, ...xs.map(Math.abs), ...ys.map(Math.abs), Math.abs(right), Math.abs(bottom)) * 2 ** -23;
    const uncovered = edgeNames.filter((_edge, i) => [left, right].some((x) => [top, bottom].some((y) => distances[i](x, y) * winding < -tolerance)));
    if (uncovered.length) throw fail(`uncovered geometric edges ${uncovered.join(", ")}`);
  }
}
async function fetchSceneReport(url, observePhaseKeyTimes) {
  if (typeof url !== "string" || !url.trim()) {
    return refuseSceneCamera("SCENE_CAMERA_REPORT_INVALID", "expected a scene report URL");
  }
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    if (!response.body) throw new Error("missing response body");
    const reader = response.body.getReader();
    let bytes = new Uint8Array(0);
    let total = 0;
    try {
      for (; ; ) {
        const { value, done } = await reader.read();
        if (done) break;
        const observed = total + value.byteLength;
        checkSceneCameraReportSize(observed, refuseSceneCamera);
        if (observed > bytes.length) {
          const capacity = Math.min(SCENE_CAMERA_REPORT_MAX_BYTES, Math.max(observed, bytes.length * 2, 4096));
          const grown = new Uint8Array(capacity);
          grown.set(bytes.subarray(0, total));
          bytes = grown;
        }
        bytes.set(value, total);
        total = observed;
      }
    } catch (error) {
      void reader.cancel().catch(() => {
      });
      throw error;
    } finally {
      reader.releaseLock();
    }
    return decodeSceneCameraReport(bytes.subarray(0, total), refuseSceneCamera, observePhaseKeyTimes);
  } catch (error) {
    if (error instanceof ComposedTakeError) throw error;
    return refuseSceneCamera("SCENE_CAMERA_REPORT_INVALID", `could not read the scene report at ${url}`, error);
  }
}
async function hashModelResponse(response) {
  const subtle = globalThis.crypto?.subtle;
  if (typeof subtle?.digest !== "function") {
    return refuseSceneCamera(
      "SCENE_CAMERA_MODEL_MISMATCH",
      "could not compute SHA-256 for the exact model response bytes because Web Crypto subtle.digest is unavailable (browsers require a secure context)"
    );
  }
  try {
    const bytes = await response.clone().arrayBuffer();
    const digest = await subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  } catch (error) {
    return refuseSceneCamera("SCENE_CAMERA_MODEL_MISMATCH", "could not compute SHA-256 for the exact model response bytes with Web Crypto", error);
  }
}
function keyedPlaneGains(planes) {
  if (!planes) return void 0;
  const gains = /* @__PURE__ */ new Map();
  for (const [id, { role, gain, baked }] of Object.entries(planes)) {
    if (gain !== void 0 && !Number.isFinite(gain)) {
      throw new ComposedTakeError("COMPOSED_INVALID_DISPLACEMENT", `plane ${JSON.stringify(id)} needs a finite gain`);
    }
    if (role === "figure" && (baked !== void 0 || gain !== void 0 && gain !== 0)) {
      throw trackError(id, "must stay at focal gain 0 without a baked camera track");
    }
    gains.set(id, gain ?? (role === "backdrop" ? BACKDROP_GAIN : 0));
  }
  return gains;
}
async function mountComposedTake(root, options) {
  const initial = options.camera ?? "fixed";
  checkMode(initial);
  const { hoverHold, pointerScenePhase } = options;
  const phaseEnabled = pointerScenePhase !== void 0;
  function phaseUnavailable(reason) {
    throw new ComposedTakeError("COMPOSED_POINTER_SCENE_PHASE_UNAVAILABLE", reason);
  }
  function checkPointerSceneMode(mode) {
    if (phaseEnabled && mode !== "fixed") {
      throw new ComposedTakeError("COMPOSED_POINTER_SCENE_PHASE_UNSUPPORTED_MODE", "pointerScenePhase requires Fixed");
    }
  }
  checkPointerSceneMode(initial);
  if (phaseEnabled && hoverHold === true) {
    throw new ComposedTakeError("COMPOSED_POINTER_SCENE_PHASE_CONFLICT", "pointerScenePhase and hoverHold cannot both control the scene phase");
  }
  if (phaseEnabled && (pointerScenePhase !== "horizontal" || options.planes === void 0)) {
    phaseUnavailable("pointerScenePhase requires horizontal selection on a named-plane take");
  }
  function checkHoverHoldMode(mode) {
    if (hoverHold === true && mode === "pan") {
      throw new ComposedTakeError("COMPOSED_HOVER_HOLD_UNSUPPORTED_MODE", "Pan does not support hover-hold");
    }
  }
  checkHoverHoldMode(initial);
  const { loop, sceneReportUrl } = options;
  if (phaseEnabled && (loop !== true || sceneReportUrl === void 0)) {
    phaseUnavailable("pointerScenePhase requires a looping digest-bound keyed take");
  }
  if (loop !== true && (loop !== false || sceneReportUrl === void 0)) {
    throw new ComposedTakeError("COMPOSED_LOOP_REQUIRED", "declare the existing take as loop: true");
  }
  const override = options.maxDisplacement;
  const validLimit = (limit) => limit && Number.isFinite(limit.x) && limit.x >= 0 && Number.isFinite(limit.y) && limit.y >= 0;
  if (override !== void 0 && !validLimit(override)) {
    throw new ComposedTakeError("COMPOSED_INVALID_DISPLACEMENT", "x and y must both be finite nonnegative CSS pixel excursions");
  }
  const explicit = override && { ...override };
  const sweep = options.autoSweep;
  if (sweep !== void 0 && (!sweep || !Number.isFinite(sweep.periodSeconds) || sweep.periodSeconds <= 0 || !validLimit(sweep.maxDisplacement))) {
    throw new ComposedTakeError("COMPOSED_INVALID_DISPLACEMENT", "autoSweep needs a positive finite periodSeconds and finite nonnegative axis caps");
  }
  const sweepLimit = sweep ? { ...sweep.maxDisplacement } : NEUTRAL;
  const sweepPeriod = sweep?.periodSeconds;
  const transitionSeconds = (options.transitionMs === void 0 ? DEFAULT_TRANSITION_MS : options.transitionMs) / 1e3;
  if (!Number.isFinite(options.transitionMs ?? DEFAULT_TRANSITION_MS) || !(transitionSeconds > 0)) {
    throw new ComposedTakeError("COMPOSED_INVALID_DISPLACEMENT", "transitionMs must be positive and finite");
  }
  const report = sceneReportUrl === void 0 ? void 0 : await fetchSceneReport(sceneReportUrl, phaseEnabled);
  const digest = sceneReportUrl === void 0 ? null : sceneCameraModelDigest(report, refuseSceneCamera);
  if (digest === null && loop !== true) throw new ComposedTakeError("COMPOSED_LOOP_REQUIRED", "declare the existing take as loop: true");
  let sha256 = "";
  const assets = await loadModel({
    modelUrl: options.modelUrl,
    regions: "none",
    setsUrl: null,
    crossOrigin: "anonymous",
    ...digest === null ? {} : { fetch: async (input, init) => {
      const response = await fetch(input, init);
      if (response.ok) {
        sha256 = await hashModelResponse(response);
        if (sha256 !== digest) refuseSceneCamera("SCENE_CAMERA_MODEL_MISMATCH", "the scene camera SHA-256 does not match the consumed model");
      }
      return response;
    } }
  }).catch((error) => {
    if (error instanceof Error && /(?:problem\(s\): |; )(?:stage[.: ]|section "stage" is missing(?=; | — |$))/.test(error.message)) {
      if (digest !== null) refuseSceneCamera("SCENE_CAMERA_VIEW_INVALID", "the compiled model needs a valid stage", error);
      throw new ComposedTakeError("COMPOSED_STAGE_REQUIRED", "the compiled model needs a valid stage", error);
    }
    throw error;
  });
  const doc = root.ownerDocument;
  const surface = doc.createElement("div");
  let player;
  let audit;
  try {
    let cameraFor = function(animation, animationTime, loop2, backdropSteps) {
      const view = bound?.sample(animation, { basis: "compiled", seconds: animationTime }, backdropSteps) ?? null;
      if (view && view.loop !== loop2) {
        if (phaseEnabled) phaseUnavailable("pointerScenePhase requires a looping authored camera track");
        refuseSceneCamera("SCENE_CAMERA_CLIP_MISMATCH", `loop must match the authored camera track for ${JSON.stringify(animation)}`);
      }
      return view;
    }, planesFor = function(animation) {
      if (!namedInput) return void 0;
      let named = legacyPlanes.get(animation);
      if (!named) {
        named = namedPlanes(assets, options, animation);
        legacyPlanes.set(animation, named);
      }
      return named;
    }, requireFixedHold = function(next, binding) {
      if (next !== "fixed" || hoverHold !== true || binding.behavior === "hold") return;
      const detail = binding.behavior === "refused" ? binding.reason : "the take needs a digest-bound scene_driven binding";
      throw new ComposedTakeError("COMPOSED_HOVER_HOLD_UNAVAILABLE", detail);
    }, sceneBinding = function(animation, loop2) {
      const key = JSON.stringify([animation, loop2]);
      const existing = bindings.get(key);
      if (existing) return existing;
      const view = phaseEnabled ? cameraFor(animation, 0, loop2) : bound?.sample(animation, { basis: "compiled", seconds: 0 }) ?? null;
      const binding = bindSceneHold(
        report,
        assets.document.doc,
        animation,
        view,
        loop2,
        driftEvidence?.backdrop,
        dialBones
      );
      bindings.set(key, binding);
      return binding;
    }, pointerTravel = function(animation, loop2, binding) {
      if (!bound || binding.behavior !== "hold") {
        phaseUnavailable(binding.behavior === "refused" ? binding.reason : "the take needs a digest-bound scene_driven binding");
      }
      const cached = travels.get(animation);
      if (cached) return cached;
      const backdrop = driftEvidence?.backdrop;
      if (backdrop === void 0 || planes.get(backdrop) !== backdropPlane) {
        throw new ComposedTakeError("COMPOSED_POINTER_SCENE_PHASE_UNVERIFIED_COVERAGE", "the sampled slot must belong to the backdrop plane");
      }
      const duration = assets.animations.find((take2) => take2.name === animation)?.duration;
      const result = buildScenePhase({
        report,
        doc: assets.document.doc,
        animation,
        backdrop,
        pageImages: assets.pageImages,
        binding,
        viewAt: (phase) => phase === duration ? bound.sample(animation, { endpoint: "terminal" }) : cameraFor(animation, phase, loop2, binding.backdropSteps)
      });
      if (!result.ok) {
        if (result.kind === "unavailable") phaseUnavailable(result.reason);
        throw new ComposedTakeError("COMPOSED_POINTER_SCENE_PHASE_UNVERIFIED_COVERAGE", result.reason);
      }
      travels.set(animation, result);
      return result;
    }, configureScene = function(next, animation, loop2, time, reset = false, selecting = false) {
      if (!reset && scene.mode === next && scene.animation === animation && scene.loop === loop2) {
        if (selecting) requireFixedHold(next, scene.binding);
        return false;
      }
      const wasHolding = scene.clock !== null;
      let binding = { behavior: "additive" };
      if ((phaseEnabled || next !== "pan" && (hoverHold ?? next === "parallax")) && animation !== null) {
        binding = sceneBinding(animation, loop2);
        if (composedTracks && binding.behavior === "hold") {
          binding = { behavior: "refused", reason: "scene hold requires a single unmixed animation track" };
        } else if (skin !== void 0 && binding.behavior === "hold") {
          binding = { behavior: "refused", reason: `backdrop depends on unverified skin ${JSON.stringify(skin)}` };
        } else if (externalAdjust && binding.behavior === "hold") {
          binding = { behavior: "refused", reason: "backdrop depends on an external player local adjustment" };
        }
      }
      if (selecting) requireFixedHold(next, binding);
      let travel = null;
      if (phaseEnabled) {
        if (animation === null) phaseUnavailable("pointerScenePhase needs an active take");
        travel = pointerTravel(animation, loop2, binding);
      }
      scene = {
        mode: next,
        animation,
        loop: loop2,
        binding,
        clock: travel ? createPointerSceneClock(time, transitionSeconds, hover !== void 0, travel, () => phasePointerX) : binding.behavior === "hold" ? createSceneClock(time, transitionSeconds, hover !== void 0) : null
      };
      return wasHolding || scene.clock !== null;
    }, syncTurn = function(next) {
      if (!dials.length) return;
      const weight = mode === "parallax" && next === mode ? handoff.weight : 0;
      const pointer = weight === 0 ? NEUTRAL : handoff.pointer;
      if (weight !== turnInput.weight || pointer.x !== turnInput.pointer.x || pointer.y !== turnInput.pointer.y) {
        turnInput = { weight, pointer };
      }
    }, changedExternalAdjust = function(player2) {
      const current = player2.adjust !== null && player2.adjust !== adjustTurn;
      if (current === externalAdjust) return false;
      externalAdjust = current;
      return true;
    }, syncAdjust = function(player2, changed) {
      if (!hasSceneDeclaration) {
        if (player2.adjust === adjustTurn && posedTurnInput !== turnInput) player2.repose();
        return;
      }
      const needsHook = dials.length > 0 || scene.clock !== null;
      if (needsHook && player2.adjust === null) player2.adjust = adjustTurn;
      else if (!needsHook && player2.adjust === adjustTurn) player2.adjust = null;
      else if (changed || posedTurnInput !== turnInput) player2.repose();
    }, createCoverageChecks = function() {
      const renderer2 = audit = new CanvasRenderer(doc.createElement("div"), assets.pageImages);
      renderer2.backend = backend;
      const auditBackdrop = backdropAlphaAudit(renderer2);
      return { renderer: renderer2, auditBackdrop, requireCoverage: backdropGuard(auditBackdrop, stage) };
    }, applyLegacyLayout = function() {
      const { native, width, height } = layout;
      renderer.viewport = native ? stage : { x: 0, y: -height, width, height };
      renderer.pixelRatio = native ? width / stage.width : 1;
      legacyLayoutPending = false;
    }, measure = function() {
      const box = surface.getBoundingClientRect();
      const cssWidth = box.width || stage.width;
      const cssHeight = box.height || stage.height;
      const dpr = window.devicePixelRatio;
      if (layout?.cssWidth === cssWidth && layout.cssHeight === cssHeight && layout.dpr === dpr) return;
      const width = Math.ceil(cssWidth * dpr);
      const height = Math.ceil(cssHeight * dpr);
      const pixelRatio = width / stage.width;
      const native = [stage.x, stage.y, stage.width, stage.height].every(Number.isInteger) && stage.width * pixelRatio === width && stage.height * pixelRatio === height;
      const excursion = explicit ?? cameraLimits(cssWidth, cssHeight);
      layout = { cssWidth, cssHeight, width, height, dpr, native, excursion };
      legacyLayoutPending = true;
      if (!bound) applyLegacyLayout();
    }, cameraExcursionFor = function(next) {
      if (phaseEnabled) return NEUTRAL;
      const { excursion } = layout;
      return next === "parallax" && dials.length ? { x: excursion.x, y: 0 } : excursion;
    }, prepareFrame = function(frame, plates, next, excursion, named) {
      const worldX = stage.width / layout.cssWidth;
      const worldY = stage.height / layout.cssHeight;
      const centered = /* @__PURE__ */ new Map();
      const shifts = planeOffsets(cssTarget(camera, excursion), next);
      let frameOffsets = shifts;
      let namedShifts;
      if (named) {
        const liveByPlane = new Map(plates.map((plate) => [plate.plate.id, plate]));
        const changingMode = mode !== next;
        const weight = changingMode ? 0 : handoff.weight;
        const pointer = cssTarget(changingMode ? NEUTRAL : next === "pan" ? camera : handoff.pointer, excursion);
        const phase = sweepPeriod === void 0 ? 0 : Math.sin(2 * Math.PI * (poser.time % sweepPeriod / sweepPeriod));
        const automatic = { x: sweepLimit.x * phase, y: sweepLimit.y * phase };
        const liveOffsets = /* @__PURE__ */ new Map();
        namedShifts = /* @__PURE__ */ new Map();
        for (const [id, gain] of named.gains) {
          const state = liveByPlane.get(id);
          const live = state?.live ?? NEUTRAL;
          const translated = planeShift(pointer, next === "pan" ? 1 : gain);
          const baked = state?.plate.baked;
          let correction = NEUTRAL;
          let displayed = { x: live.x / worldX, y: live.y / worldY };
          if (next === "pan") {
            correction = translated;
            displayed = { x: displayed.x + correction.x, y: displayed.y + correction.y };
          } else if (next === "parallax") {
            const auto = baked ? displayed : planeShift(automatic, gain);
            displayed = {
              x: (1 - weight) * auto.x + weight * translated.x,
              y: (1 - weight) * auto.y + weight * translated.y
            };
            correction = baked ? { x: weight * (translated.x - auto.x), y: weight * (translated.y - auto.y) } : displayed;
            if (baked && weight === 1 && pointer.x === 0 && pointer.y === 0) centered.set(state.plate.setup.slot, state.plate.setup);
          }
          liveOffsets.set(id, displayed);
          namedShifts.set(id, correction);
        }
        frameOffsets = Object.fromEntries(liveOffsets);
      }
      const shiftFor = (slot) => {
        const { x, y } = namedShifts?.get(planes.get(slot.slot)) ?? shifts[planes.get(slot.slot)];
        return { x: x * stage.width / layout.cssWidth, y: y * stage.height / layout.cssHeight };
      };
      let positioned;
      if (!layout.native) {
        positioned = transformFrame(frame, shiftFor, {
          origin,
          scale: { x: layout.width / stage.width, y: layout.height / stage.height },
          centered,
          clipInStockSpace: true
        });
      } else if (!centered.size && (namedShifts ? [...namedShifts.values()] : Object.values(shifts)).every((shift) => shift.x === 0 && shift.y === 0)) {
        positioned = frame;
        if (frame.order.some((slot) => slot.clip)) {
          positioned = transformFrame(frame, () => NEUTRAL, { clipInStockSpace: true });
          const generation = Object.getOwnPropertyDescriptor(frame, "generation");
          if (generation) Object.defineProperty(positioned, "generation", generation);
        }
      } else {
        positioned = transformFrame(frame, shiftFor, { centered, clipInStockSpace: true });
      }
      return { frame: positioned, offsets: frameOffsets };
    }, checkBackdropAlpha = function(frame, { figureSlots, backdrop }, next, coverage, auditBackdrop) {
      const isFigure = (slot) => figureSlots.has(slot.slot);
      const figures = frame.order.filter(isFigure);
      const firstFigure = figures.length === figureSlots.size ? figures[0] : poser.slotIdentity().slots.find(isFigure);
      const order = frame.order.filter((slot) => slot.z < (firstFigure?.z ?? Infinity));
      coverage.backend = renderer.backend;
      coverage.clipping = renderer.clipping;
      coverage.meshSourceRect = renderer.meshSourceRect;
      let nonOpaque;
      try {
        nonOpaque = auditBackdrop({ order }, renderer.viewport, renderer.pixelRatio);
      } catch (error) {
        throw plateCoverageError(backdrop, next, `backdrop alpha cannot be read (${String(error)})`);
      }
      if (nonOpaque) {
        throw plateCoverageError(backdrop, next, `${nonOpaque} stage pixels have alpha below 255 at ${layout.width} × ${layout.height} backing px`);
      }
    }, syncPose = function(next, selecting = false) {
      const entry = poser.entry();
      const changed = configureScene(
        next,
        entry?.animation ?? null,
        entry?.loop ?? false,
        entry?.trackTime ?? 0,
        changedExternalAdjust(poser),
        selecting
      );
      syncTurn(next);
      syncAdjust(poser, changed);
    }, currentFrame = function(named, keyed) {
      const frame = poser.posedFrame(null);
      return { frame, backdrop: checkFrame(frame, planes, named?.backdrop ?? (phaseEnabled ? backdropPlane : void 0), keyed) };
    }, requireKeyedCoverage = function(view, next, excursion) {
      if (!driftEvidence || next === "fixed") return;
      const sweep2 = keyedGains && next === "parallax" ? sweepLimit : NEUTRAL;
      if (excursion.x === 0 && excursion.y === 0 && sweep2.x === 0 && sweep2.y === 0) return;
      const gain = next === "pan" ? 1 : keyedGains?.get(backdropPlane) ?? BACKDROP_GAIN;
      const sampledPlane = planes.get(driftEvidence.backdrop);
      if (gain === 0 && sampledPlane !== void 0 && keyedGains?.get(sampledPlane) === 0) return;
      const context = `take ${JSON.stringify(view.animation)}, sampled backdrop slot ${JSON.stringify(driftEvidence.backdrop)}, pointer excursion ±[${excursion.x}, ${excursion.y}] CSS px, sweep endpoint [${sweep2.x}, ${sweep2.y}] CSS px, backdrop gain ${gain}`;
      if (sampledPlane !== backdropPlane) {
        throw plateCoverageError(backdropPlane, next, `${context} needs that exact slot bound to the backdrop plane`);
      }
      const toOutput = ({ x, y }) => ({
        x: x === 0 ? 0 : x * (view.output.width / layout.cssWidth),
        y: y === 0 ? 0 : y * (view.output.height / layout.cssHeight)
      });
      const backingPixel = { x: view.output.width / layout.width, y: view.output.height / layout.height };
      const failure = driftEvidence.failure(
        view.animation,
        toOutput(planeShift(excursion, gain)),
        toOutput(planeShift(sweep2, gain)),
        backingPixel
      );
      if (failure) throw plateCoverageError(backdropPlane, next, `${context}; ${failure}`);
    }, drawKeyedFrame = function(frame, next, excursion, view) {
      let displayed = planeOffsets(cssTarget(camera, excursion), next);
      if (keyedGains) {
        const changingMode = mode !== next;
        const weight = changingMode ? 0 : handoff.weight;
        const pointer = cssTarget(changingMode ? NEUTRAL : next === "pan" ? camera : handoff.pointer, excursion);
        const phase = sweepPeriod === void 0 ? 0 : Math.sin(2 * Math.PI * (poser.time % sweepPeriod / sweepPeriod));
        const sweep2 = { x: sweepLimit.x * phase, y: sweepLimit.y * phase };
        const input = next === "pan" ? pointer : {
          x: (1 - weight) * sweep2.x + weight * pointer.x,
          y: (1 - weight) * sweep2.y + weight * pointer.y
        };
        displayed = Object.fromEntries([...keyedGains].map(([id, gain]) => [
          id,
          next === "fixed" ? NEUTRAL : planeShift(input, next === "pan" ? 1 : gain)
        ]));
      }
      const worldX = view.output.width / layout.cssWidth / view.zoom;
      const worldY = view.output.height / layout.cssHeight / view.zoom;
      drawSceneCamera(renderer, frame, view, layout, (slot) => {
        const { x, y } = displayed[planes.get(slot.slot)];
        return { x: x === 0 ? 0 : x * worldX, y: y === 0 ? 0 : y * worldY };
      });
      return displayed;
    }, drawMode = function(frame, backdrop, next, switching, view, named) {
      const excursion = cameraExcursionFor(next);
      let displayed;
      if (view) {
        keyedGains ??= keyedPlaneGains(options.planes);
        if (keyedAdmission?.animation !== view.animation || keyedAdmission.layout !== layout || keyedAdmission.mode !== next) {
          requireKeyedCoverage(view, next, excursion);
          keyedAdmission = { animation: view.animation, layout, mode: next };
        }
        displayed = drawKeyedFrame(frame, next, excursion, view);
      } else {
        keyedAdmission = void 0;
        if (legacyLayoutPending) applyLegacyLayout();
        const checks = coverageChecks ??= createCoverageChecks();
        const plates = named ? livePlates(frame, named, next) : [];
        if (named) checkPlateEnvelopes(stage, layout, next, excursion, plates, named.gains, sweepLimit);
        else checks.requireCoverage(backdrop, layout, next);
        const prepared = prepareFrame(frame, plates, next, excursion, named);
        if (named) checkBackdropAlpha(prepared.frame, named, next, checks.renderer, checks.auditBackdrop);
        renderer.render(prepared.frame);
        displayed = prepared.offsets;
      }
      if (namedInput && mode !== next) {
        camera = NEUTRAL;
        handoff.reset();
        if (next === "parallax" && hover !== void 0) handoff.enter();
      }
      mode = next;
      if (!namedInput && mode !== "parallax") hover = void 0;
      if (!namedInput && switching && mode === "fixed") camera = target = NEUTRAL;
      offsets = displayed;
      if (namedInput && mode === "parallax") handoff.painted();
      canvas.style.visibility = "";
      Object.assign(canvas.style, { width: "100%", height: "100%", transform: "none", pointerEvents: "auto" });
    }, select = function(next, switching, allowFallback) {
      syncPose(next, switching);
      const entry = bound && poser.entry();
      const backdropSteps = scene.binding.behavior === "hold" ? scene.binding.backdropSteps : void 0;
      const view = entry?.animation ? cameraFor(entry.animation, scene.clock?.phase ?? entry.animationTime, entry.loop, backdropSteps) : null;
      drawingKeyed = view !== null;
      const named = view ? void 0 : planesFor(entry?.animation ?? initialAnimation);
      const { frame, backdrop } = currentFrame(named, drawingKeyed);
      if (phaseEnabled && !backdrop.some((slot) => slot.slot === driftEvidence?.backdrop && slot.kind === "region" && slot.tint[3] === 1 && slot.blend === "Normal" && !slot.clip)) {
        throw new ComposedTakeError("COMPOSED_POINTER_SCENE_PHASE_UNVERIFIED_COVERAGE", "the certified opaque backdrop must remain drawn");
      }
      try {
        drawMode(frame, backdrop, next, switching, view, named);
      } catch (error) {
        if (!(error instanceof ComposedTakeError) || error.code !== "COMPOSED_BACKDROP_COVERAGE" || next === "fixed" || !named && !view && !allowFallback) throw error;
        try {
          syncPose("fixed", true);
          const fixed = currentFrame(named, drawingKeyed);
          const fixedSteps = scene.binding.behavior === "hold" ? scene.binding.backdropSteps : void 0;
          const fixedView = entry?.animation ? cameraFor(entry.animation, scene.clock?.phase ?? entry.animationTime, entry.loop, fixedSteps) : null;
          drawMode(fixed.frame, fixed.backdrop, "fixed", true, fixedView, named);
        } catch (fixedError) {
          canvas.style.visibility = "hidden";
          if (fixedError instanceof ComposedTakeError && fixedError.code === "COMPOSED_HOVER_HOLD_UNAVAILABLE") throw error;
          throw fixedError;
        }
        refusal = error;
        if (!allowFallback) throw error;
      }
    }, renderCurrent = function() {
      try {
        select(mode, false, true);
      } catch (error) {
        if (error instanceof ComposedTakeError) refusal = error;
        if (namedInput || drawingKeyed) canvas.style.visibility = "hidden";
        stopped = true;
        if (frameId !== void 0) window.cancelAnimationFrame(frameId);
        throw error;
      }
    }, setCamera = function(next) {
      if (disposed || stopped) return;
      try {
        checkMode(next);
        checkPointerSceneMode(next);
        checkHoverHoldMode(next);
        measure();
        select(next, true, false);
        refusal = null;
      } catch (error) {
        if (error instanceof ComposedTakeError) refusal = error;
        if ((namedInput || drawingKeyed) && next === "fixed" && (!(error instanceof ComposedTakeError) || error.code !== "COMPOSED_HOVER_HOLD_UNAVAILABLE")) canvas.style.visibility = "hidden";
        throw error;
      }
    }, advanceCamera = function(elapsed) {
      if (!(elapsed > 0)) return;
      if (namedInput && mode === "parallax") handoff.advance(elapsed, target);
      else camera = easeCamera(camera, target, elapsed);
    }, syncCamera = function(now) {
      const next = Math.max(lastCameraAt, now);
      advanceCamera((next - lastCameraAt) / 1e3);
      lastCameraAt = next;
    }, advance = function(rigElapsed, cameraElapsed = rigElapsed) {
      if (disposed || stopped) return;
      advanceCamera(cameraElapsed);
      syncTurn(mode);
      poser.advance(rigElapsed);
    }, render = function() {
      if (disposed || stopped) return;
      measure();
      renderCurrent();
    }, leave = function() {
      if (hover === void 0 || stopped) return;
      if (autoStart) syncCamera(window.performance.now());
      hover = void 0;
      target = NEUTRAL;
      scene.clock?.aim(false);
      if (mode === "parallax") handoff.leave();
    };
    const bound = digest === null ? null : bindSceneCameraReport(report, { sha256, stage: assets.stage, animations: assets.animations }, refuseSceneCamera);
    const driftEvidence = bound && sceneCameraDriftEvidence(report, refuseSceneCamera);
    const initialView = cameraFor(options.animation, 0, loop);
    if (!initialView && loop !== true) throw new ComposedTakeError("COMPOSED_LOOP_REQUIRED", "declare the existing take as loop: true");
    const stage = requireStage(assets.stage);
    const take = assets.animations.find((animation) => animation.name === options.animation);
    if (!take || !initialView && (!Number.isFinite(take.duration) || take.duration <= 0)) {
      throw new ComposedTakeError("COMPOSED_LOOP_REQUIRED", `no positive-duration animation named ${JSON.stringify(options.animation)}`);
    }
    const initialAnimation = take.name;
    const planes = bindSlots(assets, options);
    const namedInput = options.planes !== void 0;
    const backdropPlane = Object.entries(options.planes ?? {}).find(([, plane]) => plane.role === "backdrop")?.[0] ?? "background";
    const legacyPlanes = /* @__PURE__ */ new Map();
    const initialNamed = initialView ? void 0 : planesFor(initialAnimation);
    let keyedGains = initialView ? keyedPlaneGains(options.planes) : void 0;
    const dials = namedInput && options.pointerTurn !== false ? discoverTurnDials(assets.document.parsed, assets.animations) : [];
    const handoff = createCameraHandoff(transitionSeconds);
    const hasSceneDeclaration = typeof report === "object" && report !== null && Object.hasOwn(report, "scene_driven");
    let mode = initial;
    let hover;
    let phasePointerX = 0;
    let scene = { mode: initial, animation: null, loop: false, binding: { behavior: "additive" }, clock: null };
    const dialBones = new Set(phaseEnabled ? [] : dials.map((dial) => dial.bone));
    const bindings = /* @__PURE__ */ new Map();
    const travels = /* @__PURE__ */ new Map();
    let replaying = false;
    let composedTracks = false;
    let skin;
    let externalAdjust = false;
    configureScene(initial, initialAnimation, loop, 0, true, true);
    let turnInput = { weight: 0, pointer: NEUTRAL };
    let posedTurnInput = turnInput;
    let turnValues = [];
    const adjustTurn = (bones, ctx) => {
      if (!replaying && scene.binding.behavior === "hold" && scene.clock && ctx.animation === scene.animation && ctx.trackTime !== null) {
        scene.clock.advance(ctx.trackTime);
        scene.binding.apply(bones, scene.clock.phase);
      }
      const { weight, pointer } = turnInput;
      turnValues = dials.map((dial) => {
        const { axis, bone, channel, min, max } = dial;
        const locals = bones.bone(bone);
        const baked = locals[channel];
        const n = turnCoordinate(axis, pointer) / TURN_FULL_RANGE_AT_STAGE_EDGE;
        const limited = normalizedDial(n, dial);
        const value = weight === 0 ? baked : (1 - weight) * baked + weight * limited;
        if (value !== baked) locals[channel] = value;
        return { axis, min, max, baked, pointer: limited, value };
      });
      posedTurnInput = turnInput;
    };
    Object.assign(surface.style, {
      position: "relative",
      overflow: "hidden",
      width: "100%",
      height: "100%",
      aspectRatio: `${stage.width} / ${stage.height}`
    });
    root.appendChild(surface);
    const poser = player = new RigPlayer(surface, assets, { mode: "canvas", adjust: dials.length || scene.clock ? adjustTurn : null });
    if (hasSceneDeclaration) {
      let resetSceneAtEntry = function() {
        changedExternalAdjust(poser);
        const entry = poser.entry();
        const changed = configureScene(mode, entry?.animation ?? null, entry?.loop ?? false, entry?.trackTime ?? 0, true);
        syncAdjust(poser, changed);
      }, replay = function(operation) {
        replaying = true;
        try {
          operation();
        } finally {
          replaying = false;
        }
      }, composeWithoutScene = function(operation) {
        if (phaseEnabled) phaseUnavailable("pointerScenePhase requires a single unmixed animation track");
        replay(operation);
        composedTracks = true;
        resetSceneAtEntry();
      };
      const base = RigPlayer.prototype;
      const methods = {
        play(name, options2 = {}) {
          const { track = 0, mix = 0, alpha = 1, additive = false } = options2;
          if (phaseEnabled) {
            if (track !== 0 || mix !== 0 || alpha !== 1 || additive || options2.loop === false) {
              phaseUnavailable("pointerScenePhase requires a single unmixed looping animation track");
            }
            pointerTravel(name, true, sceneBinding(name, true));
          }
          replay(() => base.play.call(poser, name, options2));
          composedTracks ||= track !== 0 || mix !== 0 || alpha !== 1 || additive;
          resetSceneAtEntry();
        },
        seek(...args) {
          replay(() => base.seek.call(poser, ...args));
          resetSceneAtEntry();
        },
        queue(...args) {
          composeWithoutScene(() => base.queue.call(poser, ...args));
        },
        clear(...args) {
          composeWithoutScene(() => base.clear.call(poser, ...args));
        },
        queueClear(...args) {
          composeWithoutScene(() => base.queueClear.call(poser, ...args));
        },
        setAlpha(...args) {
          composeWithoutScene(() => base.setAlpha.call(poser, ...args));
        }
      };
      for (const [name, value] of Object.entries(methods)) {
        Object.defineProperty(poser, name, { value, configurable: true, writable: true });
      }
      const skinProperty = Object.getOwnPropertyDescriptor(base, "skin");
      Object.defineProperty(poser, "skin", {
        ...skinProperty,
        set(name) {
          if (name === poser.skin) return;
          if (phaseEnabled) phaseUnavailable("pointerScenePhase requires the certified backdrop skin");
          replay(() => skinProperty.set.call(poser, name));
          skin = poser.skin;
          resetSceneAtEntry();
        }
      });
    }
    const renderer = poser.renderer;
    const backend = options.backend ?? "webgl";
    renderer.backend = backend;
    let coverageChecks;
    if (!initialView) coverageChecks = createCoverageChecks();
    const canvas = renderer.canvas;
    poser.play(initialAnimation, { loop });
    let offsets = planeOffsets(NEUTRAL, "fixed");
    let camera = NEUTRAL;
    let target = NEUTRAL;
    let layout;
    let keyedAdmission;
    let legacyLayoutPending = true;
    let drawingKeyed = initialView !== null;
    let refusal = null;
    let stopped = false;
    let disposed = false;
    let frameId;
    const window = doc.defaultView;
    const origin = { x: stage.x, y: stageTop(stage) };
    const autoStart = options.autoStart !== false;
    let lastCameraAt = window.performance.now();
    const cssTarget = (point, excursion) => ({ x: point.x * excursion.x, y: point.y * excursion.y });
    measure();
    select(initial, true, initialNamed !== void 0 || initialView !== null);
    const boundaryEvent = (event) => event.target === root || event.bubbles;
    const aim = (event) => {
      if (!event.isPrimary || stopped) return;
      if (namedInput || scene.clock) {
        if (event.pointerType === "touch" || event.type === "pointerenter" && !boundaryEvent(event) || hover !== void 0 && hover !== event.pointerId) return;
        if (event.pointerType === "pen" && event.buttons !== 0) {
          leave();
          return;
        }
      }
      if (!Number.isFinite(event.clientX) || !phaseEnabled && !Number.isFinite(event.clientY)) return;
      const box = surface.getBoundingClientRect();
      if (!(box.width > 0 && box.height > 0)) return;
      if (namedInput || scene.clock) {
        if (namedInput && autoStart) syncCamera(window.performance.now());
        if (hover === void 0) {
          if (namedInput && mode === "parallax") handoff.enter();
          scene.clock?.aim(true);
        }
        hover = event.pointerId;
      }
      if (phaseEnabled) phasePointerX = pointerTarget(event.clientX, box.top, box).x;
      else target = pointerTarget(event.clientX, event.clientY, box);
    };
    const recenter = (event) => {
      if (!event.isPrimary) return;
      if (event.pointerType !== "touch" && hover === event.pointerId && (event.type !== "pointerleave" || boundaryEvent(event))) leave();
      else if (!namedInput && !scene.clock) target = NEUTRAL;
    };
    const contact = (event) => {
      if (event.pointerType === "pen" && event.isPrimary && hover === event.pointerId) leave();
    };
    const hoverEnter = (event) => {
      if (namedInput || scene.clock) aim(event);
    };
    const hoverLost = (event) => {
      if (namedInput || scene.clock || hover !== void 0) recenter(event);
    };
    root.addEventListener("pointermove", aim, true);
    root.addEventListener("pointerleave", recenter, true);
    root.addEventListener("pointercancel", recenter, true);
    root.addEventListener("pointerenter", hoverEnter, true);
    root.addEventListener("pointerdown", contact, true);
    root.addEventListener("lostpointercapture", hoverLost, true);
    window.addEventListener("blur", leave);
    const observer = new ResizeObserver(() => {
      try {
        render();
      } catch (error) {
        if (!(error instanceof ComposedTakeError)) throw error;
      }
    });
    observer.observe(surface);
    if (autoStart) {
      let last = window.performance.now();
      lastCameraAt = last;
      frameId = window.requestAnimationFrame(function tick(now) {
        if (disposed || stopped) return;
        const elapsed = Math.max(0, (now - last) / 1e3);
        last = now;
        if (namedInput) {
          syncCamera(now);
          advance(Math.min(elapsed, 1 / 15), 0);
        } else {
          advance(Math.min(elapsed, 1 / 15), elapsed);
        }
        if (namedInput || layout.dpr !== window.devicePixelRatio) measure();
        try {
          renderCurrent();
        } catch (error) {
          if (!(error instanceof ComposedTakeError)) throw error;
        }
        if (!stopped) frameId = window.requestAnimationFrame(tick);
      });
    }
    return {
      canvas,
      player: poser,
      get mode() {
        return mode;
      },
      get sceneHandoff() {
        if (scene.clock) return { behavior: "hold", phase: scene.clock.phase };
        if (scene.binding.behavior === "refused") return { behavior: "refused", phase: null, reason: scene.binding.reason };
        return { behavior: "additive", phase: null };
      },
      get offsets() {
        return offsets;
      },
      get cameraExcursion() {
        return cameraExcursionFor(mode);
      },
      cameraExcursionFor,
      get cameraTarget() {
        return cssTarget(target, cameraExcursionFor(mode));
      },
      get turnReadouts() {
        return turnValues.map((reading) => {
          const n = turnCoordinate(reading.axis, target);
          const clamped = mode === "parallax" && hover !== void 0 && (Math.abs(n) >= TURN_FULL_RANGE_AT_STAGE_EDGE || n < 0 && reading.min === 0 || n > 0 && reading.max === 0);
          return { ...reading, clamped };
        });
      },
      get refusal() {
        return refusal;
      },
      setCamera,
      advance,
      render,
      dispose() {
        if (disposed) return;
        disposed = true;
        if (frameId !== void 0) window.cancelAnimationFrame(frameId);
        observer.disconnect();
        root.removeEventListener("pointermove", aim, true);
        root.removeEventListener("pointerleave", recenter, true);
        root.removeEventListener("pointercancel", recenter, true);
        root.removeEventListener("pointerenter", hoverEnter, true);
        root.removeEventListener("pointerdown", contact, true);
        root.removeEventListener("lostpointercapture", hoverLost, true);
        window.removeEventListener("blur", leave);
        poser.dispose();
        audit?.dispose();
        surface.remove();
        assets.dispose();
      }
    };
  } catch (error) {
    player?.dispose();
    audit?.dispose();
    surface.remove();
    assets.dispose();
    throw error;
  }
}
export {
  ComposedTakeError,
  SCENE_CAMERA_REPORT_MAX_BYTES,
  bindSceneCamera,
  mountComposedTake,
  renderSceneCameraFrame,
  sceneCameraProjection
};
//# sourceMappingURL=composed-take.js.map
