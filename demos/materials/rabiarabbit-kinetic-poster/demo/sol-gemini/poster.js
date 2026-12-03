import { character } from './character.js';

(() => {
  'use strict';

  const duration = 6;
  const turn = Math.PI * 2;
  const width = 1920;
  const height = 1080;
  const layers = [
    ['archive', 'L6 · 前景档案目录卡', 'DEEPMIND // FOUR PILLARS 六行索引卡', 'DOM', 'code'],
    ['handStar', 'L4-光源 · 掌心光学菱晶与折线光路', '旋转多面菱晶核、近侧受光与折射光路连线', '代码', 'code'],
    ['ribbonFront', 'L3-前 · 前景二向色晶体薄片与分束', '采样人物与底层画面的分面折射，沿倒角呈现冰蓝与银紫色散', '代码', 'code'],
    ['apparatus', 'L5 · 光学分光检索腔与右侧光谱栏', '六角分光腔、10M 检索锁定与右侧光谱仪表栏', '代码', 'code'],
    ['character', 'L4-人物 · Gemini 娘轻失重悬浮', 'See-through 分层立绘、rig-c 骨骼及加权三角网格，6 秒循环', '位图+骨骼', 'bitmap'],
    ['ribbonBack', 'L3-后 · 后景棱镜阵列与准直光谱', '准直入射光经棱镜折射、分束与内反射后汇入输出面', '代码', 'code'],
    ['tapes', 'L2-切条 · 编号 04 与反白光栅切条', '切穿字面的反白信息条幅、光栅条码与空心版次编号', 'SVG', 'code'],
    ['type', 'L2-大字 · 边缘巨型镂空展示大字', 'MULTIMODAL / PRISM 10M 银蓝描边大字', 'SVG', 'code'],
    ['paper', 'L1 · 午夜光学实验台与分光标尺底场', '深靛暗场、共同焦面折射光轴与 380–780nm 光谱刻度', '代码', 'code']
  ].map(([id, title, desc, tag, kind]) => ({ id, title, desc, tag, kind }));

  const poster = document.querySelector('.poster');
  const elements = Object.fromEntries(layers.map(({ id }) => [id, document.getElementById(id)]));
  const contexts = {};
  for (const id of ['paper', 'ribbonBack', 'apparatus', 'ribbonFront', 'handStar']) {
    contexts[id] = elements[id].getContext('2d');
  }

  const optics = window.prismOptics;
  const { x: sampleX, y: sampleY, width: sampleWidth, height: sampleHeight } = optics.refraction;
  const backdropCanvas = document.createElement('canvas');
  backdropCanvas.width = sampleWidth;
  backdropCanvas.height = sampleHeight;
  const backdrop = backdropCanvas.getContext('2d');
  const figureCanvas = elements.character.querySelector('canvas');
  const figureImage = elements.character.querySelector('img');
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
    const indigo = ctx.createLinearGradient(0, height, 1560, 0);
    indigo.addColorStop(0, '#060916');
    indigo.addColorStop(.55, '#0a0e20');
    indigo.addColorStop(1, '#0b1024');
    ctx.fillStyle = indigo;
    ctx.fillRect(0, 0, width, height);

    const field = ctx.createRadialGradient(931, 537, 24, 931, 537, 872);
    field.addColorStop(0, '#0d142b');
    field.addColorStop(.56, '#0c1225d4');
    field.addColorStop(1, '#0c122500');
    ctx.fillStyle = field;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#06091660';
    ctx.fillRect(1748, 0, width - 1748, height);
    ctx.fillStyle = '#899bdb08';
    ctx.fillRect(0, 0, 44, height);
    ctx.fillRect(1736, 0, 12, height);

    const grain = ctx.getImageData(0, 0, width, height);
    let seed = 428;
    for (let i = 0; i < grain.data.length; i += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const tone = (seed >>> 29) - 3;
      const fleck = (seed & 1023) === 0 ? 10 : 0;
      const offset = Math.round(tone * .66) + fleck;
      grain.data[i] += offset;
      grain.data[i + 1] += offset;
      grain.data[i + 2] += offset;
    }
    ctx.putImageData(grain, 0, 0);

    ctx.strokeStyle = '#a5b7e52d';
    ctx.stroke(new Path2D('M44.5 185V137.5H56 M1736 137.5H1748.5V185 M44.5 891V942.5H56 M1736 942.5H1748.5V891'));
    ctx.strokeStyle = '#a5b7e51b';
    ctx.stroke(new Path2D('M44.5 202V573 M44.5 605V874 M1748.5 202V573 M1748.5 605V874 M64.5 369.5H380 M64.5 582.5H422 M1430 613.5H1736.5 M1458 907.5H1736.5'));

    ctx.fillStyle = '#a1b0de23';
    for (const [left, right] of [[64, 457], [1376, 1736]]) {
      for (let x = left; x <= right; x += 32) {
        for (let y = 165; y < 938; y += 32) ctx.fillRect(x, y, 1, 1);
      }
    }

    ctx.beginPath();
    for (const [x, y, direction] of [[66, 548, 1], [1735, 883, -1]]) {
      for (let row = 0; row < 11; row++) {
        for (let col = 0; col < 47; col++) {
          const cx = x + col * 5.4 * direction;
          const cy = y + row * 5.4;
          const radius = .88 * (1 - col / 47) * Math.sin(Math.PI * (row + 1) / 12);
          ctx.moveTo(cx + radius, cy);
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        }
      }
    }
    ctx.fillStyle = '#b2bbe537';
    ctx.fill();

    const axis = ctx.createLinearGradient(64, 0, 1736, 0);
    axis.addColorStop(0, '#b5b9ed2b');
    axis.addColorStop(.31, '#b5b9ed10');
    axis.addColorStop(.52, '#a8bced09');
    axis.addColorStop(.83, '#a8bced17');
    axis.addColorStop(1, '#a8bced38');
    ctx.strokeStyle = axis;
    ctx.stroke(new Path2D('M64 403L931 537 1736 626 M64 471L931 537 1736 750 M64 537.5H1736'));

    ctx.font = '10px Consolas, monospace';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#afbee788';
    ctx.fillText('INPUT PLANE', 77, 390);
    ctx.textAlign = 'right';
    ctx.fillText('OUTPUT PLANE', 1724, 922);

    const reticles = new Path2D();
    for (const [x, y] of [[64.5, 403.5], [64.5, 471.5], [931.5, 537.5], [1736.5, 626.5], [1736.5, 750.5], [1514.5, 907.5]]) {
      reticles.moveTo(x - 8, y);
      reticles.lineTo(x - 3, y);
      reticles.moveTo(x + 3, y);
      reticles.lineTo(x + 8, y);
      reticles.moveTo(x, y - 8);
      reticles.lineTo(x, y - 3);
      reticles.moveTo(x, y + 3);
      reticles.lineTo(x, y + 8);
      reticles.rect(x - 1, y - 1, 2, 2);
    }
    ctx.strokeStyle = '#bac8ef60';
    ctx.stroke(reticles);

    const start = 64.5;
    const end = 1736.5;
    const spectrum = ctx.createLinearGradient(start, 0, end, 0);
    spectrum.addColorStop(0, '#b5a5ef72');
    spectrum.addColorStop(.48, '#c7d3ed6b');
    spectrum.addColorStop(1, '#a1c0f383');
    for (const [y, direction, caption] of [[106.5, -1, 117], [976.5, 1, 963]]) {
      ctx.beginPath();
      ctx.moveTo(start, y);
      ctx.lineTo(end, y);
      for (let nm = 380; nm <= 780; nm += 5) {
        const x = Math.round(start + (nm - 380) / 400 * (end - start)) - .5;
        const major = (nm - 380) % 100 === 0;
        const length = major ? 8 : (nm - 380) % 25 === 0 ? 5 : 2;
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + length * direction);
        if (major) {
          const terminal = nm === 380 || nm === 780;
          ctx.textAlign = nm === 380 ? 'left' : nm === 780 ? 'right' : 'center';
          ctx.fillStyle = terminal ? '#c1cfefa8' : '#c1cfef76';
          ctx.fillText(terminal ? `${nm}nm` : String(nm), x, caption);
        }
      }
      ctx.strokeStyle = spectrum;
      ctx.stroke();
    }
  }

  function paint(id, draw, ...args) {
    if (!state[id]) return;
    const ctx = contexts[id];
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    draw(ctx, ...args);
    ctx.restore();
  }

  function captureBackdrop() {
    backdrop.clearRect(0, 0, sampleWidth, sampleHeight);
    // The sampling rectangle lies between the SVG headline and footer.
    for (const id of ['paper', 'ribbonBack', 'character', 'apparatus']) {
      if (!state[id]) continue;
      if (id === 'character' && !figureReady && figureImage.naturalWidth) {
        const stage = poster.getBoundingClientRect();
        const image = figureImage.getBoundingClientRect();
        const scale = width / stage.width;
        backdrop.drawImage(figureImage, (image.x - stage.x) * scale - sampleX,
          (image.y - stage.y) * scale - sampleY, image.width * scale, image.height * scale);
        continue;
      }
      const source = id === 'character' ? figureCanvas : elements[id];
      backdrop.drawImage(source, sampleX, sampleY, sampleWidth, sampleHeight, 0, 0, sampleWidth, sampleHeight);
    }
  }

  function render() {
    const phase = (time % duration) / duration * turn;
    character.draw(time % duration, state.showMesh);
    paint('ribbonBack', optics.back, phase);
    paint('apparatus', apparatus, phase);
    if (state.ribbonFront) {
      captureBackdrop();
      paint('ribbonFront', optics.front, phase, backdropCanvas);
    }
    paint('handStar', optics.hand, phase, character.anchor(), state.character ? character.silhouette : null);
  }

  function syncLayers() {
    poster.classList.toggle('has-checker', state.checker && !state.paper);
    for (const { id } of layers) elements[id].toggleAttribute('hidden', !state[id]);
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
    assetNote: '6 层共 9 个绘制项。悬浮人物由骨骼驱动立绘分层，掌心菱晶与光路跟随右手。',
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
  drawPaper();
  syncLayers();
  poster.classList.add('is-ready');
  render();
  AtlasMaterialLoading.run(character.ready, () => {
    figureReady = true;
    render();
    queueFrame();
  });
})();
