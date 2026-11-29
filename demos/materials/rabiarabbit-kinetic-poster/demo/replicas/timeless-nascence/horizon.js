window.drawHorizon = (() => {
  const turn = 2 * Math.PI;
  const ink = '#090e18';
  const cobalt = '#2148d9';
  let seed = 405;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function surface(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas.getContext('2d');
  }
  function line(ctx, path, color, width = 1) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke(new Path2D(path));
  }
  function fill(ctx, path, color) {
    ctx.fillStyle = color;
    ctx.fill(new Path2D(path));
  }
  function glow(ctx, x, y, radius, stops) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    for (const [at, color] of stops) gradient.addColorStop(at, color);
    ctx.fillStyle = gradient;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  function sparkle(ctx, x, y, width, height, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(width, height);
    fill(ctx, 'M0 -1 Q.045 -.1 .12 -.075 L1 0 Q.15 .035 .075 .1 L0 1 Q-.04 .17 -.11 .075 L-1 0 Q-.15 -.03 -.075 -.1Z', color);
    ctx.restore();
  }

  const nebula = surface(458, 380);
  const pixels = nebula.createImageData(458, 380);
  const bands = [
    [0, [5, 12, 38], [8, 10, 39]], [44, [2, 15, 60], [8, 9, 62]],
    [68, [4, 25, 112], [27, 22, 112]], [90, [10, 45, 161], [67, 33, 164]],
    [99.3, [7, 57, 182], [88, 56, 186]], [100.3, [36, 126, 211], [159, 103, 222]],
    [123.8, [43, 100, 249], [191, 74, 253]], [125.1, [160, 134, 246], [167, 133, 233]],
    [140, [194, 156, 249], [205, 153, 250]], [151, [179, 164, 236], [188, 167, 242]],
    [163, [154, 178, 242], [174, 185, 246]], [173, [175, 186, 244], [167, 184, 241]],
    [181, [190, 200, 242], [189, 201, 239]], [194, [209, 216, 244], [213, 217, 245]]
  ];
  for (let y = -190; y < 190; y++) {
    const rowJitter = (random() - .24) * Math.exp(-Math.abs(y) / 30);
    for (let x = -229; x < 229; x++) {
      const distance = Math.hypot(x, y);
      const smear = Math.max(0, Math.min(1, (distance - 142) / 27));
      const radius = distance - smear * (14 * rowJitter + 5 * Math.sin(y * 1.4) * Math.exp(-Math.abs(y) / 41));
      if (radius >= 194) continue;
      let j = 1;
      while (radius > bands[j][0]) j++;
      const [r0, cool0, warm0] = bands[j - 1];
      const [r1, cool1, warm1] = bands[j];
      const mix = (radius - r0) / (r1 - r0);
      const tint = Math.max(0, Math.min(1, .5 + (x * .69 + y * .8) / 137));
      const scan = radius > 100 && radius < 158 ? Math.sin(y * 1.62) * 5.5 + 1.5 * Math.sin(y * .6) : 0;
      const grain = (random() - .5) * 2.2;
      const scattering = Math.exp(-((radius - 102) ** 2) / 91) * Math.max(0, y / 115);
      const i = ((y + 190) * 458 + x + 229) * 4;
      for (let c = 0; c < 3; c++) {
        const cool = cool0[c] + (cool1[c] - cool0[c]) * mix;
        const warm = warm0[c] + (warm1[c] - warm0[c]) * mix;
        pixels.data[i + c] = cool + (warm - cool) * tint + scan + grain + scattering * [29,46,9][c];
      }
      pixels.data[i + 3] = 255 * Math.max(0, Math.min(1, (186 - radius) / 11));
    }
  }

  const beam = surface(586, 52);
  const light = beam.createImageData(586, 52);
  for (let x = -376; x < 210; x++) {
    const length = Math.max(0, 1 - ((x + 83) / 293) ** 2);
    const wing = Math.exp(-((x + 219) ** 2) / 8800);
    const core = Math.exp(-(x ** 2) / 29700);
    const glint = Math.exp(-((x + 263) ** 2) / 650);
    for (let y = -26; y < 26; y++) {
      const spread = length * (.87 * Math.exp(-(y ** 2) / (28 + wing * 36)) + .11 * Math.exp(-(y ** 2) / 170));
      const white = (.16 + .68 * core + .85 * glint) * Math.exp(-(y ** 2) / (2 + wing * 2.3));
      const i = 4 * ((y + 26) * 586 + x + 376);
      light.data[i] = 58 + 160 * white;
      light.data[i+1] = 126 + 120 * white + 14 * core;
      light.data[i+2] = 246;
      light.data[i+3] = 255 * Math.min(1, spread + white * length * .4);
    }
  }
  beam.putImageData(light, 0, 0);
  nebula.putImageData(pixels, 0, 0);
  for (let y = -109; y < 110; y += 1 + random() * 2) {
    const spread = Math.exp(-Math.abs(y) / 58);
    const edge = Math.sqrt(161 ** 2 - y ** 2);
    for (const side of [-1, 1]) {
      const center = 229 + side * (edge + 4 * random());
      const reach = 25 + spread * (15 + 32 * random());
      const streak = nebula.createLinearGradient(center - reach, 0, center + reach, 0);
      const rgb = random() > .48 ? '69,106,228' : '193,231,254';
      streak.addColorStop(0, `rgba(${rgb},0)`);
      streak.addColorStop(.5, `rgba(${rgb},${spread * (.24 + random() * .48)})`);
      streak.addColorStop(1, `rgba(${rgb},0)`);
      nebula.fillStyle = streak;
      nebula.fillRect(center - reach, 190 + y, 2 * reach, .7 + random() * 1.8);
    }
  }

  const sky = surface(266, 266);
  sky.translate(133, 133);
  for (let i = 0; i < 420; i++) {
    const radius = Math.sqrt(random()) * 125;
    const a = random() * turn;
    const size = .42 + random() ** 3 * 1.65;
    sky.fillStyle = radius > 98 && random() > .35 ? '#101e50' : ['#ecefff', '#c1c9ec', '#f3e488'][i % 3];
    sky.globalAlpha = .55 + .45 * random();
    sky.fillRect(radius * Math.cos(a), radius * Math.sin(a), size, size);
  }

  const fixtures = surface(624, 429);
  fixtures.translate(377, 213);
  for (const [radius, color, dashes] of [[210, '#a0afdb', []], [176, '#939bd3', [5, 5]], [148.7, '#9d75bb', []]]) {
    fixtures.strokeStyle = color;
    fixtures.lineWidth = .65;
    fixtures.setLineDash(dashes);
    fixtures.beginPath();
    fixtures.arc(0, 0, radius, 0, turn);
    fixtures.stroke();
  }
  fixtures.setLineDash([]);
  fixtures.save();
  for (let i = 0; i < 72; i++) {
    const major = i % 6 === 0;
    line(fixtures, major ? 'M0 -140V-158' : 'M0 -143.7V-148.5',
      i % 36 === 0 ? '#f7df55' : major ? '#6772bf' : '#a18bc4', major ? 1.1 : .6);
    fixtures.rotate(turn / 72);
  }
  fixtures.restore();
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      fixtures.save();
      fixtures.scale(sx, sy);
      line(fixtures, 'M159 -149 L166 -155 L183 -134 L176 -128', '#252831', 1);
      fixtures.restore();
    }
  }
  for (const [x, y, w, h] of [[-224,-48,24,29],[219,92,17,23],[86,-115,15,17]]) {
    fixtures.save();
    fixtures.translate(x, y);
    fixtures.rotate(-.15);
    sparkle(fixtures, 0, 0, w, h, '#fff');
    fill(fixtures, `M0 0 L0 ${-h} L${w * .19} ${-h * .17} L${w} 0Z`, '#d7dce9');
    fill(fixtures, `M0 0 L0 ${h} L${-w * .17} ${h * .16} L${-w} 0Z`, '#dce1e9');
    fixtures.restore();
  }
  for (const [x, y, h] of [[-176,-80,15],[152,87,11]]) {
    sparkle(fixtures, x, y, h * 1.2, h, '#eee477');
    sparkle(fixtures, x, y, h * .77, h * .95, '#476ba6');
    sparkle(fixtures, x, y, h * .32, h * .37, '#143686');
  }

  function maskStars(ctx, slot) {
    const fork = new Path2D(`M-80 -2H-39V${slot} A10 10 0 0 0 -19 ${slot}V-2H19V${slot} A10 10 0 0 0 39 ${slot}V-2H80V188 A80 80 0 0 1 -80 188Z`);
    ctx.save();
    ctx.clip(fork);
    ctx.fillStyle = ink;
    ctx.fillRect(-81, -2, 162, 272);
    for (let i = 0; i < 1670; i++) {
      const x = random() * 160 - 80, y = random() * 270 - 2;
      const r = .18 + 1.35 * random() ** 3;
      ctx.fillStyle = `rgba(243,245,255,${.28 + .72 * random()})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, turn);
      ctx.fill();
    }
    ctx.restore();
  }
  function chevron(ctx, x, y, scale, mirror = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale * mirror, scale);
    fill(ctx, 'M-40 0L-1.1 32V60H-3.2V41L-40 21Z', ink);
    fill(ctx, 'M40 0L1.1 32V60H3.2V41L40 21Z', cobalt);
    ctx.restore();
  }
  const panel = surface(191, 1080);
  panel.translate(94, 0);
  line(panel, 'M-93.2 18V285 M-93.2 322V1062', '#a3a8b2', 1);
  maskStars(panel, 157);
  panel.save();
  panel.translate(0, 1102);
  panel.scale(1, -1);
  maskStars(panel, 172);
  panel.restore();
  chevron(panel, 0, 294, 1);
  const shield = 'M-73 408.7H73.5V559Q0 642 -73 559Z';
  fill(panel, shield, '#fff');
  line(panel, shield, ink, 1.7);
  panel.save();
  panel.translate(0, 508.5);
  line(panel, 'M41 -29 C-24 -75 -86 -26 -47 21 C-25 50 27 56 50 30 M-59 24 C-34 -30 61 -72 61 -34 C61 1 18 28 -25 43', '#08090d', 1.55);
  line(panel, 'M-46 0 C-46 -22 -17 -32 -1 -1 C15 31 46 25 46 0 C46 -24 15 -31 0 -1 C-16 31 -46 22 -46 0Z', '#080911', 7.7);
  fill(panel, 'M0 -60L8 -9L57 0L8 8L0 59L-9 8L-57 0L-9 -9Z', '#090911');
  fill(panel, 'M0 -26L2.6 -2.4L24 0L2.6 2.3L0 26L-2.6 2.3L-24 0L-2.6 -2.4Z', '#f6e65b');
  panel.restore();
  panel.fillStyle = ink;
  panel.fillRect(-75, 628.5, 150, 16.5);
  panel.font = 'bold 8.4px Consolas, monospace';
  panel.fillStyle = '#ffed69';
  panel.fillText('TIMELESS NASCENCE // 05', -67.5, 639.1);
  chevron(panel, -35, 658, .415);
  chevron(panel, 36, 658, .415, -1);
  const glyphs = [
    'M-3.8 12L.3 0 M.7 12L5 0', 'M-5.8 12V4L0 0L5.8 4V12',
    'M-5.8 12V.5H5.8V6 M1 8H2V7H1Z', 'M-5 1H5V11.7H-5Z M0 -1V5'
  ];
  for (const [x, types, color] of [[-55,[0,1,2,3,1,0,2],ink],[54,[1,1,1,3,2,2,0],cobalt]]) {
    panel.save();
    panel.translate(x, 708.5);
    for (const g of types) {
      line(panel, glyphs[g], color, .8);
      panel.translate(0, 16.4);
    }
    panel.restore();
  }

  function pose(a, b, c, angle) {
    const mean = (a + b + c) / 3;
    return mean + (a - mean) * Math.cos(angle) + (b - c) / Math.sqrt(3) * Math.sin(angle);
  }
  // The same projected ellipse carries a pearl face and an open, subdivided rim.
  function orbit(ctx, cx, cy, rx, rise, ry, start, end, width, color, wires, spin) {
    const at = (u, offset) => {
      const cs = Math.cos(u), sn = Math.sin(u);
      const dx = -rx * sn, dy = -rise * sn + ry * cs;
      const length = Math.hypot(dx, dy);
      offset *= width > 12 ? .26 + .74 * Math.abs(cs) : .53 + .47 * Math.abs(cs);
      return [cx + rx * cs - dy / length * offset, cy + rise * cs + ry * sn + dx / length * offset];
    };
    function edge(a, b, offset, first) {
      const steps = Math.ceil(Math.abs(b - a) * 30);
      for (let i = 0; i <= steps; i++) {
        const point = at(a + (b - a) * i / steps, offset);
        if (!i && first) ctx.moveTo(...point);
        else ctx.lineTo(...point);
      }
    }
    const from = start + wires[0] * (end - start), to = end - wires[1] * (end - start);
    ctx.fillStyle = color;
    ctx.beginPath();
    edge(from, to, -width / 2, true);
    edge(to, from, width / 2, false);
    ctx.closePath();
    ctx.fill();
    for (const [lo, hi, tint] of [[-.5,-.42,'rgba(75,108,172,.35)'],[-.42,-.22,'rgba(117,146,196,.19)'],[-.12,.14,'rgba(244,252,255,.21)'],[.14,.21,'rgba(255,255,255,.55)'],[.42,.5,'rgba(118,150,188,.20)']]) {
      ctx.fillStyle = tint;
      ctx.beginPath();
      edge(from, to, width * lo, true);
      edge(to, from, width * hi, false);
      ctx.closePath();
      ctx.fill();
    }
    const highlight = ctx.createLinearGradient(-220, 0, 200, 0);
    highlight.addColorStop(0, 'rgba(139,161,194,.12)');
    highlight.addColorStop(.65, 'rgba(255,255,255,.82)');
    highlight.addColorStop(1, 'rgba(133,157,201,.2)');
    ctx.strokeStyle = highlight;
    ctx.lineWidth = .9;
    ctx.beginPath(); edge(from, to, width * .29, true); ctx.stroke();
    for (const [a,b] of [[start,from],[to,end]]) {
      if (a === b) continue;
      const divisions = Math.ceil(Math.abs(b - a) * 36);
      ctx.strokeStyle = 'rgba(64,94,184,.85)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (const offset of [-width / 2, width / 2, -width / 6]) edge(a, b, offset, true);
      for (let i = 0; i <= divisions; i++) {
        const u = a + (b - a) * i / divisions;
        ctx.moveTo(...at(u,-width / 2));
        ctx.lineTo(...at(u,width / 2));
      }
      ctx.stroke();
    }
    const tail = spin - .085;
    const glint = ctx.createLinearGradient(...at(tail, 0), ...at(spin, 0));
    glint.addColorStop(0, 'rgba(207,241,255,0)');
    glint.addColorStop(.8, 'rgba(236,255,255,.9)');
    glint.addColorStop(1, '#fff');
    ctx.strokeStyle = glint;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    edge(tail, spin, 0, true);
    ctx.moveTo(...at(spin, -width * .19));
    ctx.lineTo(...at(spin, width * .19));
    ctx.stroke();
  }

  return function drawHorizon(ctx, phase, opts = {}) {
    const showPortal = opts.portal !== false;
    const showRail = opts.rail !== false;
    const a = phase * turn;
    if (showPortal) {
      ctx.save();
      ctx.translate(1431, 276);
      ctx.drawImage(nebula.canvas, -229, -190);
      ctx.save();
      ctx.rotate(-a);
      ctx.drawImage(sky.canvas, -133, -133);
      ctx.restore();
      ctx.drawImage(fixtures.canvas, -377, -213);

      ctx.drawImage(beam.canvas, -376, -26);
      const pole = ctx.createLinearGradient(0,-101,0,101);
      pole.addColorStop(0,'rgba(211,228,255,0)');
      pole.addColorStop(.42,'rgba(224,234,255,.63)');
      pole.addColorStop(.5,'#fff');
      pole.addColorStop(.58,'rgba(224,234,255,.63)');
      pole.addColorStop(1,'rgba(211,228,255,0)');
      fill(ctx,'M0 -101L1.05 -12L1 11L0 101L-1.1 11L-.85 -13Z',pole);

      const pearl = ctx.createLinearGradient(-245, 115, 200, -100);
      for (const [at,c] of [[0,'#d7dce4'],[.19,'#e1e8ec'],[.36,'#d5e2eb'],[.54,'#f8fbf7'],[.73,'#e9e9de'],[.9,'#f3f4ed'],[1,'#b8cbe2']]) pearl.addColorStop(at,c);
      const ice = ctx.createLinearGradient(-222, 10, 161, -133);
      ice.addColorStop(0,'#a4c6ec'); ice.addColorStop(.28,'#d2e4f3'); ice.addColorStop(.72,'#d8dce8'); ice.addColorStop(1,'#a9c8ed');
      orbit(ctx, 13, 5, 221, pose(10,-3,24,a), pose(150,124,151,a), 2.15, pose(6.66,6.49,6.56,a), 19, ice, [0,.24], a + 4.7);
      orbit(ctx, 6, 7, pose(126,142,164,a), pose(-135,-113,-81,a), pose(4,17,37,a), -.78, 3.88, 3.6, pearl, [0,0], a + 2.5);
      orbit(ctx, 10, 4, pose(251,257,256,a), pose(-76,-45,-24,a), pose(95,110,135,a), pose(-.37,-.34,-.32,a), pose(-5.54,-5.64,-5.59,a), 8, pearl, [.105,.047], .5 - a);

      const intensity = .85 + .15 * Math.cos(a * 2);
      glow(ctx, 0, 0, 30, [[0,'#fff'],[.12,'rgba(247,255,250,.96)'],[.34,`rgba(181,227,235,${.58 * intensity})`],[1,'rgba(68,181,251,0)']]);
      ctx.beginPath(); ctx.arc(0,0,10.4,0,turn);
      ctx.strokeStyle = 'rgba(246,238,102,.88)'; ctx.lineWidth = 1.1; ctx.stroke();
      sparkle(ctx,0,0,16,18,'rgba(248,255,252,.94)');
      ctx.font = 'bold 9.4px Consolas, monospace';
      ctx.fillStyle = '#35383e';
      ctx.fillText('ORIGIN_05 // EVENT HORIZON', -124, -183.4);
      ctx.restore();
    }
    if (showRail) {
      ctx.save();
      ctx.drawImage(panel.canvas, 1700, 0);
      const widths = [56,20,36,20,56,20,36,20,56,20,36,20,56,20,36,20,56];
      for (let i = 0; i < widths.length; i++) {
        const width = widths[i] * (1 + .035 * Math.sin(a) * Math.cos(a + i * .7));
        ctx.fillStyle = i === 9 ? '#efd946' : [0,3,6,12,15].includes(i) ? cobalt : ink;
        ctx.fillRect(1794.5-width/2, 708.8+i*7.48, width, i%5 === 0 ? 3.1 : 1.65);
      }
      ctx.restore();
    }
  };
})();
