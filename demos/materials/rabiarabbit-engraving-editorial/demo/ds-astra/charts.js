{
  const tau = Math.PI * 2;
  const projection = document.getElementById('projection').getContext('2d');
  const training = document.getElementById('training').getContext('2d');

  function trace(ctx, color, weight, samples, pointAt) {
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const [x, y] = pointAt(i / samples);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.stroke();
  }

  function dot(ctx, x, y, r, color) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function drawProjection(angle) {
    const ctx = projection;
    const cx = 272;
    const cy = 96;
    ctx.fillStyle = '#081124';
    ctx.fillRect(0, 0, 364, 199);
    ctx.lineWidth = 0.55;
    ctx.strokeStyle = 'rgba(130,159,194,.17)';
    ctx.beginPath();
    for (let x = -160; x < 380; x += 19) {
      ctx.moveTo(x, 189.5);
      ctx.lineTo(x + 96, 150.5);
    }
    for (let i = 0; i < 6; i++) {
      const y = 150.5 + i * (i + 4) * 0.85;
      ctx.moveTo(9, y);
      ctx.lineTo(355, y);
    }
    ctx.moveTo(8, cy);
    ctx.lineTo(356, cy);
    ctx.moveTo(cx, 16);
    ctx.lineTo(cx, 183);
    ctx.stroke();

    function section(t, a) {
      const radius = 0.055 + 0.945 * (1 - t) / (1 + 2.5 * t);
      const twist = a + 1.15 * t + 0.20 * Math.sin(angle);
      const depth = Math.cos(twist);
      return [
        63 + (cx - 63) * t + 26 * radius * depth,
        cy + radius * (70 * Math.sin(twist) - 11 * depth) - 7 * Math.sin(t * Math.PI)
      ];
    }

    const nodeCount = 16;
    for (let i = 0; i < nodeCount * 3; i++) {
      const a = tau * i / (nodeCount * 3);
      const color = i % 3 === 0 ? 'rgba(128,220,255,.76)' : 'rgba(55,132,236,.49)';
      trace(ctx, color, i % 3 === 0 ? 0.95 : 0.68, 48, t => section(t, a));
    }
    for (const t of [0, 0.07, 0.15, 0.26, 0.42, 0.63, 0.83, 1]) {
      const ink = t === 0 ? '#94ceeb' : 'rgba(127,183,229,.53)';
      trace(ctx, ink, t === 0 ? 1 : 0.65, 72, u => section(t, u * tau));
    }
    for (let i = 0; i < nodeCount; i++) {
      const a = tau * i / nodeCount;
      const [x, y] = section(0, a);
      const front = Math.cos(a + 0.2 * Math.sin(angle)) > 0;
      dot(ctx, x, y, front ? 2.9 : 2, '#0b1931');
      dot(ctx, x, y, front ? 1.9 : 1.3, i % 4 === 0 ? '#e2bc6b' : '#b4ebff');
      if (i % 2 === 0) {
        const u = (angle / tau + i / nodeCount) % 1;
        const [px, py] = section(u, a);
        const opacity = Math.min(1, Math.sin(u * Math.PI) * 4);
        const rgb = i % 4 === 0 ? '249,202,106' : '130,237,255';
        for (let segment = 0; segment < 4; segment++) {
          const start = Math.max(0, u - (4 - segment) * 0.022);
          const end = Math.max(0, u - (3 - segment) * 0.022);
          trace(ctx, 'rgba(' + rgb + ',' + opacity * (segment + 1) / 4 + ')',
            1.35, 4, t => section(start + (end - start) * t, a));
        }
        dot(ctx, px, py, 3.7, 'rgba(' + rgb + ',' + 0.23 * opacity + ')');
        dot(ctx, px, py, 1.9, 'rgba(' + rgb + ',' + opacity + ')');
      }
    }

    const coreLight = ctx.createRadialGradient(cx, cy, 0, cx, cy, 19);
    coreLight.addColorStop(0, '#a9edff');
    coreLight.addColorStop(0.24, 'rgba(71,180,255,.70)');
    coreLight.addColorStop(1, 'rgba(43,127,255,0)');
    ctx.fillStyle = coreLight;
    ctx.fillRect(cx - 19, cy - 19, 38, 38);
    for (const [tilt, width, height, ink] of [
      [-0.48, 40, 13, '#d8b36a'], [0.68, 28, 10, '#75d9f7']
    ]) {
      const rotation = tilt + 0.14 * Math.sin(angle);
      function orbit(u) {
        const x = width * Math.cos(u);
        const y = height * Math.sin(u);
        return [cx + x * Math.cos(rotation) - y * Math.sin(rotation),
          cy + x * Math.sin(rotation) + y * Math.cos(rotation)];
      }
      trace(ctx, ink, 0.8, 80, t => orbit(tau * t));
      const [x, y] = orbit(angle + tilt * 3);
      dot(ctx, x, y, 2.1, '#f2f5fa');
    }
    dot(ctx, cx, cy, 2.5, '#eef5ff');
  }

  const trainingSeries = [
    { color: '#246abd', values: [.06,.145,.15,.22,.255,.25,.32,.345,.37,.60,.61,.71,.715,.785,.84,.85,.91,.95] },
    { color: '#a17b38', values: [.025,.035,.09,.10,.15,.155,.21,.20,.24,.40,.41,.51,.54,.545,.67,.70,.72,.79] }
  ];

  function drawTraining(angle) {
    const ctx = training;
    const left = 30.5;
    const width = 277;
    const base = 90.5;
    ctx.fillStyle = '#f2f5fa';
    ctx.fillRect(0, 0, 320, 187);
    for (const [spacing, ink] of [[5, 'rgba(51,93,130,.065)'], [25, 'rgba(51,93,130,.15)']]) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      for (let x = left; x < 320; x += spacing) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 187);
      }
      for (let y = 13.5; y < 187; y += spacing) {
        ctx.moveTo(0, y);
        ctx.lineTo(320, y);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = '#8395aa';
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(left, 13.5);
    ctx.lineTo(left, base);
    ctx.lineTo(left + width, base);
    for (const baseline of [146.5, 178.5]) {
      ctx.moveTo(left, baseline);
      ctx.lineTo(301, baseline);
    }
    ctx.stroke();

    ctx.font = '8px Consolas, monospace';
    ctx.fillStyle = '#53657c';
    ctx.textAlign = 'right';
    for (const [label, y] of [['1.0', 17], ['0.5', 54], ['0.0', 92]]) {
      ctx.fillText(label, 24, y);
    }
    ctx.textAlign = 'center';
    for (let i = 0; i <= 4; i++) {
      ctx.fillText((i / 4).toFixed(2), left + width * i / 4, 102);
    }

    const cursor = 0.5 + 0.45 * Math.sin(angle - 0.45);
    ctx.fillStyle = 'rgba(43,127,255,.23)';
    ctx.fillRect(left + width * cursor - 0.5, 12, 1, base - 12);
    for (const [i, series] of trainingSeries.entries()) {
      function pointAt(t) {
        const end = series.values.length - 1;
        const j = Math.min(Math.floor(t * end), end - 1);
        const v = series.values[j] + (series.values[j + 1] - series.values[j]) * (t * end - j);
        return [left + t * width, base - 77 * v];
      }
      ctx.setLineDash(i ? [4, 2] : []);
      trace(ctx, series.color, i ? 1.7 : 2, series.values.length - 1, pointAt);
      ctx.setLineDash([]);
      const [x, y] = pointAt(cursor);
      dot(ctx, x, y, 4.1, '#f2f5fa');
      dot(ctx, x, y, 2.7, series.color);
    }
    const kneeX = left + width * 8 / 17;
    const kneeY = base - 77 * .37;
    ctx.strokeStyle = '#465b74';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(kneeX, kneeY);
    ctx.lineTo(kneeX - 7, 39);
    ctx.lineTo(kneeX - 13, 39);
    ctx.stroke();
    dot(ctx, kneeX, kneeY, 2, '#ab813a');
    ctx.fillStyle = '#304661';
    ctx.font = 'bold 11px Consolas, monospace';
    ctx.textAlign = 'right';
    ctx.fillText('AHA', kneeX - 16, 42);

    ctx.fillStyle = '#304b68';
    ctx.font = '9px Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('37B / 671B ACTIVE', left + 1, 117);
    const palette = ['#276eae', '#51aeca', '#b29457', '#568db9'];
    for (let i = 0; i < 256; i++) {
      const group = Math.floor(i / 32);
      const h = 17 + 2.3 * Math.sin(i * 0.58 + angle)
        + 1.7 * Math.cos(i * 0.21 - angle) + 1.4 * Math.sin(group + angle * 2);
      ctx.fillStyle = palette[group % palette.length];
      const baseline = i < 128 ? 146.5 : 178.5;
      ctx.fillRect(32 + 2 * (i % 128) + 4 * (group % 4), baseline - h, 1, h);
    }
    ctx.fillStyle = '#53657c';
    ctx.font = '8px Consolas, monospace';
    ctx.textAlign = 'right';
    ctx.fillText('1', 24, 146);
    ctx.fillText('129', 24, 178);
    ctx.fillText('128', 317, 146);
    ctx.fillText('256', 317, 178);
  }

  window.drawCharts = function drawCharts(phase) {
    const angle = phase * tau;
    drawProjection(angle);
    drawTraining(angle);
  };
}
