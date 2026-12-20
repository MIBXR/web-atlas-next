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
  const zone = paired ? w * (small ? .43 : .57) : w;
  const length = min(zone * .66, h * (small ? 1.13 : 1.71), 178);
  const pitch = small ? .17 : .24;
  const beat = (s: number) => s * (small ? 4.35 : 3.4) + .6 * sin(s * 1.6 + seed) + seed;
  const travel = (s: number) => s + .082 * sin(beat(s)) + .19 * sin(s * .92 + seed);
  const phase = (travel(t) - travel(0)) / (travel(interval) - travel(0));
  const progress = .52 * phase + .48 * smooth((phase - .27) / .46);
  const radius = length * (small ? .095 : .135);
  const span = zone * .9 + radius;
  const arc = length - span + (2 * span - length) * progress;
  const depth = radius / hypot(arc - .35 * length, radius);
  const head = zone * .95 + radius - hypot(arc, radius);
  const headY = h * (paired ? small ? .51 : .62 : .6) + length * .014 * sin(t * .9 + seed);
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
      + u ** 2 * (.29 * stroke + .08 * sin(beat(t) * 1.7 - 7 * u));
    x -= scale / joints * cos(heading) * cos(tilt);
    y -= scale / joints * sin(tilt);
    spine.push({ x, y });
  }

  const step = min(scale / 31, max(2.1, scale / 35));
  const minX = min(...spine.map(p => p.x)) - .14 * scale;
  const maxX = max(...spine.map(p => p.x)) + .14 * scale;
  ctx.save();
  if (small) ctx.translate(w - zone, 0);
  if ((flip < 0) !== small) {
    ctx.translate(zone, 0);
    ctx.scale(-1, 1);
  }
  const pale = light ? "#1c2125" : "#fffef6";
  const pattern = gold ? light ? "#8d7422" : "#ece28a" : light ? "#af3621" : "#f17c59";
  const haze = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  haze.addColorStop(0, gold ? "rgba(197,183,95,.11)" : "rgba(163,141,125,.09)");
  haze.addColorStop(1, "rgba(126,118,119,0)");
  ctx.save();
  ctx.translate(spine[14].x, spine[14].y);
  ctx.scale(scale * .64, scale * .19);
  ctx.fillStyle = haze;
  ctx.globalAlpha = alpha;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
  ctx.lineWidth = max(.57, step * .145);

  // 每个格点取最近一段脊线的局部坐标。转弯时靠近镜头的肩背遮住远侧的尾部。
  for (let px = floor(minX / step) * step; px <= maxX; px += step) {
    for (let py = step / 2; py < h; py += step) {
      let dist = Infinity, u = 0, side = 0;
      for (let j = 0; j < joints; j++) {
        const a = spine[j], b = spine[j + 1];
        const dx = b.x - a.x, dy = b.y - a.y;
        const f = clamp(((px - a.x) * dx + (py - a.y) * dy) / (dx * dx + dy * dy || 1));
        const ex = px - a.x - f * dx, ey = py - a.y - f * dy;
        const d = ex * ex + ey * ey;
        if (d < dist) {
          dist = d;
          u = (j + f) / joints;
          side = ey < 0 ? -1 : 1;
        }
      }
      const v = side * sqrt(dist) / scale;
      const tail = smooth((u - .75) / .25);
      const body = along(profile, u / .79);
      const pectoral = .075 * (1 + .32 * sin(beat(t) * .61)) * smooth((u - .215) / .115) * smooth((.405 - u) / .05);
      const dorsal = .038 * smooth((u - .26) / .07) * smooth((.57 - u) / .19);
      const fin = side < 0 ? dorsal : pectoral + .041 * smooth((u - .52) / .04) * smooth((.66 - u) / .07);
      const span = body + fin + tail * (.13 + .025 * cos(beat(t) - 5));
      const rim = span - abs(v);
      if (rim < -.009 || (u > .885 && abs(v) < (u - .885) * .55) || (u >= 1 && abs(px - x) > scale * .022)) continue;
      const edge = smooth(.5 + rim * scale / step);
      const z = v / span;
      const veil = abs(v) > body || u > .76;
      const speck = sin(39 * u + 17 * v + seed) + .62 * cos(57 * v - 20 * u) + .49 * sin(64 * u + 45 * v);
      const glimmer = sin(48 * u - 33 * v + beat(t) * .91) * .5 + .5;
      const highlight = .93 - abs(z + .46) * 1.02 + speck * .41 + .36 * glimmer;
      const lens = hypot((u - .087) * 1.2, v + .017);
      const eye = lens < .023;
      const patch = !veil && u > .11 && u < .68 && speck < -.16;
      const shine = !eye && (veil ? (fin > .042 && glimmer > .6) || glimmer > .965 : highlight > 1.03 || lens < .039);
      const hue = patch ? pattern : pale;
      ctx.fillStyle = hue;
      ctx.strokeStyle = hue;
      ctx.globalAlpha = alpha * edge * (eye ? .1 : shine ? .99 : veil ? .58 : (.48 + .3 * glimmer));
      if (shine) {
        const size = step * (veil ? .55 : .63 + .2 * glimmer) * sqrt(edge);
        if (!light) ctx.drawImage(aura, px - step * 1.65, py - step * 1.65, step * 3.3, step * 3.3);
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
