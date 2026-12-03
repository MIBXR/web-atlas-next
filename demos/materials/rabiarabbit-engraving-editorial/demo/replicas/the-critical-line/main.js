function canvasLayer(width, height) {
  const layer = document.createElement('canvas');
  layer.width = width;
  layer.height = height;
  return layer;
}

function portraitLighting(character) {
  const x = 770, y = 12, width = 1355, height = 1012;
  const light = canvasLayer(width, height);
  const shade = canvasLayer(width, height);
  const l = light.getContext('2d');
  const s = shade.getContext('2d');
  l.drawImage(character, -x, -y);
  const source = l.getImageData(0, 0, width, height).data;
  const warm = l.createImageData(width, height);
  const dark = s.createImageData(width, height);
  for (let j = 0; j < height; j++) {
    for (let i = 0; i < width; i++) {
      const p = 4 * (j * width + i);
      if (!source[p+3]) continue;
      const dx = i+x-773.5, dy = j+y-369;
      const distance = Math.max(1, Math.hypot(dx,dy));
      const nx = Math.max(0, i-Math.round(8*dx/distance));
      const ny = Math.min(height-1, Math.max(0, j-Math.round(8*dy/distance)));
      const rim = 1-source[4*(ny*width+nx)+3]/255;
      const falloff = Math.exp(-distance/355);
      warm.data[p] = 255;
      warm.data[p+1] = 153;
      warm.data[p+2] = 63;
      warm.data[p+3] = source[p+3]*falloff*(.095+.69*rim);
      dark.data[p] = 41;
      dark.data[p+1] = 29;
      dark.data[p+2] = 39;
      dark.data[p+3] = source[p+3]*.105*Math.max(0,(i-470)/(width-470));
    }
  }
  l.putImageData(warm,0,0);
  s.putImageData(dark,0,0);
  return {light, shade, x, y};
}

const layers = [
  { id: 'typography', title: '08 · 前景镂空字、主标题与底栏公式', desc: 'CRITICAL / LINE 镂空字、衬线标题与底栏公式', tag: '代码', kind: 'code' },
  { id: 'engravings', title: '07 · 透视铜版画与木刻覆层', desc: 'copperplate.png 与 woodcut.png 局部版画贴图', tag: '位图贴图', kind: 'bitmap' },
  { id: 'charts', title: '06 · 临界线与动态数理浮窗', desc: 'Re(s)=½ 临界轴、FIG. 01/03 实时波形与曲线', tag: '代码', kind: 'code' },
  { id: 'lighting', title: '05 · 单侧暖铜主光源与背光阴影', desc: 'multiply 背光与 screen 受光随 6 秒周期呼吸', tag: '代码', kind: 'code' },
  { id: 'character', title: '04 · 透明人物立绘（Claude 娘）', desc: '单张透明 character.png 立绘本体', tag: '位图', kind: 'bitmap' },
  { id: 'wave', title: '03 · 背面黎曼临界波形与光流', desc: '人物背后 6 秒无缝循环的暖铜波形场', tag: '代码', kind: 'code' },
  { id: 'slab', title: '02 · 倾斜撕边暗板与天球光环', desc: '深墨暗板、暗底水印与居中天球分度大环', tag: '代码', kind: 'code' },
  { id: 'paper', title: '01 · 暖白美术纸底与工程网格', desc: '美术纸肌理、蓝图微网与边角对位标记', tag: '代码', kind: 'code' },
];
const state = Object.fromEntries(layers.map(({ id }) => [id, true]));
state.checker = false;

const paper = document.getElementById('paper').getContext('2d');
const ctx = document.getElementById('scene').getContext('2d');
const character = document.getElementById('character');
const copper = document.getElementById('copperplate');
const wood = document.getElementById('woodcut');
const overlay = canvasLayer(2816,1024).getContext('2d');

const duration = 6;
const durationMs = duration * 1000;
const fixed = new URLSearchParams(location.search).get('t');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const listeners = new Set();
let currentPhase = ((Number(fixed) % duration + duration) % duration || 0) / duration;
let playing = fixed === null && !reduced.matches;
let startTime = null;
let frame;
let lighting;

function render() {
  const phase = (currentPhase % 1) * Math.PI * 2;
  ctx.clearRect(0,0,2816,1024);
  if (state.wave) drawWave(ctx, phase);
  if (state.character && lighting) ctx.drawImage(character,0,0);
  if (state.lighting && lighting) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = .81-.15*Math.cos(phase);
    ctx.drawImage(lighting.shade,lighting.x,lighting.y);
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = .69+.30*Math.cos(phase);
    ctx.drawImage(lighting.light,lighting.x,lighting.y);
    ctx.restore();
  }
  if (state.charts) {
    drawCriticalAxis(ctx, phase);
    drawCharts(ctx, phase);
  }
  ctx.drawImage(overlay.canvas,0,0);
}

function tick(now) {
  if (startTime === null) startTime = now - currentPhase * durationMs;
  const elapsed = Math.max(0, now - startTime);
  currentPhase = (elapsed % durationMs) / durationMs;
  render();
  frame = requestAnimationFrame(tick);
  for (const fn of listeners) fn(currentPhase * duration);
}

function redrawOverlay() {
  printPlate.overlay(overlay, { ...state, engravings: state.engravings && Boolean(lighting) }, copper, wood);
}

window.__atlasInspector = {
  duration,
  aspect: '2816 / 1024',
  hasMesh: false,
  assetNote: '含 3 张位图（人物立绘、铜版与木刻贴图），其余底纸、暗板、光流、数理浮窗与文字均由代码绘制。',
  layers,
  setState(patch) {
    Object.assign(state, patch);
    document.querySelector('main').classList.toggle('paper-off', !state.paper);
    document.documentElement.classList.toggle('checker', state.checker && !state.paper);
    if ('paper' in patch || 'slab' in patch || 'typography' in patch) printPlate.background(paper, state);
    if ('slab' in patch || 'typography' in patch || 'engravings' in patch) redrawOverlay();
    render();
  },
  getState: () => ({ ...state }),
  setPlaying(value) {
    const next = Boolean(value);
    if (playing === next) return;
    playing = next;
    cancelAnimationFrame(frame);
    startTime = null;
    if (playing && lighting) frame = requestAnimationFrame(tick);
  },
  isPlaying: () => playing,
  setTime(seconds) {
    currentPhase = Math.min(duration, Math.max(0, seconds)) / duration;
    startTime = null;
    render();
  },
  getTime: () => currentPhase * duration,
  onTick(fn) { listeners.add(fn); },
};

printPlate.prepare(paper);
printPlate.background(paper, state);
for (const engraving of [copper, wood]) {
  engraving.addEventListener('load', () => {
    if (!lighting) return;
    redrawOverlay();
    render();
  });
}
AtlasMaterialLoading.run(AtlasMaterialLoading.image(character), () => {
  lighting = portraitLighting(character);
  redrawOverlay();
  render();
  if (playing) frame = requestAnimationFrame(tick);
});
reduced.addEventListener('change', () => {
  if (fixed === null) window.__atlasInspector.setPlaying(!reduced.matches);
});
