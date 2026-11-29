const tau = Math.PI * 2;
const columnX = 1248;
const columnWidth = 546;
const architecture = new Path2D(`
  M1395 0H1463V141C1463 173.5 1511.5 173.5 1511.5 141V0H1529V60.5H1541.5V0H1558.5V141
  C1558.5 173.5 1607.5 173.5 1607.5 141V0H1675.5V119C1675.5 183 1631.5 235.5 1571.5 251V312.5
  H1543V255.5Q1516 257 1491.5 249.5V326H1605.5V341.5H1417V326H1463V236
  C1419 211 1395 169 1395 119Z
  M1663 425A205.5 205.5 0 0 0 1329.6 585.3A205.5 205.5 0 0 0 1521.8 790.2
  V807.8H1440V825.8H1521.8V844.5C1453 846 1395 900 1395 968V1084H1457V967
  C1457 931 1513.5 931 1513.5 967V1084H1557V967C1557 931 1613.5 931 1613.5 967V1084
  H1675.5V968C1675.5 900 1620 846.5 1548.5 844.5V825.8H1630.5V807.8H1548.5V790.2
  A205.5 205.5 0 0 0 1663 746Z`);
const shell = new Path2D(`M1365.7 931V141C1365.7 40 1448 -37 1549 -37
  C1650 -37 1733 40 1733 141V931C1733 1030 1651 1112 1549 1112S1365.7 1030 1365.7 931Z`);
const outlines = new Path2D(shell);
outlines.addPath(architecture, new DOMMatrix().translate(20.2, 15.6));

const cutouts = new Path2D(architecture);
for (let i = 0; i < 2; i++) {
  const y = 97 + i * 42;
  cutouts.addPath(new Path2D(`M1565 ${y}L1715.5 ${y - 47}v21.5L1565 ${y + 21.5}Z`));
}
const mosaic = [
  '000111010001', '000101011101', '000111001011', '111000010100',
  '011010011011', '000000000000', '011100000010', '000110000111',
  '011110001111', '011111010101', '000010000110',
];
mosaic.forEach((row, y) => {
  [...row].forEach((bit, x) => {
    if (bit === '1') cutouts.rect(1403.7 + x * 5.35, 25.8 + y * 5.42, 5.2, 5.2);
  });
});

const quadrant = new Path2D(`
  M0 0H8L13.5 6 16.5 5 13.5 0H25L29.5 4.6 17.5 6 22 13.5 37.7 11.5 29.4 4.5
  75 0H103L103 2.8 115 1.2 115 0H137.5
  C137.5 33 111.8 59.5 76 59.5C52 60.5 31.4 51.4 12 35.2L0 125V80L4.8 29 0 25.3
  V13.6L5 17 7.4 14.2 13.6 20.8 15 14 21.5 13.4 13.5 6 7 6.7 6 13.4 0 7.6Z
  M125.3 0.2L115 1.8C114.2 22.2 97.2 37.8 74 37.1C57 37.5 39.1 29.5 25.4 16.4
  L41.4 40.1C51.8 45.7 63 48.2 76 47.7C104.5 47.2 125.3 27 125.3 0.2Z
  M102.6 3.1L38.4 11.6C51.8 21.8 63 26.3 77.1 25.7C91.8 25.5 101.4 15.9 102.6 3.1Z
  M6.4 17.5L5.1 28.2 12.3 35 14.2 22.4 25.4 29.8 14.2 20.4 12.3 22.3Z`);
const emblem = new Path2D();
for (const sx of [-1, 1]) {
  for (const sy of [-1, 1]) {
    emblem.addPath(quadrant, new DOMMatrix([sx, 0, 0, sy, 1521, 585]));
  }
}

const dust = [];
let seed = 1717;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
for (let i = 0; i < 860; i++) {
  const x = 1328 + random() * 390;
  const y = random() * 1080;
  const r = .6 + 2.25 * random() ** 2;
  if (((x - 1521) / 167) ** 2 + ((y - 585) / 176) ** 2 > 1) dust.push([x, y, r]);
}

function columnPlate(night) {
  const plate = document.createElement('canvas');
  plate.width = columnWidth;
  plate.height = 1080;
  const c = plate.getContext('2d');
  c.translate(-columnX, 0);
  const ink = night ? '#050d24' : '#f4fafb';
  const line = night ? '#b9c9ff' : '#111b41';
  c.save();
  c.translate(-14.5, 0);
  c.fillStyle = night ? 'rgba(19,37,70,.10)' : 'rgba(243,249,251,.64)';
  c.fill(shell);
  c.restore();
  const gradient = c.createLinearGradient(0, 0, 0, 1080);
  const colors = night
    ? ['#acb7ed','#a0b0f0','#91a5ef','#8299ee','#637bcf','#5876eb','#3a5de6','#1a40dc','#375ae6','#5270eb','#6d86ed','#889eef','#a2b3ed']
    : ['#212c4d','#374269','#1c2e69','#172a75','#263885','#1a36a2','#2043c4','#264be3','#2042c5','#1c3aa9','#1b3193','#182a73','#192653'];
  [0,120,200,260,337,400,500,585,660,740,820,920,1080].forEach((y, i) => gradient.addColorStop(y / 1080, colors[i]));
  c.fillStyle = gradient;
  c.fill(cutouts, 'evenodd');

  c.save();
  c.clip(cutouts, 'evenodd');
  c.fillStyle = ink;
  c.beginPath();
  for (const [x, y, r] of dust) {
    c.moveTo(x + r, y);
    c.arc(x, y, r, 0, tau);
  }
  c.fill();
  c.restore();
  c.lineWidth = 1.15;
  c.strokeStyle = line;
  c.stroke(outlines);
  c.save();
  c.clip(cutouts, 'evenodd');
  c.strokeStyle = ink;
  c.stroke(outlines);
  c.restore();

  c.fillStyle = ink;
  c.fill(emblem, 'evenodd');
  c.save();
  c.clip(emblem, 'evenodd');
  c.fillStyle = gradient;
  c.fill(new Path2D('M1420 529l8-4 33 42-13-5Z M1640 543l5 6-31 29-5-8Z M1601 646l7-7-43-40-4-1Z'));
  c.restore();
  c.strokeStyle = night ? '#475eaf' : '#5879bd';
  c.lineWidth = .85;
  c.stroke(new Path2D('M1366.4 879.4l38.1.9-26.5 21.8ZM1378 902.1l13.2-16 13.3-5.8'));
  c.fillStyle = night ? '#3156cf' : '#2544c5';
  c.fill(new Path2D('M1326 558l3.6 33.7 31.1 3.4-31.1 3.6-3.6 32.8-3.5-32.8-31.7-3.6 31.7-3.4Z'));
  return plate;
}

const plates = [];
function orbit(c, angle, rx, ry, position, near, far, night) {
  c.save();
  c.translate(1521, 585);
  c.rotate(angle);
  c.scale(1, ry >= 0 ? 1 : -1);
  ry = Math.abs(ry);
  c.beginPath();
  c.ellipse(0, 0, rx, ry, 0, Math.PI, tau);
  c.strokeStyle = far;
  c.lineWidth = .8;
  c.stroke();
  c.beginPath();
  c.ellipse(0, 0, rx, ry, 0, 0, Math.PI);
  c.strokeStyle = near;
  c.lineWidth = 2.25;
  c.shadowColor = '#8daeff';
  c.shadowBlur = night ? 8 : 0;
  c.stroke();
  for (let i = 0; i < 3; i++) {
    const t = position + tau * i / 3;
    const radius = 4.4 + 2.9 * Math.sin(t);
    c.beginPath();
    c.arc(rx * Math.cos(t), ry * Math.sin(t), radius, 0, tau);
    c.fillStyle = Math.sin(t) >= 0 ? near : far;
    c.fill();
  }
  c.restore();
}

function drawTracks(c, night, phase, overPillar) {
  const near = night ? '#e1ecff' : overPillar ? '#f8ffff' : '#141d42';
  const far = night ? '#8b9cce' : overPillar ? '#bdcbed' : '#929ab2';
  const t = tau * phase;
  orbit(c, (-38 + 18 * Math.sin(t)) * Math.PI / 180, 272, 84 * Math.cos(t), -t, near, far, night);
  orbit(c, (32 + 26 * Math.cos(t + .32)) * Math.PI / 180, 248, 109 * Math.sin(t + .35), t + .846, near, far, night);
  c.save();
  c.translate(1521, 585);
  c.rotate(-.627);
  c.shadowColor = '#829cff';
  const end = Math.max(0, (phase - .93) / .07);
  const advance = t / 8 + Math.PI / 20 * end * end * (3 - 2 * end);
  for (let i = 0; i < 20; i++) {
    const a = tau * i / 20 + advance;
    const depth = .5 + .5 * Math.sin(a);
    c.strokeStyle = depth < .5 ? far : near;
    c.globalAlpha = .56 + depth * .44;
    c.lineWidth = 5 + 8 * depth;
    c.shadowBlur = night ? 1 + 8 * depth : 0;
    c.beginPath();
    c.ellipse(0, 0, 300, 112, 0, a, a + .153);
    c.stroke();
  }
  c.restore();
}

export function drawColumn(ctx, night, phase) {
  const index = Number(night);
  plates[index] ??= columnPlate(night);
  ctx.drawImage(plates[index], columnX, 0);
  ctx.save();
  ctx.strokeStyle = night ? '#b6c7f5' : '#202942';
  ctx.lineWidth = 1.7;
  ctx.shadowColor = '#93b4ff';
  ctx.shadowBlur = night ? 5 : 0;
  ctx.beginPath();
  ctx.arc(1521, 585, 237, 0, tau);
  ctx.stroke();
  ctx.shadowBlur = 0;
  drawTracks(ctx, night, phase, false);
  if (!night) {
    ctx.clip(cutouts, 'evenodd');
    drawTracks(ctx, false, phase, true);
  }
  ctx.restore();
}
