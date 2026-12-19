import { grid, generate, ungrid, rad, tau } from './grids.js';
import { arrange, contours, painted, path } from './geometry.js';
import { blank } from './model.js';

export const families = {
  rotor: '回旋',
  bloom: '花序',
  fold: '折纸',
  prism: '晶格',
  tide: '潮汐',
  loop: '环扣',
};
export const fills = { sector: '分区', alternate: '交替', band: '分层' };
const colors = {
  海岸: ['#173E74', '#148FA2', '#F89A43', '#80D7BA'],
  日落: ['#B92E44', '#FF7639', '#542D52', '#FFBC46'],
  松石: ['#07594D', '#35BA8A', '#AACD42', '#217A99'],
  极光: ['#5033AA', '#4288FB', '#EF6DA7', '#3FC6BF'],
  朱砂: ['#292C37', '#ED4B32', '#EAA834', '#698897'],
  靛蓝: ['#122D62', '#2D65E2', '#6B9DFC', '#45B8CA'],
  果园: ['#64386F', '#F36751', '#76AE33', '#EEAE31'],
};
export const tones = Object.fromEntries(Object.keys(colors).map((k) => [k, k]));
const choose = (list) => list[Math.floor(Math.random() * list.length)];
const mod = (v, n) => ((v % n) + n) % n;
const layer = (id, n, turn = 0, size = 100) => ({ ...grid(id), n, turn, size });
export function deal(previous) {
  const other = (values, key) => choose(Object.keys(values).filter((x) => x !== previous?.[key]));
  return {
    family: other(families, 'family'),
    tone: other(tones, 'tone'),
    fill: choose(Object.keys(fills)),
    handed: Math.random() < 0.5 ? 1 : -1,
    phase: Math.random() * tau,
    variant: Math.floor(Math.random() * 6),
    twist: choose([0, 15, 30, 45, 60, 75]),
    steps: choose([0, 1, 2]),
    shift: Math.floor(Math.random() * 4),
  };
}

// Each rule gives whole grid cells an arm number, a band and a position along the arm.
function layout(recipe, prefs, family) {
  const { variant, phase, handed } = recipe;
  const density = prefs.density === 'auto' ? recipe.steps : Number(prefs.density);
  const motion = prefs.motion / 100;
  const variation = 1 - prefs.order / 100;
  const wave = (i) => Math.sqrt(variation) * Math.cos(phase + i * 2.4);
  const tilt = Math.round(recipe.twist * motion + 10 * variation * Math.abs(Math.cos(phase)));
  const sector = (a, n) => Math.floor((mod(a, tau) * n) / tau);
  const layout = (grids, assign) => ({ grids, assign });
  switch (family) {
    case 'rotor': {
      const count = [4, 6, 8][density] + (variant % 2),
        rings = 5 + density + (variant % 3);
      const slices = count * 6;
      return layout([layer(23, rings), layer(22, slices / 2, tilt)], (x, y, r, a) => {
        const band = Math.floor((r * rings) / 480);
        if (band < 1 + (variant % 2) || band >= rings - 1) return;
        const spin = Math.round((band - 1) * motion * (1 + (variant % 2)));
        const k = mod(sector(a, slices) * handed + spin, slices),
          arm = Math.floor(k / 6);
        if (k % 6 >= 4 + Math.round(wave(arm)) || (band === rings - 2 && wave(arm) < -0.52)) return;
        return [arm, band, k % 6];
      });
    }
    case 'bloom': {
      const count = [4, 6, 8][density] + (variant % 3);
      const rotate = tilt % 90;
      return layout([layer(24, count, rotate), layer(22, count * 2, rotate)], (x, y, r, a) => {
        const step = tau / count,
          arm = sector(a + step / 2, count);
        const delta = (mod(a + step / 2, step) - step / 2) * handed;
        const rim = 480 * Math.cos(delta);
        const overlap = 480 * Math.cos(step - Math.abs(delta));
        const off = wave(arm);
        if (r >= rim || (r < 240 && (variant % 2 === 1 || (r < overlap && count > 6)))) return;
        if (r > 240 && r > overlap && off < -0.45) return;
        if (
          delta > 0 &&
          motion > 0.32 &&
          r >= overlap &&
          Math.abs(delta) > step * (motion > 0.72 ? 0 : 0.25)
        )
          return;
        if (r < 240 && delta < 0 && motion > 0.45) return;
        return [arm, r < 240 ? 0 : r < overlap ? 1 : 2, Math.floor(4 * (delta / step + 0.5))];
      });
    }
    case 'fold': {
      const n = 8 + 2 * density + 2 * (variant % 2),
        size = 1000 / n;
      const angle = tilt > 30 ? 45 : 0;
      return layout([layer(1, n, angle), layer(5, n, angle)], (x, y, r, a) => {
        const arm = sector(a + Math.PI / 4, 4);
        const u = Math.round(Math.cos((arm * Math.PI) / 2)),
          v = Math.round(Math.sin((arm * Math.PI) / 2));
        const depth = (x * u + y * v) / size,
          along = (handed * (y * u - x * v)) / size;
        const band = Math.floor(depth),
          end = n / 2 - (angle && n >= 10 ? 2 : 1);
        if (band < 1 || band >= end || depth + Math.abs(along) > end + 1 + Math.round(wave(arm))) return;
        const cut = Math.round(motion * (end - 1));
        if (
          (along < 0 && depth + along < cut) ||
          (along >= 0 && depth - along > 1 && band === 1 && variant % 2)
        )
          return;
        if (angle && r > 470 && depth + Math.abs(along) > Math.floor(n * 0.65)) return;
        return [arm, band, along > 0 ? 1 : 0];
      });
    }
    case 'prism': {
      const n = [9, 12, 14][density] + (variant % 2),
        rows = Math.floor(n * 0.46);
      const turn = Math.round(motion * 30 + variation * 15);
      return layout([layer(3, n, turn), layer(22, 6, turn)], (x, y, r, a) => {
        const arm = sector(a, 6),
          delta = mod(a, Math.PI / 3) - Math.PI / 6;
        const unit = (500 * Math.sqrt(3)) / n;
        const band = Math.floor((r * Math.cos(delta)) / unit);
        const side = delta * handed > 0;
        if (band >= rows || band < (variant % 3 === 1 ? 0 : 1)) return;
        if (band === rows - 1 && (wave(arm) < -0.42 || (side && motion > 0.6))) return;
        if (band === 1 && !side && motion > 0.25 && variant % 3 !== 1) return;
        return [arm, band, Number(side)];
      });
    }
    case 'tide': {
      const n = [10, 14, 18][density] + 2 * (variant % 2);
      const rotation = Math.round(motion * ((variant % 3) + 1) * 10 + variation * 10),
        inner = 420 / ((1 + Math.sqrt(5)) / 2) ** 2,
        outer = 420 - inner;
      return layout([layer(15, 3 + (variant % 3)), layer(1, n, rotation)], (x, y, r, a) => {
        const v = (y * Math.cos(rotation * rad) - x * Math.sin(rotation * rad)) * handed;
        const row = Math.floor((v * n) / 1000);
        if (r > 420 || (r < inner && variant % 3 === 2)) return;
        const sun = Math.hypot(x - inner * handed, y) < outer;
        if ((row >= 0 && row % 2 === 0 && !sun) || (row < 0 && row % 2 && sun && variant % 3 === 0)) return;
        if (row > 0 && wave(row) < -0.45 && !sun) return;
        return [row, sun ? 0 : r < outer ? 1 : 2, Number(row < 0) + 2 * Number(sun)];
      });
    }
    case 'loop': {
      const n = [10, 12, 10][density],
        step = n === 10 ? 4 : n / 2,
        size = n === 10 ? 80 : 100;
      const layers = [layer(1, n), layer(9, step, 0, size), layer(8, step, 0, size)];
      if (density === 2) layers.push(layer(22, 4));
      // Two rings at each corner of a square share the same lattice with the construction lines.
      const pitch = 2000 / n;
      return layout(layers, (x, y, r, a) => {
        const arm = sector(a, 4);
        const u = Math.abs(x) / pitch,
          v = Math.abs(y) / pitch;
        const radius = Math.hypot(u - 1, v - 1);
        if (radius >= 1 || radius < 0.5) return;
        const side = arm % 2 === 0 ? u : v,
          cross = arm % 2 === 0 ? v : u;
        const sweep = handed > 0 ? side : cross,
          other = handed > 0 ? cross : side;
        if (sweep < 1 && other < (motion > 0.5 ? 1.5 : 1) && wave(arm) < 0.5) return;
        if (density === 2 && sweep > 1 && other > 1 && sweep < other) return;
        if (sweep > 1 && other > 1 && variant % 2 === 1 && wave(arm) < -0.45) return;
        return [arm, Number(side > 1) + 2 * Number(cross > 1), Number(sweep > 1)];
      });
    }
  }
}
export function compose(recipe, prefs, custom) {
  const family = prefs.family === 'auto' ? recipe.family : prefs.family;
  const tone = prefs.tone === 'auto' ? recipe.tone : prefs.tone;
  const fill = prefs.fill === 'auto' ? recipe.fill : prefs.fill;
  const { grids, assign } = layout(recipe, prefs, family);
  const lines = grids.flatMap((g) => generate(g));
  const mesh = arrange(lines);
  const palette = tone === 'current' ? custom : colors[tone];
  const n = Math.min(prefs.count, palette.length);
  const design = blank();
  design.grids = grids;
  design.palette = Array.from({ length: n }, (_, i) => palette[(i + recipe.shift) % palette.length]);
  const cells = mesh.faces.map((f) => {
    const p = ungrid(f.sample, grids[0]),
      x = p.x - 500,
      y = p.y - 500,
      r = Math.hypot(x, y);
    const a = Math.atan2(y, x) - (family === 'rotor' ? grids[1].turn * rad : 0);
    return assign(x, y, r, a);
  });
  const keys = cells.map((cell) => {
    if (!cell) return null;
    const [arm, band, side] = cell;
    if (fill === 'alternate') return arm + side;
    if (fill === 'band') return band;
    return arm;
  });
  const groups = [...new Set(keys.filter((k) => k !== null))].sort((a, b) => a - b);
  const ids = keys.map((k, i) => {
    if (k === null) return 0;
    let group = groups.indexOf(k);
    if (groups.length < n) group += groups.length * mod(cells[i][0] + cells[i][2], n);
    return 1 + mod(group, n);
  });
  design.ink = contours(mesh, ids);
  const artwork = painted(design.ink, design);
  return {
    design,
    family,
    fill,
    tone,
    artwork,
    wires: lines.map(path).join(''),
    balance: balance(mesh, ids),
  };
}

// Judge the silhouette at icon scale, so a cluster of tiny faces cannot outweigh a large area.
function balance(mesh, ids) {
  let pixels = 0,
    x = 0,
    y = 0;
  const side = 24;
  for (let i = 0; i < side; i++)
    for (let j = 0; j < side; j++) {
      const u = (i + 0.5) / side,
        v = (j + 0.5) / side;
      const f = mesh.hit({ x: u * 1000, y: v * 1000 });
      if (!ids[f?.index]) continue;
      pixels++;
      x += u - 0.5;
      y += v - 0.5;
    }
  const coverage = pixels / (side * side);
  const bias = Math.hypot(x, y) / Math.max(1, pixels);
  return Math.max(0, 0.17 - coverage, coverage - 0.59) + Math.max(0, bias - 0.085);
}
