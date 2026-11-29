const poster = document.getElementById('poster');
const fit = () => poster.style.setProperty('--scale', Math.min(innerWidth / 1920, innerHeight / 1080));
fit();
addEventListener('resize', fit);

const tau = 2 * Math.PI;
const paper = document.getElementById('paper').getContext('2d');
const back = document.getElementById('back').getContext('2d');
const front = document.getElementById('front').getContext('2d');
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
  const field = ctx.createRadialGradient(810, 474, 80, 810, 474, 1010);
  field.addColorStop(0, '#0C1124');
  field.addColorStop(1, '#070A16');
  ctx.fillStyle = field;
  ctx.fillRect(0, 0, 1920, 1080);

  // Optical table mounting points, ruled axes and grazing caustics.
  let seed = 6723;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  for (let i = 0; i < 1800; i++) {
    const x = random() * 1768;
    const y = random() * 1080;
    const caustic = Math.abs(Math.sin(x / 380 + y / 117 + .69 * Math.sin(x / 180)));
    const size = caustic < .075 ? 1 : .7;
    ctx.fillStyle = caustic < .075 ? '#bdcfff25' : '#8594b314';
    ctx.fillRect(x, y, size, size);
  }
  for (let x = 52; x < 1740; x += 144) {
    for (let y = 54; y < 1040; y += 144) {
      ctx.fillStyle = '#a8c7fb20';
      ctx.fillRect(x - 1, y, 2.5, 1.5);
      ctx.fillStyle = '#030610';
      ctx.fillRect(x - 1, y - 1, 2.5, 1.5);
      if ((x - 52) % 432 || (y - 54) % 432) continue;
      ctx.fillStyle = '#7f9ac537';
      ctx.fillRect(x - 8, y, 5, .8);
      ctx.fillRect(x + 4, y, 5, .8);
      ctx.fillRect(x, y - 8, .8, 5);
      ctx.fillRect(x, y + 4, .8, 5);
    }
  }

  for (const y of [342.5, 702.5]) {
    strokePath(ctx, [[22,y],[1742,y]], '#8fa9ca29', .7);
    for (let i = 0; i <= 71; i++) {
      const height = i % 12 === 0 ? 9 : i % 3 === 0 ? 4 : 2;
      ctx.fillStyle = i % 12 === 0 ? '#b5c8da50' : '#95aaca23';
      ctx.fillRect(28 + i * 24, y - height / 2, .8, height);
    }
  }
  for (const x of [28.5, 1078.5, 1742.5]) {
    strokePath(ctx, [[x,34],[x,1046]], '#708aa226', .7);
    for (let i = 0; i < 42; i++) {
      const width = i % 10 === 0 ? 8 : i % 2 === 0 ? 4 : 2;
      ctx.fillStyle = i % 10 === 0 ? '#91a5c33f' : '#91a5c323';
      ctx.fillRect(x, 48 + i * 24, width, .7);
    }
  }
  ctx.setLineDash([16, 5, 2, 5]);
  strokePath(ctx, [[50,824],[1096,478],[1658,575]], '#9eaec825', .7);
  ctx.setLineDash([]);

  const spectrum = ctx.createLinearGradient(210, 0, 1724, 0);
  spectrum.addColorStop(0, '#58B8FF');
  spectrum.addColorStop(.55, '#8C6BFF');
  spectrum.addColorStop(1, '#B8A4FF');
  for (const [base, direction] of [[25, -1], [1055, 1]]) {
    ctx.font = '12px Consolas, "Courier New", monospace';
    ctx.fillStyle = '#92a1bb';
    ctx.fillText('380nm — 780nm', 48, base + (direction < 0 ? -2 : 12));
    ctx.fillStyle = spectrum;
    ctx.globalAlpha = .26;
    ctx.fillRect(191, base, 1536, .65);
    for (let i = 0; i <= 100; i++) {
      const height = i % 25 === 0 ? 10 : i % 5 === 0 ? 5 : 2.5;
      ctx.fillRect(191 + i * 15.36, base, .7, direction * height);
    }
    ctx.globalAlpha = 1;
  }
}

function opticalPath(ctx, palm, phase) {
  const path = [[palm.x,palm.y],[642,174],[884,416],[1238,416],[1312,342],[1327,342]];
  ctx.save();
  ctx.lineJoin = 'bevel';
  strokePath(ctx, path, '#58B8FF16', 6);
  strokePath(ctx, path, '#c6d7ffbc', 1.15);
  ctx.translate(0, 2);
  strokePath(ctx, path, '#B8A4FF58', .8);
  ctx.translate(0, -2);

  for (let i = 1; i < path.length; i++) {
    const [x, y] = path[i - 1];
    const [u, v] = path[i];
    const length = Math.hypot(u - x, v - y);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(v - y, u - x));
    ctx.fillStyle = '#abc0e2a3';
    for (let s = 24; s < length - 10; s += 12) {
      ctx.fillRect(s, 3, .9, s % 60 === 0 ? 6 : 2);
    }
    const progress = phase / tau * 2 - i * .21;
    const t = progress - Math.floor(progress);
    ctx.globalAlpha = Math.sin(Math.PI * t) ** 2;
    ctx.fillStyle = '#E6EEFF';
    ctx.fillRect(t * (length - 11), -1.2, 11, 2.4);
    ctx.restore();
    if (i === path.length - 1) continue;
    const corners = [[u, v-4],[u+4,v],[u,v+4],[u-4,v],[u,v-4]];
    ctx.fillStyle = '#17293e';
    strokePath(ctx, corners, '#d3deff', 1.2);
    ctx.fill();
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

  const equator = Array.from({length: 4}, (_, i) => {
    const a = phase + i * Math.PI / 2 + .35;
    return [21 * Math.cos(a), 6.5 * Math.sin(a), Math.sin(a)];
  });
  const faces = equator.map((a, i) => [a, equator[(i + 1) % 4]]);
  faces.sort(([a,b],[c,d]) => (a[2] + b[2]) - (c[2] + d[2]));
  for (const [a,b] of faces) {
    for (const tip of [-33, 30]) {
      const lit = .5 + .25 * (a[2] + b[2]);
      const face = ctx.createLinearGradient(a[0], tip, b[0], 0);
      face.addColorStop(0, tip < 0 ? '#d6e9ffd6' : '#9a89ed8a');
      face.addColorStop(1, tip < 0 ? '#58B8FF99' : '#B8A4FF9c');
      ctx.globalAlpha = .38 + .55 * lit;
      ctx.beginPath();
      ctx.moveTo(0, tip);
      ctx.lineTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.closePath();
      ctx.fillStyle = face;
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = '#f8f9ff';
      ctx.stroke();
    }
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
  { id: 'handStar', title: 'L4-光源 · 掌心光学菱晶与折线光路', desc: '旋转多面菱晶核、近侧受光与折射光路连线', tag: '代码', kind: 'code' },
  { id: 'ribbonFront', title: 'L3-前 · 前景穿插色散光带与光菱', desc: '掠过人物身前的多模态色散带与棱镜折射片', tag: '代码', kind: 'code' },
  { id: 'apparatus', title: 'L5 · 光学分光检索腔与右侧光谱栏', desc: '六角分光腔、10M 检索锁定与右侧光谱仪表栏', tag: '代码', kind: 'code' },
  { id: 'character', title: 'L4-位图 · 悬浮人物主体（微 Live2D）', desc: '单张透明全身立绘 + 实时网格柔摆变形', tag: '位图+网格', kind: 'bitmap' },
  { id: 'ribbonBack', title: 'L3-后 · 后景色散光带与多面体光路网格', desc: '四模态色散带经棱镜折射转译为立体光路桁架', tag: '代码', kind: 'code' },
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
  const palm = renderCharacter?.(phase, state);
  if (visible.ribbonBack) drawRibbon(back, phase, false);
  if (visible.apparatus) drawApparatus(front, phase);
  if (visible.ribbonFront) drawRibbon(front, phase, true);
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
  assetNote: '按 6 层结构细拆 9 个绘制项；仅 1 张悬浮人物透明立绘，其余 8 项纯代码实时绘制。',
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
initCharacter(document.getElementById('character'), front).then(render => {
  renderCharacter = render;
  if (playing) requestId = requestAnimationFrame(animate);
  draw();
  poster.dataset.ready = 'true';
});
