window.drawRibbon = (() => {
  const turn = Math.PI * 2;
  const curves = [
    [[130, 544], [148, 415], [378, 306], [566, 353]],
    [[566, 353], [739, 396], [840, 524], [984, 611]],
    [[984, 611], [1155, 715], [1368, 848], [1509, 820]],
    [[1509, 820], [1633, 795], [1714, 751], [1703, 697]],
    [[1703, 697], [1687, 618], [1514, 604], [1382, 618]],
    [[1382, 618], [1200, 637], [1108, 561], [984, 611]],
    [[984, 611], [792, 688], [595, 773], [397, 733]],
    [[397, 733], [243, 702], [112, 673], [130, 544]]
  ];
  const subdivisions = 32;
  const count = curves.length * subdivisions;
  const samples = [];
  for (let i = 0; i <= count; i++) {
    const segment = Math.min(7, Math.floor(i / subdivisions));
    const u = i / subdivisions - segment;
    const v = 1 - u;
    const [a, b, c, d] = curves[segment];
    const position = axis => v**3*a[axis] + 3*v*v*u*b[axis] + 3*v*u*u*c[axis] + u**3*d[axis];
    const tangent = axis => v*v*(b[axis]-a[axis]) + 2*v*u*(c[axis]-b[axis]) + u*u*(d[axis]-c[axis]);
    const length = Math.hypot(tangent(0), tangent(1));
    samples.push({
      x: position(0), y: position(1),
      tx: tangent(0) / length, ty: tangent(1) / length,
      angle: i * turn / count
    });
  }

  const silver = [
    [0, 152, 240, 247], [.05, 63, 109, 163], [.14, 35, 54, 104],
    [.21, 102, 184, 222], [.27, 223, 243, 244], [.30, 109, 171, 216],
    [.42, 51, 75, 143], [.52, 85, 113, 198], [.63, 160, 166, 230],
    [.71, 106, 107, 192], [.83, 58, 57, 134], [.92, 170, 151, 210],
    [.965, 233, 226, 239], [1, 95, 128, 202]
  ];
  const stops = [35, 182, 300, 455, 606, 775, 930, 1045, 1175];
  const opacity = [.72, .79, .83, .66, .66, .51, .35, .15, 0];
  const gradientCache = new WeakMap();
  const lanes = 46;
  const wires = [-1.10, -1, -.87, -.68, -.46, -.24, 0, .23, .43, .64, .82, .93, 1, 1.13];

  function material(ctx) {
    if (gradientCache.has(ctx)) return gradientCache.get(ctx);
    const bands = [];
    for (let j = 0; j < lanes; j++) {
      const f = (j + .5) / lanes;
      const grad = ctx.createLinearGradient(stops[0], 0, stops.at(-1), 0);
      stops.forEach((x, k) => {
        const angle = x * .007 + .55;
        const at = f + .148 * Math.sin(angle + f * 2) * Math.sin(f * Math.PI);
        const right = silver.findIndex(p => p[0] >= at);
        const lo = silver[Math.max(0, right - 1)], hi = silver[right];
        const mix = (at - lo[0]) / (hi[0] - lo[0] || 1);
        const rgb = [1, 2, 3].map(c => lo[c] * (1-mix) + hi[c] * mix);
        rgb[0] += 55 * Math.sin(angle - .4) + 13 * Math.sin(f * 47 + k);
        rgb[1] += 20 * Math.cos(angle - 1) - 12 * Math.sin(f * 27);
        grad.addColorStop((x - stops[0]) / (stops.at(-1) - stops[0]),
          `rgba(${rgb.map(c => Math.round(Math.max(0, Math.min(255, c)))).join(',')},${opacity[k]})`);
      });
      bands.push(grad);
    }
    const threads = wires.map((f, j) => {
      const grad = ctx.createLinearGradient(70, 0, 1715, 0);
      const outer = Math.abs(f) > .95;
      const cold = j % 4 === 1 || j % 4 === 2;
      grad.addColorStop(0, outer ? '#b6dcf1b0' : '#cfd5ef16');
      grad.addColorStop(.40, outer ? '#ffe8d59c' : '#e0c8fb15');
      grad.addColorStop(.57, cold ? '#78d9fcbf' : '#a49bf59c');
      grad.addColorStop(.76, cold ? '#4996ffec' : '#9866f8d9');
      grad.addColorStop(.93, cold ? '#60dcfff3' : '#ba8affed');
      grad.addColorStop(1, cold ? '#93e8fff3' : '#b397fff3');
      return grad;
    });
    const ink = { bands, threads };
    gradientCache.set(ctx, ink);
    return ink;
  }

  let currentPhase;
  let sections;
  function shape(phase) {
    if (phase === currentPhase) return sections;
    currentPhase = phase;
    sections = samples.map(({x, y, tx, ty, angle: a}) => {
      const left = Math.max(0, Math.min(1, (1170 - x) / 430));
      const roll = .84 + .88 * Math.sin(a*3 - .8) + .23 * Math.cos(a*5 + phase);
      const width = 38 + 26 * left + 13 * Math.cos(2*a + .8);
      const normal = width * (.19 + .81 * Math.cos(roll));
      const slant = width * .49 * Math.sin(roll);
      const camber = 13 + 15 * left;
      const drift = Math.sin(2*a + phase)*4.8 + Math.cos(3*a-phase)*2.3;
      return {
        x: x - ty*drift, y: y + tx*drift,
        ax: -ty*normal + tx*slant, ay: tx*normal + ty*slant,
        bx: -ty*Math.sin(roll)*camber, by: tx*Math.sin(roll)*camber
      };
    });
    return sections;
  }
  function trace(ctx, frames, i, f, first = false) {
    const s = frames[(i + count) % count];
    const bow = 1 - f*f;
    const x = s.x + s.ax*f + s.bx*bow, y = s.y + s.ay*f + s.by*bow;
    if (first) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  function strand(ctx, frames, begin, end, f) {
    ctx.beginPath();
    trace(ctx, frames, begin, f, true);
    for (let i = begin+1; i <= end; i++) trace(ctx, frames, i, f);
    ctx.stroke();
  }
  function render(ctx, phase, front) {
    const frames = shape(phase);
    const {bands, threads} = material(ctx);
    const begin = front ? count / 2 : 0;
    const end = front ? count : count / 2;
    const wireBegin = front ? begin : -7;
    const wireEnd = front ? count+7 : end;
    const foilBegin = front ? 5*subdivisions : wireBegin;
    const foilEnd = front ? wireEnd : 3*subdivisions;
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.save();
    // Both passes draw the continuous fold before a common pixel-aligned depth cut.
    ctx.beginPath();
    ctx.rect(0, front ? 544 : 0, 275, front ? 536 : 544);
    ctx.rect(275, 0, 1645, 1080);
    ctx.clip();
    for (let j = 0; j < lanes; j++) {
      const f = -1 + 2*j / lanes;
      const next = Math.min(1, f + 2.5 / lanes);
      ctx.fillStyle = bands[j];
      ctx.beginPath();
      trace(ctx, frames, foilBegin, f, true);
      for (let i = foilBegin+1; i <= foilEnd; i++) trace(ctx, frames, i, f);
      for (let i = foilEnd; i >= foilBegin; i--) trace(ctx, frames, i, next);
      ctx.closePath();
      ctx.fill();
    }
    for (let j = 0; j < wires.length; j++) {
      ctx.strokeStyle = threads[j];
      ctx.lineWidth = j === 1 || j === 12 ? 1.9 : .95;
      strand(ctx, frames, wireBegin, wireEnd, wires[j]);
    }
    ctx.restore();
    for (let i = begin+1; i < end; i += 3) {
      const level = Math.max(0, Math.min(1, (frames[i].x - 900) / 400));
      if (!level) continue;
      ctx.strokeStyle = `rgba(146,166,255,${level * (.18 + .17 * Math.cos(i*.24 + phase)**2)})`;
      ctx.lineWidth = .8;
      ctx.beginPath();
      trace(ctx, frames, i, -1, true);
      for (let j = 1; j <= 8; j++) trace(ctx, frames, i, -1 + j/4);
      ctx.stroke();
    }
    const travel = phase / turn;
    for (let k = 0; k < 7; k++) {
      const pos = ((travel + k/7 + .08) % 1 + 1) % 1 * count;
      const head = Math.floor(pos), blend = pos - head;
      const f = [-1, .64, -.46, 1.13, .23, -.87, .93][k];
      const warm = k === 0 || k === 3 || k === 6;
      const color = warm ? '255,203,116' : '118,241,255';
      const trail = k % 2 === 0 ? 10 : 6;
      for (let j = trail; j > 0; j--) {
        const tail = (head - j + count) % count;
        if (tail < begin || tail >= end) continue;
        ctx.strokeStyle = `rgba(${color},${1 - (j - 1) / trail})`;
        ctx.lineWidth = (warm ? 3.2 : 2.6) * (1 - (j - 1) / (trail+2));
        strand(ctx, frames, tail, tail+1, f);
      }
      if (head < begin || head >= end) continue;
      const a = frames[head], b = frames[head+1], bow = 1-f*f;
      const x = (a.x+a.ax*f+a.bx*bow)*(1-blend) + (b.x+b.ax*f+b.bx*bow)*blend;
      const y = (a.y+a.ay*f+a.by*bow)*(1-blend) + (b.y+b.ay*f+b.by*bow)*blend;
      ctx.strokeStyle = `rgb(${color})`;
      ctx.lineWidth = warm ? 3.2 : 2.6;
      ctx.beginPath();
      trace(ctx, frames, head, f, true);
      ctx.lineTo(x, y);
      ctx.stroke();
      const bloom = ctx.createRadialGradient(x,y,0,x,y,19);
      bloom.addColorStop(0, `rgba(${color},.93)`);
      bloom.addColorStop(.23, `rgba(${color},.42)`);
      bloom.addColorStop(1, `rgba(${color},0)`);
      ctx.fillStyle = bloom;
      ctx.fillRect(x-19, y-19, 38, 38);
      ctx.fillStyle = warm ? '#fff1c7' : '#e9ffff';
      ctx.beginPath();
      ctx.moveTo(x-7.5,y); ctx.lineTo(x-1.1,y-1.1); ctx.lineTo(x,y-6.5);
      ctx.lineTo(x+1.1,y-1.1); ctx.lineTo(x+7.5,y); ctx.lineTo(x+1.1,y+1.1);
      ctx.lineTo(x,y+6.5); ctx.lineTo(x-1.1,y+1.1); ctx.fill();
    }
    ctx.restore();
  }
  return render;
})();
