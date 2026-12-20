type Pen = CanvasRenderingContext2D;
type Vec = [number, number, number];
type Vertex = { x: number; y: number; z: number; light: number; dye: number };

const { PI, sin, cos, abs, min, max, floor, ceil, sqrt } = Math;
const tau = 2 * PI;
const clamp = (x: number) => max(0, min(1, x));
function ease(x: number) {
  const v = clamp(x);
  return v * v * (3 - 2 * v);
}

function advance(p: Vec, v: Vec, d: number): Vec {
  return [p[0] + v[0] * d, p[1] + v[1] * d, p[2] + v[2] * d];
}

// 以半个点距为采样间隔，保留离观察者最近的表面及其光照、色斑。
function surface(cols: number, rows: number) {
  const width = 2 * cols, height = 2 * rows;
  const depth = new Float32Array(width * height);
  const brightness = new Float32Array(width * height);
  const pigment = new Float32Array(width * height);

  function triangle(a: Vertex, b: Vertex, c: Vertex) {
    const bx = b.x - a.x, by = b.y - a.y, cx = c.x - a.x, cy = c.y - a.y;
    const area = bx * cy - cx * by;
    if (abs(area) < .0001) return;
    const left = max(0, ceil(min(a.x, b.x, c.x))), right = min(width - 1, floor(max(a.x, b.x, c.x)));
    const top = max(0, ceil(min(a.y, b.y, c.y))), bottom = min(height - 1, floor(max(a.y, b.y, c.y)));
    for (let y = top; y <= bottom; y++) {
      for (let x = left; x <= right; x++) {
        const u = ((x - a.x) * cy - (y - a.y) * cx) / area;
        const v = ((y - a.y) * bx - (x - a.x) * by) / area;
        if (u < 0 || v < 0 || u + v > 1) continue;
        const i = y * width + x, w = 1 - u - v;
        const z = w * a.z + u * b.z + v * c.z;
        if (z <= depth[i]) continue;
        depth[i] = z;
        brightness[i] = w * a.light + u * b.light + v * c.light;
        pigment[i] = w * a.dye + u * b.dye + v * c.dye;
      }
    }
  }

  function mesh(nx: number, ny: number, vertex: (u: number, v: number) => Vertex) {
    const row: Vertex[] = [];
    for (let i = 0; i <= nx; i++) {
      let prev: Vertex | undefined;
      for (let j = 0; j <= ny; j++) {
        const p = vertex(i / nx, j / ny);
        if (i && prev) {
          triangle(prev, row[j], p);
          triangle(prev, p, row[j - 1]);
        }
        prev = row[j];
        row[j] = p;
      }
    }
  }

  return { mesh, brightness, pigment, width, height, depth };
}

const layers: ReturnType<typeof surface>[] = [];
function beginLayer(small: boolean, cols: number, rows: number) {
  const i = small ? 1 : 0;
  let layer = layers[i];
  if (!layer || layer.width !== 2 * cols || layer.height !== 2 * rows) {
    layer = layers[i] = surface(cols, rows);
  }
  layer.depth.fill(-Infinity);
  layer.brightness.fill(0);
  return layer;
}

const glow = document.createElement("canvas");
glow.width = glow.height = 40;
const brush = glow.getContext("2d")!;
const halo = brush.createRadialGradient(20, 20, 0, 20, 20, 20);
halo.addColorStop(0, "rgba(255,255,248,.48)");
halo.addColorStop(.34, "rgba(250,247,232,.096)");
halo.addColorStop(1, "rgba(240,235,220,0)");
brush.fillStyle = halo;
brush.fillRect(0, 0, 40, 40);

function stipple(ctx: Pen, field: ReturnType<typeof surface>, step: number, opacity: number, gold: boolean, light: boolean) {
  const { width, brightness, pigment } = field;
  const pale = light ? "#171a1d" : "#fffffc";
  const red = light ? "#ac2517" : "#d62a0f";
  const yellow = light ? "#85600d" : "#f6e45a";
  const pigmentColor = gold ? yellow : red;
  const midtone = gold ? "#cfb667" : "#e28751";
  const offsets = [0, 1, width, width + 1];
  ctx.lineWidth = max(.56, step * .105);
  for (let row = 0; row < brightness.length / width; row += 2) {
    for (let col = 0; col < width; col += 2) {
      const i = row * width + col;
      let l = 0, color = 0, hits = 0;
      for (const d of offsets) {
        if (brightness[i + d] > 0) {
          l += brightness[i + d];
          color += pigment[i + d];
          hits++;
        }
      }
      if (!hits) continue;
      color /= hits;
      l = l / hits * (.57 + .1075 * hits);
      const x = (col + 1) * step / 2, y = (row + 1) * step / 2;
      const ink = color < .38 || l > .88 ? pale : color < .58 ? midtone : pigmentColor;
      ctx.fillStyle = ctx.strokeStyle = ink;
      ctx.globalAlpha = opacity * clamp(.18 + l * 1.12) * min(1, hits * .45);
      if (l > .765) {
        const side = step * (.61 + .115 * ease((l - .765) / .21));
        if (!light) ctx.drawImage(glow, x - 1.27 * step, y - 1.27 * step, step * 2.54, step * 2.54);
        ctx.fillRect(x - side / 2, y - side / 2, side, side);
      } else if (l > .61) {
        ctx.beginPath();
        const r = step * .146;
        ctx.arc(x, y - r, r, 0, tau);
        ctx.moveTo(x + r, y + r);
        ctx.arc(x, y + r, r, 0, tau);
        ctx.stroke();
      } else if (l > .18) {
        const arms = l > .30 && l <= .42 ? 3 : 2;
        const a = l > .42 ? PI / 4 : arms === 3 ? PI / 2 : 0;
        const radius = step * (l > .42 ? .38 : .25);
        ctx.beginPath();
        for (let j = 0; j < arms; j++) {
          const dx = radius * cos(a + j * PI / arms), dy = radius * sin(a + j * PI / arms);
          ctx.moveTo(x - dx, y - dy);
          ctx.lineTo(x + dx, y + dy);
        }
        ctx.stroke();
      } else {
        ctx.fillRect(x - .075 * step, y - .075 * step, .15 * step, .15 * step);
      }
    }
  }
}

function swim(t: number, small: boolean, visit: number) {
  const seed = (small ? 3.1 : .72) + .54 * sin(visit * 1.75);
  const mark = (small ? 9.75 : 6.92) + .48 * sin(visit * 2.3);
  const turn = t - mark;
  const burst = (start: number, duration: number) => ease((t - start) / duration);
  const kick = (start: number) => burst(start, .28) - burst(start + .46, .92);
  const effort = small
    ? kick(1.8) + .58 * kick(5.5) + kick(mark - .56)
    : .74 * kick(.7) + kick(3.2) + kick(mark - .56) + .71 * kick(10.5);
  const beat = t * (small ? 3.76 : 3.18) + seed + .45 * sin(1.52 * t + visit) + 2.8 * burst(mark - .7, 1.34);
  const near = ease((turn + 1.28) / 1.84);
  const bank = sin(PI * ease((turn + .7) / 1.46));
  const cruise = small
    ? .27 * burst(.2, 3.9) + .24 * burst(2.2, 5) + .28 * burst(5.8, 3.4) + .21 * burst(mark - 1.45, 1.41)
    : .39 * burst(.1, 3.6) + .29 * burst(3.32, 2.52) + .32 * burst(mark - 1.9, 1.86);
  const exit = .42 * burst(mark, 1.7) + .58 * burst(mark + 1.05, small ? 2.23 : 6.8);
  const offset = cruise - exit;
  const pitch = (small ? .185 : .284) - near * (small ? .149 : .159) + .071 * sin(.92 * t + seed) + .035 * sin(beat - .4);
  const roll = .14 * sin(1.11 * t + seed) + .088 * cos(beat) - .56 * bank;
  // 转向沿身体向后传递，正对视点时稍缓，出弯后展开。
  const turnClock = turn * (1 - .43 / (1 + 9 * turn * turn));
  const pivot = (u: number) => {
    const turnAt = turnClock - (u - .4) * (small ? .88 : 1.08);
    const stroke = sin(beat - u * 5.34) * (1 - .64 * bank);
    const yaw = .51 + (PI - .62) * ease((turnAt + .186) / .372)
      + .12 * sin(.73 * t - u + seed) + (.046 + u ** 2 * (.42 + .56 * effort)) * stroke;
    const lift = pitch * (1 - .55 * u) - .075 * bank + (.12 + .13 * effort) * u * u * sin(beat - u * 5.34 - 1.36);
    const facing: Vec = [cos(yaw) * cos(lift), sin(lift), sin(yaw) * cos(lift)];
    const down: Vec = [-cos(yaw) * sin(lift), cos(lift), -sin(yaw) * sin(lift)];
    const side: Vec = [-sin(yaw), 0, cos(yaw)];
    const r = roll * (1 - u * .83);
    const vertical = advance(advance([0, 0, 0], down, cos(r)), side, sin(r));
    const lateral = advance(advance([0, 0, 0], side, cos(r)), down, -sin(r));
    return { facing, vertical, lateral };
  };
  const spine = Array.from({ length: 51 }, (_, i) => ({ ...pivot(i / 50), point: [0, 0, 0] as Vec }));
  const center = 18;
  for (let i = center; i < 50; i++) spine[i + 1].point = advance(spine[i].point, spine[i].facing, -.02);
  for (let i = center; i > 0; i--) spine[i - 1].point = advance(spine[i].point, spine[i - 1].facing, .02);
  return { spine, offset, beat, bank, near, effort, seed };
}

// 截面从吻部到尾柄，分别给出高度和厚度的半径。
const heights = [.013, .057, .081, .097, .109, .117, .121, .119, .111, .10, .085, .072, .059, .045, .035, .03, .022];
const widths = [.016, .051, .07, .083, .092, .099, .1, .098, .089, .077, .061, .048, .036, .027, .018, .012, .005];
function profile(radii: number[], index: number) {
  const lo = min(15, floor(index));
  return radii[lo] + (radii[lo + 1] - radii[lo]) * (index - lo);
}

export function drawKoi(ctx: Pen, w: number, h: number, time: number, small: boolean, light: boolean, paired: boolean) {
  const interval = small ? 12.9 : 15.8;
  const visit = floor(time / interval);
  const t = time % interval;
  const alpha = ease(t / 1.28) * ease((interval - t) / 1.46);
  if (alpha < .01) return;

  const { spine, offset, beat, bank, near, effort, seed } = swim(t, small, visit);
  const gold = small !== (visit % 2 === 1);
  const length = min(h * (small ? 1.29 : 1.75), w * (paired ? small ? .26 : .355 : .67), 180);
  const sign = gold ? -1 : 1;
  const spacing = min(5.24, h * .051, length / (small ? 25 : 32));
  const step = max(min(2.2, length / 21), spacing);
  const field = beginLayer(small, ceil(w / step), ceil(h / step));
  const lane = paired ? w * (small ? .275 - .063 * offset : .216 - .155 * offset + .072 * near)
    : (w - length) * (.32 - .62 * offset) + length * (.189 * near - .079);
  const centerX = w * .5 - sign * lane;
  const centerY = h * (small ? .456 : .55 - .036 * near) + length * (.025 * sin(.84 * t + seed) + .015 * sin(beat * .45) - .037 * bank);
  const camera = 3.19 - .39 * near + .06 * sin(.86 * t + seed);
  const focalLength = 3.14 * length;

  function vertex(i: number, y: number, z: number, light: number, dye = 0): Vertex {
    const j = floor(i), joint = spine[j];
    const pos = advance(advance(joint.point, joint.vertical, y), joint.lateral, z);
    if (j < i) {
      const next = spine[j + 1];
      const b = advance(advance(next.point, next.vertical, y), next.lateral, z);
      for (let k = 0; k < 3; k++) pos[k] += (b[k] - pos[k]) * (i - j);
    }
    const scale = focalLength / (camera - pos[2]);
    return {
      x: (centerX + sign * pos[0] * scale) * 2 / step - .5,
      y: (centerY + pos[1] * scale) * 2 / step - .5,
      z: pos[2], light: max(.05, light), dye,
    };
  }

  field.mesh(40, 24, (along, around) => {
    const i = Math.round(along * 40);
    const u = .8 * along, angle = tau * around;
    const a = -cos(angle), b = sin(angle);
    const y = profile(heights, 16 * along) * (gold ? .92 : 1) * a + .032 * (1 - along) ** 4;
    const z = profile(widths, 16 * along) * b;
    const joint = spine[i];
    const normal = advance(advance([0, 0, 0], joint.vertical, a), joint.lateral, b);
    const shade = clamp(.56 - .46 * normal[1] + .15 * normal[2]);
    const scales = .065 * sin(132 * u + 3 * sin(8 * angle)) * cos(23 * angle);
    const flicker = .105 * sin(2.3 * t + 24 * u + 2 * normal[0]) + .08 * cos(40 * u + 9 * y - beat);
    const ink = cos(32 * u + seed + .9 * sin(7 * a)) + .55 * sin(57 * u + 4 * b) + .34 * sin(7 * angle + 11 * u);
    const band = gold ? .81 + .15 * ink - .6 * abs(a + .16) : ease((ink + .315) * 1.55);
    const dye = clamp(band) * ease((.52 - a) * 2.45) * ease((u - .06) * 22);
    const reflection = clamp(1 - 3 * abs(normal[1] + .62 - .15 * sin(t + u * 23)));
    let value = (.175 + shade * .78 + scales + flicker + reflection * .33) * (1 - dye * .65);
    if (u < .074) value += .055 * cos(1.34 * t + seed) + .044;
    if (gold) value += .35 * reflection - .075 * (1 - reflection);
    if (abs(u - .10) < .012 && abs(a + .26) < .14) value = .05;
    if (abs(u - .18 + a * .016) < .01) value *= .62;
    return vertex(i, y, z, value, dye);
  });

  // 上下尾叶沿不同的鳍条扇出，鳍梢落后于尾柄。
  field.mesh(14, 18, (s, v) => {
    const ray = 2 * v - 1;
    const u = .74 + s * (.16 + .10 * abs(ray) ** 1.6);
    const flutter = sin(beat - 5.84 - 1.2 * s + ray * .41);
    const y = ray * (.022 + s ** 1.33 * (.118 + .023 * flutter - .007 * ray)) + s * flutter * .014;
    const z = s * s * (.044 + .017 * effort) * flutter;
    const l = .47 + .15 * cos(ray * 10 + s - beat) + .139 * flutter + .265 * abs(ray) ** 6;
    return vertex(u * 50, y, z, l);
  });
  field.mesh(14, 3, (s, v) => {
    const h = .092 - .045 * s + .078 * sin(PI * s) ** .48 * v;
    return vertex(13 + Math.round(s * 14), -h, .022 * v * sin(beat - 2.4), .31 + .32 * (1 - s) + .11 * v);
  });
  for (const side of [-1, 1]) {
    for (const pelvic of [false, true]) {
      const finBeat = beat * .68 - (pelvic ? 1.25 : 0) + side * .7;
      const spread = .5 + .39 * sin(finBeat) + .11 * bank * side;
      field.mesh(8, 6, (s, v) => {
        const ray = (v - .5) * 2;
        const reach = s * (1 - .28 * ray ** 2);
        const len = pelvic ? .084 : .14;
        const u = (pelvic ? .51 : .245) + len * (reach * (1.21 - .72 * spread) + ray * (.17 + .35 * s));
        const y = (pelvic ? .05 : .055) + len * reach * (.51 + .43 * spread + .18 * ray);
        const z = side * ((pelvic ? .025 : .062) + reach * len * (.19 + .59 * spread + .16 * cos(finBeat - s)));
        const sheen = .5 + .5 * cos(3.4 * v - finBeat + 1.3 * s);
        return vertex(u * 50, y, z, .33 + .45 * s + .27 * sheen - (pelvic ? .12 : 0));
      });
    }
  }

  ctx.save();
  ctx.translate(centerX, centerY);
  const haze = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  const tint = gold ? "191,178,89" : "177,146,138";
  haze.addColorStop(0, "rgba(" + tint + ",.108)");
  haze.addColorStop(.64, "rgba(" + tint + ",.046)");
  haze.addColorStop(1, "rgba(" + tint + ",0)");
  ctx.fillStyle = haze;
  ctx.globalAlpha = alpha * (light ? .36 : 1);
  ctx.scale(length, length);
  ctx.save();
  ctx.scale(.74, .204);
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
  ctx.translate(-sign * .48 * (1 - 2 * near), .044);
  ctx.globalAlpha *= .58;
  ctx.scale(.78, .067);
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
  stipple(ctx, field, step, alpha, gold, light);
}
