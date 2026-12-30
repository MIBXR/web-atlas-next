import { blend, color, paper, rgb, stoneField } from './field.js';
import { ascii, dither, halftone, knit, mosaic, pixel, pointillism } from './marks.js';
import { contours, drawing } from './lines.js';
import { facets } from './facets.js';
import { print } from './print.js';

const drawingMethods = {
  trait: drawing, 'demi-teinte': halftone, pixel, dither, ascii, courbes: contours,
  pointillisme: pointillism, mosaique: mosaic, tricot: knit,
};

function label(ctx, value, x, y, size, weight, spacing, width) {
  ctx.font = weight + ' ' + size + 'px StoneSans, Arial, sans-serif';
  ctx.letterSpacing = spacing + 'px';
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(width ? width / ctx.measureText(value).width : 1.04, 1);
  ctx.fillText(value, 0, 0);
  ctx.restore();
}

function lettering(ctx, card, ink) {
  ctx.fillStyle = '#171715';
  label(ctx, card.name, 28.6, 75.6, 58.4, 465, -2.15, card.titleWidth);
  ctx.fillStyle = color(ink);
  label(ctx, 'Encre ' + card.mineral, 30.5, 100.3, 17, 485, -.22);
  ctx.textAlign = 'right';
  label(ctx, String(card.number), 515, 49.3, 22.6, 720, -.85);
  ctx.textAlign = 'left';
  for (const [x, title, text] of [[30.5, 'Ambiance', card.mood], [193.4, 'Idéal pour', card.use], [349.8, 'Fait avec', card.method]]) {
    ctx.fillStyle = '#696761';
    label(ctx, title, x, 473.2, 14, 440, -.12);
    ctx.fillStyle = '#171715';
    label(ctx, text, x, 494, 15.6, 460, -.05);
  }
  for (let row = 0; row < 5; row++) {
    const y = 536.5 + row * 31.65;
    ctx.fillStyle = paper;
    ctx.beginPath();
    ctx.roundRect(28.2, y - 8.6, 39.5, 17.2, 9);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#141412';
    label(ctx, (row * 20 + 10) + ' %', 47.9, y + 4.2, 11.8, 570, -.17);
  }
}

export function render(canvas, card, { ink = card.ink, scale = 1, strength = 1, field = stoneField() } = {}, width = 1088) {
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(width * field.height / field.width));
  const ctx = canvas.getContext('2d');
  ctx.scale(canvas.width / field.width, canvas.height / field.height);
  const pigment = blend(rgb(paper), rgb(ink), strength);
  const paint = drawingMethods[card.id];
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, field.width, field.height);
  ctx.save();
  if (paint) paint(ctx, field, pigment, scale);
  else if (card.id === 'filaire' || card.id === 'low-poly') facets(ctx, field, pigment, scale, card.id === 'filaire');
  else print(ctx, field, pigment, scale, card.id);
  ctx.restore();
  if (field.stone) lettering(ctx, card, pigment);
  return canvas;
}

export function display(canvas, sample) {
  const width = Math.min(sample.width, Math.round(canvas.clientWidth * devicePixelRatio));
  if (!width) return;
  canvas.width = width;
  canvas.height = Math.max(1, Math.round(width * sample.height / sample.width));
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(sample, 0, 0, width, canvas.height);
}
