// 2.5D procedural character rig: 22-degree elevation projection, 2-bone limb IK,
// ellipsoid SDF metaball blending, Marching Squares vector silhouettes, sticker outline,
// depth-tested rim highlights, 3D tabby stripes, curved facial decals, comic FX, and bone overlay.

const VIEW = { elev: 22, head: 0.8, headPull: 0.85 };
const ELEVATION = (VIEW.elev * Math.PI) / 180;
const SE = Math.sin(ELEVATION);
const CE = Math.cos(ELEVATION);
const { sin, cos, sqrt, abs, min, max, PI, hypot, atan2 } = Math;
const TAU = PI * 2;

const COLORS = {
  ink: '#050505',
  sticker: '#F6F6F3',
  rim: '#414141',
  amber: '#EAB73C',
  grey: '#8d8d8d',
  shadow: '0,0,0',
};

const BASE_DIM = {
  skull: [26, 20, 21.5],
  thigh: 11.5,
  shin: 11,
  upper: 10.5,
  fore: 10.5,
  tailN: 12,
  tailLen: 52,
  tailR0: 4.5,
  tailR1: 1.7,
  outline: 3.1,
  eyeAz: 0.485,
  eyeEl: 0.12,
  eyeR: 5.6,
  eyeW: 1.5,
  spinEl: 0.99,
  spinR: 7.4,
  spokeL: 5.4,
  spokeW: 3.5,
};

const COATS = {
  black: {
    label: 'Black cat',
    fur: COLORS.ink,
    rim: COLORS.rim,
    eye: COLORS.amber,
    lid: COLORS.amber,
    pupil: null,
    spin: [[255, 255, 255], [62, 62, 62]],
    stripe: null,
    mouth: '#A32A38',
  },
  orange: {
    label: 'Orange striped cat',
    fur: '#EE8E35',
    rim: '#B4520F',
    eye: '#FFF3D6',
    lid: '#4A1F06',
    pupil: '#1D0D04',
    spin: [[255, 255, 255], [190, 92, 20]],
    stripe: '#C55F14',
    mouth: '#6B1420',
  },
};

const CAT_SPECIES = {
  dim: BASE_DIM,
  head: VIEW.head,
  headPull: VIEW.headPull,
  scale: 1,
  body: {
    pelvis: [14.8, 19],
    mid: [14.4, 19],
    chest: [14.6, 16.4],
    neck: [10.6, 12.6],
    front: [7.4, 6.4],
    back: [[8.6, 12], [7.2, 9.5]],
    paw: 5.1,
    foot: [4.5, 7, 5.2],
  },
  earMelt: 2,
  word: 'MEOW',
  eyes: true,
  mouth: true,
};

const ANIMALS = { cat: CAT_SPECIES };

let activeCoatId = 'black';
let coat = COATS.black;
let species = CAT_SPECIES;
let dim = BASE_DIM;

function selectCoat(id) {
  coat = COATS[id] || COATS[activeCoatId];
  species = ANIMALS[coat.animal || 'cat'];
  dim = species.dim;
}

function addAnimal(id, def) {
  const merged = (ANIMALS[id] = Object.assign({}, CAT_SPECIES, def, {
    dim: Object.assign({}, BASE_DIM, def.dim),
    body: Object.assign({}, CAT_SPECIES.body, def.body),
  }));
  for (const coatKey in def.coats) {
    COATS[coatKey] = Object.assign({ animal: id, stripe: null }, def.coats[coatKey]);
  }
  return merged;
}

// Vector & math helpers
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const smooth = (v, lo, hi) => {
  const t = clamp((v - lo) / (hi - lo), 0, 1);
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a + (b - a) * t;
const V = (x, y, z) => ({ x, y, z });
const add = (a, b, s = 1) => V(a.x + b.x * s, a.y + b.y * s, a.z + b.z * s);
const sub = (a, b) => V(a.x - b.x, a.y - b.y, a.z - b.z);
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const len = v => hypot(v.x, v.y, v.z);
const nrm = (v, fallback) => {
  const l = len(v);
  return l > 1e-6 ? V(v.x / l, v.y / l, v.z / l) : fallback || V(0, 0, 1);
};
const lerpV = (a, b, t) => V(mix(a.x, b.x, t), mix(a.y, b.y, t), mix(a.z, b.z, t));
const cross = (a, b) => V(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
const bez = (a, b, c, t) => {
  const u = 1 - t;
  const u2 = u * u;
  const ut = 2 * u * t;
  const t2 = t * t;
  return V(a.x * u2 + b.x * ut + c.x * t2, a.y * u2 + b.y * ut + c.y * t2, a.z * u2 + b.z * ut + c.z * t2);
};
const rot = (v, axis, angle) => {
  const c = cos(angle);
  const s = sin(angle);
  const k = dot(v, axis) * (1 - c);
  const w = cross(axis, v);
  return V(v.x * c + w.x * s + axis.x * k, v.y * c + w.y * s + axis.y * k, v.z * c + w.z * s + axis.z * k);
};
const project = p => ({ x: p.x, y: p.z * SE - p.y * CE, depth: p.z * CE + p.y * SE });

// Root body transform (roll -> pitch -> yaw + volume-preserving squash)
function buildRootFrame(root) {
  const sq = clamp(root.squash == null ? 1 : root.squash, 0.4, 2);
  const kx = 1 / sqrt(sq);
  const pivotY = root.pivotY || 0;
  const cy = cos(root.yaw), sy = sin(root.yaw);
  const cp = cos(root.pitch), sp = sin(root.pitch);
  const cr = cos(root.roll), sr = sin(root.roll);
  const rotate = (x, y, z) => {
    const rx = x * cr - y * sr;
    const ry = x * sr + y * cr;
    const py = ry * cp - z * sp;
    const pz = ry * sp + z * cp;
    return V(rx * cy + pz * sy, py, -rx * sy + pz * cy);
  };
  const frame = {
    lift: 0,
    kx,
    sq,
    dir: p => rotate(p.x, p.y, p.z),
    vec: p => rotate(p.x * kx, p.y * sq, p.z * kx),
    pt: p => {
      const q = rotate(p.x * kx, p.y * sq - pivotY, p.z * kx);
      return V(q.x + root.x, q.y + pivotY + root.y + frame.lift, q.z + root.z);
    },
  };
  return frame;
}

// Analytical 2-bone inverse kinematics with pole vector
function solveIK(hip, target, upperLen, lowerLen, pole) {
  let delta = sub(target, hip);
  let dist = len(delta);
  const maxReach = (upperLen + lowerLen) * 0.985;
  let paw = target;
  if (dist > maxReach) {
    const stretch = min(dist / maxReach, 1.7);
    upperLen *= stretch;
    lowerLen *= stretch;
    if (dist > maxReach * 1.7) {
      paw = add(hip, delta, (maxReach * 1.7) / dist);
      delta = sub(paw, hip);
      dist = maxReach * 1.7;
    }
  }
  const axis = nrm(delta, V(0, -1, 0));
  const clamped = max(dist, abs(upperLen - lowerLen) + 0.5);
  let bend = add(pole, axis, -dot(pole, axis));
  if (len(bend) < 0.05) bend = add(V(0, 1, 0), axis, -axis.y);
  bend = nrm(bend, V(0, 1, 0));
  const along = clamp((upperLen * upperLen - lowerLen * lowerLen + clamped * clamped) / (2 * clamped), -upperLen, upperLen);
  const out = sqrt(max(0, upperLen * upperLen - along * along));
  return { knee: add(add(hip, axis, along), bend, out), paw };
}

// Default cat ear sculpting
const CAT_EAR = { tipX: 15.5, tipY: 41, tipZ: -2.5, H: 25 };
const earCurve = (d, amp, power) => amp * Math.pow(1 - Math.pow(1 - min(d / 34, 1), power), 0.86);
const earProfile = d => ({
  o: 1 + earCurve(d, 10.4, 1.9),
  i: 1 + earCurve(d, 12.5, 1.6),
  th: 1 + earCurve(d, 9.5, 1.5),
});

function sampleCatEar(side, earPose, depth) {
  const prof = earProfile(depth);
  const flex = smooth(-depth, -34, -10);
  const x0 = CAT_EAR.tipX + (prof.o - prof.i) / 2;
  const y0 = CAT_EAR.tipY - depth;
  const z0 = CAT_EAR.tipZ + 0.06 * depth;
  const px = 15, py = 13, pz = -2;
  const pitch = -(earPose.pitch || 0) * flex;
  const splay = -(earPose.splay || 0) * flex;
  let rx = x0 - px;
  let ry = y0 - py;
  let rz = z0 - pz;
  let tmp = ry * cos(pitch) - rz * sin(pitch);
  rz = ry * sin(pitch) + rz * cos(pitch);
  ry = tmp;
  tmp = rx * cos(splay) - ry * sin(splay);
  ry = rx * sin(splay) + ry * cos(splay);
  rx = tmp;
  return { x: side * (px + rx), y: py + ry, z: pz + rz, hw: (prof.o + prof.i) / 2, th: prof.th, a: pitch, b: side * splay };
}

// Solve full 3D skeleton from pose parameters
function solveSkeleton(pose) {
  const frame = buildRootFrame(pose.root);
  const pelvisLocal = V(pose.pelvis.x, pose.pelvis.y, pose.pelvis.z);
  const chestLocal = V(pose.chest.x, pose.chest.y, pose.chest.z);
  const spineVec = sub(chestLocal, pelvisLocal);
  const spineDir = nrm(spineVec);
  const spineLen = len(spineVec);
  const upright = smooth(spineDir.y, 0.05, 0.85);
  const forward = nrm(V(spineVec.x, 0, max(spineVec.z, -6) + 9 + 6 * upright));
  const right = V(forward.z, 0, -forward.x);

  const shoulderOffset = (origin, side, spread, drop, fwd, roll) => {
    const cr = cos(roll), sr = sin(roll);
    const lx = side * spread;
    const ly = -drop;
    const rx = lx * cr - ly * sr;
    const ry = lx * sr + ly * cr;
    return add(add(V(origin.x, origin.y + ry, origin.z), right, rx), forward, fwd);
  };

  let dorsal = V(-forward.x * upright, 1 - upright, -forward.z * upright);
  dorsal = nrm(add(dorsal, spineDir, -dot(dorsal, spineDir)), V(0, 1, 0));
  const arch = clamp(1.5 + (28 - spineLen) * 0.35, -2, 7);
  const midLocal = add(lerpV(pelvisLocal, chestLocal, 0.5), dorsal, arch);
  const floorLift = 8 - min(frame.pt(pelvisLocal).y - pose.root.y, frame.pt(chestLocal).y - pose.root.y);
  frame.lift = max(0, floorLift);

  // Head frame
  const hp = pose.head;
  const hy = cos(hp.yaw), hys = sin(hp.yaw);
  const hpi = cos(hp.pitch), hpis = sin(hp.pitch);
  const hro = cos(hp.roll), hros = sin(hp.roll);
  const headRot = (x, y, z) => {
    const rx = x * hro - y * hros;
    const ry = x * hros + y * hro;
    const py = ry * hpi - z * hpis;
    const pz = ry * hpis + z * hpi;
    return V(rx * hy + pz * hys, py, -rx * hys + pz * hy);
  };
  const hs = species.head;
  const hx = frame.vec(headRot(hs, 0, 0));
  const hyAxis = frame.vec(headRot(0, hs, 0));
  const hz = frame.vec(headRot(0, 0, hs));
  const headPos = frame.pt(lerpV(chestLocal, V(hp.x, hp.y, hp.z), species.headPull));
  const skull = dim.skull;
  const headClearance = hypot(hx.y * skull[0], hyAxis.y * skull[1], hz.y * skull[2]);
  headPos.y += max(0, headClearance - (headPos.y - pose.root.y));
  const headPoint = (x, y, z) => V(
    headPos.x + hx.x * x + hyAxis.x * y + hz.x * z,
    headPos.y + hx.y * x + hyAxis.y * y + hz.y * z,
    headPos.z + hx.z * x + hyAxis.z * y + hz.z * z,
  );

  // Four limbs via 2-bone IK
  const legs = {};
  const solveLeg = (name, side, isFront, legPose) => {
    const hipLocal = isFront
      ? shoulderOffset(chestLocal, side, 8.6, 5 + upright, 1 + 9.5 * upright, pose.chest.roll || 0)
      : shoulderOffset(pelvisLocal, side, 9.2 + 2 * upright, 5 - 4 * upright, 2.5 * upright, pose.pelvis.roll || 0);
    const liftFactor = smooth(legPose.y, 4, 16);
    const curl = clamp(legPose.curl || 0, 0, 1);
    const baseDir = nrm(add(V(0.1 * side, 0, 1), forward, 0.6));
    const pawTarget = V(legPose.x, legPose.y + 4.6, legPose.z);
    const reachDir = nrm(sub(pawTarget, hipLocal), V(0, -1, 0));
    const bendCross = cross(reachDir, right);
    const bendSign = isFront ? -1 : 1;
    const pole = add(
      add(
        V(bendCross.x * bendSign, bendCross.y * bendSign, bendCross.z * bendSign),
        isFront ? V(0, 1, 0) : forward,
        0.7 * bendSign * dot(reachDir, right) ** 2,
      ),
      right,
      0.28 * side,
    );
    const ik = isFront
      ? solveIK(hipLocal, pawTarget, dim.upper, dim.fore, pole)
      : solveIK(hipLocal, pawTarget, dim.thigh, dim.shin, pole);
    const shinDir = nrm(add(nrm(sub(ik.paw, ik.knee), V(0, -1, 0)), forward, isFront ? 0.9 : 0));
    let footDir = nrm(lerpV(baseDir, shinDir, liftFactor * 0.85), baseDir);
    footDir = nrm(lerpV(footDir, V(0, -1, -0.25), curl * 0.8), baseDir);
    const footLocal = add(ik.paw, footDir, 1.8);
    footLocal.y -= 0.2;
    legs[name] = {
      hip: frame.pt(hipLocal),
      knee: frame.pt(ik.knee),
      paw: frame.pt(ik.paw),
      foot: frame.pt(footLocal),
      toe: frame.pt(add(footLocal, footDir, 6.5)),
      dir: footDir,
      _side: side,
      _front: isFront,
      floor: frame.pt(V(legPose.x, legPose.y, legPose.z)),
    };
  };
  solveLeg('legFL', 1, true, pose.legFL);
  solveLeg('legFR', -1, true, pose.legFR);
  solveLeg('legBL', 1, false, pose.legBL);
  solveLeg('legBR', -1, false, pose.legBR);

  // Articulated 12-segment tail with ground clamp
  const tailPose = pose.tail;
  const tailCount = dim.tailN;
  const segLen = dim.tailLen / tailCount;
  let tangent = V(-forward.x * cos(tailPose.lift), sin(tailPose.lift), -forward.z * cos(tailPose.lift));
  let upDir = V(forward.x * sin(tailPose.lift), cos(tailPose.lift), forward.z * sin(tailPose.lift));
  tangent = rot(tangent, V(0, 1, 0), -tailPose.side);
  upDir = rot(upDir, V(0, 1, 0), -tailPose.side);
  const tailBaseLocal = add(add(add(pelvisLocal, spineDir, -9 - upright), forward, -3 - 7 * upright), dorsal, 3 * (1 - upright));
  tangent = frame.dir(tangent);
  upDir = frame.dir(upDir);
  const tailPts = [frame.pt(tailBaseLocal)];
  const floorY = pose.root.y;
  const groundStrength = clamp(tailPose.ground == null ? 1 : tailPose.ground, 0, 1);
  const tailRadius = idx => mix(dim.tailR0, dim.tailR1, Math.pow(idx / tailCount, 0.9));
  if (groundStrength) {
    tailPts[0].y = max(tailPts[0].y, mix(tailPts[0].y, floorY + tailRadius(0), groundStrength));
  }
  let prevWave = 0;
  let horizDir;
  {
    const dir3 = frame.dir(rot(V(-forward.x, 0, -forward.z), V(0, 1, 0), -tailPose.side));
    const dl = hypot(dir3.x, dir3.z);
    horizDir = dl > 0.05 ? { x: dir3.x / dl, z: dir3.z / dl } : { x: 0, z: 1 };
  }
  for (let i = 1; i <= tailCount; i++) {
    const sideAxis = cross(upDir, tangent);
    const frac = i / tailCount;
    const wave = (tailPose.wave || 0) * sin((tailPose.phase || 0) - 3.6 * frac) * (0.15 + 0.85 * frac);
    const dSide = (tailPose.curlSide || 0) / tailCount + (wave - prevWave);
    const dUp = (tailPose.curlUp || 0) / tailCount;
    prevWave = wave;
    const bent = nrm(add(add(tangent, sideAxis, -Math.tan(clamp(dSide, -1.2, 1.2))), upDir, 0));
    const lifted = add(V(bent.x * cos(dUp), bent.y * cos(dUp), bent.z * cos(dUp)), upDir, sin(dUp));
    upDir = nrm(add(upDir, bent, -sin(dUp) / max(0.2, cos(dUp))));
    tangent = nrm(lifted);
    upDir = nrm(add(upDir, tangent, -dot(upDir, tangent)));
    const prevPt = tailPts[i - 1];
    let nextPt = add(prevPt, tangent, segLen);
    const minY = floorY + tailRadius(i);
    if (groundStrength && nextPt.y < minY) {
      const rawPt = nextPt;
      const rawUp = upDir;
      const pen = min(1, (minY - nextPt.y) / segLen);
      const targetY = mix(nextPt.y, minY, groundStrength);
      const dy = clamp(targetY - prevPt.y, -segLen, segLen);
      const horiz = sqrt(max(0.05, segLen * segLen - dy * dy));
      const push = max(0, 0.45 - (tangent.x * horizDir.x + tangent.z * horizDir.z));
      let hx2 = tangent.x + horizDir.x * push;
      let hz2 = tangent.z + horizDir.z * push;
      const hl = hypot(hx2, hz2);
      hx2 /= hl;
      hz2 /= hl;
      nextPt = V(prevPt.x + hx2 * horiz, targetY, prevPt.z + hz2 * horiz);
      tangent = nrm(sub(nextPt, prevPt));
      upDir = add(upDir, V(0, 1, 0), 3 * pen * groundStrength);
      upDir = nrm(add(upDir, tangent, -dot(upDir, tangent)), V(0, 1, 0));
      if (groundStrength < 1) {
        nextPt = lerpV(rawPt, nextPt, groundStrength);
        tangent = nrm(sub(nextPt, prevPt));
        upDir = lerpV(rawUp, upDir, groundStrength);
        upDir = nrm(add(upDir, tangent, -dot(upDir, tangent)), rawUp);
      }
    }
    const hl = hypot(tangent.x, tangent.z);
    const fx = horizDir.x * (1 - hl) + tangent.x;
    const fz = horizDir.z * (1 - hl) + tangent.z;
    const fl = hypot(fx, fz) || 1;
    horizDir = { x: fx / fl, z: fz / fl };
    tailPts.push(nextPt);
  }

  const spinePos = frame.pt(lerpV(lerpV(pelvisLocal, chestLocal, 0.5), midLocal, 0.5));
  const neckCtlLocal = add(chestLocal, spineDir, 6);
  const neckPos = lerpV(frame.pt(neckCtlLocal), headPos, 0.45);
  const solveEarEnds = (side, earPose) => {
    if (species.ears) {
      const slices = species.ears(side, earPose, false, helpers);
      const tip = slices[0];
      const base = slices[slices.length - 1];
      return { tip: headPoint(tip.x, tip.y, tip.z), base: headPoint(base.x, base.y, base.z) };
    }
    const tip = sampleCatEar(side, earPose, 0);
    const base = sampleCatEar(side, earPose, CAT_EAR.H);
    return { base: headPoint(base.x, base.y, base.z), tip: headPoint(tip.x, tip.y, tip.z) };
  };

  const skel = {
    root: V(pose.root.x, pose.root.y, pose.root.z),
    pelvis: frame.pt(pelvisLocal),
    spine: spinePos,
    chest: frame.pt(chestLocal),
    neck: neckPos,
    head: headPos,
    earL: solveEarEnds(1, pose.earL),
    earR: solveEarEnds(-1, pose.earR),
    legFL: legs.legFL,
    legFR: legs.legFR,
    legBL: legs.legBL,
    legBR: legs.legBR,
    tail: tailPts,
    headAxes: { x: hx, y: hyAxis, z: hz },
  };
  skel.tail.forEach((pt, idx) => { skel['tail' + idx] = pt; });
  Object.defineProperty(skel, '_', {
    value: {
      F: frame,
      mid: frame.pt(midLocal),
      neckCtl: frame.pt(neckCtlLocal),
      back: frame.dir(dorsal),
      up: upright,
      sl: spineLen,
      tr: tailRadius,
      hp: headPoint,
    },
    enumerable: false,
  });
  return skel;
}

// Ellipsoid primitive buffers (max 150 primitives, 48 angular support directions)
const MAX_PRIMS = 150;
const F64 = Float64Array;
const primX = new F64(MAX_PRIMS);
const primY = new F64(MAX_PRIMS);
const primDepth = new F64(MAX_PRIMS);
const primWorldY = new F64(MAX_PRIMS);
const primBoundSq = new F64(MAX_PRIMS);
const primMeanR = new F64(MAX_PRIMS);
const covXX = new F64(MAX_PRIMS);
const covXY = new F64(MAX_PRIMS);
const covYY = new F64(MAX_PRIMS);
const covXZ = new F64(MAX_PRIMS);
const covYZ = new F64(MAX_PRIMS);
const invXX = new F64(MAX_PRIMS);
const invXY = new F64(MAX_PRIMS);
const invYY = new F64(MAX_PRIMS);
const depthGX = new F64(MAX_PRIMS);
const depthGY = new F64(MAX_PRIMS);
const depthVar = new F64(MAX_PRIMS);
const shCenterX = new F64(MAX_PRIMS);
const shCenterZ = new F64(MAX_PRIMS);
const shXX = new F64(MAX_PRIMS);
const shXZ = new F64(MAX_PRIMS);
const shZZ = new F64(MAX_PRIMS);
const shMinR = new F64(MAX_PRIMS);
const primPart = new Uint8Array(MAX_PRIMS);

const SUP_N = 48;
const cosTable = new F64(SUP_N);
const sinTable = new F64(SUP_N);
for (let i = 0; i < SUP_N; i++) {
  cosTable[i] = cos((i / SUP_N) * TAU);
  sinTable[i] = sin((i / SUP_N) * TAU);
}
const supX = new F64(MAX_PRIMS * SUP_N);
const supY = new F64(MAX_PRIMS * SUP_N);
const supH = new F64(MAX_PRIMS * SUP_N);
const supScratch = new F64(MAX_PRIMS * SUP_N);

const SH_LX = 0.34, SH_LZ = 0.13, SH_DECAY = 34;
let primCount = 0;
let groups = [];
const PART_BODY = 0, PART_TAIL = 5, PART_SKULL = 6, PART_EARL = 7, PART_EARR = 8;

function pushEllipsoid(part, center, cxx, cxy, cxz, cyy, cyz, czz, floorY) {
  const idx = primCount++;
  if (floorY != null) {
    const ry = sqrt(cyy);
    const clearance = center.y - floorY;
    if (clearance < ry) {
      const squash = max(0.3, clearance / ry);
      const spread = Math.pow(squash, -0.22);
      cxy *= squash * spread;
      cyz *= squash * spread;
      cyy *= squash * squash;
      cxx *= spread * spread;
      cxz *= spread * spread;
      czz *= spread * spread;
    }
  }
  primPart[idx] = part;
  primWorldY[idx] = center.y;
  primX[idx] = center.x;
  primY[idx] = center.z * SE - center.y * CE;
  primDepth[idx] = center.z * CE + center.y * SE;

  const sxx = cxx;
  const sxy = cxz * SE - cxy * CE;
  const syy = czz * SE * SE - 2 * cyz * SE * CE + cyy * CE * CE;
  const sxz = cxz * CE + cxy * SE;
  const syz = czz * SE * CE + cyz * (SE * SE - CE * CE) - cyy * SE * CE;
  const szz = czz * CE * CE + 2 * cyz * SE * CE + cyy * SE * SE;

  covXX[idx] = sxx;
  covXY[idx] = sxy;
  covYY[idx] = syy;
  covXZ[idx] = sxz;
  covYZ[idx] = syz;
  const det = max(sxx * syy - sxy * sxy, 1e-6);
  invXX[idx] = syy / det;
  invXY[idx] = -sxy / det;
  invYY[idx] = sxx / det;
  depthGX[idx] = invXX[idx] * sxz + invXY[idx] * syz;
  depthGY[idx] = invXY[idx] * sxz + invYY[idx] * syz;
  depthVar[idx] = max(0, szz - (depthGX[idx] * sxz + depthGY[idx] * syz));
  primBoundSq[idx] = sxx + syy;
  primMeanR[idx] = sqrt((sxx + syy) / 2);

  // Ground shadow projection
  const decay = Math.exp(-max(0, center.y) / SH_DECAY);
  const kx = SH_LX * decay;
  const kz = SH_LZ * decay;
  const lift = SH_DECAY * (1 - decay);
  shCenterX[idx] = center.x + SH_LX * lift;
  shCenterZ[idx] = center.z + SH_LZ * lift;
  shXX[idx] = cxx + 2 * kx * cxy + kx * kx * cyy;
  shXZ[idx] = cxz + kx * cyz + kz * cxy + kx * kz * cyy;
  shZZ[idx] = czz + 2 * kz * cyz + kz * kz * cyy;
  const mean = (shXX[idx] + shZZ[idx]) / 2;
  const halfDiff = hypot((shXX[idx] - shZZ[idx]) / 2, shXZ[idx]);
  shMinR[idx] = sqrt(max(0, part >= PART_EARL ? mean + halfDiff : mean - halfDiff));
  return idx;
}

function buildPrimitives(skel, pose, hiRes) {
  primCount = 0;
  groups = [];
  const meta = skel._;
  const frame = meta.F;
  const up = meta.up;
  const floorY = pose.root.y;
  const axes = [frame.vec(V(1, 0, 0)), frame.vec(V(0, 1, 0)), frame.vec(V(0, 0, 1))];
  const covTerm = (a, b) => axes[0][a] * axes[0][b] + axes[1][a] * axes[1][b] + axes[2][a] * axes[2][b];
  const baseCov = [covTerm('x', 'x'), covTerm('x', 'y'), covTerm('x', 'z'), covTerm('y', 'y'), covTerm('y', 'z'), covTerm('z', 'z')];
  const pushSphere = (part, p, r, floor) => {
    const r2 = r * r;
    return pushEllipsoid(part, p, baseCov[0] * r2, baseCov[1] * r2, baseCov[2] * r2, baseCov[3] * r2, baseCov[4] * r2, baseCov[5] * r2, floor);
  };
  const closeGroup = (part, start, rim) => groups.push({ part, a: start, b: primCount - 1, rim });

  let skullBatch = 0;
  const closeSkull = start => { closeGroup(PART_SKULL, start, skullBatch++ ? 0 : 2); };

  // Torso & neck
  let start = primCount;
  const bodyBulk = clamp(Math.pow(28 / max(meta.sl, 8), 0.25), 0.93, 1.13);
  const body = species.body;
  const rPelvis = mix(...body.pelvis, up) * bodyBulk;
  const rMid = mix(...body.mid, up) * bodyBulk;
  const rChest = mix(...body.chest, up) * bodyBulk;
  const rNeck = mix(...body.neck, up);
  const torsoSteps = hiRes ? 10 : 5;
  const neckSteps = hiRes ? 8 : 3;
  for (let i = 0; i <= torsoSteps; i++) {
    const t = i / torsoSteps;
    const rad = (1 - t) * (1 - t) * rPelvis + 2 * t * (1 - t) * rMid + t * t * rChest;
    pushSphere(PART_BODY, bez(skel.pelvis, meta.mid, skel.chest, t), rad, floorY);
  }
  for (let i = 1; i <= neckSteps; i++) {
    const t = i / neckSteps;
    pushSphere(PART_BODY, bez(skel.chest, meta.neckCtl, skel.head, t), mix(rChest, rNeck, sqrt(t)), floorY);
  }
  closeGroup(PART_BODY, start, 0);
  meta.chestAt = start + torsoSteps;

  // Four legs & feet
  ['legFL', 'legFR', 'legBL', 'legBR'].forEach((name, idx) => {
    const leg = skel[name];
    const top = lerpV(leg.hip, leg._front ? skel.chest : skel.pelvis, 0.22);
    start = primCount;
    const kneeCtl = V(
      leg.knee.x * 1.7 - (leg.hip.x + leg.paw.x) * 0.35,
      leg.knee.y * 1.7 - (leg.hip.y + leg.paw.y) * 0.35,
      leg.knee.z * 1.7 - (leg.hip.z + leg.paw.z) * 0.35,
    );
    const rTop = leg._front ? body.front[0] : mix(...body.back[0], up);
    const rMidLeg = leg._front ? body.front[1] : mix(...body.back[1], up);
    const rPaw = body.paw;
    const steps = hiRes ? 8 : 4;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const rad = (1 - t) * (1 - t) * rTop + 2 * t * (1 - t) * rMidLeg + t * t * rPaw;
      pushSphere(1 + idx, bez(top, kneeCtl, leg.paw, t), rad, floorY);
    }
    const fDir = frame.vec(leg.dir);
    const f0 = body.foot[0] ** 2;
    const f1 = body.foot[1] ** 2 - f0;
    const fSide = frame.vec(nrm(cross(V(0, 1, 0), leg.dir), V(1, 0, 0)));
    const f2 = body.foot[2] ** 2 - f0;
    pushEllipsoid(
      1 + idx,
      leg.foot,
      baseCov[0] * f0 + fDir.x * fDir.x * f1 + fSide.x * fSide.x * f2,
      baseCov[1] * f0 + fDir.x * fDir.y * f1 + fSide.x * fSide.y * f2,
      baseCov[2] * f0 + fDir.x * fDir.z * f1 + fSide.x * fSide.z * f2,
      baseCov[3] * f0 + fDir.y * fDir.y * f1 + fSide.y * fSide.y * f2,
      baseCov[4] * f0 + fDir.y * fDir.z * f1 + fSide.y * fSide.z * f2,
      baseCov[5] * f0 + fDir.z * fDir.z * f1 + fSide.z * fSide.z * f2,
      floorY,
    );
    closeGroup(1 + idx, start, 1);
  });

  // Tail segments
  start = primCount;
  const tailN = dim.tailN;
  for (let i = 0; i <= tailN; i++) {
    pushSphere(PART_TAIL, skel.tail[i], meta.tr(i));
    if (hiRes && i < tailN) {
      const p0 = skel.tail[max(0, i - 1)];
      const p1 = skel.tail[i];
      const p2 = skel.tail[i + 1];
      const p3 = skel.tail[min(tailN, i + 2)];
      pushSphere(
        PART_TAIL,
        V((9 * (p1.x + p2.x) - p0.x - p3.x) / 16, (9 * (p1.y + p2.y) - p0.y - p3.y) / 16, (9 * (p1.z + p2.z) - p0.z - p3.z) / 16),
        meta.tr(i + 0.5),
      );
    }
  }
  closeGroup(PART_TAIL, start, 1);

  // Skull & optional species extensions (muzzle, cheeks, hind lumps)
  const hAxes = skel.headAxes;
  const skull = dim.skull;
  const hx = hAxes.x, hy = hAxes.y, hz = hAxes.z;
  const pushOriented = (part, center, ax, ay, az, rx, ry, rz) => {
    const a2 = rx * rx, b2 = ry * ry, c2 = rz * rz;
    return pushEllipsoid(
      part, center,
      ax.x * ax.x * a2 + ay.x * ay.x * b2 + az.x * az.x * c2,
      ax.x * ax.y * a2 + ay.x * ay.y * b2 + az.x * az.y * c2,
      ax.x * ax.z * a2 + ay.x * ay.z * b2 + az.x * az.z * c2,
      ax.y * ax.y * a2 + ay.y * ay.y * b2 + az.y * az.y * c2,
      ax.y * ax.z * a2 + ay.y * ay.z * b2 + az.y * az.z * c2,
      ax.z * ax.z * a2 + ay.z * ay.z * b2 + az.z * az.z * c2,
    );
  };
  start = primCount;
  pushOriented(PART_SKULL, skel.head, hx, hy, hz, skull[0], skull[1], skull[2]);
  if (species.skull) {
    for (const chain of species.skull(pose, helpers)) {
      closeSkull(start);
      start = primCount;
      for (const blob of chain) {
        pushOriented(PART_SKULL, meta.hp(blob.x, blob.y, blob.z), hx, hy, hz, ...blob.r);
      }
    }
  }
  closeSkull(start);

  if (species.lumps) {
    for (const chain of species.lumps(skel, pose, helpers)) {
      start = primCount;
      for (const blob of chain) pushSphere(PART_BODY, blob.p, blob.r, blob.free ? null : floorY);
      closeGroup(PART_BODY, start, 0);
    }
  }

  // Ears
  [[PART_EARL, 1, pose.earL], [PART_EARR, -1, pose.earR]].forEach(([part, side, earPose]) => {
    start = primCount;
    const custom = species.ears && species.ears(side, earPose, hiRes, helpers);
    const slices = custom ? custom.length : hiRes ? 12 : 6;
    for (let i = 0; i < slices; i++) {
      const frac = i / (slices - 1);
      const d = CAT_EAR.H * (0.4 * frac + 0.6 * frac * frac);
      const sl = custom ? custom[i] : sampleCatEar(side, earPose, d);
      const ca = cos(sl.a), sa = sin(sl.a);
      const cb = cos(sl.b), sb = sin(sl.b);
      const localAxis = (x, y, z) => {
        const ty = y * ca - z * sa;
        const tz = y * sa + z * ca;
        const rx = x * cb - ty * sb;
        const ry = x * sb + ty * cb;
        return V(hx.x * rx + hy.x * ry + hz.x * tz, hx.y * rx + hy.y * ry + hz.y * tz, hx.z * rx + hy.z * ry + hz.z * tz);
      };
      pushOriented(part, meta.hp(sl.x, sl.y, sl.z), localAxis(1, 0, 0), localAxis(0, 1, 0), localAxis(0, 0, 1), sl.hw, custom ? sl.hh : 1 + 0.03 * d, sl.th);
    }
    closeGroup(part, start, 3);
    if (!(custom && species.earLoose)) {
      start = primCount - 1;
      pushOriented(PART_SKULL, skel.head, hx, hy, hz, skull[0] * 0.995, skull[1] * 0.995, skull[2] * 0.995);
      closeGroup(part, start, 0);
    }
  });
}

function precomputeSupport(step) {
  for (let i = 0; i < primCount; i++) {
    const xx = covXX[i], xy = covXY[i], yy = covYY[i];
    const cx = primX[i], cy = primY[i];
    const base = i * SUP_N;
    for (let k = 0; k < SUP_N; k += step) {
      const dx = cosTable[k], dy = sinTable[k];
      const ux = xx * dx + xy * dy;
      const uy = xy * dx + yy * dy;
      const r = sqrt(ux * dx + uy * dy);
      supX[base + k] = cx + ux / r;
      supY[base + k] = cy + uy / r;
      supH[base + k] = cx * dx + cy * dy + r;
    }
  }
}

function depthAt(x, y, skipMask) {
  let best = -1e9;
  for (let i = 0; i < primCount; i++) {
    if ((skipMask >> primPart[i]) & 1) continue;
    const dx = x - primX[i];
    const dy = y - primY[i];
    if (dx * dx + dy * dy > primBoundSq[i]) continue;
    const inside = 1 - (dx * dx * invXX[i] + 2 * dx * dy * invXY[i] + dy * dy * invYY[i]);
    if (inside <= 0) continue;
    const z = primDepth[i] + depthGX[i] * dx + depthGY[i] * dy + sqrt(inside * depthVar[i]);
    if (z > best) best = z;
  }
  return best;
}

// Soft layered ground shadow
function drawShadow(ctx, pose, hiRes) {
  const alpha = clamp(pose.shadow.alpha, 0, 1) * 0.16;
  if (alpha <= 0.002) return;
  const sc = pose.shadow.scale == null ? 1 : pose.shadow.scale;
  const layers = hiRes ? 11 : 8;
  const rx = pose.root.x, rz = pose.root.z;
  const step = 4;

  ctx.save();
  ctx.transform(1, 0, 0, SE, 0, 0);
  for (let i = 0; i < primCount; i++) {
    const base = i * SUP_N;
    const cx = rx + (shCenterX[i] - rx) * sc;
    const cz = rz + (shCenterZ[i] - rz) * sc;
    const xx = shXX[i] * sc * sc;
    const xz = shXZ[i] * sc * sc;
    const zz = shZZ[i] * sc * sc;
    for (let k = 0; k < SUP_N; k += step) {
      const dx = cosTable[k], dz = sinTable[k];
      const ux = xx * dx + xz * dz;
      const uz = xz * dx + zz * dz;
      const r = sqrt(ux * dx + uz * dz);
      supX[base + k] = cx + ux / r;
      supY[base + k] = cz + uz / r;
      supH[base + k] = cx * dx + cz * dz + r;
      supScratch[base + k] = r * 0.95;
    }
  }
  ctx.fillStyle = `rgba(${COLORS.shadow},${(1 - Math.pow(1 - alpha, 1 / layers)).toFixed(5)})`;
  for (let l = 0; l < layers; l++) {
    const blur = mix(-4.5, 4.5, l / (layers - 1));
    ctx.beginPath();
    for (const grp of groups) {
      const stride = grp.part >= PART_EARL && grp.b > grp.a ? grp.b - grp.a : grp.a === grp.b ? 1 : grp.part === PART_TAIL ? 2 : 1;
      const end = max(grp.b, grp.a + 1);
      for (let i = grp.a; i < end; i += stride) {
        const j = min(i + stride, grp.b);
        const bi = i * SUP_N, bj = j * SUP_N;
        const ei = blur * (0.55 + max(0, primWorldY[i]) / 38);
        const ej = blur * (0.55 + max(0, primWorldY[j]) / 38);
        if (ei < -shMinR[i] && ej < -shMinR[j]) continue;
        for (let k = 0; k < SUP_N; k += step) {
          const dx = cosTable[k], dz = sinTable[k];
          const hi = supH[bi + k], hj = supH[bj + k];
          const oi = max(ei, -supScratch[bi + k]);
          const oj = max(ej, -supScratch[bj + k]);
          const useI = hi + oi >= hj + oj;
          const slot = (useI ? bi : bj) + k;
          const off = useI ? oi : oj;
          const px = supX[slot] + dx * off;
          const py = supY[slot] + dz * off;
          if (k) ctx.lineTo(px, py);
          else ctx.moveTo(px, py);
        }
        ctx.closePath();
      }
    }
    ctx.fill();
  }
  ctx.restore();
}

// 2D Signed Distance Field grid & Marching Squares contour extractor
const PAD = 7, FAR = 30;
let gridW = 0, gridH = 0, gridX0 = 0, gridY0 = 0, cell = 1, gridCap = 0;
let partFields = [], mergedField = null, sharpField = null, blurTmp = null, edgeNext = null;

function allocGrid(renderScale) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let i = 0; i < primCount; i++) {
    const rx = sqrt(covXX[i]);
    const ry = sqrt(covYY[i]);
    x0 = min(x0, primX[i] - rx);
    x1 = max(x1, primX[i] + rx);
    y0 = min(y0, primY[i] - ry);
    y1 = max(y1, primY[i] + ry);
  }
  cell = renderScale > 3 ? 0.55 : clamp(3.2 / renderScale, 1, 1.25);
  gridX0 = Math.floor((x0 - PAD) / cell) * cell;
  gridY0 = Math.floor((y0 - PAD) / cell) * cell;
  gridW = Math.ceil((x1 + PAD - gridX0) / cell) + 1;
  gridH = Math.ceil((y1 + PAD - gridY0) / cell) + 1;
  const total = gridW * gridH;
  if (total > gridCap) {
    gridCap = Math.ceil(total * 1.3);
    partFields = Array.from({ length: 9 }, () => new Float32Array(gridCap));
    mergedField = new Float32Array(gridCap);
    sharpField = new Float32Array(gridCap);
    blurTmp = new Float32Array(gridCap);
    edgeNext = new Int32Array(gridCap * 2);
  }
}

function rasterizeCapsule(field, a, b, step, smoothK, shrink = 0) {
  const ba = a * SUP_N, bb = b * SUP_N;
  const h = supScratch;
  const oct = SUP_N / 8;
  for (let k = 0; k < SUP_N; k += step) h[k] = max(supH[ba + k], supH[bb + k]) - shrink;
  const ix0 = max(0, Math.floor((-h[SUP_N / 2] - PAD - gridX0) / cell));
  const ix1 = min(gridW - 1, Math.ceil((h[0] + PAD - gridX0) / cell));
  const iy0 = max(0, Math.floor((-h[(SUP_N * 3) / 4] - PAD - gridY0) / cell));
  const iy1 = min(gridH - 1, Math.ceil((h[SUP_N / 4] + PAD - gridY0) / cell));
  const h0 = h[0], h1 = h[oct], h2 = h[2 * oct], h3 = h[3 * oct], h4 = h[4 * oct], h5 = h[5 * oct], h6 = h[6 * oct], h7 = h[7 * oct];
  const mx = (primX[a] + primX[b]) / 2;
  const my = (primY[a] + primY[b]) / 2;
  const boundR = max(sqrt(max(covXX[a], covYY[a]) + abs(covXY[a])), sqrt(max(covXX[b], covYY[b]) + abs(covXY[b]))) + hypot(primX[a] - primX[b], primY[a] - primY[b]) / 2 - shrink;

  for (let iy = iy0; iy <= iy1; iy++) {
    const py = gridY0 + iy * cell;
    const dy2 = (py - my) * (py - my);
    for (let ix = ix0; ix <= ix1; ix++) {
      const px = gridX0 + ix * cell;
      const idx = iy * gridW + ix;
      const prev = field[idx];
      if (prev < -7) continue;
      const lim = boundR + (prev + smoothK < PAD ? prev + smoothK : PAD);
      if (lim < 0 || (px - mx) * (px - mx) + dy2 > lim * lim) continue;
      const diagA = (px + py) * Math.SQRT1_2;
      const diagB = (py - px) * Math.SQRT1_2;
      let dist = px - h0, bestK = 0, cand = diagA - h1;
      if (cand > dist) { dist = cand; bestK = oct; }
      cand = py - h2; if (cand > dist) { dist = cand; bestK = 2 * oct; }
      cand = diagB - h3; if (cand > dist) { dist = cand; bestK = 3 * oct; }
      cand = -px - h4; if (cand > dist) { dist = cand; bestK = 4 * oct; }
      cand = -diagA - h5; if (cand > dist) { dist = cand; bestK = 5 * oct; }
      cand = -py - h6; if (cand > dist) { dist = cand; bestK = 6 * oct; }
      cand = -diagB - h7; if (cand > dist) { dist = cand; bestK = 7 * oct; }
      if (dist > prev + smoothK || dist > PAD) continue;

      let k = bestK + step;
      if (k === SUP_N) k = 0;
      let nextVal = px * cosTable[k] + py * sinTable[k] - h[k];
      k = bestK ? bestK - step : SUP_N - step;
      let prevVal = px * cosTable[k] + py * sinTable[k] - h[k];
      if (nextVal > dist) {
        do {
          prevVal = dist;
          dist = nextVal;
          bestK = bestK + step === SUP_N ? 0 : bestK + step;
          k = bestK + step === SUP_N ? 0 : bestK + step;
          nextVal = px * cosTable[k] + py * sinTable[k] - h[k];
        } while (nextVal > dist);
      } else {
        while (prevVal > dist) {
          nextVal = dist;
          dist = prevVal;
          bestK = bestK ? bestK - step : SUP_N - step;
          k = bestK ? bestK - step : SUP_N - step;
          prevVal = px * cosTable[k] + py * sinTable[k] - h[k];
        }
      }
      const denom = 2 * dist - prevVal - nextVal;
      if (denom > 1e-6) dist += ((nextVal - prevVal) * (nextVal - prevVal)) / (8 * denom);
      if (smoothK) {
        const s = max(smoothK - abs(dist - prev), 0) / smoothK;
        field[idx] = min(dist, prev) - (s * s * smoothK) / 4;
      } else if (dist < prev) {
        field[idx] = dist;
      }
    }
  }
}

function blurField(field, passes, box) {
  for (; passes > 0; passes--) {
    const [x0, y0, x1, y1] = box || [0, 0, gridW - 1, gridH - 1];
    for (let y = y0; y <= y1; y++) {
      const a = y * gridW + x0, b = y * gridW + x1;
      blurTmp[a] = field[a];
      blurTmp[b] = field[b];
      for (let i = a + 1; i < b; i++) blurTmp[i] = (field[i - 1] + 2 * field[i] + field[i + 1]) * 0.25;
    }
    for (let y = y0 + 1; y < y1; y++) {
      for (let i = y * gridW + x0, b = y * gridW + x1; i <= b; i++) {
        field[i] = (blurTmp[i - gridW] + 2 * blurTmp[i] + blurTmp[i + gridW]) * 0.25;
      }
    }
  }
}

function traceContours(field, iso, smoothPasses, box) {
  const total = gridW * gridH;
  const loops = [];
  edgeNext.fill(-1, 0, total * 2);
  const [x0, y0, x1, y1] = box || [0, 0, gridW - 1, gridH - 1];

  for (let y = y0; y < y1; y++) {
    for (let i = y * gridW + x0, end = y * gridW + x1; i < end; i++) {
      const mask = (field[i] < iso ? 1 : 0) | (field[i + 1] < iso ? 2 : 0) | (field[i + gridW + 1] < iso ? 4 : 0) | (field[i + gridW] < iso ? 8 : 0);
      if (mask === 0 || mask === 15) continue;
      const top = i * 2, right = (i + 1) * 2 + 1, bottom = (i + gridW) * 2, left = i * 2 + 1;
      switch (mask) {
        case 1: edgeNext[left] = top; break;
        case 2: edgeNext[top] = right; break;
        case 3: edgeNext[left] = right; break;
        case 4: edgeNext[right] = bottom; break;
        case 6: edgeNext[top] = bottom; break;
        case 7: edgeNext[left] = bottom; break;
        case 8: edgeNext[bottom] = left; break;
        case 9: edgeNext[bottom] = top; break;
        case 11: edgeNext[bottom] = right; break;
        case 12: edgeNext[right] = left; break;
        case 13: edgeNext[right] = top; break;
        case 14: edgeNext[top] = left; break;
        case 5: edgeNext[left] = top; edgeNext[right] = bottom; break;
        case 10: edgeNext[top] = right; edgeNext[bottom] = left; break;
      }
    }
  }

  for (let e = y0 * gridW * 2, limit = min(total, (y1 + 1) * gridW) * 2; e < limit; e++) {
    if (edgeNext[e] < 0) continue;
    let pts = [];
    for (let cur = e; cur >= 0 && edgeNext[cur] >= 0;) {
      const cellIdx = cur >> 1;
      const vertical = cur & 1;
      const v0 = field[cellIdx];
      const v1 = field[vertical ? cellIdx + gridW : cellIdx + 1];
      const frac = clamp((iso - v0) / (v1 - v0), 0, 1);
      const cx = cellIdx % gridW;
      const cy = (cellIdx - cx) / gridW;
      pts.push(gridX0 + (cx + (vertical ? 0 : frac)) * cell, gridY0 + (cy + (vertical ? frac : 0)) * cell);
      const nxt = edgeNext[cur];
      edgeNext[cur] = -1;
      cur = nxt;
    }
    if (pts.length < 12) continue;
    for (let pass = 0; pass < smoothPasses; pass++) {
      const n = pts.length;
      const next = new Array(n);
      for (let i = 0; i < n; i++) next[i] = (pts[(i - 2 + n) % n] + 2 * pts[i] + pts[(i + 2) % n]) / 4;
      pts = next;
    }
    loops.push(pts);
  }
  return loops;
}

function strokeLoopPaths(ctx, loops) {
  ctx.beginPath();
  for (const pts of loops) {
    const n = pts.length;
    ctx.moveTo((pts[n - 2] + pts[0]) / 2, (pts[n - 1] + pts[1]) / 2);
    for (let i = 0; i < n; i += 2) {
      const nxt = (i + 2) % n;
      ctx.quadraticCurveTo(pts[i], pts[i + 1], (pts[i] + pts[nxt]) / 2, (pts[i + 1] + pts[nxt + 1]) / 2);
    }
    ctx.closePath();
  }
}

function partBounds(part) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let i = 0; i < primCount; i++) {
    if (primPart[i] === part || (part >= PART_EARL && primPart[i] === PART_SKULL)) {
      const pad = primMeanR[i] * 1.5 + 4;
      x0 = min(x0, primX[i] - pad);
      x1 = max(x1, primX[i] + pad);
      y0 = min(y0, primY[i] - pad);
      y1 = max(y1, primY[i] + pad);
    }
  }
  return [
    max(0, Math.floor((x0 - gridX0) / cell)),
    max(0, Math.floor((y0 - gridY0) / cell)),
    min(gridW - 1, Math.ceil((x1 - gridX0) / cell)),
    min(gridH - 1, Math.ceil((y1 - gridY0) / cell)),
  ];
}

function composeSilhouette(renderScale, step, skel, pose) {
  allocGrid(renderScale);
  const total = gridW * gridH;
  const touched = [];
  for (const grp of groups) {
    const field = partFields[grp.part];
    if (!touched[grp.part]) {
      touched[grp.part] = true;
      field.fill(FAR, 0, total);
    }
    const end = max(grp.b, grp.a + 1);
    const isLeg = grp.rim === 1 && grp.part !== PART_TAIL;
    for (let i = grp.a; i < end; i++) {
      rasterizeCapsule(field, i, min(i + 1, grp.b), step, isLeg && i === end - 1 ? 2.5 : 0);
    }
  }

  // Tuck legs smoothly into body when sitting or lying low
  const floorY = pose.root.y;
  const up = skel._.up;
  const lowBody = (1 - smooth(skel.pelvis.y - floorY, 17, 24)) * (1 - smooth(abs(pose.root.roll), 0.2, 0.6));
  if (lowBody > 0.02) {
    const paws = groups.filter(g => g.rim === 1 && g.part !== PART_TAIL).map(g => ({ i: g.b, up: max(0, primWorldY[g.b] - floorY - 5) }));
    for (let i = 0; i < 4; i++) {
      for (let j = i + 1; j < 4; j++) {
        rasterizeCapsule(partFields[PART_BODY], paws[i].i, paws[j].i, step, 0, 14 * (1 - lowBody) + 1.2 * max(paws[i].up, paws[j].up));
      }
      if (i < 2 && up > 0.05) {
        rasterizeCapsule(partFields[PART_BODY], skel._.chestAt, paws[i].i, step, 0, 14 * (1 - lowBody * up) + 1.2 * paws[i].up);
      }
    }
  }

  const legBlend = 0.5 + 4.5 * (1 - lowBody);
  const bodyF = partFields[PART_BODY];
  const smin = (a, b, k) => {
    const h = k - abs(a - b);
    return (a < b ? a : b) - (h > 0 ? (h * h) / k / 4 : 0);
  };
  const blurCount = r => Math.round((2 * r * r) / (cell * cell));
  for (let p = 1; p <= 4; p++) {
    if (touched[p]) blurField(partFields[p], blurCount(1.1), partBounds(p));
  }

  const skullF = partFields[PART_SKULL];
  const earLF = partFields[PART_EARL];
  const earRF = partFields[PART_EARR];
  const tailF = partFields[PART_TAIL];
  for (let i = 0; i < total; i++) {
    const bVal = bodyF[i];
    let v = smin(bVal, skullF[i], 4);
    for (let p = 1; p <= 4; p++) {
      const lv = smin(bVal, partFields[p][i], legBlend);
      if (lv < v) v = lv;
    }
    mergedField[i] = min(v, smin(skullF[i], min(earLF[i], earRF[i]), species.earMelt));
  }
  sharpField.set(mergedField.subarray(0, total));
  blurField(mergedField, blurCount(1.7));

  // Preserve crisp ear tips while melting torso & tail
  const earLTip = project(skel.earL.tip);
  const earRTip = project(skel.earR.tip);
  for (let y = 0, idx = 0; y < gridH; y++) {
    for (let x = 0; x < gridW; x++, idx++) {
      const px = gridX0 + x * cell;
      const py = gridY0 + y * cell;
      const dL = (px - earLTip.x) ** 2 + (py - earLTip.y) ** 2;
      const dR = (px - earRTip.x) ** 2 + (py - earRTip.y) ** 2;
      const dMin = dL < dR ? dL : dR;
      if (dMin < 144) mergedField[idx] = mix(sharpField[idx], mergedField[idx], smooth(sqrt(dMin), 4, 12));
      mergedField[idx] = smin(mergedField[idx], tailF[idx], 5);
    }
  }
  blurField(mergedField, 1);
}

// Depth-tested interior rim highlight between overlapping body parts
function drawRimHighlights(ctx, renderScale, skel) {
  const rimWidth = max(0.85, 1 / renderScale);
  ctx.fillStyle = coat.rim;
  ctx.beginPath();
  for (const grp of groups) {
    if (!grp.rim) continue;
    const mode = grp.rim;
    const selfMask = 1 << grp.part;
    const ignoreMask = mode === 1 ? selfMask : mode === 2 ? selfMask | (1 << PART_EARL) | (1 << PART_EARR) : selfMask | (1 << PART_SKULL);
    const zLo = mode === 3 ? 5 : mode === 2 ? 0.8 : 0.6;
    const zHi = mode === 3 ? 14 : mode === 2 ? 5 : 3.6;
    const earTip = mode === 3 ? project((grp.part === PART_EARL ? skel.earL : skel.earR).tip) : null;

    for (const loop of traceContours(partFields[grp.part], 0, 3, partBounds(grp.part))) {
      const n = loop.length / 2;
      let weight = new Float32Array(n);
      const nx = new Float32Array(n);
      const ny = new Float32Array(n);
      let any = false;
      for (let i = 0; i < n; i++) {
        const i0 = (i - 2 + n) % n, i1 = (i + 2) % n;
        const dx = loop[i1 * 2] - loop[i0 * 2];
        const dy = loop[i1 * 2 + 1] - loop[i0 * 2 + 1];
        const d = hypot(dx, dy) || 1;
        nx[i] = dy / d;
        ny[i] = -dx / d;
        const px = loop[i * 2], py = loop[i * 2 + 1];
        let zSum = 0, wSum = 0;
        for (let k = grp.a; k <= grp.b; k++) {
          const rx = px - primX[k], ry = py - primY[k];
          const gap = sqrt(rx * rx + ry * ry) - primMeanR[k];
          if (gap > 12) continue;
          const wt = gap > 0 ? Math.exp(-gap / 1.5) : 1;
          zSum += wt * (primDepth[k] + depthGX[k] * rx + depthGY[k] * ry);
          wSum += wt;
        }
        if (wSum < 1e-9) continue;
        zSum /= wSum;
        const behindZ = depthAt(px + nx[i] * 0.6, py + ny[i] * 0.6, ignoreMask);
        const insideSil = -mergedField[clamp(Math.round((py - gridY0) / cell), 0, gridH - 1) * gridW + clamp(Math.round((px - gridX0) / cell), 0, gridW - 1)];
        if (behindZ > -1e8 && behindZ < zSum + 0.4) {
          weight[i] = smooth(zSum - behindZ, zLo, zHi) * smooth(insideSil, 0.8, 2.6) * (earTip ? 1 - smooth(hypot(px - earTip.x, py - earTip.y), 7, 15) : 1);
          if (weight[i] > 0) any = true;
        }
      }
      if (!any) continue;
      const rad = max(1, Math.round(2.6 / cell));
      const morph = fn => {
        const out = new Float32Array(n);
        for (let i = 0; i < n; i++) {
          let v = weight[i];
          for (let j = -rad; j <= rad; j++) v = fn(v, weight[(i + j + n) % n]);
          out[i] = v;
        }
        weight = out;
      };
      morph(max); morph(min); morph(min); morph(max);
      for (let pass = 0; pass < 2; pass++) {
        const out = new Float32Array(n);
        for (let i = 0; i < n; i++) {
          let sum = 0;
          for (let j = -rad; j <= rad; j++) sum += weight[(i + j + n) % n];
          out[i] = sum / (2 * rad + 1);
        }
        weight = out;
      }
      let start = 0;
      while (start < n && weight[start] > 0.04) start++;
      if (start === n) start = 0;
      for (let i = 0; i < n;) {
        if (weight[(start + i) % n] <= 0.04) { i++; continue; }
        let end = i, arcLen = 0, peak = 0;
        while (end < n && weight[(start + end) % n] > 0.04) {
          const a = (start + end) % n, b = (a + 1) % n;
          arcLen += hypot(loop[b * 2] - loop[a * 2], loop[b * 2 + 1] - loop[a * 2 + 1]);
          peak = max(peak, weight[a]);
          end++;
        }
        if (arcLen > 9 && peak > 0.45) {
          for (let k = i; k < end; k++) {
            const idx = (start + k) % n;
            if (k === i) ctx.moveTo(loop[idx * 2], loop[idx * 2 + 1]);
            else ctx.lineTo(loop[idx * 2], loop[idx * 2 + 1]);
          }
          for (let k = end - 1; k >= i; k--) {
            const idx = (start + k) % n;
            const w = weight[idx] * rimWidth;
            ctx.lineTo(loop[idx * 2] - nx[idx] * w, loop[idx * 2 + 1] - ny[idx] * w);
          }
          ctx.closePath();
        }
        i = end;
      }
    }
  }
  ctx.fill();
}

// 3D surface stripe ribbon painter (used for orange tabby coat)
function drawRibbon(ctx, sampleFn, halfW, steps, depthBias, taper = 1) {
  let run = [];
  let cutStart = false;
  const evalPt = u => {
    const s = sampleFn(u);
    const q = project(s.p);
    const no = s.n.y * SE + s.n.z * CE < -0.12 ? 1 : depthAt(q.x, q.y, 0) > q.depth + depthBias ? 2 : 0;
    return { k: u, s, q, no };
  };
  const bisect = (good, bad) => {
    let g = good, b = bad;
    for (let i = 0; i < 4; i++) {
      const m = evalPt((g.k + b.k) / 2);
      if (m.no) b = m; else g = m;
    }
    return { p: g, cut: b.no === 2 };
  };
  const flush = cutEnd => {
    const n = run.length;
    if (n < 2) { run = []; return; }
    const dist = [0];
    for (let i = 1; i < n; i++) dist.push(dist[i - 1] + hypot(run[i].q.x - run[i - 1].q.x, run[i].q.y - run[i - 1].q.y));
    const total = dist[n - 1];
    const vis = smooth(total, halfW * 1.4, halfW * 4);
    const edgeFade = halfW * 4;
    if (vis > 0.05) {
      const left = [], right = [];
      run.forEach((pt, idx) => {
        let w = halfW * vis * (taper ? Math.pow(max(0, 1 - pt.k * pt.k), 0.6) : 1);
        if (taper && cutStart) w *= sqrt(min(1, dist[idx] / edgeFade));
        if (taper && cutEnd) w *= sqrt(min(1, (total - dist[idx]) / edgeFade));
        left.push(project(add(pt.s.p, pt.s.t, w)));
        right.push(project(add(pt.s.p, pt.s.t, -w)));
      });
      const trace = arr => {
        for (let i = 1; i < n; i++) ctx.quadraticCurveTo(arr[i - 1].x, arr[i - 1].y, (arr[i - 1].x + arr[i].x) / 2, (arr[i - 1].y + arr[i].y) / 2);
        ctx.lineTo(arr[n - 1].x, arr[n - 1].y);
      };
      ctx.moveTo(left[0].x, left[0].y);
      trace(left);
      right.reverse();
      ctx.lineTo(right[0].x, right[0].y);
      trace(right);
      ctx.closePath();
    }
    run = [];
  };
  let prev = null;
  for (let i = 0; i <= steps; i++) {
    const cur = evalPt((i / steps) * 2 - 1);
    if (cur.no) {
      if (prev && !prev.no) {
        const edge = bisect(prev, cur);
        if (edge.p !== prev) run.push(edge.p);
        flush(edge.cut);
      }
    } else {
      if (prev && prev.no) {
        const edge = bisect(cur, prev);
        cutStart = edge.cut;
        if (edge.p !== cur) run.push(edge.p);
      } else if (!prev) {
        cutStart = false;
      }
      run.push(cur);
    }
    prev = cur;
  }
  flush(false);
}

function drawTabbyStripes(ctx, skel, pose, hiRes) {
  const meta = skel._;
  const frame = meta.F;
  const steps = hiRes ? 28 : 16;
  ctx.fillStyle = coat.stripe;
  ctx.beginPath();

  const ringSampler = (center, tangent, upHint, rad, arc) => {
    const u = nrm(add(upHint, tangent, -dot(upHint, tangent)), V(0, 1, 0));
    const v = cross(tangent, u);
    return s => {
      const ang = s * arc;
      const normal = add(V(u.x * cos(ang), u.y * cos(ang), u.z * cos(ang)), v, sin(ang));
      return { p: add(center, normal, rad), n: normal, t: tangent };
    };
  };
  const bezTangent = (a, b, c, t) => nrm(sub(bez(a, b, c, min(1, t + 0.05)), bez(a, b, c, max(0, t - 0.05))), V(0, 0, 1));
  const up = meta.up;
  const bulk = clamp(Math.pow(28 / max(meta.sl, 8), 0.25), 0.93, 1.13);
  const rP = mix(14.8, 19, up) * bulk;
  const rM = mix(14.4, 19, up) * bulk;
  const rC = mix(14.6, 16.4, up) * bulk;

  [[-0.02, 1.5, 1.9], [0.24, 1.95, 2.1], [0.49, 1.5, 2.1], [0.74, 1.95, 2.1], [0.98, 1.45, 1.9]].forEach(([t, arc, w]) => {
    const center = bez(skel.pelvis, meta.mid, skel.chest, t);
    const rad = (1 - t) * (1 - t) * rP + 2 * t * (1 - t) * rM + t * t * rC;
    drawRibbon(ctx, ringSampler(center, bezTangent(skel.pelvis, meta.mid, skel.chest, clamp(t, 0, 1)), meta.back, rad, arc), w, steps, 4);
  });

  for (const name of ['legFL', 'legFR', 'legBL', 'legBR']) {
    const leg = skel[name];
    const top = lerpV(leg.hip, leg._front ? skel.chest : skel.pelvis, 0.22);
    const outDir = frame.dir(V(leg._side, 0, 0.35));
    const ctl = V(leg.knee.x * 1.7 - (leg.hip.x + leg.paw.x) * 0.35, leg.knee.y * 1.7 - (leg.hip.y + leg.paw.y) * 0.35, leg.knee.z * 1.7 - (leg.hip.z + leg.paw.z) * 0.35);
    const r0 = leg._front ? 7.4 : mix(8.6, 12, up);
    const r1 = leg._front ? 6.4 : mix(7.2, 9.5, up);
    for (const t of [0.56, 0.86]) {
      const rad = (1 - t) * (1 - t) * r0 + 2 * t * (1 - t) * r1 + t * t * 5.1;
      drawRibbon(ctx, ringSampler(bez(top, ctl, leg.paw, t), bezTangent(top, ctl, leg.paw, t), outDir, rad, 1.35), 1.35, 10, 2.5);
    }
  }

  const tail = skel.tail, tn = dim.tailN;
  for (const pos of [2.5, 4.7, 6.9, 9.1]) {
    const idx = Math.floor(pos);
    const pt = lerpV(tail[idx], tail[idx + 1], pos - idx);
    const tan = nrm(sub(tail[idx + 1], tail[idx]), V(0, 1, 0));
    drawRibbon(ctx, ringSampler(pt, tan, V(0, SE, CE), meta.tr(pos), 1.75), 1.25, 10, 2, 0);
  }
  ctx.fill();

  const tip = project(tail[tn]);
  if (depthAt(tip.x, tip.y, 1 << PART_TAIL) < tip.depth + 1) {
    ctx.beginPath();
    for (const pos of [10.9, 11.4, 12]) {
      const idx = min(tn - 1, Math.floor(pos));
      const p = project(lerpV(tail[idx], tail[idx + 1], pos - idx));
      ctx.moveTo(p.x + 3.2, p.y);
      ctx.arc(p.x, p.y, meta.tr(pos) + 0.9, 0, TAU);
    }
    ctx.fill();
  }

  // Head forehead & cheek stripes
  const sk = dim.skull, hp = meta.hp, ha = skel.headAxes;
  const axes = [nrm(ha.x), nrm(ha.y), nrm(ha.z)];
  const skullPt = (az, el) => {
    const x = sk[0] * sin(az);
    const y = sk[1] * cos(az) * sin(el);
    const z = sk[2] * cos(az) * cos(el);
    const nx = x / sk[0] ** 2, ny = y / sk[1] ** 2, nz = z / sk[2] ** 2;
    return { p: hp(x, y, z), n: nrm(add(add(V(axes[0].x * nx, axes[0].y * nx, axes[0].z * nx), axes[1], ny), axes[2], nz)) };
  };
  const headStripe = (a0, e0, a1, e1, w, n) => drawRibbon(ctx, s => {
    const u = (s + 1) / 2;
    const p0 = skullPt(mix(a0, a1, u), mix(e0, e1, u));
    const p1 = skullPt(mix(a0, a1, u + 0.03), mix(e0, e1, u + 0.03));
    return { p: p0.p, n: p0.n, t: nrm(cross(sub(p1.p, p0.p), p0.n)) };
  }, w, n, 1.2);

  const showForehead = 1 - clamp(pose.spinner.alpha || 0, 0, 1);
  const prevAlpha = ctx.globalAlpha;
  ctx.beginPath();
  for (const s of [1, -1]) {
    headStripe(s * 0.98, 0.02, s * 1.5, -0.25, 1.25, 8);
    headStripe(s * 0.94, -0.42, s * 1.42, -0.95, 1.2, 8);
    headStripe(s * 0.36, 1.85, s * 0.42, 2.75, 1.5, 10);
  }
  headStripe(0, 1.75, 0, 2.95, 1.7, 12);
  ctx.fill();
  if (showForehead > 0.01) {
    ctx.globalAlpha = prevAlpha * showForehead;
    ctx.beginPath();
    headStripe(0, 0.62, 0, 1.6, 1.7, 12);
    for (const s of [1, -1]) headStripe(s * 0.27, 0.68, s * 0.3, 1.5, 1.5, 12);
    ctx.fill();
    ctx.globalAlpha = prevAlpha;
  }
}

// Curved skull decal projector (eyes, mouth, loading spinner, animal noses)
function makeDecal(skel, az, el, depthTol = 0.3) {
  const sk = dim.skull, hp = skel._.hp, ha = skel.headAxes;
  const dx = sin(az) * cos(el), dy = sin(el), dz = cos(az) * cos(el);
  const inv = 1 / sqrt((dx / sk[0]) ** 2 + (dy / sk[1]) ** 2 + (dz / sk[2]) ** 2);
  const cx = dx * inv, cy = dy * inv, cz = dz * inv;
  const norm = nrm(V(cx / sk[0] ** 2, cy / sk[1] ** 2, cz / sk[2] ** 2));
  const right = nrm(V(norm.z, 0, -norm.x), V(1, 0, 0));
  const up = cross(norm, right);

  return (u, v) => {
    let x = cx + right.x * u + up.x * v;
    let y = cy + right.y * u + up.y * v;
    let z = cz + right.z * u + up.z * v;
    const s = 1 / sqrt((x / sk[0]) ** 2 + (y / sk[1]) ** 2 + (z / sk[2]) ** 2);
    x *= s; y *= s; z *= s;
    const gx = x / sk[0] ** 2, gy = y / sk[1] ** 2, gz = z / sk[2] ** 2;
    const gl = hypot(gx, gy, gz);
    const wy = ha.x.y * gx + ha.y.y * gy + ha.z.y * gz;
    const wz = ha.x.z * gx + ha.y.z * gy + ha.z.z * gz;
    const wp = hp(x, y, z);
    const facing = (wy * SE + wz * CE) / gl / species.head;
    const sx = wp.x, sy = wp.z * SE - wp.y * CE, sd = wp.z * CE + wp.y * SE;
    return { u: sx, v: sy, f: facing, ok: facing > 0.06 && depthAt(sx, sy, 1 << PART_SKULL) < sd + depthTol };
  };
}

function strokeDecal(ctx, pts, closed, width, minW) {
  const n = pts.length;
  let fSum = 0, vis = 0;
  for (const p of pts) if (p.ok) { fSum += p.f; vis++; }
  if (vis < 2) return;
  ctx.lineWidth = max(minW, width * (0.45 + 0.55 * clamp((fSum / vis) * 1.15, 0, 1)));
  ctx.beginPath();
  if (closed && vis === n) {
    pts.forEach((p, i) => (i ? ctx.lineTo(p.u, p.v) : ctx.moveTo(p.u, p.v)));
    ctx.closePath();
  } else {
    let start = 0;
    if (closed) while (pts[start].ok) start++;
    let pen = false;
    for (let i = 0; i < n; i++) {
      const p = pts[(start + i) % n];
      if (p.ok) {
        if (pen) ctx.lineTo(p.u, p.v); else ctx.moveTo(p.u, p.v);
        pen = true;
      } else {
        pen = false;
      }
    }
  }
  ctx.stroke();
}

function drawFace(ctx, skel, pose, renderScale, hiRes) {
  const eyes = pose.eyes;
  const minW = 0.95 / renderScale;
  if (species.faceUnder) {
    ctx.save();
    species.faceUnder(ctx, skel, pose, helpers, { hi: hiRes, minW, coat });
    ctx.restore();
  }
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const baseAlpha = ctx.globalAlpha;
  const open = clamp(eyes.open, 0, 1.25);
  const happy = clamp(eyes.happy || 0, 0, 1);
  const dizzy = clamp(eyes.dizzy || 0, 0, 1);

  if (species.eyes) {
    for (const side of [1, -1]) {
      const map = makeDecal(skel, side * dim.eyeAz + clamp(eyes.lookX || 0, -1, 1) * 0.09, dim.eyeEl + clamp(eyes.lookY || 0, -1, 1) * 0.09);
      const vis = smooth(map(0, 0).f, 0.08, 0.26);
      if (vis <= 0) continue;
      ctx.globalAlpha = baseAlpha * vis;
      const pts = [];
      const shut = max(happy, 1 - smooth(open, 0.3, 0.55));
      ctx.strokeStyle = dizzy > 0.5 || shut > 0.5 ? coat.lid : coat.eye;

      if (dizzy > 0.5) {
        const steps = hiRes ? 44 : 30;
        const spin = (eyes.phase || 0) * side;
        const rad = dim.eyeR + 0.5;
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const a = t * TAU * 2.15 + spin;
          const r = rad * (0.06 + 0.94 * t);
          pts.push(map(cos(a) * r * side, sin(a) * r));
        }
        strokeDecal(ctx, pts, false, dim.eyeW * 0.92, minW);
        continue;
      }

      const eyeR = dim.eyeR * mix(1, 0.75, dizzy * 2);
      const steps = hiRes ? 40 : 26;
      const clampedOpen = min(open, 1);
      let topLid = clampedOpen > 0.12 ? mix(0.3, 1, (clampedOpen - 0.12) / 0.88) : mix(-0.5, 0.3, clampedOpen / 0.12);
      let botLid = mix(-0.5, -1, min(1, clampedOpen / 0.3));
      const slant = 0.16 * smooth(clampedOpen, 0, 0.3) * (1 - smooth(clampedOpen, 0.45, 0.95)) * (1 - happy) * side;
      if (open > 1) { topLid = open; botLid = -open; }
      topLid = mix(topLid, 0.62, happy);
      botLid = mix(botLid, 0.62, happy);
      const yShift = mix(mix(1.2, 0, clampedOpen), -2, happy);
      const xStretch = mix(1, 1.04, max(happy, 1 - clampedOpen));

      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * TAU;
        const sa = sin(a);
        pts.push(map(cos(a) * eyeR * xStretch, yShift + eyeR * ((sa > 0 ? topLid * sa : -botLid * sa) - (sa > 0 ? slant * cos(a) * sa : 0))));
      }
      if (coat.pupil && shut <= 0.5) {
        const visPts = pts.filter(p => p.ok);
        if (visPts.length > 5) {
          ctx.fillStyle = coat.pupil;
          ctx.beginPath();
          visPts.forEach((p, i) => (i ? ctx.lineTo(p.u, p.v) : ctx.moveTo(p.u, p.v)));
          ctx.closePath();
          ctx.fill();
        }
      }
      strokeDecal(ctx, pts, true, dim.eyeW * mix(1, 1.12, happy), minW);
    }
  }
  ctx.globalAlpha = baseAlpha;

  const mouthOpen = clamp((pose.mouth && pose.mouth.open) || 0, 0, 1.15);
  if (species.face) {
    ctx.save();
    species.face(ctx, skel, pose, helpers, { hi: hiRes, minW, coat });
    ctx.restore();
  }
  if (species.mouth && mouthOpen > 0.03) {
    const map = makeDecal(skel, 0, -0.3, 0.6);
    const vis = smooth(map(0, 0).f, 0.06, 0.24);
    const mw = mix(2.8, 8, Math.sqrt(min(1, mouthOpen)));
    const mh = 12.5 * mouthOpen;
    const fillShape = (coords, color) => {
      const pts = coords.map(c => map(c[0], c[1])).filter(p => p.ok);
      if (pts.length < 3) return;
      ctx.fillStyle = color;
      ctx.beginPath();
      pts.forEach((p, i) => (i ? ctx.lineTo(p.u, p.v) : ctx.moveTo(p.u, p.v)));
      ctx.closePath();
      ctx.fill();
    };
    const topY = 3.2;
    const lipPt = (a, sc) => {
      const sa = sin(a);
      return [cos(a) * mw * sc * (sa < 0 ? 1 - 0.1 * sa * sa : 1), topY - 1.6 * mouthOpen + sa * (sa > 0 ? 2.2 * mouthOpen : mh) * sc];
    };
    const segs = hiRes ? 36 : 22;
    const angles = Array.from({ length: segs }, (_, i) => (i / segs) * TAU);
    if (vis > 0) {
      ctx.globalAlpha = baseAlpha * vis;
      fillShape(angles.map(a => lipPt(a, 1)), coat.mouth);
      fillShape(angles.map(a => {
        const sa = sin(a);
        return [cos(a) * mw * 0.62, topY - 1.6 * mouthOpen - mh * 0.72 + sa * mh * (sa > 0 ? 0.26 : 0.2)];
      }), '#F2878C');
      if (mouthOpen > 0.35) {
        for (const s of [1, -1]) {
          fillShape([[s * mw * 0.74, topY - 0.5 * mouthOpen], [s * mw * 0.34, topY + 0.3 * mouthOpen], [s * mw * 0.52, topY - 4.2 * mouthOpen]], '#FFFFFF');
        }
      }
      ctx.globalAlpha = baseAlpha;
    }
  }

  // Forehead loading spinner
  const spin = pose.spinner;
  const spinAlpha = clamp(spin.alpha || 0, 0, 1) * smooth(skel.headAxes.z.y * SE + skel.headAxes.z.z * CE, -0.5, -0.15);
  if (spinAlpha > 0.01) {
    const map = makeDecal(skel, 0, dim.spinEl, 5);
    const radius = dim.spinR;
    const halfLen = (dim.spokeL - dim.spokeW) / 2;
    const capR = dim.spokeW / 2;
    const phase = (((spin.phase || 0) % 1) + 1) % 1;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      const sa = sin(a), ca = cos(a);
      const local = (rx, ry) => map(-sa * rx - ca * ry, ca * rx - sa * ry);
      const center = local(radius, 0);
      const vis = center.ok ? smooth(center.f, 0.16, 0.42) : 0;
      if (vis < 0.02) continue;
      const age = (((phase - i / 8) % 1) + 1) % 1;
      const fade = smooth(age, 0.12, 0.98);
      const rgb = [0, 1, 2].map(c => Math.round(mix(coat.spin[0][c], coat.spin[1][c], fade)));
      ctx.fillStyle = `rgba(${rgb},${spinAlpha * vis})`;
      ctx.beginPath();
      for (let k = 0; k < 14; k++) {
        const end = k < 7 ? 1 : -1;
        const capA = ((k % 7) / 6) * PI - PI / 2 + (end < 0 ? PI : 0);
        const pt = local(radius + end * halfLen + cos(capA) * capR, sin(capA) * capR);
        if (k) ctx.lineTo(pt.u, pt.v); else ctx.moveTo(pt.u, pt.v);
      }
      ctx.closePath();
      ctx.fill();
    }
  }
}

// Comic FX helpers (sticker outline, speech bubble letters, stars, Zzz, hearts, purr arcs, paw impacts)
function drawSticker(ctx, tracePath, fill, stroke, strokeW) {
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.strokeStyle = COLORS.sticker;
  ctx.lineWidth = (stroke ? strokeW : 0) + 2.6;
  tracePath();
  ctx.stroke();
  if (fill) { ctx.fillStyle = fill; tracePath(); ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = strokeW; tracePath(); ctx.stroke(); }
}

const LETTERS = {
  M: [10.6, [[0.2, 10.3], [0.9, 0.1], [4.7, 6.6], [8.5, -0.3], [9.5, 10]]],
  E: [6.6, [[6.3, 0.2], [0.5, 0], [0, 9.8], [6.6, 10.1]], [[-0.3, 5.1], [5.3, 4.6]]],
  O: [9.4, [[5.4, -0.2], [1.5, 0.9], [-0.1, 5.2], [1.8, 9.4], [5.2, 10.1], [8.8, 8], [9.3, 4], [7.3, 0.6], [4, 0.1]]],
  W: [12, [[0, -0.2], [2.8, 10.1], [6, 2.6], [8.9, 9.8], [12.1, -0.6]]],
  '!': [1.2, [[0.9, -0.9], [0.4, 6.3]], [[0.1, 9.7], [0.4, 10]]],
};
const LETTER_TILT = [[-7, 0.7], [4, -0.8], [-3, 0.5], [6, -0.3], [9, -0.9]];
const hashNoise = n => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };

function drawInkRibbon(ctx, pts, widthFn) {
  const n = pts.length;
  const left = [], right = [];
  pts.forEach((pt, idx) => {
    const a = pts[max(0, idx - 1)];
    const b = pts[min(n - 1, idx + 1)];
    const d = hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const hw = widthFn(idx / (n - 1)) / 2;
    const nx = (-(b[1] - a[1]) / d) * hw;
    const ny = ((b[0] - a[0]) / d) * hw;
    left.push([pt[0] + nx, pt[1] + ny]);
    right.push([pt[0] - nx, pt[1] - ny]);
  });
  ctx.beginPath();
  left.concat(right.reverse()).forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
  ctx.closePath();
  ctx.fill();
  for (const [p, u] of [[pts[0], 0], [pts[n - 1], 1]]) {
    ctx.beginPath();
    ctx.arc(p[0], p[1], widthFn(u) / 2, 0, TAU);
    ctx.fill();
  }
}

function drawSpeechBubble(ctx, skel, fx, opts, baseAlpha) {
  const loud = fx.loud == null ? 1 : clamp(fx.loud, 0, 1);
  const meow = clamp(fx.meow, 0, 1);
  const word = species.word + (loud > 0.5 ? '!' : '');
  const gap = 3.1;
  const boil = (fx.boil || 0) * 31;
  const sc = mix(0.72, 1, loud) * mix(0.35, 1, meow);
  const textW = [...word].reduce((acc, ch) => acc + LETTERS[ch][0] + gap, -gap);
  const rx = (textW / 2 + 10.5) * sc;
  const ry = 13.6 * sc;
  const head2D = project(skel.head);
  const bias = clamp((skel.headAxes.z.x / species.head) * 1.5, -1, 1);
  let bx = head2D.x + bias * 24;
  let by = head2D.y - 53.5 - 4 * loud - (species.bubble || 0);
  if (opts.view) {
    bx = clamp(bx, opts.view[0] + rx + 5, opts.view[2] - rx - 5);
    by = clamp(by, opts.view[1] + ry + 4.5, opts.view[3]);
  }
  const wobblePt = (cx, cy, wrx, wry, ang, seed, amp) => {
    const ca = cos(ang), sa = sin(ang);
    const mod = 1 + amp * (sin(2 * ang + seed) * 0.5 + sin(3 * ang + seed * 1.7) * 0.35 + sin(5 * ang + seed * 2.3) * 0.18);
    const exp = wrx > 9 * sc ? 0.86 : 1;
    return [cx + Math.sign(ca) * Math.pow(abs(ca), exp) * wrx * mod, cy + Math.sign(sa) * Math.pow(abs(sa), exp) * wry * mod];
  };
  const drawCloud = (cx, cy, wrx, wry, seed, amp, over, lineW) => {
    const ptAt = a => wobblePt(cx, cy, wrx, wry, a, seed, amp);
    const segs = wrx > 9 * sc ? 64 : 24;
    const startA = -2.2;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    for (let i = 0; i < segs; i++) {
      const p = ptAt(startA + (i / segs) * TAU);
      if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]);
    }
    ctx.closePath();
    ctx.fill();
    const outline = [];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const p = ptAt(startA + u * (TAU + over));
      const bump = 1 + amp * 1.5 * (smooth(u, 0.8, 1) - smooth(1 - u, 0.86, 1) * 0.5);
      outline.push([cx + (p[0] - cx) * bump, cy + (p[1] - cy) * bump]);
    }
    if (wrx < 9 * sc) {
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = lineW + 3 * sc;
      ctx.stroke();
    }
    ctx.fillStyle = COLORS.ink;
    drawInkRibbon(ctx, outline, u => lineW * (0.8 + 0.3 * sin(u * 9 + seed) * sin(u * 4 + 1)) * (0.45 + 0.55 * smooth(min(u, 1 - u), 0, 0.09)));
  };

  ctx.globalAlpha = baseAlpha * smooth(meow, 0.05, 0.4);
  ctx.lineJoin = ctx.lineCap = 'round';
  const mouthX = head2D.x + bias * 5;
  const tailX = bx + clamp((mouthX - bx) * 0.55, -rx * 0.62, rx * 0.62);
  const botOff = ry * Math.sqrt(1 - Math.pow((tailX - bx) / rx, 2)) + 1.2 * sc;
  const drift = clamp(mouthX - tailX, -8, 8) * sc;

  drawCloud(tailX + drift * 0.35, by + botOff + 4.6 * sc, 3.9 * sc, 3 * sc, 1.3 + boil, 0.1, 0.4, 1.7 * sc);
  drawCloud(tailX + drift, by + botOff + 11.2 * sc, 2.2 * sc, 1.8 * sc, 4.1 + boil, 0.1, 0.4, 1.4 * sc);
  drawCloud(bx, by, rx, ry, 0.6 + boil * 0.4, 0.045, 0.3, 3 * sc);

  ctx.strokeStyle = COLORS.ink;
  let cursorX = bx - (textW / 2) * sc;
  [...word].forEach((ch, idx) => {
    const [glyphW, ...strokes] = LETTERS[ch];
    const tilt = LETTER_TILT[idx % LETTER_TILT.length];
    const ang = ((tilt[0] + 1.6 * hashNoise(idx + boil)) * PI) / 180;
    const ca = cos(ang), sa = sin(ang);
    strokes.forEach((stroke, sIdx) => {
      const pts = stroke.map(([gx, gy], pIdx) => {
        const seed = idx * 40 + sIdx * 9 + pIdx + boil;
        const lx = (gx - glyphW / 2 + hashNoise(seed) * 0.32) * sc;
        const ly = (gy - 5 + hashNoise(seed + 0.5) * 0.32) * sc;
        return [cursorX + (glyphW / 2) * sc + lx * ca - ly * sa, by + tilt[1] * sc + lx * sa + ly * ca];
      });
      ctx.lineWidth = (2.45 + 0.35 * hashNoise(idx * 3 + sIdx)) * sc;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let k = 1; k < pts.length; k++) {
        const a = pts[k - 1], b = pts[k];
        if (ch === 'O') {
          const nxt = pts[k + 1];
          if (nxt) ctx.quadraticCurveTo(b[0], b[1], (b[0] + nxt[0]) / 2, (b[1] + nxt[1]) / 2);
          else ctx.lineTo(b[0], b[1]);
        } else {
          const bow = 0.045 * hashNoise(idx * 7 + sIdx * 3 + k);
          ctx.quadraticCurveTo((a[0] + b[0]) / 2 - (b[1] - a[1]) * bow, (a[1] + b[1]) / 2 + (b[0] - a[0]) * bow, b[0], b[1]);
        }
      }
      ctx.stroke();
    });
    cursorX += (glyphW + gap) * sc;
  });
}

function drawFx(ctx, pose, opts, solvedSkel) {
  const o = opts || {};
  const fx = pose.fx || {};
  const layer = o.layer;
  if (!((fx.zzz || 0) > 0.01 || (fx.hearts || 0) > 0.01 || (fx.stars || 0) > 0.01 || (fx.impactL || 0) > 0.01 || (fx.impactR || 0) > 0.01 || (fx.purr || 0) > 0.01 || (fx.meow || 0) > 0.01)) return;
  const skel = solvedSkel || solveSkeleton(pose);
  const phase = (((fx.phase || 0) % 1) + 1) % 1;
  const front = layer !== 'back';
  const back = layer !== 'front';
  ctx.save();
  if (!solvedSkel) {
    ctx.translate(o.x || 0, o.y || 0);
    ctx.scale(o.scale || 1, o.scale || 1);
  }
  const head2D = project(skel.head);
  const baseAlpha = ctx.globalAlpha;

  if (fx.stars > 0.01) {
    const r = 24 * (0.7 + 0.3 * fx.stars);
    const y = skel.head.y + 40;
    const stars = [];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5 + phase) * TAU;
      stars.push(V(skel.head.x + cos(a) * r, y + 1.5 * sin(a * 2), skel.head.z + sin(a) * r));
    }
    stars.sort((a, b) => a.z - b.z);
    for (const pt of stars) {
      if (pt.z < skel.head.z ? !back : !front) continue;
      const p = project(pt);
      const sz = 4.1 * (0.85 + 0.15 * ((pt.z - skel.head.z) / r)) * mix(0.4, 1, fx.stars);
      ctx.globalAlpha = baseAlpha * clamp(fx.stars * 1.5, 0, 1);
      drawSticker(ctx, () => {
        ctx.beginPath();
        for (let k = 0; k < 10; k++) {
          const a = -PI / 2 + (k * PI) / 5;
          const rad = k & 1 ? sz * 0.52 : sz;
          if (k) ctx.lineTo(p.x + cos(a) * rad, p.y + sin(a) * rad);
          else ctx.moveTo(p.x + cos(a) * rad, p.y + sin(a) * rad);
        }
        ctx.closePath();
      }, COLORS.amber, null, 0);
    }
  }

  if (front && fx.zzz > 0.01) {
    for (let i = 0; i < 3; i++) {
      const u = (phase + i / 3) % 1;
      const a = smooth(u, 0, 0.18) * (1 - smooth(u, 0.72, 1)) * fx.zzz;
      if (a < 0.02) continue;
      const sz = mix(2.4, 5.4, u);
      const px = head2D.x + 17 + u * 17 + sin(u * 7) * 2.2;
      const py = head2D.y - 20 - u * 30;
      const rotA = -0.14 + 0.1 * sin(u * 6);
      ctx.globalAlpha = baseAlpha * a;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rotA);
      drawSticker(ctx, () => {
        ctx.beginPath();
        ctx.moveTo(-sz * 0.8, -sz);
        ctx.lineTo(sz * 0.8, -sz);
        ctx.lineTo(-sz * 0.8, sz);
        ctx.lineTo(sz * 0.8, sz);
      }, null, '#3a3a3a', mix(1.5, 2.2, u));
      ctx.restore();
    }
  }

  if (front && fx.hearts > 0.01) {
    for (let i = 0; i < 3; i++) {
      const u = (phase + i / 3) % 1;
      const a = smooth(u, 0, 0.15) * (1 - smooth(u, 0.7, 1)) * fx.hearts;
      if (a < 0.02) continue;
      const side = i === 1 ? -1 : 1;
      const sz = mix(2.6, 4.8, smooth(u, 0, 0.5));
      const px = head2D.x + side * (22 + 9 * u + 2.5 * sin(u * 9 + i));
      const py = head2D.y - 14 - u * 32;
      ctx.globalAlpha = baseAlpha * a;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(0.16 * sin(u * 8 + i));
      ctx.scale(sz, sz);
      const traceHeart = () => {
        ctx.beginPath();
        ctx.moveTo(0, 1);
        ctx.bezierCurveTo(-1.5, -0.05, -1.15, -1.15, -0.5, -1.05);
        ctx.bezierCurveTo(-0.2, -1, 0, -0.75, 0, -0.5);
        ctx.bezierCurveTo(0, -0.75, 0.2, -1, 0.5, -1.05);
        ctx.bezierCurveTo(1.15, -1.15, 1.5, -0.05, 0, 1);
        ctx.closePath();
      };
      ctx.lineJoin = 'round';
      ctx.strokeStyle = COLORS.sticker;
      ctx.lineWidth = 2.6 / sz;
      traceHeart();
      ctx.stroke();
      ctx.fillStyle = COLORS.amber;
      ctx.fill();
      ctx.restore();
    }
  }

  if (front && fx.meow > 0.01) drawSpeechBubble(ctx, skel, fx, o, baseAlpha);

  if (back && fx.purr > 0.01) {
    const mid = project(lerpV(skel.chest, skel.head, 0.15));
    const px = skel.pelvis.x, cx = skel.chest.x;
    const minX = min(px - 17, cx - 18, head2D.x - 24);
    const maxX = max(px + 17, cx + 18, head2D.x + 24);
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const u = (phase * 2 + i / 3) % 1;
        const r = 29 + u * 11;
        const a = smooth(u, 0, 0.25) * (1 - smooth(u, 0.55, 1)) * fx.purr;
        if (a < 0.02) continue;
        ctx.globalAlpha = baseAlpha * a;
        ctx.strokeStyle = COLORS.grey;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(side > 0 ? maxX - 24 : minX + 24, mid.y, r, side > 0 ? -0.3 : PI - 0.3, side > 0 ? 0.3 : PI + 0.3);
        ctx.stroke();
      }
    }
  }

  const fwd = skel._.F.dir(V(0, 0, 1));
  const impL = fx.impactL || 0, impR = fx.impactR || 0;
  const both = impL > 0.01 && impR > 0.01;
  if (fwd.z > 0.1 ? front : back) {
    const items = both ? [[max(impL, impR), lerpV(skel.legFL.foot, skel.legFR.foot, 0.5)]] : [[impL, skel.legFL.foot], [impR, skel.legFR.foot]];
    for (const [amt, pt] of items) {
      if (amt < 0.01) continue;
      const floorY = pose.root.y;
      const r0 = (both ? 17 : 11) + (1 - amt) * 7;
      const rLen = (3 + 5 * amt) * (both ? 1.15 : 1);
      const heading = atan2(fwd.x, fwd.z);
      ctx.globalAlpha = baseAlpha * clamp(amt * 1.8, 0, 1);
      ctx.lineCap = 'round';
      for (const pass of [0, 1]) {
        ctx.beginPath();
        for (let k = -2; k <= 2; k++) {
          const a = heading + k * 0.62;
          const kLen = k & 1 ? 0.6 : 1;
          const sa = sin(a), ca = cos(a);
          ctx.moveTo(pt.x + sa * r0, (pt.z + ca * r0) * SE - floorY * CE);
          ctx.lineTo(pt.x + sa * (r0 + rLen * kLen), (pt.z + ca * (r0 + rLen * kLen)) * SE - floorY * CE);
        }
        ctx.strokeStyle = pass ? '#2b2b2b' : COLORS.sticker;
        ctx.lineWidth = pass ? 2 : 4.4;
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

// Skeletal rig debug overlay ("Show bones")
function drawBones(ctx, skel, scale) {
  const inv = 1 / scale;
  const drawChain = (pts, color) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = max(1.1, 1.4 * inv);
    ctx.beginPath();
    pts.forEach((p, i) => {
      const q = project(p);
      if (i) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y);
    });
    ctx.stroke();
    ctx.fillStyle = '#fff';
    pts.forEach(p => {
      const q = project(p);
      ctx.beginPath();
      ctx.arc(q.x, q.y, max(1.15, 1.5 * inv), 0, TAU);
      ctx.fill();
      ctx.lineWidth = max(0.5, 0.7 * inv);
      ctx.stroke();
    });
  };
  ctx.lineCap = ctx.lineJoin = 'round';
  drawChain([skel.chest, skel.legFL.hip, skel.legFL.knee, skel.legFL.paw, skel.legFL.toe], '#33b5e5');
  drawChain([skel.pelvis, skel.legBL.hip, skel.legBL.knee, skel.legBL.paw, skel.legBL.toe], '#33b5e5');
  drawChain([skel.chest, skel.legFR.hip, skel.legFR.knee, skel.legFR.paw, skel.legFR.toe], '#ff5d73');
  drawChain([skel.pelvis, skel.legBR.hip, skel.legBR.knee, skel.legBR.paw, skel.legBR.toe], '#ff5d73');
  drawChain([skel.pelvis].concat(skel.tail), '#b07cff');
  drawChain([skel.head, skel.earL.base, skel.earL.tip], '#5fd38d');
  drawChain([skel.head, skel.earR.base, skel.earR.tip], '#5fd38d');
  drawChain([skel.pelvis, skel.spine, skel.chest, skel.neck, skel.head], '#EAB73C');
}

function draw(ctx, pose, opts) {
  const o = opts || {};
  const scale = o.scale || 1;
  selectCoat(o.coat);
  if (species.pose) pose = species.pose(pose, helpers);
  let effectiveScale = scale;
  if (ctx.getTransform) {
    const tr = ctx.getTransform();
    effectiveScale *= hypot(tr.a, tr.b) || 1;
  }
  const hiRes = effectiveScale > 3;
  const step = hiRes ? 1 : 2;
  const skel = solveSkeleton(pose);

  buildPrimitives(skel, pose, false);
  ctx.save();
  ctx.translate(o.x || 0, o.y || 0);
  ctx.scale(scale, scale);

  if (o.shadow !== false) drawShadow(ctx, pose, hiRes);
  if (o.fx !== false) drawFx(ctx, pose, { layer: 'back' }, skel);

  if (hiRes) buildPrimitives(skel, pose, true);
  precomputeSupport(step);
  composeSilhouette(effectiveScale, step, skel, pose);

  if (o.outline !== false) {
    ctx.fillStyle = COLORS.sticker;
    strokeLoopPaths(ctx, traceContours(mergedField, dim.outline, 6));
    ctx.fill();
  }
  ctx.fillStyle = coat.fur;
  strokeLoopPaths(ctx, traceContours(mergedField, 0, 1));
  ctx.fill();

  if (species.paint) {
    ctx.save();
    ctx.clip();
    species.paint(ctx, skel, pose, helpers, { hi: hiRes, coat });
    ctx.restore();
    strokeLoopPaths(ctx, traceContours(mergedField, 0, 1));
  }
  if (coat.stripe) {
    ctx.save();
    ctx.clip();
    drawTabbyStripes(ctx, skel, pose, hiRes);
    ctx.restore();
  }
  drawFace(ctx, skel, pose, effectiveScale, hiRes);
  if (o.rim !== false) drawRimHighlights(ctx, effectiveScale, skel);
  if (o.fx !== false) {
    drawFx(ctx, pose, {
      layer: 'front',
      view: o.view && [(o.view[0] - (o.x || 0)) / scale, (o.view[1] - (o.y || 0)) / scale, (o.view[2] - (o.x || 0)) / scale, (o.view[3] - (o.y || 0)) / scale],
    }, skel);
  }
  if (o.debug) drawBones(ctx, skel, scale);
  ctx.restore();
  return skel;
}

const helpers = {
  V, add, sub, dot, len, nrm, lerpV, cross, bez, rot, mix, clamp, smooth,
  project,
  decal: makeDecal,
  strokeDecal,
  band: drawRibbon,
  inkLine: drawInkRibbon,
  sticker: drawSticker,
  LETTERS,
  COL: COLORS,
  SE, CE, TAU,
  depthAt,
  BODY: PART_BODY,
  TAIL: PART_TAIL,
  SKULL: PART_SKULL,
  EARL: PART_EARL,
  EARR: PART_EARR,
  get DIM() { return dim; },
  hp: (skel, x, y, z) => skel._.hp(x, y, z),
  dir: (skel, v) => skel._.F.dir(v),
  up: skel => skel._.up,
  back: skel => skel._.back,
  spine: (skel, t) => bez(skel.pelvis, skel._.mid, skel.chest, t),
  lump(ctx, skel, x, y, z, rx, ry, rz) {
    const ha = skel.headAxes;
    const center = project(skel._.hp(x, y, z));
    const axes = [project(ha.x), project(ha.y), project(ha.z)];
    const radii = [rx, ry, rz];
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * TAU;
      const ca = cos(a), sa = sin(a);
      let px = 0, py = 0, sumSq = 0;
      const weights = axes.map((ax, k) => {
        const w = (ax.x * ca + ax.y * sa) * radii[k];
        sumSq += w * w;
        return w;
      });
      const norm = sqrt(sumSq) || 1;
      axes.forEach((ax, k) => {
        px += (ax.x * radii[k] * weights[k]) / norm;
        py += (ax.y * radii[k] * weights[k]) / norm;
      });
      if (i) ctx.lineTo(center.x + px, center.y + py);
      else ctx.moveTo(center.x + px, center.y + py);
    }
    ctx.closePath();
  },
};

export const CatRig = {
  solve(pose) {
    selectCoat();
    return solveSkeleton(species.pose ? species.pose(pose, helpers) : pose);
  },
  draw,
  drawFx,
  project,
  addAnimal,
  ANIMALS,
  get animal() { return COATS[activeCoatId].animal || 'cat'; },
  get DIM() { return dim; },
  COLORS,
  COATS,
  ELEVATION,
  get coat() { return activeCoatId; },
  set coat(id) { if (COATS[id]) activeCoatId = id; },
};
