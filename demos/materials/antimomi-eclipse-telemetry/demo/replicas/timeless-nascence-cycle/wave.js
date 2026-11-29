import { ECLIPSE } from './eclipse.js';

const tau = 2 * Math.PI;
const glow = new OffscreenCanvas(960, 540).getContext('2d');

export function chargeAt(time) {
  if (time < 8.65 || time > 9.05) return 0;
  const peak = 8.99;
  const u = time < peak ? (time - 8.65) / (peak - 8.65) : (9.05 - time) / (9.05 - peak);
  return u * u * (3 - 2 * u);
}

const darkFront = [[3.55,185],[3.63,266],[3.70,388],[3.80,636],[3.90,875],
  [4.03,1147],[4.20,1424],[4.34,1629],[4.50,1828]];
const lightFront = [[8.85,0],[8.97,95],[9.0,220],[9.10,711],[9.20,1163],
  [9.30,1541],[9.42,1841],[9.65,2150]];

function frontRadius(time, keys) {
  const i = keys.findIndex((point,index) => index>0 && time<=point[0])-1;
  const start = keys[i], end = keys[i+1];
  const slope = n => {
    const a = keys[Math.max(0,n-1)], b=keys[Math.min(keys.length-1,n+1)];
    return (b[1]-a[1])/(b[0]-a[0]);
  };
  const dt = end[0]-start[0], t = (time-start[0])/dt, u = 1-t;
  return u*u*(1+2*t)*start[1] + t*t*(3-2*t)*end[1]
    + dt*t*u*(u*slope(i)-t*slope(i+1));
}

export function waveAt(time, palm) {
  if (time >= 3.55 && time < 4.5) {
    const u = (time - 3.55) / .95;
    const radius = frontRadius(time,darkFront);
    const path = new Path2D();
    const ripple = 1 - .45 * u;
    for (let i = 0; i <= 512; i++) {
      const a = tau * i / 512;
      const dr = 18 * Math.sin(3*a + .85*u) + 12 * Math.cos(6*a - 2*u)
        + 9 * Math.cos(10*a + u) + 5 * Math.sin(17*a - 3*u) + 2.5 * Math.sin(26*a + 2*u);
      const r = radius + dr * ripple;
      const x = ECLIPSE.x + r * Math.cos(a);
      const y = ECLIPSE.y + r * Math.sin(a);
      if (i) path.lineTo(x, y);
      else path.moveTo(x, y);
    }
    path.closePath();
    return { dark: true, path, u };
  }
  if (time >= 8.85 && time < 9.65) {
    const u = (time - 8.85) / .8;
    const radius = frontRadius(time,lightFront);
    return { dark: false, ...palm, radius, u };
  }
  return null;
}

function curtain(ctx, wave, width, stops) {
  const inner = Math.max(0, wave.radius - width);
  const outer = wave.radius + width;
  const gradient = ctx.createRadialGradient(wave.x, wave.y, inner, wave.x, wave.y, outer);
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1920, 1080);
}

export function compositeWave(ctx, incoming, wave) {
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  if (wave.dark) {
    ctx.globalAlpha = Math.min(1,wave.u*14);
    ctx.fillStyle = '#fff';
    ctx.fill(wave.path);
    ctx.clip(wave.path);
  } else {
    const mask = [[0,'#fff'], [.25,'rgba(255,255,255,.96)'], [.75,'rgba(255,255,255,.04)'], [1,'transparent']];
    curtain(ctx, wave, 50, mask);
    incoming.save();
    incoming.globalCompositeOperation = 'destination-in';
    curtain(incoming, wave, 50, mask);
    incoming.restore();
  }
  ctx.globalCompositeOperation = 'lighter';
  ctx.drawImage(incoming.canvas, 0, 0);
  ctx.restore();
}

export function drawWavefront(ctx, wave, palm, charge) {
  ctx.save();
  if (wave?.dark) {
    const outside = new Path2D(wave.path);
    outside.rect(0,0,1920,1080);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = 'rgba(39,50,91,' + .105*Math.sin(Math.PI*wave.u) + ')';
    ctx.fill(outside,'evenodd');
    ctx.globalCompositeOperation = 'source-over';
    glow.setTransform(.5,0,0,.5,0,0);
    glow.clearRect(0,0,1920,1080);
    glow.lineJoin = 'round';
    ctx.globalAlpha = Math.min(1, wave.u * 27) * (1 - .15 * wave.u);
    for (const [width, blur, color] of [
      [91,16,'rgba(44,67,173,.58)'], [56,7,'rgba(47,64,165,.87)'],
      [26,4,'rgba(64,96,209,.84)'], [12,2.7,'#8aa7ff'], [3.8,.75,'#fff'],
    ]) {
      glow.filter = 'blur(' + blur + 'px)';
      glow.lineWidth = width;
      glow.strokeStyle = color;
      glow.stroke(wave.path);
    }
    glow.filter = 'none';
    ctx.drawImage(glow.canvas,0,0,1920,1080);
  } else if (wave) {
    curtain(ctx, wave, 148, [[0,'transparent'], [.19,'rgba(198,214,255,.04)'],
      [.36,'rgba(215,228,255,.40)'], [.50,'rgba(246,249,255,.82)'],
      [.62,'rgba(195,209,255,.62)'], [.81,'rgba(103,137,255,.21)'], [1,'rgba(92,135,255,0)']]);
  }
  if (charge > 0) {
    ctx.fillStyle = 'rgba(223,234,255,' + .18 * charge ** 3 + ')';
    ctx.fillRect(0, 0, 1920, 1080);
    const flare = ctx.createRadialGradient(palm.x,palm.y,0,palm.x,palm.y,190 + 145*charge);
    flare.addColorStop(0, 'rgba(255,255,255,' + charge + ')');
    flare.addColorStop(.28, 'rgba(220,231,255,' + .64*charge + ')');
    flare.addColorStop(1, 'rgba(95,142,255,0)');
    ctx.fillStyle = flare;
    ctx.fillRect(palm.x-340, palm.y-340, 680, 680);
  }
  ctx.restore();
}
