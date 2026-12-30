import { blend, clamp, color, outline, paper, random, rgb, shadow } from './field.js';

// 各行顶点从石脊沿正面延伸到石脚，线框与低多边形共用。
const rock = [
  [118,183, 174,171, 216,164, 266,150, 322,152],
  [83,202, 100,209, 149,183, 199,173, 268,155, 310,165, 380,175],
  [39,252, 79,215, 121,219, 173,192, 237,180, 282,205, 354,203, 414,211],
  [28,300, 50,271, 75,248, 111,264, 150,232, 208,215, 249,253, 323,248, 361,255, 387,232, 421,282],
  [31,341, 56,328, 69,294, 104,305, 131,272, 178,261, 214,307, 285,300, 348,296, 375,285, 399,319, 429,301],
  [30,364, 63,374, 81,339, 117,376, 137,344, 157,309, 188,347, 251,353, 320,346, 370,332, 391,378, 425,340],
  [44,398, 57,397, 85,402, 101,405, 130,401, 161,382, 216,386, 283,392, 354,395, 384,374, 416,412, 433,382],
  [76,435, 128,441, 188,445, 245,437, 293,438, 360,427, 416,412],
].map(row => Array.from({ length: row.length / 2 }, (_, i) => row.slice(i * 2, i * 2 + 2)));

function triangulate(rows, draw) {
  for (let j = 1; j < rows.length; j++) {
    const a = rows[j - 1], b = rows[j];
    let i = 0, k = 0;
    while (i + 1 < a.length || k + 1 < b.length) {
      const p = a[i], q = b[k];
      const next = k + 1 >= b.length || (i + 1 < a.length && a[i + 1][0] - q[0] < b[k + 1][0] - p[0])
        ? a[++i] : b[++k];
      draw(p, q, next, j);
    }
  }
}

function net(width, height, y0, step, bands) {
  const rand = random(18), rows = [];
  for (let n = 0, y = y0; y < height + step; n++) {
    const d = bands ? step * (1.18 - .75 * clamp((y - y0) / 160)) : step;
    const row = [];
    for (let x = -d; x < width + d * 2; x += d) {
      row.push([x + ((n % 2) / 2 + (rand() - .5) * .45) * d, y + (rand() - .5) * d * .46]);
    }
    rows.push(row);
    y += d * .77;
  }
  return rows;
}

export function facets(ctx, field, ink, scale, wire) {
  const rand = random(3);
  if (field.stone) {
    if (wire) {
      ctx.lineWidth = .7 * scale;
      ctx.strokeStyle = color(ink);
      ctx.stroke(new Path2D('M208 446 Q440 448 436 358 Q436 342 449 350 C491 363 551 378 503 403 Q360 472 208 446 Z'));
    } else {
      ctx.fillStyle = color(blend(rgb(paper), ink, .27));
      ctx.fill(shadow);
    }
  }
  const draw = (a, b, c, row) => {
    const x = (a[0] + b[0] + c[0]) / 3, y = (a[1] + b[1] + c[1]) / 3;
    const body = field.stone && y < 500;
    let t = field.at(clamp(x / field.width) * (field.width - .5), clamp(y / field.height) * (field.height - .5));
    if (!body && t < 0) return;
    ctx.beginPath();
    ctx.moveTo(...a);
    ctx.lineTo(...b);
    ctx.lineTo(...c);
    ctx.closePath();
    if (wire) {
      ctx.lineWidth = (body ? 1.12 : field.stone ? .77 : .25 + 2.1 * t) * scale;
      ctx.strokeStyle = color(ink);
      ctx.stroke();
      if (body) {
        ctx.fillStyle = color(ink);
        ctx.beginPath();
        ctx.arc(...c, 1.7 * scale, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      if (body) {
        const edge = x > 334 && y > 185;
        const lit = x < 320 && y < Math.max(300 - .24 * x, 410 - 1.2 * x);
        t = edge ? .98 : row < 3 || lit ? .18
          : .63 + .32 * clamp((y - 312) / 121) - .1 * (x - 160) / 250;
      }
      t = clamp(t + (rand() - .5) * (body ? .15 : .23) * scale);
      const hue = blend(rgb(paper), ink, t);
      ctx.fillStyle = ctx.strokeStyle = color(blend(hue, ink.map(v => v * .62), clamp((t - .76) * 4.4)));
      ctx.lineWidth = .65;
      ctx.fill();
      ctx.stroke();
    }
  };
  if (field.stone) {
    if (wire) {
      ctx.save();
      ctx.clip(outline);
      ctx.globalAlpha = .18;
      ctx.lineWidth = .65 * scale;
      for (const row of rock.slice(1, -1)) {
        ctx.beginPath();
        for (const [x, y] of row) ctx.lineTo(x, 597 - y);
        ctx.stroke();
      }
      ctx.restore();
    }
    triangulate(rock, draw);
  }
  const step = field.stone ? wire ? 35 : 39 : wire ? 16 : 21;
  triangulate(net(field.width, field.height, field.stone ? 524 : 0, step, field.stone && wire), draw);
}
