import medusa from "./medusa.webp";

const { min, max, floor, round, sin, cos, PI } = Math;
export const film = new Image();
film.src = medusa;
const sample = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
sample.imageSmoothingQuality = "high";

const clamp = (v: number) => min(1, max(0, v));
const tau = 2 * PI;

// 行在伞体与口腕的色调间插值，列对应局部亮度。
const layers = 16, shades = 48;
function palette(bell: number[][], arms: number[][]) {
  return Array.from({ length: layers }, (_, layer) => {
    const stops = bell.map((rgb, i) => rgb.map((n, j) => n + (arms[i][j] - n) * (layer / (layers - 1))));
    return Array.from({ length: shades }, (_, index) => {
      const x = index / (shades - 1) * (stops.length - 1), i = min(floor(x), stops.length - 2);
      const rgb = stops[i].map((n, j) => round(n + (stops[i + 1][j] - n) * (x - i)));
      return "rgb(" + rgb.join(",") + ")";
    });
  });
}

const deep = palette(
  [[89,120,148], [124,173,207], [117,215,220], [156,249,230], [253,255,249]],
  [[94,105,166], [142,148,220], [164,166,249], [229,193,251], [255,246,246]],
);
const shallow = palette(
  [[83,106,124], [66,103,134], [37,107,143], [0,136,147], [0,152,136]],
  [[85,91,129], [82,88,133], [82,89,165], [118,86,173], [159,85,161]],
);

const aura = document.createElement("canvas");
const tile = 40;
aura.width = tile * layers;
aura.height = tile;
const glow = aura.getContext("2d")!;
for (let i = 0; i < layers; i++) {
  const t = i / (layers - 1), x = i * tile, r = tile / 2;
  const rgb = [round(58 + 105 * t), round(239 - 102 * t), round(224 + 31 * t)].join(",");
  const falloff = glow.createRadialGradient(x + r, r, 0, x + r, r, r);
  falloff.addColorStop(0, "rgba(" + rgb + ",.27)");
  falloff.addColorStop(.26, "rgba(" + rgb + ",.098)");
  falloff.addColorStop(.62, "rgba(" + rgb + ",.023)");
  falloff.addColorStop(1, "rgba(" + rgb + ",0)");
  glow.fillStyle = falloff;
  glow.fillRect(x, 0, tile, tile);
}

const maxCols = 50;
const tones = new Float32Array(maxCols * maxCols);

// 伞体每次收拢后推进，舒展期间滑行。各脉冲对应帧表中伞缘最宽的位置。
const pulses = [0, 8, 28, 48, 64, 84, 100, 120, 136, 156, 176, 192, 208, 232, 248, 264];

export function drawJelly(ctx: CanvasRenderingContext2D, w: number, h: number, p: number, visit: number, light: boolean) {
  if (!film.naturalWidth) return;
  const frame = p * 263;
  const i = pulses.findIndex(value => value > frame);
  const phase = (frame - pulses[i - 1]) / (pulses[i] - pulses[i - 1]);
  const contraction = .5 - .5 * cos(tau * phase);
  const advance = (i - 1 + phase + .21 * contraction) / (pulses.length - 1);
  const depth = visit % 3 === 1 ? 1 - advance : advance;
  const span = min(w * .7, h * 1.15);
  const width = span * (.71 + .29 * depth);
  const deltaX = min(w * .24, h * [.21, .83, .39][visit % 3]) * (visit % 2 ? 1 : -1);
  const deltaY = h * (.37 - .12 * depth);
  // 同一趟游动保持点阵行列稳定，远近变化只缩放点距。
  const cols = min(maxCols, max(30, round(span / 2.36)));
  const step = width / cols;
  const opacity = min(1, p * 8, (1 - p) * 7);
  function read(index: number) {
    sample.drawImage(film, index % 12 * 92, floor(index / 12) * 92, 92, 92, 0, 0, cols, cols);
    return sample.getImageData(0, 0, cols, cols).data;
  }
  const a = read(floor(frame)), b = read(Math.ceil(frame));
  const fraction = frame % 1;
  for (let k = 0; k < cols * cols; k++) {
    tones[k] = (a[k * 4] + (b[k * 4] - a[k * 4]) * fraction) / 255;
  }

  ctx.save();
  ctx.translate(w / 2 + deltaX * (advance - .5), h / 2 - deltaY * (advance - .5));
  ctx.rotate(Math.atan2(deltaX, deltaY));
  const colors = light ? shallow : deep;
  for (let y = 1; y < cols - 1; y++) {
    const v = (y + .5) / cols;
    const bell = clamp((.64 - v) * 6);
    for (let x = 1; x < cols - 1; x++) {
      const k = y * cols + x, tone = tones[k];
      if (tone < .065) continue;
      const u = (x + .5) / cols - .5;
      const px = u * width, py = (v - .5) * width;

      // 邻点的亮度落差勾出伞缘和口腕褶皱，收拢时伞缘聚光。
      const left = tones[k - 1], right = tones[k + 1], above = tones[k - cols], below = tones[k + cols];
      const relief = tone - (left + right + above + below) * .25;
      const edge = max(0, tone - min(left, right, above, below));
      const rim = edge * (.65 + bell * (.6 + .42 * contraction));
      const ripple = cos(41 * (v - 1.85 * u * u) + 4 * u + 1.65 * sin(12 * u + tau * p) - 14 * p);
      const ray = (.54 + .46 * bell) * max(0, ripple) ** 4;
      const sheen = .5 + .5 * cos(14 * u + 4 * v - tau * p);
      const value = clamp(1.21 * tone - .24 + relief * .93 + rim * .42 + ray * (.055 + .125 * sheen));
      const fold = sin(32 * u + 9 * v + 1.8 * sin(10 * v - tau * p));
      const hue = clamp(.19 + .81 * (1 - bell) + .32 * (1 - sheen) - .47 * value - .54 * rim + .15 * fold * bell);
      const layer = round(hue * (layers - 1));

      if (value > .53) {
        const spread = step * (1.28 + 2.5 * value);
        ctx.globalAlpha = opacity * ((value - .53) * 1.96) ** 2 * (light ? .25 : 1);
        ctx.drawImage(aura, layer * tile, 0, tile, tile, px - spread, py - spread, 2 * spread, 2 * spread);
      }
      ctx.fillStyle = colors[layer][round(value * (shades - 1))];
      ctx.globalAlpha = opacity * clamp((light ? .56 : .26) + value * .87) * clamp((tone - .065) * 3.8);
      const radius = step * (light ? .174 + .303 * value : .126 + .33 * value);
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, tau);
      ctx.fill();
      if (value > .78) {
        ctx.globalAlpha *= clamp((value - .78) * 4.2);
        ctx.fillStyle = light ? "#eefdfc" : "#fff";
        ctx.beginPath();
        ctx.arc(px - .035 * step, py - .045 * step, radius * (light ? .42 : .72), 0, tau);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}
