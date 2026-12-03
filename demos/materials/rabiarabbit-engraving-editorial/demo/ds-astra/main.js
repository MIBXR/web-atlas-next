const poster = document.querySelector("#poster");
const hero = document.querySelector("#hero");
const heroLight = document.querySelector("#hero-light");
const tau = 2 * Math.PI;
const duration = 6;
const layers = [
  { id: 'typography', title: '08 · 前景三类字体与底栏公式', desc: '镂空大字、衬线主标题、技术行与 GRPO 公式', tag: 'DOM/SVG', kind: 'code' },
  { id: 'plates', title: '07 · 1:1 透视版画窗与跨界图版', desc: '双透视版画窗、跨界 MLA 投影与 R1 曲线', tag: '代码', kind: 'code' },
  { id: 'graphics', title: '06 · 指尖纯 RL 思考与回溯流', desc: '动态思考轨迹与回溯环路收敛指尖 AHA_01', tag: '代码', kind: 'code' },
  { id: 'lighting', title: '05 · 单侧奇点主光源与背光阴影', desc: '指尖海青奇点定向受光与暗侧阴影塑形', tag: '代码', kind: 'code' },
  { id: 'character', title: '04 · 透明人物立绘（DeepSeek 娘）', desc: '单张透明鲸鱼女仆抠图本体', tag: '位图', kind: 'bitmap' },
  { id: 'halo', title: '03 · 天球大光环与弧排微字', desc: '人物后方星盘大环与 GRPO 弧排微字', tag: 'SVG', kind: 'code' },
  { id: 'slab', title: '02 · 倾斜撕边暗板与金箔边', desc: '深墨撕边暗板、金箔毛边与数理水印', tag: 'SVG', kind: 'code' },
  { id: 'paper', title: '01 · 海盐美术纸底与蓝图网格', desc: '冷调海盐纸纹、蓝图细格与边角网点', tag: 'DOM/SVG', kind: 'code' }
];
const state = Object.fromEntries(layers.map(({ id }) => [id, true]));
state.checker = false;
const elements = poster.querySelectorAll("[data-layer]");

function fitPoster() {
  poster.style.setProperty("--scale", Math.min(innerWidth / 1920, innerHeight / 1080));
}
fitPoster();
window.addEventListener("resize", fitPoster);

function svgElement(parent, tag, attributes) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, value] of Object.entries(attributes)) el.setAttribute(key, value);
  parent.append(el);
  return el;
}

const corners = [[-79, 251], [1393, 122], [1462, 908], [-10, 1037]];
let seed = 7621;
let edge = "";
for (let side = 0; side < 4; side++) {
  const [ax, ay] = corners[side];
  const [bx, by] = corners[(side + 1) % 4];
  const length = Math.hypot(bx - ax, by - ay);
  const steps = Math.ceil(length / 2.7);
  for (let i = 0; i < steps; i++) {
    seed = (seed * 16807) % 2147483647;
    const nick = (seed / 2147483647 - .5) * 2.5 + Math.sin(i * .27) * .8 + Math.sin(i * .1) * .6;
    const x = ax + (bx - ax) * i / steps - (by - ay) * nick / length;
    const y = ay + (by - ay) * i / steps + (bx - ax) * nick / length;
    edge += (edge ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
  }
}
document.querySelector("#slab-edge").setAttribute("d", edge + "Z");

// Nested soundings engraved in the dark plate.
const seafloor = document.querySelector("#seafloor");
for (const [cx, cy, sx, sy, count, opacity] of [
  [536, 139, 1.64, .74, 41, .17],
  [-143, 820, .96, 1.16, 44, .11],
  [984, 925, 1.22, .83, 48, .14]
]) {
  for (let ring = 0; ring < count; ring++) {
    let path = "";
    for (let i = 0; i <= 170; i++) {
      const a = tau * i / 170;
      const r = 17 + ring * 7.9;
      const bed = r * (1 + .14 * Math.sin(3*a + cy) + .081 * Math.cos(5*a - r*.002) + .032 * Math.sin(11*a + r*.006));
      const x = cx + sx * bed * Math.cos(a) + .25 * bed * Math.sin(a);
      const y = cy + sy * bed * Math.sin(a);
      path += (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
    }
    svgElement(seafloor, "path", {d: path + "Z", opacity: opacity * (ring % 5 ? .58 : 1)});
  }
}

const cx = 1266, cy = 511, radius = 441;
const globe = document.querySelector("#globe-lines");
const tilt = -17 * Math.PI / 180, elevation = 24 * Math.PI / 180;
function graticule(points) {
  let d = "", visible = false;
  for (const [lon, lat] of points) {
    const x = Math.cos(lat) * Math.sin(lon);
    const y = Math.sin(lat) * Math.cos(elevation) - Math.cos(lat) * Math.cos(lon) * Math.sin(elevation);
    const z = Math.sin(lat) * Math.sin(elevation) + Math.cos(lat) * Math.cos(lon) * Math.cos(elevation);
    if (z >= 0) {
      const px = cx + radius * (x * Math.cos(tilt) + y * Math.sin(tilt));
      const py = cy + radius * (x * Math.sin(tilt) - y * Math.cos(tilt));
      d += (visible ? "L" : "M") + px.toFixed(1) + " " + py.toFixed(1);
    }
    visible = z >= 0;
  }
  svgElement(globe, "path", {d});
}
for (let degrees = -180; degrees < 180; degrees += 15) {
  graticule(Array.from({length: 91}, (_, i) => [degrees * tau / 360, (i - 45) * tau / 180]));
}
for (let degrees = -75; degrees <= 75; degrees += 15) {
  graticule(Array.from({length: 181}, (_, i) => [(i - 90) * tau / 180, degrees * tau / 360]));
}
const engraving = document.querySelector("#halo-engraving");
for (const [r, stroke] of [[486, "#a7b1b6"], [469, "#8f9fa8"], [463, "#ad9d7e"], [452, "#8d9da7"], [441, "#a9b7bf"]]) {
  svgElement(engraving, "circle", {cx, cy, r, stroke, "stroke-width": .8});
}
let ticks = "";
for (let i = 0; i < 360; i++) {
  const a = i * tau / 360;
  const inside = 469 - (i % 15 === 0 ? 15 : i % 5 === 0 ? 9 : 4);
  ticks += "M" + (cx + 469 * Math.cos(a)).toFixed(1) + " " + (cy + 469 * Math.sin(a)).toFixed(1)
    + "L" + (cx + inside * Math.cos(a)).toFixed(1) + " " + (cy + inside * Math.sin(a)).toFixed(1);
}
svgElement(engraving, "path", {d: ticks, stroke: "#536d80", "stroke-width": .8});
for (const [x, y, label] of [[1266, 64, "0°"], [1712, 515, "90°"], [1266, 960, "180°"], [821, 515, "270°"]]) {
  const marking = svgElement(engraving, "text", {x, y, fill: "#586f7f", "text-anchor": "middle", "font-family": "Consolas, monospace", "font-size": 9});
  marking.textContent = label;
}

let marks = "";
for (let i = 0; i <= 152; i++) {
  const x = 40 + i * 12;
  if (i < 21 || i > 128) marks += "M" + x + " 36v" + (i % 5 ? 3 : 7);
  if (i < 40 || i > 111) marks += "M" + x + " 1043v-" + (i % 5 ? 3 : 6);
}
for (let i = 0; i < 111; i++) {
  if (i % 39 < 14) marks += "M1884 " + (56 + i * 8.8) + "h-" + (i % 5 ? 3 : 8);
}
for (const [x, y] of [[31,36],[1884,36],[31,1043],[1884,1043],[1641,88],[1884,88],[1475,70],[1502,419],[1884,425],[1533,742],[1542,995],[485,161]]) {
  marks += "M" + (x-7) + " " + y + "h14M" + x + " " + (y-7) + "v14";
}
document.querySelector("#registration-marks").setAttribute("d", marks);

// Source-pixel center at the outer edge of the extended index finger.
const fingertip = {fx: 9.5 / 1122, fy: 623 / 1402};
const tipX = hero.offsetLeft + hero.offsetWidth * fingertip.fx;
const tipY = hero.offsetTop + hero.offsetWidth * (1402 / 1122) * fingertip.fy;
const initialSeconds = new URLSearchParams(location.search).get("t");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let playing = initialSeconds === null && !reduced.matches;
let currentPhase = loopPhase(Number(initialSeconds));
let startTime = null;
let frame;
let drawLighting;
const listeners = new Set();

function loopPhase(seconds) {
  return ((seconds % duration) + duration) % duration / duration;
}

function updateHero() {
  const lit = state.character && state.lighting && drawLighting;
  hero.style.opacity = state.character && !lit ? "" : "0";
  heroLight.style.visibility = lit ? "" : "hidden";
}

function render() {
  const pulse = .5 + .5 * Math.cos(tau * currentPhase - .58);
  if (state.character && state.lighting && drawLighting) drawLighting(pulse);
  drawReasoning(currentPhase, tipX, tipY, pulse, state.graphics, state.lighting);
  if (state.plates) drawCharts(currentPhase);
}

function tick(now) {
  if (startTime === null) startTime = now - currentPhase * duration * 1000;
  currentPhase = loopPhase(Math.max(0, now - startTime) / 1000);
  render();
  frame = requestAnimationFrame(tick);
  for (const listener of listeners) listener(currentPhase * duration);
}

function setPlaying(next) {
  if (playing === next) return;
  playing = next;
  startTime = null;
  if (playing && drawLighting) frame = requestAnimationFrame(tick);
  else cancelAnimationFrame(frame);
}

window.__atlasInspector = {
  duration,
  aspect: '16 / 9',
  hasMesh: false,
  assetNote: '仅 1 张透明人物立绘，其余单侧受光、透视版画窗、RL 回溯流与图表均由代码绘制。',
  layers,
  setState(patch) {
    Object.assign(state, patch);
    for (const element of elements) {
      element.style.visibility = state[element.dataset.layer] ? '' : 'hidden';
    }
    document.documentElement.classList.toggle('paper-off', !state.paper);
    poster.classList.toggle('checker', state.checker && !state.paper);
    updateHero();
    render();
  },
  getState() { return { ...state }; },
  setPlaying,
  isPlaying() { return playing; },
  setTime(seconds) {
    currentPhase = Math.min(duration, Math.max(0, seconds)) / duration;
    startTime = null;
    render();
  },
  getTime() { return currentPhase * duration; },
  onTick(fn) { listeners.add(fn); }
};

reduced.addEventListener("change", () => {
  if (initialSeconds === null) setPlaying(!reduced.matches);
});

AtlasMaterialLoading.run(AtlasMaterialLoading.image(hero), () => {
  drawLighting = createHeroLighting(hero, heroLight, fingertip.fx, fingertip.fy);
  drawEngravings(hero, document.querySelector("#copper-lens"), document.querySelector("#reverse-lens"));
  updateHero();
  render();
  if (playing) frame = requestAnimationFrame(tick);
});
