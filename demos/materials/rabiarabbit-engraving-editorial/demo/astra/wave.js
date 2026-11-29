const flowContext = document.getElementById("flow").getContext("2d");

function drawWave(phase, x, y, pulse) {
  const ctx = flowContext;
  const tau = Math.PI * 2;
  const origin = { x: 447, y: 493 };
  const circumradius = Math.hypot(x - origin.x, y - origin.y);
  const tip = { x, y };
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  function onCircle(center, radius, angle) {
    return { x: center.x + radius * Math.cos(angle), y: center.y + radius * Math.sin(angle) };
  }

  function lerp(a, b, t) {
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  }

  function segment(a, b, color, weight = 1) {
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  function arc(center, radius, start, end, color, weight = 1) {
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.beginPath();
    ctx.arc(center.x, center.y, radius, start, end);
    ctx.stroke();
  }

  function mark(point, radius, color) {
    ctx.beginPath();
    ctx.arc(point.x, point.y, radius, 0, tau);
    ctx.fillStyle = "#111423";
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  function project(point, a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    return lerp(a, b, ((point.x - a.x) * dx + (point.y - a.y) * dy) / (dx * dx + dy * dy));
  }

  const angles = [
    -2.55 + 0.16 * Math.sin(phase),
    2.48 + 0.13 * Math.sin(phase + 1.8),
    0.88 + 0.15 * Math.sin(phase - 0.8)
  ];
  const vertices = angles.map(angle => onCircle(origin, circumradius, angle));
  // In coordinates relative to the circumcenter, H = A + B + C.
  const h = {
    x: vertices[0].x + vertices[1].x + vertices[2].x - 2 * origin.x,
    y: vertices[0].y + vertices[1].y + vertices[2].y - 2 * origin.y
  };
  const nineCenter = lerp(origin, h, 0.5);
  const midpoints = [];
  const feet = [];
  const halfAltitudes = [];
  const simson = [];
  const cyan = "#add3e7";
  const champagne = "#e1c291";

  for (let i = 0; i < 3; i++) {
    const v = vertices[i];
    const a = vertices[(i + 1) % 3];
    const b = vertices[(i + 2) % 3];
    const foot = project(v, a, b);
    feet.push(foot);
    midpoints.push(lerp(a, b, 0.5));
    halfAltitudes.push(lerp(v, h, 0.5));
    simson.push(project(tip, a, b));
  }

  const [a, b, c] = vertices;
  ctx.setLineDash([4, 5]);
  segment(lerp(b, c, (79 - b.x) / (c.x - b.x)), b, "rgba(195,183,203,.55)", 0.85);
  segment(c, lerp(c, simson[0], 1.18), "rgba(195,183,203,.65)", 0.85);
  segment(b, feet[2], "rgba(195,183,203,.55)", 0.85);
  for (let i = 0; i < 3; i++) segment(vertices[i], feet[i], "rgba(202,185,169,.42)", 0.85);
  ctx.setLineDash([]);

  // Equal compass spans around A and B intersect on their perpendicular bisector.
  const chordLength = Math.hypot(b.x - a.x, b.y - a.y);
  const compassRadius = 0.94 * chordLength;
  const midpoint = midpoints[2];
  const bisectorOffset = Math.sqrt(compassRadius ** 2 - (chordLength / 2) ** 2);
  const intersections = [-1, 1].map(sign => ({
    x: midpoint.x + sign * bisectorOffset * (a.y - b.y) / chordLength,
    y: midpoint.y + sign * bisectorOffset * (b.x - a.x) / chordLength
  }));
  ctx.setLineDash([3, 4.5]);
  segment(intersections[0], intersections[1], "rgba(205,197,208,.42)", 0.85);
  for (const intersection of intersections) {
    for (const [index, center] of [a, b].entries()) {
      const angle = Math.atan2(intersection.y - center.y, intersection.x - center.x);
      arc(center, compassRadius, angle - 0.24, angle + 0.24, index ? "#b6a3c1" : "#bfa480", 1.05);
    }
  }
  ctx.setLineDash([]);
  for (const intersection of intersections) mark(intersection, 2.65, "#cdbbd0");

  ctx.beginPath();
  for (let degree = 0; degree < 360; degree += 3) {
    const angle = degree * Math.PI / 180;
    const inner = onCircle(origin, circumradius + 2, angle);
    const outer = onCircle(origin, circumradius + (degree % 30 === 0 ? 9 : degree % 15 === 0 ? 6 : 3.8), angle);
    ctx.moveTo(inner.x, inner.y);
    ctx.lineTo(outer.x, outer.y);
  }
  ctx.strokeStyle = "rgba(167,198,218,.64)";
  ctx.lineWidth = 0.75;
  ctx.stroke();
  arc(origin, circumradius, 0, tau, cyan, 1.45);
  segment(a, b, "#c8cfdf", 1.25);
  segment(b, c, "#c8cfdf", 1.25);
  segment(c, a, "#c8cfdf", 1.25);

  // P lies on the circumcircle, so its three perpendicular feet are collinear.
  const farFoot = simson[2];
  const nearFoot = simson[0];
  const extended = lerp(farFoot, nearFoot, (95 - farFoot.x) / (nearFoot.x - farFoot.x));
  ctx.setLineDash([6, 3, 1, 3]);
  segment(extended, farFoot, "rgba(202,180,227,.58)", 0.9);
  ctx.setLineDash([]);
  segment(farFoot, nearFoot, "#baacc9", 1.05);
  // P and its foot on AC lie on the circle with diameter AP.
  const apCenter = lerp(a, tip, 0.5);
  const apRadius = Math.hypot(x - apCenter.x, y - apCenter.y);
  const footAngle = Math.atan2(simson[1].y - apCenter.y, simson[1].x - apCenter.x);
  const tipAngle = Math.atan2(y - apCenter.y, x - apCenter.x);
  ctx.setLineDash([2, 3]);
  arc(apCenter, apRadius, tipAngle, footAngle, "rgba(232,198,151,.66)", 0.95);
  ctx.setLineDash([]);
  for (let i = 0; i < 3; i++) {
    const foot = simson[i];
    const side = vertices[(i + 1) % 3];
    const ray = ctx.createLinearGradient(foot.x, foot.y, x, y);
    ray.addColorStop(0, ["#a695ba", "#8f9eb9", "#aac3d1"][i]);
    ray.addColorStop(0.78, ["#c9b8d4", "#d1cfdf", "#c2dceb"][i]);
    ray.addColorStop(1, "#ffe8ad");
    ctx.save();
    ctx.shadowBlur = 4;
    ctx.shadowColor = ["rgba(205,156,241,.54)", "rgba(164,194,250,.53)", "rgba(117,220,255,.62)"][i];
    segment(foot, tip, ray, 1.5);
    ctx.restore();
    const sideCorner = lerp(foot, side, 6 / Math.hypot(side.x - foot.x, side.y - foot.y));
    const rayCorner = lerp(foot, tip, 6 / Math.hypot(x - foot.x, y - foot.y));
    const corner = { x: sideCorner.x + rayCorner.x - foot.x, y: sideCorner.y + rayCorner.y - foot.y };
    segment(sideCorner, corner, cyan, 0.8);
    segment(corner, rayCorner, cyan, 0.8);
    mark(foot, 3.0, "#e2d6eb");
    const fraction = (phase / tau + i / 3) % 1;
    const traveler = lerp(foot, tip, fraction);
    ctx.globalAlpha = Math.sin(Math.PI * fraction);
    ctx.fillStyle = i === 0 ? "#ffe2b3" : "#dcf4ff";
    ctx.beginPath();
    ctx.arc(traveler.x, traveler.y, 2, 0, tau);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  arc(nineCenter, circumradius / 2, 0, tau, champagne, 1.2);
  for (const point of feet) mark(point, 2.45, champagne);
  for (const point of midpoints) mark(point, 2.45, champagne);
  for (const point of halfAltitudes) mark(point, 1.8, "#c9bca3");
  mark(nineCenter, 2.2, champagne);
  segment({ x: origin.x - 8, y: origin.y }, { x: origin.x + 8, y: origin.y }, cyan, 0.9);
  segment({ x: origin.x, y: origin.y - 8 }, { x: origin.x, y: origin.y + 8 }, cyan, 0.9);
  mark(origin, 3.1, cyan);
  ctx.font = 'italic 18px Georgia, "Times New Roman", serif';
  ctx.fillStyle = "#d6dfed";
  ctx.strokeStyle = "#111423";
  ctx.lineWidth = 3;
  ctx.strokeText("O", origin.x + 9, origin.y - 8);
  ctx.fillText("O", origin.x + 9, origin.y - 8);
  ctx.textAlign = "center";
  vertices.forEach((v, i) => {
    mark(v, 3.75, "#e1e7ed");
    const label = onCircle(origin, circumradius + 17, angles[i]);
    ctx.fillStyle = "#e9e7e5";
    ctx.strokeStyle = "#111423";
    ctx.lineWidth = 3;
    ctx.strokeText("ABC"[i], label.x, label.y + 5);
    ctx.fillText("ABC"[i], label.x, label.y + 5);
  });

  ctx.translate(x, y);
  ctx.textAlign = "left";
  ctx.beginPath();
  ctx.moveTo(-2, -13);
  ctx.lineTo(-24, -142);
  ctx.lineTo(-179, -142);
  ctx.strokeStyle = "rgba(212,215,235,.65)";
  ctx.lineWidth = 0.75;
  ctx.stroke();
  ctx.fillStyle = "#e7e7f5";
  ctx.font = '12px Consolas, "Courier New", monospace';
  ctx.fillText("P* ✦  [AUXILIARY POINT]", -178, -150);
  ctx.fillStyle = "#ffe5ab";
  ctx.fillRect(-181, -144, 4, 4);

  ctx.save();
  ctx.rotate(0.29);
  ctx.scale(1, 0.32);
  const cast = ctx.createRadialGradient(6, 0, 0, 37, 0, 69 + 8 * pulse);
  cast.addColorStop(0, "rgba(255,219,162,.44)");
  cast.addColorStop(0.32, "rgba(255,203,142,.19)");
  cast.addColorStop(0.66, "rgba(123,218,255,.11)");
  cast.addColorStop(1, "rgba(123,218,255,0)");
  ctx.fillStyle = cast;
  ctx.fillRect(-44, -80, 160, 160);
  ctx.restore();

  const light = ctx.createRadialGradient(0, 0, 0, 0, 0, 43 + 8 * pulse);
  light.addColorStop(0, "#ffffff");
  light.addColorStop(0.09, "rgba(255,238,186,.97)");
  light.addColorStop(0.20, "rgba(155,234,255,.68)");
  light.addColorStop(0.49, "rgba(83,185,255,.21)");
  light.addColorStop(1, "rgba(131,186,249,0)");
  ctx.fillStyle = light;
  ctx.fillRect(-51, -51, 102, 102);
  function flare(angle, length, breadth, tint) {
    ctx.save();
    ctx.rotate(angle);
    ctx.scale(length, breadth);
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    glow.addColorStop(0, "#ffffff");
    glow.addColorStop(0.21, tint);
    glow.addColorStop(1, "rgba(209,238,255,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  flare(0, 70 + 6 * pulse, 2.5, "rgba(138,226,255,.89)");
  flare(Math.PI / 2, 38 + 4 * pulse, 1.6, "rgba(255,219,148,.92)");
  const radius = 12.5 + 1.3 * pulse;
  ctx.beginPath();
  ctx.moveTo(0, -radius);
  ctx.quadraticCurveTo(1.5, -2.4, radius, 0);
  ctx.quadraticCurveTo(2, 1.6, 0, radius);
  ctx.quadraticCurveTo(-2, 1.6, -radius, 0);
  ctx.quadraticCurveTo(-1.5, -2.4, 0, -radius);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.restore();
}
