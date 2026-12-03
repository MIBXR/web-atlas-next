import { drawBg } from './bg.js';
import { drawEclipse } from './eclipse.js';
import { drawColumn } from './column.js';
import { drawOrbits } from './orbits.js';
import { preparePose, updatePose, drawPose, palmPosition } from './pose.js';
import { drawPalm } from './palm.js';
import { drawTelemetry } from './telemetry.js';
import { chargeAt, waveAt, compositeWave, drawWavefront } from './wave.js';

const DURATION = 10.0;
const layers = [
  { id: 'wavefront', title: 'L7-波前 · 双源昼⇄夜物理波纹', desc: '脑后日蚀暗波（3.55s）与掌心光幕（8.85s）冲击前沿', tag: '代码', kind: 'code' },
  { id: 'telemetry', title: 'L7-遥测 · 右侧四段式观测窄栏与抬头', desc: '观测日志抬头、SEC.01–04 窄栏、慢转表盘与 Antimomi+ 签名', tag: '代码', kind: 'code' },
  { id: 'column', title: 'L6 · 右侧对称建筑竖柱与主题双环徽章', desc: '全高星尘字母柱、双环公转星轨与对称 ∞ 核心徽章', tag: '代码', kind: 'code' },
  { id: 'palmCore', title: 'L5 · 掌心焦点光核（夜→昼波源）与镜头炫光', desc: '掌心发光星核、水平炫光与 CONTACT 锁定角标', tag: '代码', kind: 'code' },
  { id: 'orbitsFront', title: 'L3-前 · 前景穿插闭合空间细轨', desc: '掠过斗篷、白裙与双腿前方的闭合三维星轨与微星芒', tag: '代码', kind: 'code' },
  { id: 'charLight', title: 'L4-光流 · 双态人物受光与轮廓光合成', desc: '沿可见人物的透明轮廓合成环境光，由双源波前切换昼夜受光', tag: '代码', kind: 'code' },
  { id: 'character', title: 'L4-位图 · 悬浮人物主体（微 Live2D）', desc: '原片人物透明分件：双腿各自沿髋、膝、踝转动，鞋底随脚刚性移动，发束和披风沿各自根部弯曲', tag: '位图+网格', kind: 'bitmap' },
  { id: 'orbitsBack', title: 'L3-后 · 后景闭合空间细轨与微星节点', desc: '环绕人物背后的高张力闭合椭圆星轨与定位线', tag: '代码', kind: 'code' },
  { id: 'eclipse', title: 'L2 · 主奇点日蚀光环（昼→夜波源）与刻度盘', desc: '人物脑后事件视界黑洞日冕与缓慢自转的星历分度盘', tag: '代码', kind: 'code' },
  { id: 'bg', title: 'L1 · 双态观测底场与疏朗测绘网格', desc: '昼态冷雪白与夜态深空暗场、极淡网格与星尘底纹', tag: '代码', kind: 'code' },
];
const layerState = {
  ...Object.fromEntries(layers.map(({ id }) => [id, true])),
  showMesh: false,
  checker: false,
};

const poster = document.querySelector('main');
const output = poster.querySelector('canvas').getContext('2d');
const other = document.createElement('canvas');
other.width = 1920;
other.height = 1080;
const incoming = other.getContext('2d');

function scene(ctx, night, phase, palm, charge) {
  ctx.clearRect(0, 0, 1920, 1080);
  if (layerState.bg) drawBg(ctx, night, phase);
  if (layerState.eclipse) drawEclipse(ctx, night, phase);
  if (layerState.column) drawColumn(ctx, night, phase);
  if (layerState.orbitsBack) drawOrbits(ctx, night, phase, false);
  if (characterReady && layerState.character) {
    drawPose(ctx, night, layerState.charLight);
  }
  if (layerState.orbitsFront) drawOrbits(ctx, night, phase, true);
  if (layerState.palmCore) drawPalm(ctx, night, phase, palm, charge);
  if (layerState.telemetry) drawTelemetry(ctx, night, phase);
}

function render(phase) {
  const seconds = phase * DURATION;
  const palm = palmPosition(phase);
  const charge = chargeAt(seconds);
  const wave = waveAt(seconds, palm);
  const night = seconds >= 4.5 && seconds < 9.65;
  if (characterReady && layerState.character) {
    updatePose(phase, layerState.showMesh);
  }
  scene(output, night, phase, palm, charge);
  if (wave) {
    scene(incoming, !night, phase, palm, charge);
    compositeWave(output, incoming, wave);
  }
  if (layerState.wavefront) drawWavefront(output, wave, palm, charge);
}

const preference = matchMedia('(prefers-reduced-motion: reduce)');
const time = new URLSearchParams(location.search).get('t');
const tickListeners = new Set();
let currentPhase = time === null ? 0 : (((Number(time) % DURATION) + DURATION) % DURATION) / DURATION;
let playing = time === null && !preference.matches;
let startTime = null;
let characterReady = false;
let rafId;

function notifyTick() {
  for (const fn of tickListeners) fn(currentPhase * DURATION);
}

function loop(now) {
  if (startTime === null) startTime = now - currentPhase * 10000;
  const elapsed = ((now - startTime) % 10000 + 10000) % 10000;
  currentPhase = elapsed / 10000;
  render(currentPhase);
  rafId = requestAnimationFrame(loop);
  notifyTick();
}

const inspector = {
  duration: DURATION,
  aspect: '16 / 9',
  hasMesh: true,
  assetNote: '7 层共 10 个绘制项。人物使用原片提取的透明分件，关闭「人物主体」可同时隐藏全部人物分件及其受光。星轨、日蚀、竖柱、遥测和双源波纹均由代码实时绘制。',
  layers,
  setState(patch) {
    Object.assign(layerState, patch);
    poster.classList.toggle('checker', layerState.checker && !layerState.bg);
    render(currentPhase);
  },
  getState: () => ({ ...layerState }),
  setPlaying(next) {
    if (playing === Boolean(next)) return;
    playing = Boolean(next);
    cancelAnimationFrame(rafId);
    if (playing && characterReady) {
      startTime = null;
      rafId = requestAnimationFrame(loop);
    }
  },
  isPlaying: () => playing,
  setTime(seconds) {
    currentPhase = Math.max(0, Math.min(DURATION, seconds)) / DURATION;
    startTime = null;
    render(currentPhase);
    notifyTick();
  },
  getTime: () => currentPhase * DURATION,
  onTick(fn) {
    tickListeners.add(fn);
    return () => tickListeners.delete(fn);
  },
};

window.__atlasInspector = inspector;
render(currentPhase);

AtlasMaterialLoading.run(preparePose(), () => {
  characterReady = true;
  render(currentPhase);
  if (playing) {
    startTime = null;
    rafId = requestAnimationFrame(loop);
  }
});

preference.addEventListener('change', () => {
  if (time !== null) return;
  inspector.setPlaying(!preference.matches);
  if (preference.matches) inspector.setTime(0);
});
