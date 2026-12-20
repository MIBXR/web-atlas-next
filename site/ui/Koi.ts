type Pen = CanvasRenderingContext2D;
const { PI, sin, cos, sqrt, abs, floor, min, max, hypot } = Math;
const clamp = (n: number) => max(0, min(1, n));
const smooth = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n));
const profile = [.029, .074, .096, .109, .112, .108, .096, .079, .059, .038, .023, .018];

const aura = document.createElement("canvas");
aura.width = aura.height = 36;
const glow = aura.getContext("2d")!;
const halo = glow.createRadialGradient(18, 18, 0, 18, 18, 18);
halo.addColorStop(0, "rgba(255,248,223,.36)");
halo.addColorStop(.4, "rgba(249,237,215,.095)");
halo.addColorStop(1, "rgba(255,235,200,0)");
glow.fillStyle = halo;
glow.fillRect(0, 0, 36, 36);

function along(values: number[], u: number) {
  const t = clamp(u) * (values.length - 1);
  const i = min(values.length - 2, floor(t));
  return values[i] + (values[i + 1] - values[i]) * (t - i);
}

function cross(ctx: Pen, x: number, y: number, size: number) {
  ctx.beginPath();
  ctx.moveTo(x - size, y - size);
  ctx.lineTo(x + size, y + size);
  ctx.moveTo(x - size, y + size);
  ctx.lineTo(x + size, y - size);
  ctx.stroke();
}

export function drawKoi(ctx: Pen, w: number, h: number, time: number, small: boolean, light: boolean, paired: boolean) {
  const interval = small ? 12.9 : 15.8;
  const age = time;
  const cycle = floor(age / interval);
  const t = age % interval;
  const alpha = smooth(t / 1.4) * smooth((interval - t) / 1.6);
  if (alpha < .01) return;
  const flip = cycle % 2 ? -1 : 1;
  const seed = small ? 4.2 : 1.1;
  const gold = small ? flip > 0 : flip < 0;
  const zone = paired ? w * (small ? .41 : .56) : w;
  const length = min(zone * .66, h * (small ? 1.13 : 1.71), 178);
  const pitch = small ? .166 : .26;
  const beat = (s: number) => s * (small ? 4.35 : 3.4) + .6 * sin(s * 1.6 + seed) + seed;
  const travel = (s: number) => s + .082 * sin(beat(s)) + .19 * sin(s * .92 + seed);
  const phase = (travel(t) - travel(0)) / (travel(interval) - travel(0));
  const turn = small ? .44 : .19;
  const progress = .53 * phase + .47 * smooth((phase - turn) / .37);
  const radius = length * (small ? .095 : .135);
  const span = zone * .9 + radius;
  const arc = length - span + (2 * span - length) * progress;
  const depth = radius / hypot(arc - .35 * length, radius);
  const head = zone * .95 + radius - hypot(arc, radius);
  const headY = h * (paired ? small ? .425 : .63 : .6) + length * .014 * sin(t * .9 + seed);
  const scale = length;

  // 每节沿同一条三维弧线走过相同的距离，转弯时头部先入弯，尾鳍最后出弯。
  let x = head, y = headY;
  const spine = [{ x, y }];
  const joints = 32;
  for (let j = 1; j <= joints; j++) {
    const u = (j - .5) / joints;
    const stroke = sin(beat(t) - u * 5.8);
    const yaw = Math.atan2(radius, length * u - arc);
    const heading = yaw + u * u * stroke * (.63 + .23 * depth);
    const tilt = pitch * (1 - .67 * u) - .09 * depth + .056 * sin((t - u) * 1.31 + seed)
      + u ** 2 * (.25 * stroke + .07 * sin(beat(t) * 1.7 - 7 * u));
    x -= scale / joints * cos(heading) * cos(tilt);
    y -= scale / joints * sin(tilt);
    spine.push({ x, y });
  }

  const clearance = scale * .18;
  const flex = max(0, clearance - y) - max(0, y + clearance - h);
  spine.forEach((point, j) => { point.y += flex * (j / joints) ** 2; });

  const step = min(scale / 31, max(2.1, scale / 36));
  const minX = min(...spine.map(p => p.x)) - .14 * scale;
  const maxX = max(...spine.map(p => p.x)) + .14 * scale;
  ctx.save();
  if (small) ctx.translate(w - zone, 0);
  if ((flip < 0) !== small) {
    ctx.translate(zone, 0);
    ctx.scale(-1, 1);
  }
  const pale = light ? "#1c2125" : "#fffef6";
  const pattern = gold ? light ? "#8d7422" : "#ece28a" : light ? "#af3621" : "#dc674e";
  const haze = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  haze.addColorStop(0, gold ? "rgba(197,183,95,.11)" : "rgba(163,141,125,.09)");
  haze.addColorStop(1, "rgba(126,118,119,0)");
  ctx.save();
  ctx.translate(spine[16].x, spine[16].y);
  ctx.fillStyle = haze;
  ctx.globalAlpha = alpha;
  ctx.scale(scale * .72, scale * .145);
  ctx.fillRect(-1, -1, 2, 2);
  ctx.translate(.67 * (arc > 0 ? 1 : -1), .14);
  ctx.scale(.76, .56);
  ctx.globalAlpha = alpha * .52;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
  ctx.lineWidth = max(.57, step * .145);

  // 沿脊线投射鱼体和鳍。重叠处取靠近视点的鱼身，尾鳍收窄时仍保留鳍根。
  const sections = spine.map((a, j) => {
    const u = j / joints;
    const body = along(profile, u / .8);
    const pectoral = .078 * (1 + .33 * sin(beat(t) * .61)) * smooth((u - .205) / .112) * smooth((.41 - u) / .054);
    const dorsal = .045 * smooth((u - .24) / .10) * smooth((.57 - u) / .19);
    const fork = smooth((u - .775) / .23) * (.127 + .024 * cos(beat(t) - 5));
    return {
      ...a, u, body,
      bottom: pectoral + .039 * smooth((u - .52) / .04) * smooth((.66 - u) / .07) + fork,
      top: dorsal + fork * 1.08,
    };
  });
  for (let px = floor(minX / step) * step; px <= maxX; px += step) {
    for (let py = step / 2; py < h; py += step) {
      let best = Infinity, u = 0, v = 0, z = 0, fin = 0, rim = 0, veil = false;
      for (let j = 0; j < joints; j++) {
        const a = sections[j], b = sections[j + 1];
        const dx = b.x - a.x, dy = b.y - a.y;
        if (abs(px - a.x) > scale * (a.body + .048)) continue;
        const f = clamp(((px - a.x) * dx + (py - a.y) * dy) / (dx * dx + dy * dy || 1));
        const ex = (px - a.x - f * dx) / scale, ey = (py - a.y - f * dy) / scale;
        const alongBody = a.u + f / joints;
        const body = a.body + (b.body - a.body) * f;
        const side = ey < 0 ? "top" : "bottom";
        const extra = a[side] + f * (b[side] - a[side]);
        const span = body + extra;
        const width = alongBody > .78 ? .026 : body + extra * .23;
        const d = sqrt((ex / width) ** 2 + (ey / span) ** 2);
        const clearance = min((1 - d) * span, alongBody > .89 ? abs(ey) - (alongBody - .89) * .66 : 1);
        if (clearance < -.009) continue;
        const score = d + alongBody * depth * .95;
        if (score >= best) continue;
        best = score;
        u = alongBody;
        v = ey;
        z = ey / span;
        rim = clearance;
        fin = extra;
        veil = abs(ey) > body || u > .76;
      }
      if (best === Infinity) continue;
      const edge = smooth(.5 + rim * scale / step);
      const speck = sin(39 * u + 17 * v + seed) + .62 * cos(57 * v - 20 * u) + .49 * sin(64 * u + 45 * v);
      const glimmer = sin(48 * u - 33 * v + beat(t) * .91) * .5 + .5;
      const caustic = cos(15 * u + sin(t * 1.4) * 3 + 24 * v + seed);
      const highlight = .93 - abs(z + .46) * 1.02 + speck * .41 + .31 * glimmer + .16 * caustic;
      const lens = hypot((u - .087) * 1.2, v + .017);
      const eye = lens < .023;
      const patch = !veil && u > .11 && u < .68 && speck < .12;
      const shine = !eye && (veil ? (u < .76 && fin > .042 && glimmer > .6) || glimmer > .965 : highlight > 1.03 || lens < .039);
      const hue = patch ? pattern : pale;
      ctx.fillStyle = hue;
      ctx.strokeStyle = hue;
      ctx.globalAlpha = alpha * edge * (eye ? .1 : shine ? .99 : veil ? .5 : (.37 + .31 * glimmer));
      if (shine) {
        const size = step * (veil ? .55 : .63 + .2 * glimmer) * sqrt(edge);
        if (!light) ctx.drawImage(aura, px - step * 1.95, py - step * 1.95, step * 3.9, step * 3.9);
        ctx.fillRect(px - size / 2, py - size / 2, size, size);
      } else if (z > -.18 || veil || glimmer > .53) {
        cross(ctx, px, py, step * (veil ? .19 : .235));
      } else {
        const r = step * (.19 + .19 * glimmer);
        ctx.fillRect(px - r / 2, py - r / 2, r, r);
      }
    }
  }
  ctx.restore();
}
