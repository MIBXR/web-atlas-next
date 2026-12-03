import { initCharacter } from './character.js';
import { drawRibbon, frontBounds, glassBounds } from './ribbon.js';

const poster = document.getElementById('poster');
const fit = () => poster.style.setProperty('--scale', Math.min(innerWidth / 1920, innerHeight / 1080));
fit();
addEventListener('resize', fit);

const tau = 2 * Math.PI;
const paper = document.getElementById('paper').getContext('2d');
const back = document.getElementById('back').getContext('2d');
const front = document.getElementById('front').getContext('2d');
const figureCanvas = document.getElementById('character');
const glassCapture = ({width,height}) => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext('2d');
};
const groundCapture = glassCapture(glassBounds), backdrop = glassCapture(frontBounds);
let groundKey;
function captureGround(visible, checker) {
  const scale = Math.min(innerWidth / 1920, innerHeight / 1080);
  const key = visible ? 'paper' : checker ? scale : 'dark';
  if (key === groundKey) return;
  groundKey = key;
  const { x,y,width,height } = glassBounds;
  if (visible) {
    groundCapture.drawImage(paper.canvas,x,y,width,height,0,0,width,height);
  } else {
    groundCapture.fillStyle = checker ? '#262c3a' : '#070a16';
    groundCapture.fillRect(0,0,width,height);
    if (checker) {
      const cell = 20 / scale;
      groundCapture.fillStyle = '#171c28';
      for (let row=Math.floor(y/cell); row*cell<y+height; row++) {
        for (let col=1-row%2; col*cell<width; col+=2) groundCapture.fillRect(col*cell,row*cell-y,cell,cell);
      }
    }
  }
}
const sparkle = new Path2D('M0 -1 Q.06 -.09 1 0 Q.07 .09 0 1 Q-.06 .09 -1 0 Q-.07 -.09 0 -1Z');

function strokePath(ctx, points, color, width = 1) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function ground(ctx) {
  const wash = ctx.createRadialGradient(390, 215, 30, 590, 395, 1370);
  wash.addColorStop(0, '#0d142b');
  wash.addColorStop(.52, '#0b1023');
  wash.addColorStop(1, '#060916');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, 1920, 1080);

  // A fixed film grain keeps the dark tones continuous through the loop.
  const tile = document.createElement('canvas');
  tile.width = tile.height = 256;
  const film = tile.getContext('2d');
  const grain = film.createImageData(256, 256);
  let seed = 6723;
  for (let i = 0; i < grain.data.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const value = seed >>> 24;
    grain.data[i] = 46;
    grain.data[i+1] = 50;
    grain.data[i+2] = 64;
    grain.data[i+3] = value < 127 ? 0 : (value - 127) / 3;
  }
  film.putImageData(grain, 0, 0);
  ctx.fillStyle = ctx.createPattern(tile, 'repeat');
  ctx.fillRect(0, 0, 1920, 1080);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 1756, 1080);
  ctx.clip();

  // The first diffraction order resolves into halftone dots on the plate.
  function gratingPrint() {
    const width = 294, height = 83;
    ctx.save();
    ctx.translate(999, 157);
    ctx.transform(1, -.10, 0, 1, 0, 0);
    ctx.beginPath();
    for (let row = 0; row < height; row += 3.5) {
      for (let col = 0; col < width; col += 3.5) {
        const u = col / width, v = row / height;
        const envelope = Math.sin(Math.PI * u) ** .7 * Math.sin(Math.PI * v);
        const bend = v - .32 - .31 * Math.sin(u * 3.9 + .35);
        const peak = Math.exp(-32 * bend * bend);
        const fringes = .5 + .5 * Math.cos(48 * bend + u * 7);
        const radius = envelope * (.27 + peak * (.35 + .92 * fringes));
        const px = col + (Math.round(row / 3.5) % 2) * 1.75;
        ctx.moveTo(px + radius, row);
        ctx.arc(px, row, radius, 0, tau);
      }
    }
    ctx.fillStyle = '#99aadb60';
    ctx.fill();
    ctx.restore();
  }
  gratingPrint();

  // The dark bore and the grazing light on its lower lip keep holes recessed.
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 12; col++) {
      const x = 52.5 + col * 150, y = 159.5 + row * 145;
      const central = Math.exp(-(((x - 600) / 420) ** 2 + ((y - 470) / 310) ** 2));
      ctx.globalAlpha = .74 - .52 * central;
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, tau);
      ctx.fillStyle = '#040610';
      ctx.fill();
      ctx.strokeStyle = '#53617d77';
      ctx.lineWidth = .65;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, 3.7, .15, 2.42);
      ctx.strokeStyle = '#91a2ca66';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + .25, y - .1, 1.85, 2.8, 6.15);
      ctx.strokeStyle = '#51607c66';
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;

  function rule(path, ink, weight = .8) {
    ctx.strokeStyle = ink;
    ctx.lineWidth = weight;
    ctx.stroke(new Path2D(path));
  }
  rule('M36.5 141V239 M36.5 285V846 M36.5 887V991 M1299.5 0V139 M1299.5 177V311 M1299.5 792V950 M1735.5 52V142 M1735.5 181V513 M1735.5 776V949', '#9eaed32e');
  rule('M36 342.5H276 M928 342.5H1285 M1678 342.5H1736 M36 884.5H199 M763 884.5H1055 M1491 884.5H1736', '#96abce2b');
  ctx.setLineDash([14, 5, 2, 5]);
  rule('M36 400.5L287 362.5 M944 263.5L1268 214.5', '#93a9d13b');
  ctx.setLineDash([]);
  rule('M52.5 159.5l15 15h67 M1000 195.5h15l11-11 M36.5 336v13 M30 342.5h13 M1299.5 879v11 M1294 884.5h11', '#b2bfd364');
  ctx.fillStyle = '#8d9db6';
  ctx.font = '10px Consolas, "Courier New", monospace';
  ctx.fillText('M6 × 1', 74, 170);
  ctx.fillText('GRATING  /  +1', 901, 199);
  ctx.fillText('A–A', 42, 337);

  function scale(x, y, direction) {
    const span = 416;
    ctx.fillStyle = '#93a5c469';
    ctx.fillRect(x, y, span, 1);
    ctx.font = '10px Consolas, "Courier New", monospace';
    for (let i = 0; i <= 80; i++) {
      const major = i % 20 === 0;
      const height = major ? 12 : i % 4 === 0 ? 7 : 3;
      const dx = x + Math.round(span * i / 80);
      ctx.fillStyle = major ? '#b4bfd3' : i % 4 === 0 ? '#8695b6a6' : '#7785a477';
      ctx.fillRect(dx, y, 1, direction * height);
      if (major) {
        ctx.fillStyle = '#a3aec8';
        ctx.textAlign = i === 0 ? 'left' : i === 80 ? 'right' : 'center';
        const wavelength = 380 + 5 * i;
        ctx.fillText(i === 0 || i === 80 ? wavelength + ' nm' : wavelength, dx, y + (direction === 1 ? 24 : -17));
      }
    }
    ctx.textAlign = 'left';
  }
  scale(1319, 12, 1);
  scale(36, 1067, -1);
  ctx.fillStyle = '#8f9bb7';
  ctx.fillText('INCIDENT SPECTRUM', 1319, 53);
  ctx.fillText('TRANSMITTED SPECTRUM', 36, 1010);

  const spectrum = ctx.createLinearGradient(36, 0, 452, 0);
  spectrum.addColorStop(0, '#a1b0c9');
  spectrum.addColorStop(.45, '#94a9d2');
  spectrum.addColorStop(1, '#a296bc');
  ctx.fillStyle = spectrum;
  for (let i = 0; i <= 416; i++) {
    const u = i / 416;
    const fringe = .5 + .5 * Math.cos(28 * u + 19 * u * u);
    const light = Math.sin(Math.PI * u) ** .6;
    const slit = Math.min(1, ...[81, 178, 253, 354].map(center => Math.abs(i - center) / 2.8));
    const spread = light * (4 + 7 * fringe);
    ctx.globalAlpha = light * slit * .14;
    ctx.fillRect(36 + i, 1031 - spread, 1, spread);
    ctx.globalAlpha = light * slit * (.16 + .25 * fringe);
    ctx.fillRect(36 + i, 1030 - spread * .24, 1, 1.5);
  }
  ctx.restore();
}

function opticalPath(ctx, palm, phase) {
  const path = [[palm.x,palm.y],[642,174],[884,416],[1238,416],[1312,342],[1327,342]];
  ctx.save();
  ctx.lineJoin = 'bevel';
  strokePath(ctx, path, '#58b8ff13', 7);
  strokePath(ctx, path, '#d6e7ffb8', 1.15);
  ctx.save();
  ctx.translate(0, 2.8);
  strokePath(ctx, path, '#b8a4ff5c', .85);
  ctx.restore();
  const lengths = path.slice(1).map(([x, y], i) => Math.hypot(x - path[i][0], y - path[i][1]));
  const span = lengths.reduce((sum, length) => sum + length, 0);
  const pulse = (phase / tau * 2 % 1) * span;
  let distance = 0;

  for (let i = 1; i < path.length; i++) {
    const [x, y] = path[i - 1];
    const [u, v] = path[i];
    const length = lengths[i - 1];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(v - y, u - x));
    ctx.fillStyle = '#abc0e2a3';
    for (let s = 24; s < length - 10; s += 12) {
      ctx.fillRect(s, 3, .9, s % 60 === 0 ? 6 : 2);
    }
    const head = (pulse - distance + span) % span;
    if (head < length + 52) {
      ctx.beginPath();
      ctx.rect(0, -4, length, 8);
      ctx.clip();
      const streak = ctx.createLinearGradient(head - 52, 0, head, 0);
      streak.addColorStop(0, '#88baff00');
      streak.addColorStop(.83, '#acd4ffa6');
      streak.addColorStop(1, '#f7fbff');
      ctx.fillStyle = streak;
      ctx.fillRect(head - 52, -1.5, 52, 3);
    }
    ctx.restore();
    distance += length;
    if (i === path.length - 1) continue;
    const corners = [[u, v-4],[u+4,v],[u,v+4],[u-4,v],[u,v-4]];
    ctx.fillStyle = '#17293e';
    strokePath(ctx, corners, '#d3deff', 1.2);
    ctx.fill();
    const flash = Math.max(0, 1 - Math.abs(pulse - distance) / 42);
    ctx.fillStyle = `rgba(224,243,255,${.35 + .65 * flash})`;
    ctx.fillRect(u - 1.4, v - 1.4, 2.8, 2.8);
  }
  ctx.fillStyle = '#0b1021ed';
  ctx.fillRect(892, 390, 341, 22);
  ctx.font = 'bold 13px Consolas, "Courier New", monospace';
  ctx.fillStyle = '#d2ebf7';
  ctx.fillText('PRISM_LOCK [4_MODALITIES] -> [9.84M NEEDLE]', 899, 406);
  ctx.restore();
}

function handCrystal(ctx, palm, phase) {
  const pulse = .5 + .5 * Math.cos(phase);
  ctx.save();
  ctx.translate(palm.x, palm.y);
  const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 75 + 6 * pulse);
  halo.addColorStop(0, '#E6EEFFbf');
  halo.addColorStop(.24, '#ccdaff7a');
  halo.addColorStop(.52, '#84bdfa2e');
  halo.addColorStop(1, '#536ffb00');
  ctx.fillStyle = halo;
  ctx.fillRect(-82,-82,164,164);
  ctx.rotate(-.16 + .07 * Math.sin(phase));

  const equator = Array.from({length: 6}, (_, i) => {
    const a = phase + i * tau / 6 + .35;
    return [22 * Math.cos(a), 6.2 * Math.sin(a), Math.sin(a), a];
  });
  const faces = equator.map((a, i) => [a, equator[(i + 1) % equator.length]]);
  faces.sort(([a,b],[c,d]) => (a[2] + b[2]) - (c[2] + d[2]));
  for (const [a,b] of faces) {
    const frontFace = a[2] + b[2] > 0;
    const glint = Math.max(0, Math.cos(a[3] + Math.PI / 6 - 2.30)) ** 9;
    for (const tip of [-36, 32]) {
      const band = tip < 0 ? -1.8 : 1.8;
      const face = ctx.createLinearGradient(0, tip, 0, band);
      face.addColorStop(0, tip < 0 ? '#edf8ffed' : '#d4c4ffdf');
      face.addColorStop(.54, tip < 0 ? '#95b6eab8' : '#8a7ca59a');
      face.addColorStop(1, frontFace ? '#c2f1ffdf' : '#776ad7be');
      ctx.globalAlpha = frontFace ? .74 : .33;
      ctx.beginPath();
      ctx.moveTo(0, tip);
      ctx.lineTo(a[0], a[1] + band);
      ctx.lineTo(b[0], b[1] + band);
      ctx.closePath();
      ctx.fillStyle = face;
      ctx.fill();
      ctx.lineWidth = frontFace ? 1.05 : .65;
      ctx.strokeStyle = '#f0f6ff';
      ctx.stroke();
      if (glint > .01) {
        ctx.globalAlpha = glint * (tip < 0 ? .92 : .54);
        ctx.fillStyle = '#fff';
        ctx.fill();
      }
    }
    strokePath(ctx, [[a[0], a[1]], [b[0], b[1]]], '#e7eaff', 1.3);
  }
  ctx.globalAlpha = 1;
  ctx.scale(9 + pulse, 15 + 2 * pulse);
  ctx.fillStyle = '#fff5e8';
  ctx.fill(sparkle);
  ctx.restore();
}

ground(paper);
const duration = 6;
const still = matchMedia('(prefers-reduced-motion: reduce)');
const query = new URLSearchParams(location.search);
const pinned = query.get('t');
const layers = [
  { id: 'archive', title: 'L6 · 前景档案目录卡', desc: 'DEEPMIND // FOUR PILLARS 六行索引卡', tag: 'DOM', kind: 'code' },
  { id: 'handStar', title: 'L4-光源 · 掌心光学菱晶与折线光路', desc: '菱晶跟随右掌，冷光照亮手臂与发梢，脉冲经折线进入检索腔', tag: '代码', kind: 'code' },
  { id: 'ribbonFront', title: 'L3-前 · 二向色晶片与倒角三棱镜', desc: 'CODE 与 VISION 晶片按晶面折射同帧人物，四束光在三棱镜内全反射后出射', tag: '代码', kind: 'code' },
  { id: 'apparatus', title: 'L5 · 光学分光检索腔与右侧光谱栏', desc: '六角分光腔、10M 检索锁定与右侧光谱仪表栏', tag: '代码', kind: 'code' },
  { id: 'character', title: 'L4-人物 · Gemini 娘轻失重悬浮', desc: 'See-through 拆层与 rig-c 骨骼驱动六秒悬浮，双靴错相微踢，发梢、双飘带与狐尾依次摆动', tag: '骨骼+加权网格', kind: 'bitmap' },
  { id: 'ribbonBack', title: 'L3-后 · 准直入射光与多面体光学桁架', desc: 'TEXT 与 AUDIO 在人物身后分光，三棱镜出射光直达桁架接收面', tag: '代码', kind: 'code' },
  { id: 'tapes', title: 'L2-切条 · 编号 04 与反白光栅切条', desc: '高位反白信息条幅、光栅条码与对位准星', tag: 'SVG', kind: 'code' },
  { id: 'type', title: 'L2-大字 · 边缘巨型镂空展示大字', desc: 'MULTIMODAL / PRISM 10M 银蓝描边大字', tag: 'SVG', kind: 'code' },
  { id: 'paper', title: 'L1 · 午夜光学实验台与分光标尺底场', desc: '深靛实验台坐标网与 380–780nm 光谱刻度', tag: '代码', kind: 'code' },
];
const state = {
  layers: Object.fromEntries(layers.map(({ id }) => [id, true])),
  showMesh: false,
  checker: false,
};
const decorations = poster.querySelectorAll('[data-layer]');
const listeners = new Set();
let currentTime = ((Number(pinned) % duration) + duration) % duration;
let playing = pinned === null && !still.matches;
let startTime, requestId, renderCharacter;

function draw() {
  const phase = (currentTime % duration) / duration * tau;
  const visible = state.layers;
  back.clearRect(0, 0, 1920, 1080);
  front.clearRect(0, 0, 1920, 1080);
  const palm = renderCharacter?.(currentTime % duration, state);
  if (visible.ribbonBack || visible.ribbonFront) captureGround(visible.paper, state.checker);
  if (visible.ribbonBack) drawRibbon(back, phase, false, groundCapture.canvas);
  if (visible.apparatus) drawApparatus(front, phase);
  if (visible.ribbonFront) {
    const {x,y,width,height} = frontBounds;
    backdrop.drawImage(groundCapture.canvas,x-glassBounds.x,y-glassBounds.y,width,height,0,0,width,height);
    if (visible.ribbonBack) backdrop.drawImage(back.canvas,x,y,width,height,0,0,width,height);
    if (visible.character || state.showMesh) backdrop.drawImage(figureCanvas,x,y,width,height,0,0,width,height);
    if (visible.apparatus) backdrop.drawImage(front.canvas,x,y,width,height,0,0,width,height);
    drawRibbon(front, phase, true, backdrop.canvas);
  }
  if (visible.handStar && palm) {
    opticalPath(front, palm, phase);
    handCrystal(front, palm, phase);
  }
  for (const listener of listeners) listener(currentTime);
}

function animate(now) {
  startTime ??= now - currentTime * 1000;
  currentTime = Math.max(0, now - startTime) / 1000 % duration;
  requestId = requestAnimationFrame(animate);
  draw();
}

const inspector = window.__atlasInspector = {
  duration,
  aspect: '16 / 9',
  hasMesh: true,
  assetNote: '6 层共 9 个绘制项。人物使用单张骨骼图集，可叠加当前帧的骨骼、关节点与加权三角网格。',
  layers,
  setState(patch) {
    for (const { id } of layers) {
      state.layers[id] = patch.layers?.[id] ?? patch[id] ?? state.layers[id];
    }
    state.showMesh = patch.showMesh ?? state.showMesh;
    state.checker = patch.checker ?? state.checker;
    for (const element of decorations) {
      element.style.display = state.layers[element.dataset.layer] ? '' : 'none';
    }
    poster.classList.toggle('checker', state.checker && !state.layers.paper);
    draw();
  },
  getState() {
    return { ...state.layers, ...state, layers: { ...state.layers } };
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
AtlasMaterialLoading.run(initCharacter(figureCanvas), render => {
  renderCharacter = render;
  if (playing) requestId = requestAnimationFrame(animate);
  draw();
  poster.dataset.ready = 'true';
});
