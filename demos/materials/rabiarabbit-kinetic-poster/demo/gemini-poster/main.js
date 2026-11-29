const poster = document.getElementById('poster');
const fit = () => poster.style.setProperty('--scale', Math.min(innerWidth / 1920, innerHeight / 1080));
fit();
addEventListener('resize', fit);

const tau = 2 * Math.PI;
const paper = document.getElementById('paper').getContext('2d');
const back = document.getElementById('back').getContext('2d');
const front = document.getElementById('front').getContext('2d');
const starPath = new Path2D('M0 -1 C.07 -.21 .15 -.08 1 0 C.21 .06 .08 .17 0 1 C-.07 .23 -.16 .07 -1 0 C-.22 -.05 -.07 -.21 0 -1Z');

function star(ctx, x, y, width, height, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(width, height);
  ctx.fillStyle = color;
  ctx.fill(starPath);
  ctx.restore();
}

function ground(ctx) {
  let seed = 6723;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  ctx.fillStyle = '#090c18';
  ctx.fillRect(0, 0, 1920, 1080);
  for (const [x, y, r, color] of [
    [552, 498, 610, '#39346662'], [217, 621, 282, '#28436445'],
    [1074, 690, 548, '#302b5e5b'], [1427, 351, 367, '#21386562']
  ]) {
    const haze = ctx.createRadialGradient(x, y, 0, x, y, r);
    haze.addColorStop(0, color);
    haze.addColorStop(1, '#0c102000');
    ctx.fillStyle = haze;
    ctx.fillRect(x-r, y-r, 2*r, 2*r);
  }

  for (let i = 0; i < 90000; i++) {
    ctx.fillStyle = i % 3 ? 'rgba(185,194,230,.048)' : 'rgba(2,5,15,.24)';
    ctx.fillRect(random() * 1770, random() * 1080, 1, 1);
  }
  ctx.lineWidth = .65;
  for (let i = 0; i < 50; i++) {
    const n = 31.5 + i * 36;
    ctx.strokeStyle = i % 4 === 0 ? '#9eabc431' : '#99aec41a';
    ctx.beginPath();
    ctx.moveTo(n, 0); ctx.lineTo(n, 1080);
    ctx.moveTo(0, n); ctx.lineTo(1770, n);
    ctx.stroke();
  }
  for (let col = 0; col < 13; col++) {
    for (let row = 0; row < 8; row++) {
      const x = 31.5 + 144*col, y = 31.5 + 144*row;
      ctx.fillStyle = '#b4c1d245';
      ctx.fillRect(x-2, y, 4.5, .75);
      ctx.fillRect(x, y-2, .75, 4.5);
    }
  }

  // Halftone screens terminate on the slant of the registration marks.
  for (const [left, top, width, height] of [[67,230,168,120],[990,193,199,51],[1230,830,335,76],[65,789,132,86]]) {
    ctx.fillStyle = '#a4b5d0';
    for (let y = 0; y < height; y += 6) {
      for (let x = 0; x < width; x += 6) {
        const edge = (width-x-y*.43)/width;
        if (edge <= 0) continue;
        ctx.globalAlpha = .16 + .22 * edge;
        ctx.beginPath();
        ctx.arc(left+x, top+y, .35 + .78*edge, 0, tau);
        ctx.fill();
      }
    }
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 620; i++) {
    const x = 45 + random()*1680, y = 33 + random()*1012;
    const size = .3 + random()**3*1.4;
    ctx.fillStyle = i % 7 ? '#dce9ff' : '#f5d8b0';
    ctx.globalAlpha = .17 + .63 * random();
    ctx.fillRect(x, y, size, size);
    if (i % 39 === 0) star(ctx, x, y, 2.3*size, 3.4*size, '#ced9fa');
  }
  ctx.globalAlpha = 1;

  ctx.lineWidth = .75;
  ctx.strokeStyle = '#aab7cd75';
  ctx.strokeRect(31.5, 31.5, 1706, 1017);
  ctx.font = '11px Consolas, monospace';
  ctx.fillStyle = '#b5c1d5';
  for (let i=0; i<=6; i++) {
    const x=49+i*276;
    ctx.fillText(String(i).padStart(2,'0'),x,21);
    ctx.fillStyle = '#8591a7';
    ctx.fillRect(x+24, 16, 61, .8);
    for (let j=0; j<7; j++) ctx.fillRect(x+96+j*6, 14, 1, j%3 ? 3 : 6);
    ctx.fillStyle = '#b5c1d5';
  }
  ctx.strokeStyle = '#94a3be';
  for (let i=0; i<79; i++) {
    const y=61.5+i*12.2;
    const w=i%9===0 ? 9 : i%3===0 ? 5 : 2;
    ctx.fillRect(24-w, y, w, .85);
  }
  for (const y of [200,402,675,863]) {
    ctx.fillStyle = '#cad4e6';
    ctx.fillRect(41,y-6,1,12);
    ctx.fillRect(36,y-.5,11,1);
  }

  // A small coordinate rose printed in the margin.
  ctx.save();
  ctx.translate(76, 527);
  ctx.strokeStyle = '#afbdd2ac';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0,0,19,0,tau);
  ctx.moveTo(-26,0); ctx.lineTo(26,0); ctx.moveTo(0,-26); ctx.lineTo(0,26);
  ctx.stroke();
  star(ctx, 0, 0, 9, 12, '#dce7f4');
  ctx.restore();
  ctx.fillStyle = '#b8c7de';
  for (let i=0; i<4; i++) {
    const y=455+i*11;
    ctx.beginPath();
    ctx.moveTo(69,y); ctx.lineTo(76,y+4); ctx.lineTo(83,y);
    ctx.lineTo(76,y+7); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#9caac3';
  for (let i=0; i<26; i++) ctx.fillRect(64,578+i*2.6,i%4===0 ? 18 : 11,.8);

  ctx.lineWidth = 1;
  ctx.strokeStyle = '#8593af8a';
  ctx.beginPath();
  ctx.moveTo(44,1060.5); ctx.lineTo(548,1060.5); ctx.lineTo(553,1056.5); ctx.lineTo(832,1056.5);
  ctx.moveTo(1191,1059.5); ctx.lineTo(1725,1059.5);
  ctx.stroke();
  for (let i=0; i<12; i++) ctx.fillRect(910+i*6,1057,i%3===0 ? 3 : 1,6);
}

function targeting(ctx, orb) {
  const dx = 1475 - orb.x, dy = 340 - orb.y;
  const angle = Math.atan2(dy, dx), length = Math.hypot(dx, dy);
  ctx.save();
  ctx.translate(orb.x, orb.y);
  ctx.rotate(angle);
  ctx.strokeStyle = '#a9eff5b5';
  ctx.lineWidth = .9;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(length, 0); ctx.stroke();
  const labelAt = (941-orb.x) / Math.cos(angle);
  ctx.fillStyle = '#0b1022e8';
  ctx.fillRect(labelAt-5,-24,315,22);
  ctx.fillStyle = '#bce6ef';
  ctx.font = 'bold 14px Consolas, "Courier New", monospace';
  ctx.fillText('VEC_LOCK [10M_CTX] -> [99.7% RECALL]', labelAt, -8);
  ctx.fillStyle = '#9edee5';
  for (const n of [labelAt-10, labelAt+309, length-199]) {
    ctx.fillRect(n, -3, 1, 6);
    ctx.fillRect(n+3,-1,1,2);
  }
  ctx.restore();
}

function handStar(ctx, orb, phase) {
  const pulse = .5 + .5*Math.sin(phase);
  const x = orb.x, y = orb.y;
  const glow = ctx.createRadialGradient(x,y,0,x,y,66+pulse*12);
  glow.addColorStop(0,'#fffade');
  glow.addColorStop(.055,'#fff1b9f0');
  glow.addColorStop(.14,'#ffce8caa');
  glow.addColorStop(.34,'#cfad7945');
  glow.addColorStop(.58,'#6fa3bf20');
  glow.addColorStop(1,'#648eba00');
  ctx.fillStyle = glow;
  ctx.fillRect(x-80,y-80,160,160);
  ctx.save();
  ctx.translate(x,y);
  const shell = ctx.createRadialGradient(-3,-4,1,0,0,13);
  shell.addColorStop(0,'#fffcef');
  shell.addColorStop(.47,'#ffdf9d');
  shell.addColorStop(.76,'#c8ecf9d9');
  shell.addColorStop(1,'#82c5e84a');
  ctx.fillStyle = shell;
  ctx.beginPath();
  ctx.arc(0,0,13,0,tau);
  ctx.fill();
  ctx.strokeStyle = '#fce5b7a8';
  ctx.lineWidth = .85;
  for (let i=0; i<3; i++) {
    const angle=i*tau/3+phase;
    ctx.beginPath();
    ctx.arc(0,0,23+pulse,angle,angle+1.02);
    ctx.stroke();
  }
  ctx.rotate(-.22);
  star(ctx,0,0,25+4*pulse,30+4*pulse,'#ffe9b9');
  star(ctx,0,0,18,26,'#ffffef');
  ctx.rotate(1.05);
  star(ctx,0,0,12,16,'#cbf8fff0');
  ctx.restore();
}

ground(paper);
const duration = 6;
const cycle = duration * 1000;
const still = matchMedia('(prefers-reduced-motion: reduce)');
const pinned = new URLSearchParams(location.search).get('t');
const layers = [
  { id: 'archive', title: '09 · 前景档案目录卡', desc: 'DEEPMIND // FOUR PILLARS 六行索引卡', tag: 'DOM', kind: 'code' },
  { id: 'handStar', title: '08 · 手部星核与矢量锁定线', desc: '掌心星芒光球与直连事件视界瞄准线', tag: '代码', kind: 'code' },
  { id: 'ribbonFront', title: '07 · 前景穿插虹彩丝带', desc: '掠过人物身前的程序化流体光带', tag: '代码', kind: 'code' },
  { id: 'apparatus', title: '06 · 事件视界与右侧星海遥测栏', desc: '右上 10M 上下文星环与右侧星海刻度栏', tag: '代码', kind: 'code' },
  { id: 'character', title: '05 · 悬浮人物主体（微 Live2D）', desc: '单张透明全身立绘 + 实时网格柔摆变形', tag: '位图+网格', kind: 'bitmap' },
  { id: 'ribbonBack', title: '04 · 后景电光紫蓝 ∞ 线框环带', desc: '人物背后环绕的实体转线框空间结构', tag: '代码', kind: 'code' },
  { id: 'tapes', title: '03 · 编号 04 与反白条码切条', desc: '高位反白信息条幅、条码块与对位准星', tag: 'SVG', kind: 'code' },
  { id: 'type', title: '02 · 边缘巨型镂空展示大字', desc: 'MULTIMODAL / HORIZON 银灰描边大字', tag: 'SVG', kind: 'code' },
  { id: 'paper', title: '01 · 午夜深空蓝图底纸与网格', desc: '深空靛银底场、工程细格与星尘底纹', tag: '代码', kind: 'code' },
];
const state = { ...Object.fromEntries(layers.map(({ id }) => [id, true])), showMesh: false, checker: false };
const decorations = poster.querySelectorAll('[data-layer]');
const listeners = new Set();
let currentTime = ((Number(pinned) % duration) + duration) % duration;
let playing = pinned === null && !still.matches;
let startTime, requestId, renderCharacter;

function draw() {
  const phase = tau * (currentTime % duration) / duration;
  back.clearRect(0, 0, 1920, 1080);
  front.clearRect(0, 0, 1920, 1080);
  const palm = renderCharacter?.(phase, state);
  const orb = state.handStar ? palm : undefined;
  if (state.ribbonBack) drawRibbon(back, phase, false);
  if (orb) targeting(back, orb);
  if (state.ribbonFront) drawRibbon(front, phase, true);
  drawApparatus(front, phase, state.apparatus, orb);
  if (orb) handStar(front, orb, phase);
  for (const listener of listeners) listener(currentTime);
}

function animate(now) {
  const currentPhase = currentTime / duration;
  startTime ??= now - currentPhase * cycle;
  currentTime = Math.max(0, now - startTime) % cycle / 1000;
  requestId = requestAnimationFrame(animate);
  draw();
}

const inspector = window.__atlasInspector = {
  duration,
  aspect: '16 / 9',
  hasMesh: true,
  assetNote: '仅 1 张悬浮人物透明立绘，其余 8 层均由 Canvas / SVG 纯代码实时绘制。',
  layers,
  setState(patch) {
    Object.assign(state, patch);
    for (const element of decorations) {
      element.style.display = state[element.dataset.layer] ? '' : 'none';
    }
    poster.classList.toggle('checker', state.checker && !state.paper);
    draw();
  },
  getState() {
    return { ...state };
  },
  setPlaying(next) {
    if (playing === next) return;
    playing = next;
    startTime = undefined;
    if (playing && renderCharacter) requestId = requestAnimationFrame(animate);
    else cancelAnimationFrame(requestId);
  },
  isPlaying() {
    return playing;
  },
  setTime(seconds) {
    currentTime = Math.min(duration, Math.max(0, seconds));
    startTime = undefined;
    draw();
  },
  getTime() {
    return currentTime;
  },
  onTick(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
};

if (pinned === null) {
  still.addEventListener('change', () => {
    inspector.setPlaying(!still.matches);
    if (still.matches) inspector.setTime(0);
  });
}
initCharacter(document.getElementById('character'), front).then(render => {
  renderCharacter = render;
  if (playing) requestId = requestAnimationFrame(animate);
  draw();
  poster.dataset.ready = 'true';
});
