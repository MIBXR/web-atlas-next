(() => {
  const tau = 2 * Math.PI;
  const ink = '#13285c';

  function surface(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas.getContext('2d');
  }

  function line(ctx, x1, y1, x2, y2, color, width = 1) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function ring(ctx, x, y, r, color, width = 1, start = 0, end = tau) {
    ctx.beginPath();
    ctx.arc(x, y, r, start, end);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function disc(ctx, x, y, radius, fill) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, tau);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  const scope = surface(368, 368);
  scope.translate(184, 184);
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const x = sx * 180, y = sy * 180;
      line(scope, x - sx * 22, y, x, y, ink, 2);
      line(scope, x, y, x, y - sy * 22, ink, 2);
      line(scope, x - sx * 5, y - sy * 5, x - sx * 12, y - sy * 5, '#4d6bfe');
      disc(scope, x - sx * 12, y - sy * 12, 1.2, ink);
    }
  }

  disc(scope, 0, 0, 164, '#e3ecfa');
  ring(scope, 0, 0, 164, '#839bc7');
  ring(scope, 0, 0, 150, ink, 1.5);
  for (let i = 0; i < 180; i++) {
    const angle = tau * i / 180;
    const x = Math.cos(angle), y = Math.sin(angle);
    const major = i % 15 === 0;
    const r = major ? 163 : i % 5 === 0 ? 160 : 156;
    line(scope, 152 * x, 152 * y, r * x, r * y, major ? ink : '#748db4', major ? 1.8 : .9);
  }
  for (let i = 0; i < 4; i++) {
    scope.save();
    scope.rotate(i * tau / 4);
    scope.fillStyle = i === 0 ? '#4d6bfe' : ink;
    scope.fill(new Path2D('M0 -165 L-3.5 -173 L3.5 -173 Z'));
    line(scope, 0, -177, 0, -181, ink);
    scope.restore();
  }

  const glass = scope.createRadialGradient(-22, -30, 2, 0, 0, 145);
  glass.addColorStop(0, '#18357a');
  glass.addColorStop(.72, '#112454');
  glass.addColorStop(1, '#0a193d');
  disc(scope, 0, 0, 146, glass);
  for (const r of [18, 38, 63, 94, 126, 143]) {
    ring(scope, 0, 0, r, r === 94 ? '#658dda' : '#3e5c94', r === 143 ? 1.5 : .8);
  }
  for (let i = 0; i < 12; i++) {
    const a = tau * i / 12;
    const x = Math.cos(a), y = Math.sin(a);
    line(scope, x * 9, y * 9, x * 142, y * 142, i % 3 === 0 ? '#5777b4' : '#354d7f', .8);
    if (i % 3 !== 0) continue;
    for (let r = 18; r < 143; r += 9) {
      line(scope, x * r - y * 2, y * r + x * 2, x * r + y * 2, y * r - x * 2, '#87a8e6', .8);
    }
  }
  const sweep = surface(294, 294);
  sweep.translate(147, 147);
  const fan = sweep.createConicGradient(-1.08, 0, 0);
  fan.addColorStop(0, '#4d6bfe00');
  fan.addColorStop(.12, '#4d6bfe55');
  fan.addColorStop(1.08 / tau, '#7fa8ffb3');
  sweep.fillStyle = fan;
  sweep.beginPath();
  sweep.moveTo(0, 0);
  sweep.arc(0, 0, 142, -1.08, 0);
  sweep.closePath();
  sweep.fill();
  line(sweep, 0, 0, 142, 0, '#dcebff', 1.5);

  const echoes = [
    [67, -62], [-43, -77], [-100, -12], [-62, 46], [20, 59], [110, 18], [18, -27]
  ];
  const echoLight = '#DCEBFF';

  const rail = surface(140, 1080);
  rail.fillStyle = '#dce7fa';
  rail.fillRect(0, 18, 140, 1044);
  rail.fillStyle = '#eef4fc';
  rail.fillRect(6, 24, 128, 1032);
  rail.strokeStyle = ink;
  rail.strokeRect(.5, 18.5, 139, 1043);

  const port = surface(120, 141);
  const bezel = new Path2D('M12 1H108L119 12V129L108 140H12L1 129V12Z');
  const pane = new Path2D('M14 6H106L114 14V127L106 135H14L6 127V14Z');
  port.fillStyle = '#b8c9e6';
  port.fill(bezel);
  port.strokeStyle = '#13285c';
  port.stroke(bezel);
  port.fillStyle = '#112454';
  port.fill(pane);
  port.save();
  port.clip(pane);
  for (let i = 0; i <= 12; i += 2) {
    const y = i * 9;
    port.beginPath();
    port.moveTo(-12, y + 38);
    port.bezierCurveTo(21, y + 38 - i * 2, 35, y - 43, 64 + i, y - 25);
    port.bezierCurveTo(87 + i, y - 12, 93, y + 14, 131, y - 9);
    port.strokeStyle = i % 4 === 0 ? '#7fa8ff40' : '#7fa8ff20';
    port.lineWidth = i % 4 === 0 ? 1 : .7;
    port.stroke();
  }
  for (const [x, y] of [[28, 70], [66, 42], [85, 79]]) {
    disc(port, x, y, 2.5, '#7fa8ff24');
    disc(port, x, y, 1.1, '#dcebff91');
  }
  port.restore();
  for (const y of [12, 129]) {
    for (const x of [12, 108]) disc(port, x, y, 1.1, '#7fa8ff');
  }
  rail.drawImage(port.canvas, 10, 31);
  rail.save();
  rail.translate(0, 1080);
  rail.scale(1, -1);
  rail.drawImage(port.canvas, 10, 31);
  rail.restore();

  const top = 197, bottom = 347;
  const activeDepth = top + (bottom - top) * 3700 / 6710;
  const pressure = rail.createLinearGradient(0, top, 0, bottom);
  pressure.addColorStop(0, '#dcebff');
  pressure.addColorStop(.5, '#7fa8ff');
  pressure.addColorStop(1, '#2347c8');
  rail.fillStyle = pressure;
  rail.fillRect(16, top, 16, bottom - top);
  line(rail, 38.5, top, 38.5, bottom, ink);
  for (let i = 0; i <= 40; i++) {
    const y = top + (bottom - top) * i / 40;
    const length = i % 10 === 0 ? 17 : i % 5 === 0 ? 11 : 5;
    line(rail, 39, y, 39 + length, y, ink, i % 10 === 0 ? 1.3 : .75);
    if (i % 5 === 0) line(rail, 19, y, 29, y, '#eef4fc', .8);
  }
  rail.fillStyle = ink;
  rail.font = 'bold 13px Consolas, monospace';
  rail.fillText('0m', 61, top + 4);
  rail.fillText('-6710m', 61, bottom + 4);
  line(rail, 11, activeDepth, 131, activeDepth, '#4d6bfe', 1.5);
  rail.fillStyle = '#2347c8';
  rail.fillRect(40, activeDepth - 19, 91, 17);
  rail.fillStyle = '#eef4fc';
  rail.font = 'bold 12px Consolas, monospace';
  rail.fillText('-3700m ACTIVE', 43, activeDepth - 7, 85);
  line(rail, 10, 368.5, 130, 368.5, '#a2b4d4');

  const whale = new Path2D('M23.75 4.927c-.245-.12-.34.108-.482.224c-.049.038-.09.087-.131.13c-.357.384-.773.634-1.315.604c-.796-.044-1.474.207-2.074.818c-.127-.754-.551-1.203-1.195-1.492c-.338-.15-.68-.3-.915-.626c-.165-.231-.21-.49-.293-.744c-.052-.153-.105-.31-.28-.337c-.192-.03-.266.13-.341.265c-.3.55-.416 1.158-.406 1.772c.027 1.382.608 2.482 1.762 3.266c.132.09.166.18.124.311c-.079.27-.172.531-.255.8c-.052.173-.13.211-.314.135A5.3 5.3 0 0 1 15.97 8.92c-.82-.797-1.563-1.677-2.489-2.366a11 11 0 0 0-.66-.454c-.944-.922.125-1.679.372-1.768c.259-.093.09-.416-.747-.412c-.835.004-1.6.285-2.574.659c-.143.057-.326.153-.446.13a9.2 9.2 0 0 0-2.763-.096c-1.806.203-3.25 1.06-4.31 2.525c-1.275 1.76-1.574 3.759-1.207 5.846c.385 2.197 1.502 4.019 3.22 5.442c1.78 1.474 3.83 2.197 6.169 2.058c1.42-.081 3.003-.273 4.786-1.789c.45.224.922.313 1.707.381c.603.057 1.184-.03 1.634-.123c.704-.15.655-.804.4-.926c-2.065-.966-1.612-.573-2.024-.89c1.05-1.248 2.632-2.544 3.25-6.741c.049-.334.007-.543 0-.814c-.003-.163.034-.228.22-.247a4 4 0 0 0 1.482-.457c1.338-.734 1.867-1.939 1.995-3.385c.019-.22-.004-.45-.236-.565m-11.652 13.01c-2.002-1.58-2.972-2.1-3.373-2.078c-.375.021-.308.452-.225.733c.086.277.198.468.356.711c.109.162.184.402-.108.58c-.645.403-1.766-.134-1.82-.16c-1.303-.77-2.394-1.79-3.163-3.182c-.741-1.342-1.172-2.78-1.243-4.315c-.02-.372.09-.503.456-.57a4.5 4.5 0 0 1 1.466-.037c2.043.3 3.782 1.218 5.24 2.67c.832.829 1.462 1.817 2.11 2.783c.69 1.027 1.432 2.004 2.377 2.804c.333.281.6.495.854.653c-.768.085-2.05.104-2.927-.592m.96-6.199a.294.294 0 1 1 .588 0a.294.294 0 0 1-.296.296a.29.29 0 0 1-.293-.296m2.98 1.537c-.192.078-.383.146-.566.154a1.2 1.2 0 0 1-.765-.245c-.262-.22-.45-.343-.53-.73a1.7 1.7 0 0 1 .016-.566c.068-.315-.008-.516-.228-.7c-.18-.15-.408-.19-.66-.19a.5.5 0 0 1-.244-.076c-.105-.053-.191-.184-.109-.345a1 1 0 0 1 .185-.201c.34-.195.734-.13 1.098.015c.337.139.592.393.959.752c.375.434.442.555.656.88c.168.256.323.518.428.818c.063.186-.02.34-.24.434');
  rail.save();
  rail.translate(70, 433);
  disc(rail, 0, 0, 46, '#fff');
  ring(rail, 0, 0, 47, '#18357a', 1.7);
  ring(rail, 0, 0, 42.5, '#aec4e9', .9);
  rail.scale(3.02, 3.02);
  rail.translate(-12, -12);
  rail.fillStyle = '#4d6bfe';
  rail.fill(whale);
  rail.restore();

  rail.fillStyle = '#000';
  rail.fillRect(0, 504, 140, 57);
  rail.fillStyle = '#eef4fc';
  rail.font = 'bold 15px "Arial Narrow", Arial, sans-serif';
  rail.textAlign = 'center';
  rail.fillText('ABYSSAL WEIGHTS // 05', 70, 538, 129);

  const loads = [77, 51, 68, 86, 44, 64, 82, 57];
  for (let i = 0; i < loads.length; i++) {
    const y = 585 + i * 16;
    rail.fillStyle = '#d1ddf1';
    rail.fillRect(17, y, 106, 6);
    line(rail, 10, y + 3, 13, y + 3, ink);
  }
  line(rail, 10, 720.5, 130, 720.5, '#a2b4d4');

  const holes = [0b10011, 0b01100, 0b11010, 0b00111, 0b10101];
  for (let day = 0; day < 5; day++) {
    const y = 738 + day * 32;
    const selected = day === 4;
    rail.fillStyle = selected ? '#2347c8' : '#eef4fc';
    rail.fillRect(13, y, 24, 24);
    rail.strokeStyle = selected ? '#2347c8' : '#91a8ce';
    rail.strokeRect(13.5, y + .5, 23, 23);
    rail.fillStyle = selected ? '#fff' : ink;
    rail.font = 'bold 13px Consolas, monospace';
    rail.fillText('D' + (day + 1), 25, y + 17);
    line(rail, 46, y + 24.5, 127, y + 24.5, '#becee4', .8);
    for (let j = 0; j < 5; j++) {
      const x = 52 + j * 17;
      if (holes[day] & (1 << j)) disc(rail, x, y + 12, 3, selected ? '#4d6bfe' : ink);
      else ring(rail, x, y + 12, 3, '#9dafce', .8);
    }
  }

  window.drawApparatus = function (ctx, phase, visible) {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    if (!visible) return;
    ctx.save();
    ctx.translate(1500, 351);
    ctx.drawImage(scope.canvas, -184, -184);
    const bearing = phase - .85;
    ctx.save();
    ctx.rotate(bearing);
    ctx.drawImage(sweep.canvas, -147, -147);
    ctx.restore();
    for (const [x, y] of echoes) {
      const angle = Math.atan2(y, x);
      const elapsed = (bearing - angle + 2 * tau) % tau;
      const hit = elapsed > tau - .13
        ? 1 - (tau - elapsed) / .13
        : Math.max(0, 1 - elapsed / 2.1) ** 2;
      ctx.globalAlpha = .32 + .68 * hit;
      disc(ctx, x, y, 1.8 + 1.6 * hit, echoLight);
      ctx.globalAlpha = .12 + .74 * hit;
      ring(ctx, 0, 0, Math.hypot(x, y) + 3.5, echoLight, 2, angle - .055, angle + .055);
      ctx.globalAlpha = hit * .48;
      ring(ctx, x, y, 5 + 5 * (1 - hit), echoLight);
    }
    ctx.globalAlpha = 1;
    disc(ctx, 0, 0, 2.5, echoLight);
    ctx.fillStyle = '#112454';
    ctx.fillRect(-64, 94, 128, 21);
    line(ctx, -64, 94, -64, 115, '#4d6bfe', 2);
    ctx.fillStyle = '#eef4fc';
    ctx.textAlign = 'center';
    ctx.font = 'bold 14px Consolas, monospace';
    ctx.fillText('MLA -93.3% KV', 0, 109);
    ctx.restore();

    ctx.save();
    ctx.translate(1768, 0);
    ctx.drawImage(rail.canvas, 0, 0);
    for (let i = 0; i < loads.length; i++) {
      const y = 585 + i * 16;
      const length = loads[i] + 3.2 * Math.sin(phase + i * .81);
      ctx.fillStyle = i % 3 === 0 ? '#2347c8' : '#4d6bfe';
      ctx.fillRect(17, y, length, 6);
      ctx.fillStyle = '#7fa8ff';
      ctx.fillRect(19 + length, y - 1, 2, 8);
    }
    ctx.restore();
  };
})();
