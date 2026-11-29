(() => {
  const tau = Math.PI * 2;

  function surface(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas.getContext('2d');
  }

  function line(ctx, x1, y1, x2, y2, color, width = 1) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function arc(ctx, x, y, radius, start, end, color, width = 1) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.arc(x, y, radius, start, end);
    ctx.stroke();
  }

  function star(ctx, x, y, width, height, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - width, y);
    ctx.lineTo(x - 1.25, y - 1.25);
    ctx.lineTo(x, y - height);
    ctx.lineTo(x + 1.25, y - 1.25);
    ctx.lineTo(x + width, y);
    ctx.lineTo(x + 1.25, y + 1.25);
    ctx.lineTo(x, y + height);
    ctx.lineTo(x - 1.25, y + 1.25);
    ctx.closePath();
    ctx.fill();
  }

  let seed = 67105;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  const samples = Float32Array.from({ length: 16384 }, random);
  function noise(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = (iy & 127) << 7, b = ((iy + 1) & 127) << 7;
    const l = ix & 127, r = (ix + 1) & 127;
    return (1 - v) * (samples[a + l] * (1 - u) + samples[a + r] * u)
      + v * (samples[b + l] * (1 - u) + samples[b + r] * u);
  }

  function nightSky(size) {
    const ctx = surface(size, size);
    const pixels = ctx.createImageData(size, size);
    let i = 0;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const u = x / size, v = y / size;
        const broad = noise(u * 6, v * 6);
        const dust = .50 * broad + .27 * noise(u * 14, v * 14)
          + .15 * noise(u * 36, v * 36) + .08 * noise(u * 83, v * 83);
        const band = v - .72 + .55 * u + .27 * (broad - .5);
        const nebula = Math.exp(-45 * band * band) * dust * dust;
        const haze = Math.exp(-5 * ((u - .27) ** 2 + (v - .5) ** 2));
        pixels.data[i++] = 4 + 24 * nebula + 6 * haze + 3 * dust;
        pixels.data[i++] = 12 + 77 * nebula + 16 * haze + 5 * dust;
        pixels.data[i++] = 28 + 114 * nebula + 33 * haze + 13 * dust;
        pixels.data[i++] = 255;
      }
    }
    ctx.putImageData(pixels, 0, 0);
    for (let i = 0; i < 2200; i++) {
      const x = random() * size, y = random() * size;
      const r = random() ** 5 * .92 + .2;
      ctx.fillStyle = i % 11 === 0 ? '#f7d39e' : '#deefff';
      ctx.globalAlpha = .18 + random() * .72;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, tau);
      ctx.fill();
      if (r > 1.10) star(ctx, x, y, 2.9, 3.5, '#dfedfc');
    }
    return ctx.canvas;
  }

  const sky = nightSky(360);
  const core = surface(414, 414);
  core.translate(207, 207);
  const corona = core.createRadialGradient(0, 0, 142, 0, 0, 197);
  corona.addColorStop(0, '#1592c493');
  corona.addColorStop(.5, '#21aacc55');
  corona.addColorStop(.77, '#94ddec31');
  corona.addColorStop(1, '#88dbfe00');
  core.fillStyle = corona;
  core.fillRect(-200, -200, 400, 400);
  core.save();
  core.beginPath();
  core.arc(0, 0, 155, 0, tau);
  core.clip();
  core.drawImage(sky, -155, -155, 310, 310);
  const rim = core.createRadialGradient(-18, -12, 90, 0, 0, 156);
  rim.addColorStop(0, '#001b3800');
  rim.addColorStop(.75, '#657ead08');
  rim.addColorStop(.93, '#337b9a45');
  rim.addColorStop(1, '#c1f1fbc4');
  core.fillStyle = rim;
  core.fillRect(-155, -155, 310, 310);
  core.restore();

  [
    [188, '#557f954e', .75], [182, '#55849b', .8],
    [174, '#c6d7df', 2], [168, '#24394b', 1.4],
    [161, '#3c7189', 1.3], [157.5, '#18425c', 2],
    [153.5, '#d0ecf6', .75], [147, '#9dcfe260', .7],
    [123, '#b1d4e924', .65], [102, '#d8ebff24', .65]
  ].forEach(([r, color, w]) => arc(core, 0, 0, r, 0, tau, color, w));

  for (let i = 0; i < 240; i++) {
    const a = i * tau / 240;
    const c = Math.cos(a), s = Math.sin(a);
    const major = i % 10 === 0;
    const r = major ? 181.5 : i % 5 === 0 ? 178.5 : 174;
    line(core, c * 170.5, s * 170.5, c * r, s * r, major ? '#142d40' : '#48778ba6', major ? 1.4 : .8);
  }
  [[.04,.49],[1.10,1.33],[2.09,2.52],[3.65,4.03],[4.93,5.32]].forEach(([a,b], i) => {
    arc(core, 0, 0, 163, a, b, i % 2 ? '#aa8956' : '#25394a', 3);
  });
  for (let i = 0; i < 4; i++) {
    core.save();
    core.rotate(i * tau / 4);
    line(core, 181, 0, 196, 0, '#33546a');
    core.fillStyle = '#1c354b';
    core.beginPath();
    core.moveTo(168, 0);
    core.lineTo(176, -3);
    core.lineTo(176, 3);
    core.fill();
    core.restore();
  }
  for (const x of [-1, 1]) {
    for (const y of [-1, 1]) {
      const dx = 199 * x, dy = 200 * y;
      line(core, dx, dy, dx - 22 * x, dy, '#101318', 3);
      line(core, dx, dy - y, dx, dy - 22 * y, '#101318', 3);
      core.fillStyle = '#546478';
      core.fillRect(dx - 8 * x - 1, dy - 8 * y - 1, 2, 2);
    }
  }

  const rail = surface(150, 1080);
  rail.fillStyle = '#e3eaf3';
  rail.fillRect(0, 0, 150, 1080);
  rail.fillStyle = '#f6f8fc';
  rail.fillRect(8, 0, 134, 1080);
  for (const x of [.5, 8.5, 141.5]) line(rail, x, 0, x, 1080, '#22394c', x < 1 ? 1.8 : .7);

  function starCutout(mirror) {
    rail.save();
    if (mirror) {
      rail.translate(0, 1080);
      rail.scale(1, -1);
    }
    const slot = new Path2D();
    slot.moveTo(17, -2);
    slot.lineTo(133, -2);
    slot.lineTo(133, 194);
    slot.bezierCurveTo(133, 275, 17, 275, 17, 194);
    slot.closePath();
    rail.save();
    rail.clip(slot);
    rail.drawImage(sky, mirror ? 194 : 27, 6, 123, 338, 17, -10, 116, 280);
    for (let i = 0; i < 3; i++) {
      arc(rail, 75, 115, 75 + i * 8, .1, 3.04, i === 1 ? '#d3b986a3' : '#91c5d768', .7);
    }
    line(rail, 75, 0, 75, 49, '#91c0d090', .8);
    star(rail, 73, 124, 7, 12, '#e6f4ff');
    rail.restore();
    rail.lineWidth = 1.3;
    rail.strokeStyle = '#101f30';
    rail.stroke(slot);
    rail.beginPath();
    rail.moveTo(12.5, 0);
    rail.lineTo(12.5, 194);
    rail.bezierCurveTo(12.5, 281, 137.5, 281, 137.5, 194);
    rail.lineTo(137.5, 0);
    rail.strokeStyle = '#8ca2b1';
    rail.lineWidth = .65;
    rail.stroke();
    for (let i = 0; i < 11; i++) {
      const x = 27 + i * 9.6;
      line(rail, x, 275, x, i % 5 ? 278 : 282, '#415364', 1);
    }
    rail.restore();
  }
  starCutout(false);
  starCutout(true);
  for (const x of [14, 135]) {
    for (let i = 0; i < 66; i++) {
      const y = 289 + i * 7.7;
      if (y >= 503 && y <= 571) continue;
      line(rail, x, y, x + (x < 70 ? 1 : -1) * (i % 6 ? 2.6 : 6), y, '#3c5368', i % 6 ? .7 : 1.35);
    }
  }

  const chevron = new Path2D('M27 301 L75 323 L123 301 L75 343 Z M39 322 L75 339 L111 322 L75 349 Z');
  rail.fillStyle = '#122a42';
  rail.fill(chevron);
  const shield = new Path2D('M34 376 L75 365 L116 376 L112 419 Q108 447 75 468 Q42 447 38 419 Z');
  rail.fillStyle = '#142f48';
  rail.fill(shield);
  rail.save();
  rail.translate(75, 416);
  rail.scale(.89, .9);
  rail.translate(-75, -416);
  rail.strokeStyle = '#eff9fb';
  rail.lineWidth = 1.5;
  rail.stroke(shield);
  rail.restore();
  arc(rail, 75, 408, 24, .32, tau - .38, '#badfeb', 1);
  arc(rail, 75, 408, 19.2, .52, tau - .6, '#a7d4e3', .8);
  const whale = new Path2D('M49 411 Q57 414 59 404 Q63 395 73 398 Q82 400 88 410 Q93 412 97 406 Q96 401 99 398 Q101 403 104 404 Q106 400 110 401 Q108 407 102 410 Q98 421 83 422 Q77 428 68 427 L72 422 Q58 423 49 411 Z');
  rail.fillStyle = '#f1f7fa';
  rail.fill(whale);
  rail.fillStyle = '#142f48';
  rail.beginPath();
  rail.arc(64.5, 407.5, 1.15, 0, tau);
  rail.fill();
  line(rail, 68, 441, 83, 441, '#c7a66d', 1.4);
  line(rail, 28, 487.5, 122, 487.5, '#8496a1', .8);
  line(rail, 28, 581.5, 122, 581.5, '#8496a1', .8);
  for (let i = 0; i < 16; i++) {
    rail.fillStyle = i % 5 ? '#283d4f' : '#aa8b60';
    rail.fillRect(29 + i * 6.1, 596, i % 3 ? 2 : 4, 7);
  }
  for (let i = 0; i < 3; i++) {
    line(rail, 38 + i * 24, 762, 48 + i * 24, 752, '#25384a', 2);
    line(rail, 44 + i * 24, 762, 54 + i * 24, 752, '#72899a', .8);
  }

  const globe = surface(142, 142);
  globe.translate(71, 71);
  const lens = globe.createRadialGradient(-22, -25, 1, 0, 0, 60);
  lens.addColorStop(0, '#43799dba');
  lens.addColorStop(.43, '#183f68d9');
  lens.addColorStop(.86, '#0a233ddc');
  lens.addColorStop(1, '#9cd8ecda');
  globe.fillStyle = lens;
  globe.beginPath();
  globe.arc(0, 0, 58, 0, tau);
  globe.fill();
  globe.save();
  globe.rotate(-.52);
  for (let i = 1; i < 4; i++) {
    globe.beginPath();
    globe.ellipse(0, 0, i * 14.3, 58, 0, 0, tau);
    globe.strokeStyle = '#add6e34c';
    globe.lineWidth = .6;
    globe.stroke();
  }
  for (let i = -2; i <= 2; i++) {
    const y = i * 19;
    globe.beginPath();
    globe.ellipse(0, y * .98, Math.sqrt(58 ** 2 - y ** 2), 5.4, 0, 0, tau);
    globe.stroke();
  }
  globe.restore();
  arc(globe, 0, 0, 58, 2.65, 5.17, '#d9efff', 1.2);

  const orbits = [
    { r: 141, h: 43, a: -.57, speed: .34, color: '#d5ba86', ink: '#967448', w: 2.1 },
    { r: 121, h: 50, a: .72, speed: .46, color: '#dfedf3', ink: '#8da9b9', w: 1.35 },
    { r: 105, h: 30, a: -1.69, speed: .38, color: '#9ddde9', ink: '#5c9eaf', w: 1.15 }
  ];
  function drawOrbit(ctx, orbit, index, phase, near) {
    const angle = orbit.a + orbit.speed * Math.sin(phase + index * 1.91);
    const h = orbit.h + 12 * Math.cos(phase + index * 1.8);
    const start = near ? 0 : Math.PI;
    ctx.save();
    ctx.rotate(angle);
    ctx.strokeStyle = near ? orbit.color : orbit.ink;
    ctx.lineWidth = near ? orbit.w : 1;
    ctx.beginPath();
    ctx.ellipse(0, 0, orbit.r, h, 0, start, start + Math.PI);
    ctx.stroke();
    if (index === 0) {
      ctx.lineWidth = .65;
      ctx.beginPath();
      ctx.ellipse(0, 0, orbit.r + 3, h + 2.8, 0, start, start + Math.PI);
      ctx.stroke();
      for (let i = 2; i < 50; i++) {
        const t = start + Math.PI * i / 50;
        const c = Math.cos(t), s = Math.sin(t);
        if (i % 10 < 6) line(ctx, c * (orbit.r + 4), s * (h + 4), c * (orbit.r + 6), s * (h + (i % 5 === 0 ? 8 : 6)), orbit.color, .7);
      }
    }
    const t = phase + index * 2.3;
    if ((Math.sin(t) > 0) === near) {
      const x = orbit.r * Math.cos(t), y = h * Math.sin(t);
      ctx.fillStyle = orbit.color;
      ctx.beginPath();
      ctx.arc(x, y, index === 0 ? 3.7 : 2.6, 0, tau);
      ctx.fill();
      arc(ctx, x, y, index === 0 ? 6 : 4.4, 0, tau, orbit.ink, .8);
    }
    ctx.restore();
  }

  window.drawApparatus = function (ctx, phase, visible) {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    if (!visible) return;
    ctx.save();
    ctx.translate(1490, 366);
    ctx.drawImage(core.canvas, -207, -207);
    orbits.forEach((o, i) => drawOrbit(ctx, o, i, phase, false));
    ctx.drawImage(globe.canvas, -71, -71);
    orbits.forEach((o, i) => drawOrbit(ctx, o, i, phase, true));
    const pulse = .5 + .5 * Math.cos(phase);
    const bloom = ctx.createRadialGradient(0, 0, 0, 0, 0, 39 + 9 * pulse);
    bloom.addColorStop(0, '#fff6d9');
    bloom.addColorStop(.085, '#ffdf99ed');
    bloom.addColorStop(.22, '#9aefe7b3');
    bloom.addColorStop(.53, '#75cbec50');
    bloom.addColorStop(1, '#5bcbff00');
    ctx.fillStyle = bloom;
    ctx.fillRect(-51, -51, 102, 102);
    star(ctx, 0, 0, 32 + 10 * pulse, 25 + 8 * pulse, '#fff4ce');
    star(ctx, 0, 0, 9, 9, '#ffffff');
    ctx.restore();

    ctx.save();
    ctx.translate(1770, 0);
    ctx.drawImage(rail.canvas, 0, 0);
    for (let i = 0; i < 13; i++) {
      const y = 624 + i * 8.6;
      const wave = .46 + .27 * Math.sin(phase + .57 * i) + .14 * Math.sin(2 * phase - .67 * i);
      const length = 7 + wave * 87;
      ctx.fillStyle = '#d4dfe7';
      ctx.fillRect(29, y, 90, 3.3);
      ctx.fillStyle = i % 4 === 0 ? '#9f7e53' : '#26465c';
      ctx.fillRect(29, y, length, 3.3);
      ctx.fillStyle = '#80c2ce';
      ctx.fillRect(30 + length, y - 1, 2, 5.3);
    }
    ctx.restore();
  };
})();
