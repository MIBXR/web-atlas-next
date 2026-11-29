const createRibbon = (backCanvas, frontCanvas) => {
  const tau = 2 * Math.PI;
  const railCount = 9;
  const sampleCount = 216;
  const start = [858, 516];
  const turns = [
    [730, 420, 621, 344, 492, 344],
    [343, 344, 214, 416, 190, 536],
    [162, 676, 288, 806, 462, 829],
    [655, 854, 781, 837, 895, 731],
    [1024, 611, 1175, 455, 1342, 444],
    [1490, 434, 1641, 444, 1669, 546],
    [1701, 663, 1638, 778, 1491, 815],
    [1386, 841, 1261, 832, 1158, 781],
    [1044, 725, 982, 609, ...start],
  ];

  function unit(value) {
    return value - Math.floor(value);
  }

  function ease(a, b, value) {
    const t = Math.min(1, Math.max(0, (value - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function water(u) {
    return ease(.11, .245, u) * (1 - ease(.429, .551, u));
  }

  function surface(u) {
    u = unit(u);
    const index = Math.floor(u * turns.length);
    const t = u * turns.length - index;
    const s = 1 - t;
    const previous = turns[index - 1];
    const x0 = previous ? previous[4] : start[0];
    const y0 = previous ? previous[5] : start[1];
    const [x1, y1, x2, y2, x3, y3] = turns[index];
    const x = s ** 3 * x0 + 3 * s ** 2 * t * x1 + 3 * s * t ** 2 * x2 + t ** 3 * x3;
    const y = s ** 3 * y0 + 3 * s ** 2 * t * y1 + 3 * s * t ** 2 * y2 + t ** 3 * y3;
    const dx = s ** 2 * (x1 - x0) + 2 * s * t * (x2 - x1) + t ** 2 * (x3 - x2);
    const dy = s ** 2 * (y1 - y0) + 2 * s * t * (y2 - y1) + t ** 2 * (y3 - y2);
    const length = Math.hypot(dx, dy);
    const tx = dx / length;
    const ty = dy / length;
    const roll = .49 * Math.sin(tau * (u - .15)) + .16 * Math.sin(2 * tau * (u + .09));
    const width = 51 + 10 * Math.sin(2 * tau * (u - .08)) + 8 * Math.sin(tau * (u - .32));
    const across = width * Math.cos(roll);
    const slide = width * Math.sin(roll) * .72;
    return {
      x, y, tx, ty,
      crossX: -ty * across + tx * slide,
      crossY: tx * across + ty * slide,
      camber: 16 * Math.sin(roll),
    };
  }

  function track(section, side) {
    const bow = section.camber * (1 - side * side);
    return {
      x: section.x + section.crossX * side + section.tx * bow,
      y: section.y + section.crossY * side + section.ty * bow,
    };
  }

  function trace(ctx, point, start, end, steps, move = true) {
    for (let index = 0; index <= steps; index++) {
      const p = point(start + (end - start) * index / steps);
      if (index === 0 && move) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
  }

  const samples = Array.from({ length: sampleCount + 1 }, (_, i) => surface(i / sampleCount));
  const rails = Array.from({ length: railCount }, (_, i) => samples.map(sample => track(sample, i / 4 - 1)));
  const back = backCanvas.getContext('2d');
  const front = frontCanvas.getContext('2d');
  const wire = document.createElement('canvas');
  const mist = document.createElement('canvas');
  wire.width = mist.width = backCanvas.width;
  wire.height = mist.height = backCanvas.height;

  function paintWire(ctx) {
    const stride = 3;
    for (let start = 0; start < sampleCount; start += stride) {
      const end = start + stride;
      const strength = 1 - water((start + stride / 2) / sampleCount);
      if (strength < .01) continue;

      for (let lane = 0; lane < railCount - 1; lane++) {
        ctx.beginPath();
        trace(ctx, i => rails[lane][i], start, end, stride);
        trace(ctx, i => rails[lane + 1][i], end, start, stride, false);
        ctx.closePath();
        ctx.globalAlpha = strength * (lane % 2 ? .11 : .065);
        ctx.fillStyle = lane < 4 ? '#2347C8' : '#4D6BFE';
        ctx.fill();
      }

      for (let lane = 0; lane < railCount; lane++) {
        const edge = lane === 0 || lane === railCount - 1;
        ctx.beginPath();
        trace(ctx, i => rails[lane][i], start, end, stride);
        ctx.globalAlpha = strength * (edge ? .94 : .75);
        ctx.strokeStyle = edge || lane === 4 ? '#2347C8' : '#3A62F5';
        ctx.lineWidth = edge ? 2.15 : lane === 4 ? 1.5 : 1.06;
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  function paintWater(ctx, foreground) {
    const start = foreground ? .246 : .116;
    const end = foreground ? .467 : .548;
    function position(u, side) {
      const taper = ease(start, start + .042, u) * (1 - ease(end - .044, end, u));
      return track(surface(u), side * taper);
    }

    const wash = ctx.createLinearGradient(180, 580, 962, 816);
    wash.addColorStop(0, '#7FA8FF1A');
    wash.addColorStop(.19, '#7FA8FF63');
    wash.addColorStop(.50, '#E8F1FF78');
    wash.addColorStop(.73, '#7FA8FF4D');
    wash.addColorStop(1, '#E8F1FF00');
    const pearl = ctx.createLinearGradient(188, 561, 950, 818);
    pearl.addColorStop(0, '#E8F1FF00');
    pearl.addColorStop(.28, '#E8F1FF8C');
    pearl.addColorStop(.58, '#E8F1FFD1');
    pearl.addColorStop(.80, '#7FA8FF50');
    pearl.addColorStop(1, '#E8F1FF00');

    ctx.beginPath();
    trace(ctx, u => position(u, -.98), start, end, 90);
    trace(ctx, u => position(u, .98), end, start, 90, false);
    ctx.closePath();
    ctx.fillStyle = wash;
    ctx.fill();

    ctx.beginPath();
    trace(ctx, u => position(u, .15 + .24 * Math.sin(u * 24)), start, end, 90);
    trace(ctx, u => position(u, -.16 + .33 * Math.sin(u * 24 + .7)), end, start, 90, false);
    ctx.closePath();
    ctx.fillStyle = pearl;
    ctx.fill();

    for (let filament = 0; filament < 6; filament++) {
      const side = -.94 + filament * .37;
      ctx.beginPath();
      trace(ctx, u => position(u, side + .078 * Math.sin(u * 44 + filament)), start, end, 90);
      ctx.strokeStyle = filament % 3 ? pearl : wash;
      ctx.lineWidth = filament % 3 ? 1.15 : .85;
      ctx.stroke();
    }
  }

  const wireArt = wire.getContext('2d');
  paintWire(wireArt);
  paintWater(wireArt, false);
  paintWater(mist.getContext('2d'), true);

  function drawWire(progress) {
    back.clearRect(0, 0, backCanvas.width, backCanvas.height);
    back.drawImage(wire, 0, 0);
    for (let i = 0; i < 72; i++) {
      const u = (i + progress) / 72;
      const strength = 1 - water(u);
      if (strength < .04) continue;
      const section = surface(u);
      back.beginPath();
      trace(back, side => track(section, side), -1, 1, 8);
      back.strokeStyle = '#2347C8';
      back.lineWidth = .88;
      back.globalAlpha = .42 * strength;
      back.stroke();
    }

    for (const direction of [1, -1]) {
      for (const offset of [0, .51]) {
        const head = (direction > 0 ? .59 : .86) + progress * direction + offset;
        for (const side of [-.72, -.20, .29, .77]) {
          const lead = head - direction * Math.abs(side) * .011;
          for (let j = 0; j < 8; j++) {
            const u = lead - direction * .007 * j;
            const strength = 1 - water(unit(u));
            if (strength < .04) continue;
            back.beginPath();
            trace(back, p => track(surface(p), side), u, u - direction * .0072, 3);
            back.lineWidth = 2.8;
            back.strokeStyle = '#4D6BFE';
            back.globalAlpha = strength * (1 - j / 8);
            back.stroke();
            back.lineWidth = 1.2;
            back.strokeStyle = '#E8F1FF';
            back.stroke();
          }
        }
      }
    }
    back.globalAlpha = 1;
  }

  function drawWater(progress) {
    front.clearRect(0, 0, frontCanvas.width, frontCanvas.height);
    front.drawImage(mist, 0, 0);

    for (let i = 0; i < 7; i++) {
      const time = unit(progress + i / 7);
      const u = .252 + .196 * time;
      const side = .82 * Math.sin(i * 2.399);
      front.beginPath();
      trace(front, p => track(surface(p), side + .12 * Math.sin(31 * p + tau * progress)), u - .018, u, 8);
      front.globalAlpha = .7 * Math.sin(Math.PI * time) ** 2;
      front.lineWidth = i % 3 ? 1.2 : 2.2;
      front.strokeStyle = '#E8F1FF';
      front.stroke();
    }

    for (let i = 0; i < 49; i++) {
      const time = unit(progress * (i % 5 ? 1 : 2) + i * .618034);
      const u = .244 + .211 * time;
      const side = 1.24 * Math.sin(i * 19.97);
      const p = track(surface(u), side);
      const y = p.y - 13 * time;
      const size = .85 + (i % 7) * .47;
      front.beginPath();
      front.arc(p.x, y, size, 0, tau);
      front.globalAlpha = .64 * Math.sin(Math.PI * time) ** 2;
      front.lineWidth = .8;
      front.fillStyle = '#7FA8FF4D';
      front.strokeStyle = '#7FA8FF';
      front.fill();
      front.stroke();
      front.beginPath();
      front.arc(p.x, y, size * .82, 3.68, 4.92);
      front.strokeStyle = '#E8F1FF';
      front.stroke();
    }
    front.globalAlpha = 1;
  }

  return { drawWire, drawWater };
};
