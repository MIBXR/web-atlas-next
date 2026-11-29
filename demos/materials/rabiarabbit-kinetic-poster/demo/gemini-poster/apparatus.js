window.drawApparatus = (() => {
  const sector = Math.PI / 3;
  const mono = 'Consolas, "Courier New", monospace';
  const colors = ['#58B8FF', '#668DFF', '#8C6BFF', '#B8A4FF'];
  const channels = ['TXT', 'VIS', 'AUD', 'COD'];

  function stroke(ctx, x, y, endX, endY, color, width = 1) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(endX, endY);
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  function polygon(ctx, points, fill, edge, width = 1) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (edge) {
      ctx.strokeStyle = edge;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }

  function point(radius, angle) {
    return [radius * Math.cos(angle), radius * Math.sin(angle)];
  }

  function hex(radius, angle = 0) {
    return Array.from({length: 6}, (_, i) => point(radius, i * sector + angle));
  }

  function plate(width, height, paint) {
    const sheet = document.createElement('canvas');
    sheet.width = width;
    sheet.height = height;
    paint(sheet.getContext('2d'));
    return sheet;
  }

  const housing = plate(420, 418, ctx => {
    ctx.translate(204, 197);
    const silver = ctx.createLinearGradient(-132, -124, 105, 151);
    silver.addColorStop(0, '#E6EEFF');
    silver.addColorStop(.23, '#6b8eb9');
    silver.addColorStop(.48, '#243246');
    silver.addColorStop(.69, '#8494bf');
    silver.addColorStop(1, '#c5cbd4');
    polygon(ctx, hex(164), '#101a2d', silver, 2);
    polygon(ctx, hex(159), silver);
    polygon(ctx, hex(156), '#152237', '#becdf2', .7);
    polygon(ctx, hex(143), '#0b1222', '#708ca8');

    for (let side = 0; side < 6; side++) {
      const a = point(155, side * sector);
      const b = point(155, (side + 1) * sector);
      for (let i = 2; i < 24; i++) {
        const t = i / 24;
        const x = a[0] + (b[0] - a[0]) * t;
        const y = a[1] + (b[1] - a[1]) * t;
        const depth = i % 4 === 0 ? .943 : .975;
        stroke(ctx, x, y, depth*x, depth*y, i % 4 ? '#8599af96' : '#E6EEFF', .85);
      }
    }
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        ctx.save();
        ctx.scale(sx, sy);
        stroke(ctx, 155, 164.5, 181.5, 164.5, '#c8d3e7', 1.5);
        stroke(ctx, 181.5, 165, 181.5, 143, '#c8d3e7', 1.5);
        stroke(ctx, 166, 160, 177, 160, '#6b91b4');
        ctx.fillStyle = '#B8A4FF';
        ctx.fillRect(176, 154, 2, 2);
        ctx.restore();
      }
    }
    ctx.fillStyle = '#58B8FF';
    ctx.fillRect(-171, -2, 11, 4);
    ctx.fillStyle = '#E6EEFF';
    ctx.fillRect(160, -1, 10, 2);
    ctx.fillStyle = '#d8e2f6';
    ctx.fillRect(-156, 177, 312, 25);
    ctx.fillStyle = '#0c1528';
    ctx.fillRect(-152, 181, 11, 17);
    ctx.font = 'bold 14px ' + mono;
    ctx.fillText('CHAMBER_04 // 10M PRISM MATRIX', -134, 194);
    for (let x = 137; x < 151; x += 4) ctx.fillRect(x, 181, 1.5, 17);
  });

  function blades(ctx, outer, inner, angle, light) {
    for (let i = 0; i < 6; i++) {
      const a = angle + i * sector;
      const shine = .5 + .5 * Math.cos(a + 2.2);
      const value = Math.round(20 + 52 * shine);
      const face = 'rgb(' + value + ',' + (value + 13) + ',' + (value + 35) + ')';
      const lead = point(outer, a);
      const tip = point(inner, a + .58);
      polygon(ctx, [lead, point(outer, a + sector), point(inner, a + sector + .58), tip],
        face, '#0e172b', 1.1);
      stroke(ctx, ...lead, ...tip, light, 1.3);
    }
  }

  function crystal(ctx, phase) {
    const rim = Array.from({length: 4}, (_, i) => {
      const a = i * Math.PI / 2 + phase / 4 + .3;
      const x = 53 * Math.cos(a), z = Math.sin(a);
      return {x: x - 4*z, y: 16*z + x*.16, z};
    });
    const facets = rim.map((a, i) => ({a, b: rim[(i + 1) % 4]}));
    facets.sort((p, q) => (p.a.z + p.b.z) - (q.a.z + q.b.z));
    for (const {a, b} of facets) {
      const depth = (a.z + b.z) / 2;
      const midX = (a.x + b.x) / 2;
      const paint = ctx.createLinearGradient(10, -65, -12, 72);
      paint.addColorStop(0, '#e6eeffcd');
      const facing = (midX + 40) / 80;
      paint.addColorStop(.45, `rgba(${88 + 96*facing},${184 - 20*facing},255,.43)`);
      paint.addColorStop(1, '#5377c82b');
      const join = [[a.x, a.y], [b.x, b.y]];
      polygon(ctx, [[13,-66], ...join], paint, depth > 0 ? '#e6eeffd9' : '#668dff68', 1.2);
      polygon(ctx, [[-13,68], ...join], depth > 0 ? '#b8a4ff50' : '#8c6bff36', '#a7c2ff9c', .9);
    }
  }

  function chamber(ctx, phase) {
    ctx.save();
    ctx.translate(1488, 342);
    ctx.drawImage(housing, -204, -197);
    blades(ctx, 140, 120, phase / 6 + .10, '#a1b8d1bd');
    blades(ctx, 112, 94, -phase / 6 + .26, '#b8a4ff85');

    ctx.save();
    polygon(ctx, hex(94, -phase / 6 + .84));
    ctx.clip();
    const glass = ctx.createLinearGradient(-52, -76, 69, 83);
    glass.addColorStop(0, '#304364');
    glass.addColorStop(.32, '#10263f');
    glass.addColorStop(.76, '#212546');
    glass.addColorStop(1, '#141d32');
    ctx.fillStyle = glass;
    ctx.fillRect(-94, -94, 188, 188);
    for (let k = -90; k <= 90; k += 10) {
      const ink = k % 30 === 0 ? '#8eafce55' : '#779dbc2e';
      stroke(ctx, k, -90, k, 90, ink, .75);
      stroke(ctx, -90, k, 90, k, ink, .75);
    }
    const scan = -40 + 54 * (1 - Math.cos(phase));
    for (let i = 0; i < 4; i++) {
      const y = scan + (i - 1.5) * 2.5;
      stroke(ctx, -95, y, 95, y, colors[i] + '85', 1.1);
    }
    crystal(ctx, phase);
    ctx.restore();
    stroke(ctx, -161, 0, -29, 0, '#58b8ff7a');
    stroke(ctx, -29, 0, -4, 11, '#e6eeffcd', 1.5);
    stroke(ctx, -4, 11, 60, -40, '#b8a4ffb3', 1.15);

    const lock = Math.exp(-((scan + 40) ** 2) / 36);
    ctx.save();
    ctx.translate(60, -40);
    const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, 10 + 8*lock);
    glow.addColorStop(0, '#E6EEFF');
    glow.addColorStop(.28, '#668dff72');
    glow.addColorStop(1, '#8c6bff00');
    ctx.fillStyle = glow;
    ctx.fillRect(-18, -18, 36, 36);
    ctx.strokeStyle = '#B8A4FF';
    ctx.lineWidth = 1;
    ctx.strokeRect(-4.5, -4.5, 9, 9);
    ctx.fillStyle = '#f7f1dc';
    ctx.globalAlpha = .55 + .45 * lock;
    ctx.fillRect(-2.5, -2.5, 5, 5);
    ctx.restore();

    stroke(ctx, 65, -45, 102, -91, '#a6bde2a8');
    stroke(ctx, 102, -91, 181, -91, '#a6bde2a8');
    ctx.fillStyle = '#101522f5';
    ctx.fillRect(30, -110, 153, 17);
    ctx.fillStyle = '#E6EEFF';
    ctx.font = 'bold 11px ' + mono;
    ctx.fillText('NEEDLE LOCKED @ 9.84M', 35, -98);
    ctx.restore();
  }

  function cutWindow(ctx, mirrored) {
    ctx.save();
    if (mirrored) {
      ctx.translate(0, 1080);
      ctx.scale(1, -1);
    }
    const aperture = [[17,43], [88,43], [124,79], [124,154], [61,221], [17,177]];
    const glass = ctx.createLinearGradient(21, 51, 113, 171);
    glass.addColorStop(0, '#172641');
    glass.addColorStop(.45, '#0b1126');
    glass.addColorStop(.71, '#191934');
    glass.addColorStop(1, '#10192b');
    polygon(ctx, aperture, glass, '#829bc3', .9);
    ctx.clip();
    polygon(ctx, [[17,43], [88,43], [60,139]], '#668dff0c');
    polygon(ctx, [[60,139], [124,79], [124,154], [61,221]], '#8c6bff0c');
    for (let x = -180; x < 335; x += 15) {
      stroke(ctx, x, 43, x + 178, 221, '#a7c2ed25', .65);
      stroke(ctx, x, 43, x - 97, 221, '#829ed12f', .65);
    }
    for (const [x, y] of aperture) stroke(ctx, 60, 139, x, y, '#bbc9ee5c', .75);
    stroke(ctx, 19, 47, 87, 47, '#e6eeff7a');
    stroke(ctx, 87, 47, 120, 80, '#aecffa85');
    stroke(ctx, 120, 153, 61, 216, '#a58ae27a');
    ctx.restore();
  }

  const rail = plate(140, 1080, ctx => {
    ctx.fillStyle = '#0b1120';
    ctx.fillRect(0, 0, 140, 1080);
    ctx.strokeStyle = '#b7c6de';
    ctx.strokeRect(.5, 15.5, 139, 1049);
    stroke(ctx, 5.5, 16, 5.5, 1064, '#3a4966');
    for (const y of [31, 236, 350, 529, 693, 844, 1049]) {
      stroke(ctx, 13, y, 128, y, '#7790ac80');
      ctx.fillStyle = '#c9d4ec';
      ctx.fillRect(13, y - 1, 10, 2);
    }
    cutWindow(ctx, false);
    cutWindow(ctx, true);

    const scale = ctx.createLinearGradient(0, 251, 0, 334);
    scale.addColorStop(0, '#58B8FF');
    scale.addColorStop(.5, '#668DFF');
    scale.addColorStop(1, '#B8A4FF');
    ctx.fillStyle = scale;
    ctx.fillRect(23, 251, 5, 83);
    for (let i = 0; i <= 20; i++) {
      const y = 253 + 4*i;
      stroke(ctx, 32, y, i % 5 === 0 ? 56 : 39, y, '#a3b4d1', .75);
    }
    ctx.font = '12px ' + mono;
    ctx.fillStyle = '#c8d4ea';
    for (const [i, label] of ['420nm', '550nm', '680nm'].entries()) {
      ctx.fillText(label, 68, 257 + i*40);
    }

    ctx.save();
    ctx.translate(71, 412);
    const diamond = [[0,-47], [9,-10], [35,0], [9,10], [0,47], [-9,10], [-35,0], [-9,-10]];
    polygon(ctx, diamond, null, '#b8c9e4', 1.25);
    polygon(ctx, [[0,-13], [10,0], [0,13], [-10,0]], null, '#b8a4ffc4', .85);
    for (let i = 0; i < 4; i++) {
      const tip = diamond[i * 2];
      const corner = diamond[i * 2 + 1];
      stroke(ctx, ...tip, tip[0]*.28, tip[1]*.28, colors[i] + 'b0');
      stroke(ctx, ...corner, tip[0]*.28, tip[1]*.28, '#c4d7e175', .75);
    }
    stroke(ctx, -9, -10, 0, -47, '#e6eeffdb', 1.4);
    ctx.restore();

    ctx.fillStyle = '#dce5f8';
    ctx.fillRect(6, 479, 133, 32);
    ctx.fillStyle = '#10192a';
    ctx.font = 'bold 12px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MULTIMODAL PRISM // 04', 72, 499, 125);
    ctx.textAlign = 'left';
    ctx.font = 'bold 12px ' + mono;
    channels.forEach((name, i) => {
      const y = 555 + i * 36;
      ctx.fillStyle = '#c7d3ec';
      ctx.fillText(name, 15, y + 4);
      ctx.fillStyle = '#273550';
      ctx.fillRect(46, y - 2, 79, 4);
    });

    ctx.fillStyle = '#E6EEFF';
    ctx.fillText('99.7% RECALL', 15, 716);
    stroke(ctx, 24, 732, 24, 827, '#94a7c6');
    for (let j = 0; j <= 40; j++) {
      const y = 733 + j * 2.3;
      stroke(ctx, 24, y, j % 4 === 0 ? 43 : 32, y, '#acbfdf98', .75);
    }
    for (let j = 0; j < 10; j++) {
      const y = 733 + j * 9.6;
      ctx.fillStyle = j === 0 ? '#d3def8' : '#8599be';
      ctx.fillRect(58, y, 42, 6);
      ctx.fillStyle = '#3a4664';
      ctx.fillRect(102, y, 16, 6);
    }
    stroke(ctx, 17, 733.5, 119, 733.5, '#b8a4ffc0');
  });

  function instruments(ctx, phase) {
    ctx.save();
    ctx.translate(1768, 0);
    ctx.drawImage(rail, 0, 0);
    channels.forEach((_, i) => {
      const y = 555 + i * 36;
      const level = 43 + i*5 + 5*Math.sin(phase + i*1.7) + 1.8*Math.cos(2*phase - i);
      ctx.fillStyle = colors[i];
      ctx.fillRect(46, y - 2, level, 4);
      ctx.fillStyle = '#e6eeffd9';
      ctx.fillRect(47 + level, y - 3, 1, 6);
    });
    ctx.restore();
  }

  return function drawApparatus(ctx, phase) {
    chamber(ctx, phase);
    instruments(ctx, phase);
  };
})();
