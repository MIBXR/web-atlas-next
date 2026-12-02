(() => {
  const silver = '#e2edff';
  const blue = '#9bcbff';
  const lavender = '#bbb6f2';
  const turn = Math.PI * 2;
  const sector = turn / 6;
  const center = [1464, 345];
  const railX = 1838;

  function ink(color, alpha) {
    return color + Math.round(alpha * 255).toString(16).padStart(2, '0');
  }

  function path(points, close = false) {
    const shape = new Path2D();
    shape.moveTo(...points[0]);
    for (const point of points.slice(1)) shape.lineTo(...point);
    if (close) shape.closePath();
    return shape;
  }

  function stroke(ctx, shape, color, width = 1) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke(shape);
  }

  function lines(ctx, commands, color, width) {
    stroke(ctx, new Path2D(commands), color, width);
  }

  function fill(ctx, shape, color) {
    ctx.fillStyle = color;
    ctx.fill(shape);
  }

  function face(ctx, points, color, edge) {
    const shape = path(points, true);
    fill(ctx, shape, color);
    if (edge) stroke(ctx, shape, edge, .8);
  }

  function linear(ctx, from, to, stops) {
    const gradient = ctx.createLinearGradient(...from, ...to);
    for (const [at, color] of stops) gradient.addColorStop(at, color);
    return gradient;
  }

  function glow(ctx, [x, y], radius, color, alpha) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, ink(color, alpha));
    gradient.addColorStop(.38, ink(color, alpha * .34));
    gradient.addColorStop(1, ink(color, 0));
    return gradient;
  }

  function label(ctx, value, x, y, color, size, align = 'left') {
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.font = size + "px Consolas, 'Courier New', monospace";
    ctx.fillText(value, x, y);
  }

  function polar(angle, radius, [x, y] = center) {
    return [x + radius * Math.cos(angle), y + radius * Math.sin(angle)];
  }

  function hexagon(radius, origin = center) {
    return Array.from({ length: 6 }, (_, index) => polar(sector * index, radius, origin));
  }

  function chamberHousing(ctx) {
    const frame = new Path2D('M1251.5 166.5H1688.5L1711.5 189.5V528.5L1688.5 551.5H1251.5L1228.5 528.5V189.5Z');
    fill(ctx, frame, linear(ctx, [1260, 166], [1680, 553], [
      [0, '#121a30a8'], [.45, '#080e20c8'], [1, '#0e1326a6']
    ]));
    stroke(ctx, frame, '#a4b4e13a');
    lines(ctx, 'M1263 172.5H1677 M1235.5 224V486 M1704.5 224V486 M1263 545.5H1677', '#a4b4e123');

    for (const [x, y, dx, dy] of [[1244.5, 182.5, 1, 1], [1695.5, 182.5, -1, 1],
      [1244.5, 535.5, 1, -1], [1695.5, 535.5, -1, -1]]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(dx, dy);
      lines(ctx, 'M0 20V0H23 M4 12V4H14 M28 0H33 M0 25V30', '#d5e3fb91');
      lines(ctx, 'M8 9H11 M9.5 7.5V10.5', '#b1c5ec6a', .7);
      ctx.restore();
    }

    const plate = new Path2D('M1264.5 511.5H1666.5L1681.5 496.5V522.5L1664.5 539.5H1264.5Z');
    fill(ctx, plate, linear(ctx, [0, 510], [0, 540], [[0, '#19253a'], [1, '#0b1021']]));
    stroke(ctx, plate, '#b2c6f06b');
    lines(ctx, 'M1271 514.5H1663 M1598.5 517V534', '#adbbdf43');
    label(ctx, 'CHAMBER_04 // 10M PRISM MATRIX', 1278, 526, '#dce8ff', 13);
    const grating = new Path2D();
    for (let i = 0; i < 12; i++) {
      const x = 1616 + i * 3.8;
      grating.moveTo(x, 521);
      grating.lineTo(x - 4, 531);
    }
    stroke(ctx, grating, '#acbee083', .75);
  }

  function chamberWalls(ctx) {
    const rims = [
      hexagon(174), hexagon(167), hexagon(152),
      hexagon(130, [1467, 348]), hexagon(110, [1464, 346])
    ];
    const bands = [
      ['#3a4c71', '#2b3b58', '#121c35', '#293752', '#293653', '#4a5b80'],
      ['#10192c', '#111a30', '#17223a', '#202948', '#202d4a', '#13203a'],
      ['#253654', '#141e36', '#1d2c48', '#34425e', '#202f4f', '#3e4d6c'],
      ['#0b1528', '#121c32', '#202941', '#192540', '#172640', '#1d2b45']
    ];

    for (const [band, colors] of bands.entries()) {
      const outer = rims[band];
      const inner = rims[band + 1];
      for (const [i, color] of colors.entries()) {
        const next = (i + 1) % 6;
        const bevel = linear(ctx, outer[i], inner[next], [[0, color], [1, '#0b1326']]);
        face(ctx, [outer[i], outer[next], inner[next], inner[i]], bevel, '#7f99c14c');
      }
    }

    for (const [radius, color] of [[174, '#a5b5db9e'], [165, '#8eadd36d'], [153, '#b6cbf480']]) {
      stroke(ctx, path(hexagon(radius), true), color, .8);
    }

    const aperture = path(rims.at(-1), true);
    fill(ctx, aperture, '#090f21');
    fill(ctx, aperture, glow(ctx, center, 111, '#6084cb', .28));
    stroke(ctx, aperture, '#8ba8d98a', .8);

    ctx.save();
    ctx.clip(aperture);
    const grid = new Path2D();
    for (let offset = -105; offset <= 105; offset += 10.5) {
      const x = center[0] + offset;
      const y = center[1] + offset;
      grid.moveTo(x, 246); grid.lineTo(x, 443);
      grid.moveTo(1353, y); grid.lineTo(1575, y);
    }
    stroke(ctx, grid, glow(ctx, center, 128, '#a1b9e4', .37), .65);
    lines(ctx, 'M1353 345.5H1575 M1464.5 248V442 M1383 392L1545 299 M1383 299L1545 392', '#a6c2ef35', .8);
    stroke(ctx, path(hexagon(82), true), '#a9b9e042', .75);
    const marks = new Path2D();
    for (const [x, y] of hexagon(82)) {
      marks.moveTo(x - 3, y); marks.lineTo(x + 3, y);
      marks.moveTo(x, y - 3); marks.lineTo(x, y + 3);
    }
    stroke(ctx, marks, '#bad1f595', .65);
    ctx.restore();

    const graduation = new Path2D();
    for (let i = 0; i < 6; i++) {
      const from = i * sector - .35;
      graduation.moveTo(...polar(from, 142));
      graduation.arc(...center, 142, from, from + .7);
    }
    stroke(ctx, graduation, '#a0b6dd48', .65);

    for (let i = 0; i < 72; i++) {
      const angle = i * turn / 72;
      const major = i % 12 === 0;
      const length = major ? 10 : i % 3 === 0 ? 6 : 3;
      stroke(ctx, path([polar(angle, 142 - length), polar(angle, 142)]),
        major ? '#d0e0ffd1' : '#acbcde8a', major ? 1.1 : .65);
    }
    for (const [text, x, y] of [['180°', 1274, 345], ['000°', 1656, 345], ['240°', 1372, 185],
      ['300°', 1556, 185], ['120°', 1353, 481], ['060°', 1575, 481]]) {
      label(ctx, text, x, y, '#a7bce1b8', 9, 'center');
    }

    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.translate(...polar(i * sector, 161));
      ctx.rotate(i * sector);
      lines(ctx, 'M-3 -6H2V6H-3Z M-.5 -3V3', '#c2d4f4a2', .7);
      ctx.restore();
    }
  }

  function crystal(ctx, phase) {
    const yaw = phase + .28;
    const tilt = .24 + .07 * Math.cos(phase);
    const roll = -.10 + .08 * Math.sin(phase);
    const [cosTilt, sinTilt, cosRoll, sinRoll] = [Math.cos(tilt), Math.sin(tilt), Math.cos(roll), Math.sin(roll)];
    const radii = [1, .93, 1.08, .91, 1.03, .96];
    const colors = [blue, '#b9d1f2', lavender, '#9cadde', blue, '#ada1df'];
    const rings = [[-67, 8], [-56, 21], [-2, 54], [57, 14], [67, 4]].map(([height, radius]) =>
      Array.from({ length: 6 }, (_, i) => {
        const angle = yaw + i * sector;
        const reach = radius * radii[i];
        const x = reach * Math.cos(angle);
        const side = reach * Math.sin(angle);
        const y = height * cosTilt - side * sinTilt;
        const depth = height * sinTilt + side * cosTilt;
        const scale = 365 / (365 - depth);
        return [center[0] + (x * cosRoll - y * sinRoll) * scale,
          center[1] + (x * sinRoll + y * cosRoll) * scale, depth];
      }));

    const facets = [];
    for (let level = 0; level < rings.length - 1; level++) {
      for (let i = 0; i < 6; i++) {
        const next = (i + 1) % 6;
        const vertices = [rings[level][i], rings[level][next], rings[level + 1][next], rings[level + 1][i]];
        const depth = vertices.reduce((sum, vertex) => sum + vertex[2], 0) / 4;
        const light = .5 + .5 * Math.cos(yaw + (i + .5) * sector + 1.8);
        facets.push({vertices, depth, light, level, color: colors[i]});
      }
    }
    for (const cap of [rings[0], rings.at(-1)]) {
      facets.push({vertices: cap, depth: cap.reduce((sum, vertex) => sum + vertex[2], 0) / 6,
        light: .7, level: 0, color: silver});
    }
    facets.sort((a, b) => a.depth - b.depth);
    for (const {vertices, depth, light, level, color} of facets) {
      const points = vertices.map(([x, y]) => [x, y]);
      const clarity = .5 + Math.atan(depth / 20) / Math.PI;
      const reflection = linear(ctx, points[0], points[2], [
        [0, ink(level === 0 ? silver : color, .09 + clarity * light * .69)],
        [.37, ink(color, .07 + clarity * light * .28)],
        [.79, ink('#0b1630', .28 + clarity * .29)],
        [1, ink(color, .08 + clarity * light * .54)]
      ]);
      face(ctx, points, reflection, ink(color, .14 + clarity * (.24 + light * .45)));
      if (level === 1) {
        const [a, b, c, d] = points;
        const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
        const strength = Math.max(0, depth + 6) / 65 * light;
        stroke(ctx, path([mix(a, d, .17), mix(b, c, .69)]), ink(silver, .44 * strength), .75);
      }
    }
    lines(ctx, 'M1448 345.5H1457 M1471 345.5H1480 M1464.5 332V338 M1464.5 352V358', '#d1e3f0ac', .8);
  }

  function lockPlate(ctx) {
    const readout = new Path2D('M1517.5 193.5H1682.5V219.5H1595.5L1551.5 263.5');
    fill(ctx, new Path2D('M1517 193H1683V219H1517Z'), '#0c1325');
    stroke(ctx, readout, '#c0d1ed88');
    lines(ctx, 'M1517.5 193.5v25 M1522.5 216.5h11 M1678.5 198v16', '#a2b8e06e');
    label(ctx, 'NEEDLE LOCKED @ 9.84M', 1669, 206.5, '#e2edff', 12, 'right');
  }

  function lockPoint(ctx, phase) {
    const point = [1542, 273];
    const pulse = .7 + .3 * Math.cos(phase);
    ctx.fillStyle = glow(ctx, point, 24, blue, .58 * pulse);
    ctx.fillRect(1518, 249, 48, 48);
    lines(ctx, 'M1528 273H1538 M1546 273H1556 M1542 259V269 M1542 277V287', '#d3e6ffb8', .85);
    face(ctx, [[1542, 266], [1549, 273], [1542, 280], [1535, 273]], '#09152a48', '#bfdcffbb');
    face(ctx, [[1542, 270], [1545, 273], [1542, 276], [1539, 273]], ink(silver, .75 + .25 * pulse));
  }

  // Gemini sparkle outline from https://www.gstatic.com/lamda/images/gemini_sparkle_aurora_33f86dc0c0257da337c63.svg
  const sparkle = new Path2D('M164.93 86.68c-13.56-5.84-25.42-13.84-35.6-24.01-10.17-10.17-18.18-22.04-24.01-35.6-2.23-5.19-4.04-10.54-5.42-16.02C99.45 9.26 97.85 8 96 8s-3.45 1.26-3.9 3.05c-1.38 5.48-3.18 10.81-5.42 16.02-5.84 13.56-13.84 25.43-24.01 35.6-10.17 10.16-22.04 18.17-35.6 24.01-5.19 2.23-10.54 4.04-16.02 5.42C9.26 92.55 8 94.15 8 96s1.26 3.45 3.05 3.9c5.48 1.38 10.81 3.18 16.02 5.42 13.56 5.84 25.42 13.84 35.6 24.01 10.17 10.17 18.18 22.04 24.01 35.6 2.24 5.2 4.04 10.54 5.42 16.02A4.03 4.03 0 0 0 96 184c1.85 0 3.45-1.26 3.9-3.05 1.38-5.48 3.18-10.81 5.42-16.02 5.84-13.56 13.84-25.42 24.01-35.6 10.17-10.17 22.04-18.18 35.6-24.01 5.2-2.24 10.54-4.04 16.02-5.42A4.03 4.03 0 0 0 184 96c0-1.85-1.26-3.45-3.05-3.9-5.48-1.38-10.81-3.18-16.02-5.42Z');

  function darkWindow(ctx) {
    const outline = new Path2D('M1797.5 143.5H1878.5L1895.5 163.5V303.5L1838 357.5 1780.5 303.5V163.5Z');
    fill(ctx, outline, linear(ctx, [1785, 143], [1886, 351], [
      [0, '#34425e'], [.35, '#131e36'], [1, '#090e1d']
    ]));
    stroke(ctx, outline, '#8298bc94');
    face(ctx, [[1797.5, 143.5], [1878.5, 143.5], [1863.5, 171.5], [1812.5, 171.5]], '#1c2944', '#9fb7de7a');
    const glass = new Path2D('M1812.5 171.5L1838 151.5 1863.5 171.5 1876.5 282.5 1838 337.5 1799.5 282.5Z');
    fill(ctx, glass, linear(ctx, [1810, 162], [1877, 338], [
      [0, '#151d35'], [.51, '#070c19'], [1, '#131c32']
    ]));
    fill(ctx, glass, glow(ctx, [1836, 230], 67, '#4e6fba', .23));
    stroke(ctx, glass, '#90aed67e', .8);

    face(ctx, [[1812.5, 171.5], [1838, 151.5], [1820, 174], [1804, 271]],
      linear(ctx, [1812, 172], [1804, 266], [[0, '#a7c1ef72'], [1, '#8eaee019']]));
    face(ctx, [[1876.5, 282.5], [1838, 337.5], [1847, 316], [1870, 282]],
      linear(ctx, [1876, 282], [1838, 335], [[0, '#9cbce53b'], [1, '#a0afe105']]));

    const diamond = [[1838, 173], [1870, 244], [1838, 319], [1806, 244]];
    const bevels = ['#6d88bd38', '#35436d35', '#50689645', '#798bc840'];
    for (const [i, color] of bevels.entries()) {
      face(ctx, [[1838, 240], diamond[i], diamond[(i + 1) % 4]], color, '#7299d244');
    }
    ctx.save();
    ctx.clip(glass);
    for (let i = 0; i < 42; i++) {
      const x = 1800 + ((i * 53 + 19) % 277) / 3.6;
      const y = 156 + ((i * 71 + 59) % 631) / 3.5;
      ctx.fillStyle = i % 8 === 0 ? '#b8caec78' : '#98b2e337';
      ctx.fillRect(x, y, i % 8 === 0 ? 1.25 : .65, i % 8 === 0 ? 1 : .65);
    }
    ctx.restore();

    lines(ctx, 'M1838 184L1864 244 1838 308 1812 244Z M1812 244.5H1864 M1838.5 185V308', '#b3c9ec6e', .7);
    lines(ctx, 'M1817 240l12-34 M1859 240l-12-34 M1822 259l10 25 M1854 259l-10 25', '#94b2e737', .65);
    lines(ctx, 'M1785.5 176V292L1810.5 317 M1890.5 176V292L1865.5 317 M1807 152.5H1869', '#afc1df4d', .75);
    const scales = new Path2D();
    for (let i = 0; i <= 10; i++) {
      const y = 190.5 + i * 11;
      const length = i % 5 === 0 ? 7 : 3;
      scales.moveTo(1787, y); scales.lineTo(1787 + length, y);
      scales.moveTo(1889, y); scales.lineTo(1889 - length, y);
    }
    stroke(ctx, scales, '#a8bddd75', .75);
    lines(ctx, 'M1826 366.5L1838 376.5 1850 366.5 M1829 366.5H1847', '#a3badc64', .8);
  }

  function badge(ctx) {
    const plaque = new Path2D('M1795.5 386.5H1880.5L1889.5 395.5V454.5L1879.5 464.5H1796.5L1786.5 454.5V395.5Z');
    fill(ctx, plaque, '#0a1020');
    fill(ctx, plaque, glow(ctx, [1838, 425], 65, '#87a6e6', .29));
    stroke(ctx, plaque, '#8b9cc375', .9);
    lines(ctx, 'M1791.5 409.5V398.5L1799.5 390.5H1810.5 M1865.5 460.5H1876.5L1884.5 452.5V441.5', '#b6c9e88f', .8);
    lines(ctx, 'M1801 425.5H1806 M1870 425.5H1875 M1838.5 390V394 M1838.5 456V461', '#b4c6e9a9', .75);

    ctx.save();
    ctx.translate(1838, 425);
    ctx.scale(.32, .32);
    ctx.translate(-96, -96);
    fill(ctx, sparkle, '#e2edff');
    ctx.save();
    ctx.clip(sparkle);
    for (const [points, color] of [
      [[[8, 96], [96, 8], [96, 96]], '#edf6ff'],
      [[[96, 8], [184, 96], [96, 96]], '#a5bbeb'],
      [[[184, 96], [96, 184], [96, 96]], '#c5c9f2'],
      [[[96, 184], [8, 96], [96, 96]], '#97afd6']
    ]) fill(ctx, path(points, true), color);
    lines(ctx, 'M8 96H184 M96 8V184', '#f1f8ffb2', 2);
    ctx.restore();
    stroke(ctx, sparkle, '#e4f0fbcc', 2);
    ctx.restore();

    fill(ctx, new Path2D('M1771.5 477.5H1904.5V500.5H1771.5Z'), '#1a243a');
    lines(ctx, 'M1771.5 477.5H1904.5 M1771.5 500.5H1904.5', '#aabfe68c', .8);
    label(ctx, 'MULTIMODAL PRISM // 04', railX, 489, '#e2edff', 10, 'center');
  }

  const modes = [['Text', '#a7c3ee'], ['Vision', '#b4b7ef'], ['Audio', '#a3b6de'], ['Code', '#c7d5ef']];
  const modeY = i => 523 + i * 24;

  function rail(ctx) {
    const chassis = new Path2D('M1768.5 126.5H1907.5V953.5H1768.5Z');
    fill(ctx, chassis, linear(ctx, [1768, 0], [1908, 0], [
      [0, '#152039'], [.09, '#0b1224'], [.5, '#0c1121'], [.91, '#0b1224'], [1, '#152039']
    ]));
    stroke(ctx, chassis, '#b7c6e36f');
    lines(ctx, 'M1773.5 138V942 M1902.5 138V942', '#96a9cd3e');
    darkWindow(ctx);
    ctx.save();
    ctx.translate(0, 1080);
    ctx.scale(1, -1);
    darkWindow(ctx);
    ctx.restore();
    badge(ctx);

    modes.forEach(([name, color], i) => {
      const y = modeY(i);
      label(ctx, name, 1783, y + .5, '#d0ddf4', 11);
      stroke(ctx, path([[1826.5, y - 7], [1826.5, y + 8]]), ink(color, .43), .7);
      stroke(ctx, path([[1831, y + 8.5], [1892, y + 8.5]]), ink(color, .43), .7);
    });
    lines(ctx, 'M1781 617.5H1895 M1781 699.5H1895', '#9cb1d268');
    label(ctx, '99.7% RECALL', railX, 640, '#dceaff', 13, 'center');
    lines(ctx, 'M1783.5 664.5H1893.5 M1783.5 674.5H1893.5', '#baccef72', .8);
    for (let i = 0; i <= 44; i++) {
      const x = 1783.5 + i * 2.5;
      const height = i % 11 === 0 ? 10 : i % 2 === 0 ? 7 : 4;
      stroke(ctx, path([[x, 664.5], [x, 664.5 + height]]),
        i % 11 === 0 ? '#cbdef4a3' : '#aabce66b', .7);
    }
    lines(ctx, 'M1783.5 661.5V657.5H1893.5V661.5', '#9daedc58', .65);
    const recallX = 1783.5 + 110 * .997;
    face(ctx, [[recallX - 3, 651], [recallX + 3, 651], [recallX, 657]], '#c4d7f4');
    stroke(ctx, path([[recallX, 658], [recallX, 678]]), '#d6e6ffba', .8);
    label(ctx, '0', 1783, 687, '#a0b4d7', 8);
    label(ctx, '100', 1894, 687, '#a0b4d7', 8, 'right');
  }

  function spectrum(ctx, phase) {
    const breath = .5 + .5 * Math.sin(phase);
    modes.forEach(([, color], i) => {
      const baseline = modeY(i) + 5.5;
      for (let bar = 0; bar < 20; bar++) {
        const peak = Math.sin(Math.PI * (bar + 1) / 21);
        const wave = .5 + .5 * Math.sin(bar * .71 + i * 1.4);
        const height = 1.5 + peak * (2.5 + 4.1 * wave + breath * (1.15 + i * .12));
        ctx.fillStyle = ink(color, .31 + peak * .36);
        ctx.fillRect(1831 + bar * 3.12, baseline - height, 1.25, height);
      }
    });
  }

  const hardware = document.createElement('canvas');
  hardware.width = 688;
  hardware.height = 828;
  const staticContext = hardware.getContext('2d');
  staticContext.translate(-1224, -126);
  chamberHousing(staticContext);
  chamberWalls(staticContext);
  lockPlate(staticContext);
  rail(staticContext);

  window.prismApparatus = (ctx, phase) => {
    ctx.drawImage(hardware, 1224, 126);
    crystal(ctx, phase);
    lockPoint(ctx, phase);
    spectrum(ctx, phase);
  };
})();
