import medusa from "./medusa.webp";

const { min, max, floor, round } = Math;
export const film = new Image();
film.src = medusa;
const sample = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
sample.imageSmoothingQuality = "high";

const aura = document.createElement("canvas");
aura.width = aura.height = 40;
const glow = aura.getContext("2d")!;
const falloff = glow.createRadialGradient(20, 20, 0, 20, 20, 20);
falloff.addColorStop(0, "rgba(192,255,245,.24)");
falloff.addColorStop(.28, "rgba(120,235,225,.085)");
falloff.addColorStop(1, "rgba(101,222,216,0)");
glow.fillStyle = falloff;
glow.fillRect(0, 0, 40, 40);

// 伞体每次收拢后推进，舒展期间滑行。各脉冲对应帧表中伞缘最宽的位置。
const pulses = [0, 8, 28, 48, 64, 84, 100, 120, 136, 156, 176, 192, 208, 232, 248, 264];

export function drawJelly(ctx: CanvasRenderingContext2D, w: number, h: number, p: number, visit: number, light: boolean) {
  if (!film.naturalWidth) return;
  const frame = p * 263;
  const i = pulses.findIndex(value => value > frame);
  const phase = (frame - pulses[i - 1]) / (pulses[i] - pulses[i - 1]);
  const advance = (i - 1 + phase - .105 * Math.cos(2 * Math.PI * phase) + .105) / (pulses.length - 1);
  const depth = visit % 3 === 1 ? 1 - advance : advance;
  const width = min(w * .7, h * 1.15) * (.71 + .29 * depth);
  const deltaX = min(w * .24, h * [ .21, .83, .39 ][visit % 3]) * (visit % 2 ? 1 : -1);
  const deltaY = h * (.37 - .12 * depth);
  const cols = min(50, max(30, round(width / 2.12)));
  const step = width / cols;
  const opacity = min(1, p * 8, (1 - p) * 7);
  function read(index: number) {
    sample.drawImage(film, index % 12 * 92, floor(index / 12) * 92, 92, 92, 0, 0, cols, cols);
    return sample.getImageData(0, 0, cols, cols).data;
  }
  const a = read(floor(frame)), b = read(Math.ceil(frame));
  const fraction = frame % 1;
  ctx.save();
  ctx.translate(w / 2 + deltaX * (advance - .5), h / 2 - deltaY * (advance - .5));
  ctx.rotate(Math.atan2(deltaX, deltaY));
  const ice = light ? "#193e43" : "#d8f7f1", pearl = light ? "#152022" : "#fffef4";
  for (let y = 0; y < cols; y++) {
    for (let x = 0; x < cols; x++) {
      const index = (y * cols + x) * 4;
      const tone = (a[index] + (b[index] - a[index]) * fraction) / 255;
      if (tone < .065) continue;
      const px = (x + .5 - cols / 2) * step, py = (y + .5 - cols / 2) * step;
      if (!light && tone > .42) {
        const spread = step * (1.5 + 1.45 * tone);
        ctx.globalAlpha = opacity * (tone - .42) * 1.4;
        ctx.drawImage(aura, px - spread, py - spread, 2 * spread, 2 * spread);
      }
      ctx.fillStyle = tone > .73 ? pearl : ice;
      ctx.globalAlpha = opacity * (.21 + .79 * tone);
      const r = step * (.12 + .33 * tone);
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
