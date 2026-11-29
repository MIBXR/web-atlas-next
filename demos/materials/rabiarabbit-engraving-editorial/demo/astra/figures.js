const drawFigures = (() => {
  const radar = document.getElementById("orbit").getContext("2d");
  const proof = document.getElementById("spectrum").getContext("2d");
  const tau = 2 * Math.PI;
  const cx = 175, cy = 89, radius = 72;
  const startAngle = -0.46;

  function line(ctx, points, color, width = 1) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function grid(ctx, width, height, pitch, color) {
    ctx.beginPath();
    for (let x = 0.5; x < width; x += pitch) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = 0.5; y < height; y += pitch) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = 0.65;
    ctx.stroke();
  }

  function circle(ctx, x, y, r, color, width) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  const tokens = Array.from({length: 225}, (_, i) => {
    const angle = i * 2.39996323 + 0.19 * Math.sin(i * 3.1);
    const r = radius * Math.sqrt((i + 0.5) / 225);
    return {
      x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle), angle,
      size: i % 9 === 0 ? 1.6 : i % 3 === 0 ? 1.25 : 0.85,
      color: i % 4 === 0 ? "153,135,219" : "107,193,217"
    };
  });
  const pins = [0, 0.54, 1.23, tau / 3, 2.73, 3.39, 2 * tau / 3, 4.71, 5.59]
    .map((offset, i) => {
      const angle = startAngle + offset - 0.10;
      const r = radius * [0.83, 0.45, 0.68, 0.78, 0.48, 0.74, 0.84, 0.49, 0.62][i];
      return {x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle), angle,
              color: i % 3 === 0 && i !== 3 ? "249,203,108" : "248,136,183"};
    });

  function drawRadar(phase) {
    radar.fillStyle = "#0e1424";
    radar.fillRect(0, 0, 350, 178);
    grid(radar, 350, 178, 9, "rgba(131,158,186,.10)");
    grid(radar, 350, 178, 45, "rgba(137,164,191,.14)");

    const haze = radar.createRadialGradient(cx, cy, 4, cx, cy, radius + 2);
    haze.addColorStop(0, "#14263a");
    haze.addColorStop(0.70, "#112337");
    haze.addColorStop(1, "#0f1b2e");
    radar.beginPath();
    radar.arc(cx, cy, radius + 1, 0, tau);
    radar.fillStyle = haze;
    radar.fill();
    radar.save();
    radar.clip();
    for (const [index, extent, tint] of [[0, 29, "80,161,212"], [3, 32, "140,102,202"], [6, 26, "87,163,193"]]) {
      const pin = pins[index];
      const field = radar.createRadialGradient(pin.x, pin.y, 0, pin.x, pin.y, extent);
      field.addColorStop(0, `rgba(${tint},.20)`);
      field.addColorStop(1, `rgba(${tint},0)`);
      radar.fillStyle = field;
      radar.fillRect(pin.x - extent, pin.y - extent, extent * 2, extent * 2);
    }
    radar.restore();
    for (const r of [17, 34, 51, radius, radius + 5]) {
      circle(radar, cx, cy, r, r === radius ? "#7997acb0" : "#617f985e", 0.7);
    }
    for (let i = 0; i < 120; i++) {
      const a = tau * i / 120, dx = Math.cos(a), dy = Math.sin(a);
      const outer = i % 10 === 0 ? 80 : i % 5 === 0 ? 77 : 74.5;
      line(radar, [[cx + dx * radius, cy + dy * radius], [cx + dx * outer, cy + dy * outer]],
        i % 5 === 0 ? "#adc3d3bc" : "#799aada8", 0.7);
      if (i % 10 === 0) {
        line(radar, [[cx + 5 * dx, cy + 5 * dy], [cx + dx * radius, cy + dy * radius]],
          "#7da1b548", 0.65);
      }
    }

    for (const side of [-1, 1]) {
      const outer = cx + side * 163;
      line(radar, [[cx + side * 83, cy], [outer, cy]], "#8196b05c", 0.7);
      for (let i = 0; i <= 15; i++) {
        const x = outer - side * i * 4;
        const length = i % 5 === 0 ? 4 : 1.8;
        line(radar, [[x, cy - length], [x, cy + length]], "#9eb0c574", 0.7);
      }
    }
    radar.font = "9px Consolas, monospace";
    radar.fillStyle = "#a3b6c9";
    radar.fillText("180°", 54, cy - 7);
    radar.fillText("0°", 280, cy - 7);

    const beam = startAngle + phase;
    const tail = 0.76;
    const wedge = radar.createConicGradient(beam - tail, cx, cy);
    wedge.addColorStop(0, "rgba(98,192,225,0)");
    wedge.addColorStop(tail / tau * 0.65, "rgba(98,192,225,.10)");
    wedge.addColorStop(tail / tau, "rgba(107,223,244,.37)");
    radar.beginPath();
    radar.moveTo(cx, cy);
    radar.arc(cx, cy, radius, beam - tail, beam);
    radar.closePath();
    radar.fillStyle = wedge;
    radar.fill();
    for (const token of tokens) {
      const age = ((beam - token.angle) % tau + tau) % tau;
      const intensity = 0.27 + 0.63 * Math.exp(-4.2 * age);
      radar.fillStyle = `rgba(${token.color},${intensity})`;
      radar.fillRect(token.x - token.size / 2, token.y - token.size / 2, token.size, token.size);
    }
    line(radar, [[cx, cy], [cx + radius * Math.cos(beam), cy + radius * Math.sin(beam)]],
      "#96eafa", 1.1);

    for (const pin of pins) {
      const age = ((beam - pin.angle) % tau + tau) % tau;
      const strength = Math.max(0, 1 - age / 0.94);
      circle(radar, pin.x, pin.y, 1.4, "rgba(158,180,207,.54)", 0.7);
      if (strength === 0) continue;
      const arrival = Math.min(1, age / 0.065) * strength;
      radar.save();
      radar.globalAlpha = arrival;
      const color = `rgb(${pin.color})`;
      radar.shadowColor = color;
      radar.shadowBlur = 7;
      radar.fillStyle = color;
      radar.fillRect(pin.x - 1.55, pin.y - 1.55, 3.1, 3.1);
      radar.shadowBlur = 0;
      const reach = 6.5;
      line(radar, [[pin.x - reach, pin.y], [pin.x - 3, pin.y]], color, 0.85);
      line(radar, [[pin.x + 3, pin.y], [pin.x + reach, pin.y]], color, 0.85);
      line(radar, [[pin.x, pin.y - reach], [pin.x, pin.y - 3]], color, 0.85);
      line(radar, [[pin.x, pin.y + 3], [pin.x, pin.y + reach]], color, 0.85);
      circle(radar, pin.x, pin.y, 3.5 + age * 12, `rgba(${pin.color},.58)`, 0.8);
      radar.restore();
    }
    circle(radar, cx, cy, 2.0, "#c0e9f6", 0.85);
  }

  const plotLeft = 23.5, plotRight = 252.5, baseY = 92.5;
  const scoreY = score => baseY - score * 1.90;
  const scores = [[0, 0], [0.13, 7], [0.29, 14], [0.47, 21], [0.61, 28], [0.80, 35]];
  const steps = [[plotLeft, baseY]];
  for (const [u, score] of scores.slice(1)) {
    const x = plotLeft + (plotRight - plotLeft) * u;
    steps.push([x, steps.at(-1)[1]], [x, scoreY(score)]);
  }
  steps.push([plotRight, scoreY(35)]);
  const lengths = steps.slice(1).map(([x, y], i) => Math.hypot(x - steps[i][0], y - steps[i][1]));
  const totalLength = lengths.reduce((sum, length) => sum + length, 0);

  function drawProof(phase) {
    proof.fillStyle = "#f8f7fc";
    proof.fillRect(0, 0, 306, 181);
    grid(proof, 306, 181, 7, "rgba(73,77,110,.10)");
    grid(proof, 306, 181, 35, "rgba(73,77,110,.14)");
    proof.font = "9px Consolas, monospace";
    proof.textAlign = "right";
    for (const score of [0, 21, 35, 42]) {
      const y = scoreY(score);
      proof.fillStyle = "#4e5369";
      proof.fillText(String(score), plotLeft - 7, y + 3);
      line(proof, [[plotLeft - 3, y], [plotLeft, y]], "#656b7d", 0.7);
    }
    proof.textAlign = "left";
    line(proof, [[plotLeft, scoreY(42) - 3], [plotLeft, baseY], [plotRight, baseY]], "#6f7489", 0.8);
    proof.setLineDash([3.5, 3.5]);
    line(proof, [[plotLeft + 1, scoreY(35)], [258, scoreY(35)]], "#b18738", 0.95);
    const baseline = [[plotLeft, scoreY(2)], [61, scoreY(5)], [95, scoreY(7)],
                      [132, scoreY(10)], [180, scoreY(12)], [220, scoreY(13)], [plotRight, scoreY(13)]];
    line(proof, baseline, "#797f94", 1.05);
    proof.setLineDash([]);

    const ink = proof.createLinearGradient(plotLeft, 0, plotRight, 0);
    ink.addColorStop(0, "#233657");
    ink.addColorStop(0.55, "#354f83");
    ink.addColorStop(1, "#268caa");
    line(proof, steps, ink, 1.9);
    proof.fillStyle = "#e5d19e";
    proof.fillRect(258, scoreY(35) - 7.5, 43, 15);
    proof.fillStyle = "#4b3a1d";
    proof.font = "bold 10px Consolas, monospace";
    proof.fillText("35/42", 264, scoreY(35) + 3.5);

    const progress = (phase / tau + 0.19) % 1;
    let distance = progress * totalLength;
    let segment = 0;
    while (segment < lengths.length - 1 && distance > lengths[segment]) {
      distance -= lengths[segment++];
    }
    const blend = distance / lengths[segment];
    const [x0, y0] = steps[segment], [x1, y1] = steps[segment + 1];
    const x = x0 + blend * (x1 - x0), y = y0 + blend * (y1 - y0);
    proof.save();
    proof.globalAlpha = Math.min(1, progress * 32, (1 - progress) * 32);
    proof.fillStyle = "#268daa";
    proof.shadowColor = "#55bffa";
    proof.shadowBlur = 5;
    proof.beginPath();
    proof.arc(x, y, 3.25, 0, tau);
    proof.fill();
    proof.shadowBlur = 0;
    proof.fillStyle = "white";
    proof.beginPath();
    proof.arc(x, y, 1.30, 0, tau);
    proof.fill();
    proof.restore();

    const base = 164.5, right = 295.5;
    line(proof, [[plotLeft, 106], [plotLeft, base], [right, base]], "#6f7489", 0.8);
    const colors = ["#4b9fc4", "#718fcb", "#9781c7", "#ca82ac", "#d1ac63"];
    const count = 60;
    for (let i = 0; i < count; i++) {
      const u = i / (count - 1);
      const envelope = 9 + 39 * Math.exp(-1.30 * u) * Math.pow(Math.abs(Math.sin(9.5 * u + 0.65)), 1.9);
      const height = envelope * (0.95 + 0.13 * Math.sin(phase + i * 0.27))
                   + 4 * Math.sin(2 * phase - i * 0.41);
      proof.fillStyle = colors[(Math.floor(i / 12) + i % 2) % colors.length];
      proof.fillRect(plotLeft + 4 + u * (right - plotLeft - 7), base - 1 - height, 2.65, height);
    }
    proof.font = "9px Consolas, monospace";
    proof.fillStyle = "#606679";
    for (let i = 0; i <= 4; i++) {
      const x = plotLeft + (right - plotLeft) * i / 4;
      line(proof, [[x, base], [x, base + 3]], "#6f7489", 0.7);
    }
    proof.fillText("0.0", plotLeft - 8, 178);
    proof.fillText("0.5", (right + plotLeft) / 2 - 8, 178);
    proof.fillText("1.0", right - 12, 178);
  }

  return function drawFigures(phase) {
    drawRadar(phase);
    drawProof(phase);
  };
})();
