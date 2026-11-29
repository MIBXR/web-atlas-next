(() => {
  const turn = Math.PI * 2;
  const silver = '#e5e3fa';
  const purple = '#8056ec';
  const ink = '#181b2e';

  function line(ctx, x1, y1, x2, y2, color, width = 1) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function ellipse(ctx, x, y, rx, ry, tilt, color, width) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, tilt, 0, turn);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function dot(ctx, x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, turn);
    ctx.fill();
  }

  function glint(ctx, x, y, r, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha *= alpha;
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    glow.addColorStop(0, '#ffffff');
    glow.addColorStop(0.22, '#e1eaff');
    glow.addColorStop(0.46, 'rgba(189,200,255,.46)');
    glow.addColorStop(1, 'rgba(139,158,255,0)');
    dot(ctx, 0, 0, r, glow);
    line(ctx, -r, 0, r, 0, 'rgba(241,245,255,.52)', 0.55);
    line(ctx, 0, -r, 0, r, 'rgba(241,245,255,.52)', 0.55);
    ctx.restore();
  }

  let seed = 19367;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  function surface(w, h) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    return canvas;
  }

  function paper(ctx, w, h, dark) {
    const base = dark ? [6, 9, 26] : [238, 238, 248];
    const pixels = ctx.createImageData(w, h);
    const pitch = dark ? 22 : 15;
    const cols = Math.ceil(w / pitch) + 1;
    const noise = Array.from({ length: cols * (Math.ceil(h / pitch) + 1) }, random);
    for (let y = 0, p = 0; y < h; y++) {
      const row = Math.floor(y / pitch) * cols;
      const fy = (1 - Math.cos(Math.PI * (y % pitch) / pitch)) / 2;
      for (let x = 0; x < w; x++, p += 4) {
        const i = row + Math.floor(x / pitch);
        const fx = (1 - Math.cos(Math.PI * (x % pitch) / pitch)) / 2;
        const top = noise[i] * (1 - fx) + noise[i + 1] * fx;
        const bottom = noise[i + cols] * (1 - fx) + noise[i + cols + 1] * fx;
        const n = (top * (1 - fy) + bottom * fy - 0.5) * 9 + (random() - 0.5) * 2.5;
        for (let k = 0; k < 3; k++) pixels.data[p + k] = base[k] + n;
        pixels.data[p + 3] = 255;
      }
    }
    ctx.putImageData(pixels, 0, 0);
    const grid = dark ? 'rgba(154,160,193,.105)' : 'rgba(123,131,159,.145)';
    const interval = dark ? 32 : 16;
    for (let x = dark ? 24 : 1; x < w; x += interval) line(ctx, x, 0, x, h, grid, .62);
    for (let y = dark ? 24 : 10; y < h; y += interval) line(ctx, 0, y, w, y, grid, .62);
  }

  function label(ctx, words, x, y, width, size, color) {
    ctx.font = `${size}px Consolas, "Courier New", monospace`;
    ctx.fillStyle = color;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(width / ctx.measureText(words).width, 1);
    ctx.fillText(words, 0, 0);
    ctx.restore();
  }

  function border(ctx, w, h, dark) {
    ctx.strokeStyle = dark ? '#a0a3bc' : '#272b40';
    ctx.lineWidth = .85;
    ctx.strokeRect(.5, .5, w - 1, h - 1);
    for (const [x, y, dx, dy] of [[1, 1, 1, 1], [w - 1, 1, -1, 1], [1, h - 1, 1, -1], [w - 1, h - 1, -1, -1]]) {
      const color = dark ? '#e1e5ff' : '#8865f6';
      line(ctx, x, y, x + 10 * dx, y, color, 1.25);
      line(ctx, x, y, x, y + 10 * dy, color, 1.25);
    }
  }

  function vorticityPlate() {
    const plate = surface(653, 416);
    const ctx = plate.getContext('2d');
    paper(ctx, 653, 416, true);
    for (let i = 0; i < 63; i++) {
      const x = 117 + random() * 533;
      const y = 27 + random() * 354;
      const r = .7 + 3.3 * random() ** 3;
      glint(ctx, x, y, r, .25 + .5 * random());
    }
    line(ctx, 18, 207.5, 625, 207.5, 'rgba(191,195,227,.37)', .65);
    ellipse(ctx, 290, 207.5, 172, 172, 0, 'rgba(164,166,205,.31)', .7);
    for (const radius of [51, 70, 91, 113, 135, 172]) {
      ellipse(ctx, 363, 207.5, radius, radius, 0, 'rgba(157,166,206,.22)', .7);
    }
    label(ctx, 'FIG. 01 // ω = ∇ × u VORTICITY', 19, 22, 135.5, 8, silver);
    label(ctx, 'SADDLE ROLL-UP · ν = 0.0011', 514, 22, 120.5, 8, '#baa0ff');
    border(ctx, 653, 416, true);
    return withShadow(plate);
  }

  const rise = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  rise.setAttribute('d', 'M45.5 198.5 C135 192 213 184 290 172 C389 156 497 133 531.5 61.5');
  const riseLength = rise.getTotalLength();

  function spectrumPlate() {
    const plate = surface(614, 404);
    const ctx = plate.getContext('2d');
    paper(ctx, 614, 404, false);
    line(ctx, 1, 25.5, 613, 25.5, 'rgba(88,92,137,.35)', .8);
    label(ctx, 'FIG. 03 // BKM BLOWUP & k⁻⁵/³ CASCADE', 19, 22.5, 166, 8, ink);
    const guide = new Path2D('M46 154 Q126 150 206 156 T366 160 T532 160');
    const fill = new Path2D(guide);
    fill.lineTo(541, 206);
    fill.lineTo(46, 206);
    fill.closePath();
    ctx.fillStyle = 'rgba(164,171,202,.32)';
    ctx.fill(fill);
    ctx.setLineDash([2.8, 1.4]);
    ctx.strokeStyle = '#293348';
    ctx.lineWidth = .9;
    ctx.stroke(guide);
    line(ctx, 540.5, 50, 540.5, 206, purple, 1);
    ctx.setLineDash([]);
    line(ctx, 45.5, 50, 45.5, 155, ink, .95);
    line(ctx, 46, 206.5, 541, 206.5, '#777d92', .95);
    const stroke = ctx.createLinearGradient(287, 0, 302, 0);
    stroke.addColorStop(0, ink);
    stroke.addColorStop(1, purple);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.75;
    ctx.stroke(new Path2D(rise.getAttribute('d')));
    line(ctx, 45, 335.5, 541, 335.5, ink, 1.5);
    ctx.setLineDash([11, 10]);
    line(ctx, 45, 245, 541, 319, '#8c92a7', .85);
    ctx.setLineDash([]);
    ctx.fillStyle = ink;
    ctx.fillRect(45.5, 357.5, 67, 10);
    ctx.fillStyle = purple;
    ctx.fillRect(117.5, 357.5, 47, 10);
    ctx.fillStyle = '#a6abc9';
    ctx.fillRect(169.5, 357.5, 31, 10);
    label(ctx, 'Q.E.D.', 51, 387, 30, 10, ink);
    border(ctx, 614, 404, false);
    return withShadow(plate);
  }

  function withShadow(plate) {
    const canvas = surface(plate.width + 64, plate.height + 64);
    const ctx = canvas.getContext('2d');
    ctx.shadowColor = 'rgba(5,7,18,.55)';
    ctx.shadowBlur = 19;
    ctx.shadowOffsetX = -5;
    ctx.shadowOffsetY = 9;
    ctx.drawImage(plate, 32, 32);
    return canvas;
  }

  const outer = new Path2D('M-95 78 C-131 65 -150 38 -139 -10 C-127 -54 -82 -91 -37 -90 C12 -90 39 -68 45 -27 C55 29 43 57 16 64 C-6 70 -8 75 4 80');
  const inner = new Path2D('M-95 78 C-96 73 -111 69 -122 55 C-154 13 -124 -53 -74 -74 C-43 -87 -17 -81 -4 -71 C4 -65 -11 -65 -25 -60 C-44 -51 -53 -27 -52 -4 C-53 10 -50 23 -48 32');
  const crest = new Path2D('M-46 -89 C-11 -94 24 -75 37 -52 C55 -18 53 33 34 54 M-33 -45 C-22 -53 -10 -55 1 -53');
  const edgeThreads = new Path2D('M-65 -85 Q-22 -99 9 -78 M30 -59 Q55 -27 51 5 M43 24 Q40 45 29 54 M-38 -34 Q-28 -54 -6 -55 M-60 -67 Q-27 -86 -6 -72');
  const eyeGlaze = new Path2D('M-116 4Q-117 -1 -111 -10 M-82 42Q-79 47 -80 51 M-87 11Q-82 17 -82 22 M-109 39Q-107 45 -102 48');
  const eyeGrain = new Path2D();
  for (let j = 0; j < 35; j++) {
    const a = j * .623 + Math.sin(j * 1.83) * .45;
    const radius = 1 + .047 * Math.sin(j * 3.8);
    const x = -98 + 20.8 * Math.cos(a) * radius + 9 * Math.sin(a);
    const y = 23 + 39 * Math.sin(a) * radius;
    eyeGrain.moveTo(x, y);
    eyeGrain.lineTo(x + .8 * Math.cos(a), y + 1.3);
  }

  function softStroke(ctx, path, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke(path);
  }

  function swirl(ctx, angle) {
    ctx.save();
    ctx.translate(473, 358);
    ctx.rotate(angle);
    const haze = ctx.createRadialGradient(0, 0, 0, 0, 0, 110);
    haze.addColorStop(0, 'rgba(141,107,217,.24)');
    haze.addColorStop(.5, 'rgba(126,112,189,.12)');
    haze.addColorStop(1, 'rgba(93,110,169,0)');
    dot(ctx, 0, 0, 110, haze);
    for (let half = 0; half < 2; half++, ctx.rotate(Math.PI)) {
      const metal = ctx.createLinearGradient(-110, -83, 34, 64);
      metal.addColorStop(0, '#6c7694');
      metal.addColorStop(.31, '#d5d5f5');
      metal.addColorStop(.57, '#8690ab');
      metal.addColorStop(.82, '#dfdcfb');
      metal.addColorStop(1, '#8d94b0');
      ctx.strokeStyle = metal;
      ctx.lineWidth = 1.45;
      ctx.stroke(outer);
      ctx.lineWidth = 1.05;
      ctx.stroke(inner);
      softStroke(ctx, crest, 'rgba(156,148,224,.09)', 13);
      softStroke(ctx, crest, 'rgba(185,183,235,.18)', 6.2);
      const reflection = ctx.createLinearGradient(-32, -87, 44, 39);
      for (const [t, color] of [[0,'#bcb9d8'],[.21,'#f8f4ff'],[.38,'#a2a2c1'],[.52,'#faf8ff'],[.68,'#999db9'],[.87,'#e0dff7'],[1,'#a9a6c9']]) {
        reflection.addColorStop(t, color);
      }
      softStroke(ctx, crest, reflection, 2.05);
      softStroke(ctx, edgeThreads, 'rgba(205,198,236,.41)', .78);
      ellipse(ctx, -98, 23, 21.3, 41.1, -.25, 'rgba(128,202,221,.15)', 4);
      ellipse(ctx, -98, 23, 21.3, 41.1, -.25, '#85a9ba', 1.2);
      ellipse(ctx, -97, 29, 14.9, 25.3, -.32, '#a0b9c6', 1);
      softStroke(ctx, eyeGlaze, 'rgba(126,217,233,.22)', 5.5);
      softStroke(ctx, eyeGlaze, 'rgba(187,238,242,.88)', 1.65);
      for (const [x,y,r] of [[-116,-1,6.7],[-80,48,6.2],[-106,44,4.7],[-84,15,5.4],[-96,28,7.1]]) {
        glint(ctx, x, y, r, .94);
      }
      line(ctx, -99, 23.5, -93, 31.5, '#ddebf5', 1.65);
      softStroke(ctx, eyeGrain, 'rgba(211,236,250,.44)', .66);
      glint(ctx, -35, -89.4, 3.2, .72);
      glint(ctx, 39, -53.5, 2.4, .8);
    }
    const violet = ctx.createLinearGradient(-30, -34, 31, 32);
    for (const [t,c] of [[0,'#8b72c6'],[.25,'#ad87e2'],[.48,'#d2bbff'],[.59,'#8a68c9'],[.84,'#b896ec'],[1,'#8d72c9']]) violet.addColorStop(t,c);
    ellipse(ctx, -1, 0, 39, 54, -.10, 'rgba(216,209,246,.28)', 5.5);
    ellipse(ctx, -1, 0, 39, 54, -.10, '#bbb7d1', 1.5);
    ellipse(ctx, -1, 0, 32, 39, -.13, 'rgba(169,132,237,.19)', 9);
    ellipse(ctx, -1, 0, 32, 39, -.13, violet, 3.9);
    ellipse(ctx, -1, 0, 24, 29.8, -.13, violet, 4);
    ellipse(ctx, -1, 0, 15.4, 18.4, -.12, 'rgba(224,191,255,.28)', 9.2);
    ellipse(ctx, -1, 0, 15.4, 18.4, -.12, '#fff7ff', 4.45);
    for (let j = 0; j < 9; j++) {
      const a = j * turn / 9 + angle;
      line(ctx, 0, 0, 16 * Math.cos(a), 17 * Math.sin(a), '#d8c6fa', 2.25);
    }
    glint(ctx, 0, 0, 11, 1);
    dot(ctx, 0, 0, 3.1, '#f7edff');
    ctx.restore();
  }

  function arrows(ctx, angle) {
    ctx.strokeStyle = 'rgba(188,198,225,.49)';
    ctx.lineWidth = .72;
    ctx.beginPath();
    for (let row = 0; row < 16; row++) {
      for (let col = 0; col < 16; col++) {
        const x = 316 + col * 20.3;
        const y = 200 + row * 20.25;
        const a = Math.atan2(y - 358, x - 473) + Math.PI / 2 + .34 * Math.sin(angle + row * .27 - col * .46);
        const dx = 1.85 * Math.cos(a), dy = 1.85 * Math.sin(a);
        ctx.moveTo(x - dx, y - dy);
        ctx.lineTo(x + dx, y + dy);
        ctx.lineTo(x + dy * .72, y - dx * .72);
        ctx.moveTo(x + dx, y + dy);
        ctx.lineTo(x - dy * .72, y + dx * .72);
      }
    }
    ctx.stroke();
    for (let i = 0; i < 18; i++) {
      const a = (i / 18 + .5) * turn + angle * .5;
      const c = Math.cos(a), s = Math.sin(a);
      line(ctx, 400 + 161.5 * c, 358 + 161.5 * s, 400 + 171 * c, 358 + 171 * s, 'rgba(163,145,208,.54)', 3.2);
    }
  }

  function spectrum(ctx, angle) {
    const progress = angle / turn;
    const at = progress * riseLength;
    const point = rise.getPointAtLength(at);
    const previous = rise.getPointAtLength(Math.max(0, at - 1));
    ctx.save();
    ctx.globalAlpha = Math.sin(progress * Math.PI) ** 2;
    ctx.translate(130 + point.x, 539 + point.y);
    ctx.rotate(Math.atan2(point.y - previous.y, point.x - previous.x));
    ctx.scale(4.2, 1);
    glint(ctx, 0, 0, 4.7, .89);
    ctx.restore();
    const heights = [100, 99, 98, 96, 93, 87, 84, 82, 78, 76, 74, 72,
      71, 69, 68, 65, 64, 62, 62, 59, 58, 56, 56, 54, 52, 51, 50, 48,
      46, 44, 42, 40, 39, 37, 35, 33, 32, 30, 27, 25, 21, 18, 14, 10,
      4.8, 3.9, 3.5, 3.2];
    for (let i = 0; i < 48; i++) {
      const x = 175.8 + i * 10.53;
      const accent = i % 4 === 0;
      const height = heights[i] + (1 - i / 47) * 2.1 * (Math.sin(i * .35 + angle) - Math.sin(i * .35));
      const y = 874.2 - height;
      const color = accent || i < 9 ? '#8b64ef' : '#272a3a';
      line(ctx, x, 874.2, x, y, color, accent ? 2.7 : 1.05);
      if (accent) {
        ctx.fillStyle = '#8a6aca';
        ctx.beginPath();
        ctx.moveTo(x, y - 2.5);
        ctx.lineTo(x + 3.8, y + 1.8);
        ctx.lineTo(x - 3.8, y + 1.8);
        ctx.fill();
      }
    }
    ctx.save();
    ctx.shadowColor = 'rgba(133,85,254,.66)';
    ctx.shadowBlur = 6 + .8 * Math.sin(angle);
    dot(ctx, 661.5, 600.5, 4.3, purple);
    ctx.restore();
  }

  const topPlate = vorticityPlate();
  const bottomPlate = spectrumPlate();
  window.drawPlates = function (ctx, phase) {
    const theta = phase * turn;
    const angle = theta + .70 * (1 - Math.cos(theta)) - .39 * Math.sin(theta);
    ctx.save();
    ctx.drawImage(topPlate, 78, 118);
    arrows(ctx, angle);
    swirl(ctx, angle);
    ctx.drawImage(bottomPlate, 98, 507);
    spectrum(ctx, theta);
    ctx.restore();
  };
})();
