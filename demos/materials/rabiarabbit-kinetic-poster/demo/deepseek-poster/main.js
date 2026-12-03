const poster = document.querySelector('#poster');
const duration = 6;
const tau = 2 * Math.PI;
const fit = () => poster.style.setProperty('--fit', Math.min(innerWidth / 1920, innerHeight / 1080));
fit();
addEventListener('resize', fit);

const back = poster.querySelector('#ribbon-back').getContext('2d');
const front = poster.querySelector('#ribbon-front').getContext('2d');
const figure = poster.querySelector('#figure');
const apparatus = poster.querySelector('#apparatus').getContext('2d');
const light = poster.querySelector('#light').getContext('2d');
const chart = poster.querySelector('.blueprint');
const sample = abyssalCurrent.bounds;
const backdropCanvas = document.createElement('canvas');
backdropCanvas.width = sample.width;
backdropCanvas.height = sample.height;
const backdrop = backdropCanvas.getContext('2d');
const chartCrop = backdropCanvas.cloneNode();
let chartCaptured = false;

function captureCurrentBackdrop() {
  const {x,y,width,height} = sample;
  backdrop.clearRect(0, 0, width, height);
  if (state.blueprint && chart.complete && chart.naturalWidth) {
    if (!chartCaptured) {
      chartCrop.getContext('2d').drawImage(chart, x,y,width,height, 0,0,width,height);
      chartCaptured = true;
    }
    backdrop.drawImage(chartCrop, 0, 0);
  }
  if (state.ribbonBack) backdrop.drawImage(back.canvas, -x, -y);
  if (state.character) backdrop.drawImage(figure, -x, -y);
}
const layers = [
  { id: 'archive', title: 'L6 · 前景档案目录卡与状态标条', desc: 'DEEPSEEK // OPEN WEEK 目录卡与声呐标条', tag: 'DOM', kind: 'code' },
  { id: 'light', title: 'L4-光源 · 掌心深海声呐脉冲与测距线', desc: '蓝白声波从左掌扩散，照亮手指和袖口。测距读数随手臂更新。', tag: '代码', kind: 'code' },
  { id: 'apparatus', title: 'L5 · 深海声呐雷达与右侧潜深栏', desc: 'MLA 声呐扫描舱、潜深压力尺与 MoE 负载柱', tag: '代码', kind: 'code' },
  { id: 'ribbonFront', title: 'L3-前 · 前景穿插透明水雾丝带', desc: '裙褶和海图随水面折射，冰白层流与微气泡沿前景回弯漂移。', tag: '代码', kind: 'code' },
  { id: 'character', title: 'L4-人物 · 水下悬浮鲸鱼女仆', desc: 'See-through 拆层与 rig-c 骨骼驱动六秒悬浮。网格显示当前姿态的骨骼、关节和加权三角形。', tag: '骨骼+网格', kind: 'bitmap' },
  { id: 'ribbonBack', title: 'L3-后 · 后景饱满蓝白建筑线框条带', desc: '双列桁架绕过后发与雷达，稀疏光包沿两侧轨道相向运行。', tag: '代码', kind: 'code' },
  { id: 'cuts', title: 'L2-切条 · 纯黑节奏切条与版次 05', desc: '上下高对比黑条切穿块与空心编号 05', tag: 'SVG', kind: 'code' },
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
  const sections = (state.ribbonBack || state.ribbonFront) && abyssalCurrent.frame(phase);
  if (state.ribbonBack) abyssalCurrent.drawDucts(back, sections, phase);
  const palm = drawFigure(currentTime, state.showMesh, state.character);
  if (state.ribbonFront) {
    captureCurrentBackdrop();
    abyssalCurrent.drawWater(front, sections, phase, backdropCanvas);
  }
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
  assetNote: '9 个绘制项。悬浮人物使用一张拆层图集，掌心声呐跟随左手，另外 7 项由代码绘制。',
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
AtlasMaterialLoading.run(Promise.all([
  import('./rig/character.js').then(({ createFigure }) => createFigure(figure)),
  AtlasMaterialLoading.image(chart),
]), ([draw]) => {
  drawFigure = draw;
  if (playing) request = requestAnimationFrame(tick);
  render();
});
