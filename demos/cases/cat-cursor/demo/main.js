// Main application bootstrap: wires all 7 unlocked animals, #play interactive playground
// (11-move live dock, 3D yarn ball, volume slider, macOS desktop files), #sheet sprite-sheet
// inspector & lazy rows, and the unlocked 1:1 square views (#x, #x-sheet, #x-mechanism).

import { CatRig } from './rig.js';
import { CatClips } from './clips.js';
import { registerDogs } from './animals-dog.js';
import { registerHamster } from './animals-hamster.js';
import { registerRabbit } from './animals-rabbit.js';
import { CatController } from './controller.js';
import { createAudio } from './audio.js';
import { createYarn } from './yarn.js';
import { createDesktop } from './desktop.js';

// Register all 5 unlocked species in exact upstream order
registerDogs(CatRig, CatClips);
registerHamster(CatRig, CatClips);
registerRabbit(CatRig, CatClips);

const byId = id => document.getElementById(id);
const { clips, names: clipNames } = CatClips;
const TAU = Math.PI * 2;
const SE = Math.sin(CatRig.ELEVATION);
const CE = Math.cos(CatRig.ELEVATION);
const PREVIEW_YAW = -Math.PI / 4;
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

const docEl = document.documentElement;
const reducedMQ = matchMedia('(prefers-reduced-motion: reduce)');
const isEmbedded = (() => { try { return window.self !== window.top; } catch { return true; } })();
docEl.classList.add('live');
docEl.style.setProperty('--tilt', SE);

// Helper to draw a single animation frame on any canvas
function drawClipFrame(ctx, clipName, phase, yaw, opts) {
  const prevAnimal = CatClips.animal;
  if (opts && opts.coat) CatClips.animal = CatRig.COATS[opts.coat].animal || 'cat';
  const pose = clips[clipName].pose(phase, yaw);
  CatClips.animal = prevAnimal;
  pose.root.yaw += yaw;
  CatRig.draw(ctx, pose, opts);
}

function fitCanvas(canvas, cssW, cssH) {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const ctx = canvas.getContext('2d');
  const pw = Math.round(cssW * dpr), ph = Math.round(cssH * dpr);
  if (canvas.width !== pw || canvas.height !== ph) {
    canvas.width = pw;
    canvas.height = ph;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

// Unlocked 7-animal switcher (black, orange, dog, pug, dachshund, hamster, rabbit)
const COAT_STORAGE_KEY = 'cat-cursor-coat';
const activeSpecies = () => CatRig.ANIMALS[CatRig.animal];
const speciesKind = () => activeSpecies().kind || CatRig.animal;

const urlCoat = new URLSearchParams(location.search).get('coat');
if (urlCoat && CatRig.COATS[urlCoat]) {
  CatRig.coat = urlCoat;
} else {
  try {
    const saved = localStorage.getItem(COAT_STORAGE_KEY);
    if (CatRig.COATS[saved]) CatRig.coat = saved;
  } catch {}
}
CatClips.animal = CatRig.animal;

byId('cats').innerHTML = Object.entries(CatRig.COATS)
  .map(([id, info]) => `<button type="button" data-coat="${id}" aria-label="${info.label}" title="${info.label}"><canvas aria-hidden="true"></canvas></button>`)
  .join('');

function renderAnimalBadges() {
  for (const btn of byId('cats').children) {
    const ctx = fitCanvas(btn.firstChild, 44, 44);
    btn.setAttribute('aria-pressed', String(btn.dataset.coat === CatRig.coat));
    ctx.clearRect(0, 0, 44, 44);
    ctx.save();
    ctx.beginPath();
    ctx.arc(22, 22, 21, 0, TAU);
    ctx.clip();
    const badge = CatRig.ANIMALS[CatRig.COATS[btn.dataset.coat].animal || 'cat'].badge || [25, 61, 0.66];
    drawClipFrame(ctx, 'sit', 0, PREVIEW_YAW, { x: badge[0], y: badge[1], scale: badge[2], shadow: false, coat: btn.dataset.coat });
    ctx.restore();
  }
}

function togglePicker(open) {
  byId('cats').classList.toggle('open', open);
  const current = byId('cats').querySelector('[aria-pressed=true]');
  if (current) current.setAttribute('aria-expanded', String(open));
}

// Viewport, routes, and 1:1 square metrics
const mainCanvas = byId('cat');
let viewW = innerWidth, viewH = innerHeight;
let mainCtx = fitCanvas(mainCanvas, viewW, viewH);
let touchMode = matchMedia('(hover: none)').matches;
let viewMode = '';
let postMode = false;
const sq = { x: 0, y: 0, q: 0 };

const isCompact = () => Math.min(viewW, viewH) < 560;
const sqUnit = () => Math.min(1, sq.q / 600);
const sqPad = () => Math.max(16 * sqUnit(), sq.q * 0.055);
const baseScale = () => (postMode && viewMode === 'play' ? 1.16 * Math.max(0.8, sqUnit()) : viewMode !== 'play' && viewMode ? 0.85 : isCompact() ? 1.3 : 1.16);
const petScale = () => baseScale() * (activeSpecies().scale || 1);
const introScale = () => (postMode ? Math.min(sq.q / 200, (stageBottom() - stageTop()) / 150, 3.9) : Math.min(viewW / 185, (viewH - 220) / 138, 3.9));

const ROUTES = {
  '#sheet': ['sheet', false],
  '#x': ['play', true],
  '#x-sheet': ['sheet', true],
  '#x-mechanism': ['rig', true],
};
const parseRoute = () => ROUTES[location.hash] || ['play', false];
const routeHash = (mode, isPost) => (isPost ? { play: '#x', sheet: '#x-sheet', rig: '#x-mechanism' }[mode] : '#' + mode);

const stageTop = () => (postMode ? sq.y + 62 * sqUnit() : isCompact() ? 62 : 74);
const stageBottom = () => (postMode ? sq.y + sq.q - 246 * sqUnit() - sqPad() : (byId('moves').offsetTop || viewH - 144) - 16);

const startX = () => viewW / 2 - 34;
const startY = () => viewH * 0.54;
const sheetStartY = 98;

const controller = CatController.create({
  x: startX(),
  y: parseRoute()[0] === 'sheet' ? sheetStartY : startY(),
  scale: petScale(),
  reducedMotion: reducedMQ.matches,
});
controller.setBounds(viewW, viewH);

let petState = 'idle';
let prevPetPos = null;
let mousePt = null;
let lastSnap = null;
controller.on('state', ev => { petState = ev.state; });

// Yarn toy & paw-hit ripples
const yarn = createYarn({ SE, CE });
const ripples = [];

controller.on('hit', ({ side, x, y }) => {
  if (viewMode !== 'play') return;
  const sc = petScale(), b = yarn.b;
  const yaw = lastSnap ? lastSnap.pose.root.yaw : PREVIEW_YAW;
  if (!reducedMQ.matches) ripples.push({ x, y, t: 0, s: side === 'both' ? sc * 1.4 : sc });
  const dx = b.x - x, dz = b.z - y / SE;
  const d = Math.hypot(dx, dz);
  if (d > b.r + 26 * sc) return;
  const sideBias = side === 'both' ? 0 : side === 'left' ? -0.22 : 0.22;
  const ang = yaw + sideBias;
  const pull = d > 4 ? 0.45 / d : 0;
  const vx = Math.sin(ang) + dx * pull;
  const vz = Math.cos(ang) + dz * pull;
  const len = Math.hypot(vx, vz) || 1;
  const impulse = (760 + 160 * sc) * (side === 'both' ? 1.4 : 1);
  b.vx *= 0.2; b.vz *= 0.2;
  yarn.push((vx / len) * impulse, (vz / len) * impulse, 210);
});

function collideCatWithYarn(snap, dt) {
  const sc = snap.scale, b = yarn.b;
  const yaw = snap.pose.root.yaw;
  const pz = snap.y / SE;
  const cx = snap.x + Math.sin(yaw) * 6 * sc;
  const cz = pz + Math.cos(yaw) * 6 * sc;
  const vx = prevPetPos ? (snap.x - prevPetPos.x) / dt : 0;
  const vz = prevPetPos ? (pz - prevPetPos.z) / dt : 0;
  prevPetPos = { x: snap.x, z: pz };
  if (b.y > b.r * 1.5) return;
  const dx = b.x - cx, dz = b.z - cz;
  const dist = Math.hypot(dx, dz) || 1;
  const minDist = 13 * sc + b.r;
  if (dist >= minDist) return;
  const nx = dx / dist, nz = dz / dist;
  const rel = (vx - b.vx) * nx + (vz - b.vz) * nz;
  b.x += nx * (minDist - dist);
  b.z += nz * (minDist - dist);
  if (rel > 0) yarn.push(nx * rel * 1.12, nz * rel * 1.12, rel > 500 ? 90 : 0);
}

// 11-move action dock + unlocked 12th Square-mode animal cycler (#swap)
const MOVES = [
  { id: 'move', mouse: 'Move', touch: 'Walk', clip: 'walk', still: 0.3, s: 1, states: ['walk', 'run'] },
  { id: 'left', mouse: 'Left click', touch: 'Tap', clip: 'pawLeft', still: 0.27, s: 1, states: ['pawLeft'] },
  { id: 'right', mouse: 'Right click', touch: 'Long press', clip: 'pawRight', still: 0.27, s: 1, states: ['pawRight'] },
  { id: 'both', mouse: 'Middle click', touch: 'Three fingers', clip: 'pawBoth', still: 0.27, s: 0.94, states: ['pawBoth'] },
  { id: 'drag', mouse: 'Drag yarn', touch: 'Drag yarn', clip: 'stretch', still: 0.2, s: 0.94, states: ['stretch'] },
  { id: 'load', mouse: 'Load', touch: 'Load', clip: 'loading', still: 0, s: 1, states: ['loading'] },
  { id: 'scroll', mouse: 'Scroll', touch: 'Two fingers', clip: 'roll', still: 0.86, s: 1, states: ['roll'] },
  { id: 'meow', mouse: 'Volume', touch: 'Meow', clip: 'meow', still: 0.4, s: 0.84, states: ['meow'] },
  { id: 'gentle', mouse: 'Shake gently', touch: 'Shake gently', clip: 'purr360', still: 0.18, s: 0.94, states: ['purr360'] },
  { id: 'hard', mouse: 'Shake hard', touch: 'Shake hard', clip: 'spinFall', still: 0.74, s: 0.84, states: ['spinFall'] },
  { id: 'rest', mouse: 'Rest', touch: 'Rest', clip: 'sleep', still: 0.4, s: 1, states: ['sit', 'lieDown', 'sleep'] },
];

byId('moves').innerHTML = MOVES
  .map(m => `<button type="button" id="move-${m.id}"><i></i><canvas aria-hidden="true"></canvas><span></span></button>`)
  .join('') + '<button type="button" id="swap"><i></i><canvas aria-hidden="true"></canvas><span></span></button>';

const swapBtn = byId('swap');
const nextCoatId = () => {
  const list = Object.keys(CatRig.COATS);
  return list[(list.indexOf(CatRig.coat) + 1) % list.length];
};
swapBtn.onclick = () => {
  const btn = document.querySelector(`#cats [data-coat="${nextCoatId()}"]`);
  if (btn) btn.click();
};
for (const ev of ['pointerdown', 'pointerup']) swapBtn.addEventListener(ev, e => e.stopPropagation());

function renderSwapPreview() {
  const cv = swapBtn.querySelector('canvas');
  const w = cv.clientWidth, h = cv.clientHeight;
  const next = nextCoatId();
  if (!w) return;
  const ctx = fitCanvas(cv, w, h);
  const sc = h / 132;
  ctx.clearRect(0, 0, w, h);
  drawClipFrame(ctx, 'idle', 0, PREVIEW_YAW, {
    x: w / 2,
    y: h * 0.805,
    scale: sc * (CatRig.ANIMALS[CatRig.COATS[next].animal || 'cat'].scale || 1),
    coat: next,
  });
  swapBtn.querySelector('span').textContent = CatRig.COATS[next].label.replace(/striped |Golden (?=h)/, '').replace(/^h/, 'H');
}

function updateMoveLabels() {
  for (const m of MOVES) {
    const label = touchMode
      ? (m.id === 'meow' && { dog: 'Bark', hamster: 'Squeak', rabbit: 'Thump' }[speciesKind()]) || m.touch
      : m.mouse;
    if (m.text.textContent !== label) m.text.textContent = label;
  }
}

const LOAD_DEMO_DUR = 4;
let moveTickParity = false;
let loadTimer = 0;
let idleShowcaseTimer = 0;
let idleShowcaseIdx = -1;

function triggerMove(id) {
  if (id === 'load') {
    stopAutoDrag();
    loadTimer = loadTimer > 0 ? 0 : LOAD_DEMO_DUR;
    controller.setLoading(loadTimer > 0);
    return;
  }
  if (loadTimer > 0) { loadTimer = 0; controller.setLoading(false); }
  if (id === 'drag' && viewMode === 'play') { startAutoDrag(); return; }
  stopAutoDrag();
  if (id === 'meow') nudgeVolume();
  controller.trigger({
    move: 'walk', left: 'pawLeft', right: 'pawRight', both: 'pawBoth',
    gentle: 'purr360', hard: 'spinFall', scroll: 'roll', meow: 'meow', drag: 'stretch', rest: 'lieDown',
  }[id]);
}

for (const m of MOVES) {
  m.el = byId('move-' + m.id);
  m.cv = m.el.querySelector('canvas');
  m.text = m.el.querySelector('span');
  m.disc = m.el.querySelector('i');
  m.el.addEventListener('click', () => triggerMove(m.id));
  m.el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') m.hover = true; });
  m.el.addEventListener('pointerleave', () => { m.hover = false; });
  for (const ev of ['pointerdown', 'pointerup']) m.el.addEventListener(ev, e => e.stopPropagation());
}

addEventListener('keydown', e => {
  if ((e.key || '').toLowerCase() !== 'l' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || intro.on) return;
  if (e.target.closest && e.target.closest('input[type=text]')) return;
  triggerMove('load');
});
byId('move-load').setAttribute('aria-keyshortcuts', 'L');

function renderMoveIcon(m, phase) {
  const w = m.cv.clientWidth, h = m.cv.clientHeight;
  if (!w) return;
  const ctx = fitCanvas(m.cv, w, h);
  const sc = (h / 132) * m.s;
  ctx.clearRect(0, 0, w, h);
  drawClipFrame(ctx, m.clip, phase, PREVIEW_YAW, { x: w / 2 + (m.clip === 'loading' ? -6 * sc : 0), y: h * 0.805, scale: sc });
}

function tickMoves(dt) {
  idleShowcaseTimer += dt;
  moveTickParity = !moveTickParity;
  const active = MOVES.find(m => (loadTimer > 0 ? m.id === 'load' : m.states.includes(petState)));
  if (!reducedMQ.matches && idleShowcaseTimer > 2.6) {
    idleShowcaseTimer = -1.2;
    idleShowcaseIdx = (idleShowcaseIdx + 1) % MOVES.length;
    MOVES[idleShowcaseIdx].solo = 0;
  }
  for (const m of MOVES) {
    const isOn = m === active;
    const isHover = m.hover || (m.el === document.activeElement && m.el.matches(':focus-visible'));
    if (isOn !== m.on) {
      m.on = isOn;
      m.el.classList.toggle('on', isOn);
      if (m.id !== 'load') {
        if (isOn) m.el.setAttribute('aria-current', 'true');
        else m.el.removeAttribute('aria-current');
      }
    }
    const clip = clips[m.clip];
    let phase = m.still;
    if ((isOn || isHover) && !reducedMQ.matches) {
      m.clock = (m.clock || 0) + dt;
      m.solo = null;
      const total = clip.duration + (clip.loop ? 0 : 0.5);
      const t = m.clock % total;
      phase = clip.loop ? t / clip.duration : Math.min(1, t / clip.duration);
    } else if (m.solo != null) {
      m.clock = 0;
      m.solo += dt;
      const total = clip.loop ? Math.max(1, Math.round(2.2 / clip.duration)) * clip.duration : clip.duration;
      if (m.solo < total) phase = (m.still + m.solo / clip.duration) % 1;
      else m.solo = null;
      idleShowcaseTimer = Math.min(idleShowcaseTimer, 0);
    } else {
      m.clock = 0;
    }
    if (phase !== m.shown && (phase === m.still || moveTickParity)) {
      m.shown = phase;
      renderMoveIcon(m, phase);
    }
  }
  const loadProg = loadTimer > 0 ? 1 - loadTimer / LOAD_DEMO_DUR : 0;
  const loadBtn = MOVES.find(m => m.id === 'load');
  if (loadProg !== loadBtn.p) {
    loadBtn.p = loadProg;
    loadBtn.el.setAttribute('aria-pressed', String(loadProg > 0));
    loadBtn.disc.style.background = loadProg > 0 ? `conic-gradient(var(--amber) ${loadProg * 100}%, #d0d0cd 0)` : '';
  }
}

// Audio engine
const audio = createAudio({ CatRig, getKind: speciesKind, buttonEl: byId('sound') });
controller.on('hit', e => audio.paw(e.side));
controller.on('meow', e => audio.meow(e.loud));
controller.on('state', e => audio.change(e.state, e.prev));

// Vertical volume slider (reacts to keyboard volume keys, drag, and Volume move demo)
const vol = { el: byId('vol'), level: 50, mute: false, shown: 50, id: null, hide: 0, back: 0 };
try {
  const saved = localStorage.getItem('cat-cursor-volume');
  if (saved != null && +saved >= 0 && +saved <= 100) vol.level = +saved;
} catch {}

function paintVolume(val) {
  const muted = vol.mute || val <= 0;
  vol.shown = val;
  vol.el.classList.toggle('mute', vol.mute);
  vol.el.setAttribute('aria-valuenow', String(Math.round(val)));
  vol.el.setAttribute('aria-valuetext', vol.mute ? 'Muted' : `${Math.round(val)}%`);
  vol.el.firstElementChild.style.transform = `scaleY(${val / 100})`;
  for (const [cls, show] of [['w1', !muted], ['w2', !muted && val > 50], ['x', muted]]) {
    vol.el.querySelector('.' + cls).style.display = show ? '' : 'none';
  }
}

function showVolume() {
  clearTimeout(vol.hide);
  vol.el.classList.toggle('on', viewMode === 'play');
  vol.hide = setTimeout(() => { if (vol.id == null) vol.el.classList.remove('on'); }, 1600);
}

function setVolume(val) {
  clearTimeout(vol.back);
  vol.level = clamp(val, 0, 100);
  paintVolume(vol.level);
  showVolume();
  try { localStorage.setItem('cat-cursor-volume', String(vol.level)); } catch {}
}

function nudgeVolume() {
  clearTimeout(vol.back);
  paintVolume(vol.level > 80 ? vol.level - 20 : vol.level + 20);
  showVolume();
  vol.back = setTimeout(() => { paintVolume(vol.level); showVolume(); }, 800);
}

function positionVolume() {
  const top = stageTop(), span = stageBottom() - top;
  const w = postMode ? Math.max(28, sq.q * 0.042) : isCompact() ? 32 : 40;
  const h = Math.min(postMode ? sq.q * 0.32 : isCompact() ? 200 : 230, span - 28);
  const left = postMode ? sq.x + Math.max(10, sq.q * 0.071 - w / 2) : isCompact() ? 14 : 28;
  const topPx = postMode ? top + span - Math.min(sq.q * 0.29, span / 2) - h / 2 : top + (span - h) / 2;
  Object.assign(vol.el.style, { left: `${left}px`, top: `${topPx}px`, width: `${w}px`, height: `${h}px` });
}

function dragVolume(ev) {
  const r = vol.el.getBoundingClientRect();
  const prev = vol.level;
  const next = clamp(Math.round(((r.bottom - ev.clientY) / r.height) * 100), 0, 100);
  vol.mute = false;
  setVolume(next);
  if (next !== prev) controller.meow(next > prev ? 1 : 0);
}

addEventListener('keydown', e => {
  const m = /Volume(Up|Down|Mute)$/.exec(e.key || '') || /Volume(Up|Down|Mute)$/.exec(e.code || '');
  if (!m) return;
  if (m[1] === 'Mute') { if (!e.repeat) vol.mute = !vol.mute; setVolume(vol.level); }
  else { vol.mute = false; setVolume(vol.level + (m[1] === 'Up' ? 2 : -2)); }
}, true);

vol.el.addEventListener('pointerdown', e => {
  e.stopPropagation();
  if (e.button || vol.id != null) return;
  vol.id = e.pointerId;
  vol.el.classList.add('held');
  try { vol.el.setPointerCapture(e.pointerId); } catch {}
  dragVolume(e);
});
vol.el.addEventListener('pointermove', e => { if (e.pointerId === vol.id) dragVolume(e); else showVolume(); });
for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  vol.el.addEventListener(ev, e => {
    e.stopPropagation();
    if (e.pointerId === vol.id) { vol.id = null; vol.el.classList.remove('held'); showVolume(); }
  });
}
vol.el.addEventListener('keydown', e => {
  const delta = { ArrowUp: 2, ArrowRight: 2, ArrowDown: -2, ArrowLeft: -2 }[e.key];
  if (!delta) return;
  e.preventDefault();
  vol.mute = false;
  setVolume(vol.level + delta);
  controller.meow(delta > 0 ? 1 : 0);
});
paintVolume(vol.level);

// macOS Finder desktop files
const desktop = createDesktop({
  container: byId('view-play'),
  getLayout() {
    const k = postMode ? Math.max(0.72, sqUnit()) : isCompact() ? 0.86 : 1;
    const x = postMode ? sq.x : 0;
    const w = postMode ? sq.q : viewW;
    const top = stageTop(), bottom = stageBottom();
    return { k, x, y: top, w: w - 92 * k, h: Math.max(0, bottom - top - 100 * k), stageX: x, stageY: sq.y, stageW: w, bottom, post: postMode, squareSize: sq.q };
  },
  isReady: () => inputAttached && !intro.on,
  isTouch: () => touchMode,
});

// Canvas dirty rects, intro sequence, and drag / auto-drag state
let dirtyRects = [];
const intro = { t: 0, on: false, faded: false, k: 0 };
let overCtx = null, overDirty = null;
let menuShrink = 0, yarnUnder = false, dotAlpha = 0, inputAttached = false;
const hoverMQ = matchMedia('(any-hover: hover)');
let drag = null;
const TOUCH_LIFT = 44;
let autoDrag = null;

function petBox(snap) {
  const s = snap.scale;
  return [snap.x - 118 * s, snap.y - 168 * s, snap.x + 118 * s, snap.y + 74 * s];
}

function clearDirty() {
  for (const [x0, y0, x1, y1] of dirtyRects) {
    const ix = Math.floor(x0), iy = Math.floor(y0);
    mainCtx.clearRect(ix, iy, Math.ceil(x1) - ix, Math.ceil(y1) - iy);
  }
  dirtyRects = [];
  if (overDirty) {
    const [x0, y0, x1, y1] = overDirty;
    overCtx.clearRect(Math.floor(x0), Math.floor(y0), Math.ceil(x1 - x0) + 2, Math.ceil(y1 - y0) + 2);
    overDirty = null;
  }
}

function drawRipple(r) {
  const u = r.t / 0.5;
  const ease = 1 - Math.pow(1 - u, 3);
  const rad = r.s * (8 + 34 * ease);
  mainCtx.beginPath();
  mainCtx.ellipse(r.x, r.y, rad, rad * SE, 0, 0, TAU);
  mainCtx.fillStyle = `rgba(0,0,0,${0.07 * (1 - u)})`;
  mainCtx.fill();
  mainCtx.lineWidth = 2.5 * (1 - u) + 0.5;
  mainCtx.strokeStyle = `rgba(246,246,243,${1 - u})`;
  mainCtx.stroke();
  dirtyRects.push([r.x - rad - 3, r.y - rad, r.x + rad + 3, r.y + rad]);
}

function drawHotspotDot(snap, dt) {
  const show = mousePt && !touchMode && !intro.on && snap.away > (petState === 'spinFall' || petState === 'purr360' ? 16 : 70);
  dotAlpha += ((show ? 1 : 0) - dotAlpha) * (1 - Math.exp(-dt / (show ? 0.1 : 0.06)));
  if (dotAlpha < 0.02) { dotAlpha = 0; return; }
  const { x, y } = snap.hotspot;
  for (const [rad, a] of [[7.5, 0.1], [6, 0.18], [4.5, 0.32]]) {
    mainCtx.beginPath();
    mainCtx.arc(x, y, rad, 0, TAU);
    mainCtx.fillStyle = `rgba(60,60,58,${a * dotAlpha})`;
    mainCtx.fill();
  }
  dirtyRects.push([x - 9, y - 9, x + 9, y + 9]);
}

function ensureInputAttached() {
  if (inputAttached || (intro.on && intro.t < 1.8)) return;
  inputAttached = true;
  controller.attach(window);
  if (mousePt && !touchMode) controller.pointerMove(mousePt.x, mousePt.y, performance.now());
}

function stepIntro(dt) {
  intro.t += dt;
  const big = introScale(), target = petScale();
  if (intro.t > 1.6 && loadTimer === 0 && !intro.faded) {
    intro.faded = true;
    controller.setLoading(false);
  }
  const u = ss((intro.t - 1.8) / 0.75);
  intro.k = reducedMQ.matches ? (u > 0.5 ? 1 : 0) : u;
  controller.setScale(big + (target - big) * intro.k);
  if (intro.t > 1.8) ensureInputAttached();
  if (intro.t > 2.55) {
    intro.on = false;
    controller.setScale(target);
  }
}

function hitYarn(ev) {
  const ctr = yarn.center(), b = yarn.b;
  const d = Math.hypot(ev.clientX - ctr.x, ev.clientY - ctr.y);
  if (ev.pointerType === 'aim') return d < b.r + 34;
  if (Math.hypot(b.vx, b.vz) > 25 && d < b.r + 130) return true;
  return d < b.r + (ev.pointerType === 'mouse' ? 14 : 20) || b.tail.some(p => Math.hypot(ev.clientX - p.x, ev.clientY - p.z * SE) < 12);
}

function beginGrab() {
  if (!drag || drag.on) return;
  clearTimeout(drag.late);
  if (!inputAttached || intro.on) { drag.late = setTimeout(beginGrab, 50); return; }
  const r = yarn.b.r;
  if (drag.touch) controller.pointerMove(drag.px, drag.py - TOUCH_LIFT, performance.now());
  const ok = drag.what === 'yarn'
    ? controller.grab({ height: (r * 1.45) / petScale(), dy: r * CE })
    : controller.grab({ height: 2, dy: 0 });
  if (ok) drag.on = true;
  else if (drag.what !== 'file') drag = null;
}

function startAutoDrag() {
  if (autoDrag || (drag && drag.on)) return;
  if (!inputAttached || intro.on) { controller.trigger('stretch'); return; }
  const ctr = yarn.center();
  autoDrag = {
    t: 0, wait: 0, x: ctr.x, y: ctr.y,
    dir: ctr.x > viewW / 2 ? -1 : 1,
    w: postMode ? sq.q * 0.4 : Math.min(300, viewW * 0.5),
    h: Math.min(110, (ctr.y - stageTop()) * 0.4),
    from: mousePt && !touchMode ? { x: mousePt.x, y: mousePt.y } : null,
  };
  controller.pointerMove(ctr.x, ctr.y, performance.now());
}

function stepAutoDrag(snap, dt) {
  const ctr = yarn.center();
  if (!drag) {
    autoDrag.wait += dt;
    autoDrag.x = ctr.x; autoDrag.y = ctr.y;
    controller.pointerMove(ctr.x, ctr.y, performance.now());
    if (snap.away > 40 && autoDrag.wait < 2.5) return;
    if (!controller.grab({ height: (yarn.b.r * 1.45) / petScale(), dy: yarn.b.r * CE })) { stopAutoDrag(); return; }
    drag = { id: -1, what: 'yarn', on: true, t: 0 };
  }
  autoDrag.t += dt;
  const u = clamp((autoDrag.t - 0.35) / 2.9, 0, 1);
  const ang = u * u * (3 - 2 * u) * TAU;
  controller.pointerMove(
    autoDrag.x + (autoDrag.dir * autoDrag.w * (1 - Math.cos(ang))) / 2,
    autoDrag.y - (autoDrag.h * (1 - Math.cos(ang))) / 2 - autoDrag.h * 0.35 * Math.sin(ang),
    performance.now(),
  );
  if (autoDrag.t > 3.6) stopAutoDrag();
}

function stopAutoDrag() {
  if (!autoDrag) return;
  autoDrag = null;
  if (drag && drag.id === -1) {
    drag = null;
    controller.drop();
    yarn.b.vx = yarn.b.vz = 0;
  }
  if (mousePt && !touchMode) controller.pointerMove(mousePt.x, mousePt.y, performance.now());
}

function endDrag(ev) {
  if (!drag || ev.pointerId !== drag.id) return;
  const d = drag, b = yarn.b;
  drag = null;
  clearTimeout(d.late);
  if (d.file) {
    d.file.el.classList.remove('drag');
    if (!d.moved && ev.type === 'pointerup') desktop.open(d.file, d.x, d.y);
  }
  if (d.on) {
    controller.drop();
    if (d.what === 'yarn') {
      const spd = Math.hypot(b.vx, b.vz);
      const keep = spd < 60 ? 0 : Math.min(1, 1100 / spd);
      b.vx *= keep; b.vz *= keep;
    }
  } else if (ev.type === 'pointerup' && inputAttached) {
    controller.press('left', d.x, d.y, performance.now());
  }
}

for (const ev of ['pointermove', 'pointerdown']) {
  addEventListener(ev, e => {
    const touch = e.pointerType !== 'mouse';
    if (!touch && (!hoverMQ.matches || (!mousePt && e.type === 'pointermove' && !e.clientX && !e.clientY))) {
      e.stopImmediatePropagation();
      return;
    }
    if (touch !== touchMode) { touchMode = touch; updateMoveLabels(); }
    if (touch && (viewMode !== 'play' || (e.target.closest && e.target.closest('header, #tabs')))) e.stopPropagation();
    if (!touch) mousePt = { x: e.clientX, y: e.clientY };
    if (e.type === 'pointerdown' && intro.on) intro.t = Math.max(intro.t, 1.6);
  }, { capture: true, passive: true });
}

addEventListener('pointerdown', e => {
  if (autoDrag) stopAutoDrag();
  if (drag || e.button !== 0 || e.ctrlKey) return;
  const touch = e.pointerType !== 'mouse';
  const insideMenu = e.target.closest && e.target.closest('.mm, .mw, .file input');
  const fileEl = e.target.closest && e.target.closest('.file');
  const what = insideMenu
    ? ''
    : viewMode === 'play' && !(e.target.closest && e.target.closest('button, a')) && hitYarn(e)
      ? 'yarn'
      : fileEl ? 'file'
      : !touch && e.target === byId('scrub') ? 'slider' : '';
  if (!what) return;
  e.stopPropagation();
  drag = { id: e.pointerId, what, x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, touch, on: false, t: 0, late: setTimeout(beginGrab, 220) };
  if (what === 'file') {
    const r = fileEl.getBoundingClientRect();
    drag.file = fileEl.file;
    drag.dx = r.left - e.clientX;
    drag.dy = r.top - e.clientY;
  }
}, { capture: true });

addEventListener('pointermove', e => {
  if (autoDrag) {
    if (e.pointerType === 'mouse') { mousePt = { x: e.clientX, y: e.clientY }; e.stopPropagation(); }
    return;
  }
  if (!drag || e.pointerId !== drag.id) return;
  if (!drag.touch && !(e.buttons & 1)) { endDrag(e); return; }
  drag.px = e.clientX; drag.py = e.clientY;
  const slop = drag.touch ? 9 : 4;
  if (drag.file && (drag.moved || Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > slop)) {
    drag.moved = true;
    drag.file.el.classList.add('drag');
    desktop.move(drag.file, e.clientX + drag.dx, e.clientY + drag.dy);
  }
  if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > slop) beginGrab();
  if (drag && drag.on && drag.touch) controller.pointerMove(e.clientX, e.clientY - TOUCH_LIFT, performance.now());
}, { capture: true, passive: true });

addEventListener('pointerup', endDrag, { capture: true });
addEventListener('pointercancel', endDrag, { capture: true });
addEventListener('blur', () => { if (drag) endDrag({ pointerId: drag.id, type: 'blur' }); });
addEventListener('contextmenu', e => e.preventDefault());
reducedMQ.addEventListener('change', () => controller.setReducedMotion(reducedMQ.matches));

function tickPet(dt, nowMs) {
  const visible = viewMode === 'play' || (!touchMode && (mousePt || (!postMode && viewW >= 760 && scrollY < 30)));
  if (intro.on) stepIntro(dt);
  if (loadTimer > 0) {
    loadTimer = Math.max(0, loadTimer - dt);
    if (!loadTimer) controller.setLoading(false);
  }
  clearDirty();
  if (!visible) { lastSnap = null; audio.frame(''); return; }

  if (!intro.on && !(drag && drag.on)) {
    const overMenu = desktop.on(mousePt) ? 1 : 0;
    if (menuShrink !== overMenu) {
      menuShrink = Math.abs(overMenu - menuShrink) < 0.01 ? overMenu : menuShrink + (overMenu - menuShrink) * (1 - Math.exp(-dt / 0.07));
      controller.setScale(petScale() * (1 - 0.42 * menuShrink));
    }
  }

  const snap = (lastSnap = controller.update(dt, nowMs));
  audio.frame(petState);

  if (intro.on) {
    const k = intro.k || 0, big = introScale();
    snap.x = viewW / 2 - 14 * big * (1 - k) + (snap.x - viewW / 2) * k;
    snap.y = ((stageTop() + stageBottom()) / 2) * (1 - k) + 48 * big * (1 - k) + snap.y * k;
  }

  if (viewMode === 'play') {
    if (autoDrag) stepAutoDrag(snap, dt);
    const draggingYarn = !!(drag && drag.on && drag.what === 'yarn');
    const b = yarn.b;
    if (draggingYarn) {
      drag.t += dt;
      const g = snap.grip ? snap.grip.g : 0;
      const hx = snap.hotspot.x, hy = snap.hotspot.y + b.r * CE;
      const lerp = Math.max(1 - Math.exp(-dt / 0.035), Math.min(1, drag.t / 0.3));
      const yaw = snap.pose.root.yaw;
      const gx = snap.grip ? snap.grip.x + Math.sin(yaw) * b.r * 0.85 : 0;
      const gy = snap.grip ? snap.grip.y + Math.cos(yaw) * b.r * 0.85 * SE : 0;
      const tx = hx + (gx - hx) * g, ty = hy + (gy - hy) * g;
      yarn.carry(b.x + (tx - b.x) * lerp, b.z + (ty / SE - b.z) * lerp, dt);
      prevPetPos = null;
    } else if (!intro.on && !(mousePt && !touchMode && !autoDrag && hitYarn({ clientX: mousePt.x, clientY: mousePt.y, pointerType: 'aim' }))) {
      collideCatWithYarn(snap, dt);
    } else {
      prevPetPos = null;
    }
    yarnUnder = (draggingYarn && !!snap.grip) || (yarnUnder && !!snap.grip) || (yarnUnder && Math.hypot(b.x - snap.x, b.z - snap.y / SE) < 30 * snap.scale + b.r);
    yarn.step(dt, draggingYarn);
    for (let i = ripples.length; i--;) {
      ripples[i].t += dt;
      if (ripples[i].t >= 0.5) ripples.splice(i, 1);
      else drawRipple(ripples[i]);
    }
  }

  const aboveWindows = viewMode === 'play' && desktop.busy;
  if (byId('over').hidden === aboveWindows) {
    byId('over').hidden = !aboveWindows;
    if (aboveWindows) overCtx = fitCanvas(byId('over'), viewW, viewH);
  }
  if (!aboveWindows) drawHotspotDot(snap, dt);

  const yarnInFront = viewMode === 'play' && !yarnUnder && yarn.b.z * SE > snap.y;
  if (viewMode === 'play' && !yarnInFront) yarn.draw(mainCtx);
  const inSquare = postMode && snap.x > sq.x && snap.x < sq.x + sq.q && snap.y > sq.y && snap.y < sq.y + sq.q;
  CatRig.draw(aboveWindows ? overCtx : mainCtx, snap.pose, {
    x: snap.x,
    y: snap.y,
    scale: snap.scale,
    view: inSquare ? [sq.x, sq.y, sq.x + sq.q, sq.y + sq.q] : [0, 0, viewW, viewH],
  });
  if (yarnInFront) yarn.draw(mainCtx);

  if (aboveWindows) overDirty = petBox(snap);
  else dirtyRects.push(petBox(snap));
  if (viewMode === 'play') dirtyRects.push(yarn.box2());
}

// Sprite sheet inspector (#sheet) & Square sprite sheet / mechanism (#x-sheet, #x-mechanism)
const DIR_NAMES = ['down', 'down right', 'right', 'up right', 'up', 'up left', 'left', 'down left'];
const DIR_GRID = [5, 4, 3, 6, null, 2, 7, 0, 1];
const SPEEDS = [0.25, 0.5, 1];
const player = { clip: 'walk', dir: 6, on: !reducedMQ.matches, speed: 1, bones: false, clock: 0, frame: 0, seen: true };
const playerYaw = () => (player.dir * Math.PI) / 4;
const framePhase = (clip, idx) => (clip.loop ? idx / clip.frames : idx / (clip.frames - 1));
const pillBtn = (attrs, html, pressed) => `<button type="button" class="b" ${attrs} aria-pressed="${!!pressed}">${html}</button>`;

byId('clips').innerHTML = clipNames
  .map(name => (name === 'wake' || name === 'spinFall' ? '<hr aria-hidden="true">' : '') + pillBtn(`data-clip="${name}"`, clips[name].label))
  .join('');
byId('dirs').innerHTML = DIR_GRID
  .map(d => (d == null ? '<p></p>' : pillBtn(`data-dir="${d}" aria-label="Facing ${DIR_NAMES[d]}"`, `<svg viewBox="0 0 20 20" style="transform:rotate(${180 - d * 45}deg)"><path d="M10 16V4M5 9l5-5 5 5"/></svg>`)))
  .join('');
byId('speed').innerHTML = SPEEDS.map(s => pillBtn(`data-speed="${s}" aria-label="Speed ${s}"`, `${s}x`)).join('');

const markPressed = (containerId, key, val) => {
  for (const el of byId(containerId).children) {
    if (el.dataset[key] != null) el.setAttribute('aria-pressed', String(el.dataset[key] === String(val)));
  }
};

let lastPlayerKey = '';
function syncPlayerUI() {
  const clip = clips[player.clip];
  markPressed('clips', 'clip', player.clip);
  markPressed('dirs', 'dir', player.dir);
  markPressed('speed', 'speed', player.speed);
  byId('bones').setAttribute('aria-pressed', String(player.bones));
  byId('scrub').max = String(clip.frames - 1);
  byId('run').setAttribute('aria-label', player.on ? 'Pause' : 'Play');
  byId('run').querySelector('path').setAttribute('d', player.on ? 'M5.5 4h2.500v12H5.500zM12 4h2.500v12H12z' : 'M6 4l10 6-10 6z');
  lastPlayerKey = '';
}

function selectClip(name, frame = 0) {
  player.clip = name;
  player.frame = frame;
  player.clock = framePhase(clips[name], frame) * clips[name].duration;
  syncPlayerUI();
}

function stepFrame(idx) {
  const total = clips[player.clip].frames;
  player.on = false;
  selectClip(player.clip, (idx + total) % total);
}

byId('clips').onclick = e => {
  const btn = e.target.closest('[data-clip]');
  if (!btn) return;
  selectClip(btn.dataset.clip);
  if (!reducedMQ.matches) { player.on = true; syncPlayerUI(); }
};
byId('dirs').onclick = e => { const b = e.target.closest('[data-dir]'); if (b) { player.dir = +b.dataset.dir; syncPlayerUI(); invalidateRows(); } };
byId('speed').onclick = e => { const b = e.target.closest('[data-speed]'); if (b) { player.speed = +b.dataset.speed; syncPlayerUI(); } };
byId('bones').onclick = () => { player.bones = !player.bones; syncPlayerUI(); invalidateRows(); };
byId('run').onclick = () => { player.on = !player.on; syncPlayerUI(); };
byId('prev').onclick = () => stepFrame(player.frame - 1);
byId('next').onclick = () => stepFrame(player.frame + 1);
byId('scrub').oninput = e => stepFrame(+e.target.value);

const CELL_FIT = { run: [138, 13], spinFall: [138, 7], lieDown: [122, 11], sit: [118, 7], loading: [118, 7], pawLeft: [118, -8], pawRight: [118, -8], pawBoth: [118, -4] };
const rows = clipNames.map(name => {
  const clip = clips[name];
  const sec = document.createElement('section');
  sec.innerHTML = `<h3>${clip.label}<span class="meta"></span></h3><div class="strip"><div class="over" hidden></div><div class="now" hidden></div><canvas role="img" aria-label="${clip.label}, frame by frame"></canvas></div>`;
  byId('rows').append(sec);
  const row = { name, el: sec, cv: sec.querySelector('canvas'), now: sec.querySelector('.now'), over: sec.querySelector('.over'), meta: sec.querySelector('.meta'), done: false, near: false };
  const cellAt = e => {
    const r = row.cv.getBoundingClientRect();
    return Math.floor((e.clientX - r.left) / row.cw) + row.cols * Math.floor((e.clientY - r.top) / row.ch);
  };
  row.cv.addEventListener('pointermove', e => {
    const idx = cellAt(e);
    row.over.hidden = e.pointerType !== 'mouse' || !(idx >= 0 && idx < row.n);
    if (!row.over.hidden) placeStripDot(row, row.over, idx);
  });
  row.cv.addEventListener('pointerleave', () => { row.over.hidden = true; });
  row.cv.addEventListener('click', e => {
    const idx = cellAt(e);
    if (idx >= 0 && idx < row.n) {
      player.on = false;
      selectClip(name, row.frames[idx]);
      scrollTo({ top: 0, behavior: reducedMQ.matches ? 'auto' : 'smooth' });
    }
  });
  return row;
});

function placeStripDot(row, el, idx) {
  const w = row.s * 88;
  Object.assign(el.style, {
    width: `${w}px`,
    height: `${w * SE}px`,
    left: `${((idx % row.cols) + 0.5) * row.cw + row.dx * Math.sin(playerYaw()) - w / 2}px`,
    top: `${Math.floor(idx / row.cols) * row.ch + row.ch * 0.81 - (w * SE) / 2}px`,
  });
}

function updateRowHighlight() {
  for (const row of rows) {
    const isCur = row.name === player.clip;
    if (row.now.hidden === isCur) row.now.hidden = !isCur;
    if (!isCur || !row.frames) continue;
    let idx = row.n - 1;
    while (idx > 0 && row.frames[idx] > player.frame) idx--;
    placeStripDot(row, row.now, idx);
  }
}

function invalidateRows() {
  for (const row of rows) row.done = false;
  lastPlayerKey = '';
}

function layoutRows() {
  const w = byId('rows').clientWidth;
  if (!w) return;
  for (const row of rows) {
    const clip = clips[row.name];
    row.cols = w >= 1100 ? 16 : w >= 640 ? 8 : 4;
    row.n = Math.min(clip.frames, w >= 640 ? 16 : 8);
    row.w = w;
    row.cw = w / row.cols;
    row.s = row.cw / (CELL_FIT[row.name] || [118])[0];
    row.dx = (CELL_FIT[row.name] || [0, 0])[1] * row.s;
    row.ch = Math.round((row.cw / 118) * 132);
    row.h = row.ch * Math.ceil(row.n / row.cols);
    row.frames = Array.from({ length: row.n }, (_, i) => (clip.loop ? Math.floor((i * clip.frames) / row.n) : Math.round((i * (clip.frames - 1)) / (row.n - 1))));
    row.cv.style.height = `${row.h}px`;
    row.meta.textContent = `${row.n < clip.frames ? row.n + ' of ' : ''}${clip.frames} frames, ${+clip.duration.toFixed(2)} s`;
  }
  invalidateRows();
}

function renderRow(row) {
  const ctx = fitCanvas(row.cv, row.w, row.h);
  const clip = clips[row.name];
  ctx.clearRect(0, 0, row.w, row.h);
  row.frames.forEach((f, i) => drawClipFrame(ctx, row.name, framePhase(clip, f), playerYaw(), {
    x: ((i % row.cols) + 0.5) * row.cw + row.dx * Math.sin(playerYaw()),
    y: Math.floor(i / row.cols) * row.ch + row.ch * 0.81,
    scale: row.s,
    debug: player.bones,
  }));
  row.done = true;
}

function tickPlayer(dt) {
  const clip = clips[player.clip];
  if (player.on) {
    player.clock += dt * player.speed;
    const total = clip.duration + (clip.loop ? 0 : 0.6);
    if (player.clock >= total) player.clock %= total;
    const u = Math.min(player.clock / clip.duration, 1);
    player.frame = Math.min(clip.frames - 1, clip.loop ? Math.floor(u * clip.frames) : Math.round(u * (clip.frames - 1)));
  }
  const phase = Math.min(player.clock / clip.duration, 1);
  const key = `${player.clip}|${phase}|${player.dir}|${player.bones}|${CatRig.coat}`;
  if (key === lastPlayerKey) return;
  lastPlayerKey = key;
  byId('frame').textContent = `Frame ${player.frame + 1} of ${clip.frames}`;
  byId('scrub').value = String(player.frame);
  updateRowHighlight();
  if (!player.seen) return;

  const cv = byId('view');
  const w = cv.clientWidth, h = cv.clientHeight;
  if (!w || !h) return;
  const ctx = fitCanvas(cv, w, h);
  const sc = Math.min(w / 158, h / 146);
  const cy = h * 0.79;
  const ringR = 66 * sc;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#e0e0dd';
  ctx.beginPath();
  ctx.ellipse(w / 2, cy, ringR, ringR * SE, 0, 0, TAU);
  ctx.fill();
  for (let d = 0; d < 8; d++) {
    const a = (d * Math.PI) / 4;
    const r = ringR * 0.9;
    const isCur = d === player.dir;
    ctx.fillStyle = isCur ? '#E9B53A' : '#bdbdba';
    ctx.beginPath();
    ctx.ellipse(w / 2 + Math.sin(a) * r, cy + Math.cos(a) * r * SE, isCur ? 9 : 4, (isCur ? 9 : 4) * SE, 0, 0, TAU);
    ctx.fill();
  }
  drawClipFrame(ctx, player.clip, phase, playerYaw(), { x: w / 2, y: cy, scale: sc, debug: player.bones, view: [0, 0, w, h] });
}

const stripObserver = new IntersectionObserver(entries => {
  for (const e of entries) {
    if (e.target === byId('view')) { player.seen = e.isIntersecting; lastPlayerKey = ''; }
    else rows.find(r => r.el === e.target).near = e.isIntersecting;
  }
}, { rootMargin: '300px 0px' });
stripObserver.observe(byId('view'));
for (const row of rows) stripObserver.observe(row.el);

// Square Sprite sheet view (#x-sheet)
const sqSheet = { one: '', done: 0, cv: byId('sq-sheet').querySelector('canvas'), t: 0, cells: [] };
const SQ_SCALE = { stretch: 0.92, meow: 0.76, spinFall: 0.8, run: 0.92, purr360: 0.92, sleep: 0.95 };
byId('sq-clips').innerHTML = clipNames
  .map(name => `<button type="button" data-clip="${name}" aria-label="${clips[name].label}, all frames"><i></i>${clips[name].label}</button>`)
  .join('');

const SPECIES_CLIP_LABELS = {
  dog: { meow: 'Bark', purr360: 'Wag and turn' },
  hamster: { meow: 'Squeak', purr360: 'Wash the face' },
  rabbit: { meow: 'Thump', purr360: 'Jump for joy' },
};
const DEFAULT_CLIP_LABELS = Object.fromEntries(clipNames.map(k => [k, clips[k].label]));

function updateSpeciesClipLabels() {
  for (const key of ['meow', 'purr360']) {
    const label = (clips[key].label = (SPECIES_CLIP_LABELS[speciesKind()] || DEFAULT_CLIP_LABELS)[key]);
    const row = rows.find(r => r.name === key);
    byId('clips').querySelector(`[data-clip="${key}"]`).textContent = label;
    row.el.querySelector('h3').firstChild.data = label;
    row.cv.setAttribute('aria-label', `${label}, frame by frame`);
    const sqBtn = byId('sq-clips').querySelector(`[data-clip="${key}"]`);
    sqBtn.lastChild.data = label;
    sqBtn.setAttribute('aria-label', `${label}, all frames`);
  }
  if (sqSheet.one) byId('sq-one').querySelector('h2').textContent = clips[sqSheet.one].label;
}

function layoutSquareSheet() {
  const q = sq.q;
  const cells = (sqSheet.cells = []);
  const topH = 64 * sqUnit();
  const rowH = (q * 0.985 - topH) / 8;
  const oneH = (q * 0.985 - topH - 48 * sqUnit()) / 4;
  sqSheet.done = 0;
  const pickFrame = (name, i, total) => {
    const clip = clips[name];
    return clip.loop ? Math.floor((i * clip.frames) / total) : Math.round(((i + (total < 9 ? 0.5 : 0)) * (clip.frames - 1)) / (total < 9 ? total : total - 1));
  };
  const pushCell = (name, f, x, y, sc, bw, bh) => {
    const s = sc * (SQ_SCALE[name] || 1);
    const fit = CELL_FIT[name] || [118, 0];
    cells.push({ n: name, f, x: x + fit[1] * s * Math.sin(PREVIEW_YAW), y, s, box: [x - bw / 2, y - bh, x + bw / 2, y + bh * 0.3] });
  };
  if (sqSheet.one) {
    for (let i = 0; i < 16; i++) {
      pushCell(sqSheet.one, pickFrame(sqSheet.one, i, 16), q * (0.14 + 0.24 * (i % 4)), topH + 48 * sqUnit() + oneH * ((i >> 2) + 0.83), Math.min(1.16, oneH / 122), q * 0.24, oneH * 0.83);
    }
  } else {
    clipNames.forEach((name, idx) => {
      for (let i = 0; i < 4; i++) {
        pushCell(name, pickFrame(name, i, 4), q * (0.02 + 0.48 * (idx % 2) + 0.12 * (i + 0.5)), topH + rowH * ((idx >> 1) + 0.83), Math.min(0.75, rowH / 150), q * 0.13, rowH * 0.74);
      }
    });
  }
}

function setSquareClip(name) {
  sqSheet.one = name;
  sqSheet.t = 0;
  byId('sq-clips').hidden = !!name;
  byId('sq-one').hidden = !name;
  if (name) byId('sq-one').querySelector('h2').textContent = clips[name].label;
  layoutSquareSheet();
}

function tickSquareSheet(dt) {
  const ctx = fitCanvas(sqSheet.cv, sq.q, sq.q);
  const cells = sqSheet.cells;
  if (!sqSheet.done) ctx.clearRect(0, 0, sq.q, sq.q);
  for (let i = 0; i < 6 && sqSheet.done < cells.length; i++) {
    const c = cells[sqSheet.done++];
    drawClipFrame(ctx, c.n, framePhase(clips[c.n], c.f), PREVIEW_YAW, { x: c.x, y: c.y, scale: c.s, view: c.box });
  }
  if (!reducedMQ.matches) sqSheet.t += dt;
  const setDot = (el, cell) => {
    const w = cell.s * 88;
    const p = el.parentNode;
    el.style.cssText = `width:${w}px;height:${w * SE}px;left:${cell.x - p.offsetLeft - w / 2}px;top:${cell.y - p.offsetTop - (w * SE) / 2}px`;
  };
  if (sqSheet.one) {
    let dot = byId('sq-one').querySelector('i');
    if (!dot) byId('sq-one').prepend((dot = document.createElement('i')));
    const clip = clips[sqSheet.one];
    setDot(dot, cells[Math.floor((sqSheet.t / Math.max(clip.duration, 1.2)) * 16) % 16]);
  } else {
    for (const [idx, btn] of [...byId('sq-clips').children].entries()) {
      const cell = cells[idx * 4 + (Math.floor(sqSheet.t / 0.42 + (idx >> 1) * 0.5) % 4)];
      if (btn.at !== cell) {
        btn.at = cell;
        const parent = byId('sq-clips');
        const w = cell.s * 80;
        btn.firstChild.style.cssText = `width:${w}px;height:${w * SE}px;left:${cell.x - parent.offsetLeft - btn.offsetLeft - w / 2}px;top:${cell.y - parent.offsetTop - btn.offsetTop - (w * SE) / 2}px`;
      }
    }
  }
}

updateSpeciesClipLabels();
byId('sq-clips').onclick = e => { const b = e.target.closest('button'); if (b) setSquareClip(b.dataset.clip); };
byId('sq-one').querySelector('button').onclick = () => setSquareClip('');

// Animal picker interactions (all 7 coats unlocked)
byId('cats').addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const isOpen = byId('cats').classList.contains('open');
  const isDropdown = getComputedStyle(byId('pick')).width === '44px';
  togglePicker(!isOpen && isDropdown);
  if (btn.dataset.coat !== CatRig.coat) {
    CatRig.coat = btn.dataset.coat;
    CatClips.animal = CatRig.animal;
    try { localStorage.setItem(COAT_STORAGE_KEY, CatRig.coat); } catch {}
    renderAnimalBadges();
    updateMoveLabels();
    updateSpeciesClipLabels();
    invalidateRows();
    renderSwapPreview();
    sqSheet.done = 0;
    for (const m of MOVES) m.shown = null;
    if (!intro.on) controller.setScale(petScale());
    audio.swap();
  }
});
addEventListener('pointerdown', e => { if (byId('cats').classList.contains('open') && !e.target.closest('#cats')) togglePicker(false); }, true);
addEventListener('keydown', e => { if (e.key === 'Escape' && byId('cats').classList.contains('open')) togglePicker(false); });

// Layout & route management
let resetYarnOnLayout = false;
function computeSquareBox() {
  const headerH = innerHeight < 480 ? 52 : innerWidth <= 720 ? 60 : 72;
  const availH = innerHeight - headerH - 16;
  sq.q = Math.max(240, Math.floor(Math.min(innerWidth - 16, availH) / 2) * 2);
  sq.x = Math.round((innerWidth - sq.q) / 2);
  sq.y = Math.round(headerH + Math.max(0, availH - sq.q) / 2);
  docEl.style.setProperty('--q', `${sq.q}px`);
  docEl.style.setProperty('--u', `${sqUnit()}px`);
  docEl.style.setProperty('--pad', `${sqPad()}px`);
  docEl.style.setProperty('--m', `${Math.max(sq.q / 771, Math.min(1, (sq.q - 40) / 540))}px`);
  docEl.style.setProperty('--qx', `${sq.x}px`);
  docEl.style.setProperty('--qy', `${sq.y}px`);
}

function relayout() {
  computeSquareBox();
  viewW = innerWidth;
  viewH = innerHeight;
  mainCtx = fitCanvas(mainCanvas, viewW, viewH);
  mainCtx.clearRect(0, 0, viewW, viewH);
  dirtyRects = [];
  controller.setBounds(viewW, viewH);
  if (!intro.on) controller.setScale(petScale());
  menuShrink = 0;
  byId('over').hidden = true;
  if (viewMode === 'play') {
    yarn.bounds(postMode ? sq.x : 0, postMode ? sq.q : viewW, stageTop(), stageBottom(), postMode ? baseScale() : isCompact() ? 1.2 : 1.15, resetYarnOnLayout);
    resetYarnOnLayout = false;
  }
  prevPetPos = null;
  updateMoveLabels();
  renderAnimalBadges();
  for (const m of MOVES) m.shown = null;
  if (viewMode === 'play') positionVolume();
  else vol.el.classList.remove('on');
  desktop.leave();
  if (desktop.any) desktop.put();
  else if (viewMode === 'play') desktop.add('meow.txt', 'txt');
  if (viewMode === 'rig') syncPlayerUI();
  else if (postMode) { renderSwapPreview(); layoutSquareSheet(); }
  else if (viewMode === 'sheet') { layoutRows(); syncPlayerUI(); }
}

function applyRoute([mode, isPost]) {
  if (mode === viewMode && isPost === postMode) return;
  const first = !viewMode;
  const samePlay = viewMode === 'play' && postMode === isPost;
  viewMode = mode;
  postMode = isPost;
  docEl.classList.toggle('play', mode === 'play' || isPost);
  docEl.classList.toggle('post', isPost);
  byId('square').hidden = !isPost;
  byId('view-play').hidden = mode !== 'play';
  byId('view-sheet').hidden = mode !== 'sheet' || isPost;
  byId('sq-sheet').hidden = mode !== 'sheet' || !isPost;
  byId('sq-rig').hidden = mode !== 'rig';

  for (const link of document.querySelectorAll('nav a')) {
    if (!link.getAttribute('href').startsWith('#')) continue;
    if (isPost ? link.hash === '#x' : link.hash === '#' + mode) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  for (const btn of byId('tabs').children) {
    btn.setAttribute('aria-pressed', String(btn.dataset.tab === mode));
  }
  if (mode === 'rig') byId('sq-rig').append(byId('player'));
  else byId('view-sheet').prepend(byId('player'));

  scrollTo(0, 0);
  ripples.length = 0;
  resetYarnOnLayout = !samePlay;
  if (first && mode === 'play') {
    computeSquareBox();
    intro.on = true;
    controller.setLoading(true);
    controller.setScale(introScale());
  } else {
    intro.on = false;
    loadTimer = 0;
    controller.setLoading(false);
  }
  stopAutoDrag();
  if (drag) endDrag({ pointerId: drag.id, type: 'view' });
  ensureInputAttached();
  relayout();
  if (mode === 'sheet' && !isPost && !mousePt && !first) controller.pointerMove(startX(), sheetStartY, performance.now());
  else if (mode === 'play' && !mousePt && !first) controller.pointerMove(viewW / 2 - 20 * petScale(), (stageTop() + stageBottom()) / 2 + 20, performance.now());
}

function navigate(next) {
  if (next[0] === viewMode && next[1] === postMode) return;
  try {
    const hash = routeHash(...next);
    if (isEmbedded) history.replaceState(null, '', hash);
    else history.pushState(null, '', hash);
  } catch {}
  applyRoute(next);
}

let resizeRaf = 0;
addEventListener('resize', () => { cancelAnimationFrame(resizeRaf); resizeRaf = requestAnimationFrame(relayout); });
addEventListener('hashchange', () => applyRoute(parseRoute()));
document.querySelector('nav').addEventListener('click', e => {
  const link = e.target.closest('a');
  if (!link || !link.getAttribute('href').startsWith('#') || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  if (link.hash === '#x') navigate(['play', true]);
  else navigate([link.hash.slice(1), false]);
});
byId('tabs').addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (btn) navigate([btn.dataset.tab, true]);
});

let lastFrameTs = 0;
document.addEventListener('visibilitychange', () => { lastFrameTs = 0; });

function loop(ts) {
  requestAnimationFrame(loop);
  const dt = Math.min((ts - (lastFrameTs || ts - 16)) / 1000, 0.05);
  lastFrameTs = ts;
  if (dt <= 0) return;
  tickPet(dt, performance.now());
  if (viewMode === 'play') {
    tickMoves(dt);
  } else if (viewMode === 'rig') {
    tickPlayer(dt);
  } else if (postMode) {
    tickSquareSheet(dt);
  } else {
    tickPlayer(dt);
    const pending = rows.find(r => r.near && !r.done);
    if (pending) { renderRow(pending); updateRowHighlight(); }
  }
}

applyRoute(parseRoute());
requestAnimationFrame(loop);
