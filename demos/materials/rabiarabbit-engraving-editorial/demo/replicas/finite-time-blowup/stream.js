(() => {
  const tau = Math.PI * 2;
  const centerX = 1834.6;
  const centerY = 692;
  const radii = [23, 34, 44, 56, 68, 80, 92, 108, 121, 138, 153, 170, 189,
    207, 229, 263, 304, 357, 422, 430, 510, 530, 628, 671, 805, 862, 979, 1044];
  const accents = ['180,154,252', '203,184,255', '164,242,255', '229,223,255'];
  const glints = [.12, .75, .16, .46, .29, .83, .52, .04, .32, .59, .88, .70, .23,
    .55, .61, .36, .76, .62, .47, .84, .27, .59, .20, .73, .44, .08, .66, .91];

  function makeOrbit(radius, index) {
    const size = Math.min(radius / 850, 1);
    const bottomX = .018 - .19 * Math.exp(-radius / 205);
    const bottomY = .279 + .06 * Math.exp(-radius / 170);
    const tipY = -.246 - .077 * size;
    const left = -.443 - .18 * Math.exp(-radius / 145);
    const middle = -.135 - .081 * size;
    const rounding = .018 + .156 * size ** 1.5;
    const origin = [bottomX, bottomY];
    const spans = [
      [.15, bottomY, 1, tipY + rounding * 1.3, 1, tipY],
      [1, tipY - rounding, .38, middle, .05, middle],
      [-.11, middle, -.22, middle - .048, -.30, middle - .030],
      [left + .020, middle - .010, left - .024, -.002, left, .073],
      [left + .032, .214, bottomX - .167, bottomY, ...origin]
    ];
    const path = new Path2D();
    path.moveTo(...origin);
    const points = [{ x: origin[0], y: origin[1], distance: 0 }];
    let [startX, startY] = origin;
    let length = 0;
    for (const span of spans) {
      path.bezierCurveTo(...span);
      const [ax, ay, bx, by, cx, cy] = span;
      for (let i = 1; i <= 48; i++) {
        const t = i / 48;
        const s = 1 - t;
        const x = s ** 3 * startX + 3 * s * s * t * ax + 3 * s * t * t * bx + t ** 3 * cx;
        const y = s ** 3 * startY + 3 * s * s * t * ay + 3 * s * t * t * by + t ** 3 * cy;
        const previous = points[points.length - 1];
        length += Math.hypot(x - previous.x, y - previous.y);
        points.push({ x, y, distance: length });
      }
      startX = cx;
      startY = cy;
    }
    path.closePath();
    const positions = [];
    let next = 1;
    for (let i = 0; i < 768; i++) {
      const d = length * i / 768;
      while (points[next].distance < d) next++;
      const a = points[next - 1];
      const b = points[next];
      const t = (d - a.distance) / (b.distance - a.distance);
      positions.push([a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t]);
    }
    return { path, positions, radius, length, index };
  }

  const orbits = radii.map(makeOrbit);

  // Each pair follows a luminous segment from its leading point to its tail.
  const streaks = {
    207: [[1830, 748, 1987, 673, .82], [1956, 649, 1790, 653, .92]],
    229: [[2030, 640, 1855, 655, .94], [1742, 681, 1773, 742, .70]],
    263: [[1970, 708, 1978, 633, 1], [1734, 655, 1750, 746, 1],
      [1820, 768, 1913, 736, .88]],
    304: [[2071, 613, 1800, 626, 1], [1985, 720, 2085, 671, .54]],
    357: [[1719, 624, 1610, 701, .91], [1861, 789, 1983, 742, .43]],
    422: [[2181, 565, 1897, 594, 1], [1742, 803, 1860, 813, .90]],
    430: [[2034, 694, 2262, 570, .93], [1686, 638, 1634, 697, .90]],
    510: [[1743, 586, 1582, 633, .65], [2360, 540, 2310, 529, .45]],
    530: [[2235, 521, 1991, 550, .92], [1772, 838, 1894, 834, .48]],
    628: [[2095, 723, 2421, 553, 1], [1714, 839, 1822, 866, 1]],
    671: [[1792, 866, 1930, 865, .42]],
    805: [[2632, 442, 2508, 410, .57], [1990, 878, 2333, 775, .81],
      [1703, 875, 1777, 905, .66]],
    862: [[2237, 713, 2558, 557, .79]],
    979: [[2143, 897, 2360, 827, .23]],
    1044: [[2328, 803, 2470, 734, .20]]
  };
  function nearestPosition(orbit, x, y) {
    const targetX = (x - centerX) / orbit.radius;
    const targetY = (y - centerY) / orbit.radius;
    let distance = Infinity;
    let nearest = 0;
    orbit.positions.forEach(([px, py], i) => {
      const d = (px - targetX) ** 2 + (py - targetY) ** 2;
      if (d < distance) {
        nearest = i;
        distance = d;
      }
    });
    return nearest / orbit.positions.length;
  }
  for (const orbit of orbits) {
    orbit.streaks = (streaks[orbit.radius] || []).map(([x, y, tx, ty, strength]) => {
      const head = nearestPosition(orbit, x, y);
      const tail = nearestPosition(orbit, tx, ty);
      return { head, span: (tail - head + 1) % 1, strength };
    });
  }

  function glow(ctx, xRadius, yRadius, colors) {
    ctx.save();
    ctx.scale(xRadius, yRadius);
    const fill = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (const [stop, color] of colors) fill.addColorStop(stop, color);
    ctx.fillStyle = fill;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  function highlight(ctx, orbit, position, span, scale, color, strength) {
    const start = (position % 1 + 1) % 1;
    const samples = orbit.positions;
    const count = samples.length;
    const first = start * count;
    const last = first + span * count;
    function point(t) {
      const index = Math.floor(t);
      const a = samples[index % count];
      const b = samples[(index + 1) % count];
      return [a[0] + (b[0] - a[0]) * (t - index), a[1] + (b[1] - a[1]) * (t - index)];
    }
    const head = point(first);
    const tail = point(last);
    const line = new Path2D();
    line.moveTo(...head);
    for (let i = Math.ceil(first); i < last; i++) line.lineTo(...samples[i % count]);
    line.lineTo(...tail);
    const body = ctx.createLinearGradient(...head, ...tail);
    body.addColorStop(0, 'rgba(' + color + ',.97)');
    body.addColorStop(.46, 'rgba(' + color + ',.87)');
    body.addColorStop(1, 'rgba(' + color + ',.08)');
    const core = ctx.createLinearGradient(...head, ...tail);
    core.addColorStop(0, '#fff');
    core.addColorStop(.45, 'rgba(255,251,255,.90)');
    core.addColorStop(1, 'rgba(242,233,255,0)');
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = strength;
    ctx.strokeStyle = 'rgba(' + color + ',.075)';
    ctx.lineWidth = 9 / scale;
    ctx.stroke(line);
    ctx.strokeStyle = 'rgba(' + color + ',.32)';
    ctx.lineWidth = 4.6 / scale;
    ctx.stroke(line);
    ctx.strokeStyle = body;
    ctx.lineWidth = 2.55 / scale;
    ctx.stroke(line);
    ctx.strokeStyle = core;
    ctx.lineWidth = 1.12 / scale;
    ctx.stroke(line);
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(head[0], head[1], 1.62 / scale, 0, tau);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  window.drawStream = function (ctx, phase) {
    const angle = tau * phase;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(1295, 215);
    ctx.lineTo(2661, 215);
    ctx.lineTo(2555, 1024);
    ctx.lineTo(1295, 1024);
    ctx.clip();
    ctx.translate(centerX, centerY);
    ctx.save();
    ctx.rotate(-.23);
    glow(ctx, 741, 258, [[0, 'rgba(146,121,241,.23)'],
      [.42, 'rgba(106,80,211,.11)'], [1, 'rgba(91,73,179,0)']]);
    ctx.restore();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (const orbit of orbits) {
      const { radius, index, path } = orbit;
      const wave = Math.sin(angle + radius * .009) - Math.sin(radius * .009);
      const scale = radius * (1 + wave * .013);
      const fade = radius > 860 ? .19 : radius > 800 ? .48 : 1;
      const ink = index % 4 === 2 ? '172,198,227' : '196,181,240';
      ctx.save();
      ctx.scale(scale, scale);
      ctx.rotate(.005 * wave);
      ctx.strokeStyle = 'rgba(155,122,246,' + .078 * fade + ')';
      ctx.lineWidth = (radius > 800 ? 5.5 : 4.4) / scale;
      ctx.stroke(path);
      const silver = ctx.createLinearGradient(0, -.34, 0, .29);
      silver.addColorStop(0, 'rgba(' + ink + ',' + .34 * fade + ')');
      silver.addColorStop(.52, 'rgba(' + ink + ',' + .74 * fade + ')');
      silver.addColorStop(1, 'rgba(' + ink + ',' + .80 * fade + ')');
      ctx.strokeStyle = silver;
      ctx.lineWidth = (radius < 130 ? 1.03 : 1.24) / scale;
      ctx.stroke(path);
      const pos = glints[index] - phase * (radius < 130 ? 2 : 1);
      const color = radius === 263 || radius === 805 ? accents[2] : accents[index % 4];
      if (orbit.streaks.length) {
        for (const { head, span, strength } of orbit.streaks) {
          highlight(ctx, orbit, head - phase, span, scale, color, strength);
        }
      } else {
        highlight(ctx, orbit, pos, .15 + .034 * (index % 4), scale, color, .88);
      }
      if (index % 3 === 0 && radius < 600) {
        const inward = (phase + glints[index]) % 1;
        const spacing = radius - (radii[index - 1] || 0);
        const contraction = 1 - inward * spacing / radius;
        ctx.scale(contraction, contraction);
        const strength = .82 * Math.sin(Math.PI * inward) ** 2;
        highlight(ctx, orbit, pos + .48, .078, scale * contraction, color, strength * fade);
      }
      ctx.restore();
    }
    ctx.restore();
    ctx.save();
    ctx.globalCompositeOperation = 'destination-in';
    const fadeLeft = ctx.createLinearGradient(1340, 0, 1740, 0);
    fadeLeft.addColorStop(0, 'transparent');
    fadeLeft.addColorStop(.42, 'rgba(0,0,0,.10)');
    fadeLeft.addColorStop(.74, 'rgba(0,0,0,.53)');
    fadeLeft.addColorStop(1, '#000');
    ctx.fillStyle = fadeLeft;
    ctx.fillRect(0, 0, 2816, 1024);
    ctx.restore();
  };

  window.drawStreamFront = function (ctx, phase) {
    const angle = phase * tau;
    const drift = 133 * (1 - Math.cos(angle)) - 54 * Math.sin(angle);
    for (const start of [391, 1073]) {
      const x = start + drift;
      ctx.save();
      ctx.translate(x, 241 + x * 693 / 2816);
      ctx.rotate(Math.atan(693 / 2816));
      glow(ctx, 73, 4.7, [[0, 'rgba(255,252,255,.94)'], [.43, 'rgba(220,205,255,.59)'], [1, 'rgba(186,172,255,0)']]);
      ctx.restore();
    }
    ctx.save();
    ctx.translate(centerX, centerY);
    const horizontal = ctx.createLinearGradient(-1130, 0, 982, 0);
    horizontal.addColorStop(0, 'rgba(207,201,254,0)');
    horizontal.addColorStop(.065, 'rgba(219,217,255,.35)');
    horizontal.addColorStop(.53, 'rgba(234,230,255,.90)');
    horizontal.addColorStop(.86, 'rgba(185,169,244,.69)');
    horizontal.addColorStop(1, 'rgba(144,122,202,.54)');
    ctx.fillStyle = horizontal;
    ctx.fillRect(-1130, -.86, 2112, 1.72);
    ctx.fillStyle = 'rgba(195,181,243,.5)';
    for (let i = -19; i < 29; i++) {
      const height = i % 4 === 0 ? 9 : 3;
      ctx.fillRect(i * 26.8, -height / 2, .8, height);
    }
    const vertical = ctx.createLinearGradient(0, -52, 0, 282);
    vertical.addColorStop(0, 'rgba(235,222,255,0)');
    vertical.addColorStop(.14, '#f9f3ff');
    vertical.addColorStop(.46, 'rgba(213,197,255,.78)');
    vertical.addColorStop(1, 'rgba(150,124,239,.13)');
    ctx.fillStyle = vertical;
    ctx.fillRect(-.82, -52, 1.64, 334);
    ctx.strokeStyle = 'rgba(200,189,240,.36)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, 109, -.76, 1.37);
    ctx.stroke();
    const pulse = 1 + .075 * Math.sin(angle);
    ctx.scale(pulse, pulse);
    glow(ctx, 92, 78, [[0, 'rgba(255,255,255,.99)'],
      [.11, 'rgba(254,249,255,.94)'], [.24, 'rgba(237,227,255,.69)'],
      [.54, 'rgba(190,165,255,.21)'], [1, 'rgba(170,137,255,0)']]);
    ctx.fillStyle = '#fff';
    const rays = [43, 22, 44, 20, 34, 17, 52, 23];
    ctx.beginPath();
    rays.forEach((length, i) => {
      const a = tau * i / 8;
      const mid = a + tau / 16;
      const x = Math.cos(a) * length;
      const y = Math.sin(a) * length;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      ctx.lineTo(Math.cos(mid) * 4.4, Math.sin(mid) * 4.4);
    });
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };
})();
