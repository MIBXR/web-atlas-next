import { clamp, color, noise, outline, paper, shadow, wave } from './field.js';

const ridges = new Path2D(`
  M88 193 Q120 193 154 195 Q166 195 177 184 L257 169 L274 166 Q303 161 325 151
  M128 195 Q124 243 124 285 L171 278 L225 240 Q250 238 278 231 Q335 212 350 160
  M382 175 Q345 198 331 264 Q334 288 339 312 Q351 357 352 394 L341 410
  L289 413 Q267 421 229 428 L176 445 M28 372 L43 369 L124 285
  M43 369 C55 391 82 419 86 437 M352 394 Q377 426 407 414 Q423 412 427 398
  M341 410 L373 417 Q386 420 390 429`);

function bandLines(ctx, scale, dense) {
  for (let i = 0; i <= 180; i++) {
    const offset = dense ? 200 * (1 - Math.exp(-i * scale / 16)) : i * 7.45;
    if (offset > 174) break;
    const y = 520 + offset;
    ctx.lineWidth = dense ? 1 : (.84 + Math.pow(offset / 163, 1.4) * 5.45) * scale;
    ctx.beginPath();
    for (let x = -1; x <= 546; x += 2) {
      ctx.lineTo(x, y + .55 * (wave(x, offset / 68) - 520 - offset / 68 * 32) + 2.2 * Math.sin(.043 * x + offset / 32));
    }
    ctx.stroke();
  }
}

export function drawing(ctx, field, ink, scale) {
  ctx.strokeStyle = ctx.fillStyle = color(ink);
  ctx.lineJoin = ctx.lineCap = 'round';
  if (field.stone) {
    ctx.lineWidth = 1.25 * scale;
    ctx.stroke(shadow);
    ctx.fillStyle = paper;
    ctx.fill(outline);
    ctx.lineWidth = 3.75 * scale;
    ctx.stroke(outline);
    ctx.lineWidth = 2.45 * scale;
    ctx.stroke(ridges);
    ctx.fillStyle = color(ink);
    for (const [x, y, u, v] of [[155,195,181,210], [170,278,183,292], [225,240,197,222],
      [225,240,284,243], [331,264,289,245], [289,413,278,402], [212,325,278,399], [270,166,315,154]]) {
      const k = 1.25 * scale / Math.hypot(v - y, u - x);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo((x + u) / 2 + (v - y) * k, (y + v) / 2 - (u - x) * k);
      ctx.lineTo(u, v);
      ctx.lineTo((x + u) / 2 - (v - y) * k, (y + v) / 2 + (u - x) * k);
      ctx.fill();
    }
    bandLines(ctx, scale, false);
    return;
  }
  const r = 1.25 * scale;
  const at = (x, y) => Math.max(0, field.at(x, y));
  for (let y = 0; y < field.height; y += .72) {
    for (let x = 0; x < field.width; x += .72) {
      const g = Math.hypot(at(x + r, y) - at(x - r, y), at(x, y + r) - at(x, y - r));
      if (g < .09) continue;
      ctx.globalAlpha = clamp(3 * g - .25);
      ctx.fillRect(x, y, .93, .93);
    }
  }
  ctx.globalAlpha = 1;
}

// 在格边插值，保证相邻单元的等高线相接。
function photoContours(ctx, field, scale) {
  const step = 2.5;
  const { at, width, height } = field;
  const value = (x, y) => Math.max(0, at(x, y));
  for (let n = 1; n * scale < 15; n++) {
    const level = n * scale / 15;
    ctx.lineWidth = n % 5 ? .8 : 1.55;
    ctx.beginPath();
    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        const a = value(x, y), b = value(x + step, y), c = value(x + step, y + step), d = value(x, y + step);
        let start = true;
        const point = (px, py) => {
          if (start) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
          start = !start;
        };
        if ((a > level) !== (b > level)) point(x + step * (level - a) / (b - a), y);
        if ((b > level) !== (c > level)) point(x + step, y + step * (level - b) / (c - b));
        if ((c > level) !== (d > level)) point(x + step * (level - d) / (c - d), y + step);
        if ((d > level) !== (a > level)) point(x, y + step * (level - a) / (d - a));
      }
    }
    ctx.stroke();
  }
}

function ring(ctx, points) {
  const len = points.length;
  ctx.beginPath();
  for (let i = 0; i <= len; i++) {
    const a = points[i % len], b = points[(i + 1) % len];
    const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2;
    if (!i) ctx.moveTo(x, y);
    else ctx.quadraticCurveTo(...a, x, y);
  }
  ctx.closePath();
  ctx.stroke();
}

export function contours(ctx, field, ink, scale) {
  ctx.strokeStyle = color(ink);
  if (!field.stone) return photoContours(ctx, field, scale);
  ctx.save();
  ctx.clip(shadow);
  ctx.lineWidth = .85;
  for (let i = 0; i < 7; i++) {
    ctx.save();
    ctx.translate(373, 402);
    ctx.scale(1 - i * .066 * scale, 1 - i * .079 * scale);
    ctx.translate(-373, -402);
    ctx.stroke(shadow);
    ctx.restore();
  }
  ctx.restore();
  ctx.save();
  ctx.fillStyle = paper;
  ctx.fill(outline);
  ctx.clip(outline);
  const peak = [[127,197],[176,202],[209,219],[228,246],[196,273],[151,285],[121,288],[133,267],[167,245],[132,235]];
  const slope = [[72,194],[226,161],[314,160],[334,250],[230,319],[136,348],[46,365],[42,325],[60,268],[84,228]];
  const foot = [[-180,130],[220,-80],[519,-40],[438,276],[415,429],[164,467],[-185,487],[-183,317],[-180,270],[-167,210]];
  for (let i = 0; i * scale <= 26; i++) {
    const r = i * scale;
    const a = r < 7 ? peak : slope, b = r < 7 ? slope : foot;
    const t = r < 7 ? r / 7 : (r - 7) / 17;
    const anchors = a.map(([x, y], k) => [x + (b[k][0] - x) * t, y + (b[k][1] - y) * t]);
    const points = [];
    for (let k = 0; k < anchors.length; k++) {
      const p = j => anchors[(k + j + anchors.length) % anchors.length];
      for (let j = 0; j < 16; j++) {
        const u = j / 16, v = 1 - u;
        const [x, y] = [0, 1].map(axis => p(0)[axis] * v * v * (1 + 2 * u) + p(1)[axis] * u * u * (1 + 2 * v)
          + .4 * u * v * ((p(1)[axis] - p(-1)[axis]) * v + (p(0)[axis] - p(2)[axis]) * u));
        points.push([x + (noise(x / 24, y / 14) - .5) * 9, y + (noise(x / 21, y / 24) - .5) * 7]);
      }
    }
    ctx.lineWidth = i % 5 === 2 ? 2.45 : 1.15;
    ring(ctx, points);
  }
  ctx.restore();
  bandLines(ctx, scale, true);
}
