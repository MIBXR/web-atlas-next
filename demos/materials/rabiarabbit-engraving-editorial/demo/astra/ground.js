(() => {
  const paper = document.getElementById("paper").getContext("2d");
  const slab = document.getElementById("slab").getContext("2d");
  const sphere = document.getElementById("sphere").getContext("2d");
  const turn = 2 * Math.PI;
  const rad = Math.PI / 180;
  let seed = 1781;

  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  const grain = document.createElement("canvas");
  grain.width = 192;
  grain.height = 192;
  const grainContext = grain.getContext("2d");
  const noise = grainContext.createImageData(grain.width, grain.height);
  for (let i = 0; i < noise.data.length; i += 4) {
    const value = random();
    const ink = value < 0.5 ? 0 : 255;
    noise.data[i] = noise.data[i + 1] = noise.data[i + 2] = ink;
    noise.data[i + 3] = Math.round(Math.abs(value - 0.5) * 24);
  }
  grainContext.putImageData(noise, 0, 0);

  function grainFill(context, opacity) {
    context.save();
    context.globalAlpha = opacity;
    context.fillStyle = context.createPattern(grain, "repeat");
    context.fillRect(0, 0, 1920, 1080);
    context.restore();
  }

  paper.fillStyle = "#F2F3FA";
  paper.fillRect(0, 0, 1920, 1080);
  grainFill(paper, 0.64);
  paper.beginPath();
  for (let x = 0.5; x < 1920; x += 24) {
    paper.moveTo(x, 0);
    paper.lineTo(x, 1080);
  }
  for (let y = 0.5; y < 1080; y += 24) {
    paper.moveTo(0, y);
    paper.lineTo(1920, y);
  }
  paper.lineWidth = 1;
  paper.strokeStyle = "rgba(42,52,92,.08)";
  paper.stroke();

  paper.strokeStyle = "rgba(44,51,80,.35)";
  paper.lineWidth = 0.8;
  paper.beginPath();
  for (let x = 72.5; x < 1920; x += 240) {
    for (let y = 72.5; y < 1080; y += 240) {
      paper.moveTo(x - 4, y);
      paper.lineTo(x + 4, y);
      paper.moveTo(x, y - 4);
      paper.lineTo(x, y + 4);
    }
  }
  paper.stroke();

  function halftone(x, y, width, height, flip) {
    for (let row = 0; row < height; row += 5) {
      for (let col = 0; col < width; col += 5) {
        const density = 1 - Math.hypot(col / width, row / height);
        if (density < 0.08) continue;
        paper.fillStyle = "rgba(58,60,91," + (density * 0.23) + ")";
        paper.beginPath();
        paper.arc(x + flip * col, y + flip * row, 0.45 + density * 0.75, 0, turn);
        paper.fill();
      }
    }
  }
  halftone(1512, 32, 260, 96, 1);
  halftone(1492, 1047, 290, 114, -1);
  halftone(136, 1050, 128, 62, -1);

  const corners = [[-65,178], [1070,79], [1158,906], [-40,1011]];
  const deckle = new Path2D();
  corners.forEach(([x, y], edge) => {
    const [endX, endY] = corners[(edge + 1) % corners.length];
    const dx = endX - x, dy = endY - y;
    const length = Math.hypot(dx, dy);
    const steps = Math.ceil(length / 1.8);
    let drift = 0;
    if (edge === 0) deckle.moveTo(x, y);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      drift = drift * 0.8 + (random() - 0.5) * 1.7;
      const fiber = drift + (random() - 0.5) * 2 + Math.sin(t * 52 + edge) * 1.2;
      deckle.lineTo(x + t * dx - fiber * dy / length, y + t * dy + fiber * dx / length);
    }
  });
  deckle.closePath();
  slab.save();
  slab.shadowColor = "rgba(33,28,51,.2)";
  slab.shadowOffsetY = 3;
  slab.shadowBlur = 5;
  slab.fillStyle = "#0B0E1D";
  slab.fill(deckle);
  slab.restore();
  slab.save();
  slab.clip(deckle);
  const indigo = slab.createRadialGradient(513, 500, 0, 513, 500, 680);
  indigo.addColorStop(0, "#17192c");
  indigo.addColorStop(0.68, "#0e1121");
  indigo.addColorStop(1, "#0B0E1D");
  slab.fillStyle = indigo;
  slab.fillRect(0, 0, 1180, 1020);
  grainFill(slab, 0.37);
  slab.save();
  slab.rotate(-5 * rad);
  slab.fillStyle = "rgba(174,173,204,.04)";
  slab.font = 'italic 118px Georgia, "Times New Roman", serif';
  slab.fillText("⊙(O)", -40, 589);
  slab.font = 'italic 99px Georgia, "Times New Roman", serif';
  slab.fillText("△ABC", 402, 310);
  slab.font = '130px Georgia, "Times New Roman", serif';
  slab.fillText("✦", 462, 995);
  slab.restore();
  const foil = slab.createLinearGradient(0, 170, 1100, 877);
  foil.addColorStop(0, "#e0cb9e");
  foil.addColorStop(0.2, "#767992");
  foil.addColorStop(0.43, "#e5deeb");
  foil.addColorStop(0.68, "#8e81a9");
  foil.addColorStop(1, "#e4d6ab");
  slab.strokeStyle = foil;
  slab.lineWidth = 3.1;
  slab.stroke(deckle);
  slab.restore();

  const cx = 1100, cy = 513, radius = 468;
  sphere.save();
  sphere.translate(cx, cy);
  sphere.beginPath();
  sphere.arc(0, 0, radius, 0, turn);
  const body = sphere.createLinearGradient(-radius, -radius, radius * 0.7, radius);
  body.addColorStop(0, "#fffaf0");
  body.addColorStop(0.45, "#f3efe7");
  body.addColorStop(1, "#e3e0df");
  sphere.fillStyle = body;
  sphere.fill();
  sphere.save();
  sphere.clip();
  sphere.save();
  sphere.translate(-cx, -cy);
  grainFill(sphere, 0.59);
  sphere.restore();
  sphere.strokeStyle = "rgba(135,117,110,.24)";

  const tilt = -18 * rad, roll = -23 * rad;
  function surface(latitude, longitude) {
    const x = Math.cos(latitude) * Math.cos(longitude);
    const y = Math.sin(latitude);
    const z = Math.cos(latitude) * Math.sin(longitude);
    const y1 = y * Math.cos(tilt) - z * Math.sin(tilt);
    const depth = y * Math.sin(tilt) + z * Math.cos(tilt);
    return [
      (x * Math.cos(roll) - y1 * Math.sin(roll)) * 422,
      (x * Math.sin(roll) + y1 * Math.cos(roll)) * 422,
      depth
    ];
  }

  function graticule(start, end, sample) {
    sphere.beginPath();
    let drawing = false;
    for (let a = start; a <= end; a += 2) {
      const [x, y, depth] = sample(a * rad);
      if (depth >= 0) {
        if (drawing) sphere.lineTo(x, y);
        else sphere.moveTo(x, y);
      }
      drawing = depth >= 0;
    }
    sphere.stroke();
  }
  sphere.lineWidth = 0.7;
  for (let latitude = -75; latitude <= 75; latitude += 15) {
    graticule(0, 360, angle => surface(latitude * rad, angle));
  }
  for (let longitude = 0; longitude < 360; longitude += 18) {
    graticule(-90, 90, angle => surface(angle, longitude * rad));
  }
  sphere.strokeStyle = "rgba(150,109,60,.45)";
  sphere.lineWidth = 1;
  graticule(0, 360, angle => surface(0, angle));
  sphere.restore();

  function arc(r, start, end, color, width) {
    sphere.beginPath();
    sphere.arc(0, 0, r, start * rad, end * rad);
    sphere.strokeStyle = color;
    sphere.lineWidth = width;
    sphere.stroke();
  }
  arc(468, 0, 360, "rgba(57,57,73,.55)", 1);
  arc(462.5, 0, 360, "rgba(117,106,102,.43)", 0.8);
  arc(447, 0, 360, "rgba(83,75,86,.39)", 0.75);
  arc(422.5, 0, 360, "rgba(107,96,92,.37)", 0.85);
  arc(418.5, 191, 238, "rgba(136,103,63,.47)", 1.25);
  arc(419.5, 17, 85, "rgba(136,103,63,.36)", 1);
  arc(465, -77, -27, "rgba(134,117,98,.7)", 0.9);
  arc(465, -65, -60, "#a58c66", 2.2);
  arc(465, -45, -40, "#837d87", 2.2);
  const ordinary = new Path2D(), fine = new Path2D(), major = new Path2D();
  for (let degree = 0; degree < 360; degree += 0.5) {
    const accent = degree >= 283 && degree <= 333;
    if (!accent && degree % 1 !== 0) continue;
    const angle = degree * rad;
    const base = degree % 10 === 0 ? 448 : degree % 5 === 0 ? 452 : degree % 1 === 0 ? 457 : 459;
    const ticks = accent ? (degree % 5 === 0 ? major : fine) : ordinary;
    ticks.moveTo(base * Math.cos(angle), base * Math.sin(angle));
    ticks.lineTo(461.5 * Math.cos(angle), 461.5 * Math.sin(angle));
  }
  sphere.strokeStyle = "rgba(90,77,81,.52)";
  sphere.lineWidth = 0.85;
  sphere.stroke(ordinary);
  sphere.strokeStyle = "rgba(84,75,82,.65)";
  sphere.lineWidth = 0.72;
  sphere.stroke(fine);
  sphere.strokeStyle = "#8f7758";
  sphere.lineWidth = 1.25;
  sphere.stroke(major);

  const legend = "ALPHAGEOMETRY  ·  TRANSFORMER  ·  SYNTHETIC DEDUCTION";
  sphere.font = '600 11px Consolas, monospace';
  sphere.fillStyle = "#4d4452";
  sphere.textAlign = "center";
  let theta = -76 * rad;
  for (const character of legend) {
    const advance = sphere.measureText(character).width + 0.85;
    sphere.save();
    sphere.rotate(theta);
    sphere.translate(435, 0);
    sphere.rotate(Math.PI / 2);
    sphere.fillText(character, 0, 0);
    sphere.restore();
    theta += advance / 435;
  }
  sphere.font = '9px Consolas, monospace';
  sphere.fillStyle = "rgba(100,88,83,.79)";
  for (const degree of [0, 90, 120, 150, 180, 210, 270, 300, 330]) {
    const angle = (degree - 90) * rad;
    sphere.save();
    sphere.rotate(angle);
    sphere.translate(436, 0);
    sphere.rotate(Math.PI / 2);
    sphere.fillText(String(degree) + "°", 0, 0);
    sphere.restore();
  }
  for (const angle of [-155, -75, 18, 107]) {
    sphere.save();
    sphere.rotate(angle * rad);
    sphere.fillStyle = "#a28d68";
    sphere.beginPath();
    sphere.moveTo(448, 0);
    sphere.lineTo(443, -2.7);
    sphere.lineTo(443, 2.7);
    sphere.closePath();
    sphere.fill();
    sphere.restore();
  }
  sphere.restore();
})();
