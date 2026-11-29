(() => {
  const blue = '88,184,255';
  const violet = '140,107,255';
  const lavender = '184,164,255';
  const silver = '230,238,255';
  const champagne = '250,232,207';
  const tau = Math.PI * 2;

  const backBands = [
    { points: [[925, 464], [718, 452], [505, 157], [276, 293]], width: 59, color: blue, offset: 0.2 },
    { points: [[860, 555], [685, 609], [548, 401], [365, 476]], width: 48, color: violet, offset: 2.1 },
    { points: [[996, 497], [1183, 476], [1343, 657], [1558, 560]], width: 52, color: lavender, offset: 3.7 },
    { points: [[967, 504], [1071, 731], [1210, 857], [1410, 746]], width: 67, color: blue, offset: 5.4 }
  ];

  const frontBands = [
    {
      points: [[358, 764], [531, 808], [640, 685], [815, 669], [1031, 648], [1187, 839], [1410, 746]],
      width: 33, color: lavender, offset: 2.8
    },
    {
      points: [[1014, 456], [1093, 399], [1161, 411], [1229, 447], [1287, 478], [1328, 547], [1427, 550]],
      width: 25, color: blue, offset: 4.6
    }
  ];

  const circuits = [
    {
      entry: [276, 293], plate: [49, 84, 0.42], color: blue,
      tracks: [
        [[276, 293], [224, 255], [165, 270], [102, 226]],
        [[276, 293], [216, 312], [169, 353], [101, 344]],
        [[276, 293], [205, 294], [164, 310], [80, 297]]
      ],
      prisms: [[245, 292, 26], [166, 310, 36], [105, 268, 18], [121, 342, 12]]
    },
    {
      entry: [365, 476], plate: [39, 71, 0.66], color: violet,
      tracks: [
        [[365, 476], [317, 468], [250, 512], [116, 493]],
        [[365, 476], [319, 511], [249, 548], [151, 548]],
        [[365, 476], [297, 486], [242, 491], [179, 474]]
      ],
      prisms: [[329, 484, 22], [247, 519, 31], [177, 527, 19], [124, 496, 10]]
    },
    {
      entry: [1558, 560], plate: [37, 59, 0.65], color: lavender,
      tracks: [
        [[1558, 560], [1604, 574], [1646, 550], [1727, 593]],
        [[1558, 560], [1623, 597], [1693, 621], [1740, 613]]
      ],
      prisms: [[1591, 568, 17], [1643, 577, 30], [1706, 595, 13]]
    },
    {
      entry: [1410, 746], plate: [64, 114, 0.72], color: blue,
      tracks: [
        [[1410, 746], [1488, 699], [1581, 702], [1717, 646]],
        [[1410, 746], [1506, 747], [1583, 731], [1724, 769]],
        [[1410, 746], [1491, 786], [1598, 837], [1692, 830]],
        [[1410, 746], [1460, 808], [1541, 869], [1642, 893]]
      ],
      prisms: [[1459, 749, 33], [1519, 748, 57], [1585, 729, 30], [1657, 674, 22],
        [1620, 811, 33], [1683, 766, 20], [1540, 858, 18]]
    }
  ];

  function ink(color, alpha) {
    return 'rgba(' + color + ',' + alpha + ')';
  }

  function trace(ctx, points, closed = false) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
    if (closed) ctx.closePath();
  }

  function stroke(ctx, points, color, alpha, width = 1, closed = false) {
    trace(ctx, points, closed);
    ctx.strokeStyle = ink(color, alpha);
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function glow(ctx, x, y, radius, color, alpha) {
    const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, ink(color, alpha));
    light.addColorStop(0.32, ink(color, alpha * 0.38));
    light.addColorStop(1, ink(color, 0));
    ctx.fillStyle = light;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  function beamPoint(points, t) {
    const segments = (points.length - 1) / 3;
    const segment = Math.min(segments - 1, Math.floor(t * segments));
    const u = t * segments - segment;
    const v = 1 - u;
    const [a, b, c, d] = points.slice(segment * 3, segment * 3 + 4);
    return [0, 1].map(axis => v ** 3 * a[axis] + 3 * v * v * u * b[axis]
      + 3 * v * u * u * c[axis] + u ** 3 * d[axis]);
  }

  function beam(ctx, phase, band, foreground) {
    const { points, width, color, offset } = band;
    const frames = 52;
    const path = Array.from({ length: frames + 1 }, (_, i) => {
      const t = i / frames;
      const [x, y] = beamPoint(points, t);
      const a = beamPoint(points, Math.max(0, t - 0.001));
      const b = beamPoint(points, Math.min(1, t + 0.001));
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const length = Math.hypot(dx, dy);
      const profile = Math.sin(Math.PI * t) ** 0.86;
      const flex = Math.sin(phase + offset + t * 5.4) * profile * (foreground ? 9 : 13);
      const span = 2 + width * profile * (0.76 + t * 0.42 + 0.12 * Math.cos(t * tau + offset));
      return [x + flex * dy / length, y - flex * dx / length, span * dy / length, -span * dx / length];
    });
    const edge = k => path.map(([x, y, dx, dy]) => [x + dx * k, y + dy * k]);
    const start = path[0];
    const end = path[frames];
    const gradient = (tint, opacity) => {
      const fill = ctx.createLinearGradient(start[0], start[1], end[0], end[1]);
      fill.addColorStop(0, ink(tint, 0));
      fill.addColorStop(foreground ? 0.31 : 0.19, ink(tint, opacity * 0.82));
      fill.addColorStop(0.62, ink(tint, opacity));
      fill.addColorStop(0.91, ink(tint, opacity * 0.5));
      fill.addColorStop(1, ink(tint, 0));
      return fill;
    };
    const strips = [
      [-1, 1, violet, 0.09], [-0.91, 0.71, color, 0.14],
      [-0.66, -0.14, lavender, 0.12], [-0.15, 0.42, blue, 0.15],
      [0.40, 0.55, silver, 0.15], [0.56, 0.9, color, 0.08]
    ];
    for (const [low, high, tint, opacity] of strips) {
      trace(ctx, edge(low).concat(edge(high).reverse()), true);
      ctx.fillStyle = gradient(tint, opacity * (foreground ? 0.88 : 1));
      ctx.fill();
    }

    const filaments = [
      [-1, lavender, 0.31], [-0.88, color, 0.17], [-0.74, violet, 0.24],
      [-0.61, lavender, 0.15], [-0.26, silver, 0.13], [-0.08, blue, 0.22],
      [0.10, silver, 0.19], [0.29, color, 0.32], [0.42, silver, 0.67],
      [0.51, lavender, 0.44], [0.59, blue, 0.35], [0.78, color, 0.17], [1, blue, 0.37]
    ];
    for (const [position, tint, opacity] of filaments) {
      trace(ctx, edge(position));
      ctx.strokeStyle = gradient(tint, opacity * (foreground ? 1.08 : 0.82));
      ctx.lineWidth = position === 0.42 ? 1.6 : 0.85;
      ctx.stroke();
    }

    for (let i = 0; i < 3; i++) {
      const t = (phase / tau * (foreground ? 2 : 3) + i / 3 + offset) % 1;
      const ridge = edge(i * 0.47 - 0.52);
      const at = position => {
        const index = Math.floor(position);
        const fill = position - index;
        const [x, y] = ridge[index];
        return [x + (ridge[index + 1][0] - x) * fill, y + (ridge[index + 1][1] - y) * fill];
      };
      const from = at(Math.max(0, t * frames - 4));
      const to = at(t * frames);
      const alpha = Math.sin(Math.PI * t) * 0.8;
      stroke(ctx, [from, to], i === 2 ? silver : color, alpha, 1.55);
    }
  }

  function plate(ctx, x, y, width, height, angle, color, alpha = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    const perimeter = [[-width * 0.63, -height * 0.27], [width * 0.34, -height * 0.54],
      [width * 0.58, height * 0.23], [-width * 0.28, height * 0.52]];
    const center = [width * 0.05, -height * 0.17];
    const gradient = ctx.createLinearGradient(-width / 2, -height / 2, width / 2, height / 2);
    gradient.addColorStop(0, ink(silver, 0.29 * alpha));
    gradient.addColorStop(0.4, ink(color, 0.06 * alpha));
    gradient.addColorStop(0.8, ink(color, 0.15 * alpha));
    gradient.addColorStop(1, ink(silver, 0.32 * alpha));
    trace(ctx, perimeter, true);
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.strokeStyle = ink(color, 0.65 * alpha);
    ctx.lineWidth = 1;
    ctx.stroke();
    trace(ctx, [perimeter[0], perimeter[1], center, perimeter[3]], true);
    ctx.fillStyle = ink(lavender, 0.13 * alpha);
    ctx.fill();
    stroke(ctx, [perimeter[1], center, perimeter[3]], silver, 0.43 * alpha);
    stroke(ctx, [perimeter[0], center, perimeter[2]], color, 0.65 * alpha);
    stroke(ctx, perimeter.slice(1, 3), silver, 0.8 * alpha, 1.35);
    for (let i = 1; i <= 4; i++) {
      const t = i / 5;
      const ax = perimeter[0][0] * (1 - t) + perimeter[1][0] * t;
      const ay = perimeter[0][1] * (1 - t) + perimeter[1][1] * t;
      stroke(ctx, [[ax, ay], [ax + 1, ay + 4]], silver, 0.5 * alpha, 0.75);
    }
    ctx.restore();
  }

  function wirePrism(ctx, x, y, radius, angle, color) {
    const vertices = [[0, -1.05, -0.7], [-0.87, 0.63, -0.7], [0.87, 0.63, -0.7],
      [0, -1.05, 0.7], [-0.87, 0.63, 0.7], [0.87, 0.63, 0.7]];
    const tilt = -0.29;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const projected = vertices.map(([a, b, c]) => {
      const u = a * cos + c * sin;
      const depth = c * cos - a * sin;
      const v = b - depth * 0.32;
      const scale = radius * 3.8 / (4.1 - depth);
      return [x + (u * Math.cos(tilt) - v * Math.sin(tilt)) * scale,
        y + (u * Math.sin(tilt) + v * Math.cos(tilt)) * scale];
    });

    const glass = ctx.createLinearGradient(x - radius, y - radius, x + radius, y + radius);
    glass.addColorStop(0, ink(color, 0.13));
    glass.addColorStop(1, ink(lavender, 0.015));
    trace(ctx, [projected[0], projected[1], projected[4], projected[3]], true);
    ctx.fillStyle = glass;
    ctx.fill();
    stroke(ctx, projected.slice(0, 3), color, 0.37, 1, true);
    stroke(ctx, projected.slice(3), silver, 0.48, 1, true);
    for (let i = 0; i < 3; i++) {
      stroke(ctx, [projected[i], projected[i + 3]], color, 0.61);
    }

    const middle = projected.slice(0, 3).map(([a, b], i) => [
      (a + projected[i + 3][0]) * 0.5,
      (b + projected[i + 3][1]) * 0.5
    ]);
    stroke(ctx, middle, color, 0.28, 0.8, true);
    for (const [a, b] of projected) {
      ctx.fillStyle = ink(silver, 0.63);
      ctx.fillRect(a - 0.9, b - 0.9, 1.8, 1.8);
    }
  }

  function trackSlice(points, start, end) {
    const slice = [];
    let position = 0;
    for (let i = 1; i < points.length; i++) {
      const [ax, ay] = points[i - 1];
      const [bx, by] = points[i];
      const length = Math.hypot(bx - ax, by - ay);
      const next = position + length;
      if (next >= start) {
        const from = Math.max(0, start - position) / length;
        const to = Math.min(1, (end - position) / length);
        if (!slice.length) slice.push([ax + (bx - ax) * from, ay + (by - ay) * from]);
        slice.push([ax + (bx - ax) * to, ay + (by - ay) * to]);
        if (next >= end) break;
      }
      position = next;
    }
    return slice;
  }

  function vector(ctx, points, progress, color, length, opacity) {
    const head = progress * length;
    const fade = Math.min(1, Math.sin(Math.PI * progress) * 2.3) * opacity;
    stroke(ctx, trackSlice(points, Math.max(0, head - 31), head), color, 0.7 * fade, 3.6);
    stroke(ctx, trackSlice(points, Math.max(0, head - 12), head), silver, fade, 1.25);
  }

  function circuit(ctx, phase, optical, index) {
    const { entry, tracks, prisms, color } = optical;
    const [x, y] = entry;
    glow(ctx, x, y, index === 3 ? 135 : 82, color, 0.18);

    for (const [i, track] of tracks.entries()) {
      stroke(ctx, track, color, 0.30, 0.8);
      const offsetTrack = track.map(([a, b]) => [a, b + 4 + i * 1.8]);
      stroke(ctx, offsetTrack, silver, 0.11, 0.65);
      for (let k = 1; k < track.length - 1; k++) {
        const [a, b] = track[k];
        trace(ctx, [[a - 3, b], [a, b - 3], [a + 3, b], [a, b + 3]], true);
        ctx.strokeStyle = ink(silver, 0.56);
        ctx.lineWidth = 0.75;
        ctx.stroke();
      }
      const length = track.slice(1).reduce((sum, [a, b], k) => sum + Math.hypot(a - track[k][0], b - track[k][1]), 0);
      const progress = (phase / tau * 3 + index * 0.29 + i * 0.37) % 1;
      vector(ctx, track, progress, color, length, 0.86);
      vector(ctx, offsetTrack, (progress + 0.41) % 1, lavender, length, 0.5);
    }

    for (const [i, [a, b, radius]] of prisms.entries()) {
      wirePrism(ctx, a, b, radius, 0.53 + i * 0.43 + Math.sin(phase + i) * 0.11, color);
    }

    plate(ctx, x, y, ...optical.plate, color);
  }

  function back(ctx, phase) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const band of backBands) beam(ctx, phase, band, false);
    circuits.forEach((optical, i) => circuit(ctx, phase, optical, i));
    ctx.restore();
  }

  function front(ctx, phase) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const band of frontBands) beam(ctx, phase, band, true);
    plate(ctx, 829, 670 + 6 * Math.sin(phase + 2.8), 31, 62, 0.70, lavender, 0.78);
    plate(ctx, 1174, 422 + 6 * Math.sin(phase + 4.6), 20, 51, -0.49, blue, 0.74);
    ctx.restore();
  }

  function hand(ctx, phase, { x, y }) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const route = [[x + 11, y + 1], [800, y + 1], [828, 139], [1068, 139],
      [1132, 203], [1283, 203], [1353, 273], [1542, 273]];
    const laser = ctx.createLinearGradient(x, y, 1542, 273);
    laser.addColorStop(0, ink(silver, 0.86));
    laser.addColorStop(0.33, ink(blue, 0.24));
    laser.addColorStop(0.71, ink(lavender, 0.72));
    laser.addColorStop(1, ink(silver, 0.62));
    trace(ctx, route);
    ctx.strokeStyle = laser;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    stroke(ctx, route.map(([a, b]) => [a, b + 4]), lavender, 0.18, 0.7);
    stroke(ctx, [[1132, 203], [1148, 220], [1235, 220]], blue, 0.3, 0.8);

    for (const [a, b] of route.slice(2, -1)) {
      trace(ctx, [[a - 3.5, b], [a, b - 3.5], [a + 3.5, b], [a, b + 3.5]], true);
      ctx.strokeStyle = ink(silver, 0.82);
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    const length = route.slice(1).reduce((sum, [a, b], i) => sum + Math.hypot(a - route[i][0], b - route[i][1]), 0);
    vector(ctx, route, (phase / tau * 2 + 0.67) % 1, blue, length, 1);
    ctx.fillStyle = ink(silver, 0.85);
    ctx.font = '12px Consolas, monospace';
    ctx.fillText('PRISM_LOCK [4_MODALITIES] -> [9.84M NEEDLE]', 1122, 132);

    glow(ctx, x + 2, y + 35, 47, blue, 0.38);
    glow(ctx, x + 9, y + 30, 26, silver, 0.36);
    glow(ctx, x + 147, y + 143, 51, lavender, 0.25);
    glow(ctx, x, y, 67, lavender, 0.32);
    glow(ctx, x, y, 40, blue, 0.48);

    const spin = phase + 0.48;
    const crown = [x, y - 27];
    const point = [x, y + 24];
    const girdle = Array.from({ length: 4 }, (_, i) => {
      const angle = spin + i * tau / 4;
      return [x + 20 * Math.cos(angle), y + 5 * Math.sin(angle), Math.sin(angle)];
    });
    const faces = girdle.map((edge, i) => {
      const next = girdle[(i + 1) % girdle.length];
      return { edge, next, depth: (edge[2] + next[2]) * 0.5 };
    }).sort((a, b) => a.depth - b.depth);

    for (const { edge, next, depth } of faces) {
      const facet = ctx.createLinearGradient(x - 14, y + 20, x + 9, y - 25);
      facet.addColorStop(0, ink(violet, 0.23 + (depth + 1) * 0.19));
      facet.addColorStop(0.5, ink(depth > 0 ? blue : lavender, 0.26 + (depth + 1) * 0.20));
      facet.addColorStop(1, ink(silver, 0.81));
      trace(ctx, [crown, edge, point, next], true);
      ctx.fillStyle = facet;
      ctx.fill();
      ctx.strokeStyle = ink(silver, 0.49 + (depth + 1) * 0.23);
      ctx.lineWidth = 1;
      ctx.stroke();
      stroke(ctx, [edge, next], lavender, 0.61, 0.8);
    }

    const sparkle = [[x - 19, y], [x - 3, y - 3], [x, y - 20], [x + 3, y - 3],
      [x + 19, y], [x + 3, y + 3], [x, y + 17], [x - 3, y + 3]];
    trace(ctx, sparkle, true);
    ctx.fillStyle = ink(silver, 0.72 + Math.cos(phase * 2) * 0.1);
    ctx.fill();
    glow(ctx, x, y - 1, 13, champagne, 0.28);
    stroke(ctx, [[x - 37, y], [x - 24, y]], silver, 0.62, 0.8);
    stroke(ctx, [[x + 24, y], [x + 37, y]], silver, 0.62, 0.8);
    ctx.restore();
  }

  window.prismOptics = { back, front, hand };
})();
