window.drawRibbon = (() => {
  const tau = 2 * Math.PI;
  // Periodic cubic B-spline controls: stage x, stage y, current half-width.
  const controls = [
    [67, 541, 56], [99, 673, 51], [256, 761, 47], [427, 794, 44],
    [614, 742, 43], [816, 657, 39], [993, 618, 39], [1145, 665, 48],
    [1294, 780, 56], [1442, 839, 61], [1576, 815, 58], [1675, 755, 53],
    [1706, 649, 46], [1670, 531, 51], [1574, 466, 55], [1436, 463, 54],
    [1295, 487, 54], [1176, 544, 49], [1064, 534, 41],
    [956, 503, 42], [810, 480, 50], [605, 370, 57], [390, 307, 66],
    [223, 330, 63], [102, 419, 60]
  ];
  const steps = 12;
  const count = controls.length * steps;
  const bed = [];
  let length = 0;
  for (let i = 0; i < count; i++) {
    const span = Math.floor(i / steps);
    const [a, b, c, d] = [-1, 0, 1, 2].map(offset =>
      controls[(span + offset + controls.length) % controls.length]);
    const t = i % steps / steps, r = 1 - t;
    const weights = [r ** 3, 4 - 6 * t*t + 3 * t**3, 4 - 6 * r*r + 3 * r**3, t ** 3];
    const [x, y, width] = [0, 1, 2].map(k =>
      (a[k]*weights[0] + b[k]*weights[1] + c[k]*weights[2] + d[k]*weights[3]) / 6);
    const [dx, dy] = [0, 1].map(k => r*r*(b[k]-a[k]) +
      (1 + 2*t*r)*(c[k]-b[k]) + t*t*(d[k]-c[k]));
    const speed = Math.hypot(dx, dy);
    if (i) length += Math.hypot(x - bed[i-1].x, y - bed[i-1].y);
    bed.push({ x, y, width, tx: dx / speed, ty: dy / speed, distance: length });
  }
  length += Math.hypot(bed[0].x - bed[count-1].x, bed[0].y - bed[count-1].y);

  function smoothstep(start, end, distance) {
    const t = Math.max(0, Math.min(1, (distance - start) / (end - start)));
    return t*t*t * (t*(6*t - 15) + 10);
  }

  const first = 6 * steps, last = 19 * steps;
  const enter = bed[first].distance, wired = bed[8 * steps].distance;
  const leave = bed[16 * steps].distance, liquid = bed[last].distance;
  for (const p of bed) {
    p.angle = tau * p.distance / length;
    p.wire = smoothstep(enter, wired, p.distance) * (1 - smoothstep(leave, liquid, p.distance));
  }

  // The matte carries the arc-length blend across each entire normal section.
  const bend = bed.slice(first, last + 1);
  const margin = 18;
  const left = Math.floor(Math.min(...bend.map(p => p.x - p.width - margin)));
  const top = Math.floor(Math.min(...bend.map(p => p.y - p.width - margin)));
  const right = Math.ceil(Math.max(...bend.map(p => p.x + p.width + margin)));
  const bottom = Math.ceil(Math.max(...bend.map(p => p.y + p.width + margin)));
  function bendSurface() {
    const canvas = document.createElement('canvas');
    canvas.width = right - left;
    canvas.height = bottom - top;
    const ctx = canvas.getContext('2d');
    ctx.translate(-left, -top);
    return ctx;
  }
  const matte = bendSurface();
  const wire = bendSurface();
  matte.globalCompositeOperation = 'lighter';
  for (let i = first; i < last; i++) {
    const a = bed[i], b = bed[i+1];
    const ramp = matte.createLinearGradient(a.x, a.y, b.x, b.y);
    ramp.addColorStop(0, `rgba(255,255,255,${a.wire})`);
    ramp.addColorStop(1, `rgba(255,255,255,${b.wire})`);
    matte.fillStyle = ramp;
    matte.beginPath();
    const aw = a.width + margin, bw = b.width + margin;
    matte.moveTo(a.x - a.ty*aw, a.y + a.tx*aw);
    matte.lineTo(b.x - b.ty*bw, b.y + b.tx*bw);
    matte.lineTo(b.x + b.ty*bw, b.y - b.tx*bw);
    matte.lineTo(a.x + a.ty*aw, a.y - a.tx*aw);
    matte.closePath();
    matte.fill();
  }

  // Each span shares its endpoint and both derivatives with the next, including at the wrap.
  function closedPath(points) {
    const path = new Path2D();
    for (let i = 0; i < count; i++) {
      const a = points[(i+count-1) % count], b = points[i];
      const c = points[(i+1) % count], d = points[(i+2) % count];
      if (!i) path.moveTo((a.x + 4*b.x + c.x)/6, (a.y + 4*b.y + c.y)/6);
      path.bezierCurveTo((2*b.x+c.x)/3, (2*b.y+c.y)/3, (b.x+2*c.x)/3, (b.y+2*c.y)/3,
        (b.x+4*c.x+d.x)/6, (b.y+4*c.y+d.y)/6);
    }
    path.closePath();
    return path;
  }

  const washes = 24;
  const colors = [
    [0, 35,71,200,.36], [.09, 127,168,255,.39], [.20, 203,223,255,.28],
    [.29, 238,245,255,.65], [.41, 190,214,255,.26], [.58, 127,168,255,.13],
    [.75, 182,206,255,.29], [.88, 238,245,255,.61], [1, 91,129,220,.33]
  ];
  const waterInk = Array.from({ length: washes }, (_, i) => {
    const v = (i + .5) / washes;
    const j = colors.findIndex(stop => stop[0] >= v);
    const a = colors[j-1], b = colors[j], t = (v - a[0]) / (b[0] - a[0]);
    return 'rgba(' + [1,2,3,4].map(k => a[k] + t*(b[k]-a[k])).join(',') + ')';
  });

  function surfacePoints(p, phase) {
    const wet = 1 - p.wire;
    const wave = 3*p.angle - phase;
    const width = p.width * (1 + wet*.07*Math.sin(wave));
    const drift = wet * (3*Math.sin(wave) + 1.5*Math.cos(5*p.angle + phase));
    const roll = .90*Math.sin(2*p.angle - .4) + .11*Math.sin(p.angle + phase);
    const breadth = width*Math.cos(roll), skew = width*.58*Math.sin(roll);
    const camber = width*(.14 + .23*Math.sin(roll));
    return Array.from({ length: washes + 1 }, (_, i) => {
      const v = 2*i/washes - 1;
      const fold = wet * (1-v*v) * (.09*Math.sin(6*p.angle - phase + 3*v)
        + .035*Math.sin(10*p.angle + 2*phase - 2*v));
      const normal = drift + breadth*(v + fold);
      const tangent = skew*v + camber*(1-v*v);
      return { x: p.x - p.ty*normal + p.tx*tangent, y: p.y + p.tx*normal + p.ty*tangent };
    });
  }

  function drawWater(ctx, paths) {
    ctx.save();
    for (let i = 0; i < washes; i++) {
      const band = new Path2D(paths[i]);
      band.addPath(paths[i+1]);
      ctx.fillStyle = waterInk[i];
      ctx.fill(band, 'evenodd');
    }
    for (const [i, color, width] of [
      [0,'#4971D6A3',1.15], [2,'#DCEBFFBF',.85], [6,'#DCEBFF87',.7],
      [7,'#EEF4FCE0',1.9], [10,'#A6C7FF8A',.8], [16,'#DCEBFF8F',.7],
      [21,'#E8F1FFDB',1.55], [23,'#7FA8FF91',.75], [24,'#2347C875',1]
    ]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke(paths[i]);
    }
    ctx.globalCompositeOperation = 'destination-out';
    ctx.drawImage(matte.canvas, left, top);
    ctx.restore();
  }

  const lanes = [0, 3, 6, 9, 12, 15, 18, 21, 24];
  const flangeOffset = new DOMMatrix([1, 0, 0, 1, 3, 8]);
  function drawTruss(ctx, paths, sections, phase) {
    wire.clearRect(left, top, right-left, bottom-top);
    const shell = new Path2D(paths[0]);
    shell.addPath(paths[washes]);
    wire.fillStyle = '#4D6BFE17';
    wire.fill(shell, 'evenodd');

    const sill = new Path2D();
    sill.addPath(paths[washes], flangeOffset);
    const flange = new Path2D(paths[washes]);
    flange.addPath(sill);
    wire.fillStyle = '#2347C81C';
    wire.fill(flange, 'evenodd');
    wire.strokeStyle = '#2347C8A6';
    wire.lineWidth = .9;
    wire.stroke(sill);

    const pitch = 32;
    let section = first, previousFoot;
    wire.beginPath();
    for (let distance = enter + pitch*phase/tau; distance < liquid; distance += pitch) {
      while (bed[section+1].distance < distance) section++;
      const t = (distance - bed[section].distance) / (bed[section+1].distance - bed[section].distance);
      const [a, mid, b] = [0, washes/2, washes].map(lane => {
        const start = sections[section][lane], end = sections[section+1][lane];
        return { x: start.x + t*(end.x-start.x), y: start.y + t*(end.y-start.y) };
      });
      wire.moveTo(a.x, a.y);
      wire.quadraticCurveTo(2*mid.x - (a.x+b.x)/2, 2*mid.y - (a.y+b.y)/2, b.x, b.y);
      if (previousFoot) {
        wire.lineTo(previousFoot.x, previousFoot.y);
        wire.moveTo(b.x, b.y);
      }
      previousFoot = { x: b.x + flangeOffset.e, y: b.y + flangeOffset.f };
      wire.lineTo(previousFoot.x, previousFoot.y);
    }
    wire.strokeStyle = '#2347C87D';
    wire.lineWidth = .8;
    wire.stroke();
    wire.save();
    wire.lineCap = 'round';
    lanes.forEach((lane, j) => {
      const track = paths[lane];
      wire.setLineDash([]);
      const edge = lane === 0 || lane === washes;
      wire.strokeStyle = edge ? '#2347C8' : j % 2 ? '#4D6BFEC2' : '#7FA8FF';
      wire.lineWidth = edge ? 1.7 : lane === washes/2 ? 1.45 : 1;
      wire.stroke(track);

      if (j % 2 === 0) return;
      const forward = j % 4 === 1;
      const spacing = 145 + (j % 3)*21;
      const travel = (forward ? 1 : -1) * phase/tau * spacing * 7 + j*51;
      const packet = forward ? '#3A62F5' : '#E8F1FF';
      for (const [tail, width, ink] of [
        [27, 4.3, forward ? '#4D6BFE54' : '#2347C88A'], [14, 2.8, packet]
      ]) {
        wire.setLineDash([tail, spacing-tail]);
        wire.lineDashOffset = -travel + (forward ? tail : 0);
        wire.strokeStyle = ink;
        wire.lineWidth = width;
        wire.stroke(track);
      }
    });
    wire.restore();
    wire.save();
    wire.globalCompositeOperation = 'destination-in';
    wire.drawImage(matte.canvas, left, top);
    wire.restore();
    ctx.drawImage(wire.canvas, left, top);
  }

  const plumes = [[0,6,64], [2,5,48], [4,5,47], [5,6,53], [19,5,57], [23,6,62]];
  function drawMist(ctx, phase) {
    ctx.save();
    for (const [span, number, rise] of plumes) {
      for (let i = 0; i < number; i++) {
        const seed = i*2.39996 + span;
        const age = (phase/tau + i*.61803 + span*.13) % 1;
        const station = (span*steps + 6*Math.sin(seed) + age*5 + count) % count;
        const index = Math.floor(station), t = station - index;
        const a = bed[index], b = bed[(index+1) % count];
        const side = Math.cos(seed)*a.width*.86;
        const x = a.x + t*(b.x-a.x) - a.ty*side + 2.5*Math.sin(seed + phase);
        const y = a.y + t*(b.y-a.y) + a.tx*side - rise*age;
        const r = (i % 4 === 0 ? 2.5 : .9 + .4*(i % 3)) * (.8 + .25*age);
        ctx.globalAlpha = .72*(1-a.wire)*Math.sin(Math.PI*age);
        const mist = ctx.createRadialGradient(x, y, 0, x, y, 2.4*r);
        mist.addColorStop(0, '#EEF4FC');
        mist.addColorStop(.36, '#DCEBFFDF');
        mist.addColorStop(.60, '#7FA8FF75');
        mist.addColorStop(1, '#7FA8FF00');
        ctx.fillStyle = mist;
        ctx.fillRect(x-2.4*r, y-2.4*r, 4.8*r, 4.8*r);
      }
    }
    ctx.restore();
  }

  return function drawRibbon(back, front, phase) {
    phase %= tau;
    const sections = bed.map(p => surfacePoints(p, phase));
    const paths = Array.from({ length: washes + 1 }, (_, i) =>
      closedPath(sections.map(section => section[i])));
    drawWater(back, paths);
    drawTruss(back, paths, sections, phase);
    drawMist(back, phase);

    // Transfer the hem arc on pixel boundaries in open water, keeping its antialiasing and opacity.
    const hemX = 1104, hemY = 606, height = back.canvas.height - hemY;
    front.drawImage(back.canvas, 0, hemY, hemX, height, 0, hemY, hemX, height);
    back.clearRect(0, hemY, hemX, height);
  };
})();
