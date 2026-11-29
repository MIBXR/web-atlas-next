const poster = document.querySelector('#poster');
const fit = () => poster.style.setProperty('--fit', Math.min(innerWidth / 1920, innerHeight / 1080));
fit();
addEventListener('resize', fit);

const svgNS = 'http://www.w3.org/2000/svg';
const registers = document.querySelector('#registers');
for (const [x, y, id] of [
  [26, 18, 'target'], [1744, 18, 'cross'], [26, 1062, 'cross'], [1744, 1062, 'target'],
  [69, 195, 'cross'], [67, 396, 'target'], [67, 852, 'cross'], [1743, 340, 'cross'],
  [1743, 698, 'target'], [1743, 893, 'cross'], [1174, 179, 'cross'], [1243, 850, 'cross'],
  [359, 855, 'cross'], [765, 212, 'cross']
]) {
  const mark = document.createElementNS(svgNS, 'use');
  mark.setAttribute('href', '#' + id);
  mark.setAttribute('x', x);
  mark.setAttribute('y', y);
  registers.append(mark);
}
const soundings = document.querySelector('#soundings');
for (let i = 0; i < 10; i++) {
  const curve = document.createElementNS(svgNS, 'path');
  const d = i * 7.2;
  curve.setAttribute('d', `M27 ${385 + d} C108 ${347+d}, 158 ${269+d}, 229 ${265+d}
    S326 ${239+d}, 357 ${212+d}
    M1253 ${822+d*.43} C1343 ${787+d*.7}, 1383 ${842+d*.86}, 1450 ${820+d*.75}
    S1591 ${763+d*.68}, 1676 ${811+d*.72} Q1713 ${827+d*.69}, 1743 ${819+d*.75}`);
  soundings.append(curve);
}

const back = document.querySelector('#ribbon-back').getContext('2d');
const front = document.querySelector('#ribbon-front').getContext('2d');
const apparatus = document.querySelector('#apparatus').getContext('2d');
const light = document.querySelector('#light').getContext('2d');
const vectorLabel = document.querySelector('.vector-label');
const tau = 2 * Math.PI;
const duration = 6;
const layers = [
  { id: 'archive', title: '09 · 前景档案目录卡与状态标条', desc: 'DEEPSEEK // OPEN WEEK 目录卡与技术标条', tag: 'DOM', kind: 'code' },
  { id: 'light', title: '08 · 掌心星芒与指尖耀光', desc: '动态星核光球与实时追踪指尖耀光', tag: '代码', kind: 'code' },
  { id: 'apparatus', title: '07 · MLA 核心视界与右侧遥测栏', desc: '右上多轨核心视界、鲸鱼盾徽与遥测栏', tag: '代码', kind: 'code' },
  { id: 'ribbonFront', title: '06 · 前景穿插珠光水雾丝带', desc: '掠过裙摆身前的半透明流体丝带', tag: '代码', kind: 'code' },
  { id: 'character', title: '05 · 悬浮人物主体（微 Live2D）', desc: '单张透明鲸鱼女仆立绘 + 实时网格柔摆', tag: '位图+网格', kind: 'bitmap' },
  { id: 'ribbonBack', title: '04 · 后景海蓝金 ∞ 线框环带', desc: '人物后侧实体转海蓝金建筑线框闭环', tag: '代码', kind: 'code' },
  { id: 'cuts', title: '03 · 纯黑节奏切条与版次 05', desc: '上下高对比黑条切穿块与空心编号 05', tag: 'DOM', kind: 'code' },
  { id: 'type', title: '02 · 边缘巨型镂空展示大字', desc: 'DEEPSEEK / OPEN WEEK 顶天立地空心字', tag: 'SVG', kind: 'code' },
  { id: 'blueprint', title: '01 · 海盐蓝图底纸与半调网点', desc: '冷调工程细格、测深弧线与边角半调网点', tag: 'SVG', kind: 'code' }
];
const state = { ...Object.fromEntries(layers.map(({ id }) => [id, true])), showMesh: false, checker: false };
const layerElements = {
  archive: poster.querySelectorAll('.index-card, .vector-label, .core-label, .rail-label'),
  ribbonFront: [front.canvas],
  ribbonBack: [back.canvas],
  cuts: poster.querySelectorAll('.cut, .edition'),
  type: poster.querySelectorAll('.lettering'),
  blueprint: poster.querySelectorAll('.blueprint')
};

function lightPool(x, y, radius, stops) {
  const gradient = light.createRadialGradient(x, y, 0, x, y, radius);
  for (const [position, color] of stops) gradient.addColorStop(position, color);
  light.fillStyle = gradient;
  light.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
}

function flare(x, y, w, h, color) {
  light.fillStyle = color;
  light.beginPath();
  light.moveTo(x-w, y);
  light.bezierCurveTo(x-2,y-1,x-1,y-2,x,y-h);
  light.bezierCurveTo(x+1,y-2,x+2,y-1,x+w,y);
  light.bezierCurveTo(x+2,y+1,x+1,y+2,x,y+h);
  light.bezierCurveTo(x-1,y+2,x-2,y+1,x-w,y);
  light.fill();
}

function drawLight({x, y}, phase) {
  const dx = 1490 - x, dy = 366 - y, angle = Math.atan2(dy, dx);
  vectorLabel.style.transform = `translate(${x+dx*.135}px,${y+dy*.135-22}px) rotate(${angle}rad)`;
  light.clearRect(0, 0, 1920, 1080);
  if (!state.light) return;
  const pulse = .5 + .5 * Math.sin(phase);
  light.save();
  light.translate(x, y);
  light.rotate(angle);
  const distance = Math.hypot(dx, dy);
  light.beginPath();
  light.moveTo(0, 0);
  light.lineTo(distance, 0);
  light.lineWidth = 1;
  light.strokeStyle = '#0e8094c9';
  light.stroke();
  light.strokeStyle = '#a97945';
  for (const s of [.10,.11,.86,.87]) {
    const sx = s * distance;
    light.beginPath();
    light.moveTo(sx-2.5,3.5);
    light.lineTo(sx+2.5,-3.5);
    light.stroke();
  }
  light.restore();

  light.save();
  light.translate(x, y);
  light.globalCompositeOperation = 'screen';
  lightPool(-18, 46, 70, [[0,'#bcfaff70'],[.35,'#7beeff38'],[1,'#94f6ff00']]);
  light.restore();
  lightPool(x,y,57+6*pulse,[[0,'#edfffe'],[.19,'#a5ffff'],[.31,'#71dfeccd'],[.56,'#5bc4cf49'],[1,'#a6e0e300']]);
  light.save();
  light.translate(x,y);
  light.rotate(-.31);
  for (let i=0;i<3;i++) {
    const shift = i*.9 + phase;
    light.beginPath();
    light.ellipse(0,0,27+i*3+pulse*1.8,15+i*4,.09*i,shift,shift+Math.PI*(1.2+i*.12));
    light.strokeStyle = ['#168fa5','#ae8045','#72c9d0'][i];
    light.lineWidth = i===1 ? 1.5 : .8;
    light.stroke();
  }
  const orb = light.createRadialGradient(-4,-6,1,1,1,17);
  orb.addColorStop(0,'#ffffff');
  orb.addColorStop(.22,'#ffffd1');
  orb.addColorStop(.43,'#f4d596');
  orb.addColorStop(.57,'#ad9867');
  orb.addColorStop(.72,'#43ced0');
  orb.addColorStop(.9,'#097b93');
  orb.addColorStop(1,'#a4f7f3');
  light.fillStyle = orb;
  light.beginPath();
  light.arc(0,0,17,0,tau);
  light.fill();
  light.lineWidth = .75;
  light.strokeStyle = '#4e9f9c';
  light.stroke();
  light.rotate(.31);
  flare(-4,-5,30+pulse*5,31+pulse*4,'#fffad6');
  flare(-4,-5,8,12,'#fff');
  flare(24,12,4,6,'#c6a16b');
  light.restore();
}

const fixedTime = new URLSearchParams(location.search).get('t');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const ticks = new Set();
let playing = fixedTime === null && !reduce.matches;
let currentTime = Math.max(0, Number(fixedTime) % duration || 0);
let startTime;
let request;
let drawFigure;

function render() {
  if (!drawFigure) return;
  const phase = currentTime * tau / duration;
  for (const ctx of [back, front]) ctx.clearRect(0, 0, 1920, 1080);
  if (state.ribbonBack || state.ribbonFront) drawRibbon(back, front, phase);
  const orb = drawFigure(phase, state.showMesh, state.character);
  drawApparatus(apparatus, phase, state.apparatus);
  drawLight(orb, phase);
  for (const fn of ticks) fn(currentTime);
}

function tick(now) {
  const currentPhase = currentTime / duration;
  startTime ??= now - currentPhase * 6000;
  currentTime = Math.max(0, now - startTime) % 6000 / 1000;
  request = requestAnimationFrame(tick);
  render();
}

function setPlaying(value) {
  if (playing === value) return;
  playing = value;
  if (playing && drawFigure) {
    startTime = undefined;
    request = requestAnimationFrame(tick);
  } else {
    cancelAnimationFrame(request);
  }
}

window.__atlasInspector = {
  duration,
  aspect: '16 / 9',
  hasMesh: true,
  assetNote: '仅 1 张悬浮人物透明立绘，其余 8 层均由 Canvas / SVG 纯代码实时绘制。',
  layers,
  setState(patch) {
    Object.assign(state, patch);
    for (const [id, elements] of Object.entries(layerElements)) {
      for (const element of elements) element.classList.toggle('layer-hidden', !state[id]);
    }
    poster.classList.toggle('checker', state.checker && !state.blueprint);
    render();
  },
  getState: () => ({ ...state }),
  setPlaying,
  isPlaying: () => playing,
  setTime(seconds) {
    currentTime = Math.max(0, Math.min(duration, seconds));
    startTime = undefined;
    render();
  },
  getTime: () => currentTime,
  onTick(fn) {
    ticks.add(fn);
    return () => ticks.delete(fn);
  }
};

if (fixedTime === null) reduce.addEventListener('change', () => setPlaying(!reduce.matches));
const image = new Image();
image.onload = () => {
  drawFigure = createFigure(document.querySelector('#figure'), image);
  if (playing) request = requestAnimationFrame(tick);
  render();
};
image.src = 'assets/deepseek-float.png';
