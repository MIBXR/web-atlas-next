(() => {
  const blue = '88,184,255';
  const violet = '140,107,255';
  const lavender = '184,164,255';
  const silver = '230,238,255';
  const champagne = '250,232,207';
  const tau = Math.PI * 2;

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

  const refraction = { x: 516, y: 598, width: 770, height: 265 };
  const indigo = '16,23,57';

  function offset([x, y], [dx, dy], scale = 1) {
    return [x + dx * scale, y + dy * scale];
  }

  function difference([x, y], [a, b]) {
    return [x - a, y - b];
  }

  function unit([x, y]) {
    const length = Math.hypot(x, y);
    return [x / length, y / length];
  }

  function dot([x, y], [a, b]) {
    return x * a + y * b;
  }

  function cross([x, y], [a, b]) {
    return x * b - y * a;
  }

  function outward([x, y]) {
    return unit([y, -x]);
  }

  function path(points) {
    const shape = new Path2D();
    shape.moveTo(...points[0]);
    for (const point of points.slice(1)) shape.lineTo(...point);
    shape.closePath();
    return shape;
  }

  function prism(corners, depth, tint, cut, bevel) {
    const outline = corners.flatMap((point, i) => [corners.at(i - 1), corners[(i + 1) % corners.length]].map(next => {
      const edge = difference(next, point);
      return offset(point, edge, Math.min(.18, cut / Math.hypot(...edge)));
    }));
    const edges = outline.map((point, i) => difference(outline[(i + 1) % outline.length], point));
    const normals = edges.map(outward);
    const inset = outline.map((point, i) => {
      const a = normals.at(i - 1);
      const b = normals[i];
      return offset(point, [a[0] + b[0], a[1] + b[1]], -bevel / (1 + dot(a, b)));
    });
    return {
      corners, outline, edges, normals, tint, inset,
      cap: path(inset),
      rear: outline.map(point => offset(point, depth)),
      depth
    };
  }

  function parallelPlate(center, angle, radius, thickness, tint) {
    const axis = [Math.cos(angle), Math.sin(angle)];
    const across = [-axis[1], axis[0]];
    const a = offset(center, across, -radius);
    const b = offset(center, across, radius);
    return prism([
      offset(a, axis, -thickness), offset(a, axis, thickness),
      offset(b, axis, thickness), offset(b, axis, -thickness)
    ], [6, 4], tint, 5, 2);
  }

  const collimatorsA = [
    parallelPlate([152, 393], -.36, 29, 6, blue),
    parallelPlate([190, 388], -.36, 25, 10, silver)
  ];
  const collimatorsB = [
    parallelPlate([113, 483], .4, 17, 5, lavender),
    parallelPlate([162, 494], .4, 23, 9, violet)
  ];
  const inputA = prism([[211, 322], [295, 314], [369, 405], [246, 450]], [19, 13], blue, 11, 6);
  const inputB = prism([[205, 460], [305, 450], [360, 548], [230, 563]], [17, 11], violet, 9, 5);
  const rearA = prism([[433, 337], [1120, 433], [1139, 574], [397, 451]], [21, 14], blue, 17, 5);
  const rearB = prism([[414, 515], [654, 610], [630, 693], [394, 582]], [12, 9], lavender, 9, 5);
  const rearSpare = prism([[465, 304], [1051, 391], [1062, 415], [458, 330]], [9, 4], silver, 7, 2);
  const frontPlate = prism([[548, 789], [897, 629], [1092, 622], [930, 728]], [11, 8], blue, 12, 4);
  const frontRelay = parallelPlate([1135, 769], .17, 44, 7, lavender);
  const receiverA = prism([[1455, 661], [1537, 672], [1593, 786], [1488, 799]], [22, 14], blue, 11, 5);
  const receiverB = prism([[1284, 747], [1420, 731], [1470, 812], [1314, 866]], [20, 13], violet, 13, 5);
  const turningPrism = prism([[1627, 793], [1695, 891], [1627, 891]], [14, 8], lavender, 7, 4);
  const outputA = parallelPlate([1705, 854], .76, 36, 8, silver);
  const outputB = parallelPlate([1638, 913], 1.85, 24, 7, blue);
  const rearPrisms = [...collimatorsA, ...collimatorsB, rearSpare, rearA, rearB, inputA, inputB,
    receiverB, receiverA, outputA, turningPrism, outputB];

  function transmit(origin, direction, glass, index) {
    let inside = false;
    const contacts = [];
    for (let hit = 0; hit < glass.edges.length; hit++) {
      let distance = Infinity;
      let normal;
      for (const [i, edge] of glass.edges.entries()) {
        const delta = difference(glass.outline[i], origin);
        const denominator = cross(direction, edge);
        const length = cross(delta, edge) / denominator;
        const edgePosition = cross(delta, direction) / denominator;
        if (length > .01 && length < distance && edgePosition >= 0 && edgePosition <= 1) {
          distance = length;
          normal = glass.normals[i];
        }
      }
      if (!normal) break;
      origin = offset(origin, direction, distance);
      contacts.push(origin);
      if (inside) normal = [-normal[0], -normal[1]];
      const cosine = -dot(normal, direction);
      const ratio = inside ? index : 1 / index;
      const discriminant = 1 - ratio ** 2 * (1 - cosine ** 2);
      if (discriminant < 0) {
        direction = offset(direction, normal, 2 * cosine);
        continue;
      }
      direction = offset(direction.map(value => value * ratio), normal, ratio * cosine - Math.sqrt(discriminant));
      if (inside) break;
      inside = true;
    }
    return { origin, direction, contacts };
  }

  function lengthOf(points) {
    return points.slice(1).reduce((length, point, i) => length + Math.hypot(...difference(point, points[i])), 0);
  }

  const detectors = [];

  function beam(origin, slope, prisms, color, index, lag, turns) {
    let direction = unit([1, slope]);
    const points = [origin];
    let frontStart;
    let frontEnd;
    for (const glass of prisms) {
      if (glass === receiverB) {
        frontEnd = points.length;
        points.push(offset(origin, direction, (1241 - origin[0]) / direction[0]));
      }
      const result = transmit(origin, direction, glass, index);
      if (glass === frontPlate) frontStart = points.length;
      points.push(...result.contacts);
      ({ origin, direction } = result);
    }
    detectors.push({ point: origin, color, lag });
    const total = lengthOf(points);
    const sections = frontStart !== undefined ? [
      [points.slice(0, frontStart + 1), false], [points.slice(frontStart, frontEnd + 1), true],
      [points.slice(frontEnd), false]
    ] : [[points, false]];
    let start = 0;
    return sections.map(([segment, front]) => {
      const end = start + lengthOf(segment);
      const section = { segment, front, color, lag, turns, total, start, end };
      start = end;
      return section;
    });
  }

  const spectrum = [[blue, 1.54], [silver, 1.555], [violet, 1.57]];
  const rays = spectrum.flatMap(([color, index], i) => [
    ...beam([64, 403 + (i - 1) * 2], -.12, [...collimatorsA, inputA, rearA, receiverA, outputA],
      color, index, .13 + i * .12, 2),
    ...beam([64, 471 + (i - 1) * 2], .23, [...collimatorsB, inputB, rearB, frontPlate, frontRelay, receiverB, turningPrism, outputB],
      color, index, .32 + i * .14, 3)
  ]);

  function drawRays(ctx, phase, foreground) {
    for (const { segment, front, color, lag, turns, total, start, end } of rays) {
      if (front !== foreground) continue;
      stroke(ctx, segment, color, .065, 6.4);
      stroke(ctx, segment, color, .23, 2.25);
      stroke(ctx, segment, color, .7, .85);
      const progress = (phase / tau * turns + lag) % 1;
      const head = progress * total;
      const from = Math.max(head - 48, start);
      const to = Math.min(head, end);
      if (to <= from) continue;
      const fade = Math.min(1, Math.sin(progress * Math.PI) * 4);
      stroke(ctx, trackSlice(segment, from - start, to - start), color, fade * .65, 3.5);
      const core = Math.max(from, head - 17);
      if (to > core) stroke(ctx, trackSlice(segment, core - start, to - start), silver, fade * .91, 1.25);
    }
  }

  function drawPrism(ctx, glass, phase) {
    const { outline, inset, rear, normals, depth, tint, cap, corners } = glass;
    const light = .8 + .2 * Math.cos(phase + corners[0][0] * .009);
    stroke(ctx, rear, tint, .24, .85, true);
    for (const [i, a] of outline.entries()) {
      const j = (i + 1) % outline.length;
      const b = outline[j];
      if (dot(normals[i], depth) > 0) {
        trace(ctx, [a, rear[i], rear[j], b], true);
        ctx.fillStyle = ink(tint, .14 + .09 * Math.abs(normals[i][0]));
        ctx.fill();
        stroke(ctx, [a, rear[i], rear[j], b], tint, .35, .75);
      }
      trace(ctx, [a, b, inset[j], inset[i]], true);
      const lit = dot(normals[i], [-.39, -.92]);
      ctx.fillStyle = lit > 0 ? ink(silver, (.14 + .22 * lit) * light) : ink(tint, .13);
      ctx.fill();
      stroke(ctx, [a, b], lit > .45 ? silver : tint, (lit > .45 ? .77 : .40) * light, 1.05);
      if (lit > .25) stroke(ctx, [inset[i], inset[j]], lit > .65 ? tint : violet, .48 * light, .85);
    }
    const coat = ctx.createLinearGradient(...corners[0], ...corners[2]);
    coat.addColorStop(0, ink(tint, .14));
    coat.addColorStop(.56, ink(indigo, .10));
    coat.addColorStop(1, ink(tint, .07));
    ctx.fillStyle = coat;
    ctx.fill(cap);
  }

  function between(from, to, fraction) {
    return offset(from, difference(to, from), fraction);
  }

  const crystalCuts = new Map([inputA, inputB, receiverA, receiverB].map((glass, i) => {
    const [a, b, c, d] = glass.corners;
    const shoulder = between(a, b, .59);
    const foot = between(d, c, .42);
    const ridge = offset(between(shoulder, foot, .57), i % 2 ? [-19, 7] : [-14, -13]);
    return [glass, {
      polish: path([a, shoulder, ridge, foot, d]),
      filter: path([shoulder, b, c, ridge]),
      base: path([ridge, c, foot]),
      ridge: [shoulder, ridge, foot],
      keel: [ridge, c]
    }];
  }));

  function drawCuts(ctx, glass, cuts, phase) {
    const { polish, filter, base, ridge, keel } = cuts;
    ctx.save();
    ctx.clip(glass.cap);
    const light = .82 + .18 * Math.sin(phase + ridge[0][0] * .006);
    const reflection = ctx.createLinearGradient(...ridge[0], ...ridge[2]);
    reflection.addColorStop(0, ink(silver, .24 * light));
    reflection.addColorStop(.47, ink(glass.tint, .09));
    reflection.addColorStop(1, ink(indigo, .12));
    ctx.fillStyle = reflection;
    ctx.fill(polish);
    ctx.fillStyle = ink(glass.tint, .14);
    ctx.fill(filter);
    ctx.fillStyle = ink(indigo, .48);
    ctx.fill(base);
    stroke(ctx, keel, glass.tint, .35, .9);
    stroke(ctx, ridge, silver, .57 * light, .95);
    stroke(ctx, ridge.map(([x, y]) => [x + 1.5, y]), glass.tint, .45, .8);
    ctx.restore();
  }

  const [tip, shoulder, point, base] = frontPlate.corners;
  const seamA = [between(tip, shoulder, .49), between(tip, base, .40)];
  const seamB = [between(tip, shoulder, .89), between(tip, base, .77)];

  function facet(points, azimuth, tilt, thickness, tint) {
    const incidence = tilt * Math.PI / 180;
    const transmission = Math.asin(Math.sin(incidence) / 1.555);
    const displacement = thickness * Math.sin(incidence - transmission) / Math.cos(transmission);
    return {
      shape: path(points),
      dx: Math.round(Math.cos(azimuth) * displacement),
      dy: Math.round(Math.sin(azimuth) * displacement),
      tint
    };
  }

  const frontFacets = [
    facet([tip, ...seamA], 1.06, 34, 22, blue),
    facet([seamA[0], ...seamB, seamA[1]], -1.79, 43, 32, silver),
    facet([seamB[0], shoulder, point, base, seamB[1]], -.18, 37, 31, violet)
  ];
  const relayFace = facet(frontRelay.corners, -.76, 32, 17, lavender);

  function sample(ctx, glass, facets, backdrop) {
    ctx.save();
    ctx.clip(glass.cap);
    for (const { shape, dx, dy, tint } of facets) {
      ctx.save();
      ctx.clip(shape);
      ctx.drawImage(backdrop, refraction.x + dx, refraction.y + dy);
      ctx.fillStyle = ink(tint, .065);
      ctx.fill(shape);
      ctx.restore();
    }
    ctx.restore();
  }

  function back(ctx, phase) {
    for (const glass of rearPrisms) {
      drawPrism(ctx, glass, phase);
      const cuts = crystalCuts.get(glass);
      if (cuts) drawCuts(ctx, glass, cuts, phase);
    }
    drawRays(ctx, phase, false);
    for (const { point: [x, y], color, lag } of detectors) {
      glow(ctx, x, y, 6, color, .23 + .12 * Math.cos(phase * 2 + lag * tau));
      ctx.fillStyle = ink(silver, .69);
      ctx.fillRect(x - .7, y - .7, 1.4, 1.4);
    }
  }

  function front(ctx, phase, backdrop) {
    sample(ctx, frontPlate, frontFacets, backdrop);
    sample(ctx, frontRelay, [relayFace], backdrop);
    drawPrism(ctx, frontPlate, phase);
    drawPrism(ctx, frontRelay, phase);
    ctx.save();
    ctx.clip(frontPlate.cap);
    for (const seam of [seamA, seamB]) {
      stroke(ctx, seam.map(([x, y]) => [x + 1, y]), violet, .51, .85);
      stroke(ctx, seam, silver, .69, .9);
    }
    ctx.restore();
    drawRays(ctx, phase, true);
  }

  function reflectedLight(ctx, x, y, silhouette) {
    const radius = 195;
    const bounds = [x - radius, y - radius, radius * 2, radius * 2];
    ctx.save();
    ctx.beginPath();
    ctx.rect(...bounds);
    ctx.clip();
    silhouette(ctx);
    const wash = ctx.createRadialGradient(x, y, 12, x, y, radius);
    wash.addColorStop(0, ink(silver, 0.38));
    wash.addColorStop(.38, ink(blue, 0.12));
    wash.addColorStop(1, ink(blue, 0));
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = wash;
    ctx.fillRect(...bounds);
    ctx.restore();
  }

  function hand(ctx, phase, { x, y }, silhouette) {
    if (silhouette) reflectedLight(ctx, x, y, silhouette);

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const route = [[x, y], [801, y], [829, 139], [1068, 139],
      [1132, 203], [1283, 203], [1353, 273], [1542, 273]];
    const laser = ctx.createLinearGradient(x, y, 1542, 273);
    laser.addColorStop(0, ink(silver, 0.91));
    laser.addColorStop(0.28, ink(blue, 0.31));
    laser.addColorStop(0.68, ink(lavender, 0.73));
    laser.addColorStop(1, ink(silver, 0.65));
    stroke(ctx, route, blue, 0.12, 3.8);
    trace(ctx, route);
    ctx.strokeStyle = laser;
    ctx.lineWidth = 1.15;
    ctx.stroke();
    stroke(ctx, route.map(([a, b]) => [a, b + 4]), lavender, 0.18, 0.7);
    stroke(ctx, [[1132, 203], [1148, 220], [1235, 220]], blue, 0.3, 0.8);

    for (const [a, b] of route.slice(2, -1)) {
      stroke(ctx, [[a - 3.5, b], [a, b - 3.5], [a + 3.5, b], [a, b + 3.5]], silver, 0.82, 1, true);
    }
    const length = route.slice(1).reduce((sum, [a, b], i) => sum + Math.hypot(a - route[i][0], b - route[i][1]), 0);
    const pulse = phase / tau * 2;
    vector(ctx, route, (pulse + .67) % 1, blue, length, .96);
    vector(ctx, route, (pulse + .63) % 1, lavender, length, .42);
    ctx.fillStyle = ink(silver, 0.85);
    ctx.font = '12px Consolas, monospace';
    ctx.fillText('PRISM_LOCK [4_MODALITIES] -> [9.84M NEEDLE]', 1122, 132);

    glow(ctx, x, y, 74, lavender, .25);
    glow(ctx, x, y, 39, blue, .50);

    const spin = phase + .48;
    const lean = 4 * Math.sin(phase);
    const crown = [x - lean, y - 25];
    const point = [x + lean, y + 24];
    const belt = Array.from({ length: 4 }, (_, i) => {
      const angle = spin + i * tau / 4;
      return [x + 20 * Math.cos(angle), y + 5 * Math.sin(angle), Math.sin(angle)];
    });
    const faces = belt.map((edge, i) => {
      const next = belt[(i + 1) % belt.length];
      return { edge, next, depth: (edge[2] + next[2]) / 2 };
    }).sort((a, b) => a.depth - b.depth);

    for (const { edge, next, depth } of faces) {
      const intensity = .45 + depth * .35;
      const top = ctx.createLinearGradient(crown[0], crown[1], x, y + 4);
      top.addColorStop(0, ink(silver, .92));
      top.addColorStop(.46, ink(depth > 0 ? blue : lavender, intensity));
      top.addColorStop(1, ink(violet, .20));
      const base = ctx.createLinearGradient(x, y - 3, point[0], point[1]);
      base.addColorStop(0, ink(depth > 0 ? silver : blue, intensity));
      base.addColorStop(.65, ink(violet, .30 + intensity * .27));
      base.addColorStop(1, ink(blue, .88));
      for (const [tip, fill] of [[crown, top], [point, base]]) {
        trace(ctx, [tip, edge, next], true);
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = ink(silver, .30 + intensity * .53);
        ctx.lineWidth = .78;
        ctx.stroke();
      }
    }

    glow(ctx, x, y, 13, champagne, .43);
    stroke(ctx, [[x - 13, y], [x + 13, y]], silver, .85, .8);
    stroke(ctx, [[x, y - 10], [x, y + 10]], silver, .8, .8);
    ctx.restore();
  }
  window.prismOptics = { back, front, hand, refraction };
})();
