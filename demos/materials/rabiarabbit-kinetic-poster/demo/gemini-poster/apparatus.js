window.drawApparatus = (() => {
  const sector = Math.PI / 3;
  const mono = 'Consolas, "Courier New", monospace';
  const colors = ['#79b7ed', '#a4dce9', '#b2a5e1', '#d7e1ed'];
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

  function gradient(ctx, x, y, u, v, stops) {
    const ink = ctx.createLinearGradient(x, y, u, v);
    for (const [at, color] of stops) ink.addColorStop(at, color);
    return ink;
  }

  function wall(ctx, outside, inside, twist, tones) {
    const outer = hex(outside), inner = hex(inside, twist);
    for (let i = 0; i < 6; i++) {
      const j = (i + 1) % 6;
      const shade = gradient(ctx, ...outer[i], ...inner[j], [[0, tones[i]], [1, '#121c2c']]);
      polygon(ctx, [outer[i], outer[j], inner[j], inner[i]], shade, '#091323', .8);
      stroke(ctx, ...outer[i], ...outer[j], '#bacfe58f', .8);
      stroke(ctx, ...inner[i], ...inner[j], '#8198b85c', .8);
    }
  }

  const housing = plate(480, 400, ctx => {
    ctx.translate(202, 184);
    const steel = gradient(ctx, -132, -124, 105, 151, [
      [0, '#dfedfa'], [.22, '#768caa'], [.48, '#263246'], [.7, '#8494ad'], [1, '#c3cbda']
    ]);
    polygon(ctx, hex(164), '#121d2d', steel, 1.5);
    polygon(ctx, hex(161), steel);
    polygon(ctx, hex(158), '#172237', '#e0eaf387', .8);
    polygon(ctx, hex(141), '#090f1c', '#7490af', .8);

    // Intersect each five-degree ray with the six flat faces of the dial.
    for (let i = 0; i < 72; i++) {
      const angle = i * Math.PI / 36;
      const radius = 155 * Math.cos(sector / 2) / Math.cos(angle % sector - sector / 2);
      const major = i % 6 === 0;
      const length = major ? 8 : i % 3 === 0 ? 5.5 : 3.3;
      stroke(ctx, ...point(radius, angle), ...point(radius - length, angle),
        major ? '#e1ebf6' : '#9aafc5', major ? 1.15 : .8);
    }
    wall(ctx, 138, 121, .09, ['#657a94', '#78859c', '#465971', '#26354b', '#384660', '#546074']);
    for (let i = 0; i < 6; i++) {
      const angle = (i + .5) * sector;
      ctx.save();
      ctx.translate(...point(112, angle));
      ctx.rotate(angle + (i < 3 ? -Math.PI / 2 : Math.PI / 2));
      ctx.font = '8px ' + mono;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#c1cfdbbd';
      ctx.fillText(String(30 + i * 60).padStart(3, '0') + '°', 0, 2.5);
      ctx.restore();
    }
    polygon(ctx, hex(120, .09), '#0b1220', '#9aacbd8f', .8);
    wall(ctx, 115, 97, -.065, ['#2a3c55', '#4e5169', '#4d5871', '#263448', '#35465e', '#334059']);
    ctx.save();
    polygon(ctx, hex(96, -.065), null, '#c1cfe0ac', .9);
    ctx.clip();
    const glass = ctx.createRadialGradient(-23, -26, 2, 0, 0, 106);
    glass.addColorStop(0, '#253957');
    glass.addColorStop(.60, '#142039');
    glass.addColorStop(1, '#080f20');
    ctx.fillStyle = glass;
    ctx.fillRect(-98, -98, 196, 196);
    for (let k = -96; k <= 96; k += 8) {
      const ink = k % 32 === 0 ? '#a3c8da47' : '#8fb9d227';
      stroke(ctx, k + .5, -96, k + .5, 96, ink, .65);
      stroke(ctx, -96, k + .5, 96, k + .5, ink, .65);
    }
    ctx.restore();

    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        ctx.save();
        ctx.scale(sx, sy);
        stroke(ctx, 161.5, 151.5, 180.5, 151.5, '#a6b9d1', .9);
        stroke(ctx, 180.5, 151.5, 180.5, 139.5, '#a6b9d1', .9);
        ctx.fillStyle = '#70859d';
        ctx.fillRect(175, 146, 1.5, 1.5);
        ctx.restore();
      }
    }
    // The palm ray ends at (1327, 342), the centre of the input slit.
    ctx.fillStyle = '#182c42';
    ctx.fillRect(-165, -4, 15, 8);
    stroke(ctx, -164, -3.5, -151, -3.5, '#a3cadf');
    stroke(ctx, -164, 3.5, -151, 3.5, '#849bb4');

    stroke(ctx, 65, -45, 104, -91, '#a7bdd9b3', .85);
    stroke(ctx, 104, -91, 245, -91, '#a7bdd9b3', .85);
    ctx.fillStyle = '#0c1424';
    ctx.fillRect(110, -109, 135, 17);
    ctx.fillStyle = '#dbe7f7';
    ctx.font = 'bold 11px ' + mono;
    ctx.textAlign = 'center';
    ctx.letterSpacing = '.30px';
    ctx.fillText('NEEDLE LOCKED @ 9.84M', 177.5, -97);

    ctx.fillStyle = '#10192b';
    ctx.fillRect(-149, 162, 298, 29);
    ctx.strokeStyle = '#9aabc088';
    ctx.strokeRect(-148.5, 162.5, 297, 28);
    ctx.fillStyle = gradient(ctx, -145, 165, 145, 186, [[0, '#bacbde'], [.45, '#dce5ef'], [1, '#b8bed4']]);
    ctx.fillRect(-145, 165, 290, 22);
    ctx.fillStyle = '#182437';
    ctx.font = 'bold 13px ' + mono;
    ctx.letterSpacing = '.75px';
    ctx.fillText('CHAMBER_04 // 10M PRISM MATRIX', 0, 180);
    for (const x of [-139.5, 139.5]) stroke(ctx, x, 171, x, 181, '#44556b');
  });

  function crystal(ctx, phase) {
    const cuts = 7;
    const ring = Array.from({length: cuts}, (_, i) => {
      const azimuth = i * 2 * Math.PI / cuts + .18;
      const x = 49 * Math.cos(azimuth), z = 34 * Math.sin(azimuth);
      const side = x * Math.cos(phase) - z * Math.sin(phase);
      const depth = x * Math.sin(phase) + z * Math.cos(phase);
      const project = (radius, y) => [side * radius - .17 * y, y + radius * (.16 * side + .25 * depth)];
      return {table: project(.19, -65), shoulder: project(.92, -11), girdle: project(1, -2), depth};
    });
    const faces = ring.map((a, i) => ({a, b: ring[(i + 1) % cuts], i}));
    faces.sort((p, q) => p.a.depth + p.b.depth - q.a.depth - q.b.depth);
    for (const {a, b, i} of faces) {
      const angle = phase + (i + .5) * 2 * Math.PI / cuts + .18;
      const light = .5 + .5 * Math.cos(angle - 2.4);
      const glint = light ** 8;
      const facing = Math.max(0, Math.min(1, .5 + (a.depth + b.depth) / 32));
      const tone = (h, s, l) => `hsl(${h} ${s}% ${l}%)`;
      const crown = gradient(ctx, 10, -66, -10, 5, [
        [0, '#e8f4ff'], [.48, tone(210 + 18 * (1 - light), 42, 42 + 32 * light)],
        [1, tone(214, 45, 49 + 40 * glint)]
      ]);
      const pavilion = gradient(ctx, -8, 0, -10, 69, [
        [0, tone(243, 31, 28 + 34 * light)], [.66, tone(238, 35, 35 + 37 * light)],
        [1, '#ddd8ff']
      ]);
      ctx.globalAlpha = .30 + .60 * facing;
      polygon(ctx, [a.table, b.table, b.shoulder, a.shoulder], crown, '#d7ecfcaa', .8);
      const split = a.shoulder.map((v, axis) => (v + b.shoulder[axis]) * .5);
      polygon(ctx, [a.table, b.table, split], '#edf8ff22');
      polygon(ctx, [a.shoulder, b.shoulder, b.girdle, a.girdle],
        tone(219, 37, 49 + 38 * light), '#c3d7f295', .7);
      polygon(ctx, [a.girdle, b.girdle, [-12, 70]], pavilion, '#c6caeda6', .9);
      ctx.globalAlpha = facing * (.18 + .68 * glint);
      stroke(ctx, ...a.table, ...a.shoulder, '#f1fcff', 1.15);
      stroke(ctx, ...a.girdle, -12, 70, '#e9e6ff', .95);
    }
    ctx.globalAlpha = 1;
    polygon(ctx, ring.map(v => v.table), '#dce8ef', '#f1f9ff', .8);
  }

  function chamber(ctx, phase) {
    ctx.save();
    ctx.translate(1488, 342);
    ctx.drawImage(housing, -202, -184);
    crystal(ctx, phase);
    const breath = .5 + .5 * Math.cos(phase);
    stroke(ctx, -161, 0, -29, 0, '#c4e5ffbb');
    stroke(ctx, -29, 0, -4, 10, '#d9eafea3');
    stroke(ctx, -4, 10, 60, -40, '#d2c8f9c7');
    ctx.translate(60, -40);
    const glow = ctx.createRadialGradient(0, 0, .5, 0, 0, 9 + 5 * breath);
    glow.addColorStop(0, '#e7faff');
    glow.addColorStop(.23, '#acbfffad');
    glow.addColorStop(1, '#a8a4ff00');
    ctx.fillStyle = glow;
    ctx.fillRect(-14, -14, 28, 28);
    ctx.globalAlpha = .64 + .32 * breath;
    for (let i = 0; i < 4; i++) {
      stroke(ctx, 3, 0, 10.5, 0, '#eaf3ff', 1);
      ctx.rotate(Math.PI / 2);
    }
    ctx.strokeStyle = '#c1c8ec';
    ctx.lineWidth = .75;
    ctx.strokeRect(-4.5, -4.5, 9, 9);
    ctx.fillStyle = '#f5fbff';
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  function cutWindow(ctx, mirrored) {
    ctx.save();
    if (mirrored) {
      ctx.translate(0, 1080);
      ctx.scale(1, -1);
    }
    const rim = [[17,68],[42,43],[98,43],[123,68],[123,159],[70,219],[17,159]];
    const pane = [[24,71],[45,50],[95,50],[116,71],[116,156],[70,208],[24,156]];
    const bevel = ['#50647d','#63758c','#35455f','#172237','#2c3449','#44516a','#27384f'];
    const well = gradient(ctx, 25, 55, 115, 168, [
      [0, '#223248'], [.29, '#0c1422'], [.64, '#080e1a'], [1, '#24263b']
    ]);
    for (let i = 0; i < rim.length; i++) {
      const j = (i + 1) % rim.length;
      polygon(ctx, [rim[i], rim[j], pane[j], pane[i]], bevel[i]);
    }
    polygon(ctx, rim, null, '#9fb1c77d', .9);
    polygon(ctx, pane, well, '#727f9d94', .8);
    ctx.clip();
    const keel = [70, 149], crown = [70, 86];
    polygon(ctx, [pane[0], pane[1], crown, keel, pane[6]], '#8aa8d00d');
    polygon(ctx, [crown, pane[2], pane[3], pane[4], keel], '#7886ac10');
    polygon(ctx, [pane[4], pane[5], keel], '#a6a6cc16');
    for (const [i, joint] of [[0,crown],[1,crown],[2,crown],[3,crown],[4,keel],[5,keel],[6,keel]]) {
      stroke(ctx, ...pane[i], ...joint, '#a9bfd353', .75);
    }
    stroke(ctx, ...crown, ...keel, '#8ca7c140', .8);
    stroke(ctx, 46, 50.5, 92, 50.5, '#dae8f1ab', .9);
    stroke(ctx, 114.5, 156, 71, 205, '#acb9d780', .85);
    const y = 122.5;
    stroke(ctx, 48, y, 66, y, '#b2c3d578', .8);
    stroke(ctx, 74, y, 92, y, '#b2c3d578', .8);
    stroke(ctx, 70.5, y - 10, 70.5, y - 4, '#b2c3d578', .8);
    stroke(ctx, 70.5, y + 4, 70.5, y + 10, '#b2c3d578', .8);
    ctx.restore();
  }

  const rail = plate(140, 1080, ctx => {
    ctx.fillStyle = gradient(ctx, 0, 0, 140, 0, [[0, '#172133'], [.14, '#0b1320'], [.78, '#0b101e'], [1, '#151c2a']]);
    ctx.fillRect(0, 15, 140, 1050);
    ctx.strokeStyle = '#9eadc8b0';
    ctx.strokeRect(.5, 15.5, 139, 1049);
    stroke(ctx, 5.5, 16, 5.5, 1064, '#404e62');
    for (const y of [31, 236, 350, 529, 693, 844, 1049]) {
      stroke(ctx, 13, y + .5, 127, y + .5, '#7790ac80');
      stroke(ctx, 13, y + .5, 22, y + .5, '#c0cee2');
    }
    cutWindow(ctx, false);
    cutWindow(ctx, true);

    ctx.fillStyle = gradient(ctx, 0, 251, 0, 334, [[0, colors[0]], [.43, colors[1]], [1, colors[2]]]);
    ctx.fillRect(23, 251, 4, 83);
    for (let i = 0; i <= 20; i++) {
      const y = 253.5 + 4*i;
      stroke(ctx, 32, y, i % 5 === 0 ? 54 : 39, y, '#a3b4d1', .75);
    }
    ctx.font = '12px ' + mono;
    ctx.fillStyle = '#c8d4ea';
    for (const [i, label] of ['420nm', '550nm', '680nm'].entries()) ctx.fillText(label, 67, 257 + i*40);

    ctx.save();
    ctx.translate(70, 412);
    ctx.strokeStyle = '#8097ae42';
    ctx.lineWidth = .75;
    ctx.beginPath();
    ctx.arc(0, 0, 43, 0, 2 * Math.PI);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      stroke(ctx, 41, 0, 46, 0, '#a7bacb9c', .9);
      ctx.rotate(Math.PI / 2);
    }
    ctx.scale(.39, .39);
    ctx.translate(-96, -96);
    const star = new Path2D(document.getElementById('gemini-silhouette').getAttribute('d'));
    ctx.fillStyle = gradient(ctx, 50, 26, 135, 160, [
      [0, '#fafcff'], [.40, '#c9e6f9'], [.68, '#98b3d8'], [1, '#ced2ea']
    ]);
    ctx.fill(star);
    ctx.clip(star);
    polygon(ctx, [[8,96],[93,88],[96,8]], '#ffffff72');
    polygon(ctx, [[93,88],[184,96],[96,184]], '#e5e9ff47');
    stroke(ctx, 96, 8, 93, 88, '#f5fbffd9', 1.6);
    ctx.restore();

    ctx.fillStyle = gradient(ctx, 8, 475, 132, 509, [[0, '#e1eaf5'], [1, '#b8c6dc']]);
    ctx.fillRect(9, 473, 122, 40);
    stroke(ctx, 12, 476.5, 128, 476.5, '#f2f6ff9c');
    ctx.fillStyle = '#182336';
    ctx.textAlign = 'center';
    ctx.font = 'bold 12px ' + mono;
    ctx.letterSpacing = '1.05px';
    ctx.fillText('MULTIMODAL', 70, 490);
    ctx.fillText('PRISM // 04', 70, 505);
    ctx.letterSpacing = '0px';
    ctx.textAlign = 'left';

    channels.forEach((name, i) => {
      const y = 555 + i * 36;
      ctx.fillStyle = '#c8d6e9';
      ctx.fillText(name, 15, y + 4);
      ctx.fillStyle = '#273548';
      ctx.fillRect(47, y - 2, 77, 4);
      for (let x = 47; x <= 124; x += 19) stroke(ctx, x + .5, y + 5, x + .5, y + 7.5, '#7892ac7a', .8);
    });

    ctx.fillStyle = '#e0eaf5';
    ctx.fillText('99.7% RECALL', 15, 717);
    stroke(ctx, 27.5, 732, 27.5, 828, '#91a6be');
    for (let i = 0; i <= 40; i++) {
      const y = 733.5 + i * 2.3;
      stroke(ctx, 28, y, i % 4 === 0 ? 47 : 35, y, '#a9bfdbac', .75);
    }
    ctx.font = '10px ' + mono;
    ctx.fillStyle = '#9cadc3';
    for (const [i, v] of ['100', '050', '000'].entries()) ctx.fillText(v, 55, 737 + i * 46);
    ctx.fillStyle = '#263246';
    ctx.fillRect(92, 733, 22, 93);
    ctx.fillStyle = gradient(ctx, 0, 733, 0, 826, [[0, '#b9c9e1'], [1, '#53617e']]);
    for (let i = 0; i < 16; i++) ctx.fillRect(93, 734 + 6 * i, 17, 2);
    polygon(ctx, [[16,730],[23,734],[16,738]], '#d7ddf8');
    stroke(ctx, 24, 734, 49, 734, '#c7d6edd9', .9);
    stroke(ctx, 79, 734, 116, 734, '#c7d6edd9', .9);
  });

  function instruments(ctx, phase) {
    ctx.save();
    ctx.translate(1768, 0);
    ctx.drawImage(rail, 0, 0);
    channels.forEach((_, i) => {
      const y = 555 + i * 36;
      const width = 41 + i * 5 + 3.5 * Math.cos(phase - i * .72);
      ctx.fillStyle = colors[i];
      ctx.fillRect(47, y - 2, width, 4);
      ctx.fillStyle = '#e4effa';
      ctx.fillRect(46 + width, y - 2, 1, 4);
    });
    ctx.restore();
  }

  return function drawApparatus(ctx, phase) {
    chamber(ctx, phase);
    instruments(ctx, phase);
  };
})();
