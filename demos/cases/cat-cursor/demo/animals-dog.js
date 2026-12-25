// Unlocked dog family (Brown dog, Pug, Dachshund): gravity-draped floppy ears,
// articulated muzzle/jaw/tongue, pug curly tail & black mask, dachshund elongated body & socks,
// plus dog-specific animation overrides (wagging, panting, circling before sleep, barking).

const { sin, cos, sqrt, abs, min, max, atan2, asin, hypot, PI } = Math;
const DOWN_VEC = [0, -1, 0];
const LEG_NAMES = ['legFL', 'legFR', 'legBL', 'legBR'];

const DOG_LETTERS = {
  F: [6.4, [[6.4, 0], [0.4, 0.2], [0.1, 10.3]], [[-0.2, 5.2], [5, 4.7]]],
  A: [8.6, [[-0.2, 10.2], [4.4, -0.3], [8.7, 9.9]], [[1.9, 6.7], [6.9, 6.3]]],
  R: [7, [[0.3, 10.3], [0.2, 0.1]], [[-0.3, 0.3], [4.4, -0.2], [6.4, 2.4], [4.2, 5.1], [0.4, 5.5]], [[2.9, 5.4], [7.1, 10.2]]],
};

function gravityInHeadSpace(pose) {
  let x = 0, y = -1, z = 0, tmp;
  const invRot = rot => {
    let c = cos(rot.yaw), s = sin(rot.yaw);
    tmp = x * c - z * s; z = x * s + z * c; x = tmp;
    c = cos(rot.pitch); s = sin(rot.pitch);
    tmp = y * c + z * s; z = -y * s + z * c; y = tmp;
    c = cos(rot.roll); s = sin(rot.roll);
    tmp = x * c + y * s; y = -x * s + y * c; x = tmp;
  };
  invRot(pose.root);
  invRot(pose.head);
  return [x, y, z];
}

const blob = (x, y, z, rx, ry, rz) => ({ x, y, z, r: [rx, ry, rz] });
const mouthAmount = pose => Math.max(0, min(1.1, (pose.mouth && pose.mouth.open) || 0));
const tongueAmount = (pose, open) => {
  const u = max(0, min(1, (open - 0.12) / 0.3));
  const quiet = 1 - max(0, min(1, (pose.fx.meow || 0) * 10));
  return u * u * (3 - 2 * u) * quiet;
};

const RING_N = 24;
const ringCos = [];
const ringSin = [];
for (let i = 0; i < RING_N; i++) {
  ringCos.push(cos((i / RING_N) * 2 * PI));
  ringSin.push(sin((i / RING_N) * 2 * PI));
}

function projectHeadEllipsoid(skel, h, spec, pad, scale = 1) {
  const hx = skel.headAxes.x, hy = skel.headAxes.y, hz = skel.headAxes.z;
  const center = h.project(h.hp(skel, spec.x, spec.y, spec.z));
  const radii = spec.r || [spec.hw, spec.hh, spec.th];
  const ca = cos(spec.a || 0), sa = sin(spec.a || 0);
  const cb = cos(spec.b || 0), sb = sin(spec.b || 0);
  let cxx = 0, cxy = 0, cyy = 0;
  for (const [ax, ay, az, r] of [[cb, sb, 0, radii[0]], [-ca * sb, ca * cb, sa, radii[1]], [sa * sb, -sa * cb, ca, radii[2]]]) {
    const wx = hx.x * ax + hy.x * ay + hz.x * az;
    const wy = hx.y * ax + hy.y * ay + hz.y * az;
    const wz = hx.z * ax + hy.z * ay + hz.z * az;
    const px = wx * r * scale;
    const py = (wz * h.SE - wy * h.CE) * r * scale;
    cxx += px * px;
    cxy += px * py;
    cyy += py * py;
  }
  const PX = [], PY = [], H = [];
  for (let i = 0; i < RING_N; i++) {
    const dx = ringCos[i], dy = ringSin[i];
    const ux = cxx * dx + cxy * dy;
    const uy = cxy * dx + cyy * dy;
    const len = sqrt(ux * dx + uy * dy) || 1e-6;
    PX.push(center.x + ux / len + pad * dx);
    PY.push(center.y + uy / len + pad * dy);
    H.push(PX[i] * dx + PY[i] * dy);
  }
  return { PX, PY, H };
}

function projectCircle(pt, radius, h) {
  const p = h.project(pt);
  const PX = [], PY = [], H = [];
  for (let i = 0; i < RING_N; i++) {
    PX.push(p.x + radius * ringCos[i]);
    PY.push(p.y + radius * ringSin[i]);
    H.push(PX[i] * ringCos[i] + PY[i] * ringSin[i]);
  }
  return { PX, PY, H };
}

function traceHullChain(ctx, chain) {
  for (let i = 0; i < max(1, chain.length - 1); i++) {
    const a = chain[i];
    const b = chain[i + 1] || a;
    const prev = a.H[RING_N - 1] >= b.H[RING_N - 1] ? a : b;
    let lx = prev.PX[RING_N - 1], ly = prev.PY[RING_N - 1];
    for (let k = 0; k <= RING_N; k++) {
      const idx = k % RING_N;
      const cur = a.H[idx] >= b.H[idx] ? a : b;
      const nx = cur.PX[idx], ny = cur.PY[idx];
      if (k) ctx.quadraticCurveTo(lx, ly, (lx + nx) / 2, (ly + ny) / 2);
      else ctx.moveTo((lx + nx) / 2, (ly + ny) / 2);
      lx = nx;
      ly = ny;
    }
    ctx.closePath();
  }
}

const fillHulls = (ctx, color, ...chains) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (const chain of chains) traceHullChain(ctx, chain);
  ctx.fill();
};

function traceSpot(ctx, h, center, ax, ay, az, dir, radius) {
  const cam = h.V(0, h.SE, h.CE);
  const viewLocal = [ax, ay, az].map(a => h.dot(a, cam) / h.dot(a, a));
  const vl = hypot(...viewLocal);
  const vn = viewLocal.map(v => v / vl);
  const dl = hypot(...dir);
  const dn = dir.map(v => v / dl);
  const upRef = abs(dn[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const xprod = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  let e1 = xprod(dn, upRef);
  const e1l = hypot(...e1);
  e1 = e1.map(v => v / e1l);
  const e2 = xprod(dn, e1);
  const cr = cos(radius), sr = sin(radius);
  const pts = [];
  let visible = dn[0] * vn[0] + dn[1] * vn[1] + dn[2] * vn[2] > 0;

  for (let i = 0; i < 28; i++) {
    const s = sin((i / 28) * 2 * PI) * sr;
    const c = cos((i / 28) * 2 * PI) * sr;
    let p = [0, 1, 2].map(k => dn[k] * cr + e1[k] * c + e2[k] * s);
    const d = p[0] * vn[0] + p[1] * vn[1] + p[2] * vn[2];
    if (d > 0) {
      visible = true;
    } else {
      p = p.map((v, k) => v - d * vn[k]);
      const pl = hypot(...p) || 1;
      p = p.map(v => (v / pl) * 1.05);
    }
    pts.push(h.project(h.V(
      center.x + ax.x * p[0] + ay.x * p[1] + az.x * p[2],
      center.y + ax.y * p[0] + ay.y * p[1] + az.y * p[2],
      center.z + ax.z * p[0] + ay.z * p[1] + az.z * p[2],
    )));
  }
  if (!visible) { pts.length = 0; return pts; }
  const last = pts[27];
  ctx.moveTo((last.x + pts[0].x) / 2, (last.y + pts[0].y) / 2);
  pts.forEach((p, i) => {
    const nxt = pts[(i + 1) % 28];
    ctx.quadraticCurveTo(p.x, p.y, (p.x + nxt.x) / 2, (p.y + nxt.y) / 2);
  });
  ctx.closePath();
  return pts;
}

function makeDogSpecies(CatRig, id, cfg) {
  const {
    HEAD, SK, BODY, EAR, UPPER, NOSE, CORNER, LIP, JAW, MARKS,
    SICKLE = 0, TIP = true, LOW = 0, LONG = 0, SWIRL, SOCKS, MASK,
  } = cfg;
  const EAR_FACE_CUT = 0.12;

  function buildEars(side, earPose, hiRes, h) {
    const slices = hiRes ? 17 : 8;
    const steps = 20;
    const grav = earPose.g || DOWN_VEC;
    const floorDist = (earPose.floor == null ? 99 : earPose.floor) - 2.6;
    const splay = 1.5 * (earPose.splay || 0);
    const pitch = 1.1 * (earPose.pitch || 0);
    let gx = grav[0] + side * (splay + EAR.flare);
    let gy = grav[1] - 0.25;
    let gz = h.clamp(grav[2], -0.8, 0.4) - pitch;
    const gl = hypot(gx, gy, gz) || 1;
    gx /= gl; gy /= gl; gz /= gl;

    const spine = [[side * EAR.x, EAR.y, EAR.z]];
    let px = spine[0][0], py = spine[0][1], pz = spine[0][2];
    for (let i = 1; i <= steps; i++) {
      const blend = h.smooth(i / steps, 0, 0.45);
      let vx = side * 0.5 * (1 - blend) + gx * blend;
      let vy = -0.8 * (1 - blend) + gy * blend;
      let vz = gz * blend;
      let floorPen = px * grav[0] + py * grav[1] + pz * grav[2] - floorDist;
      if (floorPen > -3) {
        const w = h.smooth(floorPen, -3, 0);
        const down = max(0, vx * grav[0] + vy * grav[1] + vz * grav[2]) * w;
        vx += side * 0.35 * w - down * grav[0];
        vy -= down * grav[1];
        vz -= down * grav[2];
      }
      const stepLen = EAR.len / steps / (hypot(vx, vy, vz) || 1);
      px += vx * stepLen; py += vy * stepLen; pz += vz * stepLen;
      floorPen = px * grav[0] + py * grav[1] + pz * grav[2] - floorDist;
      if (floorPen > 0) { px -= floorPen * grav[0]; py -= floorPen * grav[1]; pz -= floorPen * grav[2]; }
      const skullD = hypot(px / (SK[0] + 1.6), py / (SK[1] + 1.6), pz / (SK[2] + 1.6));
      if (skullD < 1) { px /= skullD; py /= skullD; pz /= skullD; }
      spine.push([px, py, pz]);
    }
    for (let pass = 0; pass < 14; pass++) {
      for (let i = 1, prev = spine[0]; i < steps; i++) {
        const cur = spine[i], nxt = spine[i + 1];
        spine[i] = [(prev[0] + 2 * cur[0] + nxt[0]) / 4, (prev[1] + 2 * cur[1] + nxt[1]) / 4, (prev[2] + 2 * cur[2] + nxt[2]) / 4];
        prev = cur;
      }
    }
    const out = [];
    for (let i = 0; i < slices; i++) {
      const u = 1 - i / (slices - 1);
      const idx = min(steps - 1, Math.floor(u * steps));
      const frac = u * steps - idx;
      const a = spine[idx], b = spine[idx + 1];
      const p0 = spine[max(0, idx - 1)], p1 = spine[min(steps, idx + 2)];
      let tx = p1[0] - p0[0], ty = p1[1] - p0[1], tz = p1[2] - p0[2];
      const tl = hypot(tx, ty, tz) || 1;
      tx /= tl; ty /= tl; tz /= tl;
      const seg = u * 4;
      const si = min(3, Math.floor(seg));
      const sample = arr => h.mix(arr[si], arr[si + 1], h.smooth(seg - si, 0, 1));
      out.push({
        x: a[0] + (b[0] - a[0]) * frac,
        y: a[1] + (b[1] - a[1]) * frac,
        z: a[2] + (b[2] - a[2]) * frac,
        hw: sample(EAR.thick),
        hh: 3.6,
        th: sample(EAR.wide),
        a: asin(h.clamp(-tz, -0.96, 0.96)),
        b: atan2(tx, -ty),
      });
    }
    return out;
  }

  function jawChain(open) {
    const ang = 0.95 * open;
    const c = cos(ang), s = sin(ang);
    const { hy, hz, y, z, r } = JAW;
    return [UPPER[1], blob(0, hy + y * c - z * s, hz + y * s + z * c, r, 3.5, 5)];
  }
  function tongueChain(open, tng) {
    const tip = jawChain(open)[1];
    return [
      blob(0, tip.y + 2.2, tip.z - 3, 4.4, 2, 4),
      blob(0, tip.y + 1.4 - 0.6 * tng, tip.z + 3.4, 4.5, 1.9, 2.6),
      blob(0, tip.y - 1 - 5.6 * tng, tip.z + 3.6 + 1.5 * tng, 4.1, 2.6, 1.7),
    ];
  }
  function mouthChain(open) {
    const tip = jawChain(open)[1];
    return [CORNER, LIP, blob(0, tip.y + 2.7, tip.z + 0.2, JAW.lip, 1.8, 3.8), CORNER];
  }
  function skullBlobs(pose) {
    const open = mouthAmount(pose);
    const list = [UPPER, [UPPER[2], NOSE]];
    if (open > 0.02) {
      const jaw = jawChain(open);
      const tng = tongueAmount(pose, open);
      list.push(jaw, mouthChain(open));
      if (tng > 0.02) list.push(tongueChain(open, tng).slice(1));
    }
    return list;
  }

  function drawBrowMarks(ctx, skel, h, coat, occlude, occluders) {
    const hx = skel.headAxes.x, hy = skel.headAxes.y, hz = skel.headAxes.z;
    const scaleV = (v, s) => h.V(v.x * s, v.y * s, v.z * s);
    const pts = [];
    ctx.fillStyle = coat.tan;
    ctx.beginPath();
    for (const [az, el, rad] of MARKS) {
      for (const side of az ? [1, -1] : [1]) {
        pts.push(...traceSpot(ctx, h, skel.head, scaleV(hx, SK[0]), scaleV(hy, SK[1]), scaleV(hz, SK[2]), [side * sin(az) * cos(el), sin(el), cos(az) * cos(el)], rad).filter((_, i) => i % 4 === 0));
      }
    }
    ctx.fill();
    pts.forEach(p => { p.depth += 1.5; });
    occlude(pts, occluders);
  }

  function drawTailSwirl(ctx, skel, h, coat, occlude, inFront) {
    const tail = skel.tail, tn = h.DIM.tailN;
    const pts = [];
    const planeN = h.nrm(h.cross(h.sub(tail[1], tail[0]), h.sub(tail[4], tail[3])));
    const lineW = 1.5 * h.smooth(abs(planeN.y * h.SE + planeN.z * h.CE), 0.2, 0.5);
    if (lineW < 0.1) return;
    for (let i = SWIRL; i < tn; i++) {
      const d0 = h.sub(tail[i], tail[i - 1]);
      const d1 = h.sub(tail[i + 1], tail[i]);
      const bend = h.sub(d1, d0);
      const bl = hypot(bend.x, bend.y, bend.z) || 1;
      const off = h.mix(h.DIM.tailR0, h.DIM.tailR1, Math.pow(i / tn, 0.9)) * h.mix(0.4, 0.95, i / tn);
      pts.push(h.project(h.V(tail[i].x + (bend.x / bl) * off, tail[i].y + (bend.y / bl) * off, tail[i].z + (bend.z / bl) * off)));
    }
    ctx.strokeStyle = coat.rim;
    ctx.lineWidth = lineW;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length - 1; i++) ctx.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2);
    ctx.stroke();
    pts.forEach(p => { p.depth += 8; });
    occlude(pts, [h.BODY, 1, 2, 3, 4]);
    if (!inFront && pts.some(p => h.depthAt(p.x, p.y, 1 << h.SKULL) > p.depth)) {
      fillHulls(ctx, coat.fur, [projectHeadEllipsoid(skel, h, blob(0, 0, 0, ...SK), 1.2)]);
    }
  }

  function drawSocks(ctx, skel, h, coat, occlude) {
    const camDot = (a, b) => {
      const d = h.sub(a, b);
      return (d.y * h.SE + d.z * h.CE) / (hypot(d.x, d.y, d.z) || 1);
    };
    const spineCam = camDot(skel.chest, skel.pelvis);
    const hipCam = camDot(skel.legFL.hip, skel.legFR.hip);
    LEG_NAMES.map((name, idx) => {
      const leg = skel[name];
      const backness = max(0, idx < 2 ? -spineCam : spineCam) + max(0, idx % 2 ? hipCam : -hipCam);
      const weight = 1 - h.smooth(backness, 0.68, 0.86);
      const q = h.project(leg.paw);
      q.depth += 12;
      return {
        i: idx,
        q,
        w: weight,
        foot: pad => [
          projectCircle(h.lerpV(leg.paw, leg.knee, SOCKS), 6.6 * weight + pad, h),
          projectCircle(leg.paw, 7.2 * weight + pad, h),
          projectCircle(leg.foot, 7 * weight + pad, h),
        ],
      };
    }).sort((a, b) => a.q.depth - b.q.depth).forEach(({ i, q, w, foot }) => {
      if (w < 0.05) return;
      fillHulls(ctx, coat.fur, foot(1.3 * w));
      fillHulls(ctx, coat.tan, foot(0));
      occlude([q], [h.BODY, 1, 2, 3, 4].filter(p => p !== i + 1));
    });
  }

  function paintDog(ctx, skel, pose, h, { hi, coat }) {
    const open = mouthAmount(pose);
    const cam = h.V(0, h.SE, h.CE);
    const up = h.up(skel);
    const ALL_MASK = 511;
    const onlyParts = (...parts) => parts.reduce((m, p) => m & ~(1 << p), ALL_MASK);
    const projHead = (spec, pad = 0.5, sc = 1) => projectHeadEllipsoid(skel, h, spec, pad, sc);

    const partChain = part => {
      if (part === h.TAIL) return skel.tail.map((pt, i) => projectCircle(pt, h.mix(h.DIM.tailR0, h.DIM.tailR1, Math.pow(i / h.DIM.tailN, 0.9)), h));
      if (part === h.BODY) {
        return [0, 0.25, 0.5, 0.75, 1].map(t => {
          const u = 1 - t;
          const rad = key => h.mix(BODY[key][0], BODY[key][1], up);
          return projectCircle(h.spine(skel, t), (u * u * rad('pelvis') + 2 * t * u * rad('mid') + t * t * rad('chest')) * 0.96, h);
        });
      }
      const leg = skel[LEG_NAMES[part - 1]];
      const top = h.lerpV(leg.hip, leg._front ? skel.chest : skel.pelvis, 0.22);
      const ctl = axis => leg.knee[axis] * 1.7 - (leg.hip[axis] + leg.paw[axis]) * 0.35;
      const kneeCtl = h.V(ctl('x'), ctl('y'), ctl('z'));
      const bSpec = CatRig.ANIMALS[id].body;
      const r0 = leg._front ? bSpec.front[0] : h.mix(...bSpec.back[0], up);
      const r1 = leg._front ? bSpec.front[1] : h.mix(...bSpec.back[1], up);
      return [0, 0.25, 0.5, 0.75, 1]
        .map(t => projectCircle(h.bez(top, kneeCtl, leg.paw, t), (1 - t) * (1 - t) * r0 + 2 * t * (1 - t) * r1 + t * t * bSpec.paw, h))
        .concat([projectCircle(leg.foot, 5, h)]);
    };

    const occlude = (pts, candidates) => {
      const allMask = onlyParts(...candidates);
      let rem = candidates.slice();
      const hits = [];
      for (const p of pts) {
        if (rem.length && h.depthAt(p.x, p.y, allMask) > p.depth + 1) {
          for (const part of rem.slice()) {
            if (h.depthAt(p.x, p.y, onlyParts(part)) > p.depth + 1) {
              hits.push(part);
              rem = rem.filter(v => v !== part);
            }
          }
        }
      }
      if (hits.length) fillHulls(ctx, coat.fur, ...hits.map(partChain));
    };

    const BODY_AND_LIMBS = [h.BODY, 1, 2, 3, 4, h.TAIL];
    const overSkull = f => {
      const sc = h.mix(0.74, 1, h.smooth(-f, -EAR_FACE_CUT, 0.38 - EAR_FACE_CUT));
      if (f < EAR_FACE_CUT) fillHulls(ctx, coat.fur, [projHead(blob(0, 0, 0, ...SK), 0, sc)]);
    };

    const drawTailTip = () => {
      if (!TIP) return;
      const tail = skel.tail, tn = h.DIM.tailN;
      const tip2D = h.project(tail[tn]);
      if (h.depthAt(tip2D.x, tip2D.y, 1 << h.TAIL) > tip2D.depth + 14) return;
      const pts = [0.72, 0.8, 0.88, 0.94, 1].map(u => {
        const i = min(tn - 1, Math.floor(u * tn));
        return h.lerpV(tail[i], tail[i + 1], u * tn - i);
      });
      fillHulls(ctx, coat.tan, pts.map((pt, i) => projectCircle(pt, 4.6 + (0.4 * (i + 1)) / 5, h)));
      occlude(pts.map(h.project), [h.BODY, 1, 2, 3, 4]);
      if (pts.some(pt => { const p = h.project(pt); return h.depthAt(p.x, p.y, onlyParts(h.SKULL)) > p.depth; })) {
        fillHulls(ctx, coat.fur, [projHead(blob(0, 0, 0, ...SK), 1.2)]);
      }
    };

    const tailFront = skel.tail[h.DIM.tailN].z * h.CE + skel.tail[h.DIM.tailN].y * h.SE > skel.head.z * h.CE + skel.head.y * h.SE;
    if (!tailFront) drawTailTip();
    if (SWIRL && !tailFront) drawTailSwirl(ctx, skel, h, coat, occlude, false);

    const ears = [1, -1].map(side => {
      const slices = buildEars(side, side > 0 ? pose.earL : pose.earR, hi, h);
      const ha = skel.headAxes;
      const half = (slices.length >> 1) + 1;
      let sx = 0, sy = 0, sz = 0;
      for (let i = 0; i < half; i++) {
        sx += slices[i].x / SK[0];
        sy += slices[i].y / SK[1];
        sz += slices[i].z / SK[2];
      }
      const f = h.dot(h.V(ha.x.x * sx + ha.y.x * sy + ha.z.x * sz, ha.x.y * sx + ha.y.y * sy + ha.z.y * sz, ha.x.z * sx + ha.y.z * sy + ha.z.z * sz), cam) / HEAD / (hypot(sx, sy, sz) || 1);
      return { L: slices, f };
    }).sort((a, b) => a.f - b.f);

    const drawEar = e => coat.ear && fillHulls(ctx, coat.ear, e.L.map(sl => projHead(sl, 0.6)));
    const occludeEar = e => {
      if (!coat.ear) return;
      const pts = [];
      const hz = skel.headAxes.z;
      e.L.forEach((sl, idx) => {
        if (idx % 2 === 0) {
          for (const k of [-0.75, 0, 0.75]) {
            const p = h.project(h.add(h.hp(skel, sl.x, sl.y, sl.z), hz, sl.th * k));
            p.depth += 2;
            pts.push(p);
          }
        }
      });
      occlude(pts, BODY_AND_LIMBS);
    };

    const faceDot = h.dot(skel.headAxes.z, cam) / HEAD;
    const jaw = open > 0.02 ? jawChain(open) : null;
    const tng = jaw ? tongueAmount(pose, open) : 0;

    const drawMuzzle = () => {
      const layers = [];
      if (jaw) {
        layers.push([coat.tan, jaw], [coat.mouth, mouthChain(open)]);
        if (tng > 0.02) layers.push([coat.tongue, tongueChain(open, tng)]);
      }
      layers.push([coat.tan, UPPER.slice(1)], [coat.nose, [NOSE]]);
      if (faceDot < -0.1) {
        const noseLayer = layers.pop();
        const tngLayer = layers[2] && layers[2][0] === coat.tongue ? layers.splice(2, 1) : [];
        layers.unshift(noseLayer, ...tngLayer);
      }
      if (SOCKS) fillHulls(ctx, coat.fur, UPPER.slice(1).map(b => projHead(b, 2.2)), ...(jaw ? [jaw.map(b => projHead(b, 2.2))] : []));
      for (const [col, chain] of layers) fillHulls(ctx, col, chain.map(b => projHead(b, col === coat.tan ? 0.7 : 0.2)));
    };
    const occludeMuzzle = () => occlude(UPPER.slice(1).concat(NOSE).map(b => {
      const p = h.project(h.hp(skel, b.x, b.y, b.z));
      p.depth += b.r[2] * 0.6;
      return p;
    }), BODY_AND_LIMBS);
    const drawMaskCap = () => {
      if (MASK && faceDot < 0.3) fillHulls(ctx, coat.fur, [projHead(blob(0, 0, 0, ...SK), 0, h.mix(0.05, 1, h.smooth(-faceDot, -0.3, 0.12)))]);
    };

    if (faceDot < 0) {
      drawMuzzle();
      if (MASK) drawMaskCap(); else overSkull(faceDot);
    }
    for (const e of ears) if (e.f < EAR_FACE_CUT) { drawEar(e); occludeEar(e); overSkull(e.f); }
    if (SOCKS) drawSocks(ctx, skel, h, coat, occlude);
    if (MARKS) drawBrowMarks(ctx, skel, h, coat, occlude, BODY_AND_LIMBS);
    if (faceDot >= 0) { drawMuzzle(); drawMaskCap(); }
    occludeMuzzle();
    for (const e of ears) {
      if (e.f >= EAR_FACE_CUT) {
        if (coat.ear === coat.tan) fillHulls(ctx, coat.fur, e.L.map(sl => projHead(sl, 2.4)));
        drawEar(e);
        occludeEar(e);
      }
    }
    if (tailFront) drawTailTip();
    if (SWIRL && tailFront) drawTailSwirl(ctx, skel, h, coat, occlude, true);
  }

  function applyBodyShape(pose) {
    const u = max(0, min(1, (pose.pelvis.y - 12) / 10));
    const s = u * u * (3 - 2 * u);
    const shift = (part, dz) => Object.assign({}, part, { y: part.y - LOW * s, z: part.z + dz * s });
    return Object.assign({}, pose, {
      pelvis: shift(pose.pelvis, -LONG),
      chest: shift(pose.chest, LONG),
      head: shift(pose.head, LONG),
    });
  }

  function adjustPose(pose, h) {
    for (const ch in DOG_LETTERS) if (!h.LETTERS[ch]) h.LETTERS[ch] = DOG_LETTERS[ch];
    if (LOW) pose = applyBodyShape(pose);
    const out = Object.assign({}, pose);
    const grav = gravityInHeadSpace(pose);
    const tail = pose.tail;
    const liftT = max(0, min(1, (tail.lift - 0.2) / 0.5));
    const root = pose.root;
    const sq = root.squash || 1;
    const pv = root.pivotY || 0;
    const kx = 1 / sqrt(sq);
    const worldY = (x, y, z) => (x * kx * sin(root.roll) + (y * sq - pv) * cos(root.roll)) * cos(root.pitch) - z * kx * sin(root.pitch) + pv;
    const p = pose.pelvis, c = pose.chest, hd = pose.head;
    const pull = CatRig.ANIMALS[id].headPull;
    const liftFix = max(0, 8 - min(worldY(p.x, p.y, p.z), worldY(c.x, c.y, c.z)));
    const floorDist = max(worldY(h.mix(c.x, hd.x, pull), h.mix(c.y, hd.y, pull), h.mix(c.z, hd.z, pull)) + liftFix, hypot(grav[0] * SK[0], grav[1] * SK[1], grav[2] * SK[2]) * HEAD) / HEAD;
    out.earL = Object.assign({}, pose.earL, { g: grav, floor: floorDist });
    out.earR = Object.assign({}, pose.earR, { g: grav, floor: floorDist });
    out.tail = Object.assign({}, tail, { curlUp: tail.curlUp + SICKLE * liftT });
    return out;
  }

  return {
    kind: 'dog',
    head: HEAD,
    mouth: false,
    ears: buildEars,
    skull: skullBlobs,
    paint: paintDog,
    pose: adjustPose,
    body: BODY,
    dim: Object.assign({ skull: SK }, cfg.dim),
    earLoose: true,
    earMelt: 3,
  };
}

export function registerDogs(CatRig, CatClips) {
  const SHARED = { eye: '#FFE9C6', lid: '#2B1509', pupil: '#1D0D04', mouth: '#701B27', tongue: '#F08C91', nose: '#17100D' };

  CatRig.addAnimal('dog', Object.assign(makeDogSpecies(CatRig, 'dog', {
    HEAD: 0.88,
    SK: [25.2, 21.3, 21],
    BODY: { pelvis: [14.2, 18.4], mid: [13.6, 18.4], chest: [15.6, 17.4], neck: [11.6, 13.4] },
    SICKLE: 0.45,
    EAR: { x: 18.6, y: 12.6, z: -3, len: 27.5, flare: 0.16, thick: [2.6, 3.5, 4.1, 3.9, 3], wide: [6.6, 8.4, 9, 8.5, 5.4] },
    UPPER: [blob(0, -6.8, 11, 13, 8.4, 9), blob(0, -7.2, 20.5, 10.6, 7.6, 8), blob(0, -7.4, 27.8, 8.8, 6.4, 6.4)],
    NOSE: blob(0, -3.6, 32.2, 4.4, 3.4, 3.1),
    CORNER: blob(0, -9.2, 18, 5.4, 1.6, 2.6),
    LIP: blob(0, -9.6, 27, 6.9, 2.8, 5),
    JAW: { hy: -8.5, hz: 11, y: -2, z: 14, r: 7.4, lip: 5.6 },
    dim: { tailLen: 36, tailR0: 5.3, tailR1: 3.3, eyeAz: 0.44, eyeEl: 0.24, eyeR: 5.3, spinEl: 1.14, spinR: 7 },
  }), {
    scale: 1,
    badge: [25, 55.5, 0.66],
    word: 'WOOF',
    coats: { dog: Object.assign({}, SHARED, { label: 'Brown dog', fur: '#93603C', rim: '#56331E', ear: '#56331E', tan: '#EFCB99', spin: [[255, 255, 255], [84, 48, 25]] }) },
  }));

  CatRig.addAnimal('pug', Object.assign(makeDogSpecies(CatRig, 'pug', {
    HEAD: 0.95,
    SK: [27, 20.8, 19.6],
    BODY: { pelvis: [14, 19], mid: [14.8, 19.4], chest: [17, 18.8], neck: [13.6, 15.4] },
    TIP: false,
    LOW: 3,
    SWIRL: 2,
    MASK: true,
    EAR: { x: 20, y: 14.6, z: -1, len: 14, flare: 0.45, thick: [2.4, 3, 3.2, 3, 2.4], wide: [6, 7, 6.6, 5.4, 3.2] },
    UPPER: [blob(0, -5.8, 9, 13.6, 9, 8.5), blob(0, -6.8, 11.8, 15.4, 9.4, 8.6), blob(0, -7, 19.6, 11.4, 8, 6.2)],
    NOSE: blob(0, -1.6, 24.8, 4.4, 3, 2.4),
    CORNER: blob(0, -9.6, 13, 6, 1.6, 2.6),
    LIP: blob(0, -9.8, 18.8, 8.4, 2.6, 5),
    JAW: { hy: -9, hz: 6, y: -2, z: 12.4, r: 8.8, lip: 6.8 },
    dim: { tailLen: 45, tailR0: 5.5, tailR1: 5, eyeAz: 0.55, eyeEl: 0.17, eyeR: 5.8, spinEl: 1.12, spinR: 7 },
  }), {
    scale: 0.95,
    badge: [25, 55.5, 0.66],
    word: 'ARF',
    coats: { pug: Object.assign({}, SHARED, { label: 'Pug', fur: '#D8C2A0', rim: '#46362F', tan: '#46362F', ear: '#46362F', mouth: '#B4384A', nose: '#120C0B', spin: [[255, 255, 255], [128, 102, 68]] }) },
  }));

  CatRig.addAnimal('dachshund', Object.assign(makeDogSpecies(CatRig, 'dachshund', {
    HEAD: 0.8,
    SK: [22.2, 19.4, 21.6],
    BODY: { pelvis: [12, 16.4], mid: [11.6, 16.4], chest: [13.4, 15.6], neck: [10, 12] },
    TIP: false,
    LOW: 10,
    LONG: 8,
    MARKS: [[0.34, 0.64, 0.18]],
    SOCKS: 0.2,
    EAR: { x: 17, y: 11.4, z: -4, len: 31, flare: 0.12, thick: [2.6, 3.4, 4, 3.8, 3], wide: [6, 7.6, 9, 9, 6] },
    UPPER: [blob(0, -5.8, 11, 11, 8, 9), blob(0, -6.8, 25, 8.4, 6.6, 9), blob(0, -7.4, 38, 6.6, 5.2, 6)],
    NOSE: blob(0, -4.4, 42.4, 3.9, 3.1, 2.8),
    CORNER: blob(0, -8.6, 21, 4.4, 1.6, 2.6),
    LIP: blob(0, -9, 36, 5.4, 2.4, 5),
    JAW: { hy: -8, hz: 12, y: -2, z: 22, r: 5.8, lip: 4.3 },
    dim: { tailLen: 40, tailR0: 4.2, tailR1: 1.9, eyeAz: 0.44, eyeEl: 0.26, eyeR: 4.9, spinEl: 1.14, spinR: 6.6 },
  }), {
    scale: 1,
    badge: [25, 55.5, 0.66],
    word: 'WOOF',
    coats: { dachshund: Object.assign({}, SHARED, { label: 'Dachshund', lid: '#F0CB98', fur: '#2D221E', rim: '#584336', ear: '#584336', tan: '#CB8742', spin: [[255, 255, 255], [90, 76, 70]] }) },
  }));

  // Dog family animation overrides
  const { sin: sinC, cos: cosC, clamp, mix, ss, frac, bump, win, clone, over, seq, DEG, TAU } = CatClips.tools;
  const clips = CatClips.clips;
  const [CAT_IDLE, CAT_SIT] = (() => {
    const prev = CatClips.animal;
    CatClips.animal = 'cat';
    const out = [clips.idle.pose(0), clips.sit.pose(0)];
    CatClips.animal = prev;
    return out;
  })();

  const wag = (p, t, freq, amp) => {
    p.tail.side += amp * sinC(freq * t);
    p.tail.curlSide += amp * 1.1 * (sinC(freq * t - 0.16) + sinC(0.16));
  };
  const pant = (p, amp, t, freq) => {
    p.mouth.open = max(p.mouth.open, amp * (0.5 + 0.1 * sinC(freq * t)));
  };
  const flopEars = (p, splayL, splayR, pitch = 0) => {
    p.earL.splay += splayL; p.earR.splay += splayR;
    p.earL.pitch += pitch; p.earR.pitch += pitch;
  };
  const TURN_PHASES = { legFL: 0, legBR: 0.04, legFR: 0.5, legBL: 0.54 };
  function circleSteps(p, yaw, arc, duty, liftH, weight) {
    for (const leg in TURN_PHASES) {
      const cyc = frac(yaw / arc - TURN_PHASES[leg]);
      const lp = p[leg];
      let ang, lift = 0, curl = 0;
      if (cyc < duty) ang = arc * (duty / 2 - cyc);
      else {
        const u = (cyc - duty) / (1 - duty);
        ang = arc * duty * (ss(0, 1, u) - 0.5);
        lift = sin(PI * u);
        curl = lift * lift;
      }
      ang *= weight;
      const x = lp.x, z = lp.z;
      lp.x = x * cos(ang) + z * sin(ang);
      lp.z = z * cos(ang) - x * sin(ang);
      lp.y += liftH * weight * lift;
      lp.curl = max(lp.curl, 0.9 * weight * curl);
    }
  }
  function dogShake(p, t, a, b, cycles) {
    if (t <= a || t >= b) return;
    const u = (t - a) / (b - a);
    const env = Math.pow(sin(PI * u), 1.2);
    const w = sinC(cycles * u);
    const earW = sinC(cycles * u - 0.17);
    p.head.roll += 17 * DEG * env * w;
    p.head.yaw += 14 * DEG * env * w;
    p.chest.roll += 6 * DEG * env * sinC(cycles * u - 0.1);
    p.pelvis.roll += 5 * DEG * env * sinC(cycles * u - 0.22);
    flopEars(p, env * (0.55 - 0.5 * earW), env * (0.55 + 0.5 * earW));
    p.tail.side -= 0.3 * env * sinC(cycles * u - 0.3);
    p.eyes.open *= 1 - 0.95 * ss(0, 0.2, u) * (1 - ss(0.8, 1, u));
  }

  const DOG_SLEEP_BASE = over(CAT_IDLE, {
    pelvis: { x: 0, y: 11.5, z: -15, roll: 0 },
    chest: { x: 0, y: 12, z: 6, roll: 0 },
    head: { x: 3, y: 21.8, z: 21, yaw: 20 * DEG, pitch: 9 * DEG, roll: 7 * DEG },
    earL: { pitch: 0, splay: 0 }, earR: { pitch: 0, splay: 0 },
    legFL: { x: 13, y: 0, z: 45, curl: 0 }, legFR: { x: -9, y: 0, z: 43, curl: 0 },
    legBL: { x: 21, y: 0, z: -9, curl: 0 }, legBR: { x: -20, y: 0, z: -10, curl: 0 },
    tail: { lift: -8 * DEG, side: 66 * DEG, curlUp: 0, curlSide: 62 * DEG },
    eyes: { open: 0 }, shadow: { scale: 1.05 },
  });
  function dogSleep(t) {
    const p = clone(DOG_SLEEP_BASE);
    const breath = 0.5 - 0.5 * cosC(t);
    p.root.squash = 1 + 0.035 * breath;
    p.chest.y += 1.4 * breath;
    p.pelvis.y += breath;
    p.head.y += 0.6 * (0.5 - 0.5 * cosC(t - 0.08));
    const dream = bump(t, 0.7, 0.03) + 0.7 * bump(t, 0.77, 0.03);
    p.earL.splay += 0.25 * dream;
    p.tail.curlSide += 16 * DEG * dream;
    p.fx.zzz = 1;
    p.fx.phase = t;
    return p;
  }
  const DOG_SLEEP_0 = dogSleep(0);

  const dogLieSeq = (() => {
    const sit = over(CAT_SIT, { head: { pitch: 3 * DEG } });
    const circle = over(CAT_IDLE, { pelvis: { y: 21, z: -14 }, chest: { y: 21, z: 11 }, head: { y: 38, z: 21, yaw: 16 * DEG, pitch: 17 * DEG }, tail: { lift: 34 * DEG, curlUp: 40 * DEG } });
    const lower = over(DOG_SLEEP_0, { pelvis: { y: 13 }, chest: { y: 13.5, z: 6 }, head: { x: 1, y: 33, z: 23, yaw: 12 * DEG, pitch: 4 * DEG, roll: 2 * DEG }, eyes: { open: 0.6 }, fx: { zzz: 0 } });
    const settle = over(DOG_SLEEP_0, { root: { squash: 0.95 }, head: { y: 20.5 }, fx: { zzz: 0 } });
    return seq([[0, CAT_IDLE], [0.15, sit], [0.19, sit], [0.29, circle], [0.6, circle], [0.75, lower], [0.81, over(lower, { head: { y: 32 } })], [0.92, settle], [1, DOG_SLEEP_0]], { tail: 0.03, earL: 0.02, earR: 0.02, head: 0.015 });
  })();

  function dogLieDown(t) {
    const p = dogLieSeq(t);
    const spin = ss(0.22, 0.68, t) * 0.45 + clamp((t - 0.22) / 0.46) * 0.55;
    const yaw = TAU * spin;
    const w = win(t, 0.21, 0.69, 0.08);
    p.root.yaw = yaw;
    circleSteps(p, yaw, TAU / 4, 0.56, 8, w);
    const sp = (yaw / TAU) * 4;
    p.chest.y += 1.2 * w * cosC(2 * sp);
    p.pelvis.y += 1.1 * w * cosC(2 * sp - 0.2);
    p.head.y += 1.5 * w * cosC(2 * sp - 0.15);
    p.pelvis.roll += 4 * DEG * w * sinC(sp);
    flopEars(p, 0.12 * w * (1 + cosC(2 * sp - 0.3)), 0.12 * w * (1 + cosC(2 * sp - 0.3)));
    flopEars(p, 0.35 * bump(t, 0.91, 0.06), 0.35 * bump(t, 0.91, 0.06));
    p.tail.side += 0.3 * win(t, 0.02, 0.26, 0.06) * sinC(t * 14);
    p.fx.zzz = ss(0.93, 1, t);
    p.fx.phase = 0;
    return p;
  }

  const dogWakeSeq = (() => {
    const lift = over(DOG_SLEEP_0, { head: { y: 30, z: 25, yaw: 10 * DEG, pitch: 2 * DEG, roll: 8 * DEG }, eyes: { open: 0.6 }, fx: { zzz: 0 } });
    const push = over(CAT_IDLE, { pelvis: { y: 22, z: -15 }, chest: { y: 17, z: 7 }, head: { y: 37, z: 20, pitch: 4 * DEG }, legFL: { z: 24 }, legFR: { z: 24 }, eyes: { open: 0.7 } });
    const bow = over(CAT_IDLE, { pelvis: { y: 32, z: -18 }, chest: { y: 13, z: 7 }, head: { y: 30, z: 20, pitch: -8 * DEG }, legFL: { x: 11, z: 38 }, legFR: { x: -11, z: 38 }, legBL: { x: 11, z: -18 }, legBR: { x: -11, z: -18 }, tail: { lift: 70 * DEG }, eyes: { open: 0 } });
    const yawn = over(bow, { pelvis: { y: 33.5, z: -19 }, chest: { y: 11.5 }, head: { y: 28.5, pitch: -15 * DEG }, legFL: { z: 40 }, legFR: { z: 40 }, mouth: { open: 0.75 } });
    const up = over(CAT_IDLE, { chest: { y: 30.5, z: 15 }, head: { y: 54, z: 24 }, eyes: { open: 0.8 } });
    return seq([[0, DOG_SLEEP_0], [0.13, lift], [0.2, over(lift, { head: { y: 31, roll: -4 * DEG } })], [0.34, push], [0.46, bow], [0.59, yawn], [0.72, up], [0.92, CAT_IDLE], [1, CAT_IDLE]], { tail: 0.03, earL: 0.02, earR: 0.02 });
  })();

  function dogWake(t) {
    const p = dogWakeSeq(t);
    p.fx.zzz = 1 - ss(0, 0.09, t);
    p.fx.phase = 0;
    p.legFL.y += 4 * bump(t, 0.27, 0.05) + 3 * bump(t, 0.4, 0.05) + 5 * bump(t, 0.66, 0.05);
    p.legFR.y += 4 * bump(t, 0.31, 0.05) + 3 * bump(t, 0.43, 0.05) + 5 * bump(t, 0.7, 0.05);
    p.eyes.open *= 1 - bump(t, 0.17, 0.03);
    dogShake(p, t, 0.71, 0.9, 4);
    p.tail.side += 0.45 * win(t, 0.46, 0.7, 0.06) * sinC(t * 20) + 0.4 * win(t, 0.88, 1, 0.05) * sinC(t * 20);
    return p;
  }

  function dogStretch(t, height, baseFn) {
    const p = baseFn(t, height);
    const h = clamp(height / 34);
    p.head.y += 3.5 - 2 * h;
    p.head.pitch -= 9 * DEG;
    p.head.roll += 5 * DEG * sinC(t);
    p.pelvis.y += 1.2 * (0.5 - 0.5 * cosC(4 * t));
    p.earL.pitch = p.earR.pitch = 0.04;
    p.earL.splay = p.earR.splay = 0.08 + 0.06 * cosC(4 * t - 0.2);
    p.tail.side = 0;
    p.tail.curlSide = 0;
    wag(p, t, 8, 34 * DEG);
    p.pelvis.x += 1.5 * sinC(8 * t - 0.1);
    pant(p, 1, t, 8);
    return p;
  }

  function dogBark(p, amp, loud, clock, baseScream) {
    const pulse = clock / 0.36;
    const wave = Math.pow(0.5 - 0.5 * cosC(pulse - 0.02), 0.7);
    const c = clamp(amp);
    const prevOpen = p.mouth.open;
    const prevHappy = p.eyes.happy;
    p.mouth.open = 0;
    baseScream(p, amp * (0.3 + 0.7 * wave), loud, clock);
    p.mouth.open = mix(prevOpen, c * (0.3 + 0.75 * wave) * (0.7 + 0.3 * loud), ss(0, 0.3, c));
    p.fx.meow = max(p.fx.meow, c);
    p.eyes.happy = max(prevHappy, ss(0.3, 0.7, c));
    const push = c * (0.55 + 0.45 * loud);
    p.head.pitch -= 5 * DEG * push * wave;
    p.head.z += 2.5 * push * wave;
    p.chest.y += 1.5 * push * wave;
    p.pelvis.y -= push * wave;
    p.earL.pitch = p.earR.pitch = mix((p.earL.pitch + p.earR.pitch) / 2, 0.15, c);
    p.earL.splay = p.earR.splay = mix((p.earL.splay + p.earR.splay) / 2, 0.1 + 0.6 * Math.pow(0.5 - 0.5 * cosC(pulse - 0.2), 0.7), c);
    return p;
  }

  const origScream = CatClips.scream;
  const origStretch = CatClips.stretchAt;
  const isDog = () => (CatRig.ANIMALS[CatClips.animal] || {}).kind === 'dog';

  const breedTraits = { dog: {} };
  const CURL_WAG = { idle: [9, 0.34], walk: [2, 0.3], run: [2, 0.2], sit: [10, 0.36], loading: [5, 0.26], stretch: [8, 0.5], purr360: [12, 0.6, 0.05, 0.97], wake: [20, 0.4, 0.46, 1], lieDown: [14, 0.3, 0.02, 0.26] };

  function applyBreedTrait(p, clipName, t) {
    const tr = breedTraits[CatClips.animal];
    if (!tr) return p;
    if (!tr.curl) return (tr.trait && tr.trait(p, clipName, t)) || p;
    const cfg = CURL_WAG[clipName];
    const amp = cfg ? cfg[1] * (cfg[2] == null ? 1 : win(t, cfg[2], cfg[3], 0.06)) : 0;
    const sideW = cfg ? sinC(cfg[0] * t) * amp : 0;
    const curlW = cfg ? (sinC(cfg[0] * t - 0.12) - (cfg[2] == null ? sinC(-0.12) : 0)) * amp : 0;
    Object.assign(p.tail, { lift: tr.curl.lift, curlUp: tr.curl.up, side: tr.curl.side + sideW, curlSide: tr.curl.out + 0.5 * curlW, wave: 0, phase: 0, ground: 0 });
    return (tr.trait && tr.trait(p, clipName, t)) || p;
  }

  CatClips.scream = (p, amp, loud, clock) => (isDog() ? dogBark(p, amp, loud, clock, origScream) : origScream(p, amp, loud, clock));
  CatClips.stretchAt = (t, height) => (isDog() ? applyBreedTrait(dogStretch(t, height, origStretch), 'stretch', t) : origStretch(t, height));

  CatClips.own.dog = {
    idle(t, yaw, base) {
      const p = base(t);
      wag(p, t, 9, 24 * DEG);
      const tilt = win(t, 0.4, 0.8, 0.09);
      p.head.roll += 12 * DEG * tilt;
      p.head.y -= tilt;
      p.pelvis.x += 0.8 * sinC(9 * t);
      return p;
    },
    walk(t, yaw, base) {
      const p = base(t);
      wag(p, t, 2, 26 * DEG);
      const bounce = 0.5 + 0.5 * cosC(2 * t - 0.55);
      p.earL.pitch = p.earR.pitch = 0.05;
      flopEars(p, 0.05 + 0.2 * bounce, 0.05 + 0.2 * bounce);
      p.pelvis.roll += 2 * DEG * sinC(2 * t);
      return p;
    },
    run(t, yaw, base) {
      const p = base(t);
      const bounce = 0.5 + 0.5 * cosC(t - 0.72);
      p.earL.pitch = p.earR.pitch = 0.75 - 0.35 * bounce;
      p.earL.splay = p.earR.splay = 0.15 + 0.75 * bounce;
      p.tail.lift += 12 * DEG;
      p.tail.curlUp += 10 * DEG;
      pant(p, 1, t, 1);
      return p;
    },
    sit(t, yaw, base) {
      const p = base(t);
      const env = win(t, 0.05, 0.93, 0.05);
      p.earR.splay = p.earR.pitch = 0;
      p.tail.curlSide = -100 * DEG;
      p.tail.side = 128 * DEG;
      p.tail.curlUp = 0;
      wag(p, t, 10, 17 * DEG);
      p.chest.y += 0.5 * env * (0.5 - 0.5 * cosC(16 * t));
      pant(p, env, t, 16);
      p.head.pitch -= 4 * DEG * env;
      return p;
    },
    loading(t, yaw, base) {
      const p = base(t);
      const tL = win(t, 0.1, 0.48, 0.08);
      const tR = win(t, 0.56, 0.94, 0.08);
      p.head.roll += 3 * DEG * tL - 17 * DEG * tR;
      p.head.pitch += 7 * DEG;
      p.head.x += 1.5 * tL - 2 * tR;
      p.head.yaw -= 8 * DEG * tR;
      p.earL.splay = p.earR.splay = 0;
      const perk = 0.14 * (bump(t, 0.19, 0.07) + bump(t, 0.65, 0.07));
      flopEars(p, perk, perk);
      p.tail.curlSide = -100 * DEG;
      p.tail.side = 128 * DEG;
      wag(p, t, 5, 13 * DEG);
      return p;
    },
    lieDown: dogLieDown,
    sleep: dogSleep,
    wake: dogWake,
    purr360(t, yaw, base) {
      const p = base(t);
      const env = win(t, 0.05, 0.97, 0.09);
      const bounce = 0.5 + 0.5 * cosC(12 * t - 0.2);
      p.fx.purr = 0;
      p.tail.wave = 0;
      p.tail.curlSide = 0;
      p.tail.lift = mix(p.tail.lift, 62 * DEG, env);
      p.tail.curlUp = mix(p.tail.curlUp, 45 * DEG, env);
      p.tail.side = 0;
      const w = env * sinC(12 * t);
      p.tail.side += 42 * DEG * w;
      p.tail.curlSide += 50 * DEG * env * sinC(12 * t - 0.15) + CAT_IDLE.tail.curlSide * (1 - env);
      p.pelvis.x += 2.6 * w;
      p.pelvis.roll -= 6 * DEG * w;
      p.chest.x -= 1.2 * w;
      flopEars(p, 0.1 * env + 0.4 * env * bounce, 0.1 * env + 0.4 * env * bounce);
      pant(p, win(t, 0.1, 0.92, 0.07), t, 9);
      return p;
    },
    spinFall(t, yaw, base) {
      const p = base(t);
      const spin = win(t, 0.07, 0.46, 0.06);
      flopEars(p, 0.75 * spin, 0.75 * spin);
      p.earL.pitch *= 1 - spin;
      p.earR.pitch *= 1 - spin;
      pant(p, win(t, 0.6, 0.87, 0.04), t, 14);
      return p;
    },
    stretch: t => CatClips.stretchAt(t, 0),
    meow: t => CatClips.scream(clone(CAT_IDLE), CatClips.meowAt(t), 1, t * 1.1),
    roll(t, yaw, base) {
      const p = base(t);
      const b = Math.pow(0.5 + 0.5 * cos(TAU * t - 130 * DEG), 1.5);
      p.root.y = 2 * b;
      p.shadow.scale = 1 - 0.06 * b;
      p.earL.pitch = p.earR.pitch = 2;
      p.earL.splay = p.earR.splay = -0.1;
      return p;
    },
  };

  function deriveDogBreed(name, traitDef) {
    breedTraits[name] = traitDef;
    const baseDog = CatClips.own.dog;
    const own = (CatClips.own[name] = {});
    for (const clipName of CatClips.names) {
      own[clipName] = clipName === 'stretch'
        ? baseDog.stretch
        : clipName === 'meow'
          ? t => CatClips.scream(own.idle(0, 0, () => clone(CAT_IDLE)), CatClips.meowAt(t), 1, t * 1.1)
          : (t, yaw, fallback) => applyBreedTrait(baseDog[clipName] ? baseDog[clipName](t, yaw, fallback) : fallback(t, yaw), clipName, t);
    }
  }

  deriveDogBreed('pug', {
    curl: { lift: 0.05, up: 5.5, side: 0, out: 0.12 },
    trait(p, clip, t) {
      if (clip === 'sit' || clip === 'loading') { p.tail.lift = 0; p.tail.curlUp = 4.4; }
      if (clip === 'roll') { p.tail.lift = 1.4; p.tail.curlUp = 6; }
      if (clip === 'sit') p.head.roll += 17 * DEG * win(t, 0.2, 0.44, 0.05) - 15 * DEG * win(t, 0.58, 0.8, 0.05);
      if (clip === 'walk' || clip === 'run') {
        const w = sinC(t - 0.1) * (clip === 'walk' ? 1 : 0.5);
        p.pelvis.roll += 6 * DEG * w;
        p.pelvis.x += 1.6 * w;
        p.chest.roll += 4 * DEG * w;
      }
    },
  });

  deriveDogBreed('dachshund', {
    trait(p, clip, t) {
      if (clip === 'idle') {
        const sniff = win(t, 0.28, 0.92, 0.25);
        p.head.roll -= 12 * DEG * sniff;
        p.head.y -= 7 * sniff;
        p.head.z += 2 * sniff;
        p.head.pitch += DEG * sniff * (17 + 4 * sinC(9 * t));
        p.head.yaw += 14 * DEG * sniff * sinC(4 * t);
      }
      if (clip === 'roll') {
        for (const part of ['pelvis', 'chest', 'head']) {
          p[part].y += 10;
          p[part].z += part === 'pelvis' ? 8 : -8;
        }
        p.head.z -= 4;
        p.head.pitch += 0.25;
      }
    },
  });
}
