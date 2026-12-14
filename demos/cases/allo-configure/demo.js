/**
 * Allo Configure — Interactive 8/9-Step Font Subset Customizer
 * Clean zero-framework ESM orchestrating scroll-snap step choreography,
 * spring-physics morphing roundness slider, live KB budget & delta pills,
 * draggable welcome stickers, and context-aware right-stage previews.
 */

import {
  WEIGHT_NAMES,
  LETTER_OPTIONS,
  LANG_OPTIONS,
  EXTRA_OPTIONS,
  weightBucket,
  weightSpan,
  roundnessWord,
  hasMultipleWeights,
  buildSpec,
  estimateBuild,
  totalKBFor,
  fullBaselineKB,
  formatKB,
  groupManifestFiles,
  generateRecipeCSS,
  encodeConfigHash,
  decodeConfigHash,
} from './budget.js';
import { mountWelcomePile, createMarketingPoster } from './stickers.js';
import {
  createWalletApp,
  createCharacterPreview,
  createTextPreview,
  createReceiptPoster,
  RECEIPT_PALETTES,
} from './preview.js';

const REDUCED_MOTION = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const narrowQuery = matchMedia('(max-width: 860px)');
const isNarrow = () => narrowQuery.matches;

const rootEl = document.getElementById('cfg-root');
const dotsEl = document.getElementById('sp-dots');
const scenesEl = document.getElementById('sp-scenes');
const pileEl = document.getElementById('sp-pile');
const stageEl = document.getElementById('sp-stage');
const tabsWrapEl = document.getElementById('sp-tabs');
const pvSegEl = document.getElementById('pv-seg');
const fmtSegEl = document.getElementById('fmt-seg');
const nextBtn = document.getElementById('sp-next');
const nextLabelEl = document.getElementById('sp-next-label');
const nextArrowEl = document.getElementById('sp-next-arrow');
const kbBadgeEl = document.getElementById('sp-kb');
const pointsEl = document.getElementById('sp-points');
const underEl = document.getElementById('sp-under');
const copyBtn = document.getElementById('sp-copy');
const copyIconEl = document.getElementById('sp-copy-icon');
const copyLabelEl = document.getElementById('sp-copy-label');
const soundBtn = document.getElementById('cfg-sound');

// ============================================================================
// 1. KENNEY CC0 SOUND ENGINE
// ============================================================================
let soundEnabled = true;
let popIdx = 0;
const AUDIO_SRCS = {
  pop: ['assets/pop-0.wav', 'assets/pop-1.wav', 'assets/pop-2.wav', 'assets/pop-3.wav', 'assets/pop-4.wav'],
  drop: ['assets/drop.wav'],
  switch: ['assets/switch.wav'],
  copied: ['assets/copied.wav'],
};

function playSound(kind, { volume = 0.28, rate = 1 } = {}) {
  if (!soundEnabled) return;
  const list = AUDIO_SRCS[kind];
  if (!list) return;
  const src = kind === 'pop' ? list[popIdx++ % list.length] : list[0];
  try {
    const a = new Audio(src);
    a.volume = volume;
    if (rate !== 1) a.playbackRate = Math.max(0.6, Math.min(1.8, rate));
    a.play().catch(() => {});
  } catch { /* Ignore audio autoplay restrictions */ }
}

soundBtn.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  soundBtn.setAttribute('aria-pressed', String(soundEnabled));
  if (soundEnabled) playSound('switch');
});

// ============================================================================
// 2. STATE, UNDO/REDO & URL HASH PERSISTENCE
// ============================================================================
const DEFAULT_CFG = {
  rond: 50,
  weights: [400, 700],
  variable: false,
  size: 'text',
  files: null,
  alts: [],
  obliques: false,
  langs: [],
  extras: [],
  formats: ['woff2'],
};

const decoded = location.hash.startsWith('#cfg=') ? decodeConfigHash(location.hash.slice(5)) : null;

const state = {
  cfg: decoded?.cfg || structuredClone(DEFAULT_CFG),
  seed: decoded?.seed || (1 + Math.floor(Math.random() * 999999)),
  paletteIdx: Math.max(0, RECEIPT_PALETTES.findIndex(p => p.id === (decoded?.ink || 'bone'))),
  stepIndex: 0,
  furthestStep: 0,
  previewTab: 'app',
  weightsPreviewTab: 'text',
  hotOpt: null,
  lightWeightOverride: null,
  doneAt: Date.now(),
  lifting: false,
};

const historyStack = { past: [], future: [], pending: null };

function cloneCfg(c) {
  return {
    ...c,
    weights: [...c.weights],
    alts: [...c.alts],
    langs: [...c.langs],
    extras: [...c.extras],
    formats: [...c.formats],
  };
}

function updateCfg(patch, mode = 'step') {
  const prev = cloneCfg(state.cfg);
  const next = typeof patch === 'function' ? patch(cloneCfg(state.cfg)) : { ...cloneCfg(state.cfg), ...patch };
  if (JSON.stringify(prev) === JSON.stringify(next)) return;

  if (mode === 'live') {
    if (!historyStack.pending) historyStack.pending = prev;
  } else {
    const base = historyStack.pending || prev;
    historyStack.pending = null;
    if (JSON.stringify(base) !== JSON.stringify(next)) {
      historyStack.past.push(base);
      if (historyStack.past.length > 60) historyStack.past.shift();
      historyStack.future = [];
    }
  }
  state.cfg = next;
  onConfigChanged(mode === 'live');
}

function commitLiveCfg() {
  if (!historyStack.pending) return;
  if (JSON.stringify(historyStack.pending) !== JSON.stringify(state.cfg)) {
    historyStack.past.push(historyStack.pending);
    if (historyStack.past.length > 60) historyStack.past.shift();
    historyStack.future = [];
  }
  historyStack.pending = null;
}

window.addEventListener('keydown', ev => {
  if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'z') {
    ev.preventDefault();
    if (ev.shiftKey) {
      if (!historyStack.future.length) return;
      historyStack.past.push(cloneCfg(state.cfg));
      state.cfg = historyStack.future.shift();
    } else {
      if (!historyStack.past.length) return;
      historyStack.future.unshift(cloneCfg(state.cfg));
      state.cfg = historyStack.past.pop();
    }
    historyStack.pending = null;
    playSound('switch', { volume: 0.2 });
    onConfigChanged(false);
  }
});

// ============================================================================
// 3. STEP MODEL & SCROLL-SNAP CHOREOGRAPHY
// ============================================================================
const ALL_STEPS = [
  { id: 'hello', label: 'Hello' },
  { id: 'roundness', label: 'Roundness' },
  { id: 'weights', label: 'Weights' },
  { id: 'size', label: 'Size' },
  { id: 'letters', label: 'Letters' },
  { id: 'languages', label: 'Languages' },
  { id: 'extras', label: 'Extras' },
  { id: 'packaging', label: 'Files' },
  { id: 'done', label: 'Get it' },
];

function getActiveSteps() {
  const showPackaging = hasMultipleWeights(state.cfg);
  return ALL_STEPS.filter(s => showPackaging || s.id !== 'packaging');
}

function getCurrentStep() {
  const steps = getActiveSteps();
  return steps[Math.min(state.stepIndex, steps.length - 1)];
}

function getCurrentPreviewTab() {
  return getCurrentStep().id === 'weights' ? state.weightsPreviewTab : state.previewTab;
}

function setCurrentPreviewTab(tab) {
  if (getCurrentStep().id === 'weights') state.weightsPreviewTab = tab;
  else state.previewTab = tab;
}

function syncSceneVisibility() {
  const showPackaging = hasMultipleWeights(state.cfg);
  const pkgEl = scenesEl.querySelector('[data-step="packaging"]');
  if (pkgEl) pkgEl.hidden = !showPackaging;

  const steps = getActiveSteps();
  steps.forEach((step, idx) => {
    const el = scenesEl.querySelector(`[data-step="${step.id}"]`);
    if (el) el.dataset.scene = String(idx);
  });
}

let cancelLift = () => {};
let targetScrollStep = null;
let settledStep = 0;

function runStep0To1Lift(onDone) {
  const sceneEls = [...scenesEl.querySelectorAll('.sp-scene:not([hidden])')];
  if (sceneEls.length < 2) { onDone(); return () => {}; }
  const offset = sceneEls[1].offsetTop;
  let finished = false;
  scenesEl.style.scrollSnapType = 'none';
  const anims = sceneEls.slice(0, 2).map(el => el.animate(
    [{ transform: 'none' }, { transform: `translateY(${-offset}px)` }],
    { duration: 1400, easing: 'cubic-bezier(0.5, -0.3, 0.2, 1)', fill: 'forwards' }
  ));

  const settle = () => {
    if (finished) return;
    finished = true;
    anims.forEach(a => a.cancel());
    scenesEl.scrollTop = offset;
    scenesEl.style.scrollSnapType = '';
    scenesEl.removeEventListener('wheel', settle);
    scenesEl.removeEventListener('pointerdown', settle);
    onDone();
  };

  scenesEl.addEventListener('wheel', settle, { passive: true });
  scenesEl.addEventListener('pointerdown', settle);
  anims[0].finished.then(settle, () => {});
  return settle;
}

function goToStep(nextIdx, { instant = false } = {}) {
  syncSceneVisibility();
  const steps = getActiveSteps();
  const clamped = Math.max(0, Math.min(steps.length - 1, nextIdx));
  if (clamped === state.stepIndex && !instant) return;

  cancelLift();
  const prevIdx = state.stepIndex;
  state.stepIndex = clamped;
  state.furthestStep = Math.max(state.furthestStep, clamped);
  targetScrollStep = clamped;

  if (steps[clamped].id === 'done') {
    state.doneAt = Date.now();
  }

  if (isNarrow()) {
    targetScrollStep = null;
    settledStep = clamped;
    scenesEl.scrollTop = 0;
    renderNav();
    renderPreview();
    return;
  }

  if (prevIdx === 0 && clamped === 1 && !instant && !REDUCED_MOTION()) {
    state.lifting = true;
    renderNav();
    renderPreview();
    cancelLift = runStep0To1Lift(() => {
      state.lifting = false;
      settledStep = 1;
      targetScrollStep = null;
      renderPreview();
    });
    return;
  }

  const targetEl = scenesEl.querySelector(`[data-scene="${clamped}"]`);
  if (targetEl) {
    if (instant || REDUCED_MOTION()) {
      scenesEl.scrollTop = targetEl.offsetTop;
      settledStep = clamped;
      targetScrollStep = null;
    } else {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
  renderNav();
  renderPreview();
}

// Desktop scroll-snap tracking
let scrollSettleTimer = 0;
scenesEl.addEventListener('scroll', () => {
  if (isNarrow() || state.lifting) return;
  const visibleScenes = [...scenesEl.querySelectorAll('.sp-scene:not([hidden])')];
  clearTimeout(scrollSettleTimer);
  scrollSettleTimer = setTimeout(() => {
    targetScrollStep = null;
    const mid = scenesEl.scrollTop + scenesEl.clientHeight / 2;
    const idx = visibleScenes.reduce((best, el, i) => (el.offsetTop <= mid ? i : best), 0);
    settledStep = idx;
    if (idx !== state.stepIndex) {
      state.stepIndex = idx;
      state.furthestStep = Math.max(state.furthestStep, idx);
      renderNav();
      renderPreview();
    }
  }, 130);

  if (targetScrollStep !== null) return;
  const curEl = visibleScenes[settledStep];
  if (!curEl) return;
  const delta = scenesEl.scrollTop - curEl.offsetTop;
  const thresh = scenesEl.clientHeight * 0.06;
  const approx = delta < -thresh
    ? settledStep - 1
    : delta > curEl.offsetHeight - scenesEl.clientHeight + thresh
      ? settledStep + 1
      : settledStep;
  const clamped = Math.max(0, Math.min(visibleScenes.length - 1, approx));
  if (clamped !== state.stepIndex) {
    state.stepIndex = clamped;
    state.furthestStep = Math.max(state.furthestStep, clamped);
    renderNav();
    renderPreview();
  }
}, { passive: true });

// ============================================================================
// 4. FLOATING +N / -N KB DELTA PILLS (.sp-points)
// ============================================================================
let prevTotalKB = Math.round(totalKBFor(state.cfg));
let deltaCounter = 0;

function triggerKBDelta() {
  const nextKB = Math.round(totalKBFor(state.cfg));
  const diff = nextKB - prevTotalKB;
  prevTotalKB = nextKB;
  if (!diff || state.stepIndex === 0) return;

  deltaCounter++;
  const tilt = (deltaCounter % 2 ? -1 : 1) * (4 + ((deltaCounter * 37) % 6));
  const badge = document.createElement('b');
  badge.className = diff > 0 ? 'up' : 'down';
  badge.style.setProperty('--tilt', `${tilt}deg`);
  badge.textContent = `${diff > 0 ? '+' : '−'}${formatKB(Math.abs(diff))}`;
  badge.addEventListener('animationend', ev => {
    if (ev.animationName === 'sp-fade') badge.remove();
  });
  pointsEl.appendChild(badge);
  while (pointsEl.children.length > 4) pointsEl.firstElementChild.remove();
}

function deltaLabel(patch) {
  const cur = Math.round(totalKBFor(state.cfg));
  const next = Math.round(totalKBFor({ ...state.cfg, ...patch }));
  const diff = next - cur;
  if (!diff) return 'Same size';
  return `${diff > 0 ? '+' : '−'}${formatKB(Math.abs(diff))}`;
}

// ============================================================================
// 5. STEP 1: SPRING-PHYSICS MORPHING ROUNDNESS SLIDER (.rs)
// ============================================================================
const rsEl = document.getElementById('rond-slider');
const rsTrackEl = document.getElementById('rs-track');
const rsThumbEl = document.getElementById('rs-thumb');
const rsWordEl = document.getElementById('rs-word');
const rsWordLabelEl = document.getElementById('rs-word-label');

const RS_STOPS = [0, 50, 100];
let rsThumbW = isNarrow() ? 104 : 136;
let rsHeld = false;
let rsPopped = false;
let rsPopTimer = 0;
let rsGrabOffset = 0;
let rsLastWord = roundnessWord(state.cfg.rond);

// Damped spring state for floating badge & thumb velocity squash
const spring = { x: state.cfg.rond, v: 0, tx: state.cfg.rond, tv: 0, raf: 0, lastT: 0 };

function paintSliderSpring() {
  const width = rsTrackEl.clientWidth;
  if (!width) return;
  const travel = Math.max(1, width - rsThumbW);
  const reduced = REDUCED_MOTION();
  const tilt = reduced ? 0 : Math.max(-22, Math.min(22, (spring.v - (state.cfg.rond - spring.x) * 2) * 0.055));
  rsWordEl.style.transform = `translateX(${((spring.x / 100) * travel).toFixed(2)}px) rotate(${tilt.toFixed(2)}deg)`;

  const skew = reduced ? 0 : Math.max(-9, Math.min(9, spring.tv * 0.03));
  const squash = reduced ? 0 : Math.min(Math.abs(spring.tv) * 0.00028, 0.1);
  rsThumbEl.style.transform = `skewX(${(-skew).toFixed(2)}deg) scale(${(1 + squash).toFixed(4)}, ${(1 - squash).toFixed(4)})`;
}

function wakeSliderSpring() {
  if (spring.raf) return;
  spring.lastT = performance.now();
  const step = now => {
    const dt = Math.min(0.032, (now - spring.lastT) / 1000 || 0.016);
    spring.lastT = now;
    const target = state.cfg.rond;
    const active = rsHeld || rsPopped;
    const k = active ? 230 : 1400;
    const damp = active ? 15 : 62;
    for (let i = 0; i < 4; i++) {
      const h = dt / 4;
      spring.v += ((target - spring.x) * k - spring.v * damp) * h;
      spring.x += spring.v * h;
      spring.tv += ((target - spring.tx) * 900 - spring.tv * 34) * h;
      spring.tx += spring.tv * h;
    }
    if (REDUCED_MOTION() || (Math.abs(spring.v) + Math.abs(spring.tv) < 0.4 && Math.abs(target - spring.x) + Math.abs(target - spring.tx) < 0.05)) {
      spring.x = spring.tx = target;
      spring.v = spring.tv = 0;
      paintSliderSpring();
      spring.raf = 0;
      return;
    }
    paintSliderSpring();
    spring.raf = requestAnimationFrame(step);
  };
  spring.raf = requestAnimationFrame(step);
}

function syncRoundnessUI() {
  const val = Math.round(state.cfg.rond);
  rsThumbW = isNarrow() ? 104 : 136;
  rsEl.style.setProperty('--thumb', `${rsThumbW}px`);
  rsEl.style.setProperty('--p', (val / 100).toFixed(4));
  rsThumbEl.textContent = String(val);
  rsThumbEl.style.fontVariationSettings = `"ROND" ${val}`;
  const word = roundnessWord(val);
  rsWordLabelEl.style.fontVariationSettings = `"ROND" ${val}`;
  if (word !== rsLastWord) {
    rsLastWord = word;
    rsWordLabelEl.textContent = word;
    rsWordLabelEl.classList.remove('rs-word-pop');
    void rsWordLabelEl.offsetWidth;
    rsWordLabelEl.classList.add('rs-word-pop');
  } else {
    rsWordLabelEl.textContent = word;
  }
  rsTrackEl.setAttribute('aria-valuenow', String(val));
  rsTrackEl.setAttribute('aria-valuetext', `${val}, ${word}`);
  wakeSliderSpring();
}

function setRoundnessValue(raw, mode = 'live') {
  const next = Math.max(0, Math.min(100, Math.round(raw)));
  if (next === state.cfg.rond) return;
  if (Math.round(next / 5) !== Math.round(state.cfg.rond / 5)) {
    playSound('switch', { volume: 0.16, rate: 0.85 + (next / 100) * 0.4 });
  }
  updateCfg({ rond: next }, mode);
}

function roundnessFromClientX(clientX) {
  const rect = rsTrackEl.getBoundingClientRect();
  const raw = ((clientX - rect.left - rsThumbW / 2 - rsGrabOffset) / Math.max(1, rect.width - rsThumbW)) * 100;
  const snapped = RS_STOPS.find(s => Math.abs(s - raw) < 2.5);
  return snapped ?? raw;
}

function pulseWordBadge() {
  rsPopped = true;
  rsEl.classList.add('out');
  wakeSliderSpring();
  clearTimeout(rsPopTimer);
  rsPopTimer = setTimeout(() => {
    rsPopped = false;
    if (!rsHeld) rsEl.classList.remove('out');
    wakeSliderSpring();
  }, 900);
}

rsTrackEl.addEventListener('pointerenter', () => {
  if (!rsHeld) {
    rsPopped = true;
    rsEl.classList.add('out');
    wakeSliderSpring();
  }
});
rsTrackEl.addEventListener('pointerleave', () => {
  if (!rsHeld) {
    rsPopped = false;
    rsEl.classList.remove('out');
    wakeSliderSpring();
  }
});

rsTrackEl.addEventListener('pointerdown', ev => {
  if (ev.button) return;
  const thumbRect = rsThumbEl.getBoundingClientRect();
  const onThumb = ev.clientX >= thumbRect.left && ev.clientX <= thumbRect.right;
  rsGrabOffset = onThumb ? ev.clientX - (thumbRect.left + thumbRect.width / 2) : 0;
  rsHeld = true;
  rsEl.classList.add('held', 'out');
  rsTrackEl.focus({ preventScroll: true });
  rsTrackEl.setPointerCapture(ev.pointerId);
  wakeSliderSpring();
  if (!onThumb) setRoundnessValue(roundnessFromClientX(ev.clientX), 'live');
  playSound('drop', { volume: 0.22 });
});

rsTrackEl.addEventListener('pointermove', ev => {
  if (rsHeld && rsTrackEl.hasPointerCapture(ev.pointerId)) {
    setRoundnessValue(roundnessFromClientX(ev.clientX), 'live');
  }
});

const endRoundnessDrag = () => {
  if (!rsHeld) return;
  rsHeld = false;
  rsEl.classList.remove('held');
  pulseWordBadge();
  commitLiveCfg();
};
rsTrackEl.addEventListener('pointerup', endRoundnessDrag);
rsTrackEl.addEventListener('pointercancel', endRoundnessDrag);

rsTrackEl.addEventListener('keydown', ev => {
  const dir = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[ev.key];
  let next = null;
  if (dir) next = state.cfg.rond + dir * (ev.shiftKey ? 10 : 1);
  else if (ev.key === 'Home') next = 0;
  else if (ev.key === 'End') next = 100;
  if (next === null) return;
  ev.preventDefault();
  pulseWordBadge();
  setRoundnessValue(next, 'live');
});
rsTrackEl.addEventListener('keyup', commitLiveCfg);

new ResizeObserver(paintSliderSpring).observe(rsTrackEl);

// ============================================================================
// 6. OPTION CARDS (STEPS 2..7) + HOVER TIPS + DRAG-TUNING + BREATHE WAVE
// ============================================================================
const CHECK_SVG = '<svg class="sp-check" viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="11"/><path d="M6.4 11.4l3.1 3.1 6.1-6.5"/></svg>';

function cardHtml({ opt = '', type, name = '', checked, soft = false, disabled = false, drag = false, glyphHtml, title, note = '', pill = '' }) {
  const isTip = /KB|MB|^Same size$/.test(note);
  return `<label class="sp-card${soft ? ' soft' : ''}${drag ? ' drag' : ''}"${opt ? ` data-opt="${opt}"` : ''}>
    <input type="${type}"${name ? ` name="${name}"` : ''}${checked ? ' checked' : ''}${disabled ? ' disabled' : ''}>
    <span class="sp-g" aria-hidden="true">${glyphHtml}</span>
    <span class="sp-t"><b>${title}</b>${note && !isTip ? `<i>${note}</i>` : ''}</span>
    ${pill ? `<span class="sp-smaller">${pill}</span>` : ''}
    ${isTip ? `<span class="sp-tip">${note}</span>` : ''}
    ${CHECK_SVG}
  </label>`;
}

const weightsGridEl = document.getElementById('weights-grid');
const weightsAllEl = document.getElementById('weights-all-wrap');
const sizeListEl = document.getElementById('size-list');
const lettersGridEl = document.getElementById('letters-grid');
const langsGridEl = document.getElementById('langs-grid');
const extrasGridEl = document.getElementById('extras-grid');
const packagingListEl = document.getElementById('packaging-list');

// Breathing weight wave animation for "Weights 100–900"
let breatheRaf = 0;
function startBreatheWave() {
  cancelAnimationFrame(breatheRaf);
  if (REDUCED_MOTION()) return;
  const tick = now => {
    if (getCurrentStep().id === 'weights') {
      const letters = weightsAllEl.querySelectorAll('.breathe i');
      const len = letters.length;
      if (len) {
        const phase = now * 0.0022;
        letters.forEach((el, i) => {
          const wave = 0.5 + 0.5 * Math.sin((i / (len - 1)) * Math.PI * 1.4 - phase);
          const w = Math.round(140 + wave * 740);
          el.style.fontWeight = String(w);
        });
      }
    }
    breatheRaf = requestAnimationFrame(tick);
  };
  breatheRaf = requestAnimationFrame(tick);
}

function getPreviewMidWeight() {
  const spec = buildSpec(state.cfg);
  if (spec.kind === 'variable') {
    return Math.min(spec.axes.wght.max, Math.max(spec.axes.wght.min, 500));
  }
  const list = state.cfg.weights.length ? state.cfg.weights : [400, 700];
  return list.reduce((best, w) => (Math.abs(w - 500) < Math.abs(best - 500) ? w : best), list[0]);
}

function renderWeightsCards() {
  const cfg = state.cfg;
  const spec = buildSpec(cfg);
  const inVarRange = w => spec.kind === 'variable' && w >= spec.axes.wght.min && w <= spec.axes.wght.max;

  weightsGridEl.innerHTML = WEIGHT_NAMES.map(([bucket, name]) => {
    const pickedVal = cfg.variable ? undefined : cfg.weights.find(w => weightBucket(w) === bucket);
    const checked = pickedVal !== undefined;
    const nextWeights = cfg.variable
      ? [bucket]
      : checked
        ? cfg.weights.filter(w => w !== pickedVal)
        : [...cfg.weights, bucket].sort((a, b) => a - b);
    const note = cfg.variable || (inVarRange(bucket) && !checked)
      ? 'Included'
      : deltaLabel({ variable: false, weights: nextWeights });
    const displayW = pickedVal ?? bucket;

    return cardHtml({
      opt: `w${bucket}`,
      type: 'checkbox',
      checked,
      soft: !checked && inVarRange(bucket),
      drag: checked && bucket < 900,
      glyphHtml: `<span style="font-weight:${displayW};font-variation-settings:'ROND' ${cfg.rond}">${displayW}</span>`,
      title: name,
      note,
    });
  }).join('');

  // Check if "Every weight" is smaller than the current static selection (e.g. 4+ static weights)
  const curKB = totalKBFor(cfg);
  const nextVarPatch = { variable: !cfg.variable, files: !cfg.variable ? 'one' : null };
  const allKB = totalKBFor({ ...cfg, variable: true, files: 'one' });
  const everyIsSmaller = !cfg.variable && cfg.weights.length >= 4 && allKB < curKB;
  const breatheText = [...'Weights 100–900']
    .map((ch, i, arr) => `<i style="font-weight:${100 + Math.round((i / (arr.length - 1)) * 800)}">${ch}</i>`)
    .join('');

  weightsAllEl.innerHTML = cardHtml({
    opt: 'every-weight',
    type: 'checkbox',
    checked: cfg.variable,
    glyphHtml: `<span class="word breathe" style="font-variation-settings:'ROND' ${cfg.rond}">${breatheText}</span>`,
    title: 'Every weight',
    note: deltaLabel(nextVarPatch),
    pill: everyIsSmaller ? 'Smaller' : '',
  });
}

// Fine-tune horizontal drag on selected static weight cards (e.g. 400..499)
let weightDrag = null;
let suppressWeightClick = false;

weightsGridEl.addEventListener('pointerdown', ev => {
  if (ev.button) return;
  const card = ev.target.closest('.sp-card.drag[data-opt^="w"]');
  if (!card) return;
  const bucket = Number(card.dataset.opt.slice(1));
  const current = state.cfg.weights.find(w => weightBucket(w) === bucket);
  if (current === undefined || bucket >= 900) return;
  suppressWeightClick = false;
  weightDrag = { card, bucket, startX: ev.clientX, startVal: current, lastVal: current, moved: false };
});

weightsGridEl.addEventListener('pointermove', ev => {
  if (!weightDrag || !ev.buttons) return;
  const dx = ev.clientX - weightDrag.startX;
  if (!weightDrag.moved) {
    if (Math.abs(dx) < 5) return;
    weightDrag.moved = true;
    suppressWeightClick = true;
    weightDrag.startX = ev.clientX;
    weightDrag.card.setPointerCapture(ev.pointerId);
    return;
  }
  const [lo, hi] = weightSpan(weightDrag.bucket);
  const nextVal = Math.max(lo, Math.min(hi, Math.round(weightDrag.startVal + (ev.clientX - weightDrag.startX) * 0.5)));
  if (nextVal !== weightDrag.lastVal) {
    if (Math.round(nextVal / 5) !== Math.round(weightDrag.lastVal / 5)) {
      playSound('switch', { volume: 0.14, rate: 0.9 + ((nextVal - lo) / 100) * 0.4 });
    }
    weightDrag.lastVal = nextVal;
    const glyphSpan = weightDrag.card.querySelector('.sp-g span');
    if (glyphSpan) {
      glyphSpan.textContent = String(nextVal);
      glyphSpan.style.fontWeight = String(nextVal);
    }
    if (weightDrag.bucket < 500) state.lightWeightOverride = nextVal;
    updateCfg(c => ({
      ...c,
      weights: c.weights.map(w => (weightBucket(w) === weightDrag.bucket ? nextVal : w)),
    }), 'live');
  }
});

const finishWeightDrag = () => {
  if (!weightDrag) return;
  if (weightDrag.moved) commitLiveCfg();
  weightDrag = null;
};
weightsGridEl.addEventListener('pointerup', finishWeightDrag);
weightsGridEl.addEventListener('pointercancel', finishWeightDrag);
weightsGridEl.addEventListener('click', ev => {
  if (suppressWeightClick) {
    suppressWeightClick = false;
    ev.preventDefault();
    ev.stopPropagation();
  }
}, true);

weightsGridEl.addEventListener('change', ev => {
  const card = ev.target.closest('.sp-card[data-opt^="w"]');
  if (!card) return;
  const bucket = Number(card.dataset.opt.slice(1));
  const cfg = state.cfg;
  const picked = cfg.variable ? undefined : cfg.weights.find(w => weightBucket(w) === bucket);
  const nextWeights = cfg.variable
    ? [bucket]
    : picked !== undefined
      ? cfg.weights.filter(w => w !== picked)
      : [...cfg.weights, bucket].sort((a, b) => a - b);
  if (picked === undefined && bucket < 500) state.lightWeightOverride = bucket;
  playSound('pop', { volume: 0.24 });
  updateCfg({ variable: false, weights: nextWeights });
});

weightsAllEl.addEventListener('change', () => {
  playSound('pop', { volume: 0.24 });
  const nextVar = !state.cfg.variable;
  updateCfg({ variable: nextVar, files: nextVar ? 'one' : null });
});

function renderSizeCards() {
  const cfg = state.cfg;
  const bothSub = buildSpec({ ...cfg, size: 'both' }).kind === 'variable'
    ? 'Tightens on its own as the text gets bigger'
    : 'Comes as two families, Text and Display';

  const items = [
    ['display', 'Display', 'Tighter spacing, good for headlines', 32],
    ['text', 'Text', 'Roomier spacing, good for reading', 14],
    ['both', 'Both', bothSub, 20],
  ];

  sizeListEl.innerHTML = items.map(([id, title, sub, opsz]) => cardHtml({
    opt: `size-${id}`,
    type: 'radio',
    name: 'size',
    checked: cfg.size === id,
    glyphHtml: `<span class="size" style="font-weight:650;font-variation-settings:'ROND' ${cfg.rond}, 'opsz' ${opsz}">${title}</span>`,
    title: sub,
    note: cfg.size === id ? '' : deltaLabel({ size: id }),
  })).join('');
}

sizeListEl.addEventListener('change', ev => {
  const card = ev.target.closest('.sp-card[data-opt^="size-"]');
  if (!card) return;
  const id = card.dataset.opt.slice(5);
  playSound('pop', { volume: 0.24 });
  updateCfg({ size: id });
});

function renderLettersCards() {
  const cfg = state.cfg;
  const w = getPreviewMidWeight();
  lettersGridEl.innerHTML = LETTER_OPTIONS.map(item => cardHtml({
    opt: item.id,
    type: 'checkbox',
    checked: cfg.alts.includes(item.id),
    glyphHtml: `<span style="font-weight:${w};font-variation-settings:'ROND' ${item.id === 'ss05' ? 0 : cfg.rond};font-feature-settings:'${item.id}' 1">${item.sample}</span>`,
    title: item.name,
    note: 'Same size',
  })).join('');
}

lettersGridEl.addEventListener('change', ev => {
  const card = ev.target.closest('.sp-card[data-opt]');
  if (!card) return;
  const id = card.dataset.opt;
  const next = state.cfg.alts.includes(id)
    ? state.cfg.alts.filter(x => x !== id)
    : [...state.cfg.alts, id];
  playSound('pop', { volume: 0.24 });
  updateCfg({ alts: next });
});

function renderLangsCards() {
  const cfg = state.cfg;
  const w = getPreviewMidWeight();
  const english = cardHtml({
    type: 'checkbox',
    checked: true,
    disabled: true,
    glyphHtml: `<span class="word" style="font-weight:${w};font-variation-settings:'ROND' ${cfg.rond}">Hello</span>`,
    title: 'English',
    note: 'Always in',
  });
  const rest = LANG_OPTIONS.map(item => {
    const on = cfg.langs.includes(item.id);
    const nextLangs = on ? cfg.langs.filter(x => x !== item.id) : [...cfg.langs, item.id];
    return cardHtml({
      opt: item.id,
      type: 'checkbox',
      checked: on,
      glyphHtml: `<span class="word" style="font-weight:${w};font-variation-settings:'ROND' ${cfg.rond}">${item.hello}</span>`,
      title: item.name,
      note: deltaLabel({ langs: nextLangs }),
    });
  }).join('');
  langsGridEl.innerHTML = english + rest;
}

langsGridEl.addEventListener('change', ev => {
  const card = ev.target.closest('.sp-card[data-opt]');
  if (!card) return;
  const id = card.dataset.opt;
  const next = state.cfg.langs.includes(id)
    ? state.cfg.langs.filter(x => x !== id)
    : [...state.cfg.langs, id];
  playSound('pop', { volume: 0.24 });
  updateCfg({ langs: next });
});

function renderExtrasCards() {
  const cfg = state.cfg;
  const w = getPreviewMidWeight();
  const obliquesCard = cardHtml({
    opt: 'obliques',
    type: 'checkbox',
    checked: cfg.obliques,
    glyphHtml: `<span class="word" style="font-family:'Allo Oblique Weights','Allo',sans-serif;font-weight:500">Rg</span>`,
    title: 'Obliques',
    note: deltaLabel({ obliques: !cfg.obliques }),
  });

  const rest = EXTRA_OPTIONS.map(item => {
    const on = cfg.extras.includes(item.id);
    const nextExtras = on ? cfg.extras.filter(x => x !== item.id) : [...cfg.extras, item.id];
    return cardHtml({
      opt: item.id,
      type: 'checkbox',
      checked: on,
      glyphHtml: `<span class="word" style="font-weight:${w};font-variation-settings:'ROND' ${cfg.rond}${item.on ? `;font-feature-settings:${item.on}` : ''}">${item.sample}</span>`,
      title: item.name,
      note: deltaLabel({ extras: nextExtras }),
    });
  }).join('');

  extrasGridEl.innerHTML = obliquesCard + rest;
}

extrasGridEl.addEventListener('change', ev => {
  const card = ev.target.closest('.sp-card[data-opt]');
  if (!card) return;
  const id = card.dataset.opt;
  playSound('pop', { volume: 0.24 });
  if (id === 'obliques') {
    updateCfg({ obliques: !state.cfg.obliques });
  } else {
    const next = state.cfg.extras.includes(id)
      ? state.cfg.extras.filter(x => x !== id)
      : [...state.cfg.extras, id];
    updateCfg({ extras: next });
  }
});

function renderPackagingCards() {
  const cfg = state.cfg;
  const oneKB = totalKBFor({ ...cfg, files: 'one' });
  const eachKB = totalKBFor({ ...cfg, files: 'each' });
  const pct = Math.max(0, Math.round((1 - oneKB / Math.max(1, eachKB)) * 100));
  const wCount = cfg.variable ? 9 : cfg.weights.length;
  const sorted = cfg.variable ? [100, 900] : [...cfg.weights].sort((a, b) => a - b);
  const wMin = sorted[0] ?? 400;
  const wMax = sorted[sorted.length - 1] ?? 700;

  const oneGlyph = [...'One variable font']
    .map((ch, i, arr) => `<i style="font-weight:${Math.round(wMin + (i / (arr.length - 1)) * (wMax - wMin))}">${ch}</i>`)
    .join('');

  const eachDesc = cfg.size === 'both'
    ? `${wCount * 2} files, Text and Display for each weight`
    : `${wCount} files, one for each weight`;

  const effectiveFiles = cfg.files || ((cfg.variable || cfg.size === 'both') ? 'one' : 'each');

  packagingListEl.innerHTML = [
    cardHtml({
      opt: 'files-one',
      type: 'radio',
      name: 'files',
      checked: effectiveFiles === 'one',
      glyphHtml: `<span class="word breathe" style="font-variation-settings:'ROND' ${cfg.rond}">${oneGlyph}</span>`,
      title: 'All your weights, and any in between',
      pill: pct > 0 ? `${pct}% smaller!` : '',
      note: effectiveFiles === 'one' ? '' : deltaLabel({ files: 'one' }),
    }),
    cardHtml({
      opt: 'files-each',
      type: 'radio',
      name: 'files',
      checked: effectiveFiles === 'each',
      glyphHtml: `<span class="word" style="font-weight:${Math.max(wMax, 700)};font-variation-settings:'ROND' ${cfg.rond}">Individual files</span>`,
      title: eachDesc,
      note: effectiveFiles === 'each' ? '' : deltaLabel({ files: 'each' }),
    }),
  ].join('');
}

packagingListEl.addEventListener('change', ev => {
  const card = ev.target.closest('.sp-card[data-opt^="files-"]');
  if (!card) return;
  const val = card.dataset.opt.slice(6);
  playSound('pop', { volume: 0.24 });
  updateCfg({ files: val });
});

// Track hovered / focused option card for immediate .hot highlights in preview
let hotTouchTimer = 0;
function setHotOption(nextOpt) {
  if (nextOpt === state.hotOpt) return;
  state.hotOpt = nextOpt;
  const stepId = getCurrentStep().id;
  if (charControllers[stepId]) {
    charControllers[stepId].setHot(nextOpt);
  } else if (stepId === 'weights' && getCurrentPreviewTab() !== 'text') {
    applyStageTypeVars();
  }
}

scenesEl.addEventListener('pointerover', ev => {
  clearTimeout(hotTouchTimer);
  const opt = ev.target.closest('[data-opt]')?.dataset.opt ?? null;
  if (opt || ev.pointerType === 'mouse') setHotOption(opt);
});
scenesEl.addEventListener('pointerleave', ev => {
  clearTimeout(hotTouchTimer);
  if (ev.pointerType === 'mouse') setHotOption(null);
  else hotTouchTimer = setTimeout(() => setHotOption(null), 1800);
});
scenesEl.addEventListener('focusin', ev => {
  if (ev.target.matches(':focus-visible')) {
    setHotOption(ev.target.closest('[data-opt]')?.dataset.opt ?? null);
  }
});
scenesEl.addEventListener('focusout', () => setHotOption(null));

// ============================================================================
// 7. SLIDING SEGMENTED PILL CONTROLS (.al-seg)
// ============================================================================
function syncSegPill(segEl, instant = false) {
  const pill = segEl.querySelector('.al-seg-pill');
  const active = segEl.querySelector('button[aria-pressed="true"]');
  if (!pill || !active) return;
  if (instant) segEl.classList.remove('ready');
  pill.style.setProperty('--x', `${active.offsetLeft}px`);
  pill.style.setProperty('--w', `${active.offsetWidth}px`);
  if (instant) {
    requestAnimationFrame(() => segEl.classList.add('ready'));
  } else {
    segEl.classList.add('ready');
  }
}

new ResizeObserver(() => {
  syncSegPill(pvSegEl, true);
  syncSegPill(fmtSegEl, true);
}).observe(rootEl);

pvSegEl.addEventListener('click', ev => {
  const btn = ev.target.closest('button[data-pv]');
  if (!btn) return;
  setCurrentPreviewTab(btn.dataset.pv);
  playSound('pop', { volume: 0.22 });
  renderPreview();
});

fmtSegEl.addEventListener('click', ev => {
  const btn = ev.target.closest('button[data-fmt]');
  if (!btn) return;
  const f = btn.dataset.fmt;
  const formats = f === 'web' ? ['woff2'] : f === 'desktop' ? ['ttf'] : ['woff2', 'ttf'];
  playSound('pop', { volume: 0.22 });
  updateCfg({ formats });
});

// ============================================================================
// 8. RIGHT-STAGE PERSISTENT PREVIEW CONTROLLERS
// ============================================================================
const getThemeMode = () => rootEl.dataset.mode || 'light';

const walletCtrl = createWalletApp({ mode: getThemeMode(), onSound: k => playSound(k, { volume: 0.22 }) });
const posterCtrl = createMarketingPoster({ onSound: k => playSound(k, { volume: 0.24 }) });
const textCtrl = createTextPreview();
const charControllers = {
  letters: createCharacterPreview('letters'),
  languages: createCharacterPreview('languages'),
  extras: createCharacterPreview('extras'),
};
const receiptCtrl = createReceiptPoster({
  onCycleColor: () => {
    state.paletteIdx = (state.paletteIdx + 1) % RECEIPT_PALETTES.length;
    playSound('pop', { volume: 0.26 });
    renderPreview();
    syncUrlHash();
  },
});

let mountedStageKey = null;

function applyStageTypeVars() {
  const cfg = state.cfg;
  const spec = buildSpec(cfg);
  const wList = (cfg.variable
    ? WEIGHT_NAMES.map(([w]) => w)
    : (cfg.weights.length ? [...cfg.weights] : [400, 700])).sort((a, b) => a - b);

  const pickW = target => (
    spec.kind === 'variable'
      ? Math.min(spec.axes.wght.max, Math.max(spec.axes.wght.min, target))
      : wList.reduce((best, w) => (Math.abs(w - target) < Math.abs(best - target) ? w : best), wList[0])
  );

  // Hovering a weight card previews that weight live on App / Marketing
  let hoverW = null;
  if (getCurrentStep().id === 'weights' && getCurrentPreviewTab() !== 'text' && state.hotOpt?.startsWith('w')) {
    const bucket = Number(state.hotOpt.slice(1));
    hoverW = cfg.weights.find(w => weightBucket(w) === bucket) ?? bucket;
  }

  const lightPick = state.lightWeightOverride && !cfg.variable && cfg.weights.includes(state.lightWeightOverride)
    ? state.lightWeightOverride
    : null;
  const wBody = hoverW !== null && hoverW < 500 ? hoverW : (lightPick ?? pickW(400));
  const wBold = Math.max(hoverW ?? 0, (cfg.variable || !cfg.weights.length) ? pickW(700) : wList[wList.length - 1]);
  const wMid = Math.max(wBody, pickW(550));

  const opsz = cfg.size === 'display' ? 32 : cfg.size === 'text' ? 14 : null;
  const fvs = `"ROND" ${cfg.rond}${opsz ? `, "opsz" ${opsz}` : ''}`;
  const isExtraOn = id => (state.furthestStep < 6 && id !== 'tnum') || cfg.extras.includes(id);
  const feats = [
    ...cfg.alts.map(a => `"${a}" 1`),
    `"liga" ${isExtraOn('liga') ? 1 : 0}`,
    `"calt" ${isExtraOn('brackets') ? 1 : 0}`,
    `"clig" ${isExtraOn('arrows') ? 1 : 0}`,
    ...(isExtraOn('tnum') ? ['"tnum" 1'] : []),
  ].join(', ');

  stageEl.style.setProperty('--w-body', String(wBody));
  stageEl.style.setProperty('--w-mid', String(wMid));
  stageEl.style.setProperty('--w-bold', String(wBold));
  stageEl.style.setProperty('--pv-fvs', fvs);
  stageEl.style.setProperty('--pv-feats', feats);
  stageEl.style.fontWeight = String(wBody);
  stageEl.style.fontVariationSettings = fvs;
  stageEl.style.fontFeatureSettings = feats;
  return { wBody, wMid, wBold, fvs, feats, wList, spec };
}

function mountStageEl(key, el) {
  if (mountedStageKey === key) return;
  mountedStageKey = key;
  stageEl.innerHTML = '';
  stageEl.appendChild(el);
}

function renderPreview() {
  const step = getCurrentStep();
  const isHello = step.id === 'hello';
  const isCharStep = step.id === 'letters' || step.id === 'languages' || step.id === 'extras';
  const isDone = step.id === 'done' && (state.cfg.variable || state.cfg.weights.length > 0);
  const pvTab = getCurrentPreviewTab();

  pileEl.classList.toggle('gone', !isHello);
  stageEl.classList.toggle('wait', isHello);
  stageEl.classList.toggle('full', isCharStep || isDone);
  rootEl.classList.toggle('is-first', isHello);

  const hideTabs = isHello || isCharStep || isDone || state.lifting;
  tabsWrapEl.classList.toggle('off', hideTabs);

  const { feats, wList, spec } = applyStageTypeVars();

  if (isDone) {
    mountStageEl('done', receiptCtrl.el);
    receiptCtrl.update({
      cfg: state.cfg,
      seed: state.seed,
      palette: RECEIPT_PALETTES[state.paletteIdx],
      createdAt: state.doneAt,
    });
  } else if (isCharStep) {
    const ctrl = charControllers[step.id];
    mountStageEl(step.id, ctrl.el);
    ctrl.update(state.cfg, {
      weight: getPreviewMidWeight(),
      feats,
      hotOpt: state.hotOpt,
      animate: true,
    });
  } else if (pvTab === 'app') {
    mountStageEl('app', walletCtrl.el);
    walletCtrl.setMode(getThemeMode());
  } else if (pvTab === 'marketing') {
    mountStageEl('marketing', posterCtrl.el);
    requestAnimationFrame(() => posterCtrl.refit());
  } else {
    mountStageEl('text', textCtrl.el);
    const displayWeights = spec.kind === 'variable'
      ? [...new Set([...WEIGHT_NAMES.map(([w]) => w).filter(w => w >= spec.axes.wght.min && w <= spec.axes.wght.max), ...(state.cfg.variable ? [] : state.cfg.weights)])].sort((a, b) => a - b)
      : wList;
    textCtrl.update({
      weights: (state.cfg.weights.length || state.cfg.variable) ? displayWeights : [],
      showRows: step.id === 'weights' && (state.cfg.weights.length > 0 || state.cfg.variable),
    });
  }

  pvSegEl.querySelectorAll('button[data-pv]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.pv === pvTab));
  });
  requestAnimationFrame(() => syncSegPill(pvSegEl));
}

// ============================================================================
// 9. STEP 8 SUMMARY & NAVIGATION RENDERING
// ============================================================================
// Smooth 14-lobe scalloped starburst SVG path for .sp-save
const STARBURST_PATH = 'M' + Array.from({ length: 224 }, (_, i) => {
  const a = (i / 224) * Math.PI * 2;
  const r = 45.5 + 3.5 * Math.cos(a * 14);
  return `${(r * Math.cos(a)).toFixed(2)},${(r * Math.sin(a)).toFixed(2)}`;
}).join('L') + 'Z';
document.getElementById('done-save-path').setAttribute('d', STARBURST_PATH);

function renderDoneSummary() {
  const cfg = state.cfg;
  const spec = buildSpec(cfg);
  const est = estimateBuild(spec);
  const fullKB = fullBaselineKB(cfg);
  const savingRatio = fullKB > 0 ? Math.max(0, 1 - est.totalKB / fullKB) : 0;

  document.getElementById('done-kb').textContent = formatKB(est.totalKB);
  const saveEl = document.getElementById('done-save');
  saveEl.hidden = !(est.totalKB > 0 && savingRatio > 0.01);
  document.getElementById('done-pct').textContent = `${Math.round(savingRatio * 100)}%`;

  const fmtMode = cfg.formats.includes('ttf')
    ? (cfg.formats.includes('woff2') ? 'both' : 'desktop')
    : 'web';
  fmtSegEl.querySelectorAll('button[data-fmt]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.fmt === fmtMode));
  });
  requestAnimationFrame(() => syncSegPill(fmtSegEl));

  const grouped = groupManifestFiles(est.files);
  const filesEl = document.getElementById('done-files');
  filesEl.innerHTML = grouped.map(f => `<li><span>${f.name}</span><i>${formatKB(f.kb)}</i></li>`).join('');
}

function renderNav() {
  syncSceneVisibility();
  const steps = getActiveSteps();
  if (state.stepIndex >= steps.length) state.stepIndex = steps.length - 1;
  const cur = steps[state.stepIndex];

  dotsEl.innerHTML = `
    <button type="button" class="sp-back" aria-label="Previous question" title="Back" ${state.stepIndex === 0 ? 'disabled' : ''}>
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5"/></svg>
    </button>
    ${steps.map((s, i) => `
      <button type="button" data-go="${i}" class="${i < state.stepIndex ? 'done' : ''}" aria-label="${s.label}" title="${s.label}" ${i === state.stepIndex ? 'aria-current="step"' : ''}>
        <i></i>
      </button>
    `).join('')}
  `;

  scenesEl.querySelectorAll('.sp-scene').forEach(el => {
    el.classList.toggle('on', el.dataset.step === cur.id);
  });

  const kb = totalKBFor(state.cfg);
  const missingWeights = !state.cfg.variable && state.cfg.weights.length === 0;
  const isDone = cur.id === 'done';

  nextBtn.disabled = (cur.id === 'weights' && missingWeights);

  if (cur.id === 'hello') {
    nextLabelEl.textContent = 'Start';
    nextArrowEl.textContent = '↓';
    kbBadgeEl.hidden = true;
    underEl.classList.remove('on');
    copyBtn.disabled = true;
  } else if (isDone) {
    nextLabelEl.textContent = missingWeights ? 'Pick a weight' : 'Export CSS & Recipe';
    nextArrowEl.textContent = missingWeights ? '↑' : '↓';
    kbBadgeEl.hidden = true;
    underEl.classList.toggle('on', !missingWeights);
    copyBtn.disabled = missingWeights;
  } else {
    nextLabelEl.textContent = 'Next';
    nextArrowEl.textContent = '↓';
    kbBadgeEl.hidden = kb <= 0;
    kbBadgeEl.textContent = formatKB(kb);
    underEl.classList.remove('on');
    copyBtn.disabled = true;
  }
}

// ============================================================================
// 10. NAVIGATION, EXPORT, COPY LINK & THEME SYNC EVENTS
// ============================================================================
dotsEl.addEventListener('click', ev => {
  if (ev.target.closest('.sp-back')) {
    playSound('pop', { volume: 0.22 });
    goToStep(state.stepIndex - 1);
    return;
  }
  const dot = ev.target.closest('button[data-go]');
  if (dot) {
    playSound('pop', { volume: 0.22 });
    goToStep(Number(dot.dataset.go));
  }
});

nextBtn.addEventListener('click', () => {
  const cur = getCurrentStep();
  const missingWeights = !state.cfg.variable && state.cfg.weights.length === 0;

  if (cur.id === 'done') {
    if (missingWeights) {
      playSound('pop', { volume: 0.22 });
      goToStep(2);
      return;
    }
    const css = generateRecipeCSS(state.cfg);
    const blob = new Blob([css], { type: 'text/css;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'allo-custom-recipe.css';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    playSound('copied', { volume: 0.32 });
    nextLabelEl.textContent = 'Recipe exported';
    setTimeout(() => {
      if (getCurrentStep().id === 'done') nextLabelEl.textContent = 'Export CSS & Recipe';
    }, 1800);
    return;
  }

  playSound('pop', { volume: 0.26 });
  goToStep(state.stepIndex + 1);
});

const LINK_ICON_SVG = `<path d="M10 19.0004L9.82843 19.1719C8.26634 20.734 5.73368 20.734 4.17158 19.1719L3.82843 18.8288C2.26634 17.2667 2.26633 14.734 3.82843 13.1719L7.17158 9.8288C8.73368 8.2667 11.2663 8.2667 12.8284 9.8288L13.1716 10.1719C13.8252 10.8256 14.2053 11.6491 14.312 12.5004"/>
<path d="M9.68799 12.5004C9.79463 13.3516 10.1748 14.1752 10.8284 14.8288L11.1715 15.1719C12.7336 16.734 15.2663 16.734 16.8284 15.1719L20.1715 11.8288C21.7336 10.2667 21.7336 7.73404 20.1715 6.17194L19.8284 5.8288C18.2663 4.2667 15.7336 4.2667 14.1715 5.8288L14 6.00037"/>`;
const CHECK_ICON_SVG = '<path d="M5 12.6 10 17.5 19 7"/>';

let copyResetTimer = 0;
function syncUrlHash() {
  const token = encodeConfigHash(state.cfg, state.seed, RECEIPT_PALETTES[state.paletteIdx].id);
  try {
    history.replaceState(null, '', `#cfg=${token}`);
  } catch { /* Ignore sandboxed history restrictions */ }
  return `${location.origin}${location.pathname}${location.search}#cfg=${token}`;
}

copyBtn.addEventListener('click', async () => {
  const shareUrl = syncUrlHash();
  const ok = await navigator.clipboard?.writeText(shareUrl).then(() => true, () => false);
  playSound('copied', { volume: 0.32 });
  copyIconEl.innerHTML = ok ? CHECK_ICON_SVG : LINK_ICON_SVG;
  copyLabelEl.textContent = ok ? 'Link copied' : 'Link saved to URL';
  clearTimeout(copyResetTimer);
  copyResetTimer = setTimeout(() => {
    copyIconEl.innerHTML = LINK_ICON_SVG;
    copyLabelEl.textContent = 'Copy configuration link';
  }, 1800);
});

// Keyboard step navigation (Enter inside inputs, PageDown/PageUp)
window.addEventListener('keydown', ev => {
  const tag = ev.target?.tagName;
  if (ev.target?.closest('.rs-track')) return;
  if (ev.key === 'Enter' && tag === 'INPUT') {
    ev.preventDefault();
    if (getCurrentStep().id !== 'done' && !nextBtn.disabled) {
      playSound('pop', { volume: 0.24 });
      goToStep(state.stepIndex + 1);
    }
  } else if (ev.key === 'PageDown') {
    ev.preventDefault();
    goToStep(state.stepIndex + 1);
  } else if (ev.key === 'PageUp') {
    ev.preventDefault();
    goToStep(state.stepIndex - 1);
  }
});

// Theme synchronization with Web Atlas embed-theme.js
function syncThemeMode() {
  const mode = document.documentElement.dataset.theme
    || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  rootEl.dataset.mode = mode;
  walletCtrl.setMode(mode);
}
syncThemeMode();
window.addEventListener('atlas-theme-change', syncThemeMode);

// Responsive welcome sticker pile mount
let currentNarrow = isNarrow();
function remountPile() {
  mountWelcomePile(pileEl, {
    narrow: currentNarrow,
    onSound: kind => playSound(kind, { volume: 0.24 }),
  });
}
remountPile();
narrowQuery.addEventListener('change', () => {
  currentNarrow = isNarrow();
  remountPile();
  syncRoundnessUI();
  goToStep(state.stepIndex, { instant: true });
});

// ============================================================================
// 11. MASTER REFRESH & INITIALIZATION
// ============================================================================
let hashTimer = 0;

function renderAllForms() {
  syncRoundnessUI();
  renderWeightsCards();
  renderSizeCards();
  renderLettersCards();
  renderLangsCards();
  renderExtrasCards();
  renderPackagingCards();
  renderDoneSummary();
}

function onConfigChanged(isLive) {
  triggerKBDelta();
  renderAllForms();
  renderNav();
  renderPreview();
  if (!isLive) {
    clearTimeout(hashTimer);
    hashTimer = setTimeout(syncUrlHash, 250);
  }
}

renderAllForms();
renderNav();
renderPreview();
startBreatheWave();

requestAnimationFrame(() => {
  syncSegPill(pvSegEl, true);
  syncSegPill(fmtSegEl, true);
  paintSliderSpring();
});
