// Interactive 3D rolling yarn ball with 3x3 orientation matrix, 15-node yarn tail,
// ground shadow, wall bounce damping, and paw-swat / drag impulses.

const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

export function createYarn({ SE, CE }) {
  const b = {
    x: 0, z: 0, y: 0,
    vx: 0, vz: 0, vy: 0,
    r: 20,
    tail: [],
    m: [0.8, 0.36, 0.48, -0.6, 0.48, 0.64, 0, -0.8, 0.6],
  };
  const box = { x0: 0, x1: 1, z0: 0, z1: 1 };
  let placed = false;

  // Precompute 3D yarn strand arcs around a unit sphere
  const strands = [];
  for (let axis = 0; axis < 3; axis++) {
    for (const sign of [1, -1]) {
      for (let band = -2; band <= 2; band++) {
        const nextAxis = (axis + 1) % 3;
        const off = band * 0.27;
        const rad = Math.sqrt(1 - off * off);
        const pts = [];
        for (let k = -9; k <= 9; k++) {
          const ang = (k / 9) * 0.86;
          const p = [0, 0, 0];
          p[nextAxis] = off;
          p[axis] = sign * rad * Math.cos(ang);
          p[3 - axis - nextAxis] = rad * Math.sin(ang);
          if (Math.abs(p[axis]) >= Math.max(Math.abs(p[nextAxis]), Math.abs(p[3 - axis - nextAxis])) - 0.03) pts.push(p);
        }
        if (pts.length > 1) strands.push(pts);
      }
    }
  }

  function bounds(x0, w, yTop, yBot, scale, reset) {
    b.r = 17 * scale;
    if (reset) {
      placed = false;
      b.tail = [];
      b.vx = b.vz = b.vy = b.y = 0;
    }
    const pad = b.r + 8;
    box.x0 = x0 + pad;
    box.x1 = x0 + w - pad - b.r * 0.4;
    box.z0 = (yTop + pad * 1.2) / SE;
    box.z1 = (yBot - b.r * 0.6) / SE;
    if (!placed) {
      placed = true;
      b.x = x0 + w * (w < 560 ? 0.8 : 0.74);
      b.z = (yTop + (yBot - yTop) * (w < 560 ? 0.88 : 0.78)) / SE;
      for (let i = 0; i < 15; i++) {
        b.tail.push({
          x: b.x + b.r * 0.2 + i * b.r * 0.2,
          z: b.z + b.r * 0.5 + Math.sin(i * 0.62) * b.r * 0.42,
        });
      }
    }
    b.x = clamp(b.x, box.x0, box.x1);
    b.z = clamp(b.z, box.z0, box.z1);
  }

  function roll(dx, dz) {
    const d = Math.hypot(dx, dz);
    if (d < 1e-4) return;
    const ang = d / b.r;
    const ax = dz / d, az = -dx / d;
    const c = Math.cos(ang), s = Math.sin(ang), k = 1 - c;
    const rot = [
      k * ax * ax + c, -s * az, k * ax * az,
      s * az, c, -s * ax,
      k * ax * az, s * ax, k * az * az + c,
    ];
    const m = b.m, out = [];
    for (let r = 0; r < 3; r++) {
      for (let col = 0; col < 3; col++) {
        out.push(rot[r * 3] * m[col] + rot[r * 3 + 1] * m[3 + col] + rot[r * 3 + 2] * m[6 + col]);
      }
    }
    b.m = out;
  }

  function push(vx, vz, vy) {
    b.vx += vx;
    b.vz += vz;
    b.vy = Math.max(b.vy, vy || 0);
    const spd = Math.hypot(b.vx, b.vz);
    if (spd > 1500) { b.vx *= 1500 / spd; b.vz *= 1500 / spd; }
  }

  function carry(x, z, dt) {
    const dx = x - b.x, dz = z - b.z;
    const k = 1 - Math.exp(-dt / 0.06);
    const inv = 1 / Math.max(dt, 0.004);
    b.x = x; b.z = z; b.y = b.vy = 0;
    roll(dx, dz);
    b.vx += (dx * inv - b.vx) * k;
    b.vz += (dz * inv - b.vz) * k;
  }

  function step(dt, carried) {
    const spd = carried ? 0 : Math.hypot(b.vx, b.vz);
    const pull = 1 - Math.exp(-dt / 0.09);
    if (!carried) {
      for (const [axis, lo, hi] of [['x', box.x0, box.x1], ['z', box.z0, box.z1]]) {
        const diff = b[axis] < lo ? lo - b[axis] : b[axis] > hi ? hi - b[axis] : 0;
        if (diff) {
          b[axis] += Math.abs(diff) < 0.5 ? diff : diff * pull;
          b['v' + axis] = 0;
        }
      }
    }
    if (spd > 0) {
      const next = Math.max(0, spd * Math.exp(-1.05 * dt) - 46 * dt);
      const ratio = next / spd;
      b.vx *= ratio; b.vz *= ratio;
      const dx = b.vx * dt, dz = b.vz * dt;
      b.x += dx; b.z += dz;
      roll(dx, dz);
      if (b.x < box.x0 && b.vx < 0) { b.x = box.x0; b.vx = Math.abs(b.vx) * 0.72; }
      if (b.x > box.x1 && b.vx > 0) { b.x = box.x1; b.vx = -Math.abs(b.vx) * 0.72; }
      if (b.z < box.z0 && b.vz < 0) { b.z = box.z0; b.vz = Math.abs(b.vz) * 0.72; }
      if (b.z > box.z1 && b.vz > 0) { b.z = box.z1; b.vz = -Math.abs(b.vz) * 0.72; }
    }
    if (b.y > 0 || b.vy > 0) {
      b.vy -= 1500 * dt;
      b.y += b.vy * dt;
      if (b.y <= 0) { b.y = 0; b.vy = b.vy < -90 ? -b.vy * 0.42 : 0; }
    }

    // Trailing yarn thread constraint chain
    let px = b.x, pz = b.z, seg = b.r * 0.55;
    for (let i = 0; i < b.tail.length; i++) {
      const pt = b.tail[i];
      const dx = pt.x - px, dz = pt.z - pz;
      const d = Math.hypot(dx, dz) || 1;
      if (d > seg) {
        const nx = dx / d, nz = dz / d;
        const wiggle = Math.min(d - seg, seg) * 0.5 * Math.sin(i * 0.75);
        pt.x = px + nx * seg - nz * wiggle;
        pt.z = pz + nz * seg + nx * wiggle;
      }
      px = pt.x; pz = pt.z; seg = b.r * 0.24;
    }
  }

  function strokeSmooth(ctx, pts) {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length - 1; i++) {
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last.x, last.y);
  }

  const center = () => ({ x: b.x, y: b.z * SE - (b.y + b.r) * CE });

  function draw(ctx) {
    const r = b.r, ctr = center();
    ctx.save();
    ctx.lineCap = ctx.lineJoin = 'round';
    // Layered soft ground shadow
    const sx = b.x + r * 0.5 + b.y * 0.34;
    const sy = b.z * SE + r * 0.1 + b.y * 0.08;
    ctx.fillStyle = 'rgba(0,0,0,.03)';
    for (let i = 0; i < 6; i++) {
      const sr = r * (1.22 - i * 0.12);
      ctx.beginPath();
      ctx.ellipse(sx, sy, sr, sr * SE, 0, 0, TAU);
      ctx.fill();
    }

    const tailPts = [{ x: b.x, y: b.z * SE - 2 }].concat(b.tail.map(p => ({ x: p.x, y: p.z * SE - 1.5 })));
    // White sticker outline
    strokeSmooth(ctx, tailPts);
    ctx.strokeStyle = '#F6F6F3';
    ctx.lineWidth = r * 0.135 + 5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ctr.x, ctr.y, r + 3.4, 0, TAU);
    ctx.fillStyle = '#F6F6F3';
    ctx.fill();

    // Amber yarn tail & ball fill
    strokeSmooth(ctx, tailPts);
    ctx.strokeStyle = '#E9B53A';
    ctx.lineWidth = r * 0.135;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ctr.x, ctr.y, r, 0, TAU);
    ctx.fillStyle = '#E9B53A';
    ctx.fill();
    ctx.clip();

    // Projected 3D wound yarn lines
    ctx.strokeStyle = '#B98717';
    ctx.lineWidth = Math.max(1.3, r * 0.085);
    ctx.beginPath();
    const m = b.m;
    for (const strand of strands) {
      let pen = false;
      for (const p of strand) {
        const vx = m[0] * p[0] + m[1] * p[1] + m[2] * p[2];
        const vy = m[3] * p[0] + m[4] * p[1] + m[5] * p[2];
        const vz = m[6] * p[0] + m[7] * p[1] + m[8] * p[2];
        if (vz * CE + vy * SE < 0) { pen = false; continue; }
        const px = ctr.x + vx * r;
        const py = ctr.y + (vz * SE - vy * CE) * r;
        if (pen) ctx.lineTo(px, py); else ctx.moveTo(px, py);
        pen = true;
      }
    }
    ctx.stroke();
    ctx.restore();
  }

  function dirtyBox() {
    let x0 = b.x - b.r * 1.5, x1 = b.x + b.r * 2 + b.y * 0.4;
    let y0 = b.z * SE - (b.y + b.r * 2) * CE - 8, y1 = b.z * SE + b.r * 1.3;
    for (const p of b.tail) {
      x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x);
      y0 = Math.min(y0, p.z * SE); y1 = Math.max(y1, p.z * SE);
    }
    return [x0 - 8, y0 - 8, x1 + 8, y1 + 8];
  }

  return { b, box, bounds, push, step, carry, center, draw, box2: dirtyBox };
}
