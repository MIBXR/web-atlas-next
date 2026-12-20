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

// 每个格点覆盖九次采样，薄鳍与鳞片按朝向写入深度和亮度。
const samples = 3;
function surface(cols: number, rows: number) {
  const width = samples * cols, height = samples * rows;
  const depth = new Float32Array(width * height);
  const brightness = new Float32Array(width * height);
  const pigment = new Float32Array(width * height);

  function triangle(a: Vertex, b: Vertex, c: Vertex, transmission: number) {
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
        const through = brightness[i] > 0 ? transmission : 0;
        depth[i] = z;
        brightness[i] = through * brightness[i] + (1 - through) * (w * a.light + u * b.light + v * c.light);
        pigment[i] = through * pigment[i] + (1 - through) * (w * a.dye + u * b.dye + v * c.dye);
      }
    }
  }

  function mesh(nx: number, ny: number, vertex: (u: number, v: number) => Vertex, transmission = 0) {
    const row: Vertex[] = [];
    for (let i = 0; i <= nx; i++) {
      let prev: Vertex | undefined;
      for (let j = 0; j <= ny; j++) {
        const p = vertex(i / nx, j / ny);
        if (i && prev) {
          triangle(prev, row[j], p, transmission);
          triangle(prev, p, row[j - 1], transmission);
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
  if (!layer || layer.width !== samples * cols || layer.height !== samples * rows) {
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
halo.addColorStop(0, "rgba(255,255,250,.52)");
halo.addColorStop(.34, "rgba(249,243,218,.073)");
halo.addColorStop(1, "rgba(240,235,220,0)");
brush.fillStyle = halo;
brush.fillRect(0, 0, 40, 40);

// 从暗部的细点过渡到交叉线、双环和实心高光，临界亮度同时绘制相邻两种形状。
function mark(ctx: Pen, x: number, y: number, step: number, level: number, weight: number, reflection?: string[]) {
  if (level === 5) {
    const side = step * (.595 + .146 * weight);
    if (reflection) ctx.fillStyle = reflection[Math.round(weight * (reflection.length - 1))];
    else ctx.drawImage(glow, x - step * 1.42, y - step * 1.42, step * 2.84, step * 2.84);
    ctx.fillRect(x - side / 2, y - side / 2, side, side);
    if (reflection && weight > 0) {
      const glint = side * .36 * weight;
      ctx.fillStyle = "#fff9e9";
      ctx.fillRect(x - side * .29, y - side * .29, glint, glint);
    }
    return;
  }
  if (!level) {
    const r = step * .09;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    return;
  }
  ctx.beginPath();
  if (level === 4) {
    const r = step * .15;
    ctx.arc(x, y - r, r * .91, 0, tau);
    ctx.moveTo(x + r, y + r);
    ctx.arc(x, y + r, r, 0, tau);
  } else {
    const arms = level === 2 ? 3 : 2;
    const a = level === 3 ? PI / 4 : arms === 3 ? PI / 2 : 0;
    const radius = step * (level === 3 ? .39 : .26);
    for (let j = 0; j < arms; j++) {
      const dx = radius * cos(a + j * PI / arms), dy = radius * sin(a + j * PI / arms);
      ctx.moveTo(x - dx, y - dy);
      ctx.lineTo(x + dx, y + dy);
    }
  }
  ctx.stroke();
}

function palette(stops: number[][]) {
  return Array.from({ length: 32 }, (_, i) => {
    const t = i / 31 * (stops.length - 1), k = min(floor(t), stops.length - 2);
    const rgb = stops[k].map((v, j) => Math.round(v + (stops[k + 1][j] - v) * (t - k)));
    return "rgb(" + rgb.join(",") + ")";
  });
}
const pigments = {
  crimson: palette([[255,255,255], [247,231,214], [249,120,38], [228,42,9], [172,18,10]]),
  gold: palette([[255,255,255], [252,246,207], [255,246,145], [246,224,26], [231,177,25]]),
  vermilion: palette([[65,78,84], [127,88,72], [197,75,44], [196,46,25]]),
  ochre: palette([[65,78,84], [118,91,48], [187,123,25], [180,112,10]]),
  coral: palette([[151,93,79], [192,99,71], [208,117,77]]),
  honey: palette([[149,111,45], [184,129,30], [204,146,36]]),
};
const thresholds = [.15, .29, .415, .594, .76];

function stipple(ctx: Pen, field: ReturnType<typeof surface>, step: number, opacity: number, gold: boolean, light: boolean) {
  const { width, height, brightness, pigment } = field;
  const colors = light ? (gold ? pigments.ochre : pigments.vermilion) : (gold ? pigments.gold : pigments.crimson);
  const reflection = light ? (gold ? pigments.honey : pigments.coral) : undefined;
  ctx.lineWidth = light ? max(.68, step * .139) : max(.56, step * .105);
  for (let row = 0; row < height; row += samples) {
    for (let col = 0; col < width; col += samples) {
      let l = 0, dye = 0, hits = 0;
      for (let j = 0; j < samples; j++) {
        const k = (row + j) * width + col;
        for (let i = k; i < k + samples; i++) {
          if (!brightness[i]) continue;
          l += brightness[i];
          dye += pigment[i];
          hits++;
        }
      }
      if (!hits) continue;
      const coverage = hits / (samples * samples);
      l = l / hits * (.62 + .38 * coverage);
      const x = (col / samples + .5) * step, y = (row / samples + .5) * step;
      const density = light ? .625 + l * .78 : .25 + l * 1.15;
      const alpha = opacity * clamp(density) * ease(coverage * 1.52);
      const color = dye / hits * (light ? 1 : 1 - ease((l - .64) / .25));
      ctx.fillStyle = ctx.strokeStyle = colors[Math.round(clamp(color) * 31)];
      let level = 0;
      while (level < thresholds.length && l >= thresholds[level] + .042) level++;
      const blend = level === thresholds.length ? 0 : ease((l - thresholds[level] + .042) / .084);
      const weight = ease((l - .74) / .24);
      ctx.globalAlpha = alpha * (1 - blend);
      mark(ctx, x, y, step, level, weight, reflection);
      if (blend > 0) {
        ctx.globalAlpha = alpha * blend;
        mark(ctx, x, y, step, level + 1, weight, reflection);
      }
    }
  }
}

function swim(t: number, small: boolean, visit: number) {
  const seed = (small ? 3.1 : .72) + .54 * sin(visit * 1.75);
  const mark = (small ? 9.75 : 6.92) + (small ? .83 : .44) * sin(visit * 2.3 + (small ? PI : 0));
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
  const pitch = (small ? .212 : .277) - near * (small ? .144 : .158) + .066 * sin(.92 * t + seed) + .035 * sin(beat - .4);
  const roll = .187 * sin(1.11 * t + seed) + .11 * cos(beat) - .6 * bank;
  // 转向沿身体向后传递，正对视点时稍缓，出弯后展开。
  const turnClock = turn * (1 - .57 / (1 + 7 * turn * turn));
  const kickWave = .45 + .54 * effort;
  const pivot = (u: number) => {
    const turnAt = turnClock - (u - .4) * (small ? .88 : 1.08);
    const stroke = sin(beat - u * 5.34) * (1 - .64 * bank) * kickWave;
    const yaw = .5 + (PI - .615) * ease((turnAt + .166) / .332)
      + .12 * sin(.73 * t - u + seed) + (.042 + u ** 2 * (.51 + .31 * effort)) * stroke;
    const lift = pitch * (1 - .55 * u) - .075 * bank + (.11 + .12 * effort) * u * u * sin(beat - u * 5.34 - 1.36);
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
  const lo = min(radii.length - 2, floor(index));
  return radii[lo] + (radii[lo + 1] - radii[lo]) * (index - lo);
}

const rings = 40, facets = 28;

// 鳞片位置和朝向固定在鱼皮上，随脊线一起转动。
function skin(gold: boolean) {
  return Array.from({ length: rings + 1 }, (_, i) => {
    const u = i / 50, section = u * 20, j = min(15, floor(section));
    const ratio = gold ? .9 : 1;
    const ry = profile(heights, section) * ratio;
    const rz = profile(widths, section);
    const dy = (heights[j + 1] - heights[j]) * 20 * ratio;
    const dz = (widths[j + 1] - widths[j]) * 20;
    const snout = 1 - i / rings;
    return Array.from({ length: facets + 1 }, (_, k) => {
      const angle = tau * k / facets;
      const a = -cos(angle), b = sin(angle);
      const scalePhase = 113 * u + 1.4 * cos(12 * angle);
      const facet = .128 * sin(scalePhase) * sin(12 * angle + 15 * u);
      const slope = (a * dy - .155 * snout ** 3) * a * rz / ry + b * b * dz;
      const pigment = .53 * sin(47 * u + b * 5) + .57 * cos(12 * angle + 53 * u + .53 * b);
      return {
        u, angle, a, b, y: ry * a + .031 * snout ** 4, z: rz * b,
        vertical: a * rz / ry + facet, tangent: .75 * (slope + .155 * cos(scalePhase)),
        scales: sin(scalePhase * .93 - 3 * angle) * cos(9 * angle),
        pattern: 30 * u + .6 * sin(8 * angle), pigment,
      };
    });
  });
}
const redSkin = skin(false), goldSkin = skin(true);

export function drawKoi(ctx: Pen, w: number, h: number, time: number, small: boolean, light: boolean, paired: boolean, waterTime: number) {
  const interval = small ? 12.9 : 15.8;
  const visit = floor(time / interval);
  const t = time % interval;
  const alpha = ease(t / 1.28) * ease((interval - t) / 1.46);
  if (alpha < .01) return;

  const { spine, offset, beat, bank, near, effort, seed } = swim(t, small, visit);
  const gold = small !== (visit % 2 === 1);
  const length = min(h * (small ? 1.29 : 1.72), w * (paired ? small ? .26 : .355 : .67), 180);
  const sign = gold ? -1 : 1;
  const spacing = min(5.24, h * .051, length / (small ? 25 : 32));
  const rows = ceil(h / max(min(2.2, length / 21), spacing));
  const step = h / rows;
  const field = beginLayer(small, ceil(w / step), rows);
  const lane = paired ? w * (small ? .278 - .083 * offset + .024 * near : .231 - .167 * offset + .062 * near)
    : (w - length) * (.32 - .62 * offset) + length * (.189 * near - .079);
  const centerX = w * .5 - sign * lane;
  const rise = small ? .035 * sin(.68 * t) : .009 * cos(.86 * t);
  const centerY = h * (small ? .444 : .522 - .036 * near)
    + length * (.022 * sin(.84 * t + seed) + .015 * sin(beat * .45) - .04 * bank + rise);
  const camera = 3.19 - .442 * near - .246 * bank + .06 * sin(.86 * t + seed);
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
      x: (centerX + sign * pos[0] * scale) * samples / step - .5,
      y: (centerY + pos[1] * scale) * samples / step - .5,
      z: pos[2], light: max(.05, light), dye,
    };
  }

  // 花纹跟随鱼皮，水面折射的光带则穿过两条鱼共享的空间。
  const lightX = .19 * sin(waterTime * .91) + .06;
  const lightY = -.65 + .159 * cos(waterTime * 1.24);
  const lightZ = sqrt(1 - lightX * lightX - lightY * lightY);

  const coat = gold ? goldSkin : redSkin;
  field.mesh(rings, facets, (along, around) => {
    const i = Math.round(along * rings), joint = spine[i];
    const cell = coat[i][Math.round(around * facets)];
    const { u, a, b, angle, scales, y, z } = cell;
    const radial = advance(advance([0, 0, 0], joint.vertical, cell.vertical), joint.lateral, b);
    const n = advance(radial, joint.facing, cell.tangent);
    const inv = 1 / sqrt(n[0] ** 2 + n[1] ** 2 + n[2] ** 2);
    const facing = clamp(n[2] * inv);
    const irradiance = clamp((-n[1] * .84 + n[2] * .36) * inv);
    const px = (centerX + sign * (joint.point[0] + joint.vertical[0] * y + joint.lateral[0] * z) * length) / h;
    const pz = joint.point[2] + joint.vertical[2] * y + joint.lateral[2] * z;
    const beam = sin(px * 7.8 + pz * 4.3 - waterTime * 1.63 + .88 * sin(waterTime + pz * 8));
    const ripple = cos(px * 12.7 - 9 * pz + waterTime * 1.5 + 6 * y);
    const caustic = ease((beam + .55 * ripple - .16) / 1.06);
    const mirror = clamp((n[0] * lightX * sign + n[1] * lightY + n[2] * lightZ) * inv);
    const flash = mirror ** 16 * (.355 + .38 * caustic);
    const grazing = ease((facing - .55) / .4) * ease(1 - 3.7 * abs(a + .28));
    const gleam = ease((cos(40 * u + 7.4 * a + 2.8 * sin(t * 1.23)) - .13) / .87) * mirror ** 4;
    const edge = (1 - facing) ** 3;

    const pigment = cos(cell.pattern + seed) + cell.pigment;
    const crimson = ease((pigment + .062) * 1.64) * ease((.59 - a) * 2.6);
    const amber = clamp(.97 - .79 * abs(a + .18) + .16 * pigment);
    const dye = (gold ? amber : crimson) * ease((u - .061) * 18);
    const shade = .262 + .451 * irradiance + .11 * facing + .05 * ripple - .085 * edge;
    const pearl = (shade + .12 * scales + caustic * (.09 + .14 * irradiance)) * (1 - dye * .57);
    let value = pearl + flash * (1 - .6 * dye) + .23 * gleam;
    const shoulder = ease((u - .14) / .09) * ease((.54 - u) / .13);
    value += .42 * bank * grazing + shoulder * (.085 * bank * facing + .13 * sin(47 * u + 3 * angle - waterTime * 3.2));
    const shadow = sin(29 * u + 6 * a + 4 * sin(waterTime * .83));
    value *= 1 - .31 * shoulder * (1 - .41 * bank) * ease(shadow + .15);
    const ridge = ease(1 - 1.85 * abs(a + .48));
    value += ridge * (.074 + .116 * ease(beam + .12)) * (1 - .6 * dye);
    if (u < .085) value += .098 * (1 - a);
    if (gold) value += .2 * mirror ** 8 + .1 * irradiance;
    if (u > .42 && u < .7) value += (.054 + .134 * caustic) * irradiance ** 2;
    const eye = ((u - .097) / .023) ** 2 + ((a + .23) / .24) ** 2;
    if (eye < 1) value = .05 + .18 * eye;
    else if (eye < 2.4) value += .23;
    const gill = u - .184 + .042 * (a - .15) ** 2;
    if (abs(gill) < .012) value *= .62;
    if (u <= .04 && a > .26) value *= .63;
    return vertex(i, y, z, value, dye);
  });

  // 两侧尾叶错时张合，鳍缘比鳍根晚半拍翻转。
  field.mesh(14, 18, (s, v) => {
    const ray = 2 * v - 1;
    const wave = beat - 5.45 - s * 1.38 + ray * .55;
    const fan = .96 + .13 * sin(wave + .85) + .08 * bank - .105 * effort;
    const u = .74 + s * (.162 + .098 * abs(ray) ** 1.8);
    const y = ray * (.022 + s ** 1.34 * (.119 - .007 * ray) * fan) + .017 * s * sin(wave);
    const z = s * s * (.049 + .012 * effort) * sin(wave);
    const rays = .076 * cos(ray * 24 + s);
    const edge = abs(ray) ** 5;
    const sheen = ease((sin(wave + ray * 2.2) + .13) * .94);
    return vertex(u * 50, y, z, .406 + rays + .235 * sheen + edge * (.34 + .32 * sheen) + bank * s * .22);
  }, .19);

  field.mesh(14, 4, (s, v) => {
    const curl = sin(beat - 1.5 - s * 2.7);
    const crest = .085 - .045 * s + (.093 + .014 * curl) * sin(PI * s) ** .54 * v;
    return vertex(13 + s * 14, -crest, .033 * v * curl, .34 + .28 * (1 - s) + .20 * v * curl + .1 * cos(s * 35));
  }, .36);

  // 胸鳍先向外划，再贴腹回收。腹鳍的动作幅度小，内侧鳍在转向时展开。
  for (const side of [-1, 1]) {
    for (const pelvic of [false, true]) {
      const phase = beat * (pelvic ? .56 : .69) + side * .87 + (pelvic ? -.88 : .69) - .21 * effort;
      const spread = clamp(.48 + .395 * sin(phase) + .24 * bank * side);
      const len = pelvic ? .082 : .136;
      const root = pelvic ? .52 : .226;
      field.mesh(9, 7, (s, v) => {
        const ray = v * 2 - 1;
        const reach = s * (1 - .29 * ray * ray);
        const flex = sin(phase - s * 1.35 + .36 * ray);
        const sweep = .97 - .58 * spread + .17 * cos(phase - s);
        const u = root + len * (reach * sweep + ray * (.16 + .36 * s));
        const y = (pelvic ? .053 : .061) + len * reach * (.55 + .306 * spread + .14 * ray + .115 * flex);
        const z = side * ((pelvic ? .029 : .068) + reach * len * (.23 + .69 * spread - .15 * flex));
        const glint = ease(.55 + .56 * cos(phase - s * 1.79 + .85 * ray));
        const edge = ease((s - .52) / .48);
        const value = .38 + .1 * cos(19 * ray + 1.8 * s) + .29 * s + glint * edge * .51;
        return vertex(u * 50, y, z, value - (pelvic ? .08 : 0));
      }, .47);
    }
  }

  // 横向水光沿尾柄和鳍尖展开，尾鳍收拢时水光也变窄。
  const wake = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  const tint = light ? (gold ? "197,144,53" : "190,109,82") : (gold ? "205,184,94" : "196,167,157");
  wake.addColorStop(0, "rgba(" + tint + ",.105)");
  wake.addColorStop(.52, "rgba(" + tint + ",.057)");
  wake.addColorStop(1, "rgba(" + tint + ",0)");
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.scale(length, length);
  ctx.fillStyle = wake;
  const wash = (x: number, y: number, width: number, height: number, strength: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(width, height);
    ctx.globalAlpha = alpha * strength * (light ? .48 : 1);
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  };
  const tail = spine[40].point;
  const drift = sign * (.74 * tail[0] - .21 + .42 * near);
  const sway = .27 * tail[1];
  wash(0, .005, .75, .179, .78);
  wash(drift, sway + .078, .68, .047 + .022 * effort, .58);
  wash(drift * .84, sway - .038, .61, .051 + .023 * effort, .42);
  ctx.restore();
  stipple(ctx, field, step, alpha, gold, light);
}
