const W = 2816;
const H = 1024;
const TAU = Math.PI * 2;
const ground = document.getElementById("ground").getContext("2d");

let grainState = 645139;
function random() {
  grainState = (Math.imul(grainState, 1664525) + 1013904223) >>> 0;
  return grainState / 4294967296;
}

function grain() {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 384;
  const c = tile.getContext("2d");
  const pixels = c.createImageData(tile.width, tile.height);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const gray = Math.floor(random() * 256);
    pixels.data[i] = gray;
    pixels.data[i + 1] = gray;
    pixels.data[i + 2] = gray;
    pixels.data[i + 3] = 255;
  }
  c.putImageData(pixels, 0, 0);
  return ground.createPattern(tile, "repeat");
}

function wash(c, x, y, r, stops) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  for (const [at, color] of stops) g.addColorStop(at, color);
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}

function circle(c, x, y, r, color, width = 1) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.stroke();
}

function stipple(c, texture, x, y, w, h, opacity) {
  c.save();
  c.globalAlpha = opacity;
  c.fillStyle = texture;
  c.fillRect(x, y, w, h);
  c.restore();
}

function board(c, texture) {
  c.save();
  c.translate(276, -99);
  c.rotate(Math.atan(.131));
  const w = 2417, h = 923;

  // Small loose fibres follow the four edges of the sheet.
  c.fillStyle = "#383746";
  for (let i = 0; i < 30000; i++) {
    const x = random() * w, y = random() * h;
    const side = random(), spread = 21 * random() ** 2;
    c.globalAlpha = .08 + random() * .34;
    let fx, fy;
    if (side < .5) { fx = x; fy = -spread; }
    else if (side < .73) { fx = w + spread; fy = y; }
    else if (side < .90) { fx = -spread; fy = y; }
    else { fx = x; fy = h + spread; }
    c.fillRect(fx, fy, .35 + random() * .85, .35 + random() * .8);
  }
  c.globalAlpha = 1;
  const edge = new Path2D();
  let at = 0, drift = 0;
  edge.moveTo(-9, 0);
  while (at < w + 7) {
    drift = drift * .83 + (random() - .5) * 4;
    edge.lineTo(at, drift + random() * 2);
    at += 1 + random() * 4;
  }
  for (let y = 0; y < h; y += 3.1) edge.lineTo(w + 5 + 2.3 * Math.sin(y / 23) + random() * 3, y);
  for (let x = w; x > -10; x -= 3.3) edge.lineTo(x, h + random() * 3);
  for (let y = h; y > 0; y -= 3.4) edge.lineTo(-10 - random() * 2, y);
  edge.closePath();
  c.fillStyle = "#abb0c7";
  c.fill(edge);
  c.fillStyle = "#090c1d";
  for (let i = 0; i < 98; i++) {
    const x = random() * w, y = random() * h;
    c.beginPath();
    c.ellipse(x, -1 - random() * 5, 2 + random() * 25, .4 + random() * 2, (random() - .5) * .06, 0, TAU);
    c.fill();
    if (i % 3 === 0) {
      c.beginPath();
      c.ellipse(w + 6.5, y, 1.2 + random() * 2.7, 1 + random() * 15, (random() - .5) * .1, 0, TAU);
      c.fill();
    }
  }
  c.clip(edge);
  c.beginPath();
  c.moveTo(0, 0);
  for (let x = 0; x < w - 4; x += 2.5) {
    const torn = 1 + 3 * Math.sin(x / 56) + Math.sin(x / 7) + random() * 2;
    c.lineTo(x, torn);
  }
  c.lineTo(w - 4, h);
  c.lineTo(0, h);
  c.closePath();
  c.clip();
  c.fillStyle = "#030618";
  c.fillRect(0, -12, w, h + 16);
  c.save();
  c.translate(1950, 446);
  c.scale(1.7, .67);
  wash(c, 0, 0, 760, [[0, "#10102c"], [.40, "#0d0e29"], [.79, "#070a20"], [1, "rgba(5,8,26,0)"]]);
  c.restore();
  c.strokeStyle = "rgba(145,149,192,.055)";
  c.lineWidth = .65;
  c.beginPath();
  for (let x = 29; x < w; x += 54) { c.moveTo(x, 0); c.lineTo(x, h); }
  for (let y = 32; y < h; y += 54) { c.moveTo(0, y); c.lineTo(w, y); }
  c.stroke();
  stipple(c, texture, 0, -8, w, h + 14, .011);
  c.restore();
}

function lunarDisc(c, texture) {
  const x = 1206.5, y = 413.8, r = 454.6;
  c.save();
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.clip();
  c.beginPath();
  c.rect(x - r - 1, y - r - 1, 2 * r + 2, 2 * r + 2);
  c.arc(838.8, 283.7, 194.4, 0, TAU);
  c.clip("evenodd");
  const metal = c.createRadialGradient(1198, 427, 20, x, y, r);
  metal.addColorStop(0, "#f3f3fb");
  metal.addColorStop(.69, "#edeff9");
  metal.addColorStop(.87, "#e7eaf6");
  metal.addColorStop(1, "#d2d6e6");
  c.fillStyle = metal;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
  stipple(c, texture, x - r, y - r, 2 * r, 2 * r, .015);
  for (const radius of [294, 388, 440]) circle(c, x, y, radius, "#9092ae63", .85);
  c.lineWidth = .8;
  c.strokeStyle = "#9598ae80";
  c.beginPath();
  for (let i = 0; i < 96; i++) {
    const angle = TAU * i / 96;
    const inner = r - (i % 4 === 0 ? 9 : 4);
    c.moveTo(x + inner * Math.cos(angle), y + inner * Math.sin(angle));
    c.lineTo(x + r * Math.cos(angle), y + r * Math.sin(angle));
  }
  c.stroke();
  c.strokeStyle = "#9296a941";
  c.lineWidth = 1.35;
  c.stroke(new Path2D("M1305 174 C1350 133 1507 245 1482 375 C1469 452 1446 514 1395 567 M1306 173 C1356 204 1406 183 1452 251 C1483 298 1472 351 1442 356 C1392 359 1352 296 1334 255 C1352 190 1415 214 1440 267 C1461 316 1430 341 1398 302 C1370 267 1364 238 1334 240"));
  c.restore();
}

function swatches(c) {
  const bars = [
    [2592, 42.5, 181, 52, ["#73748c", "#d9dbee", "#f5f5fc", "#a6a8c2", "#76788d"]],
    [2592, 104, 50, 34, ["#0d0e24", "#2a2d48", "#111426", "#060817", "#20243b"]],
    [2651, 104, 122, 34, ["#492a88", "#8b64c8", "#c9b7ed", "#8f64c9", "#482880"]]
  ];
  for (const [x, y, w, h, colors] of bars) {
    const g = c.createLinearGradient(x, y, x + w, y + .65 * h);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    c.fillStyle = g;
    c.fillRect(x, y, w, h);
    for (let u = 0; u < w; u += 3.9) {
      c.fillStyle = "rgba(255,255,255,.23)";
      c.fillRect(x + u, y, 1.25, h);
      c.fillStyle = "rgba(20,20,50,.17)";
      c.fillRect(x + u + 1.3, y, .9, h);
    }
  }
}

function drawPaper(c, texture) {
  c.fillStyle = "#f1f3f8";
  c.fillRect(0, 0, W, H);
  c.fillStyle = "rgba(224,210,251,.14)";
  c.fillRect(0, 0, W, H);
  stipple(c, texture, 0, 0, W, H, .014);
  for (let i = 0; i < 100; i++) {
    wash(c, random() * W, random() * H, 40 + 135 * random(),
      [[0, "rgba(155,153,176,.026)"], [1, "rgba(155,153,176,0)"]]);
  }
}

function drawSlab(c, texture) {
  board(c, texture);
  c.save();
  c.beginPath();
  c.rect(575, 87, 492, 488);
  c.clip();
  for (let i = 0; i < 295; i++) {
    const x = 578 + random() * 475, y = 95 + random() * 462;
    const size = .4 + random() ** 3 * 1.2;
    c.fillStyle = "rgba(213,219,248," + (.12 + random() * .46) + ")";
    c.fillRect(x - size / 2, y - size / 2, size, size);
    if (size > 1.1) {
      c.fillRect(x - size * 1.45, y, size * 2.9, .5);
      c.fillRect(x, y - size * 1.45, .5, size * 2.9);
    }
  }
  c.restore();
  c.lineWidth = .85;
  c.strokeStyle = "rgba(174,166,224,.70)";
  c.beginPath();
  c.arc(1205, 414, 642, -.51, .83);
  c.stroke();
  c.strokeStyle = "rgba(154,143,222,.72)";
  c.beginPath();
  c.arc(837, 285, 195, -2.55, -.48);
  c.stroke();
  lunarDisc(c, texture);
}

function drawFigureLight(c) {
  const shade = c.createLinearGradient(750, 0, 1510, -150);
  shade.addColorStop(0, "rgba(19,22,67,.060)");
  shade.addColorStop(.70, "rgba(25,22,53,.008)");
  shade.addColorStop(1, "rgba(25,22,53,0)");
  c.fillStyle = shade;
  c.fillRect(0, 0, W, H);
  wash(c, 1835, 692, 650, [[0, "rgba(255,244,255,.22)"],
    [.26, "rgba(239,226,255,.12)"], [.68, "rgba(231,217,255,.035)"], [1, "rgba(231,217,255,0)"]]);
}

const layers = [
  { id: 'letterpress', title: 'L8 · 前景主标题、微注与底栏公式', desc: 'FINITE-TIME BLOWUP 标题与 ||ω(t)||∞ → ∞ 磨砂条', tag: 'SVG', kind: 'code' },
  { id: 'lenses', title: 'L7-透视 · 1:1 透视银针版画窗', desc: '贴合人物局部坐标实时生成的银针蚀刻窗', tag: '代码', kind: 'code' },
  { id: 'streamFront', title: 'L6-前 · 前景爆破光丝与构图几何线', desc: '掠过身前的高速光丝、斜切轴线与构图圆弧', tag: '代码+SVG', kind: 'code' },
  { id: 'plates', title: 'L7-图版 · 跨界悬浮学术图版（FIG. 01 / 03）', desc: '涡度场实时热图、BKM 爆破与能谱双图', tag: '代码', kind: 'code' },
  { id: 'lighting', title: 'L5 · 单侧奇点主光源与背光阴影', desc: '掌心奇点照亮单侧轮廓与暗侧体积光影', tag: '代码', kind: 'code' },
  { id: 'character', title: 'L4 · 透明人物立绘（GPT 娘）', desc: '单张透明 character.png 立绘本体', tag: '位图', kind: 'bitmap' },
  { id: 'streamBack', title: 'L6-后 · 后景流体奇点与涡旋光流', desc: '人物背后 6 秒循环的冷银紫流体奇点场', tag: '代码', kind: 'code' },
  { id: 'slab', title: 'L2/3 · 倾斜撕边暗板、天球环与水印', desc: '深墨暗板、∇×u / T* 水印与边缘竖字', tag: '代码+SVG', kind: 'code' },
  { id: 'ground', title: 'L1 · 浅色美术纸底与蓝图网格', desc: '冷调美术纸肌理与精密工程底网', tag: '代码', kind: 'code' },
];
const state = Object.fromEntries(layers.map(({ id }) => [id, true]));
state.checker = false;

const sheet = document.getElementById('sheet');
const svgLayers = sheet.querySelectorAll('[data-layer]');
const figure = document.getElementById('figure').getContext('2d');
const lenses = document.getElementById('lenses').getContext('2d');
const plates = document.getElementById('plates').getContext('2d');
const stream = document.getElementById('stream').getContext('2d');
let image;
const texture = grain();
const paperSeed = grainState;
let slabSeed;

const duration = 6;
const durationMs = duration * 1000;
const fixed = new URLSearchParams(location.search).get('t');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const listeners = new Set();
let currentPhase = ((Number(fixed) % duration + duration) % duration || 0) / duration;
let playing = fixed === null && !reduced.matches;
let startTime = null;
let frame;
let ready = false;

function redrawGround() {
  ground.clearRect(0, 0, W, H);
  if (state.ground) {
    grainState = paperSeed;
    drawPaper(ground, texture);
    slabSeed = grainState;
  }
  if (state.slab) {
    grainState = slabSeed;
    drawSlab(ground, texture);
  }
  if (state.ground) swatches(ground);
}

function redrawFigure() {
  if (!ready) return;
  figure.clearRect(0, 0, W, H);
  lenses.clearRect(0, 0, W, H);
  if (state.character || state.lenses) {
    figure.drawImage(image, 0, 0, W, H);
    figure.clearRect(0, 150, 711, 508);
    if (state.lighting) {
      figure.globalCompositeOperation = 'source-atop';
      drawFigureLight(figure);
      figure.globalCompositeOperation = 'source-over';
    }
    if (state.lenses) drawLenses(lenses, figure.canvas);
    if (state.character) return;
    figure.clearRect(0, 0, W, H);
  }
  if (state.lighting) {
    drawFigureLight(figure);
    figure.globalCompositeOperation = 'destination-in';
    figure.drawImage(image, 0, 0, W, H);
    figure.globalCompositeOperation = 'source-over';
    figure.clearRect(0, 150, 711, 508);
  }
}

function render() {
  const phase = currentPhase % 1;
  plates.clearRect(0, 0, plates.canvas.width, plates.canvas.height);
  if (state.plates) drawPlates(plates, phase);
  stream.clearRect(0, 0, W, H);
  if (state.streamBack) drawStream(stream, phase);
  if (state.streamFront) drawStreamFront(stream, phase);
}

function tick(now) {
  if (startTime === null) startTime = now - currentPhase * durationMs;
  const elapsed = Math.max(0, now - startTime);
  currentPhase = (elapsed % durationMs) / durationMs;
  render();
  frame = requestAnimationFrame(tick);
  for (const fn of listeners) fn(currentPhase * duration);
}

window.__atlasInspector = {
  duration,
  aspect: '2816 / 1024',
  hasMesh: false,
  assetNote: '按 8 层结构细拆 9 个绘制项；仅 1 张透明人物位图（character.png），其余 8 项均由代码绘制。',
  layers,
  setState(patch) {
    Object.assign(state, patch);
    sheet.classList.toggle('ground-off', !state.ground);
    document.documentElement.classList.toggle('checker', state.checker && !state.ground);
    for (const svg of svgLayers) svg.toggleAttribute('hidden', !state[svg.dataset.layer]);
    if ('ground' in patch || 'slab' in patch) redrawGround();
    if ('character' in patch || 'lighting' in patch || 'lenses' in patch) redrawFigure();
    render();
  },
  getState: () => ({ ...state }),
  setPlaying(value) {
    const next = Boolean(value);
    if (playing === next) return;
    playing = next;
    cancelAnimationFrame(frame);
    startTime = null;
    if (playing && ready) frame = requestAnimationFrame(tick);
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

redrawGround();
AtlasMaterialLoading.run(AtlasMaterialLoading.image('assets/character.png'), character => {
  image = character;
  ready = true;
  redrawFigure();
  render();
  if (playing) frame = requestAnimationFrame(tick);
});
reduced.addEventListener('change', () => {
  if (fixed === null) window.__atlasInspector.setPlaying(!reduced.matches);
});
