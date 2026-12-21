export const tau = Math.PI * 2;
export const mint = '#70ffef',
  white = '#e0e8ff',
  lilac = '#b0a2ff',
  ink = '#050c20';
export const clamp = (x) => Math.max(0, Math.min(1, x));

export function line(c, x, y, u, v, color, w = 1) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(u, v);
  c.strokeStyle = color;
  c.lineWidth = w;
  c.stroke();
}

export function circle(c, x, y, r, color, w = 1) {
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  if (!w) {
    c.fillStyle = color;
    c.fill();
  } else {
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke();
  }
}

const halos = new Map();

export function glow(c, x, y, r, color) {
  if (r <= 20) {
    if (!halos.has(color)) {
      const tile = document.createElement('canvas');
      tile.width = tile.height = 48;
      glow(tile.getContext('2d'), 24, 24, 24, color);
      halos.set(color, tile);
    }
    c.drawImage(halos.get(color), x - r, y - r, r * 2, r * 2);
    return;
  }
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + '00');
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

export function label(c, x, y, str, color = white, size = 8) {
  c.fillStyle = color;
  c.font = 'bold ' + size + 'px Consolas, monospace';
  c.fillText(str, x, y);
}

export function grid(c, x, y, w, h, step, color) {
  c.beginPath();
  for (let a = x; a <= x + w; a += step) {
    c.moveTo(a, y);
    c.lineTo(a, y + h);
  }
  for (let a = y; a <= y + h; a += step) {
    c.moveTo(x, a);
    c.lineTo(x + w, a);
  }
  c.strokeStyle = color;
  c.lineWidth = 0.65;
  c.stroke();
}

export function randomizer(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function paper(c) {
  c.fillStyle = '#ebeef6';
  c.fillRect(0, 0, 2816, 1024);
  grid(c, 0, 0, 2816, 1024, 21.33, '#848daa12');
  const rand = randomizer(23);
  for (let i = 0; i < 510; i++) glow(c, rand() * 2816, rand() * 1024, 25 + rand() * 85, '#ffffff10');
  for (const [x, w, colors] of [
    [98, 148, ['#797f9b', '#dee3f6', '#f7f9ff', '#8f96b7', '#d7d9ec', '#727897']],
    [252, 92, ['#51399c', '#9e8ae4', '#e4d9ff', '#9c84e3', '#483288']],
    [350, 57, ['#090c20', '#292b47', '#070b1c']],
    [413, 23, ['#137584', '#a9fff9', '#17bfb9']],
  ]) {
    const g = c.createLinearGradient(x, 36, x + w, 44);
    colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
    c.fillStyle = g;
    c.fillRect(x, 36, w, 30);
    c.fillStyle = '#07072633';
    for (let u = 0; u < w; u += 3.6) c.fillRect(x + u, 36, 1, 30);
  }
}

export function slab(c) {
  const rand = randomizer(5077);
  c.save();
  c.translate(813, 142);
  c.rotate(-0.087);
  c.shadowColor = '#080a2e59';
  c.shadowBlur = 24;
  c.fillStyle = '#969db6';
  c.fillRect(-5, 0, 1884, 911);
  c.shadowBlur = 0;
  c.fillStyle = ink;
  c.fillRect(4, 0, 1865, 911);
  for (let i = 0; i < 3200; i++) {
    const x = rand() * 1865,
      y = rand() * 911,
      jitter = rand() * 15 - 8;
    c.fillStyle = rand() < 0.14 ? '#eaeefa' : ink;
    c.beginPath();
    c.ellipse(x, (i % 2 ? 911 : 0) + jitter, rand() * 22, rand() * 2, rand() * 0.09, 0, tau);
    c.fill();
    c.beginPath();
    c.ellipse((i % 3 ? 1877 : -3) + jitter * 0.48, y, rand() * 2, rand() * 9, 0, 0, tau);
    c.fill();
  }
  c.fillStyle = ink;
  c.fillRect(5, 8, 1863, 895);
  grid(c, 6, 0, 1862, 910, 32, '#7f92df0e');
  c.restore();
  glow(c, 1112, 570, 544, '#23325480');
  circle(c, 1512, 394, 619, '#9596ef80');
  circle(c, 1512, 414, 444, '#dee3f1', 0);
  glow(c, 1512, 410, 450, '#f9faff');
  for (const r of [297, 388, 425]) circle(c, 1512, 414, r, '#7d849443', 0.8);
  for (let i = 0; i < 132; i++) {
    const a = (tau * i) / 132,
      r = i % 3 ? 438 : 432;
    line(
      c,
      1512 + r * Math.cos(a),
      414 + r * Math.sin(a),
      1512 + 444 * Math.cos(a),
      414 + 444 * Math.sin(a),
      '#7f829d94',
      0.8,
    );
  }
  grid(c, 1173, 10, 600, 895, 63, '#6169802c');
  for (let i = 0; i < 8; i++) {
    c.strokeStyle = i % 2 ? '#958df154' : '#62939754';
    c.beginPath();
    c.moveTo(1167, 248 + i * 1.7);
    c.bezierCurveTo(1338, 302 + i * 6, 1552, 383 + i * 15, 1757, 257 + i * 5);
    c.stroke();
  }
  circle(c, 1883, 260, 183, ink, 0);
  circle(c, 1883, 260, 183, '#988ef9b0');
  for (let i = 0; i < 24; i++) {
    c.beginPath();
    c.arc(1883, 260, 179, (i * tau) / 24, (i * tau) / 24 + 0.135);
    c.strokeStyle = '#8577df';
    c.lineWidth = 1.3;
    c.stroke();
  }
  c.save();
  c.clip(new Path2D('M1702 260a181 181 0 1 0 362 0a181 181 0 1 0 -362 0'));
  grid(c, 1697, 74, 373, 373, 37.25, '#75c5e344');
  for (let i = 0; i < 140; i++) circle(c, 1710 + rand() * 345, 95 + rand() * 260, 0.4 + rand(), white + 'aa', 0);
  c.fillStyle = '#aca4ea26';
  c.font = 'bold 250px "Times New Roman",serif';
  c.fillText('Ш', 1772, 337);
  c.restore();
  label(c, 1875, 89, 'CASSELS–TATE PAIRING · Ш[2∞] FINITE');
  c.font = 'italic bold 171px Cambria,serif';
  c.fillStyle = '#ffffff1a';
  c.fillText('s=1', 879, 929);
}

export function wingLabel(c) {
  c.fillStyle = ink;
  c.fillRect(881, 782, 251, 37);
  label(c, 885, 794, 'ADELIC LIFT  A_ℚ = ℝ × Π′ ℚ_p   ·   ℂ/Λ TORUS');
  label(c, 885, 813, 'CAT(0) SPECTRAL FLAT κ = 0  ⇒  corank_p Ш = 0');
  line(c, 880, 801, 1131, 801, white + '55');
  line(c, 877, 0, 877, 759, mint + '55');
  line(c, 877, 191, 1105, 191, mint + '66');
  line(c, 877, 191, 1058, 382, mint + 'aa');
  label(c, 885, 183, 'ATG {2,2,2} RANK-7 TENSOR    ·   cᵢⱼ[xᵢᵀxⱼ]ₐ', '#cdfbf9');
}
