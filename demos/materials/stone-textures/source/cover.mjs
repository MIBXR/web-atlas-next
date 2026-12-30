import { writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const origin = process.argv[2] ?? 'http://localhost:5173';
const browser = await chromium.launch({ channel: process.env.ATLAS_BROWSER ?? (process.platform === 'win32' ? 'msedge' : 'chrome') });
try {
  const page = await browser.newPage();
  await page.goto(new URL('/demos/materials/stone-textures/index.html', origin).href);
  const jpeg = await page.evaluate(async () => {
    const { render } = await import('./demo/render.js');
    const { cards } = await import('./demo/cards.js');
    const { paper } = await import('./demo/field.js');
    const cover = document.createElement('canvas');
    cover.width = 1600;
    cover.height = 1000;
    const ctx = cover.getContext('2d');
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, 1600, 1000);
    const plate = document.createElement('canvas');
    const order = [3, 4, 9, 13, 14, 19, 17];
    const edge = i => Math.round(36 + 1528 * i / order.length);
    order.forEach((number, i) => {
      render(plate, cards[number - 1], {}, 1632);
      ctx.save();
      ctx.beginPath();
      ctx.rect(edge(i), 0, edge(i + 1) - edge(i), 1000);
      ctx.clip();
      ctx.drawImage(plate, 0, 375, 1632, 1008, 36, 14, 1528, 944);
      ctx.restore();
    });
    return cover.toDataURL('image/jpeg', .94).split(',')[1];
  });
  await writeFile(new URL('../../../../previews/materials/stone-textures.jpg', import.meta.url), Buffer.from(jpeg, 'base64'));
} finally {
  await browser.close();
}
