(() => {
  'use strict';

  const duration = 6;
  const turn = Math.PI * 2;
  const width = 1920;
  const height = 1080;
  const layers = [
    ['archive', 'L6 · 前景档案目录卡', 'DEEPMIND // FOUR PILLARS 六行索引卡', 'DOM', 'code'],
    ['handStar', 'L4-光源 · 掌心光学菱晶与折线光路', '旋转多面菱晶核、近侧受光与折射光路连线', '代码', 'code'],
    ['ribbonFront', 'L3-前 · 前景穿插色散光带与光菱', '掠过人物身前的多模态色散带与棱镜折射片', '代码', 'code'],
    ['apparatus', 'L5 · 光学分光检索腔与右侧光谱栏', '六角分光腔、10M 检索锁定与右侧光谱仪表栏', '代码', 'code'],
    ['character', 'L4-位图 · 悬浮人物主体（微 Live2D）', '单张透明全身立绘 + 实时网格柔摆变形', '位图+网格', 'bitmap'],
    ['ribbonBack', 'L3-后 · 后景色散光带与多面体光路网格', '四模态色散带经棱镜折射转译为立体光路桁架', '代码', 'code'],
    ['tapes', 'L2-切条 · 编号 04 与反白光栅切条', '高位反白信息条幅、光栅条码与对位准星', 'SVG', 'code'],
    ['type', 'L2-大字 · 边缘巨型镂空展示大字', 'MULTIMODAL / PRISM 10M 银蓝描边大字', 'SVG', 'code'],
    ['paper', 'L1 · 午夜光学实验台与分光标尺底场', '深靛实验台坐标网与 380–780nm 光谱刻度', '代码', 'code']
  ].map(([id, title, desc, tag, kind]) => ({ id, title, desc, tag, kind }));

  const poster = document.querySelector('.poster');
  const elements = Object.fromEntries(layers.map(({ id }) => [id, document.getElementById(id)]));
  const contexts = {};
  for (const id of ['paper', 'ribbonBack', 'character', 'apparatus', 'ribbonFront', 'handStar']) {
    const canvas = id === 'character' ? elements[id].querySelector('canvas') : elements[id];
    contexts[id] = canvas.getContext('2d');
  }

  const figure = window.prismFigure;
  const optics = window.prismOptics;
  const apparatus = window.prismApparatus;
  const state = {
    ...Object.fromEntries(layers.map(({ id }) => [id, true])),
    checker: false,
    showMesh: false
  };
  const listeners = new Set();
  const frameParameter = new URLSearchParams(window.location.search).get('t');
  const frameNumber = Number(frameParameter);
  const staticFrame = frameParameter !== null && Number.isFinite(frameNumber);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let time = staticFrame ? boundTime(frameNumber) : 0;
  let playing = !staticFrame && !reducedMotion.matches;
  let startTime = null;
  let frameRequest = null;
  let figureReady = false;

  function boundTime(seconds) {
    return Math.min(duration, Math.max(0, seconds));
  }

  function drawPaper() {
    const ctx = contexts.paper;
    ctx.clearRect(0, 0, width, height);

    const indigo = ctx.createLinearGradient(0, 0, 1630, height);
    indigo.addColorStop(0, '#070A16');
    indigo.addColorStop(1, '#0C1124');
    ctx.fillStyle = indigo;
    ctx.fillRect(0, 0, width, height);

    const field = ctx.createRadialGradient(1030, 505, 94, 1030, 505, 793);
    field.addColorStop(0, 'rgba(88,184,255,.052)');
    field.addColorStop(0.52, 'rgba(140,107,255,.027)');
    field.addColorStop(1, 'rgba(140,107,255,0)');
    ctx.fillStyle = field;
    ctx.fillRect(0, 0, width, height);

    ctx.beginPath();
    for (let x = 49.5; x < width; x += 144) {
      ctx.moveTo(x, 107);
      ctx.lineTo(x, 970);
    }
    for (let y = 107.5; y < 971; y += 144) {
      ctx.moveTo(34, y);
      ctx.lineTo(1908, y);
    }
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(143,159,216,.085)';
    ctx.stroke();

    ctx.fillStyle = 'rgba(184,164,255,.12)';
    for (let index = 0; index < 86; index++) {
      const x = 34 + (index * 673) % 1867;
      const y = 114 + (index * 269) % 850;
      ctx.fillRect(x, y, index % 9 === 0 ? 2 : 1, 1);
    }

    ctx.beginPath();
    for (const [y, direction] of [[107.5, 1], [970.5, -1]]) {
      ctx.moveTo(34, y);
      ctx.lineTo(1908, y);
      for (let tick = 0; tick <= 100; tick++) {
        const x = 65.5 + tick * 16.48;
        const length = tick % 10 === 0 ? 7 : tick % 5 === 0 ? 4 : 2;
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + direction * length);
      }
    }
    ctx.strokeStyle = 'rgba(184,164,255,.23)';
    ctx.stroke();

    ctx.fillStyle = 'rgba(184,164,255,.39)';
    ctx.font = '12px Consolas, monospace';
    ctx.textAlign = 'end';
    ctx.fillText('380nm — 780nm', 1906, 120);
    ctx.fillText('380nm — 780nm', 1906, 962);
  }

  function paint(id, draw, ...args) {
    if (!state[id]) return;
    const ctx = contexts[id];
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    draw(ctx, ...args);
    ctx.restore();
  }

  function render() {
    const phase = (time % duration) / duration * turn;
    const gem = figure.anchor(phase);
    paint('ribbonBack', optics.back, phase, gem);
    if (figureReady) paint('character', figure.draw, phase, state.showMesh);
    paint('apparatus', apparatus, phase);
    paint('ribbonFront', optics.front, phase, gem);
    paint('handStar', optics.hand, phase, gem);
  }

  function syncLayers() {
    poster.classList.toggle('has-checker', state.checker && !state.paper);
    for (const { id } of layers) elements[id].toggleAttribute('hidden', !state[id]);
    if (state.paper) drawPaper();
  }

  function notify() {
    for (const fn of listeners) fn(time);
  }

  function queueFrame() {
    if (figureReady && playing && frameRequest === null) frameRequest = requestAnimationFrame(tick);
  }

  function tick(now) {
    frameRequest = null;
    if (startTime === null) startTime = now - time * 1000;
    time = (Math.max(0, now - startTime) / 1000) % duration;
    render();
    notify();
    queueFrame();
  }

  window.__atlasInspector = {
    duration,
    aspect: '16 / 9',
    hasMesh: true,
    assetNote: '按 6 层结构细拆 9 个绘制项；仅 1 张悬浮人物透明立绘，其余 8 项纯代码实时绘制。',
    layers,
    setState(patch) {
      for (const key of Object.keys(state)) {
        if (key in patch) state[key] = Boolean(patch[key]);
      }
      syncLayers();
      render();
    },
    getState() {
      return { ...state };
    },
    setPlaying(value) {
      if (playing === Boolean(value)) return;
      playing = Boolean(value);
      startTime = null;
      if (frameRequest !== null) cancelAnimationFrame(frameRequest);
      frameRequest = null;
      queueFrame();
    },
    isPlaying() {
      return playing;
    },
    setTime(seconds) {
      time = boundTime(seconds);
      startTime = null;
      render();
      notify();
    },
    getTime() {
      return time;
    },
    onTick(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    }
  };

  if (!staticFrame) {
    reducedMotion.addEventListener('change', event => window.__atlasInspector.setPlaying(!event.matches));
  }
  syncLayers();
  poster.classList.add('is-ready');
  render();
  figure.ready.then(() => {
    figureReady = true;
    paint('character', figure.draw, (time % duration) / duration * turn, state.showMesh);
    elements.character.classList.add('is-meshed');
    queueFrame();
  });
})();
