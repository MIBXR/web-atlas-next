const poster = document.getElementById("poster");
const hero = document.getElementById("hero");
const portrait = document.getElementById("portrait").getContext("2d");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const requestedTime = new URLSearchParams(location.search).get("t");
const duration = 6;
const cycleMs = duration * 1000;

const layers = [
  { id: "typography", title: "08 · 前景三类字体与底栏公式", desc: "镂空大字、衬线主标题、技术行与公式条", tag: "DOM/SVG", kind: "code" },
  { id: "plates", title: "07 · 1:1 透视版画窗与跨界图版", desc: "贴合人物的透视版画窗与 FIG. 01/03 学术图版", tag: "代码", kind: "code" },
  { id: "graphics", title: "06 · 指尖核心几何构造与光流", desc: "欧氏外接圆、九点圆汇聚指尖辅助点 P*✦", tag: "代码", kind: "code" },
  { id: "lighting", title: "05 · 单侧奇点主光源与背光阴影", desc: "指尖奇点定向受光、边缘光与背光塑形", tag: "代码", kind: "code" },
  { id: "character", title: "04 · 透明人物立绘（Gemini 娘）", desc: "单张透明全身人物抠图本体", tag: "位图", kind: "bitmap" },
  { id: "halo", title: "03 · 天球大光环与弧排微字", desc: "人物正后方实心星盘底与分度星环刻度", tag: "代码", kind: "code" },
  { id: "slab", title: "02 · 倾斜撕边暗板与金属箔边", desc: "四面撕边深墨暗板、箔边与数理水印", tag: "代码", kind: "code" },
  { id: "paper", title: "01 · 美术纸底与工程蓝图网格", desc: "冷调美术纸纹、蓝图细格与半调网点", tag: "代码", kind: "code" },
];
const layerState = Object.fromEntries(layers.map(({ id }) => [id, true]));
layerState.checker = false;
const layerNodes = poster.querySelectorAll("[data-layer]");
const tickListeners = new Set();
const initialTime = Number(requestedTime) || 0;
let currentPhase = ((initialTime % duration + duration) % duration) / duration;
let playing = requestedTime === null && !motion.matches;
let startTime = null;
let rafId;
let renderFrame;

const pose = { x: 586, y: 95, scale: 1024 / 1312 };
const fingertip = { x: 24 / 1312, y: 464 / 1199 };

function prepareLens(id, x, y, dark) {
  const canvas = document.getElementById(id);
  const frame = canvas.parentElement;
  frame.style.left = x + "px";
  frame.style.top = y + "px";
  const ctx = canvas.getContext("2d");
  const margin = 16;
  const crop = {
    x: Math.floor((x - pose.x) / pose.scale) - margin,
    y: Math.floor((y - pose.y) / pose.scale) - margin,
    width: Math.ceil(canvas.width / pose.scale) + 2 * margin + 1,
    height: Math.ceil(canvas.height / pose.scale) + 2 * margin + 1
  };
  const print = makeEngraving(hero, crop, dark);
  const grain = document.createElement("canvas");
  grain.width = grain.height = 96;
  const grainCtx = grain.getContext("2d");
  const pixels = grainCtx.createImageData(96, 96);
  let seed = 1937;
  for (let i = 0; i < pixels.data.length; i += 4) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const shade = seed & 256 ? 255 : 0;
    pixels.data.set([shade, shade, shade, 2 + (seed >>> 28) / 2], i);
  }
  grainCtx.putImageData(pixels, 0, 0);
  const paper = ctx.createPattern(grain, "repeat");
  return function drawLens(lift) {
    ctx.fillStyle = dark ? "#0b0e1d" : "#f4f0e7";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.setTransform(pose.scale, 0, 0, pose.scale, pose.x - x, pose.y + lift - y);
    ctx.drawImage(print, crop.x, crop.y);
    ctx.restore();
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };
}

function fitPoster() {
  poster.style.setProperty("--scale", Math.min(innerWidth / 1920, innerHeight / 1080));
}

function tick(now) {
  if (startTime === null) startTime = now - currentPhase * cycleMs;
  const elapsed = Math.max(0, now - startTime);
  currentPhase = (elapsed % cycleMs) / cycleMs;
  renderFrame(currentPhase);
  rafId = requestAnimationFrame(tick);
  tickListeners.forEach(fn => fn(currentPhase * duration));
}

function setPlaying(next) {
  next = Boolean(next);
  if (playing === next) return;
  playing = next;
  startTime = null;
  cancelAnimationFrame(rafId);
  if (renderFrame && playing) rafId = requestAnimationFrame(tick);
}

window.__atlasInspector = {
  duration,
  aspect: "16 / 9",
  hasMesh: false,
  assetNote: "仅 1 张透明人物立绘，其余单侧受光、透视版画窗、几何构造与图表均由代码绘制。",
  layers,
  setState(patch) {
    Object.assign(layerState, patch);
    layerNodes.forEach(node => node.toggleAttribute("hidden", !layerState[node.dataset.layer]));
    document.documentElement.classList.toggle("paper-off", !layerState.paper);
    poster.classList.toggle("checker", !layerState.paper && layerState.checker);
    renderFrame?.(currentPhase);
  },
  getState: () => ({ ...layerState }),
  setPlaying,
  isPlaying: () => playing,
  setTime(seconds) {
    currentPhase = Math.min(duration, Math.max(0, seconds)) / duration;
    startTime = null;
    renderFrame?.(currentPhase);
  },
  getTime: () => currentPhase * duration,
  onTick: fn => tickListeners.add(fn),
};

function startPoster() {
  const paintPortrait = makePortraitLight(hero, fingertip);
  const silver = prepareLens("silver", 1278, 487, false);
  const reverse = prepareLens("reverse", 701, 780, true);
  const tipX = pose.x + pose.scale * hero.naturalWidth * fingertip.x;
  const tipY = pose.y + pose.scale * hero.naturalHeight * fingertip.y;

  renderFrame = function (loopPhase) {
    const phase = 2 * Math.PI * loopPhase;
    const lift = 3 * Math.sin(phase);
    const pulse = (1 + Math.cos(2 * phase)) / 2;
    if (layerState.character) {
      portrait.clearRect(0, 0, portrait.canvas.width, portrait.canvas.height);
      portrait.save();
      portrait.setTransform(pose.scale, 0, 0, pose.scale, pose.x, pose.y + lift);
      if (layerState.lighting) paintPortrait(portrait, pulse);
      else portrait.drawImage(hero, 0, 0);
      portrait.restore();
    }
    if (layerState.graphics) drawWave(phase, tipX, tipY + lift, pulse);
    if (layerState.plates) {
      drawFigures(phase);
      silver(lift);
      reverse(lift);
    }
  };

  renderFrame(currentPhase);
  if (playing) rafId = requestAnimationFrame(tick);
}

fitPoster();
window.addEventListener("resize", fitPoster);
if (requestedTime === null) motion.addEventListener("change", () => setPlaying(!motion.matches));
if (hero.complete && hero.naturalWidth) startPoster();
else hero.addEventListener("load", startPoster, { once: true });
