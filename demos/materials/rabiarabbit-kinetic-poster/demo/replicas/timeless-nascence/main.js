const paper = document.querySelector('#paper').getContext('2d');
const motion = document.querySelector('#motion').getContext('2d');
const backdropCanvas = document.createElement('canvas');
backdropCanvas.width = ribbonRefraction.width / 2;
backdropCanvas.height = ribbonRefraction.height / 2;
const backdrop = backdropCanvas.getContext('2d');
backdrop.setTransform(.5, 0, 0, .5, -ribbonRefraction.x / 2, -ribbonRefraction.y / 2);
const poster = document.querySelector('main');
const svgOverlay = document.querySelector('svg');
let character;
const tau = Math.PI * 2;
const points = [
  [528,112,5], [734,238,5], [983,206,6], [1115,168,5], [1162,266,6],
  [194,400,3], [317,483,7], [545,741,3], [657,736,4], [992,602,3],
  [1073,740,4], [1168,781,6], [1245,741,4], [1407,689,6], [1471,688,3],
  [1517,669,6], [1595,679,7], [1617,899,5], [453,979,2], [1091,826,3]
];

const layers = [
  { id: 'svg', title: 'L6 · 档案目录卡与矢量签名', desc: 'SVG 表格与 SleepyRabbit 贝塞尔路径', tag: 'SVG', kind: 'code' },
  { id: 'particles', title: 'L6-点缀 · 漂浮星尘光点', desc: '20 颗周期性漂移柔光粒子', tag: '代码', kind: 'code' },
  { id: 'ribbonFront', title: 'L3-前 · 前景穿插珠光丝带', desc: '掠过人物身前的程序化珠光带与光丝', tag: '代码', kind: 'code' },
  { id: 'handStar', title: 'L4-光源 · 手部星核与指尖耀光', desc: '动态径向光球与实时追踪指尖高光', tag: '代码', kind: 'code' },
  { id: 'character', title: 'L4-位图 · 悬浮人物主体（微 Live2D）', desc: '单张透明 character.png + 双层三角网格变形', tag: '位图+网格', kind: 'bitmap' },
  { id: 'ribbonBack', title: 'L3-后 · 后景电光蓝线框 ∞ 与欧泊光片', desc: '31 站 Catmull-Rom 桁架、流光脉冲与错切', tag: '代码', kind: 'code' },
  { id: 'rail', title: 'L5-侧栏 · 右侧星海遥测栏', desc: '双星海 U 切口、盾徽与 17 根动态遥测条', tag: '代码', kind: 'code' },
  { id: 'portal', title: 'L5-核心 · 右上事件视界星环', desc: '逐像素星云、旋转星空、三层立体轨道环', tag: '代码', kind: 'code' },
  { id: 'aim', title: 'L4-连线 · 矢量锁定线 VEC_LOCK', desc: '手部星核直连事件视界的渐变瞄准线', tag: '代码', kind: 'code' },
  { id: 'type', title: 'L2 · 镂空大字与黑条遮罩', desc: 'TIMELESS / NASCENCE / 05 路径与反白切条', tag: '代码', kind: 'code' },
  { id: 'grid', title: 'L1 · 浅灰蓝图底纸与网点', desc: '11,300 噪点、工程网格、圆弧与半调网点', tag: '代码', kind: 'code' },
];
const layerState = {
  ...Object.fromEntries(layers.map(({ id }) => [id, true])),
  showMesh: false,
  checker: false,
};

function redrawPaper() {
  paper.clearRect(0, 0, 1920, 1080);
  drawPaper(paper, { grid: layerState.grid, type: layerState.type });
  if (layerState.aim) {
    const aim = paper.createLinearGradient(477, 226, 1431, 276);
    aim.addColorStop(0, '#d9d852');
    aim.addColorStop(.21, '#63c5dc');
    aim.addColorStop(.65, '#527ee0');
    aim.addColorStop(1, '#7fd0f4');
    paper.strokeStyle = aim;
    paper.lineWidth = .95;
    paper.stroke(new Path2D('M477 226L1431 276 M648.7 228.6L648.1 240.5 M1030.6 248.8L1030 260.8'));
    paper.fillStyle = '#3353a8';
    paper.font = '9.8px Consolas, monospace';
    paper.fillText('VEC_LOCK [954,452] -> [2862,552]', 652,170.5);
  }
  svgOverlay.style.visibility = layerState.svg ? 'visible' : 'hidden';
  poster.classList.toggle('checker', layerState.checker && !layerState.grid);
}

function light(x, y, radius, stops) {
  const gradient = motion.createRadialGradient(x, y, 0, x, y, radius);
  for (const [at, color] of stops) gradient.addColorStop(at, color);
  motion.fillStyle = gradient;
  motion.fillRect(x-radius, y-radius, radius*2, radius*2);
}

function drawStar(phase) {
  const wave = Math.cos(tau * phase);
  motion.save();
  motion.translate(477.3, 225.7);
  light(0, 0, 40 + 2*wave, [[0,'rgba(255,236,93,.86)'], [.34,'rgba(237,226,110,.82)'], [.58,'rgba(117,203,227,.53)'], [1,'rgba(113,191,238,0)']]);
  light(-2, 1, 21, [[0,'#fffde9'], [.24,'#fffce1'], [.53,'rgba(255,237,92,.92)'], [.82,'rgba(252,234,72,.52)'], [1,'rgba(218,228,110,0)']]);
  motion.strokeStyle = '#467cb6'; motion.lineWidth = 1;
  motion.beginPath(); motion.arc(0,0,19.2,-2.18,1.36); motion.stroke();
  motion.fillStyle = '#f2e769';
  motion.fill(new Path2D('M0 -25L1.5 -3L16 0L1.5 2L0 26L-1.6 2L-18 0L-1.5 -2Z'));
  motion.fillStyle = '#365fc4';
  motion.fill(new Path2D('M0 -8L1 -1.3L7 0L1 1L0 8L-.8 1L-6.4 0L-.8 -1.2Z'));
  motion.restore();
}

function render(phase) {
  const angle = tau * phase;
  motion.clearRect(0, 0, 1920, 1080);
  if (layerState.portal || layerState.rail) drawHorizon(motion, phase, { portal: layerState.portal, rail: layerState.rail });
  if (layerState.ribbonBack) drawRibbon(motion, phase, false);
  if (characterReady && layerState.character) drawPose(motion, phase, layerState.showMesh);
  if (layerState.handStar) {
    drawStar(phase);
    const tipX = 480.4 - 20.5*Math.cos(angle) - 6.3*Math.sin(angle) + 3.3*Math.cos(2*angle) + 1.9*Math.sin(2*angle);
    const tipY = 209 + 23*Math.cos(angle) + 3.5*Math.sin(angle) + 3.3*Math.cos(2*angle) + 1.1*Math.sin(2*angle);
    const reach = .5 + .5*Math.cos(2*angle - 1.1);
    motion.globalAlpha = .54 + .46*reach;
    light(tipX, tipY, 14 + 7*reach, [[0,'#fff'], [.36,'rgba(255,255,246,.98)'], [.65,'rgba(255,255,235,.61)'], [1,'rgba(247,255,236,0)']]);
    motion.globalAlpha = 1;
  }
  if (layerState.ribbonFront) {
    backdrop.clearRect(ribbonRefraction.x, ribbonRefraction.y, ribbonRefraction.width, ribbonRefraction.height);
    if (layerState.grid || layerState.type || layerState.aim) backdrop.drawImage(paper.canvas, 0, 0);
    backdrop.drawImage(motion.canvas, 0, 0);
    drawRibbon(motion, phase, true, backdropCanvas);
  }
  if (layerState.particles) {
    points.forEach(([x,y,r], i) => {
      const offset = i * 2.21;
      const dx = 18 * (Math.sin(angle + offset) - Math.sin(offset));
      const dy = 29 * (Math.cos(angle + offset) - Math.cos(offset));
      const strength = .66 + .34 * Math.cos(angle + offset);
      light(x+dx, y+dy, r*1.65, [[0,'#fff'], [.33,'rgba(255,255,255,'+strength+')'], [1,'rgba(255,255,255,0)']]);
    });
  }
}

const time = new URLSearchParams(location.search).get('t');
const preference = matchMedia('(prefers-reduced-motion: reduce)');
const tickListeners = new Set();
let currentPhase = time === null ? 0 : (((Number(time) % 6) + 6) % 6) / 6;
let playing = time === null && !preference.matches;
let startTime = null;
let characterReady = false;
let rafId;

function notifyTick() {
  const seconds = currentPhase * 6;
  for (const fn of tickListeners) fn(seconds);
}

function loop(now) {
  if (startTime === null) startTime = now - currentPhase * 6000;
  const elapsed = Math.max(0, now - startTime);
  currentPhase = (elapsed % 6000) / 6000;
  render(currentPhase);
  rafId = requestAnimationFrame(loop);
  notifyTick();
}

const inspector = {
  duration: 6,
  aspect: '16 / 9',
  hasMesh: true,
  assetNote: '按 6 层结构细拆 11 个绘制项；仅 1 张透明人物位图（character.png），其余 10 项纯代码实时绘制。',
  layers,
  setState(patch) {
    Object.assign(layerState, patch);
    redrawPaper();
    render(currentPhase);
  },
  getState: () => ({ ...layerState }),
  setPlaying(next) {
    if (playing === next) return;
    playing = next;
    cancelAnimationFrame(rafId);
    if (playing && characterReady) {
      startTime = null;
      rafId = requestAnimationFrame(loop);
    }
  },
  isPlaying: () => playing,
  setTime(seconds) {
    currentPhase = Math.max(0, Math.min(6, seconds)) / 6;
    startTime = null;
    render(currentPhase);
    notifyTick();
  },
  getTime: () => currentPhase * 6,
  onTick(fn) {
    tickListeners.add(fn);
    return () => tickListeners.delete(fn);
  },
};
window.__atlasInspector = inspector;

redrawPaper();
render(currentPhase);
AtlasMaterialLoading.run(AtlasMaterialLoading.image('assets/character.png'), image => {
  character = image;
  preparePose(character);
  characterReady = true;
  render(currentPhase);
  if (playing) rafId = requestAnimationFrame(loop);
});

preference.addEventListener('change', () => {
  if (time !== null) return;
  inspector.setPlaying(!preference.matches);
  if (preference.matches) inspector.setTime(0);
});
