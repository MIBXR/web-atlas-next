import { blend, clamp, color, noise, outline, paper, rgb, shadow, shadowTone } from './field.js';

const base = rgb(paper);
const distance = phase => Math.abs(phase - Math.round(phase));
function line(phase, width, aa) {
  return Math.min(width / aa, clamp(.5 + (width * .5 - distance(phase)) / aa));
}

function grain(x, y, t, aa) {
  const grit = noise(x * 1.08, y * 1.08) * .83 + noise(x * 2.8, y * 2.8) * .17;
  return clamp(.5 + (t * .69 + .14 - grit) * 7 / (aa + .36));
}

function hatching(x, y, t, aa) {
  const wave = 1.1 * Math.sin(x / 19 + y / 15) + 1.55 * Math.sin(x / 61 - y / 25);
  const offset = wave + (noise(x / 3, y / 3) - .5) * .76;
  const gap = noise(x / 11, y / 8) - .5;
  const stroke = (phase, start, weight) => line(phase / 5.4, weight * clamp((t - start + gap * .16) * 5), aa / 5.4);
  return Math.max(stroke(.6 * x + .8 * y + offset, .073, .11 + .13 * t),
    stroke(.55 * x - .84 * y + offset, .37, .095 + .12 * t), stroke(x + offset * .64, .62, .19));
}

function engraving(x, y, t, aa, band, scale, projected) {
  const X = x * scale, Y = y * scale;
  const fold = Math.exp(-Math.pow((X - 172) / 140, 2) - Math.pow((Y - 185) / 108, 2));
  const curve = band ? 1.2 * Math.sin(x / 21 + y / 39) + 2.9 * Math.sin(x / 65 - y / 23)
    : (X - 190) * .14 + 30 * fold + 10 * Math.sin(X / 66 - Y / 99) + 1.7 * Math.sin(X / 16 + Y / 32);
  const phase = projected ? y : y + curve / scale + noise(x / 10, y / 14);
  const main = line(phase / 4.25, .05 + t * .86, aa / 4.25);
  return band ? main : Math.max(main, line((phase - x * 1.2) / 4.5, clamp((t - .82) * 3.1), aa / 3));
}

function chalk(x, y, t, aa) {
  const u = x + .62 * y, v = y - .62 * x;
  const dry = .47 * noise(u / 8, v / 1.66) + .27 * noise(u / 2, v / 1.3)
    + .18 * noise(u * 1.6, v * 1.25) + .08 * noise(u / 47, v / 4);
  const dust = clamp(.5 + ((.26 + t * .49) - dry) * 7.5 / (aa + .44));
  return dust * (.81 + .22 * noise(x, y));
}

function lino(x, y, t, aa, band, scale, projected) {
  const X = x * scale, Y = y * scale;
  const angle = noise(X / 76, Y / 92) > .51 ? .83 : -.71;
  const stripe = band || projected ? y + 2.6 * Math.sin(x / 42 + y / 31)
    : .76 * y + angle * x + 4 * Math.sin(x / 18 + y / 36) + 1.35 * Math.sin(x / 9 - y / 22);
  const cut = .37 * Math.sin(x / 11 + y / 18) * Math.cos(y / 12 - x / 36);
  const amount = t > .95 ? 1 : clamp(.09 + .93 * t + cut + .13 * (noise(x / 13, y / 9) - .5));
  return line(stripe / 5.8, amount, aa / 5.8) * (.89 + .13 * noise(x * 1.3, y * 1.3));
}

const marks = { grain, hachures: hatching, gravure: engraving, craie: chalk, linogravure: lino };

function layers(id, ink) {
  if (id === 'aquarelle') {
    return [[171,218,212], [107,193,188], [48,160,162], [12,121,140], [1,69,92]]
      .map(row => row.map((v, i) => v + ink[i] - [18,135,144][i]));
  }
  const values = id === 'papier-decoupe' ? [.09, .28, .45, .69, .96] : [.1, .3, .5, .7, .9];
  const palette = values.map(t => blend(base, ink, t));
  if (id === 'papier-decoupe') palette[4] = ink.map(v => v * .82);
  return palette;
}

function step(t) {
  return Math.min(4, Math.floor(t * 5));
}

export function print(ctx, field, ink, scale, id) {
  const { width, height } = ctx.canvas;
  const pixels = ctx.createImageData(width, height), data = pixels.data;
  const size = field.width / width, aa = size / scale;
  const wash = id === 'aquarelle', cut = id === 'papier-decoupe';
  const flat = id === 'aplat', cel = id === 'cel-shading', carved = id === 'linogravure';
  const palette = layers(id, ink), mark = marks[id];
  const mid = blend(base, ink, .62), shade = blend(base, ink, .97), cast = blend(base, ink, .22);
  const wetPalette = palette.map(c => [c[0] + 3, c[1] + 14, c[2] - 21]);
  const { stone, band } = field;
  const { at } = stone && (cel || cut || wash) ? field.relief : field;
  const depth = 3.1 * scale;
  for (let row = 0, offset = 0; row < height; row++) {
    const y = (row + .5) * size, swatch = band(y);
    for (let col = 0; col < width; col++, offset += 4) {
      let x = (col + .5) * size, py = y;
      if (wash) {
        const u = x / scale, v = y / scale;
        x += (noise(u / 24, v / 13) - .5) * 11 + (noise(u / 4, v / 7) - .5) * 4;
        py += (noise(u / 12, v / 28) - .5) * 9 + (noise(u / 3, v / 4) - .5) * 3 + noise(u, v);
        x = clamp(x / field.width) * (field.width - .001);
        py = clamp(py / field.height) * (field.height - .001);
      }
      let t = at(x, py);
      const projected = stone && t === shadowTone;
      let paint = ink, amount = 1, texture = 0, wetness = 0;
      if (t < 0) {
        if (carved && stone && y > 116 && y < 454 && noise(x / 28, y / 19) > .65
          && (at(x + 38, y) >= 0 || at(x - 36, y) >= 0 || at(x, y + 33) >= 0 || at(x, y - 24) >= 0)) {
          amount = line((y + .27 * x + Math.sin(x / 13)) / (6 * scale), .35, aa / 6);
        } else if (cut && !swatch && at(x - depth, y - depth) >= 0) {
          paint = [0, 0, 0];
          amount = .17;
        } else {
          paint = base;
        }
      } else if (mark) {
        amount = mark(x / scale, py / scale, t, aa, swatch, scale, projected);
      } else if (flat) {
        amount = swatch ? t : stone ? 0 : t > .43 * scale ? 1 : 0;
      } else if (cel) {
        if (swatch) paint = palette[step(t)];
        else if (projected) paint = cast;
        else {
          t += (scale - 1) * .37;
          paint = t < .29 ? palette[1] : t < .72 ? mid : shade;
        }
      } else if (wash) {
        const index = step(t);
        paint = palette[index];
        const wet = .5 * (noise(x / 29, y / 27) - .5) + noise(x / 3.5, y / 4) - .5;
        texture = wet * 16 + (noise(x * 2.1, y * 2.1) - .5) * 20;
        if (step(at(x - 1.8, py + 1.4)) !== index) texture -= 8;
        if (!swatch) wetness = clamp((x - 150) / 180) * clamp((t - .42) * 5);
      } else if (cut) {
        const index = swatch ? step(t) : t < .24 ? 1 : t < .4 ? 2 : t < .73 ? 3 : 4;
        paint = projected ? cast : palette[index];
        texture = (noise(x * 1.25, y * 1.25) - .5) * 10 + (noise(x / 5, y / 3) - .5) * 5;
        if (!swatch) {
          for (let k = 1; k <= 5; k++) {
            const d = depth * k / 3;
            if (at(x - d, y - d) > t + .18) texture -= 10;
          }
        }
      }
      for (let k = 0; k < 3; k++) {
        const wetTint = wetness ? (wetPalette[step(t)][k] - paint[k]) * wetness : 0;
        data[offset + k] = base[k] + (paint[k] - base[k]) * amount + texture + wetTint;
      }
      data[offset + 3] = 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  if (!stone) return;
  if (flat) {
    ctx.fillStyle = color(blend(base, ink, .27 * scale));
    ctx.fill(shadow);
    ctx.fillStyle = color(ink);
    ctx.fill(outline);
  } else if (id === 'craie' || id === 'hachures' || id === 'gravure' || carved) {
    ctx.strokeStyle = color(ink);
    ctx.lineJoin = 'round';
    ctx.lineWidth = id === 'craie' ? 4.4 : 1.15;
    ctx.stroke(outline);
  }
}
