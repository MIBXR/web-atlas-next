import { tau, mint, white, lilac, ink, line, circle, grid, glow, label, clamp, randomizer } from './draw.js';

function panel(c, x, y, w, h, light = false) {
  c.save();
  c.shadowColor = '#08092155';
  c.shadowOffsetX = 7;
  c.shadowOffsetY = 10;
  c.shadowBlur = 22;
  c.fillStyle = light ? '#f6f9fe' : ink;
  c.fillRect(x, y, w, h);
  c.restore();
  grid(c, x, y, w, h, light ? 16 : 21.3, light ? '#5167951a' : '#8994c91a');
  c.strokeStyle = light ? '#242440' : '#a9b3df';
  c.lineWidth = 1;
  c.strokeRect(x, y, w, h);
}

function box(c, x, y, w, h, color) {
  c.strokeStyle = color;
  c.lineWidth = 0.7;
  c.strokeRect(x, y, w, h);
}

const violet = '#5246d8',
  sea = '#097d74';
const oval = 'M168 324 C168 232 205 177 267 190 C311 200 383 271 391 315 C402 357 321 445 270 456 C213 468 168 408 168 324Z';
const trace = document.createElementNS('http://www.w3.org/2000/svg', 'path');
trace.setAttribute('d', oval);
const length = trace.getTotalLength();

function curve(c) {
  panel(c, 98, 115, 692, 395, true);
  label(c, 113, 134, 'FIG. 01 // E/ℚ [5077.a1] : y² + y = x³ − 7x + 6  (r = 3)', ink);
  label(c, 635, 134, 'CHORD–TANGENT & Reg_E = 0.41714', violet);
  box(c, 133, 159, 395, 317, ink + '44');
  box(c, 548, 159, 217, 317, ink + '44');
  line(c, 133, 305, 528, 305, ink + '65', 0.8);
  line(c, 334, 159, 334, 476, ink + '65', 0.8);
  line(c, 254, 178, 474, 326, sea + '99', 1.4);
  c.setLineDash([3, 2]);
  line(c, 279, 194, 279, 457, sea + 'aa');
  line(c, 133, 323, 528, 323, violet + '55');
  c.setLineDash([]);
  c.strokeStyle = ink;
  c.lineWidth = 2;
  c.stroke(new Path2D(oval + ' M517 156 C414 359 414 282 517 490'));
  for (const [x, y, name] of [
    [279, 194, 'R(−1,3)'],
    [334, 230, 'P₃(0,2)'],
    [443, 305, 'P₂(2,0)'],
    [168, 305, '−(P₁+P₂)(−3,0)'],
    [168, 342, 'P₁+P₂(−3,−1)'],
    [388, 305, 'P₁(1,0)'],
    [279, 453, 'P₂+P₃(−1,−4)'],
  ]) {
    circle(c, x, y, 2.5, ink, 0);
    circle(c, x, y, 1.4, '#59b3aa', 0);
    label(c, x + (x === 388 ? -37 : y === 453 ? -65 : 6), y + (y === 342 ? 9 : -7), name, ink, 7);
  }
  label(c, 143, 468, 'E(ℚ) ≅ ℤ³    ·   GEN: P₁(1,0), P₂(2,0), P₃(0,2)', ink, 7);
  label(c, 558, 173, 'NÉRON–TATE HEIGHT', ink);
  label(c, 558, 441, 'ĥ : E(ℚ) ⊗ ℝ → ℝ≥0', ink);
  label(c, 558, 455, 'Reg_E = det⟨Pᵢ, Pⱼ⟩_NT', violet);
  label(c, 585, 467, '= 0.41714356', sea);
}

function construction(c, t) {
  const second = t >= 3,
    s = t % 3,
    k = clamp(s / 1.53),
    color = second ? sea : violet;
  const [x, y, u, v] = second ? [254, 178, 474, 326] : [149, 305, 480, 305];
  line(c, x, y, x + k * (u - x), y + k * (v - y), color, 3);
  const px = second ? 279 : 168,
    py = second ? 454 : 342;
  const from = second ? 194 : 305;
  if (s > 1.5) line(c, px, from, px, from + clamp((s - 1.5) / 0.86) * (py - from), color, 3);
  if (s > 2.36) circle(c, px, py, 4 + 16 * (s - 2.36), color, 2.5);
  const p = trace.getPointAtLength((length * t) / 6);
  circle(c, p.x, p.y, 4, ink, 0);
  circle(c, p.x, p.y, 3.3, '#8370ff', 0);
  const a = (t * tau) / 6 + 0.23,
    b = 0.41 + 0.39 * Math.sin(a);
  const project = (x, y, z) => [
    657 + 72 * (x * Math.cos(a) + y * Math.sin(a)),
    302 + 72 * ((x * Math.sin(a) - y * Math.cos(a)) * Math.sin(b) - z * Math.cos(b)),
  ];
  for (let i = 0; i < 8; i++) {
    c.beginPath();
    for (let j = 0; j <= 48; j++) {
      const angle = (j * tau) / 48;
      c.lineTo(
        ...project(
          Math.cos(angle) * Math.cos((i * Math.PI) / 8),
          Math.cos(angle) * Math.sin((i * Math.PI) / 8),
          0.51 * Math.sin(angle),
        ),
      );
    }
    c.strokeStyle = '#8e91bfd0';
    c.lineWidth = 1.6;
    c.stroke();
  }
  for (const z of [-0.32, 0, 0.32]) {
    c.beginPath();
    for (let j = 0; j <= 48; j++) {
      const angle = (j * tau) / 48,
        r = z === 0 ? 1 : 0.79;
      c.lineTo(...project(r * Math.cos(angle), r * Math.sin(angle), z));
    }
    c.stroke();
  }
  const nodes = Array.from({ length: 8 }, (_, i) => project((i & 1) * 0.86, ((i >> 1) & 1) * 0.74, (i >> 2) * 0.65));
  for (let i = 0; i < 7; i++)
    for (const axis of [1, 2, 4]) {
      if (i & axis) continue;
      line(c, ...nodes[i], ...nodes[i + axis], i ? '#507e79a6' : ink, i ? 1.2 : 3);
      if (i === 0) {
        const [u, v] = nodes[axis];
        circle(c, u, v, 2.4, sea, 0);
        label(c, u + (u > 657 ? 6 : -30), v - 5, 'δₕ(P' + (1 + Math.log2(axis)) + ')', ink, 7);
      }
    }
}

const steps = [
  [174, 577, 167, 'E(ℚ) ⊗ ℚₚ / ℤₚ', 'Mordell–Weil rank r_alg'],
  [385, 577, 171, 'Sel_{p∞}(E / ℚ)', 'corank = r_alg + corank Ш'],
  [598, 577, 163, 'Ш(E / ℚ)[p∞]', 'Tate–Shafarevich p-div'],
  [174, 667, 181, 'X(Γ_E)∈CAT(0) Flat κ=0', 'Family 379 spectral rigidity'],
  [402, 667, 171, 'corank_p Ш = 0 ⇒ #Ш < ∞', 'finiteness of Sha group'],
  [616, 667, 191, 'r_alg = ord_{s=1} L(E,s)', 'Family 386 rank theorem'],
];

const series = [
  [833, 819, 810, 793, 786, 790, 786, 773, 766, 760],
  [839, 836, 829, 830, 820, 809, 811, 805, 800, 795],
  [846, 845, 842, 838, 839, 842, 837, 835, 831, 825],
  [913, 912, 915, 918, 912, 914, 904, 905, 902, 913],
].map((samples, i) => {
  const rand = randomizer(100 + i);
  return Array.from({ length: 235 }, (_, j) => {
    const f = j / 26,
      k = Math.floor(f);
    const y = samples[k] + ((samples[k + 1] ?? samples[k]) - samples[k]) * (f - k);
    return [201 + (494 * j) / 234, y + (Math.sin(j * 0.22) * j) / 92 + (rand() - 0.5) * j * j * 0.000115];
  });
});

function flow(c) {
  panel(c, 111, 534, 719, 417);
  label(c, 128, 552, 'FIG. 02 // SELMER–ША ADELIC TENSOR DESCENT & EDSAC PRODUCT');
  line(c, 145, 595, 790, 595, white);
  line(c, 174, 686, 806, 686, mint);
  for (const [i, [x, y, w, name, caption]] of steps.entries()) {
    c.fillStyle = i < 3 ? '#0d112a' : '#091e30';
    c.fillRect(x, y, w, 38);
    box(c, x, y, w, 38, i < 3 ? lilac : mint);
    label(c, x + 7, y + 15, name, '#eef8ff', 9);
    label(c, x + 7, y + 29, caption, white);
    c.fillStyle = i < 3 ? white : mint;
    c.fill(new Path2D('M' + (x - 3) + ' ' + (y + 19) + 'l-7 -4v8Z'));
  }
  for (const [x, str] of [
    [256, 'T_A Adelic Lift (Weil_ℚ)'],
    [469, 'm(conv S) Spectral Price'],
    [679, 'Height Clamp ⇒ div = 0'],
  ]) {
    const col = x === 256 ? lilac : mint;
    line(c, x, 616, x, 663, col);
    c.fillStyle = col;
    c.fill(new Path2D('M' + x + ' 665l-4 -7h8Z'));
    label(c, x + 5, 643, str, col);
  }
  for (const [x, s] of [
    [133, '0'],
    [357, 'κₚ'],
    [569, 'res'],
    [797, '0'],
    [369, 'ATG'],
    [583, 'X₊(N)'],
  ])
    label(c, x, x === 133 || x === 797 ? 598 : x === 369 || x === 583 ? 680 : 589, s, x === 369 || x === 583 ? mint : white);
  label(c, 159, 740, 'log Π_p ≤ X ( #E(𝔽_p) / p )  vs.  log log X    (PRIMES p ≤ 2600 · EXACT POINT COUNTS)');
  line(c, 156, 750, 156, 918, white + 'aa');
  line(c, 156, 918, 703, 918, white + 'aa');
  label(c, 713, 939, '#Ш(E/ℚ) < ∞  ·  Q.E.D.', mint);
  for (const [i, points] of series.entries()) {
    const color = [mint, lilac, white + 'bc', white + '80'][i];
    c.beginPath();
    for (const point of points) c.lineTo(...point);
    c.strokeStyle = color;
    c.lineWidth = i === 0 ? 1.6 : 1;
    c.stroke();
    const [x, y] = points.at(-1);
    circle(c, x, y, 2, color, 0);
    label(c, 710, y + 2, 'r = ' + (3 - i) + ' [' + ['5077.a1', '389.a1', '37.a1', '571.a1, #Ш=4'][i] + ']', color);
  }
}

function scan(c, t) {
  const k = Math.floor(t * 2) % 6;
  c.save();
  for (const i of [k, (k + 5) % 6]) {
    const [x, y, w] = steps[i];
    c.lineWidth = i === k ? 9 : 6;
    c.strokeStyle = (i < 3 ? lilac : mint) + '29';
    c.strokeRect(x, y, w, 38);
    c.lineWidth = i === k ? 2.6 : 1.5;
    c.strokeStyle = i === k ? '#eef5ff' : mint;
    c.strokeRect(x, y, w, 38);
  }
  const x = 174 + t * 86;
  line(c, x, 749, x, 918, mint + '73');
  for (const points of series) {
    const start = Math.floor(234 * (1 - (1 - t / 6) ** 3));
    c.beginPath();
    for (let i = start; i < Math.min(235, start + 18); i++) c.lineTo(...points[i]);
    c.strokeStyle = '#d8deff33';
    c.lineWidth = 7;
    c.stroke();
    c.strokeStyle = '#e8fbff';
    c.lineWidth = 2;
    c.stroke();
  }
  c.restore();
}

function saddle(c) {
  panel(c, 2081, 124, 612, 599);
  label(c, 2097, 142, 'FIG. 03 // HASSE–WEIL Λ(E, s) SIX–FOLD SADDLE AT s = 1', white, 9);
  label(c, 2506, 142, 'ord_{s=1} L = 3  ·  L⁽³⁾(1)/6 = 1.73185', lilac);
  label(c, 2121, 175, 'Re(s) = 1', mint, 9);
  label(c, 2121, 189, 'Λ(E, 2−s) = −Λ(E, s)');
  label(c, 2121, 202, 'Re Λ(1 + ρeⁱ⁽³θ⁾) ~ c·ρ³ cos(3θ)');
  label(c, 2121, 445, '6–SECTOR HARMONIC SADDLE · N = 5077');
  line(c, 2117, 304, 2671, 304, white + '4d');
  line(c, 2394, 145, 2394, 461, mint + '55');
  c.save();
  c.translate(2394, 304);
  for (const r of [50, 95, 138]) circle(c, 0, 0, r, lilac + '40', 0.75);
  for (let i = 0; i < 120; i++) {
    c.rotate(tau / 120);
    line(c, 128 + (i % 20 ? 5 : 0), 0, 137, 0, i % 20 ? white + '66' : lilac + 'cb', i % 20 ? 0.8 : 3);
  }
  for (let i = 0; i < 6; i++) {
    c.rotate(tau / 6);
    line(c, 0, 0, -75, -102, lilac + '92');
    line(c, 0, 0, 0, -131, mint, 3.8);
    for (let j = 0; j < 6; j++) {
      c.beginPath();
      c.moveTo(-1 - j * 0.93, -131);
      c.bezierCurveTo(-2 - j * 1.6, -16 - j * 9, -15 - j * 7, -9 - j * 5, -113 + j * 0.5, -65 - j * 0.86);
      c.strokeStyle = [mint, lilac, '#9b8de8', '#aaaef0', '#c9caff', white][j] + 'ce';
      c.lineWidth = 1.35;
      c.stroke();
    }
  }
  c.restore();
  line(c, 2118, 469, 2670, 469, white + '37');
  label(c, 2134, 490, 'REAL ANALYTIC L(E, s) TAYLOR ORDER AT CENTER s = 1   ζs ∈ [0.36, 1.64]');
  box(c, 2134, 501, 533, 190, white + '42');
  line(c, 2134, 627, 2667, 627, white + '66');
  c.setLineDash([2, 3]);
  line(c, 2400, 501, 2400, 691, mint);
  c.setLineDash([]);
  for (const [i, d] of [
    'M2134 674C2258 606 2311 639 2667 621',
    'M2134 612Q2393 639 2667 617',
    'M2134 631L2667 619',
    null,
  ].entries()) {
    const col = [mint, lilac, white, '#8091af'][i];
    if (d) {
      c.strokeStyle = col;
      c.lineWidth = i === 0 ? 1.8 : 1;
      c.stroke(new Path2D(d));
    }
    line(c, 2144, 511 + 12 * i, 2159, 511 + 12 * i, col, 1.5);
    label(
      c,
      2164,
      514 + 12 * i,
      [
        'r = 3 : ord = 3 cubic flat [5077.a1]',
        'r = 2 : ord = 2 parabolic  [389.a1]',
        'r = 1 : ord = 1 linear     [37.a1]',
        'r = 0 : L(1) > 0 (#Ш = 4)  [571.a1]',
      ][i],
      col,
    );
  }
  circle(c, 2400, 627, 3, mint, 1.8);
  label(c, 2409, 682, 's = 1  (L = L′ = L″ = 0,  L⁽³⁾/3! = Ω_E·Reg_E)', mint);
}

function rays(c, t) {
  c.save();
  c.translate(2394, 304);
  glow(c, 0, 0, 41, '#52fff58f');
  for (let i = 0; i < 6; i++) {
    c.rotate(tau / 6);
    for (let j = 0; j < 3; j++) {
      const u = (t / 3 + j / 3 + 0.18) % 1;
      const point = (v) => {
        const q = 1 - v;
        return [
          -4 * q ** 3 - 21 * q * q * v - 108 * q * v * v - 111 * v ** 3,
          -131 * q ** 3 - 129 * q * q * v - 72 * q * v * v - 68 * v ** 3,
        ];
      };
      glow(c, ...point(u), 8, (j ? lilac : mint) + '94');
      line(c, ...point(u), ...point(Math.min(u + 0.075, 1)), j ? '#e5e6ff' : '#aaffff', 3);
      circle(c, ...point(u), 2, white, 0);
    }
  }
  c.restore();
  const d = 264 * (1 - t / 6) ** 5;
  for (const x of [2400 - d, 2400 + d]) glow(c, x, 627, 7, '#b8ffffef');
}

export function chartPaper(c) {
  curve(c);
  flow(c);
  saddle(c);
}

export function animateCharts(c, t) {
  construction(c, t);
  scan(c, t);
  rays(c, t);
}
