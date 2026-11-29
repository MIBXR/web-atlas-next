import { glint, sequence } from './bg.js';

export const ECLIPSE = { x: 469, y: 379.25 };
const TAU = Math.PI * 2;
const optics = [];
const radius = 380;

const bands = [
  [0, '#0b101e', '#030816', '#030816'], [158, '#212b42', '#0b1430', '#0b1430'],
  [200, '#35415b', '#101e43', '#101e43'], [218, '#1d2540', '#0f1737', '#0c173b'],
  [228, '#131b38', '#0d1734', '#131c3a'], [230, '#131b37', '#0d1733', '#1d2846'],
  [232, '#0f1d3e', '#0a1738', '#3a4669'], [234, '#2f4694', '#3a50b4', '#8289be'],
  [236, '#526abd', '#4e67de', '#c0c6f4'], [238, '#a8b6eb', '#889ae2', '#eef0fc'],
  [240, '#dae2f9', '#d6e1f5', '#f5f7fc'], [242, '#ecf2fb', '#edf4fc', '#fafcfe'],
  [244, '#eef4fb', '#dae3f7', '#f7f8f9'], [246, '#e7effe', '#7c91e0', '#f4f7fd'],
  [248, '#c6d0f8', '#3856d1', '#cbd6f7'], [250, '#a9baf4', '#2347d1', '#8b9de9'],
  [254, '#9bb1f3', '#2044d0', '#3b5de2'], [263, 'rgba(117,149,239,.64)', 'rgba(34,74,229,.83)', '#224ce2'],
  [272, 'rgba(116,149,249,.48)', 'rgba(31,72,224,.72)', 'rgba(36,78,232,.96)'],
  [286, 'rgba(115,151,246,.26)', 'rgba(29,66,203,.49)', 'rgba(33,73,224,.82)'],
  [300, 'rgba(115,151,246,.12)', 'rgba(24,56,174,.33)', 'rgba(28,67,212,.50)'],
  [315, 'rgba(115,151,246,.03)', 'rgba(24,51,163,.15)', 'rgba(22,52,167,.21)'],
  [341, 'rgba(115,151,246,0)', 'rgba(24,51,163,.025)', 'rgba(22,52,167,.04)'],
  [380, 'rgba(115,151,246,0)', 'rgba(24,51,163,0)', 'rgba(22,52,167,0)']
];

function corona(night) {
  const surface = new OffscreenCanvas(radius * 2, radius * 2);
  const ctx = surface.getContext('2d');
  ctx.translate(radius, radius);
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  for (const band of bands) gradient.addColorStop(band[0] / radius, band[night ? 2 : 1]);
  ctx.fillStyle = gradient;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  const random = sequence(9719);
  for (let i = 0; i < 118; i++) {
    const a = random() * TAU, r = 234 * Math.sqrt(random());
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    const size = .35 + .9 * random();
    ctx.globalAlpha = .09 + .65 * random();
    ctx.fillStyle = '#eef5ff';
    ctx.fillRect(x, y, size, size);
  }
  return surface;
}

function hairHalo(night) {
  const surface = new OffscreenCanvas(500, 500);
  const ctx = surface.getContext('2d');
  ctx.translate(-195, -90);
  const core = night ? '225,240,255' : '248,252,255';
  const edge = night ? '118,162,255' : '182,208,255';
  for (const [x, y, r, strength] of [[445,340,250,.64], [495,365,185,1]]) {
    const glow = ctx.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0, `rgba(${core},${night ? .46 : .52})`);
    glow.addColorStop(.34, `rgba(${core},.35)`);
    glow.addColorStop(.61, `rgba(${edge},${night ? .28 : .22})`);
    glow.addColorStop(.83, `rgba(${edge},.065)`);
    glow.addColorStop(1, `rgba(${edge},0)`);
    ctx.globalAlpha = strength;
    ctx.fillStyle = glow;
    ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  return surface;
}

function flareRing() {
  const surface = new OffscreenCanvas(760, 760), ctx = surface.getContext('2d');
  const tint = ctx.createRadialGradient(radius, radius, 0, radius, radius, radius);
  tint.addColorStop(0, 'rgba(0,0,0,0)');
  tint.addColorStop(223 / radius, 'rgba(0,0,0,0)');
  for (const [r, , , color] of bands) {
    if (r >= 228) tint.addColorStop(r / radius, color);
  }
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, 760, 760);
  return surface;
}

function plume(night) {
  const w = 404, h = 220, emission = new Float32Array(w * h);
  const random = sequence(2863);
  for (let i = 0; i < 126; i++) {
    const group = i % 5, fine = i >= 44;
    const start = [32, 47, 63, 87, 116][group] + 10 * (random() - .5);
    const slope = [.10, .13, .12, .14, .185][group] + .05 * (random() - .5);
    const phase = random() * TAU, frequency = .013 + random() * .013;
    const curl = (fine ? 7 : 11) + random() * 6;
    const knot = random() * 305 - 24;
    const length = (fine ? 37 : 53) + random() * 84;
    const sigma = fine ? .43 + random() * 1.8 : 2.1 + random() * 4.5;
    const strength = (fine ? .3 : .28) + random() * .46;
    for (let x = 0; x < w; x++) {
      const bend = Math.sin(x * frequency + phase);
      const y = start + x * slope + curl * bend;
      const envelope = Math.exp(-1.4 * (((x - knot) / length) ** 2));
      const thickness = sigma * (.55 + .53 * (.5 + .5 * bend));
      const falloff = Math.max(0, Math.min(1, (group === 4 ? 353 - x : 255 - x) / (group === 4 ? 62 : 32)));
      const weight = strength * envelope * falloff;
      for (let row = Math.max(0, Math.floor(y - 3 * thickness)); row < Math.min(h, y + 3 * thickness); row++) {
        const d = (row - y) / thickness;
        emission[row * w + x] += weight * Math.exp(-.5 * d * d);
      }
    }
  }
  const surface = new OffscreenCanvas(w, h), ctx = surface.getContext('2d');
  const picture = ctx.createImageData(w, h);
  for (let i = 0; i < emission.length; i++) {
    const energy = emission[i];
    const strands = (1 - Math.exp(-Math.max(0,energy-.42)*1.35)) ** 2.85;
    const mist = .2 * (1 - Math.exp(-energy*.68));
    const light = night ? strands + (1-strands)*mist : .65*(1-Math.exp(-energy*.6));
    const white = light > 0 ? strands/light : 0;
    const k = 4 * i;
    picture.data[k] = night ? 48+190*white : 61;
    picture.data[k + 1] = night ? 76+168*white : 86;
    picture.data[k + 2] = night ? 164+91*white : 160;
    picture.data[k + 3] = light * 255;
  }
  ctx.putImageData(picture, 0, 0);
  return surface;
}

const wisps = [
  [-16, 265, 94, 276, .5], [91, 270, 217, 277, .87], [10, 280, 81, 275, .64],
  [-21, 295, 54, 292, .9], [58, 298, 141, 292, .82], [154, 300, 211, 302, .84],
  [-19, 322, 44, 306, .74], [8, 359, 84, 388, .89], [67, 395, 135, 419, .65],
  [144, 373, 184, 387, .71], [207, 412, 288, 433, .55]
];

function drawWisps(ctx, night, angle, strength) {
  ctx.lineCap = 'round';
  for (const [i, [x0, y0, x1, y1, intensity]] of wisps.entries()) {
    const dx = 16 * Math.sin(angle + i * .47), dy = 3 * Math.sin(angle + i * .82);
    const x = x0 + dx, y = y0 + dy;
    const color = night ? '221,235,255' : '255,255,255';
    const streak = ctx.createLinearGradient(x, y, x1 + dx, y1 + dy);
    streak.addColorStop(0, `rgba(${color},0)`);
    streak.addColorStop(.2, `rgba(${color},${intensity * strength})`);
    streak.addColorStop(.82, `rgba(${color},${intensity * strength})`);
    streak.addColorStop(1, `rgba(${color},0)`);
    ctx.strokeStyle = streak;
    ctx.lineWidth = i % 4 === 0 ? 1.7 : 1.06;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo((x + x1 + dx) / 2, (y + y1 + dy) / 2 + Math.sin(i + angle) * 3, x1 + dx, y1 + dy);
    ctx.stroke();
  }
}

const ticks = new Path2D();
const marks = new Path2D();
const random = sequence(1093);
for (let i = 0; i < 180; i++) {
  const a = i * TAU / 180, c = Math.cos(a), s = Math.sin(a);
  const end = i % 10 === 0 ? 353 : i % 5 === 0 ? 347 : 339;
  ticks.moveTo(c * 333, s * 333);
  ticks.lineTo(c * end, s * end);
  if (random() < .53) continue;
  const r = 291 + 22 * random(), x = c * r, y = s * r;
  const direction = a + 2.3 * (random() - .5);
  const length = 4 + 8 * random();
  marks.moveTo(x, y);
  marks.lineTo(x + length * Math.cos(direction), y + length * Math.sin(direction));
  if (random() < .33) {
    marks.moveTo(x + 2, y + 3);
    marks.lineTo(x + 8 * Math.sin(direction), y - 8 * Math.cos(direction));
  }
}

function ring(ctx, r, start = 0, end = TAU) {
  ctx.beginPath();
  ctx.arc(0, 0, r, start, end);
  ctx.stroke();
}

function scalePlate(ctx, night, phase) {
  const a = phase * TAU;
  const spin = Math.exp(-(((phase - .39) / .046) ** 2));
  const drift = (-8 * Math.sin(a) - 8 * spin) * Math.PI / 180;
  ctx.save();
  ctx.rotate(drift);
  ctx.lineWidth = .8;
  ctx.strokeStyle = night ? 'rgba(74,99,203,.56)' : 'rgba(62,90,190,.72)';
  ring(ctx, 273.5);
  ring(ctx, 326.4);
  ctx.strokeStyle = night ? 'rgba(57,77,148,.44)' : 'rgba(73,99,185,.48)';
  ring(ctx, 332.5);
  ctx.stroke(ticks);
  ctx.strokeStyle = night ? 'rgba(212,219,245,.78)' : 'rgba(35,42,69,.83)';
  ctx.lineWidth = 1;
  ctx.stroke(marks);
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4 - .01;
    ctx.beginPath();
    ctx.arc(326.4 * Math.cos(angle), 326.4 * Math.sin(angle), 4.45, 0, TAU);
    ctx.fillStyle = night ? '#030c23' : '#f6fbfd';
    ctx.fill();
    ctx.lineWidth = 1.35;
    ctx.strokeStyle = night ? '#3952a8' : '#2a4abc';
    ctx.stroke();
  }
  ctx.rotate(drift * .74);
  ctx.lineWidth = .78;
  ctx.strokeStyle = night ? 'rgba(81,98,206,.49)' : 'rgba(74,98,195,.71)';
  ring(ctx, 464, 2.52, 5.98);
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = night ? 'rgba(54,76,219,.77)' : 'rgba(40,75,202,.91)';
  ring(ctx, 403, 3.395, 4.28);
  ring(ctx, 411, 4.965, 5.53);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '9px Consolas, monospace';
  ctx.fillStyle = night ? 'rgba(194,204,230,.55)' : 'rgba(35,43,66,.74)';
  for (const degree of [150, 180, 210, 270, 330]) {
    const theta = (degree - 5) * Math.PI / 180;
    ctx.save();
    ctx.translate(373 * Math.cos(theta), 373 * Math.sin(theta));
    ctx.rotate(-.1);
    ctx.fillText(String(degree), 0, 0);
    ctx.restore();
  }
  ctx.restore();
}

export function drawEclipse(ctx, night, phase) {
  const index = Number(night), a = phase * TAU;
  optics[index] ??= {
    disc: corona(night), plume: plume(night), flare: night ? flareRing() : null, hair: hairHalo(night)
  };
  const { x, y } = ECLIPSE;
  const burst = Math.min(1, Math.exp(-(((phase - .39) / .061) ** 2)) +
    .72 * Math.exp(-(((phase - .515) / .049) ** 2)));
  ctx.drawImage(optics[index].disc, x - radius, y - radius);
  ctx.save();
  if (night && burst > .002) {
    ctx.globalAlpha = burst;
    ctx.drawImage(optics[index].flare, x - radius, y - radius);
  }
  ctx.globalAlpha = night ? .55 + .45 * burst : .88;
  ctx.drawImage(optics[index].plume, -15 + 11 * Math.sin(a), 231 + 3.8 * Math.sin(a));
  ctx.globalAlpha = 1;
  drawWisps(ctx, night, a, night ? .69 + .31 * burst : .67);
  ctx.restore();
  ctx.save();
  ctx.translate(x, y);
  scalePlate(ctx, night, phase);
  ctx.restore();
  if (night) {
    glint(ctx, 210 + 7 * Math.sin(a), 261, 3.5, 4.5, .73);
    glint(ctx, 76 - 8 * Math.sin(a), 353, 2.2, 3.5, .68);
  }
  ctx.save();
  ctx.globalAlpha = night ? .83 + .17*burst : 1;
  ctx.drawImage(optics[index].hair, 195, 90);
  ctx.restore();
}
