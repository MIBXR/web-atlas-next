const poster = document.getElementById('poster');
const figure = document.getElementById('figure-source');
const figureScale = figure.width.baseVal.value / 1312;
const fingertip = {
  x: figure.x.baseVal.value + 25.5 * figureScale,
  y: figure.y.baseVal.value + 463.5 * figureScale
};
const duration = 6;

const layers = [
  ['typography', '08 · 前景三类字体与底栏公式', '镂空大字、衬线主标题、技术行与公式条', 'DOM/SVG', 'code'],
  ['plates', '07 · 1:1 透视版画窗与跨界图版', '贴合人物的透视版画窗与 FIG. 01/03 学术图版', '代码', 'code'],
  ['graphics', '06 · 指尖核心几何构造与光流', '欧氏外接圆、九点圆汇聚指尖辅助点 P*✦', '代码', 'code'],
  ['lighting', '05 · 单侧奇点主光源与背光阴影', '指尖奇点定向受光、边缘光与背光塑形', '代码', 'code'],
  ['character', '04 · 透明人物立绘（Gemini 娘）', '单张透明全身人物抠图本体', '位图', 'bitmap'],
  ['halo', '03 · 天球大光环与弧排微字', '人物正后方实心星盘底与分度星环刻度', '代码', 'code'],
  ['slab', '02 · 倾斜撕边暗板与金属箔边', '四面撕边深墨暗板、箔边与数理水印', '代码', 'code'],
  ['paper', '01 · 美术纸底与工程蓝图网格', '冷调美术纸纹、蓝图细格与半调网点', '代码', 'code']
].map(([id, title, desc, tag, kind]) => ({ id, title, desc, tag, kind }));
const layerNodes = layers.map(({ id }) => document.getElementById(id));
const state = {
  ...Object.fromEntries(layers.map(({ id }) => [id, true])),
  checker: false
};

const renderMaterials = drawMaterials();
const renderGeometry = drawGeometry(fingertip);
const renderStudies = drawStudies();
for (const id of ['figure-light', 'figure-rim-light']) {
  const gradient = document.getElementById(id);
  gradient.setAttribute('cx', fingertip.x);
  gradient.setAttribute('cy', fingertip.y);
}

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const queryTime = new URLSearchParams(location.search).get('t');
const fixedFrame = queryTime !== null && Number.isFinite(Number(queryTime));
const listeners = new Set();
let time = fixedFrame ? clampTime(Number(queryTime)) : 0;
let playing = !fixedFrame && !reducedMotion.matches;
let startTime;
let frameId = null;

function clampTime(seconds) {
  return Math.min(duration, Math.max(0, seconds));
}

function renderFrame() {
  const phase = (time % duration) * 2 * Math.PI / duration;
  const pulse = (1 + Math.cos(phase)) / 2;
  poster.style.setProperty('--incident', .69 + .31 * pulse);
  poster.style.setProperty('--rim-strength', .7 + .3 * pulse);
  renderMaterials(phase);
  if (state.graphics) renderGeometry(phase);
  renderStudies(phase);
  for (const listener of listeners) listener(time);
}

function tick(now) {
  frameId = null;
  startTime ??= now - time * 1000;
  time = (Math.max(0, now - startTime) / 1000) % duration;
  renderFrame();
  if (playing && frameId === null) frameId = requestAnimationFrame(tick);
}

function updatePlayback() {
  startTime = undefined;
  if (frameId !== null) cancelAnimationFrame(frameId);
  frameId = playing ? requestAnimationFrame(tick) : null;
}

function setPlaying(value) {
  const next = Boolean(value);
  if (playing === next) return;
  playing = next;
  updatePlayback();
}

window.__atlasInspector = {
  duration,
  aspect: '16 / 9',
  hasMesh: false,
  assetNote: '仅 1 张透明人物立绘，其余单侧受光、透视版画窗、几何构造与图表均由代码绘制。',
  layers,
  setState(patch) {
    for (const key of Object.keys(state)) {
      if (Object.hasOwn(patch, key)) state[key] = Boolean(patch[key]);
    }
    for (const node of layerNodes) {
      node.toggleAttribute('hidden', !state[node.id]);
    }
    poster.classList.toggle('checker', !state.paper && state.checker);
    renderFrame();
  },
  getState() {
    return { ...state };
  },
  setPlaying,
  isPlaying: () => playing,
  setTime(seconds) {
    time = clampTime(seconds);
    startTime = undefined;
    renderFrame();
  },
  getTime() {
    return time;
  },
  onTick(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }
};

reducedMotion.addEventListener('change', ({ matches }) => {
  if (matches || !fixedFrame) setPlaying(!matches);
});
const figureUrl = new URL(figure.getAttribute('href'), location.href).href;
AtlasMaterialLoading.run(AtlasMaterialLoading.image(figureUrl), image => {
  if (image.src !== figureUrl) figure.setAttribute('href', image.src);
  renderFrame();
  updatePlayback();
});
