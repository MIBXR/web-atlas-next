const TAU = Math.PI * 2;
const fields = [];

export function sequence(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function glint(ctx, x, y, width, height, strength) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= strength;
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, height * 1.3);
  glow.addColorStop(0, 'rgba(234,243,255,.95)');
  glow.addColorStop(.13, 'rgba(212,229,255,.72)');
  glow.addColorStop(.4, 'rgba(150,186,255,.27)');
  glow.addColorStop(1, 'rgba(118,150,255,0)');
  const r = height * 1.3;
  ctx.fillStyle = glow;
  ctx.fillRect(-r, -r, r * 2, r * 2);
  ctx.scale(width, height);
  ctx.fillStyle = '#f8fbff';
  ctx.fill(new Path2D('M0 -1 Q.045 -.16 .12 -.09 L1 0 Q.21 .04 .11 .1 L0 1 Q-.04 .18 -.12 .09 L-1 0 Q-.2 -.036 -.11 -.09Z'));
  ctx.restore();
}

const chart = new Path2D(
  'M293 123l7-4 10 2m-10-12v23 M57 763l8-4m-5-5 1 12 ' +
  'M812 261l8-2 13 2-13 1-1 12-1-12ZM819 246l1 12 ' +
  'M1231 417l12-7 9 16-19 7z M1263 659l13-17 36-18-30 49z M1276 642l6 31 ' +
  'M1130 776l70-72 32 82 M1357 880l47 1-26 19z M1378 900l13-14 ' +
  'M972 900l7-2 14 1m-15-13 1 27 M694 89l32 19-19 38-25-36z M706 146l7-38'
);

function makeField(night) {
  const surface = new OffscreenCanvas(1920, 1080);
  const ctx = surface.getContext('2d');
  const random = sequence(9151);
  const base = ctx.createLinearGradient(0, 0, 0, 1080);
  base.addColorStop(0, night ? '#030b1d' : '#f8fbfc');
  base.addColorStop(.48, night ? '#030c1e' : '#f7fbfc');
  base.addColorStop(.76, night ? '#040e27' : '#f2f6fd');
  base.addColorStop(1, night ? '#051337' : '#dbe6fa');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 1920, 1080);
  const wash = ctx.createRadialGradient(1490, 48, 30, 1490, 48, 1060);
  wash.addColorStop(0, night ? 'rgba(10,30,68,.12)' : 'rgba(206,223,242,.19)');
  wash.addColorStop(1, 'rgba(88,129,200,0)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, 1920, 1080);
  ctx.beginPath();
  for (let x = 80.5; x < 1920; x += 112) {
    ctx.moveTo(x, 0); ctx.lineTo(x, 1080);
  }
  for (let y = 42.5; y < 1080; y += 108) {
    ctx.moveTo(0, y); ctx.lineTo(1920, y);
  }
  ctx.strokeStyle = night ? 'rgba(69,100,159,.05)' : 'rgba(126,148,182,.043)';
  ctx.lineWidth = .6;
  ctx.stroke();
  ctx.strokeStyle = night ? 'rgba(111,136,255,.5)' : 'rgba(47,82,192,.65)';
  ctx.lineWidth = .85;
  ctx.stroke(chart);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 1351, 1080);
  ctx.clip();
  const horizon = new Path2D('M-10 941Q657 722 1364 871');
  ctx.lineWidth = 12;
  ctx.strokeStyle = night ? 'rgba(42,68,205,.08)' : 'rgba(76,112,236,.08)';
  ctx.stroke(horizon);
  ctx.lineWidth = 3.3;
  ctx.strokeStyle = night ? '#244bdd' : '#3b5bd7';
  ctx.stroke(horizon);
  ctx.lineWidth = .65;
  ctx.setLineDash([16, 17, 7, 31]);
  ctx.strokeStyle = night ? 'rgba(134,155,205,.16)' : 'rgba(49,73,130,.29)';
  ctx.stroke(new Path2D('M-30 503Q661 712 1260 332 M2 566L485 563 M-10 141L822 81 M85 722L415 397 M570 0L747 342 M835 194Q1280 320 1330 490'));
  ctx.restore();
  for (let i = 0; i < 1730; i++) {
    const x = random() * 1920, y = random() * 1080;
    const size = .4 + random() * .8;
    const dust = random();
    ctx.globalAlpha = .025 + dust * .08 + (dust > .94 ? .21 : 0);
    ctx.fillStyle = night ? '#9cadde' : '#657ba1';
    ctx.fillRect(x, y, size, size);
  }
  ctx.globalAlpha = 1;
  return surface;
}

const starPositions = [
  [59,233,4], [72,94,4], [233,68,4], [252,275,3], [300,120,5],
  [60,760,4], [80,682,4], [197,893,5], [261,654,2], [369,620,4],
  [530,117,5], [587,1023,4], [584,882,2], [651,187,4], [668,198,5],
  [764,48,3], [816,260,3], [892,294,3], [889,1008,3], [964,353,4],
  [1021,630,5], [1053,967,4], [1106,837,3], [1114,330,6], [1147,865,3],
  [1156,352,5], [1164,454,4], [1192,422,4], [1208,806,3], [1226,168,5],
  [1269,1038,4], [1268,436,3], [1306,336,4], [1364,990,4], [1576,877,6]
];

export function drawBg(ctx, night, phase) {
  const index = Number(night);
  fields[index] ??= makeField(night);
  ctx.drawImage(fields[index], 0, 0);
  const angle = phase * TAU;
  for (const [i, [x, y, size]] of starPositions.entries()) {
    const pulse = .5 + .5 * Math.sin(angle + i * 2.32);
    glint(ctx, x, y, size, size * 1.25, (night ? .5 : .32) + pulse * .42);
  }
}
