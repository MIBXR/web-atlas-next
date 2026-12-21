import { tau, line, circle, label, glow, white, mint, ink, randomizer } from './draw.js';

function beam(c, a, b, t, color, w) {
  const [x, y] = a,
    [u, v] = b;
  line(c, x, y, u, v, color + 'c0', w * 0.75);
  const at = (k) => [x + (u - x) * k, y + (v - y) * k];
  const f = t % 1;
  c.save();
  c.shadowColor = color;
  c.shadowBlur = 7;
  line(c, ...at(Math.max(0, f - 0.42)), ...at(f), color, w);
  circle(c, ...at(f), w * 0.85, '#ffffff', 0);
  c.restore();
}

export function web(c, t, move) {
  const a = (t * tau) / 6;
  const source = [878, 546];
  const core = [1014 + Math.cos(a) + 1.7 * Math.sin(a), 529 - Math.cos(a) - 1.4 * Math.sin(a)];
  const top = [
    [1058, 382],
    [1042, 415],
    [1061, 454],
    [1082, 413],
  ].map((p) => move(...p));
  const bottom = [
    [1158, 630],
    [1113, 674],
    [1125, 714],
    [1150, 732],
  ].map((p) => move(...p));
  const joints = [
    [989, 491],
    [1059, 510],
    [1084, 481],
    [984, 602],
    [1069, 580],
    [1102, 599],
  ].map(([x, y]) => [x + 4 * Math.sin(a), y + (y < 528 ? -14 : -5) * Math.sin(a)]);
  glow(c, ...source, 101, '#4fffff57');
  glow(c, ...core, 90, '#97faff35');
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (const [i, [x, y]] of [...top, ...bottom].entries()) {
    const middle = joints[(i % 3) + (i > 3 ? 3 : 0)];
    const start = [878, 509 + (i % 4) * 24];
    const f = t / 3 + i * 0.37;
    line(c, ...start, x, y, mint + '55', 1.35);
    if (i === 1 || i === 5) line(c, ...source, x, y, mint + 'e5', 2.5);
    beam(c, [x, y], middle, f, white, 1.3);
    beam(c, middle, start, f + 0.5, mint, 2);
    beam(c, [x, y], core, f + 0.25, white, 3.1);
    beam(c, core, start, f, white, 3);
    glow(c, x, y, 17, '#f0f7ff84');
  }
  for (const [p, q] of [
    [top[0], joints[5]],
    [top[2], joints[4]],
    [joints[0], bottom[3]],
    [joints[3], top[1]],
  ]) {
    line(c, ...p, ...q, white + '95', 1.6);
  }
  for (let i = 0; i < 4; i++) beam(c, top[i], bottom[3 - i], t / 3 + i * 0.2, mint, 1.3);
  line(c, 878, 500, 878, 592, mint, 2);
  for (let i = 0; i < 12; i++) {
    const phase = a + (i * tau) / 12;
    c.beginPath();
    c.ellipse(878, 546, 62, 22 + 16 * Math.cos(phase * 2), phase, 0, tau);
    c.strokeStyle = '#d9f8ff42';
    c.lineWidth = 0.8;
    c.stroke();
  }
  c.restore();
  for (const [i, p] of [...top, ...bottom, ...joints].entries()) {
    const [x, y] = p;
    circle(c, x, y, 3.6, white, 1);
    const u = x + (i < 3 || i === 5 || i === 6 || i === 8 || i === 11 ? -22 : 4);
    c.fillStyle = '#080f27da';
    c.fillRect(u, y - 12, 17, 10);
    label(c, u + 2, y - 4, (i < 4 ? 'A' : i < 8 ? 'B' : 'H') + ['₁₁', '₁₂', '₂₁', '₂₂'][i % 4], white, 8);
  }
  circle(c, ...core, 6, ink, 0);
  circle(c, ...core, 8, mint, 1.6);
  line(c, core[0] - 4, core[1] - 4, core[0] + 4, core[1] + 4, white);
  line(c, core[0] + 4, core[1] - 4, core[0] - 4, core[1] + 4, white);
  line(c, 696, 574, 2667, 260, mint + '68');
  const x = 696 + 1971 * ((t / 3 + 0.48) % 1);
  line(c, x - 89, 274 + (2667 - x) * 0.159, x, 260 + (2667 - x) * 0.159, '#cbffff', 3);
  line(c, 550, 545.5, 2816, 545.5, white + '75', 1);
  glow(c, 550 + 1562 * ((t / 6 + 0.94) % 1), 545.5, 8, white);
  label(
    c,
    885,
    204,
    'm(conv S) = Σᵢdᵢ = ' + (600.6 + 34 * Math.sin(a)).toFixed(1) + ' < ΣdⱼF = ' + (689.5 + 48 * Math.sin(a)).toFixed(1),
    white,
  );
}

export function sky(c, t) {
  const rand = randomizer(386);
  for (let i = 0; i < 54; i++) {
    const x = 1883 + 37.25 * (Math.round(rand() * 8) - 4);
    const y = 260 + 37.25 * (Math.round(rand() * 8) - 4);
    if (Math.hypot(x - 1883, y - 260) > 170) continue;
    const r = 1.5 + Math.sin((t * tau) / 3 + rand() * tau);
    const color = i % 2 ? mint : white;
    glow(c, x, y, 5 * r, color + '47');
    circle(c, x, y, r, color, 0);
  }
  c.beginPath();
  c.arc(1512, 410, 444, -0.96, -0.07);
  c.lineWidth = 1;
  c.strokeStyle = white;
  c.stroke();
}

function texture(c, image, x, y, w, h, d) {
  c.save();
  c.shadowBlur = 14;
  c.shadowOffsetY = 7;
  c.shadowColor = '#03091f61';
  c.fillStyle = '#808094';
  c.fillRect(x, y, w, h);
  c.restore();
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  c.drawImage(image, x - 7, y - 12 + d, w + 14, h + 24);
  c.restore();
}

export function windows(c, t, state, silver, wood) {
  const a = (t * tau) / 6;
  if (state.silverpoint) {
    texture(c, silver, 1687, 328, 265, 228, 8 * Math.sin(a * 2));
    c.strokeStyle = '#33346a';
    c.strokeRect(1687, 328, 265, 228);
    gridWindow(c);
    c.save();
    c.translate(1831, 451);
    circle(c, 0, 0, 57, '#6761ec', 1.6);
    circle(c, 0, 0, 28, ink, 1.1);
    c.rotate(a);
    for (let i = 0; i < 3; i++) {
      c.rotate(tau / 3);
      line(c, 0, 0, 0, -28, '#5858ce', 1.6);
      line(c, 0, -28, -23, -52, '#32948f', 1.5);
      line(c, 0, -28, 23, -52, '#32948f', 1.5);
    }
    c.restore();
    label(c, 1696, 341, 'FIG. 04 // SILVERPOINT · WITT', ink);
  }
  if (state.woodcut) {
    texture(c, wood, 1727, 574, 359, 262, 10 * Math.sin(a * 2));
    c.lineWidth = 1;
    c.strokeStyle = mint;
    c.strokeRect(1727, 574, 359, 262);
    c.fillStyle = ink;
    c.fillRect(1939, 579, 144, 14);
    label(c, 1959, 589, 'ATG // CAT(0) SPECTRAL FLAT', mint);
    const nodes = Array.from({ length: 20 }, (_, i) => [
      1758 + 71 * (i % 5) + 17 * Math.sin(a + i),
      618 + 62 * Math.floor(i / 5) + 18 * Math.cos(a + i),
    ]);
    for (const [i, p] of nodes.entries()) {
      if (i % 5) line(c, ...p, ...nodes[i - 1], mint + '5e');
      if (i >= 5) line(c, ...p, ...nodes[i - 5], mint + '72');
      if (i >= 6 && i % 5) line(c, ...p, ...nodes[i - 6], mint + '44');
      glow(c, ...p, 5, mint);
    }
  }
}

function gridWindow(c) {
  for (let x = 1688; x < 1952; x += 16) line(c, x, 329, x, 555, '#45457715', 0.65);
  for (let y = 329; y < 555; y += 16) line(c, 1688, y, 1952, y, '#45457715', 0.65);
}
