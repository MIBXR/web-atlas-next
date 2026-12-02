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
      line(scope, x - sx * 21, y, x, y, '#0f2744', 1.6);
      line(scope, x, y, x, y - sy * 21, '#0f2744', 1.6);
      line(scope, x - sx * 4, y - sy * 5, x - sx * 11, y - sy * 5, '#5279a9');
      line(scope, x - sx * 5, y - sy * 4, x - sx * 5, y - sy * 11, '#5279a9');
    }
  }

  const rim = scope.createLinearGradient(-108, -136, 102, 142);
  rim.addColorStop(0, '#fbfdfd');
  rim.addColorStop(.4, '#dce7ed');
  rim.addColorStop(.75, '#c3d0df');
  rim.addColorStop(1, '#eaf0f2');
  disc(scope, 0, 0, 165, rim);
  ring(scope, 0, 0, 165, '#718698', .85);
  ring(scope, 0, 0, 163.4, '#ffffffcc');
  for (let deg = 0; deg < 360; deg += 2) {
    const a = deg * tau / 360;
    const x = Math.sin(a), y = -Math.cos(a);
    const major = deg % 10 === 0;
    line(scope, x * 150.7, y * 150.7, x * 155, y * 155, major ? '#223d58' : '#668096', major ? 1.15 : .7);
    if (major) {
      const end = deg % 30 === 0 ? 162 : 160;
      line(scope, x * 156, y * 156, x * end, y * end, '#213d57', deg % 30 === 0 ? 1.6 : 1);
    }
  }
  scope.textAlign = 'center';
  scope.font = 'bold 9px Consolas, monospace';
  for (let i = 0; i < 4; i++) {
    scope.save();
    scope.rotate(i * tau / 4);
    scope.fillStyle = i === 0 ? '#1d4ed8' : '#29415b';
    scope.fill(new Path2D('M0 -164.5 L-2.8 -169 L2.8 -169 Z'));
    scope.translate(0, -176);
    if (i === 2) scope.rotate(Math.PI);
    scope.fillStyle = '#eff4f4e8';
    scope.fillRect(-10, -5, 20, 10);
    scope.fillStyle = i === 0 ? '#1d4ed8' : '#29415b';
    scope.fillText(String(i * 90).padStart(3, '0'), 0, 3);
    scope.restore();
  }

  const seat = scope.createLinearGradient(-80, -108, 80, 108);
  seat.addColorStop(0, '#0a1b2f');
  seat.addColorStop(.5, '#39546f');
  seat.addColorStop(1, '#e1eff8');
  disc(scope, 0, 0, 149.5, seat);
  const glass = scope.createRadialGradient(-37, -48, 4, 0, 0, 146);
  glass.addColorStop(0, '#1f4063');
  glass.addColorStop(.62, '#153151');
  glass.addColorStop(.92, '#0c253e');
  glass.addColorStop(1, '#07182a');
  disc(scope, 0, 0, 145.7, glass);
  const glint = scope.createRadialGradient(-67, -113, 0, -67, -113, 89);
  glint.addColorStop(0, '#d6efff26');
  glint.addColorStop(1, '#d6efff00');
  disc(scope, 0, 0, 144, glint);
  ring(scope, 0, 0, 144.5, '#a6c1d3', .8, 3.45, 5.23);
  ring(scope, 0, 0, 147, '#f2faffab', 1, .33, 1.93);

  const depths = [1, 3.7, 6.7];
  const radiusAt = km => 136 * km / 6.7;
  for (const depth of depths) ring(scope, 0, 0, radiusAt(depth), '#83aec1', .9);
  for (const r of [44, 104]) {
    scope.setLineDash([1, 4]);
    ring(scope, 0, 0, r, '#668ba2', .8);
  }
  scope.setLineDash([]);
  for (let i = 0; i < 8; i++) {
    const a = tau * i / 8;
    const x = Math.cos(a), y = Math.sin(a);
    line(scope, x * 7, y * 7, x * 141, y * 141, i % 2 === 0 ? '#7293a9' : '#38586e', .8);
    if (i % 2) continue;
    for (let r = 10; r <= 140; r += 5) {
      const tick = r % 20 === 0 ? 3 : 1.5;
      line(scope, x * r - y * tick, y * r + x * tick, x * r + y * tick, y * r - x * tick, '#90bbcd', .75);
    }
  }

  const face = surface(368, 368);
  face.translate(184, 184);
  face.font = '10px Consolas, monospace';
  for (const depth of depths) {
    const r = radiusAt(depth), x = -.64 * r, y = -Math.sqrt(1 - .64 ** 2) * r;
    const label = '-' + depth + 'km';
    const width = face.measureText(label).width;
    face.fillStyle = '#112d46';
    face.fillRect(x + 4, y - 11, width + 5, 12);
    face.fillStyle = '#cfdfec';
    face.fillText(label, x + 6, y - 2);
    line(face, x - 2, y + 2, x + 4, y - 4, '#b1d3e1', .9);
  }
  // The range trace from the palm terminates at (1384, 235) on the bezel.
  face.save();
  face.translate(-116, -116);
  disc(face, 0, 0, 7.6, '#e0edf1');
  ring(face, 0, 0, 7.6, '#193d63', 1.3);
  for (let i = 0; i < 4; i++) {
    face.rotate(tau / 4);
    line(face, 0, -11, 0, -6.4, '#173b62', 1.2);
  }
  face.restore();

  face.fillStyle = '#0a1e33';
  face.fillRect(-64, 93, 128, 24);
  face.strokeStyle = '#7ba0b5';
  face.lineWidth = .8;
  face.strokeRect(-64, 93, 128, 24);
  face.textAlign = 'center';
  face.font = '10px Consolas, monospace';
  face.fillStyle = '#b1cfdf';
  face.fillText('MLA', -44, 109);
  face.fillText('KV', 47, 109);
  line(face, -27, 99, -27, 111, '#638298', .8);
  face.font = 'bold 15px Consolas, monospace';
  face.fillStyle = '#f0f8fa';
  face.fillText('-93.3%', 3, 110);

  const sweep = surface(294, 294);
  sweep.translate(147, 147);
  const tail = 1.16;
  const fan = sweep.createConicGradient(-tail, 0, 0);
  fan.addColorStop(0, '#689aff00');
  fan.addColorStop(tail * .42 / tau, '#609aff12');
  fan.addColorStop(tail * .8 / tau, '#70acfe42');
  fan.addColorStop(tail / tau, '#a2d7ff80');
  sweep.fillStyle = fan;
  sweep.beginPath();
  sweep.moveTo(0, 0);
  sweep.arc(0, 0, 142, -tail, 0);
  sweep.closePath();
  sweep.fill();
  line(sweep, 0, 0, 142, 0, '#bfe6ff', 1.35);
  const echoes = [[53, -77], [32, 65], [-99, -7]];
  const bloom = surface(24, 24);
  const halo = bloom.createRadialGradient(12, 12, 0, 12, 12, 12);
  halo.addColorStop(0, '#c1eaffb3');
  halo.addColorStop(.3, '#75baff66');
  halo.addColorStop(1, '#75baff00');
  disc(bloom, 12, 12, 12, halo);

  const rail = surface(140, 1080);
  rail.fillStyle = '#dce7fa';
  rail.fillRect(0, 18, 140, 1044);
  rail.fillStyle = '#eef4fc';
  rail.fillRect(6, 24, 128, 1032);
  rail.strokeStyle = ink;
  rail.strokeRect(.5, 18.5, 139, 1043);

  const port = surface(120, 141);
  const bezel = new Path2D('M12 1H108L119 12V129L108 140H12L1 129V12Z');
  const pane = new Path2D('M15 7H105L113 15V126L105 134H15L7 126V15Z');
  const bevel = port.createLinearGradient(12, 0, 103, 140);
  bevel.addColorStop(0, '#8297ab');
  bevel.addColorStop(.48, '#cad6e1');
  bevel.addColorStop(.74, '#e7f0f5');
  bevel.addColorStop(1, '#a7bbcd');
  port.fillStyle = bevel;
  port.fill(bezel);
  port.strokeStyle = '#617a90';
  port.stroke(bezel);
  const windowGlass = port.createLinearGradient(0, 0, 105, 134);
  windowGlass.addColorStop(0, '#091c32');
  windowGlass.addColorStop(.46, '#183853');
  windowGlass.addColorStop(1, '#0c2037');
  port.fillStyle = windowGlass;
  port.fill(pane);
  port.save();
  port.clip(pane);
  port.save();
  port.translate(85, 75);
  port.rotate(-.56);
  for (let k = 0; k < 16; k++) {
    const r = 6 + 7.5 * k;
    port.beginPath();
    for (let i = 0; i <= 100; i++) {
      const a = tau * i / 100;
      const relief = 1 + .13 * Math.sin(3 * a + .7) + .07 * Math.cos(2 * a - .08 * k);
      const x = 1.36 * r * relief * Math.cos(a) - .22 * r;
      const y = .84 * r * relief * Math.sin(a);
      if (i === 0) port.moveTo(x, y);
      else port.lineTo(x, y);
    }
    port.closePath();
    port.strokeStyle = k % 4 === 0 ? '#9ec6dd99' : '#83acc67a';
    port.lineWidth = k % 4 === 0 ? .85 : .55;
    port.stroke();
  }
  port.restore();
  for (const [x, y] of [[29, 38], [75, 78], [42, 110]]) {
    line(port, x - 3.5, y, x + 3.5, y, '#c7e2f2a6', .75);
    line(port, x, y - 3.5, x, y + 3.5, '#c7e2f2a6', .75);
  }
  port.restore();
  port.strokeStyle = '#10263f';
  port.lineWidth = 1.6;
  port.stroke(pane);
  port.strokeStyle = '#e9f3fac4';
  port.lineWidth = .8;
  port.stroke(new Path2D('M5 125V14L14 5H105 M115 15V127L106 136H15'));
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

  // Whale from the DeepSeek masthead SVG at https://www.deepseek.com/en/
  const whale = new Path2D(`M26.5174 3.39471C26.235 3.2567 26.1137 3.52006 25.9487 3.65346C25.8923 3.69659 25.8446 3.75294 25.7969 3.80469C25.3846 4.24516 24.9027 4.53439 24.2737 4.49989C23.3536 4.44814 22.5682 4.73737 21.8735 5.44119C21.7258 4.57349 21.2353 4.0554 20.4889 3.72304C20.0985 3.55054 19.7034 3.37746 19.4297 3.00197C19.2388 2.73459 19.1865 2.43673 19.091 2.14289C19.0301 1.96579 18.9697 1.78466 18.7656 1.75418C18.5442 1.71968 18.4574 1.90541 18.3705 2.06067C18.0232 2.69549 17.8887 3.39471 17.9019 4.10313C17.9324 5.6965 18.6051 6.96556 19.9421 7.86834C20.0939 7.97184 20.133 8.07535 20.0852 8.22658C19.9938 8.53766 19.8857 8.83955 19.7903 9.15063C19.7293 9.34901 19.6384 9.39271 19.4257 9.30588C18.692 8.9994 18.0583 8.54571 17.4982 7.99772C16.5477 7.07827 15.6881 6.06336 14.6162 5.26869C14.3644 5.08296 14.1125 4.91045 13.8521 4.746C12.7584 3.68394 13.9952 2.81164 14.2816 2.70814C14.5812 2.60003 14.3857 2.22857 13.4179 2.23317C12.4502 2.2372 11.5646 2.56151 10.4359 2.99335C10.2708 3.05832 10.0972 3.10547 9.91951 3.14457C8.8954 2.95022 7.83162 2.90709 6.72069 3.03245C4.62877 3.26533 2.95777 4.25436 1.72954 5.94261C0.254043 7.97184 -0.0932678 10.2777 0.33167 12.6824C0.778458 15.2171 2.07225 17.3153 4.06008 18.9558C6.12152 20.6567 8.49577 21.4905 11.2047 21.3306C12.8498 21.2358 14.6812 21.0155 16.7473 19.2669C17.2682 19.5262 17.8151 19.6297 18.7219 19.7074C19.4205 19.7723 20.0933 19.6729 20.6143 19.5648C21.4302 19.3923 21.3739 18.6367 21.0789 18.4981C18.6874 17.3843 19.2124 17.8374 18.7351 17.4706C19.9501 16.033 21.8063 13.4776 22.379 9.99821C22.4353 9.61409 22.5072 9.073 22.4986 8.76192C22.494 8.57216 22.5377 8.49856 22.7545 8.47671C23.3536 8.40771 23.935 8.24383 24.4692 7.94999C26.0188 7.10357 26.6439 5.71318 26.7911 4.04678C26.8129 3.79204 26.7865 3.52869 26.5174 3.39471Z
    M13.0143 18.3946C10.6964 16.5724 9.5722 15.9726 9.10816 15.9985C8.67402 16.0244 8.75222 16.5212 8.84768 16.8449C8.94773 17.1646 9.07768 17.3849 9.25996 17.6655C9.38589 17.8512 9.47272 18.1272 9.13404 18.3348C8.38766 18.7965 7.08985 18.1796 7.0289 18.1491C5.51833 17.2595 4.25559 16.0853 3.36546 14.4793C2.50581 12.9337 2.0067 11.2753 1.92447 9.50542C1.90262 9.07818 2.02855 8.92695 2.45406 8.84932C3.01413 8.74582 3.59144 8.72397 4.15093 8.80619C6.51656 9.15178 8.53027 10.2092 10.2185 11.8848C11.1822 12.8388 11.9114 13.979 12.6623 15.0929C13.461 16.2757 14.3201 17.4027 15.4144 18.3268C15.8008 18.6505 16.109 18.8966 16.404 19.0783C15.5144 19.1778 14.0297 19.1991 13.0143 18.3958V18.3946Z
    M14.1252 11.2489C14.1252 11.0591 14.277 10.9079 14.4679 10.9079C14.511 10.9079 14.5501 10.9165 14.5852 10.9292C14.6329 10.9464 14.6766 10.9723 14.7111 11.0114C14.7721 11.0718 14.8066 11.158 14.8066 11.2489C14.8066 11.4386 14.6548 11.5899 14.4639 11.5899C14.273 11.5899 14.1252 11.4386 14.1252 11.2489Z
    M17.5759 13.0188C17.3545 13.1096 17.1331 13.1873 16.9203 13.1959C16.5903 13.2131 16.2303 13.0791 16.0348 12.9153C15.7312 12.6605 15.5139 12.5179 15.423 12.0734C15.3839 11.8837 15.4057 11.5899 15.4402 11.4214C15.5185 11.0585 15.4316 10.8257 15.1757 10.614C14.9676 10.4415 14.7025 10.3938 14.4115 10.3938C14.3029 10.3938 14.2034 10.3461 14.1292 10.3076C14.0079 10.2472 13.9078 10.096 14.0033 9.91023C14.0338 9.84985 14.1815 9.70322 14.216 9.67734C14.6111 9.45251 15.0665 9.52612 15.488 9.6946C15.8784 9.85445 16.174 10.1477 16.5989 10.5623C17.033 11.0631 17.1112 11.2011 17.3585 11.5772C17.554 11.871 17.7317 12.1729 17.8536 12.5185C17.9272 12.7341 17.8317 12.9107 17.5759 13.0188Z`);
  rail.save();
  rail.translate(70, 433);
  disc(rail, 0, 0, 47, '#f6f9fa');
  ring(rail, 0, 0, 47, '#0f2744', 1.3);
  ring(rail, 0, 0, 42.5, '#7e9bb7', .8);
  for (let i = 0; i < 4; i++) {
    rail.rotate(tau / 4);
    line(rail, 0, -46.5, 0, -42.5, '#0f2744');
  }
  rail.scale(2.49, 2.49);
  rail.translate(-13.5, -11.5);
  rail.fillStyle = '#1d4ed8';
  rail.fill(whale);
  rail.restore();

  rail.fillStyle = '#0a1119';
  rail.fillRect(0, 504, 140, 57);
  rail.fillStyle = '#f4f7f8';
  rail.font = 'bold 13px Arial, sans-serif';
  rail.letterSpacing = '.7px';
  rail.fillText('ABYSSAL', 15, 529);
  rail.fillText('WEIGHTS', 15, 546);
  line(rail, 87.5, 519, 87.5, 547, '#657789', .75);
  rail.textAlign = 'right';
  rail.font = '11px Consolas, monospace';
  rail.fillStyle = '#c2d4e2';
  rail.letterSpacing = '0px';
  rail.fillText('// 05', 125, 537);

  rail.textAlign = 'left';
  rail.fillStyle = '#45617c';
  rail.font = '9px Consolas, monospace';
  rail.fillText('MoE LOAD', 17, 578);
  rail.textAlign = 'right';
  rail.fillText('08 CH', 123, 578);
  rail.textAlign = 'center';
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
      const elapsed = (bearing - Math.atan2(y, x) + 2 * tau) % tau;
      const age = Math.min(1, elapsed / 1.65);
      const light = Math.min(1, elapsed / .075) * (1 - age) ** 2;
      disc(ctx, x, y, 1.45, '#90b9ce');
      if (light > 0) {
        ctx.globalAlpha = light;
        ctx.drawImage(bloom.canvas, x - 12, y - 12);
        disc(ctx, x, y, 2.7, '#dff6ff');
        ctx.globalAlpha = .8 * light;
        ring(ctx, x, y, 3 + 17 * age, '#a6daff', 1.1);
        ctx.globalAlpha = 1;
      }
    }
    disc(ctx, 0, 0, 2.2, '#e3f6ff');
    ctx.drawImage(face.canvas, -184, -184);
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
