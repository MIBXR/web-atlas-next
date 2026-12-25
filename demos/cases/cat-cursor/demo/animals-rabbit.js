// Unlocked Grey rabbit: tall articulated pink-lined ears, fluffy cotton tail, hind foot pads,
// hopping walk/run gait, double binky jump ("Jump for joy"), and hind-foot thumping ("THUMP!").

const { sin, cos, sqrt, max, min, abs, PI, hypot } = Math;
const TAU = PI * 2;

const RAB_CFG = {
  head: 0.84,
  skull: [22.5, 20.5, 21.5],
  cheek: [9, 8.5, 9.5],
  cx: 12,
  cy: -8,
  cz: 8,
  earLen: 35,
  earW: 6.6,
  earT: 4,
  earX: 8.5,
  earY: 12,
  earZ: -3,
  splay: 0.2,
  fold: [0, 0],
};

const RAB_LETTERS = {
  T: [8, [[-0.2, 0.3], [8.3, -0.1]], [[4.2, 0.2], [3.9, 10.3]]],
  H: [8.2, [[0.3, -0.3], [0.1, 10.2]], [[8, -0.2], [8.1, 10]], [[0.2, 5.2], [8, 4.8]]],
  U: [8.4, [[0.1, -0.2], [0, 4.2], [0.5, 7.6], [1.9, 9.6], [4.1, 10.2], [6.3, 9.6], [7.8, 7.5], [8.2, 4], [8.3, -0.4]]],
  M: [10.6, [[0.2, 10.3], [0.9, 0.1], [4.7, 6.6], [8.5, -0.3], [9.5, 10]]],
  P: [7, [[0.4, 10.3], [0.2, 0]], [[0.1, 0.2], [4.4, -0.1], [6.6, 1.2], [6.8, 3.4], [5.2, 5.2], [0.4, 5.8]]],
};

function makeEllipsoidFrame(h, center, axes) {
  const cam = { x: 0, y: h.SE, z: h.CE };
  const q = h.nrm(h.V(...axes.map(a => h.dot(a, cam) / h.dot(a, a))));
  const e1 = h.nrm(h.cross(abs(q.y) < 0.9 ? h.V(0, 1, 0) : h.V(1, 0, 0), q));
  const e2 = h.cross(q, e1);
  const c2D = h.project(center);
  const a2D = axes.map(h.project);
  return {
    q, e1, e2,
    at: (u, v, w) => [c2D.x + a2D[0].x * u + a2D[1].x * v + a2D[2].x * w, c2D.y + a2D[0].y * u + a2D[1].y * v + a2D[2].y * w],
    depth: c2D.depth,
    rim(ang) {
      const ca = cos(ang), sa = sin(ang);
      return this.at(e1.x * ca + e2.x * sa, e1.y * ca + e2.y * sa, e1.z * ca + e2.z * sa);
    },
  };
}

const tracePoly = (ctx, pts) => {
  pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
  ctx.closePath();
};

const traceCapsule2D = (ctx, p0, r0, p1, r1) => {
  const d = hypot(p1.x - p0.x, p1.y - p0.y);
  const a = Math.atan2(p1.y - p0.y, p1.x - p0.x);
  const half = Math.acos(max(-1, min(1, (r0 - r1) / max(d, 0.001))));
  if (d <= abs(r0 - r1)) {
    const [pt, r] = r0 > r1 ? [p0, r0] : [p1, r1];
    ctx.moveTo(pt.x + r, pt.y);
    ctx.arc(pt.x, pt.y, r, 0, TAU);
    return;
  }
  ctx.arc(p0.x, p0.y, r0, a + half, a - half + TAU);
  ctx.arc(p1.x, p1.y, r1, a - half, a + half);
  ctx.closePath();
};

const traceRim = (ctx, ef, n = 28) => tracePoly(ctx, Array.from({ length: n }, (_, i) => ef.rim((i / n) * TAU)));

function fillSphericalCap(ctx, h, ef, axis, cut, color, segs = 24) {
  axis = h.nrm(axis);
  const q = ef.q;
  const dq = h.dot(axis, q);
  const r = sqrt(1 - cut * cut);
  const perp = h.sub(q, h.V(axis.x * dq, axis.y * dq, axis.z * dq));
  const pl = h.len(perp);
  const e1 = h.nrm(perp, abs(axis.y) < 0.9 ? h.nrm(h.V(axis.z, 0, -axis.x)) : h.V(1, 0, 0));
  const e2 = h.cross(axis, e1);
  const cVal = pl < 1e-5 ? (dq > 0 ? -2 : 2) : (-cut * dq) / (r * pl);
  if (cVal >= 1 && dq < cut) return;
  const pts = [];
  const halfArc = cVal >= 1 ? 0 : cVal <= -1 ? PI : Math.acos(cVal);
  const capPt = ang => {
    const rc = r * cos(ang), rs = r * sin(ang);
    return h.V(axis.x * cut + e1.x * rc + e2.x * rs, axis.y * cut + e1.y * rc + e2.y * rs, axis.z * cut + e1.z * rc + e2.z * rs);
  };
  ctx.fillStyle = color;
  ctx.beginPath();
  if (!halfArc) {
    traceRim(ctx, ef, 40);
  } else {
    const n = max(6, Math.ceil((segs * halfArc) / PI));
    for (let i = 0; i <= n; i++) {
      const p = capPt(halfArc * ((2 * i) / n - 1));
      pts.push(ef.at(p.x, p.y, p.z));
    }
    if (halfArc < PI) {
      const pEnd = capPt(halfArc);
      const a0 = Math.atan2(h.dot(pEnd, ef.e2), h.dot(pEnd, ef.e1));
      const diff = Math.atan2(h.dot(axis, ef.e2), h.dot(axis, ef.e1)) - a0;
      const sweep = Math.atan2(sin(diff), cos(diff));
      const steps = Math.ceil(abs(sweep) * 6);
      for (let i = 1; i < 2 * steps; i++) pts.push(ef.rim(a0 + (sweep * i) / steps));
    }
    tracePoly(ctx, pts);
  }
  ctx.fill();
}

const MUZZLE_MASK = (() => {
  const unit = v => { const l = hypot(...v); return v.map(x => x / l); };
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const radii = [];
  const lobes = [[unit([0.3, -0.52, 0.85]), 0.86], [unit([-0.3, -0.52, 0.85]), 0.86]];
  const center = unit([0, -0.55, 0.9]);
  const e1 = [1, 0, 0];
  const e2 = [0, center[2], -center[1]];
  const dir = (a, r) => [0, 1, 2].map(k => center[k] * cos(r) + (e1[k] * cos(a) + e2[k] * sin(a)) * sin(r));
  for (let i = 0; i < 64; i++) {
    let r = 1.6;
    while (r > 0.1 && !lobes.some(([l, cut]) => dot3(dir((i / 64) * TAU, r), l) > cut)) r -= 0.005;
    radii.push(r);
  }
  for (let pass = 0; pass < 6; pass++) {
    const prev = radii.slice();
    for (let i = 0; i < 64; i++) radii[i] = (prev[(i + 63) % 64] + 2 * prev[i] + prev[(i + 1) % 64]) / 4;
  }
  return radii.map((r, i) => {
    const d = dir((i / 64) * TAU, r);
    return { x: d[0], y: d[1], z: d[2] };
  });
})();

function fillMuzzleLight(ctx, h, ef, color) {
  const pts3 = MUZZLE_MASK;
  const n = pts3.length;
  const vis = pts3.map(p => h.dot(p, ef.q));
  let start = 0;
  while (start < n && vis[start] > 0) start++;
  if (start < n) {
    let hidden = 0;
    while (hidden < n && vis[(start + hidden) % n] <= 0) hidden++;
    if (hidden === n) return;
  }
  const out = [];
  const edgeAngle = (a, b) => {
    const p = h.lerpV(pts3[a], pts3[b], vis[a] / (vis[a] - vis[b]));
    return Math.atan2(h.dot(p, ef.e2), h.dot(p, ef.e1));
  };
  let exitA = null, firstEnterA = null;
  const arcTo = (a0, a1) => {
    let da = (a1 - a0) % TAU;
    if (da < 0) da += TAU;
    if (da > PI * 1.5) da -= TAU;
    const steps = Math.ceil(abs(da) * 6);
    for (let i = 1; i < steps; i++) out.push(ef.rim(a0 + (da * i) / steps));
  };
  for (let i = 0; i < n; i++) {
    const a = (start + i) % n, b = (a + 1) % n;
    if (vis[a] > 0) out.push(ef.at(pts3[a].x, pts3[a].y, pts3[a].z));
    if ((vis[a] > 0) !== (vis[b] > 0)) {
      const ang = edgeAngle(a, b);
      if (vis[b] > 0) {
        if (exitA != null) arcTo(exitA, ang);
        else firstEnterA = ang;
      } else {
        exitA = ang;
      }
      out.push(ef.rim(ang));
    }
  }
  if (exitA != null && firstEnterA != null) arcTo(exitA, firstEnterA);
  ctx.fillStyle = color;
  ctx.beginPath();
  tracePoly(ctx, out);
  ctx.fill();
}

const scaleVec = (v, s) => ({ x: v.x * s, y: v.y * s, z: v.z * s });

export function registerRabbit(CatRig, CatClips) {
  const { sin: sinC, cos: cosC, clamp, mix, ss, bump, win, clone, over, add, seq, frac, DEG } = CatClips.tools;

  const cheekBlob = { x: RAB_CFG.cx, y: RAB_CFG.cy, z: RAB_CFG.cz, r: RAB_CFG.cheek };
  const earProfile = u => 0.62 + 0.38 * Math.sin((Math.min(1, u / 0.62) * PI) / 2) - 0.5 * Math.pow(clamp((u - 0.62) / 0.38), 2);

  function buildEarChain(side, earPose, tipCurl, steps) {
    const out = [];
    const cur = { x: side * RAB_CFG.earX, y: RAB_CFG.earY, z: RAB_CFG.earZ };
    const dl = RAB_CFG.earLen / steps;
    const fold = RAB_CFG.fold[side > 0 ? 0 : 1];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const pitch = -(clamp(earPose.pitch, -0.6, 2.4) * mix(0.8, 1.06, u) + (0.12 + tipCurl) * u * u);
      const splay = -(RAB_CFG.splay + clamp(earPose.splay, -0.7, 2.2) - 0.16 * u + fold * ss(0.3, 0.62, u)) * side;
      const w = earProfile(u);
      out.push({ x: cur.x, y: cur.y, z: cur.z, a: pitch, b: splay, hw: RAB_CFG.earW * w, hh: 2.6 + 0.6 * w, th: RAB_CFG.earT * w });
      cur.x += -Math.sin(splay) * cos(pitch) * dl;
      cur.y += cos(splay) * cos(pitch) * dl;
      cur.z += sin(pitch) * dl;
    }
    return out;
  }

  let currentTipCurl = 0;
  const earSlices = (side, earPose, hiRes) => buildEarChain(side, earPose, currentTipCurl, hiRes ? 12 : 7).reverse();

  function adjustPose(pose, h) {
    for (const ch in RAB_LETTERS) if (!h.LETTERS[ch]) h.LETTERS[ch] = RAB_LETTERS[ch];
    pose = clone(pose);
    const p = pose.pelvis, c = pose.chest, hd = pose.head;
    const dx = hd.x - c.x, dy = hd.y - c.y, dz = hd.z - c.z, spineH = c.y - p.y;
    p.y = 3.5 + 0.74 * p.y;
    c.y = p.y - 2 + 0.86 * spineH;
    p.z *= 0.72;
    c.z *= 0.74;
    hd.x = c.x + 0.85 * dx;
    hd.y = c.y + 0.76 * dy;
    hd.z = c.z + 0.66 * dz + 2.5;
    const fl = pose.legFL, fr = pose.legFR;
    const reachUp = ss(8, 34, min(fl.y, fr.y)) * ss(28, 38, min(fl.z, fr.z));
    c.y += 7 * reachUp; c.z += 5 * reachUp;
    hd.y += 7 * reachUp; hd.z += 4 * reachUp;
    const open = pose.eyes.open;
    pose.eyes.open = open < 0.42 ? 0.1 * open : mix(0.042, max(open, 0.6), ss(0.42, 0.5, open));
    pose.rab = { tip: clamp(pose.tail.wave, -1.6, 2.2), nose: sin(pose.tail.phase) };
    const slope = clamp(Math.atan2(c.y - p.y, max(4, hypot(c.x - p.x, c.z - p.z))), -0.6, 0.5) * (1 - ss(8, 18, spineH));
    Object.assign(pose.tail, { lift: mix(180, mix(-42 - 22 * slope, 12, ss(8, 18, spineH)), clamp(pose.tail.ground)) * DEG, curlUp: 0, side: 0, curlSide: 0, wave: 0, phase: 0, ground: 0 });
    return pose;
  }

  const hindFootPads = (skel, pose, h) => ['legBL', 'legBR'].map(name => {
    const leg = skel[name];
    return [{ p: h.add(leg.foot, leg.dir, -1), r: 4.4 }, { p: h.add(leg.foot, leg.dir, 7), r: 3.9 }];
  });

  function traceCheekHull(ctx, h, skel, cheek, scale) {
    const ha = skel.headAxes;
    const axes = [ha.x, ha.y, ha.z].map(h.project);
    const center = h.project(h.hp(skel, 0, cheek.y * scale, cheek.z * scale));
    const ox = axes[0].x * cheek.x * scale;
    const oy = axes[0].y * cheek.x * scale;
    const pts = [];
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * TAU, ca = cos(a), sa = sin(a);
      const w = axes.map((ax, k) => (ax.x * ca + ax.y * sa) * cheek.r[k] * scale);
      const len = hypot(...w) || 1;
      const side = ox * ca + oy * sa > 0 ? 1 : -1;
      let px = center.x + side * ox, py = center.y + side * oy;
      axes.forEach((ax, k) => { px += (ax.x * cheek.r[k] * scale * w[k]) / len; py += (ax.y * cheek.r[k] * scale * w[k]) / len; });
      pts.push([px, py]);
    }
    if (pts.reduce((acc, p, i) => { const nxt = pts[(i + 1) % pts.length]; return acc + p[0] * nxt[1] - nxt[0] * p[1]; }, 0) < 0) pts.reverse();
    tracePoly(ctx, pts);
  }

  function paintRabbit(ctx, skel, pose, h, { coat }) {
    const { V, project, smooth } = h;
    const ha = skel.headAxes;
    const sk = h.DIM.skull;
    const headDepth = project(skel.head).depth;
    const up = h.up(skel);
    const spineDir = h.nrm(h.sub(skel.chest, skel.pelvis), V(0, 1, 0));
    const dorsal = h.back(skel);
    const sideAxis = h.cross(dorsal, spineDir);
    const halfSpine = h.len(h.sub(skel.chest, skel.pelvis)) / 2;
    const bodyR = 17.5;
    const bodyFrame = makeEllipsoidFrame(h, h.lerpV(skel.pelvis, skel.chest, 0.55), [scaleVec(sideAxis, bodyR), scaleVec(dorsal, bodyR), scaleVec(spineDir, halfSpine + bodyR)]);
    const notRolled = 1 - smooth(pose.rab.tip, 0.75, 1.15);
    const bellyVis = notRolled * max(smooth(up, 0.5, 0.9), smooth(h.dot(bodyFrame.q, V(0, -1, 0.35)), 0.3, 0.6));
    if (bellyVis > 0) fillSphericalCap(ctx, h, bodyFrame, V(0, -1, 0.35), mix(1, 0.5, bellyVis), coat.light);

    const limbs = ['legFL', 'legFR', 'legBL', 'legBR'].map(name => {
      const leg = skel[name];
      const top = project(leg._front ? h.lerpV(leg.hip, skel.chest, 0.22) : leg.knee);
      const paw = project(leg.paw);
      const foot = project(leg.foot);
      const raised = leg._front ? max(smooth(leg.paw.y - pose.root.y, 12, 24), 1 - smooth(up, 0.35, 0.55)) : 1;
      const over = notRolled * raised * smooth(foot.depth - bodyFrame.depth, -16, -8);
      return {
        over,
        top: min(over, smooth(foot.depth - headDepth, 6, 12)),
        draw(w) {
          if (w <= 0) return;
          ctx.fillStyle = coat.fur;
          ctx.beginPath();
          if (leg._front) traceCapsule2D(ctx, top, 5.2 * w, paw, 4.8 * w);
          else traceCapsule2D(ctx, top, 9.5 * w, paw, 5 * w);
          ctx.fill();
          ctx.beginPath();
          traceCapsule2D(ctx, paw, 4.8 * w, foot, 5 * w);
          ctx.fill();
        },
      };
    });
    for (const l of limbs) l.draw(l.over);

    const headFront = smooth(headDepth - bodyFrame.depth, -8, 0);
    if (headFront > 0) {
      const headFrame = makeEllipsoidFrame(h, skel.head, [scaleVec(ha.x, sk[0] * 1.08), scaleVec(ha.y, sk[1] * 1.06), scaleVec(ha.z, sk[2] * 1.05)]);
      ctx.save();
      ctx.beginPath();
      h.lump(ctx, skel, 0, 0, 0, sk[0] * headFront, sk[1] * headFront, sk[2] * headFront);
      traceCheekHull(ctx, h, skel, cheekBlob, headFront);
      ctx.fillStyle = coat.fur;
      ctx.fill();
      ctx.clip();
      fillMuzzleLight(ctx, h, headFrame, coat.light);
      ctx.restore();
    }

    // Pink inner ears
    const ears = [1, -1].map(side => {
      const chain = buildEarChain(side, side > 0 ? pose.earL : pose.earR, pose.rab.tip, 12);
      const inner = [], spine = [];
      let peak = 0;
      chain.forEach((sl, i) => {
        const ca = cos(sl.a), sa = sin(sl.a), cb = cos(sl.b), sb = sin(sl.b);
        const wp = h.hp(skel, sl.x, sl.y, sl.z);
        const toWorld = (x, y, z) => V(ha.x.x * x + ha.y.x * y + ha.z.x * z, ha.x.y * x + ha.y.y * y + ha.z.y * z, ha.x.z * x + ha.y.z * y + ha.z.z * z);
        const sideW = toWorld(cb, sb, 0);
        const frontW = toWorld(sb * sa, -cb * sa, ca);
        const twist = 0.5 * side;
        const innerN = h.nrm(h.add(scaleVec(frontW, cos(twist)), sideW, sin(twist)));
        const facing = innerN.y * h.SE + innerN.z * h.CE;
        spine.push([project(wp), sl.hw * RAB_CFG.head]);
        if (i > 1 && i < 12) {
          const w = Math.sin(PI * clamp((i - 1) / 11.4)) ** 0.7 * 0.56 * smooth(facing, 0.02, 0.4);
          peak = max(peak, w);
          const ctr = h.add(h.add(wp, frontW, sl.th * cos(twist)), sideW, sl.hw * sin(twist) * 0.7);
          const span = h.add(scaleVec(sideW, cos(twist)), scaleVec(frontW, -sin(twist)));
          inner.push([project(h.add(ctr, span, sl.hw * w)), project(h.add(ctr, span, -sl.hw * w))]);
        }
      });
      return { depth: spine[8][0].depth, P: inner, F: spine, face: peak };
    }).sort((a, b) => a.depth - b.depth);

    ears.forEach((ear, idx) => {
      if (idx && ears[0].face >= 0.05) {
        const radAt = k => ear.F[k][1] * smooth(ear.F[k][0].depth - headDepth, -12, -4);
        ctx.fillStyle = coat.fur;
        for (let k = 3; k < 12; k++) {
          if (radAt(k) > 0 && radAt(k + 1) > 0) {
            ctx.beginPath();
            traceCapsule2D(ctx, ear.F[k][0], radAt(k), ear.F[k + 1][0], radAt(k + 1));
            ctx.fill();
          }
        }
      }
      if (ear.face < 0.05) return;
      const pts = ear.P.map(pair => pair[0]).concat(ear.P.map(pair => pair[1]).reverse());
      const n = pts.length;
      ctx.fillStyle = coat.pink;
      ctx.beginPath();
      ctx.moveTo((pts[n - 1].x + pts[0].x) / 2, (pts[n - 1].y + pts[0].y) / 2);
      pts.forEach((p, i) => {
        const nxt = pts[(i + 1) % n];
        ctx.quadraticCurveTo(p.x, p.y, (p.x + nxt.x) / 2, (p.y + nxt.y) / 2);
      });
      ctx.closePath();
      ctx.fill();
    });

    for (const l of limbs) l.draw(l.top);

    // Fluffy white cotton tail puff
    const tailTip = skel.tail[skel.tail.length - 1];
    const tip2D = project(tailTip);
    const tailVis = smooth(tip2D.depth + 11 - h.depthAt(tip2D.x, tip2D.y, 1 << h.TAIL), 0, 5) * smooth(tip2D.depth - project(skel.pelvis).depth, -17.5, -14);
    if (tailVis > 0) {
      ctx.fillStyle = coat.light;
      ctx.beginPath();
      ctx.arc(tip2D.x, tip2D.y, 5 * tailVis, 0, TAU);
      ctx.fill();
    }
  }

  function drawFace(ctx, skel, pose, h, { coat }) {
    const nose = pose.rab.nose;
    const map = h.decal(skel, 0, -0.17, 0.4);
    const vis = h.smooth(map(0, 0).f, 0.05, 0.22);
    if (vis <= 0) return;
    ctx.globalAlpha *= vis;
    const pts = Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * TAU, sa = sin(a);
      return map(cos(a) * (2.8 + 0.3 * nose) * (sa < 0 ? 1 + 0.6 * sa : 1), 0.6 * nose + sa * (sa > 0 ? 1.4 : 2.3));
    }).filter(p => p.ok);
    if (pts.length > 2) {
      ctx.fillStyle = coat.nose;
      ctx.beginPath();
      tracePoly(ctx, pts.map(p => [p.u, p.v]));
      ctx.fill();
    }
  }

  CatRig.addAnimal('rabbit', {
    kind: 'rabbit',
    bubble: 18,
    coats: {
      rabbit: {
        label: 'Grey rabbit',
        fur: '#98A2AF',
        rim: '#78828F',
        eye: '#FFFFFF',
        lid: '#2E343C',
        pupil: '#14171B',
        spin: [[255, 255, 255], [92, 101, 112]],
        mouth: '#7A1E2A',
        light: '#EDEFF2',
        pink: '#F0A9AC',
        nose: '#E07C86',
      },
    },
    dim: { skull: RAB_CFG.skull, thigh: 11, shin: 10, upper: 10.5, fore: 10.5, tailN: 12, tailLen: 13, tailR0: 5.6, tailR1: 6, eyeAz: 0.52, eyeEl: 0.12, eyeR: 5.5, eyeW: 1.5, spinEl: 0.86, spinR: 6.4, spokeL: 4.7, spokeW: 3 },
    head: RAB_CFG.head,
    headPull: 1,
    scale: 1,
    badge: [24, 54, 0.6],
    body: { pelvis: [18.5, 19.5], mid: [19.5, 18], chest: [13.8, 14.5], neck: [11.5, 13], front: [6.6, 5.4], back: [[10.5, 13], [8.5, 10.5]], paw: 4.6, foot: [4.3, 6.8, 4.9] },
    earMelt: 3,
    earLoose: true,
    word: 'THUMP',
    mouth: false,
    skull: pose => {
      currentTipCurl = pose.rab ? pose.rab.tip : 0;
      return [[Object.assign({}, cheekBlob), Object.assign({}, cheekBlob, { x: -cheekBlob.x })]];
    },
    ears: earSlices,
    lumps: hindFootPads,
    pose: adjustPose,
    paint: paintRabbit,
    face: drawFace,
  });

  // Rabbit animation overrides
  const addScaled = (p, delta, s) => {
    if (s) for (const part in delta) for (const prop in delta[part]) p[part][prop] += delta[part][prop] * s;
    return p;
  };
  const diffPose = (a, b) => {
    const out = {};
    for (const part in a) { out[part] = {}; for (const prop in a[part]) out[part][prop] = a[part][prop] - b[part][prop]; }
    return out;
  };
  const catClip0 = name => {
    const prev = CatClips.animal;
    CatClips.animal = 'cat';
    const out = CatClips.clips[name].pose(0);
    CatClips.animal = prev;
    return out;
  };
  const own = {};
  const tiltEars = (p, pitch, splay = 0) => {
    p.earL.pitch += pitch; p.earR.pitch += pitch;
    p.earL.splay += splay; p.earR.splay += splay;
    return p;
  };
  const twitchNose = (p, t, freq) => {
    p.tail.wave = 0;
    p.tail.phase = TAU * freq * t;
    return p;
  };

  own.idle = (t, yaw, base) => {
    const p = twitchNose(base(t), t, 14);
    const ear = win(t, 0.66, 0.92, 0.06);
    p.earR.splay += 0.3 * ear;
    p.earR.pitch += 0.2 * ear;
    return tiltEars(p, 0.04 * (1 - cosC(t)));
  };

  const hopStride = CatClips.strideLength.walk;
  const HOP_LEGS = { legBL: [0, 0.44], legBR: [0.02, 0.44], legFL: [0.52, 0.4], legFR: [0.6, 0.4] };
  function hopFoot(phase, duty, liftH) {
    phase = frac(phase);
    const half = (hopStride * duty) / 2;
    if (phase < duty) return { z: half - hopStride * phase, y: 0, curl: 0 };
    const air = 1 - duty;
    const u = (phase - duty) / air;
    const vel = -hopStride * air;
    const u2 = u * u, u3 = u2 * u;
    return {
      z: (2 * u3 - 3 * u2 + 1) * -half + (u3 - 2 * u2 + u) * vel + (3 * u2 - 2 * u3) * half + (u3 - u2) * vel,
      y: liftH * Math.pow(sin(PI * Math.pow(u, 0.85)), 1.25),
      curl: Math.pow(sin(PI * Math.pow(u, 0.7)), 2),
    };
  }

  own.walk = (t, yaw, base) => {
    const p = twitchNose(base(t), t, 2);
    for (const leg in HOP_LEGS) {
      const cyc = hopFoot(t - HOP_LEGS[leg][0], HOP_LEGS[leg][1], leg[3] === 'F' ? 9 : 10);
      const lp = p[leg];
      lp.x = (leg[4] === 'L' ? 1 : -1) * 8.6;
      lp.z = (leg[3] === 'F' ? 17 : -17) + cyc.z;
      lp.y = cyc.y;
      lp.curl = 0.6 * cyc.curl;
    }
    const stretch = cosC(t - 0.46);
    Object.assign(p.pelvis, { x: 0, y: 27.5 + 5.5 * cosC(t - 0.72), z: -15.5 - 3 * stretch, roll: 0 });
    Object.assign(p.chest, { x: 0, y: 28.5 + 5 * cosC(t - 0.28), z: 13.5 + 3 * stretch, roll: 0 });
    Object.assign(p.head, { x: 0, y: 53 + 5.5 * cosC(t - 0.33), z: 24 + 3 * stretch, yaw: 0, roll: 0, pitch: 3 * DEG - 7 * DEG * cosC(t - 0.24) });
    tiltEars(p, 0.3 + 0.26 * cosC(t - 0.4) - p.earL.pitch);
    p.earL.splay = p.earR.splay = -0.16;
    p.tail.wave = 0.15 + 0.4 * cosC(t - 0.52);
    p.shadow.scale = 1 - 0.05 * (0.5 + 0.5 * stretch);
    return p;
  };

  own.run = (t, yaw, base) => {
    const p = twitchNose(base(t), t, 2);
    const stretch = cosC(t - 0.36);
    const flight = 0.5 + 0.5 * cosC(2 * t - 0.74);
    p.pelvis.y = 25 + 5 * flight + 6 * cosC(t - 0.74);
    p.chest.y = 26 + 5 * flight + 6 * cosC(t - 0.22);
    p.pelvis.z = -16 - 5 * stretch;
    p.chest.z = 14 + 6 * stretch;
    p.head.y = 47 + 5 * flight + 6 * cosC(t - 0.27);
    p.head.z = 27 + 5 * stretch;
    p.head.pitch = 5 * DEG - 9 * DEG * cosC(t - 0.2);
    p.earL.pitch = p.earR.pitch = 0.95 + 0.25 * cosC(t - 0.36);
    p.earL.splay = p.earR.splay = 0.02;
    p.tail.wave = 0.25 + 0.35 * cosC(t - 0.5);
    return p;
  };

  const sitLift = p => add(p, { pelvis: { y: 1 }, chest: { y: 1 }, head: { y: 1, roll: -0.06 } });
  own.sit = (t, yaw, base) => {
    const p = twitchNose(sitLift(base(t)), t, 14);
    const l = win(t, 0.14, 0.36, 0.05), r = win(t, 0.58, 0.86, 0.05);
    p.earL.splay += 0.45 * l; p.earL.pitch += 0.25 * l;
    p.earR.splay += 0.45 * r; p.earR.pitch += 0.3 * r;
    p.head.yaw += 5 * DEG * (l - r);
    return p;
  };
  own.loading = (t, yaw, base) => {
    const p = twitchNose(sitLift(base(t)), t, 12);
    for (const side of [1, -1]) {
      const ear = side > 0 ? p.earL : p.earR;
      const ph = 2 * t + (side > 0 ? 0 : 0.5);
      ear.pitch += 0.38 - 0.38 * cosC(ph);
      ear.splay += 0.1 - 0.1 * cosC(ph - 0.08);
    }
    p.tail.wave = 0;
    return p;
  };

  const rabbitLoaf = p => {
    Object.assign(p.pelvis, { x: 1, y: 20, z: -11 });
    Object.assign(p.chest, { x: 0, y: 14.5, z: 7 });
    Object.assign(p.head, { x: 1, y: 26, z: 17, yaw: 14 * DEG, pitch: 7 * DEG, roll: 4 * DEG });
    Object.assign(p.legFL, { x: 7, z: 14, curl: 0.4 });
    Object.assign(p.legFR, { x: -6, z: 15, curl: 0.4 });
    Object.assign(p.legBL, { x: 11, z: -1, curl: 0 });
    Object.assign(p.legBR, { x: -11, z: -1, curl: 0 });
    Object.assign(p.earL, { pitch: 1.42, splay: -0.1 });
    Object.assign(p.earR, { pitch: 1.42, splay: -0.1 });
    p.tail.wave = 0.45;
    p.tail.phase = 0;
    return p;
  };
  own.sleep = (t, yaw, base) => {
    const p = base(t);
    const breath = 0.5 - 0.5 * cosC(t);
    const twitch = bump(t, 0.72, 0.03) + 0.6 * bump(t, 0.79, 0.03);
    rabbitLoaf(p);
    p.pelvis.y += 2 * breath; p.chest.y += 2 * breath; p.head.y += 1.6 * (0.5 - 0.5 * cosC(t - 0.08));
    p.earL.pitch -= 0.25 * twitch;
    return p;
  };

  const SLEEP_DELTA = diffPose(own.sleep(0, 0, () => catClip0('sleep')), catClip0('sleep'));
  const SIT_DELTA = diffPose(sitLift(catClip0('sit')), catClip0('sit'));
  own.lieDown = (t, yaw, base) => {
    const p = addScaled(addScaled(base(t), SIT_DELTA, ss(0.05, 0.24, t) * (1 - ss(0.36, 0.56, t))), SLEEP_DELTA, ss(0.5, 0.88, t));
    p.tail.phase = TAU * 6 * min(1, t / 0.8);
    p.tail.wave = 0.45 * ss(0.5, 0.88, t);
    return p;
  };
  own.wake = (t, yaw, base) => {
    const p = addScaled(base(t), SLEEP_DELTA, 1 - ss(0.04, 0.3, t));
    p.tail.phase = TAU * 9 * t;
    p.tail.wave = 0.45 * (1 - ss(0.04, 0.3, t)) + 0.3 * win(t, 0.4, 0.68, 0.1);
    return tiltEars(p, 0.6 * win(t, 0.4, 0.68, 0.1));
  };

  const pawFlop = (t, yaw, base) => {
    const p = base(t, yaw);
    p.tail.wave = 0;
    p.tail.phase = TAU * 2 * t;
    const flap = 0.35 * bump(t, 0.3, 0.14) - 0.3 * bump(t, 0.47, 0.1);
    tiltEars(p, flap);
    p.tail.wave = 0.9 * flap;
    return p;
  };
  own.pawLeft = own.pawRight = own.pawBoth = pawFlop;

  // Double binky jump ("Jump for joy")
  const binkySeq = (() => {
    const idle0 = catClip0('idle');
    const crouch = over(idle0, { pelvis: { y: 19 }, chest: { y: 20 }, head: { y: 41, pitch: 5 * DEG } });
    const leap = over(idle0, { pelvis: { y: 31, z: -19 }, chest: { y: 33, z: 17 }, head: { y: 58, z: 26, pitch: -10 * DEG }, legFL: { y: 7, z: 24, curl: 0.5 }, legFR: { y: 7, z: 24, curl: 0.5 }, legBL: { y: 3, z: -27 }, legBR: { y: 3, z: -27 } });
    const sitEnd = over(sitLift(catClip0('sit')), { head: { x: 0, yaw: 0.1, roll: 0 }, legBL: { x: 11, z: -10 }, legBR: { x: -11, z: -10 }, legFL: { x: 8.6, z: 17 }, legFR: { x: -8.6, z: 17 }, pelvis: { y: 17, z: -11 } });
    return seq([[0, idle0], [0.09, crouch], [0.2, leap], [0.36, crouch], [0.42, crouch], [0.53, leap], [0.69, crouch], [0.77, sitEnd], [0.88, sitEnd], [1, idle0]]);
  })();

  own.purr360 = (t, yaw, base) => {
    const p = binkySeq(t);
    const cat = base(t);
    let jump = 0, turn = 0, twist = 0;
    for (const start of [0.12, 0.45]) {
      const u = clamp((t - start) / 0.23);
      jump += 4 * u * (1 - u);
      turn += PI * ss(0, 1, u);
      twist += (start < 0.3 ? 1 : -1) * sin(TAU * u) * (u > 0 && u < 1 ? 1 : 0) * sin(PI * u);
    }
    p.root.yaw = turn;
    p.root.y = 27 * jump;
    p.shadow.scale = 1 - 0.3 * jump;
    p.shadow.alpha = 1 - 0.45 * jump;
    p.pelvis.roll = 0.5 * twist;
    p.chest.roll = -0.3 * twist;
    p.root.roll = 0.26 * twist;
    p.head.roll += 0.35 * twist;
    p.legBL.x += 7 * twist;
    p.legBR.x += 7 * twist;
    const earBounce = u => {
      let v = 0;
      for (const s of [0.12, 0.45]) v += 0.55 * bump(u, s + 0.05, 0.07) - 0.35 * bump(u, s + 0.18, 0.07) + 0.45 * bump(u, s + 0.27, 0.05);
      return v;
    };
    tiltEars(p, earBounce(t) + 0.12 * win(t, 0.74, 0.95, 0.06), 0.25 * jump);
    p.tail.wave = 1.2 * earBounce(t - 0.02) * win(t, 0.02, 0.98, 0.04);
    p.tail.phase = TAU * 8 * t;
    p.eyes.happy = cat.eyes.happy;
    Object.assign(p.fx, cat.fx);
    return p;
  };

  own.spinFall = (t, yaw, base) => {
    const p = base(t);
    const tuck = ss(0.5, 0.57, t) * (1 - ss(0.86, 0.91, t));
    const spin = win(t, 0.07, 0.46, 0.08);
    const kick = 0.3 * sinC((t - 0.64) / 0.115) * win(t, 0.62, 0.86, 0.05);
    p.root.pivotY = 20 * ss(0, 0.05, t) * (1 - ss(0.95, 1, t));
    p.root.y *= 1 - tuck;
    for (const leg of ['legFL', 'legFR', 'legBL', 'legBR']) {
      const lp = p[leg];
      if (lp.y < 0) lp.y *= 0.6;
      lp.x *= 1 - 0.3 * tuck;
      lp.z *= 1 - 0.15 * tuck;
    }
    tiltEars(p, 0.35 * spin + 0.5 * tuck + kick, 1 * spin + 0.25 * tuck);
    p.tail.wave = 0.2 * spin + kick;
    p.tail.phase = 0;
    p.tail.ground = 1;
    return p;
  };

  const ROLL_BASE = over(catClip0('roll'), {
    root: { pivotY: 21, pitch: 0, y: 0 },
    pelvis: { y: 23.5, z: -4 }, chest: { y: 25.5, z: 3 },
    head: { y: 24, z: 5, pitch: 22 * DEG },
    earL: { pitch: 1.95, splay: -0.05 }, earR: { pitch: 1.95, splay: -0.05 },
    shadow: { scale: 1 },
    tail: { wave: 1.3, phase: 0, ground: 0 },
    legFL: { x: 7, y: 9, z: 10 }, legFR: { x: -7, y: 9, z: 10 },
    legBL: { x: 9, y: 8, z: 0 }, legBR: { x: -9, y: 8, z: 0 },
  });
  own.roll = t => {
    const p = clone(ROLL_BASE);
    p.root.pitch = TAU * t;
    return p;
  };

  // Hind-foot thump impulse ("THUMP!")
  const thumpPulse = clock => {
    let lift = 0, recoil = 0;
    const beat = Math.round((clock - 0.12) / 0.36);
    for (let i = max(0, beat - 1); i <= beat + 1; i++) {
      if (i % 3 === 2) continue;
      const dt = clock - 0.12 - 0.36 * i;
      if (dt > -0.12 && dt < 0) lift += dt < -0.05 ? ss(-0.12, -0.05, dt) : 1 - ((dt + 0.05) / 0.05) ** 2;
      if (dt >= 0 && dt < 0.24) recoil += ss(0, 0.03, dt) * (1 - dt / 0.24) ** 2 * cos(dt * 26);
    }
    return [lift, recoil];
  };

  function rabbitThump(p, amp, loud, clock) {
    const c = clamp(amp);
    const w = ss(0, 0.1, amp) * (0.6 + 0.4 * loud);
    const [lift, recoil] = thumpPulse(clock);
    p.pelvis.y += (-2.5 * c + 7 * lift - 3.5 * recoil) * w;
    p.pelvis.roll += 0.14 * lift * w;
    p.chest.y += (2.5 * c - 1.6 * recoil) * w;
    p.head.y += (3.5 * c - 2.4 * recoil) * w;
    p.head.pitch -= 5 * DEG * c * w;
    p.legBL.y += 22 * lift * w;
    p.legBL.z -= 5 * lift * w;
    p.legBL.x += 3 * lift * w;
    for (const ear of [p.earL, p.earR]) {
      ear.pitch = mix(ear.pitch, 0.02 + 0.16 * recoil * loud, c);
      ear.splay = mix(ear.splay, -0.06 + 0.05 * recoil, c);
    }
    p.tail.wave = mix(p.tail.wave, 0.35 * recoil * loud, c);
    p.eyes.open = max(p.eyes.open, mix(p.eyes.open, 1.12, c));
    p.fx.meow = max(p.fx.meow, c);
    p.fx.loud = loud;
    p.fx.boil = Math.floor(clock * 7) % 3;
    return p;
  }

  const prevScream = CatClips.scream;
  CatClips.scream = (p, amp, loud, clock) => (CatClips.animal === 'rabbit' ? rabbitThump(p, amp, loud, clock) : prevScream(p, amp, loud, clock));

  const CAT_IDLE = catClip0('idle');
  own.meow = t => {
    const p = rabbitThump(clone(CAT_IDLE), CatClips.meowAt(t), 1, t * 1.1);
    p.tail.phase = TAU * 3 * t;
    return p;
  };

  const prevStretch = CatClips.stretchAt;
  CatClips.stretchAt = (t, height) => {
    const p = prevStretch(t, height);
    if (CatClips.animal !== 'rabbit') return p;
    p.pelvis.y -= 3 - 2.4 * clamp(height / 32);
    tiltEars(p, 1.05 - 0.4 * clamp(height / 34) + 0.05 * sinC(t));
    p.tail.wave = 0.15;
    p.tail.phase = TAU * 10 * t;
    return p;
  };
  own.stretch = t => CatClips.stretchAt(t, 0);
  CatClips.own.rabbit = own;
}
