const poster = document.querySelector('#poster');
const duration = 6;
const tau = 2 * Math.PI;
const fit = () => poster.style.setProperty('--fit', Math.min(innerWidth / 1920, innerHeight / 1080));
fit();
addEventListener('resize', fit);

const soundings = poster.querySelector('#soundings');
for (const [shape, x, y, rotation, spread, levels] of [
  ['shelf', 137, 406, -18, 1.22, 6],
  ['trench', 1142, 840, -10, 1.09, 7],
  ['shelf', 1459, -68, -24, 1.26, 5]
]) {
  for (let level = 0; level < levels; level++) {
    const depth = .66 * level / (levels - 1);
    const scale = spread * (1 - depth);
    const contour = document.createElementNS(soundings.namespaceURI, 'use');
    contour.setAttribute('href', '#' + shape);
    contour.setAttribute('transform', `translate(${x + 86 * depth} ${y - 34 * depth})
      rotate(${rotation + 7 * depth}) scale(${scale} ${scale * (1 - .16 * depth)})`);
    contour.setAttribute('stroke-width', .75 / scale);
    soundings.append(contour);
  }
}

const back = poster.querySelector('#ribbon-back').getContext('2d');
const front = poster.querySelector('#ribbon-front').getContext('2d');
const figure = poster.querySelector('#figure');
const apparatus = poster.querySelector('#apparatus').getContext('2d');
const light = poster.querySelector('#light').getContext('2d');
const layers = [
  { id: 'archive', title: 'L6 · 前景档案目录卡与状态标条', desc: 'DEEPSEEK // OPEN WEEK 目录卡与声呐标条', tag: 'DOM', kind: 'code' },
  { id: 'light', title: 'L4-光源 · 掌心深海声呐脉冲与测距线', desc: '扩散声波涟漪核、近侧受光与深度测距线', tag: '代码', kind: 'code' },
  { id: 'apparatus', title: 'L5 · 深海声呐雷达与右侧潜深栏', desc: 'MLA 声呐扫描舱、潜深压力尺与 MoE 负载柱', tag: '代码', kind: 'code' },
  { id: 'ribbonFront', title: 'L3-前 · 前景穿插透明水雾丝带', desc: '掠过裙摆身前的半透明蓝白水雾光带与微粒', tag: '代码', kind: 'code' },
  { id: 'character', title: 'L4-位图 · 悬浮人物主体（微 Live2D）', desc: '单张透明鲸鱼女仆立绘 + 实时网格柔摆', tag: '位图+网格', kind: 'bitmap' },
  { id: 'ribbonBack', title: 'L3-后 · 后景饱满蓝白建筑线框条带', desc: '与水雾丝带无缝闭合的多轨电光蓝线框与脉冲', tag: '代码', kind: 'code' },
  { id: 'cuts', title: 'L2-切条 · 纯黑节奏切条与版次 05', desc: '上下高对比黑条切穿块与空心编号 05', tag: 'DOM', kind: 'code' },
  { id: 'type', title: 'L2-大字 · 边缘巨型镂空展示大字', desc: 'ABYSSAL / OPEN WEEK 顶天立地空心字', tag: 'SVG', kind: 'code' },
  { id: 'blueprint', title: 'L1 · 深海等深线测绘海图底场', desc: '冷海盐等深曲线、测深标尺与局部半调网点', tag: 'SVG', kind: 'code' }
];
const state = { ...Object.fromEntries(layers.map(({ id }) => [id, true])), showMesh: false, checker: false };
const layerElements = {
  archive: poster.querySelectorAll('.index-card, .core-label'),
  light: [light.canvas],
  apparatus: [apparatus.canvas],
  ribbonFront: [front.canvas],
  character: [figure],
  ribbonBack: [back.canvas],
  cuts: poster.querySelectorAll('.cut, .edition'),
  type: poster.querySelectorAll('.lettering'),
  blueprint: poster.querySelectorAll('.blueprint')
};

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
  const phase = (currentTime % duration) * tau / duration;
  for (const ctx of [back, front, light]) ctx.clearRect(0, 0, 1920, 1080);
  if (state.ribbonBack || state.ribbonFront) drawRibbon(back, front, phase);
  const palm = drawFigure(phase, state.showMesh, state.character);
  drawApparatus(apparatus, phase, state.apparatus);
  if (state.light) drawSonarLight(light, palm, phase, state.character);
  for (const fn of ticks) fn(currentTime);
}

function tick(now) {
  startTime ??= now - currentTime * 1000;
  currentTime = ((now - startTime) / 1000) % duration;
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
  assetNote: '按 6 层结构细拆 9 个绘制项；仅 1 张悬浮人物透明立绘，其余 8 项纯代码实时绘制。',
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
  drawFigure = createFigure(figure, image);
  if (playing) request = requestAnimationFrame(tick);
  render();
};
image.src = 'assets/deepseek-float.png';
