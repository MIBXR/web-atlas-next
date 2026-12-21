import { paper, slab, wingLabel } from './draw.js';
import { chartPaper, animateCharts } from './charts.js';
import { drapery, pose, rig } from './figure.js';
import { web, sky, windows } from './web.js';
import { plates } from './engraving.js';

const layers = [
  {
    id: 'typography',
    title: 'L8 · 前景主标题、微注与底栏公式',
    desc: '独立于人物的镂空大字、主标题、底部公式、微注与前景阴影',
  },
  {
    id: 'woodcut',
    title: 'L7-反白 · 发间深底反白版画窗',
    desc: '由人物纹理轮廓、明度、透明度与反白排线生成，与人物共用网格坐标',
  },
  {
    id: 'silverpoint',
    title: 'L7-银针 · 发间浅底银针版画窗',
    desc: '由人物纹理轮廓、明度、透明度与排线生成，与人物共用网格坐标',
  },
  {
    id: 'charts',
    title: 'L7-图表 · 跨界数理图版与曲线（FIG. 01–03）',
    desc: '左上椭圆曲线与旋转格架、左下逐点流程与曲线、右方六瓣鞍点',
  },
  { id: 'tensorWeb', title: 'L6 · 双手指间青白张量光网', desc: '自指间展开并汇向暗板左缘的青白张量连线与光点' },
  { id: 'lighting', title: 'L5 · 单侧奇点主光源与背光阴影', desc: '指间冷青光网照亮近侧轮廓并与暗侧形成明暗过渡' },
  {
    id: 'character',
    title: 'L4 · 透明人物立绘（GPT 娘）',
    desc: '独立透明全彩人物位图 character.png，含关节网格驱动与眨眼动态',
  },
  { id: 'slab', title: 'L2/3 · 倾斜撕边暗板与天球星盘', desc: '深墨撕边暗板、暗底水印、右上圆盘与居中分度大环' },
  { id: 'paper', title: 'L1 · 浅色美术纸底与工程网格', desc: '冷雪白纸纹、细密工程网格与左上金属色标条' },
];

const assetNote =
  '9 个开关由 1 张独立透明全彩人物位图（character.png）与 8 项实时代码绘制构成，明暗双版画从同一人物纹理生成并与人物共用网格坐标。';

const duration = 6;
const ground = document.querySelector('#paper').getContext('2d');
const motion = document.querySelector('#motion').getContext('2d');
const figure = document.querySelector('#figure');
const type = document.querySelector('#type');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const fixed = new URLSearchParams(location.search).get('t');
const callbacks = new Set();
const state = { checker: false, showMesh: false };
for (const layer of layers) {
  layer.kind = layer.id === 'character' ? 'bitmap' : 'code';
  state[layer.id] = true;
}

let drawFigure;
let playing = fixed === null && !reduced.matches;
let time = Math.min(duration, Math.max(0, Number(fixed) || 0));
let frame, start;

function print() {
  document.documentElement.classList.toggle('checker', state.checker && !state.paper);
  type.style.display = state.typography ? '' : 'none';
  ground.clearRect(0, 0, 2816, 1024);
  if (state.paper) paper(ground);
  if (state.slab) slab(ground);
  if (state.charts) chartPaper(ground);
  if (state.character && state.lighting) drapery(ground);
}

function render() {
  if (!drawFigure) return;
  const t = time % duration,
    move = pose(t);
  motion.clearRect(0, 0, 2816, 1024);
  drawFigure(t, move, state);
  if (state.slab) {
    wingLabel(motion);
    sky(motion, t);
  }
  if (state.charts) animateCharts(motion, t);
  if (state.tensorWeb) web(motion, t, move);
  if (state.silverpoint) motion.clearRect(...plates.silverpoint);
  if (state.woodcut) motion.clearRect(...plates.woodcut);
  windows(motion, t, state);
}

function tick(now) {
  start ??= now - time * 1000;
  time = ((now - start) / 1000) % duration;
  render();
  frame = requestAnimationFrame(tick);
  for (const callback of callbacks) callback(time);
}

function setPlaying(value) {
  playing = value;
  cancelAnimationFrame(frame);
  start = null;
  if (playing && drawFigure) frame = requestAnimationFrame(tick);
}

window.__atlasInspector = {
  hasMesh: true,
  layers,
  assetNote,
  duration,
  aspect: '2816 / 1024',
  getState: () => ({ ...state }),
  setState(patch) {
    const redrawPaper = ['checker', 'typography', 'slab', 'charts', 'paper', 'character', 'lighting'].some(
      (key) => key in patch && patch[key] !== state[key],
    );
    Object.assign(state, patch);
    if (redrawPaper) print();
    render();
  },
  getTime: () => time,
  setTime(seconds) {
    time = Math.max(0, Math.min(duration, seconds));
    start = null;
    render();
  },
  isPlaying: () => playing,
  setPlaying,
  onTick(fn) {
    callbacks.add(fn);
    return () => callbacks.delete(fn);
  },
};

reduced.addEventListener('change', () => {
  if (fixed === null) setPlaying(!reduced.matches);
});
function resize() {
  const width = document.querySelector('main').clientWidth * devicePixelRatio;
  const scale = Math.min(1, Math.max(0.5, width / 2816));
  const pixelWidth = Math.round(2816 * scale);
  if (motion.canvas.width === pixelWidth) return;
  motion.canvas.width = pixelWidth;
  motion.canvas.height = Math.round(1024 * scale);
  motion.setTransform(pixelWidth / 2816, 0, 0, motion.canvas.height / 1024, 0, 0);
  figure.width = Math.round(1360 * scale);
  figure.height = motion.canvas.height;
  render();
}

AtlasMaterialLoading.run(AtlasMaterialLoading.image('assets/character.png'), (character) => {
  resize();
  drawFigure = rig(figure, character);
  print();
  render();
  new ResizeObserver(resize).observe(document.querySelector('main'));
  setPlaying(playing);
});
