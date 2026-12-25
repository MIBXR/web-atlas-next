// Unlocked Golden hamster: chubby puffable cheeks, round pink-lined ears, tiny pink paws,
// cream face & belly markings, front buck teeth, twitching nose, and standing face-wash animation.

const { sin, cos, sqrt, max, min, abs, PI, hypot } = Math;
const TAU = PI * 2;

const HAM_CFG = {
  head: 0.92,
  skull: [24.5, 20.5, 21],
  cheek: [12, 10, 11],
  cx: 15,
  cy: -8.5,
  cz: 6,
  bodyR: 18,
  earX: 19,
  earY: 16,
  earR: 7.2,
  bz: 0.55,
  hy: 0.62,
  hz: 0.6,
  hz0: 4,
  by: 10.5,
  tl: -40,
  tlen: 11.5,
  tr: [3, 2.6],
};

const HAM_LETTERS = {
  S: [7, [[6.9, 1.6], [5.4, 0.1], [2.6, -0.1], [0.5, 1.7], [1.1, 3.9], [3.6, 5], [6.1, 6.3], [6.6, 8.3], [4.7, 10], [2, 10], [-0.2, 8.3]]],
  Q: [10.2, [[5.4, -0.2], [2.3, 0.4], [0.3, 2.8], [0, 6], [1.5, 9], [4.4, 10.2], [7.4, 9], [9.1, 6.2], [9, 3], [7.1, 0.6], [4.2, -0.1]], [[5.4, 6.9], [9.8, 10.9]]],
  U: [8.4, [[0.1, -0.2], [0, 4.2], [0.5, 7.6], [1.9, 9.6], [4.1, 10.2], [6.3, 9.6], [7.8, 7.5], [8.2, 4], [8.3, -0.4]]],
  A: [8.8, [[-0.2, 10.2], [4.3, -0.4], [8.9, 10]], [[1.7, 6.8], [7.2, 6.5]]],
  K: [7.4, [[0.4, -0.3], [0.2, 10.2]], [[7, -0.2], [0.6, 5.6]], [[2.5, 4.2], [7.6, 10.2]]],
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

const FACE_MASK_CONTOUR = (() => {
  const unit = v => { const l = hypot(...v); return v.map(x => x / l); };
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const radii = [];
  const lobes = [[unit([0.62, -0.5, 0.62]), 0.79], [unit([-0.62, -0.5, 0.62]), 0.79], [unit([0, -0.6, 1]), 0.82]];
  const center = unit([0, -0.62, 1]);
  const e1 = [1, 0, 0];
  const e2 = [0, center[2], -center[1]];
  const dir = (a, r) => [0, 1, 2].map(k => center[k] * cos(r) + (e1[k] * cos(a) + e2[k] * sin(a)) * sin(r));
  for (let i = 0; i < 64; i++) {
    let r = 1.6;
    while (r > 0.1 && !lobes.some(([l, cut]) => dot3(dir((i / 64) * TAU, r), l) > cut)) r -= 0.005;
    radii.push(r);
  }
  for (let pass = 0; pass < 5; pass++) {
    const prev = radii.slice();
    for (let i = 0; i < 64; i++) radii[i] = (prev[(i + 63) % 64] + 2 * prev[i] + prev[(i + 1) % 64]) / 4;
  }
  return radii.map((r, i) => {
    const d = dir((i / 64) * TAU, r);
    return { x: d[0], y: d[1], z: d[2] };
  });
})();

function fillFaceCream(ctx, h, ef, color) {
  const pts3 = FACE_MASK_CONTOUR;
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

export function registerHamster(CatRig, CatClips) {
  const { sin: sinC, cos: cosC, clamp, mix, ss, bump, win, clone, over, add, seq, DEG } = CatClips.tools;

  const cheekSpec = pose => {
    const puff = (pose.ham || {}).cheek || 0;
    return { x: HAM_CFG.cx + 2.5 * puff, y: HAM_CFG.cy, z: HAM_CFG.cz, r: [HAM_CFG.cheek[0] + 3.4 * puff, HAM_CFG.cheek[1] + 2.6 * puff, HAM_CFG.cheek[2] + 2 * puff] };
  };
  const skullCheeks = pose => {
    const c = cheekSpec(pose);
    return [[Object.assign({}, c), Object.assign({}, c, { x: -c.x })]];
  };

  const earTransform = (side, earPose) => {
    const a = -clamp(earPose.pitch, -0.5, 1.7) * 0.8;
    const b = -0.52 - 0.5 * clamp(earPose.splay, -0.6, 1);
    const r = HAM_CFG.earR;
    const cx = HAM_CFG.earX - 4, cy = HAM_CFG.earY - 5, cz = -2;
    const d = r * 0.95 * cos(a);
    return { x: side * (cx - d * sin(b)), y: cy + d * cos(b), z: cz + r * 0.95 * sin(a), a, b: side * b, r };
  };
  const earSlices = (side, earPose) => {
    const e = earTransform(side, earPose);
    const out = [];
    for (let i = 0; i < 3; i++) {
      const k = 1 - i * 0.18;
      out.push({ x: e.x * k + side * (HAM_CFG.earX - 6) * (1 - k), y: e.y * k + (HAM_CFG.earY - 7) * (1 - k), z: e.z * k - 2 * (1 - k), hw: e.r, hh: e.r, th: e.r, a: e.a, b: e.b });
    }
    return out;
  };

  function adjustPose(pose, h) {
    for (const ch in HAM_LETTERS) if (!h.LETTERS[ch]) h.LETTERS[ch] = HAM_LETTERS[ch];
    pose = clone(pose);
    const p = pose.pelvis, c = pose.chest, hd = pose.head;
    const dx = hd.x - c.x, dy = hd.y - c.y, dz = hd.z - c.z, spineH = c.y - p.y;
    p.y = HAM_CFG.by + 1 + 0.36 * p.y;
    c.y = p.y - 1 + 0.62 * spineH;
    p.z *= HAM_CFG.bz;
    c.z *= HAM_CFG.bz;
    hd.x = c.x + 0.75 * dx;
    hd.y = c.y + HAM_CFG.hy * dy;
    hd.z = c.z + HAM_CFG.hz * dz + HAM_CFG.hz0;
    const fl = pose.legFL, fr = pose.legFR;
    const reachUp = ss(0, 34, min(fl.y, fr.y)) * ss(28, 38, min(fl.z, fr.z));
    c.y += 11 * reachUp; c.z += 4 * reachUp;
    hd.y += 11 * reachUp; hd.z += 3 * reachUp;
    for (const leg of [pose.legBL, pose.legBR]) if (leg.y > 0) leg.y *= 0.5;
    const open = pose.eyes.open;
    pose.eyes.open = open < 0.42 ? 0.1 * open : mix(0.042, max(open, 0.6), ss(0.42, 0.5, open));
    pose.ham = { cheek: clamp(max(pose.tail.wave, pose.spinner.alpha * (0.72 + 0.28 * sinC(pose.spinner.phase)))), nose: sin(pose.tail.phase) };
    pose.tail = Object.assign(pose.tail, { lift: mix(180, mix(HAM_CFG.tl, 35, ss(4, 16, spineH)), clamp(pose.tail.ground)) * DEG, curlUp: 0.6, side: 0.4 * clamp(pose.tail.side, -0.6, 0.6), curlSide: 0, wave: 0, phase: 0 });
    return pose;
  }

  function traceCheekHull(ctx, h, skel, cheek, scale) {
    const ha = skel.headAxes;
    const axes = [ha.x, ha.y, ha.z].map(h.project);
    const center = h.project(h.hp(skel, 0, cheek.y * scale, cheek.z * scale));
    const ox = axes[0].x * cheek.x * scale;
    const oy = axes[0].y * cheek.x * scale;
    const pts = [];
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * TAU;
      const ca = cos(a), sa = sin(a);
      const w = axes.map((ax, k) => (ax.x * ca + ax.y * sa) * cheek.r[k] * scale);
      const len = hypot(...w) || 1;
      const side = ox * ca + oy * sa > 0 ? 1 : -1;
      let px = center.x + side * ox, py = center.y + side * oy;
      axes.forEach((ax, k) => { px += (ax.x * cheek.r[k] * scale * w[k]) / len; py += (ax.y * cheek.r[k] * scale * w[k]) / len; });
      pts.push([px, py]);
    }
    tracePoly(ctx, pts);
  }

  function paintHamster(ctx, skel, pose, h, { coat }) {
    const { V, project, smooth } = h;
    const ha = skel.headAxes;
    const sk = h.DIM.skull;
    const headDepth = project(skel.head).depth;
    const spineDir = h.nrm(h.sub(skel.chest, skel.pelvis), V(0, 1, 0));
    const dorsal = h.back(skel);
    const sideAxis = h.cross(dorsal, spineDir);
    const halfSpine = h.len(h.sub(skel.chest, skel.pelvis)) / 2;
    const bodyR = HAM_CFG.bodyR + 1.5;
    const up = h.up(skel);
    const bodyFrame = makeEllipsoidFrame(h, h.lerpV(skel.pelvis, skel.chest, 0.5), [scaleVec(sideAxis, bodyR), scaleVec(dorsal, bodyR), scaleVec(spineDir, halfSpine + bodyR)]);

    const limbs = ['legFL', 'legFR', 'legBL', 'legBR'].map(name => {
      const leg = skel[name];
      const top = project(leg._front ? h.lerpV(leg.hip, skel.chest, 0.22) : leg.knee);
      const paw = project(leg.paw);
      const dir = leg.dir;
      const side = h.nrm(h.cross(V(0, 1, 0), dir), V(1, 0, 0));
      const footFrame = makeEllipsoidFrame(h, leg.foot, [scaleVec(side, 5.4), scaleVec(h.cross(dir, side), 4.8), scaleVec(dir, 7.2)]);
      const foot2D = project(leg.foot);
      const raised = leg._front ? smooth(leg.paw.y - pose.root.y, 12, 26) : 1;
      const overBody = smooth(footFrame.depth - bodyFrame.depth, -7, -1);
      const overHead = min(overBody, smooth(footFrame.depth - headDepth, 3, 9));
      return {
        depth: footFrame.depth,
        overBody,
        overHead,
        fur: w => {
          if (w > 0 && raised > 0) {
            ctx.fillStyle = coat.fur;
            ctx.beginPath();
            if (leg._front) traceCapsule2D(ctx, top, 5 * raised * w, paw, 4.6 * raised * w);
            else traceCapsule2D(ctx, top, 8.2 * w, paw, 5 * w);
            ctx.fill();
          }
        },
        paw: w => {
          if (w <= 0) return;
          ctx.fillStyle = coat.pink;
          ctx.beginPath();
          tracePoly(ctx, Array.from({ length: 20 }, (_, i) => {
            const p = footFrame.rim((i / 20) * TAU);
            return [foot2D.x + (p[0] - foot2D.x) * w, foot2D.y + (p[1] - foot2D.y) * w];
          }));
          ctx.fill();
        },
      };
    }).sort((a, b) => a.depth - b.depth);

    const drawLimbs = weightFn => {
      for (const l of limbs) l.fur(weightFn(l));
      for (const l of limbs) l.paw(weightFn(l));
    };

    const cheek = cheekSpec(pose);
    const headFrame = makeEllipsoidFrame(h, skel.head, [scaleVec(ha.x, sk[0] * 1.14), scaleVec(ha.y, sk[1] * 1.06), scaleVec(ha.z, sk[2] * 1.05)]);
    const drawHead = w => {
      if (w <= 0) return;
      ctx.save();
      ctx.beginPath();
      h.lump(ctx, skel, 0, 0, 0, sk[0] * w, sk[1] * w, sk[2] * w);
      traceCheekHull(ctx, h, skel, cheek, w);
      ctx.fillStyle = coat.fur;
      ctx.fill();
      ctx.clip();
      fillFaceCream(ctx, h, headFrame, coat.cream);
      ctx.restore();
    };
    const headFront = smooth(headDepth - bodyFrame.depth, -8, 0);

    drawLimbs(l => (l.overBody < 1 ? 1 : 0));
    if (headFront < 1) drawHead(1);
    ctx.fillStyle = coat.fur;
    ctx.beginPath();
    traceRim(ctx, bodyFrame);
    ctx.fill();
    fillSphericalCap(ctx, h, bodyFrame, V(0, -1, mix(0.35, 0.1, up)), mix(0.56, 0.42, up), coat.cream);
    drawLimbs(l => (l.overHead < 1 ? l.overBody : 0));
    drawHead(headFront);

    // Pink inner ears
    for (const side of [1, -1]) {
      const e = earTransform(side, side > 0 ? pose.earL : pose.earR);
      const ca = cos(e.a), sa = sin(e.a), cb = cos(e.b), sb = sin(e.b);
      const earAxis = (x, y, z) => {
        const ty = y * ca - z * sa, tz = y * sa + z * ca;
        const rx = x * cb - ty * sb, ry = x * sb + ty * cb;
        return V(ha.x.x * rx + ha.y.x * ry + ha.z.x * tz, ha.x.y * rx + ha.y.y * ry + ha.z.y * tz, ha.x.z * rx + ha.y.z * ry + ha.z.z * tz);
      };
      const ef = makeEllipsoidFrame(h, h.hp(skel, e.x, e.y, e.z), [earAxis(e.r, 0, 0), earAxis(0, e.r, 0), earAxis(0, 0, e.r)]);
      const tip2D = project((side > 0 ? skel.earL : skel.earR).tip);
      const vis = smooth(tip2D.depth + e.r - h.depthAt(tip2D.x, tip2D.y, (1 << h.EARL) | (1 << h.EARR) | (1 << h.SKULL)), 2, 7) * smooth(ef.depth - headDepth, -16, -9);
      if (vis > 0) fillSphericalCap(ctx, h, ef, V(side * 0.6, 0.05, 1), mix(1, 0.72, vis), coat.pink, 16);
    }

    for (const l of limbs) l.fur(l.overHead ** 4);
    for (const l of limbs) l.paw(l.overHead);
  }

  function drawFace(ctx, skel, pose, h, { coat }) {
    const open = clamp(pose.mouth.open, 0, 1.15);
    const baseAlpha = ctx.globalAlpha;
    const noseTwitch = (pose.ham || {}).nose || 0;
    const map = h.decal(skel, 0, -0.2, 0.4);
    const vis = h.smooth(map(0, 0).f, 0.05, 0.22);
    if (vis <= 0) return;
    ctx.globalAlpha = baseAlpha * vis;
    const fill = (coords, color) => {
      const pts = coords.map(c => map(c[0], c[1])).filter(p => p.ok);
      if (pts.length < 3) return;
      ctx.fillStyle = color;
      ctx.beginPath();
      tracePoly(ctx, pts.map(p => [p.u, p.v]));
      ctx.fill();
    };
    if (open > 0.03) {
      const mw = mix(2, 6, sqrt(min(1, open)));
      const mh = 10.5 * open;
      const topY = -3.2;
      fill(Array.from({ length: 24 }, (_, i) => {
        const a = (i / 24) * TAU, sa = sin(a);
        return [cos(a) * mw * (sa > 0 ? 1 : 1 - 0.12 * sa * sa), topY + sa * (sa > 0 ? 1.6 : mh)];
      }), coat.mouth);
      const toothH = 3.4 * min(1, open * 1.5);
      fill([[-2.3, topY + 1.4], [2.3, topY + 1.4], [2, topY - toothH], [-2, topY - toothH]], '#FFFFFF');
    }
    fill(Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * TAU, sa = sin(a);
      return [cos(a) * (2.7 + 0.25 * noseTwitch) * (sa < 0 ? 1 + 0.45 * sa : 1), 0.7 * noseTwitch + sa * (sa > 0 ? 1.5 : 2.1)];
    }), coat.nose);
  }

  CatRig.addAnimal('hamster', {
    coats: {
      hamster: {
        label: 'Golden hamster',
        fur: '#EDBB72',
        rim: '#D99F52',
        eye: '#FFF6E2',
        lid: '#5A3512',
        pupil: '#1D0D04',
        spin: [[255, 255, 255], [176, 112, 42]],
        mouth: '#7A1E2A',
        cream: '#FFF3DC',
        pink: '#F2A79B',
        nose: '#D9695F',
      },
    },
    dim: { skull: HAM_CFG.skull, thigh: 9, shin: 8.5, upper: 10, fore: 10, tailN: 12, tailLen: HAM_CFG.tlen, tailR0: HAM_CFG.tr[0], tailR1: HAM_CFG.tr[1], eyeAz: 0.45, eyeEl: 0.16, eyeR: 5.7, eyeW: 1.5, spinEl: 0.92, spinR: 6.6, spokeL: 4.8, spokeW: 3.1 },
    head: HAM_CFG.head,
    headPull: 1,
    scale: 0.94,
    badge: [23, 52, 0.68],
    body: { pelvis: [HAM_CFG.bodyR + 2, HAM_CFG.bodyR + 2.5], mid: [HAM_CFG.bodyR + 1, HAM_CFG.bodyR + 1], chest: [HAM_CFG.bodyR - 1.5, HAM_CFG.bodyR - 1], neck: [HAM_CFG.bodyR - 2, HAM_CFG.bodyR - 0.5], front: [6.4, 5.4], back: [[8, 10], [6.6, 8]], paw: 4.5, foot: [4.2, 6.4, 4.8] },
    earMelt: 3,
    earLoose: true,
    word: 'SQUEAK',
    mouth: false,
    skull: skullCheeks,
    ears: earSlices,
    pose: adjustPose,
    paint: paintHamster,
    face: drawFace,
  });

  // Hamster animation overrides
  const sniff = (p, t, a, b, freq) => ((p.tail.phase = 1.5 * win(t, a, b, (b - a) * 0.25) * sinC((freq * (t - a)) / (b - a))), p);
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
  const tuckPawsSit = p => {
    add(p, { pelvis: { y: 2 }, chest: { y: 6 }, head: { y: 5, roll: -0.05 } });
    Object.assign(p.legFL, { x: 5.4, y: 21, z: 20.5, curl: 0.4 });
    Object.assign(p.legFR, { x: -5.4, y: 21, z: 20.5, curl: 0.4 });
    return p;
  };
  const curlSleep = p => {
    Object.assign(p.pelvis, { x: 2, y: 22, z: -7 });
    Object.assign(p.chest, { x: 0, y: 19, z: 3 });
    Object.assign(p.head, { x: 3, y: 8, z: 7, yaw: 38 * DEG, pitch: 20 * DEG, roll: 8 * DEG });
    Object.assign(p.legFL, { x: 12, z: 6, curl: 0 });
    Object.assign(p.legFR, { x: -5, z: 9, curl: 0 });
    p.tail.ground = 0;
    Object.assign(p.legBL, { x: 11, z: 2 });
    Object.assign(p.legBR, { x: -9, z: -6 });
    return p;
  };

  const SLEEP_DELTA = diffPose(curlSleep(catClip0('sleep')), catClip0('sleep'));
  const SIT_DELTA = diffPose(tuckPawsSit(catClip0('sit')), catClip0('sit'));
  const wrapA = a => Math.atan2(sin(a), cos(a));

  const washSeq = (() => {
    const idle0 = catClip0('idle');
    const sitUp = tuckPawsSit(over(catClip0('sit'), { head: { x: 0, z: 13, yaw: 0, roll: 0, pitch: 6 * DEG }, legBL: { x: 13, z: 8 }, legBR: { x: -13, z: 8 }, tail: idle0.tail }));
    const crouch = over(idle0, { pelvis: { y: 20 }, chest: { y: 24 }, head: { y: 44 } });
    return seq([[0, idle0], [0.06, crouch], [0.2, sitUp], [0.84, sitUp], [1, idle0]]);
  })();

  const ROLL_BASE = over(catClip0('roll'), {
    root: { pivotY: 20.5, pitch: 0, y: 0 },
    pelvis: { y: 26, z: -2 }, chest: { y: 26, z: 2 },
    head: { y: 20, z: 3, pitch: 20 * DEG },
    earL: { pitch: 1.5, splay: 0 }, earR: { pitch: 1.5, splay: 0 },
    shadow: { scale: 1 },
    legFL: { x: 7.5, y: 10, z: 11 }, legFR: { x: -7.5, y: 10, z: 11 },
    legBL: { x: 10, y: 8, z: -3 }, legBR: { x: -10, y: 8, z: -3 },
  });

  CatClips.own.hamster = {
    idle(t, yaw, base) {
      const p = sniff(base(t), t, 0.08, 0.26, 5);
      if (t > 0.6) sniff(p, t, 0.76, 0.96, 6);
      p.tail.wave = 0.75 * win(t, 0.36, 0.72, 0.08) * (0.85 + 0.15 * cosC(8 * t));
      return p;
    },
    walk(t, yaw, base) {
      const p = base(t);
      p.pelvis.x += 1.2 * cosC(t - 0.31);
      p.pelvis.y += 1.6 * cosC(4 * t);
      p.chest.y += 1.6 * cosC(4 * t - 0.3);
      p.head.y -= 1.5;
      return p;
    },
    run(t, yaw, base) {
      const p = base(t);
      const ref = { pelvis: { y: 27, z: -16.5 }, chest: { y: 26, z: 15 }, head: { y: 46, z: 29 } };
      for (const part of ['pelvis', 'chest', 'head']) for (const axis of ['y', 'z']) p[part][axis] = mix(ref[part][axis], p[part][axis], 0.35);
      const bob = 1.6 * cosC(4 * t);
      p.pelvis.y += bob; p.chest.y += bob; p.head.y += 0.6 * bob;
      p.earL.pitch += 0.2; p.earR.pitch += 0.2;
      return p;
    },
    sit(t, yaw, base) {
      const p = sniff(tuckPawsSit(base(t)), t, 0.06, 0.34, 9);
      if (t > 0.5) sniff(p, t, 0.62, 0.94, 10);
      const rub = win(t, 0.62, 0.94, 0.08) * sinC(5 * t);
      const look = win(t, 0.08, 0.36, 0.08);
      p.legFL.y += 1.5 * rub; p.legFR.y -= 1.5 * rub;
      p.head.y += 1.5 * look; p.head.pitch -= 7 * DEG * look;
      return p;
    },
    loading(t, yaw, base) {
      const p = tuckPawsSit(base(t));
      const bob = sinC(4 * t);
      p.legFL.y += 0.8 * bob; p.legFR.y += 0.8 * bob; p.head.y += 0.5 * bob;
      return sniff(p, t, 0, 1, 16);
    },
    lieDown: (t, yaw, base) => addScaled(addScaled(base(t), SIT_DELTA, ss(0.05, 0.24, t) * (1 - ss(0.36, 0.56, t))), SLEEP_DELTA, ss(0.56, 0.9, t)),
    sleep(t, yaw, base) {
      const p = base(t);
      const breath = 0.5 - 0.5 * cosC(t);
      curlSleep(p);
      p.pelvis.y += 3 * breath; p.chest.y += 3 * breath; p.head.y += 1.2 * breath;
      return p;
    },
    wake: (t, yaw, base) => addScaled(base(t), SLEEP_DELTA, 1 - ss(0.06, 0.32, t)),
    purr360(t, yaw, base) {
      const p = washSeq(t);
      const cat = base(t);
      const turn = -0.9 * wrapA(yaw ?? -PI / 4);
      const env = win(t, 0.2, 0.86, 0.08);
      const rubT = (6 * (t - 0.2)) / 0.66;
      p.root.yaw = turn * ss(0.06, 0.2, t) * (1 - ss(0.86, 0.98, t));
      const hop = (bump(t, 0.13, 0.07) + bump(t, 0.92, 0.06)) * min(1, 0.35 + abs(turn));
      p.root.y = 9 * hop;
      p.shadow.scale = 1 - 0.1 * hop;
      for (const side of [1, -1]) {
        const leg = side > 0 ? p.legFL : p.legFR;
        const w = sinC(rubT + (side > 0 ? 0 : 0.08));
        leg.x += side * (7.5 - 1.5 * w) * env;
        leg.y += (10 + 6 * w) * env;
        leg.z += (8 + 2 * w) * env;
        leg.curl = mix(leg.curl, 0.3, env);
      }
      p.head.pitch += (7 + 6 * sinC(rubT - 0.1)) * DEG * env;
      p.head.roll = 5 * DEG * env * sinC(rubT / 2);
      p.head.y -= 1.5 * env * sinC(rubT);
      p.eyes.happy = cat.eyes.happy;
      Object.assign(p.fx, cat.fx);
      return p;
    },
    roll(t) {
      const p = clone(ROLL_BASE);
      p.root.pitch = TAU * t;
      return p;
    },
    spinFall(t, yaw, base) {
      const p = base(t);
      const tuck = ss(0.5, 0.57, t) * (1 - ss(0.86, 0.91, t));
      p.root.pivotY = 20.5 * ss(0, 0.05, t) * (1 - ss(0.95, 1, t));
      p.root.y *= 1 - tuck;
      p.tail.ground = 1 - tuck;
      for (const leg of ['legFL', 'legFR', 'legBL', 'legBR']) {
        const lp = p[leg];
        if (lp.y < 0) lp.y *= 0.45;
        lp.x *= 1 - 0.35 * tuck;
        lp.z *= 1 - 0.2 * tuck;
      }
      return p;
    },
  };
}
