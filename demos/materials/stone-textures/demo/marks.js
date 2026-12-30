import { blend, clamp, color, noise, paper, random, rgb, shadowTone } from './field.js';

const base = rgb(paper);
const tau = Math.PI * 2;
const tint = (ink, amount) => color(blend(base, ink, amount));

function grid(field, dx, dy, paint) {
  for (let j = 0; j * dy < field.height; j++) {
    for (let i = 0; i * dx < field.width; i++) {
      const x = (i + .5) * dx, y = (j + .5) * dy;
      const t = field.at(Math.min(x, field.width - .1), Math.min(y, field.height - .1));
      if (t >= 0) paint(x, y, t, i, j);
    }
  }
}

export function halftone(ctx, field, ink, scale) {
  const d = 3.52 * scale;
  ctx.fillStyle = color(ink);
  for (let row = 0; row * d < field.height; row++) {
    const y = row * d;
    ctx.beginPath();
    for (let x = row % 2 * d; x < field.width; x += d * 2) {
      const t = field.at(x, y);
      if (t < 0) continue;
      const r = d * (.18 + .735 * Math.pow(t, .79));
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, tau);
    }
    ctx.fill();
  }
}

export function pixel(ctx, field, ink, scale) {
  const d = 13.6 * scale;
  const tones = [.24, .46, .7, .97].map(v => tint(ink, v));
  grid(field, d, d, (x, y, t) => {
    ctx.fillStyle = field.band(y) ? tint(ink, t)
      : field.stone && t === shadowTone ? tint(ink, .15) : tones[Math.min(3, Math.floor(t * 4))];
    ctx.fillRect(x - d / 2, y - d / 2, d + .35, d + .35);
  });
}

export function dither(ctx, field, ink, scale) {
  const d = 1.8 * scale;
  const unit = ctx.canvas.width / field.width;
  const columns = Math.ceil(field.width / d);
  let errors = new Float32Array(columns + 2);
  ctx.fillStyle = color(ink);
  for (let j = 0; j * d < field.height; j++) {
    const next = new Float32Array(columns + 2);
    const y = j * d;
    for (let i = 1; i <= columns; i++) {
      const x = (i - 1) * d;
      const t = field.at(x, y);
      if (t < 0) continue;
      const value = t + errors[i];
      const dot = value >= .5 ? 1 : 0;
      if (dot) {
        const x0 = Math.round(x * unit), y0 = Math.round(y * unit);
        ctx.fillRect(x0 / unit, y0 / unit, (Math.round((x + d) * unit) - x0) / unit, (Math.round((y + d) * unit) - y0) / unit);
      }
      const spill = (value - dot) / 16;
      errors[i + 1] += 7 * spill;
      next[i - 1] += 3 * spill;
      next[i] += 5 * spill;
      next[i + 1] += spill;
    }
    errors = next;
  }
}

export function ascii(ctx, field, ink, scale) {
  const dx = 6 * scale, dy = 9.1 * scale;
  ctx.fillStyle = color(ink);
  ctx.font = 'bold ' + (9.8 * scale) + 'px "Courier New", monospace';
  ctx.textAlign = 'center';
  const glyphs = '..-=+ccxoX008#@';
  grid(field, dx, dy, (x, y, t) => {
    const value = field.band(y) ? t * .9 : t;
    ctx.fillText(glyphs[Math.min(glyphs.length - 1, Math.floor(value * glyphs.length))], x, y + dy * .34);
  });
}

export function pointillism(ctx, field, ink, scale) {
  const rand = random(13);
  const pigments = ['#fff2bc', '#ffd379', '#f8a5c1', '#f55d7c', '#fa9c57',
    tint(ink, .32), tint(ink, .82), tint(ink, 1.15), '#2d5487', '#5c2157', '#922e62'];
  const mixtures = [
    [0,0,0,0,1,1,2,2,5], [0,0,1,1,1,2,2,3,4,5,6],
    [1,2,3,3,4,5,6,6,7,8,10], [3,4,6,7,7,8,8,9,10], [7,7,8,8,9,9,9,10],
  ];
  const d = 4.25 * scale;
  for (let row = 0; row * d < field.height; row++) {
    for (let col = 0; col * d < field.width; col++) {
      const x = (col + (row % 2) / 2 + rand() * .7) * d;
      const y = (row + rand() * .7) * d;
      const t = field.at(x, y);
      if (t < 0) continue;
      const palette = mixtures[Math.round((field.stone && t === shadowTone ? .3 : t) * 4)];
      ctx.fillStyle = pigments[palette[Math.floor(rand() * palette.length)]];
      ctx.beginPath();
      ctx.ellipse(x, y, d * (.5 + rand() * .26), d * (.36 + rand() * .23), rand() * tau, 0, tau);
      ctx.fill();
    }
  }
}

export function mosaic(ctx, field, ink, scale) {
  const side = 6.36 * scale, dx = side * Math.sqrt(3);
  const rand = random(17);
  const row = j => Array.from({ length: Math.ceil(field.width / dx) + 2 }, (_, i) => [
    dx * (i - .5 * (j & 1)) + side * (rand() - .5) * .5,
    j * side * 1.5 + side * (rand() - .5) * .5,
  ]);
  let above = row(-1), current = row(0), below = row(1);
  for (let j = 0; j <= Math.ceil(field.height / (side * 1.5)); j++) {
    for (let i = 0; i < current.length; i++) {
      const [x, y] = current[i];
      const t = field.at(clamp(x / field.width) * (field.width - .1), clamp(y / field.height) * (field.height - .1));
      if (t < 0) continue;
      const offset = i - (j & 1);
      const neighbors = [above[offset], above[offset + 1], current[i + 1], below[offset + 1], below[offset], current[i - 1]];
      const fleck = rand();
      ctx.fillStyle = fleck < .026 ? '#e3a828' : fleck < .044 ? '#347e78'
        : color(blend(blend(base, ink, .11 + .83 * t + (rand() - .5) * .075),
          ink.map(v => v * .64), clamp((t - .8) * 5)));
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = neighbors[k], b = neighbors[(k + 1) % 6];
        const angle = (k - .5) * Math.PI / 3;
        const px = a && b ? (x + a[0] + b[0]) / 3 : x + side * Math.cos(angle);
        const py = a && b ? (y + a[1] + b[1]) / 3 : y + side * Math.sin(angle);
        ctx.lineTo(x + (px - x) * .84, y + (py - y) * .84);
      }
      ctx.closePath();
      ctx.fill();
    }
    above = current;
    current = below;
    below = row(j + 2);
  }
}

export function knit(ctx, field, ink, scale) {
  const dx = 9.05 * scale, dy = 7.25 * scale;
  const yarn = blend(ink, [68, 19, 8], .3);
  const shades = Array.from({ length: 24 }, (_, n) => {
    const value = .14 + n / 23 * .92;
    const thread = blend(base, yarn, value).map(v => v * (1 - clamp((value - .8) * .97)));
    return [color(thread.map(v => v * .72)), color(thread), color(blend(thread, base, .26))];
  });
  ctx.lineCap = 'round';
  grid(field, dx, dy, (x, y, t) => {
    const value = clamp((field.stone && t === shadowTone ? .46 : t) + (noise(x, y) - .5) * .06);
    const [deep, mid, glint] = shades[Math.round(value * 23)];
    ctx.fillStyle = mid;
    ctx.fillRect(x - dx / 2, y - dy / 2, dx + .4, dy + .4);
    for (const side of [-1, 1]) {
      const loop = (offset, width, shade) => {
        ctx.beginPath();
        ctx.moveTo(x + side * dx * .5, y - dy * .5 + offset);
        ctx.quadraticCurveTo(x + side * dx * .2, y + offset, x, y + dy * .47 + offset);
        ctx.lineWidth = width * dx;
        ctx.strokeStyle = shade;
        ctx.stroke();
      };
      loop(0, .22, deep);
      loop(-dy * .22, .16, glint);
    }
  });
}
