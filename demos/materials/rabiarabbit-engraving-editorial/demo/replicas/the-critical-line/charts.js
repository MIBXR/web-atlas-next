(() => {
  const tau = 2 * Math.PI;
  const originX = 270;
  const originY = 219.4;
  const zeros = [14.13,21.02,25.01,30.42,32.94,37.59,40.92,43.33,48.01,49.77,52.97,56.45,59.35,60.83,65.11,67.08,69.55,72.07,75.70,77.14,79.34,82.91,84.74,87.43,88.81,92.49,94.65,95.87,98.83,101.32,103.73,105.45,107.17,111.03,111.87,114.32,116.23,118.79,121.37,122.95,124.26,127.52,129.58,131.09,133.50,134.76,138.12,139.74,141.12,143.11,146.00,147.42,150.05,150.93,153.02,156.11,157.60,158.85,161.19,163.03];
  const heights = [90,89,68,89,56,82,64,52,84,45,63,68,57,43,76,47,57,58,65,40,56,67,43,59,48,65,50,43,64,52,54,49,50,67,36,55,52,51,57,48,46,59,51,47,58,39,66,49,48,48,59,45,61,38,47,65,49,42,49,48];
  const primes = [2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97,101,103,107,109,113,127,131,137,139,149,151,157];

  function line(g, x0, y0, x1, y1, color, width = 1) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.stroke();
  }

  function paper(width, height, rgb, grid, offset) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const g = canvas.getContext('2d');
    let seed = 729;
    for (const [scale, contrast, opacity] of [[24, 20, 1], [9, 20, .38], [1, 15, .27]]) {
      const noise = document.createElement('canvas');
      noise.width = Math.ceil(width / scale) + 1;
      noise.height = Math.ceil(height / scale) + 1;
      const n = noise.getContext('2d');
      const pixels = n.createImageData(noise.width, noise.height);
      for (let i = 0; i < pixels.data.length; i += 4) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const shade = (seed / 4294967296 - .5) * contrast;
        for (let k = 0; k < 3; k++) pixels.data[i + k] = rgb[k] + shade;
        pixels.data[i + 3] = 255;
      }
      n.putImageData(pixels, 0, 0);
      g.globalAlpha = opacity;
      g.drawImage(noise, 0, 0, noise.width * scale, noise.height * scale);
    }
    g.globalAlpha = 1;
    const ink = grid === 32 ? 'rgba(186,173,183,.075)' : 'rgba(101,83,62,.095)';
    for (let x = offset; x < width; x += grid) line(g, x + .5, 0, x + .5, height, ink, .8);
    for (let y = offset; y < height; y += grid) line(g, 0, y + .5, width, y + .5, ink, .8);
    return canvas;
  }

  function corners(g, width, height, color) {
    for (const [x, y, dx, dy] of [[1,1,1,1],[width-1,1,-1,1],[1,height-1,1,-1],[width-1,height-1,-1,-1]]) {
      line(g, x, y, x + dx * 10, y, color, 1.2);
      line(g, x, y, x, y + dy * 10, color, 1.2);
    }
  }

  // Euler–Maclaurin tail at n=64, evaluated once along Re(s) = ½.
  const terms = Array.from({length: 64}, (_, k) => [Math.log(k + 1), 1 / Math.sqrt(k + 1)]);
  const trajectory = [];
  for (let i = 0; i <= 2000; i++) {
    const t = 2 + i / 40;
    let re = 0, im = 0;
    for (let k = 0; k < 63; k++) {
      const [log, amplitude] = terms[k];
      re += amplitude * Math.cos(t * log);
      im -= amplitude * Math.sin(t * log);
    }
    const a = t * terms[63][0];
    const c = Math.cos(a) / 8, s = -Math.sin(a) / 8;
    const den = t * t + .25;
    const u = -32 / den + .5 + .5 / 768;
    const v = -64 * t / den + t / 768;
    trajectory.push([t, re + c * u - s * v, im + c * v + s * u]);
  }

  const dark = paper(640, 416, [14,13,18], 32, 24);
  const light = paper(607, 405, [240,231,215], 16, 0);

  function drawPolarGround() {
    const g = dark.getContext('2d');
    const glow = g.createRadialGradient(originX, originY, 1, originX, originY, 205);
    glow.addColorStop(0, 'rgba(123,59,38,.39)');
    glow.addColorStop(.44, 'rgba(81,44,39,.19)');
    glow.addColorStop(1, 'rgba(51,22,21,0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, dark.width, dark.height);
    for (const r of [63,126,179]) {
      g.beginPath();
      g.arc(originX, originY, r, 0, tau);
      g.strokeStyle = 'rgba(213,190,161,.15)';
      g.lineWidth = .6;
      g.stroke();
    }
    g.beginPath();
    g.arc(353.5, originY, 176.5, 0, tau);
    g.strokeStyle = 'rgba(240,227,204,.29)';
    g.lineWidth = .7;
    g.stroke();
    line(g, originX, 0, originX, dark.height, 'rgba(222,186,126,.43)', 1.2);
    let seed = 31819;
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    for (let i = 0; i < 52; i++) {
      const x = 65 * random() ** 2, y = 12 + random() * 248;
      g.fillStyle = 'rgba(255,243,219,' + (.06 + random() * .29) + ')';
      g.beginPath();
      g.arc(x, y, .35 + random() * .92, 0, tau);
      g.fill();
    }
    g.beginPath();
    for (const [t, re, im] of trajectory) {
      if (t > 12) break;
      const x = originX + 63 * re, y = originY - 63 * im;
      if (t === 2) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.strokeStyle = 'rgba(221,210,206,.36)';
    g.lineWidth = 1;
    g.stroke();
    g.strokeStyle = '#a4957b';
    g.lineWidth = 1;
    g.strokeRect(.5, .5, 639, 415);
    corners(g, dark.width, dark.height, '#d3cab6');
    g.font = '8px Consolas, monospace';
    g.fillStyle = '#e6e1da';
    g.fillText('FIG. 01 // ζ(½ + it) IN ℂ', 18, 22);
    g.textAlign = 'right';
    g.fillStyle = '#cb835a';
    g.fillText('0 → 01 CONVERGENCE', 622, 22);
  }

  function drawPrimeGround() {
    const g = light.getContext('2d');
    g.font = '8px Consolas, monospace';
    g.fillStyle = '#302b26';
    g.fillText('FIG. 03 // π(x) vs Li(x) & γ₁…γₙ SPECTRUM', 46, 23);
    line(g, 0, 26.5, 607, 26.5, 'rgba(182,136,67,.48)', .85);
    line(g, 250, 0, 250, 405, 'rgba(185,137,64,.20)', 1.1);
    g.beginPath();
    g.moveTo(0, 200);
    g.quadraticCurveTo(261, 296, 607, 370);
    g.strokeStyle = 'rgba(190,144,58,.23)';
    g.lineWidth = .9;
    g.stroke();
    const xAt = n => 52.5 + (n - 2) * (516 / 158);
    const yAt = n => 212 - n * 3.82;
    for (let i = 0; i < 5; i++) line(g, 52.5, 58.5 + i * 38.2, 568.5, 58.5 + i * 38.2, 'rgba(99,79,56,.18)', .8);
    line(g, 52.5, 51, 52.5, 212, '#42392d', 1);
    line(g, 52, 212, 568.5, 212, '#42392d', 1);
    const steps = new Path2D();
    steps.moveTo(52.5, yAt(0));
    primes.forEach((p, i) => {
      steps.lineTo(xAt(p), yAt(i));
      steps.lineTo(xAt(p), yAt(i + 1));
    });
    steps.lineTo(568.5, yAt(primes.length));
    const integral = new Path2D();
    let li = 1.045;
    integral.moveTo(xAt(2), yAt(li));
    for (let n = 3; n <= 160; n++) {
      li += 1 / Math.log(n - .5);
      integral.lineTo(xAt(n), yAt(li));
    }
    const band = new Path2D(integral);
    for (let i = primes.length - 1; i >= 0; i--) {
      band.lineTo(xAt(primes[i]), yAt(i + 1));
      band.lineTo(xAt(primes[i]), yAt(i));
    }
    band.closePath();
    g.fillStyle = 'rgba(196,117,65,.095)';
    g.fill(band);
    g.strokeStyle = '#30271f';
    g.lineWidth = 1.3;
    g.stroke(steps);
    g.setLineDash([4, 2.6]);
    g.strokeStyle = '#c56f53';
    g.lineWidth = 1;
    g.stroke(integral);
    g.setLineDash([]);
    line(g, 52, 336, 568.5, 336, '#3e362e', 1.2);
    for (const [x, w, color] of [[52,67,'#272326'],[124,48,'#ce5d38'],[176,31,'#c4a06c']]) {
      g.fillStyle = color;
      g.fillRect(x, 358, w, 10);
    }
    g.font = 'bold 9px Consolas, monospace';
    g.textAlign = 'right';
    g.fillStyle = '#201a14';
    g.fillText('Q.E.D.', 588, 388);
    g.strokeStyle = '#5c5144';
    g.lineWidth = 1;
    g.strokeRect(.5, .5, 606, 404);
    corners(g, light.width, light.height, '#c55d43');
  }

  drawPolarGround();
  drawPrimeGround();

  function phasePlot(g, phase) {
    g.save();
    g.translate(originX, originY);
    for (let i = 0; i < 18; i++) {
      const a = (i + phase / tau) * tau / 18 + .018;
      const c = Math.cos(a), s = Math.sin(a);
      line(g, 83.5 + 167.5 * c, 167.5 * s, 83.5 + 176 * c, 176 * s, 'rgba(199,174,135,.63)', 3);
    }
    const copper = new Path2D(), gold = new Path2D(), highlights = [];
    const head = 4 + phase / tau * 48;
    let prevX, prevY;
    for (let i = 400; i < trajectory.length; i++) {
      const [t, re, im] = trajectory[i];
      const p = phase - .35 * t + .35;
      const scale = 62.55 + 2.9 * Math.sin(p);
      const rotation = .021 * Math.cos(p);
      const c = Math.cos(rotation), s = Math.sin(rotation);
      const x = scale * (c * re - s * im), y = -scale * (s * re + c * im);
      const path = t < 32.935 ? copper : gold;
      if (i === 400 || i === 1238) path.moveTo(x, y);
      else path.lineTo(x, y);
      const distance = ((t - head + 72) % 48) - 24;
      if (i > 400 && Math.abs(distance) < 1.7) {
        const energy = Math.exp(-2.4 * distance * distance) * Math.min(1, (52 - t) * 1.5);
        highlights.push([prevX, prevY, x, y, energy]);
      }
      prevX = x;
      prevY = y;
    }
    g.lineJoin = 'round';
    g.lineCap = 'round';
    const bronzeInk = g.createLinearGradient(-10, 0, 180, 0);
    bronzeInk.addColorStop(0, '#e69564');
    bronzeInk.addColorStop(.3, '#d16e4b');
    bronzeInk.addColorStop(1, '#cb7652');
    g.strokeStyle = bronzeInk;
    g.lineWidth = 3.55;
    g.stroke(copper);
    const goldInk = g.createLinearGradient(-16, 0, 229, 0);
    goldInk.addColorStop(0, '#edb17a');
    goldInk.addColorStop(.2, '#dec492');
    goldInk.addColorStop(1, '#d2bc91');
    g.strokeStyle = goldInk;
    g.stroke(gold);
    g.lineCap = 'butt';
    for (const [x0, y0, x, y, energy] of highlights) {
      line(g, x0, y0, x, y, 'rgba(255,185,115,' + .22 * energy + ')', 8);
      line(g, x0, y0, x, y, 'rgba(255,245,224,' + .97 * energy + ')', 3.3);
    }
    line(g, -originX, 0, 640 - originX, 0, 'rgba(255,231,188,.9)', 1.2);
    for (let i = -10; i <= 13; i++) {
      const h = i % 4 === 0 ? 4.7 : 2.4;
      line(g, i * 26.67, -h, i * 26.67, h, 'rgba(242,228,202,.66)', .75);
    }
    const spark = g.createRadialGradient(0, 0, 0, 0, 0, 33);
    spark.addColorStop(0, '#ffe4ac');
    spark.addColorStop(.13, 'rgba(255,161,85,.85)');
    spark.addColorStop(.43, 'rgba(235,109,48,.32)');
    spark.addColorStop(1, 'rgba(244,112,59,0)');
    g.fillStyle = spark;
    g.fillRect(-33, -33, 66, 66);
    const rayInk = g.createRadialGradient(0, 0, 0, 0, 0, 18);
    rayInk.addColorStop(0, '#fff0bc');
    rayInk.addColorStop(.34, '#ffc082');
    rayInk.addColorStop(1, '#cd714d');
    g.fillStyle = rayInk;
    for (const [angle, length] of [[-2.59,17],[2.64,18],[1.04,14],[-1.82,10],[.36,12]]) {
      const x = Math.cos(angle), y = Math.sin(angle);
      g.beginPath();
      g.moveTo(-y * 1.3, x * 1.3);
      g.quadraticCurveTo(length * x - 4 * y, length * y + 4 * x, length * x, length * y);
      g.quadraticCurveTo(length * x + y, length * y - x, y * 1.6, -x * 1.6);
      g.fill();
    }
    g.restore();
  }

  function mounted(canvas) {
    const sheet = document.createElement('canvas');
    sheet.width = canvas.width + 64;
    sheet.height = canvas.height + 64;
    const g = sheet.getContext('2d');
    g.shadowColor = 'rgba(25,18,18,.48)';
    g.shadowBlur = 18;
    g.shadowOffsetX = 4;
    g.shadowOffsetY = 8;
    g.drawImage(canvas, 32, 32);
    return sheet;
  }

  const polarSheet = mounted(dark), spectrumSheet = mounted(light);
  window.drawCharts = function drawCharts(ctx, phase) {
    ctx.save();
    ctx.drawImage(polarSheet, 2070 - 32, 150 - 32);
    ctx.translate(2070, 150);
    phasePlot(ctx, phase);
    ctx.restore();
    ctx.drawImage(spectrumSheet, 2090 - 32, 538 - 32);
    ctx.save();
    ctx.translate(2090, 538);
    zeros.forEach((zero, i) => {
      const x = 19.4 + zero * 3.32;
      const distance = ((x - 66 - 516 * phase / tau + 774) % 516) - 258;
      const energy = Math.exp(-.5 * (distance / 27) ** 2);
      const tint = Math.exp(-((distance / 55) ** 6));
      const y = 336 - heights[i] * (1 + .14 * energy);
      const accent = i % 4 === 0;
      const ink = accent ? [198,83,50] : [49,40,32];
      const color = 'rgb(' + ink.map((value, k) =>
        Math.round(value + ([238,145,92][k] - value) * tint)
      ).join(',') + ')';
      line(ctx, x, 336, x, y + (accent ? 3 : 0), color, accent ? 3.2 : 1.2);
      if (accent) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 3.7, y + 3.5);
        ctx.lineTo(x, y + 7);
        ctx.lineTo(x - 3.7, y + 3.5);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
      }
    });
    ctx.restore();
  };
})();
