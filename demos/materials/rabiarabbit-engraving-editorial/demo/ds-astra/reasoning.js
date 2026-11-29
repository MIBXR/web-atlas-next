const reasoningSegments = {};
function reasoningSegment(name, color, strands, peak, shape) {
  const geometry = document.createElementNS("http://www.w3.org/2000/svg", "path");
  geometry.setAttribute("d", shape(0));
  const lines = Array.from({ length: strands }, (_, i) =>
    new Path2D(shape((2 * i) / (strands - 1) - 1)));
  reasoningSegments[name] = {
    color, lines, peak, geometry, center: new Path2D(shape(0)), length: geometry.getTotalLength()
  };
}

reasoningSegment("upperEntry", "67,191,248", 6, .20, q =>
  `M0,${-34 + q * 9} C43,${-46 + q * 11} 76,${-32 + q * 10} 98,-13 Q116,${1 + q * 4} 132,2`);
reasoningSegment("lowerEntry", "57,139,255", 8, .23, q =>
  `M0,${54 + q * 15} C66,${56 + q * 15} 75,${3 + q * 8} 132,2`);
reasoningSegment("forkUpper", "80,207,254", 6, .29, q =>
  `M132,2 C168,${2 + q * 11} 172,${-32 + q * 9} 221,-23`);
reasoningSegment("upper", "64,176,255", 10, .40, q =>
  `M221,-23 C260,${-17 + q * 14} 269,${8 + q * 15} 306,${10 + q * 11} S362,${-2 + q * 6} 393,-13`);
reasoningSegment("upperReturn", "69,172,246", 7, .62, q =>
  `M393,-13 C437,${-28 + q * 4} 416,${-64 + q * 10} 387,${-72 + q * 7}
   C345,${-86 + q * 8} 290,${-75 + q * 11} 254,${-60 + q * 5}
   C221,${-46 + q * 5} 205,${-31 + q * 5} 221,-23`);
reasoningSegment("upperExit", "89,216,255", 7, .90, q =>
  `M393,-13 C437,${-32 + q * 10} 481,${-43 + q * 11} 511,${-23 + q * 6} Q532,${-8 + q * 3} 550,-6`);
reasoningSegment("forkLower", "52,138,255", 8, .34, q =>
  `M132,2 C180,${1 + q * 8} 200,${45 + q * 9} 260,43`);
reasoningSegment("lower", "67,155,255", 9, .44, q =>
  `M260,43 C307,${42 + q * 11} 315,${25 + q * 15} 353,${27 + q * 11} S421,${37 + q * 9} 454,19`);
reasoningSegment("lowerReturn", "223,178,92", 4, .69, q =>
  `M454,19 C482,${6 + q * 3} 506,${22 + q * 4} 486,${47 + q * 5}
   C464,${76 + q * 7} 407,${83 + q * 6} 359,${81 + q * 4}
   C311,${79 + q * 3} 294,${47 + q * 4} 260,43`);
reasoningSegment("lowerExit", "62,167,254", 6, .95, q =>
  `M454,19 C485,${4 + q * 8} 510,${-10 + q * 8} 550,-6`);
reasoningSegment("focus", "111,228,255", 8, .055, q =>
  `M550,-6 C580,${-4 + q * 9} 613,${8 + q * 4} 650,0`);

const convergenceOffset = 1 - .58 / (2 * Math.PI);
const reasoningJourneys = [
  { legs: ["upperEntry", "forkUpper", "upper", "upperReturn", "upper", "upperExit", "focus"], offset: convergenceOffset, color: "111,231,255" },
  { legs: ["lowerEntry", "forkLower", "lower", "lowerReturn", "lower", "lowerExit", "focus"], offset: convergenceOffset, color: "240,204,132" },
  { legs: ["lowerEntry", "forkUpper", "upper", "upperExit", "focus"], offset: 0.39, color: "101,204,255" },
  { legs: ["upperEntry", "forkLower", "lower", "lowerExit", "focus"], offset: 0.72, color: "120,205,255" }
].map(({ legs, offset, color }) => {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", legs.map(name => reasoningSegments[name].geometry.getAttribute("d")).join(" "));
  return { path, offset, color, length: path.getTotalLength() };
});

function drawReasoning(phase, tipX, tipY, pulse, graphics, lighting) {
  const ctx = document.getElementById("reasoning").getContext("2d");
  const angle = 2 * Math.PI * phase;
  const start = 34;
  ctx.clearRect(0, 0, 1920, 1080);
  if (!graphics && !lighting) return;
  if (graphics) {
    ctx.save();
    ctx.translate(start, tipY);
    ctx.scale((tipX - start) / 650, 1);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    for (const segment of Object.values(reasoningSegments)) {
      const { lines, center, color, peak } = segment;
      const active = ((1 + Math.cos(angle - 2 * Math.PI * peak)) / 2) ** 10;
      ctx.lineWidth = 3 + 4 * active;
      ctx.shadowBlur = 8 * active;
      ctx.shadowColor = `rgb(${color})`;
      ctx.strokeStyle = `rgba(${color},${.05 + .37 * active})`;
      ctx.stroke(center);
      ctx.shadowBlur = 0;
      lines.forEach((line, i) => {
        const edge = i === 0 || i === lines.length - 1;
        ctx.lineWidth = (edge ? 1.16 : .8) + .7 * active;
        ctx.strokeStyle = `rgba(${color},${(edge ? .80 : .50) + (edge ? .2 : .47) * active})`;
        ctx.stroke(line);
      });
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = `rgba(244,247,255,${.55 * active})`;
      ctx.stroke(center);
    }
    for (const name of ["upperReturn", "lowerReturn"]) {
      const { center, geometry, length, color, peak } = reasoningSegments[name];
      const active = ((1 + Math.cos(angle - 2 * Math.PI * peak)) / 2) ** 10;
      ctx.strokeStyle = `rgba(${color},${.34 + .66 * active})`;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([2.3, 7.2]);
      ctx.lineDashOffset = -phase * 9.5 * 5;
      ctx.stroke(center);
      ctx.setLineDash([]);
      for (const fraction of [.43, .48, .53]) {
        const p = geometry.getPointAtLength(length * fraction);
        const next = geometry.getPointAtLength(length * fraction + 1);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.atan2(next.y - p.y, next.x - p.x));
        ctx.beginPath();
        ctx.moveTo(-3.8, -2.3);
        ctx.lineTo(0, 0);
        ctx.lineTo(-3.8, 2.3);
        ctx.stroke();
        ctx.restore();
      }
    }
    const signals = reasoningJourneys.map(({ path, color, length, offset }) => {
      const progress = (phase + offset) % 1;
      const head = progress * length;
      return { path, color, progress, head, point: path.getPointAtLength(head) };
    });
    for (const [x, y] of [[132, 2], [221, -23], [393, -13], [260, 43], [454, 19], [550, -6]]) {
      const distance = Math.min(...signals.map(({ point }) => Math.hypot(point.x - x, point.y - y)));
      const response = Math.max(0, 1 - distance / 24) ** 2;
      const size = 3.7 + response * 1.8;
      ctx.fillStyle = "#0C1A2C";
      ctx.strokeStyle = `rgb(${144 + 100 * response},${190 + 60 * response},${205 + 50 * response})`;
      ctx.lineWidth = .85 + 1.1 * response;
      ctx.shadowBlur = 9 * response;
      ctx.shadowColor = "#65D8FF";
      ctx.beginPath();
      ctx.moveTo(x, y - size);
      ctx.lineTo(x + size, y);
      ctx.lineTo(x, y + size);
      ctx.lineTo(x - size, y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
    for (const { path, color, progress, head } of signals) {
      const strength = Math.min(1, progress * 22, (1 - progress) * 180);
      let p = path.getPointAtLength(Math.max(0, head - 33));
      for (let i = 1; i <= 6; i++) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        p = path.getPointAtLength(Math.max(0, head - (6 - i) * 5.5));
        ctx.lineTo(p.x, p.y);
        ctx.strokeStyle = `rgba(${color},${i / 7 * strength})`;
        ctx.lineWidth = 0.9 + i * .22;
        ctx.stroke();
      }
      ctx.shadowColor = `rgb(${color})`;
      ctx.shadowBlur = 8;
      ctx.fillStyle = `rgba(233,249,255,${strength})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.restore();
  }

  ctx.save();
  ctx.translate(tipX, tipY);
  if (graphics) {
    ctx.strokeStyle = "rgba(174,209,219,.67)";
    ctx.lineWidth = .8;
    ctx.beginPath();
    ctx.moveTo(-13, -13);
    ctx.lineTo(-55, -79);
    ctx.lineTo(-76, -79);
    ctx.stroke();
    ctx.font = '11px Consolas, "Courier New", monospace';
    ctx.fillStyle = "#D6EEF9";
    ctx.textAlign = "right";
    ctx.fillText("AHA_01 [WAIT, RETHINK]", -81, -76);
  }

  if (lighting) {
    ctx.save();
    ctx.rotate(-.24);
    ctx.scale(1, .31);
    const reach = 125 + 37 * pulse;
    const spill = ctx.createRadialGradient(0, 0, 0, .53 * reach, 0, reach);
    spill.addColorStop(0, "rgba(196,246,255,.6)");
    spill.addColorStop(.22, "rgba(86,218,255,.3)");
    spill.addColorStop(.56, "rgba(58,174,244,.11)");
    spill.addColorStop(1, "rgba(43,127,255,0)");
    ctx.fillStyle = spill;
    ctx.fillRect(-reach, -reach, 3 * reach, 2 * reach);
    ctx.restore();
  }

  if (!graphics) {
    ctx.restore();
    return;
  }
  const spillLine = ctx.createLinearGradient(0, 0, 168, -36);
  spillLine.addColorStop(0, "rgba(220,250,255,.64)");
  spillLine.addColorStop(.45, "rgba(111,226,255,.21)");
  spillLine.addColorStop(1, "rgba(56,214,255,0)");
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = spillLine;
    ctx.lineWidth = .85;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(35, -5 - i * 4, 98, -16 - i * 10 + 2 * Math.sin(angle + i), 173, -20 - i * 22);
    ctx.stroke();
    const travel = (phase + i / 3) % 1;
    const x = 173 * travel, y = -(20 + i * 22) * travel;
    const glint = ctx.createRadialGradient(x, y, 0, x, y, 18);
    glint.addColorStop(0, `rgba(205,246,255,${.59 * Math.sin(Math.PI * travel) ** 2})`);
    glint.addColorStop(1, "rgba(116,223,255,0)");
    ctx.strokeStyle = glint;
    ctx.stroke();
  }

  const r = 23 + 21 * pulse;
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  glow.addColorStop(0, "rgba(238,252,255,.98)");
  glow.addColorStop(.19, "rgba(109,230,255,.89)");
  glow.addColorStop(.47, "rgba(48,169,253,.40)");
  glow.addColorStop(1, "rgba(43,127,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(-r, -r, 2 * r, 2 * r);
  ctx.fillStyle = "#F1FCFF";
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8;
    const radius = i % 2 ? 1.8 + pulse : i % 4 ? 6 + 7 * pulse : 12 + 17 * pulse;
    ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
