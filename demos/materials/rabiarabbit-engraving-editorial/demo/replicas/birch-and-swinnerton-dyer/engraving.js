import { clamp } from './draw.js';

// 两幅版画共用人物局部的明暗和轮廓，预留发梢摆动时移入窗口的区域。
export const plates = {
  silverpoint: [1687, 328, 265, 228],
  woodcut: [1727, 574, 359, 262],
};
export const crop = [768, 224, 512, 704];

function generatePrints(image) {
  const [left, top, w, h] = crop;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h * 2;
  const c = canvas.getContext('2d', { willReadFrequently: true });
  c.drawImage(image, -left, -top, 1296, 1024);
  const source = c.getImageData(0, 0, w, h).data;
  const sheet = c.createImageData(w, h * 2);
  const pixels = sheet.data;
  const lum = new Float32Array(w * h);
  for (let i = 0; i < lum.length; i++) {
    const j = i * 4;
    const density = 1 - (source[j] * 0.26 + source[j + 1] * 0.62 + source[j + 2] * 0.12) / 255;
    lum[i] = (density * source[j + 3]) / 255;
  }

  for (let y = 2; y < h - 2; y++)
    for (let x = 2; x < w - 2; x++) {
      const i = y * w + x,
        j = 4 * i,
        k = j + w * h * 4;
      const tone = lum[i];
      const dx = lum[i + 1] - lum[i - 1],
        dy = lum[i + w] - lum[i - w];
      const ridge = 4 * tone - lum[i - 2] - lum[i + 2] - lum[i - 2 * w] - lum[i + 2 * w];
      const edge = Math.sqrt(dx * dx + dy * dy);
      const bend = 2.8 * Math.sin((x + y * 0.2) / 43) + 5 * tone;
      const hatch = clamp(1.35 - Math.abs(((x + y + bend) % 6) - 3));
      const cross = clamp(1.3 - Math.abs(((x - y + 2 * bend + 1024) % 8) - 4));

      const nib = clamp(4.6 * edge + 1.7 * ridge - 0.21);
      const stipple = hatch * clamp(3 * tone - 0.54) + cross * clamp(4 * tone - 1.34);
      const ink = clamp(nib + stipple * 0.85);
      pixels[j] = 247 - 237 * ink;
      pixels[j + 1] = 249 - 234 * ink;
      pixels[j + 2] = 255 - 224 * ink;
      pixels[j + 3] = 255;

      const cut = clamp(edge * 7.5 + ridge * 1.3 - 0.31);
      const lines = hatch * 0.13 + cross * 0.23;
      pixels[k] = 12 + 218 * cut + 85 * lines;
      pixels[k + 1] = 24 + 216 * cut + 108 * lines;
      pixels[k + 2] = 52 + 201 * cut + 130 * lines;
      pixels[k + 3] = 255;
    }
  c.putImageData(sheet, 0, 0);
  return canvas;
}

function eyelids() {
  const tile = document.createElement('canvas');
  tile.width = 180;
  tile.height = 80;
  const c = tile.getContext('2d');
  for (const [x, y, angle, w] of [
    [40, 40, 0.32, 46],
    [124, 56, 0.15, 56],
  ]) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(w / 50, 1);
    const skin = c.createLinearGradient(0, -14, 0, 11);
    skin.addColorStop(0, '#daa3a6');
    skin.addColorStop(0.6, '#f5c7c6');
    skin.addColorStop(1, '#f6ceca');
    c.fillStyle = skin;
    c.fill(new Path2D('M-26 -8 Q-10 -18 24 -10 L26 5 Q-2 16 -25 6Z'));
    c.fillStyle = '#714048';
    c.fill(new Path2D('M-26 1 Q-7 9 25 1 Q0 15 -26 1'));
    c.strokeStyle = '#94525f';
    c.lineWidth = 0.9;
    for (let k = -18; k < 24; k += 6) {
      const y = 6 - (k * k) / 115;
      c.beginPath();
      c.moveTo(k, y);
      c.lineTo(k + k * 0.14, y + 3);
      c.stroke();
    }
    c.restore();
  }
  return tile;
}

export function prepare(image) {
  return { character: image, prints: generatePrints(image), lids: eyelids() };
}
