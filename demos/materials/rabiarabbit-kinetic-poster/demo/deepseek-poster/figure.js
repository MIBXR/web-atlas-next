function drawSonarLight(ctx, palm, phase, showCharacter) {
  const {x, y} = palm;
  const turn = 2 * Math.PI;
  const cycle = phase / turn;
  const beat = (1 + Math.cos(phase * 3)) / 2;

  if (showCharacter) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 110, y - 4, 185, 145);
    ctx.clip();
    const {art, left, top, width, height} = palm;
    ctx.drawImage(art, left, top, width, height);
    // Thin, light-facing edges keep more of the reflection than the sleeve interior.
    ctx.globalCompositeOperation = 'destination-out';
    ctx.globalAlpha = .67;
    ctx.drawImage(art, left - 2.4, top + 3.8, width, height);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-in';
    const spill = ctx.createRadialGradient(x, y + 13, 2, x - 17, y + 32, 105);
    spill.addColorStop(0, '#e9fbff');
    spill.addColorStop(.26, `rgba(135,229,255,${.73 + .21 * beat})`);
    spill.addColorStop(.57, `rgba(71,153,255,${.48 + .14 * beat})`);
    spill.addColorStop(1, 'rgba(48,106,237,0)');
    ctx.fillStyle = spill;
    ctx.fillRect(x - 110, y - 4, 185, 145);
    ctx.restore();
  }

  // The northwest index on the fixed radar rim is the receiver.
  const dx = 1384 - x, dy = 235 - y;
  const range = Math.hypot(dx, dy);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.atan2(dy, dx));
  ctx.strokeStyle = '#385d9e';
  ctx.lineWidth = .9;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(range, 0);
  ctx.stroke();
  ctx.beginPath();
  for (let n = 1; n * 10 < range - 5; n++) {
    const major = n % 5 === 0;
    ctx.moveTo(n * 10, major ? -3 : 0);
    ctx.lineTo(n * 10, major ? 6 : 2.8);
  }
  ctx.stroke();
  const echo = (cycle * 3) % 1;
  ctx.fillStyle = `rgba(65,119,245,${Math.sin(Math.PI * echo)})`;
  ctx.fillRect(echo * (range - 12), -1.4, 12, 2.8);
  ctx.strokeStyle = '#274eaf';
  ctx.strokeRect(range - 3, -3, 6, 6);
  const label = `RANGE / ${range.toFixed(1)} PX`;
  ctx.font = 'bold 13px Consolas, "Courier New", monospace';
  const labelX = range * .48, labelWidth = ctx.measureText(label).width + 15;
  ctx.fillStyle = '#e8f2faed';
  ctx.fillRect(labelX, -23, labelWidth, 19);
  ctx.fillStyle = '#3459bf';
  ctx.fillRect(labelX, -23, 2, 19);
  ctx.fillStyle = '#20385c';
  ctx.fillText(label, labelX + 7, -9);
  ctx.restore();

  ctx.save();
  ctx.translate(x, y);
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, 40 + beat * 3);
  halo.addColorStop(0, '#eeffff');
  halo.addColorStop(.12, '#acebff');
  halo.addColorStop(.25, '#68a6ffc9');
  halo.addColorStop(.53, '#4b85f65c');
  halo.addColorStop(1, '#4b85f600');
  ctx.fillStyle = halo;
  ctx.fillRect(-44, -44, 88, 88);
  ctx.rotate(-.28);
  for (let n = 0; n < 3; n++) {
    const age = (cycle + n / 3) % 1;
    const radius = 7 + 34 * age;
    ctx.globalAlpha = Math.min(1, age * 14) * (1 - age);
    ctx.lineWidth = 1.6 - age * .7;
    ctx.strokeStyle = '#3661bc';
    ctx.beginPath();
    ctx.ellipse(0, 0, radius, radius * .77, 0, 0, turn);
    ctx.stroke();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = '#b9f7ff';
    ctx.beginPath();
    ctx.ellipse(0, 0, radius, radius * .77, 0, 3.2, 4.9);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(0, 0, 3.1 + beat, 0, turn);
  ctx.fillStyle = '#f4ffff';
  ctx.fill();
  ctx.restore();
}
