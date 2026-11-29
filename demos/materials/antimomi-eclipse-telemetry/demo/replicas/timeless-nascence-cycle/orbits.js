import { glint } from './bg.js';

const TAU = Math.PI * 2;
const paths = [];
const rings = [
  { a: 799.85, b: 189.74, rotation: -14 * Math.PI / 180, offset: 1.574 },
  { a: 619.99, b: 249.66, rotation: -31.97 * Math.PI / 180, offset: 1.565 }
];

function guides(ctx, night) {
  ctx.lineWidth = .85;
  ctx.strokeStyle = night ? 'rgba(204,215,246,.75)' : 'rgba(122,145,207,.55)';
  ctx.stroke(new Path2D('M-18 235 C238 168 558 180 898 261 S1428 451 1585 548'));
  ctx.strokeStyle = night ? '#c5d2f2' : '#111b33';
  ctx.lineWidth = 1.5;
  ctx.stroke(new Path2D('M-10 533 C131 581 254 662 406 721'));
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = night ? '#b4bff5' : '#131c37';
  ctx.stroke(new Path2D('M1052.8 114.6l7.2 5.7 7.1-5.7 M1060 120.3v11.8 M1317 556l5.5 4.6 5.3-4.6 M1322.5 560.6v8'));
  ctx.strokeStyle = night ? 'rgba(146,171,241,.5)' : 'rgba(48,66,121,.51)';
  ctx.lineWidth = .75;
  ctx.stroke(new Path2D('M1010 200.4l69.8-40.3 42 34.7'));
  ctx.fillStyle = night ? '#90a4d8' : '#455174';
  for (const [x, y] of [[1010, 200.4], [1079.8, 160.1]]) {
    ctx.beginPath();
    ctx.arc(x, y, 3.2, 0, TAU);
    ctx.fill();
  }
}

function scanLine(ctx, night, front) {
  if (front) {
    if (night) return;
    ctx.save();
    ctx.translate(1028, 380);
    ctx.scale(328, 11);
    const reflection = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    reflection.addColorStop(0, 'rgba(113,144,221,.47)');
    reflection.addColorStop(.43, 'rgba(121,149,218,.26)');
    reflection.addColorStop(1, 'rgba(139,162,228,0)');
    ctx.fillStyle = reflection;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
    return;
  }
  const end = night ? 1920 : 1351;
  const opacity = ctx.createLinearGradient(0, 0, end, 0);
  const color = night ? '42,72,208' : '49,85,199';
  for (const [offset, alpha] of [[0, .55], [.13, .81], [.22, .74], [.5, .86], [.7, .96], [.78, .73], [1, .72]]) {
    opacity.addColorStop(offset, `rgba(${color},${alpha * (night ? 1 : .79)})`);
  }
  ctx.save();
  ctx.fillStyle = opacity;
  ctx.shadowColor = night ? 'rgba(68,101,239,.65)' : 'rgba(65,94,207,.84)';
  ctx.shadowBlur = 7;
  ctx.fillRect(0, 379.25, end, 1.75);
  ctx.restore();
}

function makePaths(night, front) {
  const surface = new OffscreenCanvas(1920, 865);
  const ctx = surface.getContext('2d');
  ctx.translate(0, -112);
  if (!front) guides(ctx, night);
  scanLine(ctx, night, front);
  for (const { a, b, rotation } of rings) {
    const path = new Path2D();
    const start = front ? 0 : Math.PI;
    path.ellipse(720, 559.5, a, b, rotation, start, start + Math.PI);
    ctx.save();
    if (!night) {
      ctx.strokeStyle = 'rgba(45,62,90,.28)';
      ctx.lineWidth = 9;
      ctx.filter = 'blur(4.5px)';
      ctx.stroke(path);
      ctx.filter = 'none';
    }
    ctx.shadowColor = night ? 'rgba(71,103,238,.86)' : 'rgba(38,47,67,.77)';
    ctx.shadowBlur = night ? 7 : 12;
    ctx.strokeStyle = night ? 'rgba(88,110,230,.55)' : 'rgba(90,107,202,.88)';
    ctx.lineWidth = 4.15;
    ctx.stroke(path);
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#acbfea';
    ctx.lineWidth = 2.4;
    ctx.stroke(path);
    ctx.strokeStyle = '#f1faff';
    ctx.lineWidth = 1.16;
    ctx.stroke(path);
    ctx.restore();
  }
  return surface;
}

export function drawOrbits(ctx, night, phase, front) {
  const index = Number(night) * 2 + Number(front);
  paths[index] ??= makePaths(night, front);
  ctx.drawImage(paths[index], 0, 112);
  if (front && night) {
    const pulse = Math.exp(-(((phase - .65) / .115) ** 2));
    ctx.save();
    ctx.translate(206, 380);
    ctx.scale(430, 5.5);
    const light = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    light.addColorStop(0, `rgba(173,205,255,${pulse * .59})`);
    light.addColorStop(.4, `rgba(149,183,250,${pulse * .32})`);
    light.addColorStop(1, 'rgba(115,149,239,0)');
    ctx.fillStyle = light;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  for (const [i, ring] of rings.entries()) {
    const c = Math.cos(ring.rotation), s = Math.sin(ring.rotation);
    const count = i === 0 ? 8 : 10;
    for (let j = 0; j < count; j++) {
      const theta = ring.offset + (j + (i === 0 ? phase : -phase)) * TAU / count;
      if ((Math.sin(theta) >= 0) !== front) continue;
      const u = ring.a * Math.cos(theta), v = ring.b * Math.sin(theta);
      const strength = .55 + .45 * Math.cos(4 * theta);
      const x = 720 + c * u - s * v, y = 559.5 + s * u + c * v;
      glint(ctx, x, y, 2 + 3.7 * strength, 3.1 + 5.8 * strength, .77 + .23 * strength);
    }
  }
}
