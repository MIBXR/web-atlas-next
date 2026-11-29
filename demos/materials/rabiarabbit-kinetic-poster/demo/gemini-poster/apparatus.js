window.drawApparatus = (() => {
  const tau = Math.PI * 2;
  const mono = 'Consolas, "Courier New", monospace';

  function surface(width, height, paint) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    paint(canvas.getContext('2d'));
    return canvas;
  }

  function line(ctx, x, y, u, v, color, width = 1) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(u, v);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function flare(ctx, x, y, width, height, color) {
    ctx.beginPath();
    ctx.moveTo(x - width, y);
    ctx.quadraticCurveTo(x - 1.5, y - 1.5, x, y - height);
    ctx.quadraticCurveTo(x + 1.5, y - 1.5, x + width, y);
    ctx.quadraticCurveTo(x + 1.5, y + 1.5, x, y + height);
    ctx.quadraticCurveTo(x - 1.5, y + 1.5, x - width, y);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function hash(x, y) {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function noise(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y);
    let fx = x - ix, fy = y - iy;
    fx = fx * fx * (3 - 2 * fx);
    fy = fy * fy * (3 - 2 * fy);
    const a = hash(ix, iy), b = hash(ix + 1, iy);
    const c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
    return a + (b - a) * fx + ((c - a) * (1 - fx) + (d - b) * fx) * fy;
  }

  function cloud(x, y) {
    return noise(x, y) * .49 + noise(2.1 * x + 7, 2.1 * y) * .27 +
      noise(4.3 * x, 4.3 * y - 5) * .15 + noise(9 * x + 5, 9 * y) * .09;
  }

  const planet = surface(234, 234, ctx => {
    const image = ctx.createImageData(234, 234);
    const data = image.data;
    for (let y = 0; y < 234; y++) {
      for (let x = 0; x < 234; x++) {
        const nx = (x - 116.5) / 115, ny = (y - 116.5) / 115;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1) continue;
        const z = Math.sqrt(1 - r2);
        const lon = Math.atan2(nx, z), lat = Math.asin(ny);
        const turbulence = cloud(lon * 3 + 39, lat * 5 + 2);
        const field = cloud(lon * 5 + turbulence * 3, lat * 8 + turbulence * 5 + 17);
        const clouds = Math.max(0, field - .35) * 2.1;
        const cirrus = .5 + .5 * Math.sin(lat * 48 + lon * 9 + turbulence * 14);
        const silver = Math.pow(cirrus, 3) * clouds;
        const light = Math.max(0, -.64 * nx - .61 * ny + .37 * z);
        const limb = Math.pow(1 - z, 3.2);
        const blueEdge = Math.max(0, -.78 * nx - .52 * ny);
        const purpleEdge = Math.max(0, .65 * nx + .56 * ny);
        const granule = (hash(x, y) - .5) * 4;
        const t = (y * 234 + x) * 4;
        data[t] = 6 + light * (13 + silver * 69) + clouds * 12 +
          limb * (28 + 89 * blueEdge + 181 * purpleEdge) + granule;
        data[t + 1] = 9 + light * (24 + silver * 94 + clouds * 23) +
          limb * (48 + 171 * blueEdge + 28 * purpleEdge) + granule;
        data[t + 2] = 29 + light * (45 + silver * 99) + clouds * 44 +
          limb * (81 + 115 * blueEdge + 85 * purpleEdge) + granule;
        data[t + 3] = Math.min(255, (1 - Math.sqrt(r2)) * 115 * 255);
      }
    }
    ctx.putImageData(image, 0, 0);
  });

  const apparatusBed = surface(454, 454, ctx => {
    ctx.translate(227, 227);
    const halo = ctx.createRadialGradient(0, 0, 81, 0, 0, 197);
    halo.addColorStop(0, '#8d6ff348');
    halo.addColorStop(.39, '#6563ca35');
    halo.addColorStop(.69, '#4357cc10');
    halo.addColorStop(1, '#10238900');
    ctx.fillStyle = halo;
    ctx.fillRect(-200, -200, 400, 400);
    for (let i = 0; i < 175; i++) {
      const a = tau * hash(i, 43), r = 103 + 92 * hash(i, 79);
      const size = .35 + hash(i, 29) * 1.3;
      ctx.globalAlpha = .1 + .65 * hash(i, 15);
      ctx.fillStyle = i % 4 ? '#9aabf9' : '#f3e4bf';
      ctx.fillRect(r * Math.cos(a), r * Math.sin(a), size, size);
    }
    ctx.globalAlpha = 1;
    for (const [start, end, radius, color] of [
      [-2.94, -1.87, 169, '#94a3c7a0'], [-1.70, -.91, 169, '#a9b9d95a'],
      [-.82, -.15, 169, '#b9c1df90'], [.28, 1.12, 169, '#91a8c393'],
      [1.34, 2.52, 169, '#95aaef70'], [2.65, 2.98, 169, '#d1a5c284'],
      [-2.32, -1.86, 175, '#ccd5e7ac'], [.62, 1.06, 174, '#ffcfae92'],
    ]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = .8;
      ctx.beginPath();
      ctx.arc(0, 0, radius, start, end);
      ctx.stroke();
    }
    for (let i = 0; i < 132; i++) {
      const a = i * tau / 132;
      if (Math.cos(a * 3 - .17) < -.16) continue;
      const r = 171.5, tip = r + (i % 6 === 0 ? 6 : 2.5);
      line(ctx, r * Math.cos(a), r * Math.sin(a), tip * Math.cos(a), tip * Math.sin(a),
        i % 6 === 0 ? '#e9e3d3cf' : '#b5c2d98c', .8);
    }
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        ctx.save();
        ctx.scale(sx, sy);
        ctx.strokeStyle = '#d7dfea';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(185, 158);
        ctx.lineTo(185, 182);
        ctx.lineTo(160, 182);
        ctx.stroke();
        line(ctx, 181, 179, 172, 179, '#8494bd', .7);
        ctx.fillStyle = '#d8dded';
        ctx.fillRect(180, 177.5, 2, 2);
        ctx.restore();
      }
    }
  });

  const nebula = surface(110, 230, ctx => {
    const image = ctx.createImageData(110, 230);
    for (let y = 0; y < 230; y++) {
      for (let x = 0; x < 110; x++) {
        const wave = cloud(x / 47, y / 52 + 1.2);
        const detail = cloud(x / 13 + 4.7 * wave, y / 19 - 6 * wave);
        const spine = .6 * x - 49 + 12 * Math.sin(y / 45) + y * .17;
        const density = Math.exp(-Math.abs(spine + wave * 44 - 23) / 15);
        const gas = Math.max(0, detail * wave * 2.4 - .22) * density;
        const filaments = Math.exp(-Math.abs(detail - .54) * 18) * gas;
        const i = 4 * (y * 110 + x);
        image.data[i] = 7 + wave * 15 + gas * 93 + filaments * 88;
        image.data[i + 1] = 12 + wave * 18 + gas * 126 + filaments * 84;
        image.data[i + 2] = 30 + wave * 32 + gas * 169 + filaments * 70;
        image.data[i + 3] = 255;
      }
    }
    ctx.putImageData(image, 0, 0);
    for (let i = 0; i < 325; i++) {
      const x = 110 * hash(i, 7), y = 230 * hash(i, 2);
      const s = .38 + 1.2 * hash(i, 11);
      ctx.globalAlpha = .28 + .72 * hash(i, 19);
      ctx.fillStyle = i % 7 ? '#d6e8ff' : '#ffe1bd';
      ctx.fillRect(x, y, s, s);
    }
    ctx.globalAlpha = 1;
    flare(ctx, 65, 63, 5, 7, '#d5edff');
    flare(ctx, 30, 139, 3, 4, '#ebeeff');
  });

  const rail = surface(150, 1080, ctx => {
    ctx.fillStyle = '#0d101e';
    ctx.fillRect(0, 0, 150, 1080);
    line(ctx, .5, 0, .5, 1080, '#d2d6e3');
    line(ctx, 5.5, 0, 5.5, 1080, '#66728c');
    line(ctx, 141.5, 0, 141.5, 1080, '#8891ab');
    for (const mirror of [false, true]) {
      ctx.save();
      if (mirror) {
        ctx.translate(0, 1080);
        ctx.scale(1, -1);
      }
      const slit = new Path2D();
      slit.moveTo(24, 0);
      slit.lineTo(24, 162);
      slit.arc(76, 162, 52, Math.PI, 0, true);
      slit.lineTo(128, 0);
      ctx.save();
      ctx.clip(slit);
      ctx.drawImage(nebula, 22, 0);
      ctx.restore();
      ctx.lineWidth = 1.15;
      ctx.strokeStyle = '#e2e9ff';
      ctx.stroke(slit);
      ctx.strokeStyle = '#617190';
      ctx.lineWidth = .8;
      ctx.beginPath();
      ctx.arc(76, 162, 57, .18, Math.PI - .18);
      ctx.stroke();
      line(ctx, 76, 205, 76, 225, '#cedbe9');
      line(ctx, 69, 221, 83, 221, '#b9c2d3');
      for (let i = 0; i < 20; i++) {
        const y = 12 + i * 12;
        const len = i % 5 ? 2 : 6;
        line(ctx, 11, y, 11 + len, y, '#7c8aa2', .8);
        line(ctx, 137 - len, y, 137, y, '#7c8aa2', .8);
      }
      ctx.restore();
    }

    // Folded wing emblem.
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(76, 280);
      ctx.scale(side, 1);
      const wing = new Path2D('M 0 35 L 51 -19 L 41 2 L 10 31 L 26 20 L 11 38 L 0 42 Z');
      const silver = ctx.createLinearGradient(0, 0, 44, -18);
      silver.addColorStop(0, '#788bb7');
      silver.addColorStop(.57, '#e7e8fd');
      silver.addColorStop(1, '#bcc8dd');
      ctx.fillStyle = silver;
      ctx.fill(wing);
      line(ctx, 3, 30, 45, -12, '#7a84ae');
      ctx.restore();
    }
    flare(ctx, 76, 284, 7, 12, '#f2d59e');
    line(ctx, 23, 345, 128, 345, '#75829b');
    for (let i = 0; i < 4; i++) {
      line(ctx, 26 + i * 5, 341, 28 + i * 5, 338, '#ccd9eb');
    }
    ctx.save();
    ctx.translate(76, 445);
    const shield = new Path2D('M -41 -47 L -26 -52 L 0 -48 L 26 -52 L 41 -47 L 39 2 Q 36 26 0 51 Q -36 26 -39 2 Z');
    ctx.fillStyle = '#1b233c';
    ctx.fill(shield);
    ctx.strokeStyle = '#dfdfdf';
    ctx.lineWidth = 1.6;
    ctx.stroke(shield);
    ctx.save();
    ctx.scale(.88, .9);
    ctx.strokeStyle = '#697d9f';
    ctx.lineWidth = 1;
    ctx.stroke(shield);
    ctx.restore();
    ctx.beginPath();
    ctx.ellipse(0, -1, 32, 10, -.64, 0, tau);
    ctx.strokeStyle = '#f3cd93';
    ctx.stroke();
    const jewel = ctx.createLinearGradient(-12, -24, 16, 22);
    jewel.addColorStop(0, '#f1f4ff');
    jewel.addColorStop(.35, '#a4e9ff');
    jewel.addColorStop(.71, '#ac96ef');
    jewel.addColorStop(1, '#f3a6da');
    flare(ctx, 0, 0, 21, 32, jewel);
    ctx.restore();

    ctx.fillStyle = '#dfe3ef';
    ctx.fillRect(12, 529, 124, 47);
    ctx.fillStyle = '#0d1020';
    ctx.textAlign = 'center';
    ctx.font = 'bold 15px "Arial Narrow", Arial, sans-serif';
    ctx.fillText('MILLION-TOKEN', 74, 549);
    ctx.font = 'bold 13px ' + mono;
    ctx.fillText('HORIZON // 04', 74, 566);
    for (const side of [14, 135]) {
      for (let i = 0; i < 5; i++) {
        const y = 612 + i * 37;
        line(ctx, side - 2.5, y, side + 2.5, y, '#a5b8d2');
        if (i % 2 === 0) line(ctx, side, y - 2.5, side, y + 2.5, '#a5b8d2');
      }
    }
    line(ctx, 28, 609, 122, 609, '#8790a5');
    line(ctx, 28, 767, 122, 767, '#8790a5');
    for (let i = 0; i < 7; i++) {
      const x = 30 + i * 15;
      line(ctx, x, 770, x, 773 + (i % 3 === 0 ? 3 : 0), '#b5bfd1');
    }
    ctx.textAlign = 'left';
    ctx.font = '10px ' + mono;
    ctx.fillStyle = '#c2cddd';
    ctx.fillText('00', 27, 793);
    ctx.textAlign = 'right';
    ctx.fillText('06', 122, 793);
  });

  const orbits = [
    [153, 47, -.40, .35, '#c8d6fb', 1.45],
    [147, 64, .72, 2.6, '#ffd39b', 1.35],
    [137, 47, -1.09, 5.0, '#c4d4ec', 1.05],
    [157, 53, -.37, .35, '#909dc4', .6],
  ];

  function drawRing(ctx, orbit, phase, front) {
    const [major, minor, tilt, offset, color, width] = orbit;
    const angle = tilt + .30 * Math.sin(phase + offset);
    const depth = minor + 15 * Math.cos(phase + offset);
    const from = front ? 0 : Math.PI;
    ctx.save();
    ctx.rotate(angle);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.globalAlpha = front ? .95 : .62;
    ctx.beginPath();
    ctx.ellipse(0, 0, major, depth, 0, from, from + Math.PI);
    ctx.stroke();
    if (width > .8) {
      const marker = (phase + offset) % tau;
      if ((marker < Math.PI) === front) {
        ctx.globalAlpha = 1;
        ctx.lineWidth = width + 1.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, major, depth, 0, marker, marker + .12);
        ctx.stroke();
        const x = major * Math.cos(marker), y = depth * Math.sin(marker);
        ctx.fillStyle = '#fff4d7';
        ctx.beginPath();
        ctx.arc(x, y, 2.3, 0, tau);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawHorizon(ctx, phase) {
    ctx.save();
    ctx.translate(1475, 340);
    ctx.drawImage(apparatusBed, -227, -227);
    for (const orbit of orbits) drawRing(ctx, orbit, phase, false);
    ctx.drawImage(planet, -117, -117);
    for (const orbit of orbits) drawRing(ctx, orbit, phase, true);
    const pulse = .5 + .5 * Math.sin(phase);
    const light = ctx.createRadialGradient(0, 0, .5, 0, 0, 19 + 6 * pulse);
    light.addColorStop(0, '#fff4dce0');
    light.addColorStop(.28, '#efc38765');
    light.addColorStop(1, '#85bcf400');
    ctx.fillStyle = light;
    ctx.fillRect(-26, -26, 52, 52);
    flare(ctx, 0, 0, 12 + 4 * pulse, 17 + 3 * pulse, '#fff7d9');
    ctx.restore();

    ctx.save();
    ctx.font = 'bold 13px ' + mono;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0c1020';
    ctx.fillRect(1333, 515, 284, 25);
    line(ctx, 1333, 515.5, 1617, 515.5, '#8592ac');
    ctx.fillStyle = '#e2e7f4';
    ctx.fillText('ORIGIN_04 // 10M CONTEXT HORIZON', 1475, 532);
    ctx.fillStyle = '#f6d497';
    ctx.fillRect(1324, 516, 4, 23);
    ctx.drawImage(rail, 1770, 0);
    const grad = ctx.createLinearGradient(1798, 0, 1892, 0);
    grad.addColorStop(0, '#76cde0');
    grad.addColorStop(1, '#b4a9eb');
    for (let i = 0; i < 17; i++) {
      const y = 619 + i * 8.5;
      const extent = (13 + 71 * (.5 + .5 * Math.sin(i * .38 - phase)) *
        (.72 + .28 * Math.cos(i * .13 + phase * 2)));
      ctx.fillStyle = '#343c53';
      ctx.fillRect(1798, y, 94, 2);
      ctx.fillStyle = grad;
      ctx.fillRect(1798, y, extent, 2);
      ctx.fillStyle = '#e1e3fa';
      ctx.fillRect(1798 + extent + 2, y - .5, 2, 3);
    }
    ctx.restore();
  }

  return function drawApparatus(ctx, phase, visible, orb) {
    if (visible) drawHorizon(ctx, phase);
    if (orb) {
      const dx = 1475 - orb.x, dy = 340 - orb.y;
      const portion = 179 / Math.hypot(dx, dy);
      line(ctx, 1475 - dx * portion, 340 - dy * portion, 1475, 340, '#caf8ff76', .85);
    }
  };
})();
