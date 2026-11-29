function glow(ctx, rx, ry, stops) {
  ctx.save();
  ctx.scale(rx, ry);
  const disc = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  for (const [offset, color] of stops) disc.addColorStop(offset, color);
  ctx.fillStyle = disc;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

export function drawPalm(ctx, night, phase, point, charge) {
  const pulse = .5 + .5 * Math.cos(4 * Math.PI * phase);
  ctx.save();
  ctx.translate(point.x, point.y);
  const haze = night ? .31 : .19;
  const radius = 115 + 6*pulse + 110*charge;
  glow(ctx, 345, 276, [[0,'rgba(171,188,247,.30)'], [.43,'rgba(111,132,214,.20)'], [1,'rgba(95,111,204,0)']]);
  ctx.globalAlpha = night ? .65 : .50;
  glow(ctx, radius*1.18, radius, [[0,'rgba(247,248,255,.93)'],
    [.18,'rgba(234,240,255,.76)'], [.48,'rgba(168,190,254,' + haze + ')'], [1,'rgba(85,112,245,0)']]);
  ctx.strokeStyle = night ? 'rgba(229,235,255,.39)' : 'rgba(255,255,255,.66)';
  ctx.lineWidth = .7;
  for (const r of [39,64]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, 2*Math.PI);
    ctx.stroke();
  }
  const ice = night ? '171,193,255' : '127,157,236';
  glow(ctx, 1450, 5+12*charge, [[0,'rgba(235,239,255,.82)'], [.1,'rgba(200,217,255,.44)'],
    [.38,'rgba('+ice+',.13)'], [1,'rgba('+ice+',0)']]);
  glow(ctx, 530+450*charge, 4+charge, [[0,'rgba(255,255,255,.63)'], [.28,'rgba(226,237,255,.52)'], [1,'rgba(212,227,255,0)']]);
  glow(ctx, 4+2*charge, 230, [[0,'#fff'], [.3,'rgba(247,249,255,.7)'], [1,'rgba(230,237,255,0)']]);
  glow(ctx, 43+charge*53, 45+charge*48, [[0,'rgba(255,255,255,.79)'], [.23,'rgba(255,255,255,.58)'],
    [.60,'rgba(244,247,255,.5)'], [1,'rgba(211,226,255,0)']]);
  ctx.fillStyle = 'rgba(254,254,255,.93)';
  ctx.fill(new Path2D('M0 -25 Q1 -2 4 -1 L30 0 Q2 1 1 4 L0 29 Q-1 2 -4 1 L-30 0 Q-1 -1 -1 -4Z'));
  ctx.restore();

  ctx.save();
  ctx.fillStyle = night ? '#2449d4' : '#3658d5';
  ctx.fillRect(95, 652, 56.5, 16.5);
  ctx.font = '10px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f1f5ff';
  ctx.fillText('LOCK', 123.3, 663.5);
  ctx.textAlign = 'left';
  ctx.font = '11.5px Consolas, monospace';
  ctx.fillStyle = night ? '#c8d6f6' : '#202c48';
  ctx.fillText('CONTACT // T-0.00s', 161, 665);
  ctx.strokeStyle = night ? '#3d61e5' : '#2f54d6';
  ctx.lineWidth = 1.6;
  ctx.stroke(new Path2D('M95.5 706V680.5H121.5 M308 680.5H334V706 M95.5 916V920.5H121.5'));
  ctx.restore();
}
