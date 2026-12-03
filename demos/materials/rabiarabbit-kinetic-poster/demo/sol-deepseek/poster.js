import { createCharacter } from './character.js';

(() => {
  const duration = 6;
  const tau = 2 * Math.PI;
  const layers = [
    ['archive', 'L6 · 前景档案目录卡', 'DEEPSEEK // OPEN WEEK 目录卡与冷蓝微光', 'DOM', 'code'],
    ['light', 'L4-光源 · 掌心深海声呐脉冲与测距线', '扩散声波涟漪核、近侧受光与深度测距线', '代码', 'code'],
    ['apparatus', 'L5 · 深海声呐雷达与右侧潜深栏', 'MLA 声呐扫描舱、潜深压力尺与 MoE 负载柱', '代码', 'code'],
    ['ribbonFront', 'L3-前 · 前景穿插透明水雾丝带', '掠过裙摆身前的半透明蓝白水雾光带与微粒', '代码', 'code'],
    ['character', 'L4-位图 · 悬浮人物主体', 'See-through 拆层 + rig-c 骨骼绑定，6.0 秒水下悬浮', '位图+骨骼', 'bitmap'],
    ['ribbonBack', 'L3-后 · 后景饱满蓝白建筑线框条带', '与水雾丝带无缝闭合的多轨电光蓝线框与脉冲', '代码', 'code'],
    ['cuts', 'L2-切条 · 纯黑节奏切条与版次 05', '上下高对比黑条切穿块与空心编号 05', 'DOM', 'code'],
    ['type', 'L2-大字 · 边缘巨型镂空展示大字', 'ABYSSAL / OPEN WEEK 顶天立地空心字', 'SVG', 'code'],
    ['blueprint', 'L1 · 深海等深线测绘海图底场', '冷海盐等深曲线、测深标尺与局部半调网点', 'SVG', 'code'],
  ].map(([id, title, desc, tag, kind]) => ({ id, title, desc, tag, kind }));

  const poster = document.getElementById('poster');
  const elements = Object.fromEntries(layers.map(({ id }) => [id, document.getElementById(id)]));
  const state = {
    checker: false,
    showMesh: false,
    ...Object.fromEntries(layers.map(({ id }) => [id, true])),
  };

  const character = createCharacter(elements.character);
  const ribbon = createRibbon(elements.ribbonBack, elements.ribbonFront);
  const backdropCanvas = document.createElement('canvas');
  backdropCanvas.width = ribbonCapture.width;
  backdropCanvas.height = ribbonCapture.height;
  const backdrop = backdropCanvas.getContext('2d');
  backdrop.translate(-ribbonCapture.x, -ribbonCapture.y);
  const paperLayers = ['blueprint', 'type', 'cuts'];
  const colors = getComputedStyle(poster);
  const paper = colors.getPropertyValue('--paper');
  const pearl = colors.getPropertyValue('--pearl');
  let refractionArtwork;
  const lightCanvas = document.getElementById('sonar-light');
  const light = lightCanvas.getContext('2d');
  const sweep = document.querySelector('.sweep');
  const echoes = Array.from(document.querySelectorAll('.echo'), dot => ({
    dot,
    turn: Math.atan2(dot.x.baseVal.value - 140, 140 - dot.y.baseVal.value) / tau,
  }));
  const bars = document.querySelectorAll('.loads i');
  const listeners = new Set();

  const requestedTime = new URLSearchParams(location.search).get('t');
  const still = requestedTime !== null && Number.isFinite(Number(requestedTime));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let time = still ? Math.min(duration, Math.max(0, Number(requestedTime))) : 0;
  let playing = !still && !reducedMotion.matches;
  let startTime;
  let frameId;
  let sceneReady = false;

  function wrap(value, period) {
    return value - period * Math.floor(value / period);
  }

  function resize() {
    poster.style.setProperty('--scale', Math.min(innerWidth / 1920, innerHeight / 1080));
    if (!playing && state.checker && state.ribbonFront) draw();
  }

  async function loadRefractionArtwork() {
    const sheet = document.querySelector('link[href="style.css"]').sheet;
    const css = Array.from(sheet.cssRules, rule => rule.cssText).join('\n');
    refractionArtwork = await Promise.all(paperLayers.map(async id => {
      const svg = elements[id].cloneNode(true);
      svg.removeAttribute('class');
      svg.removeAttribute('hidden');
      svg.setAttribute('width', elements.ribbonBack.width);
      svg.setAttribute('height', elements.ribbonBack.height);
      const style = document.createElementNS(svg.namespaceURI, 'style');
      style.textContent = css;
      svg.prepend(style);
      const image = new Image();
      const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      try {
        image.src = url;
        await image.decode();
      } finally {
        URL.revokeObjectURL(url);
      }
      return image;
    }));
    if (!playing && state.ribbonFront) draw();
  }

  function captureBackdrop() {
    const { x, y, width, height } = ribbonCapture;
    backdrop.clearRect(x, y, width, height);
    if (state.blueprint || state.checker) {
      backdrop.fillStyle = state.blueprint ? paper : '#fff';
      backdrop.fillRect(x, y, width, height);
    }
    if (!state.blueprint && state.checker) {
      const square = 20 / Number(poster.style.getPropertyValue('--scale'));
      backdrop.fillStyle = pearl;
      for (let row = Math.floor(y / square); row * square < y + height; row++) {
        let column = Math.floor(x / square);
        column += Number((column + row) % 2 === 0);
        for (; column * square < x + width; column += 2) {
          backdrop.fillRect(column * square, row * square, square, square);
        }
      }
    }
    refractionArtwork?.forEach((image, i) => {
      if (state[paperLayers[i]]) backdrop.drawImage(image, 0, 0);
    });
    if (state.ribbonBack) backdrop.drawImage(elements.ribbonBack, 0, 0);
    if (state.character) {
      const canvas = elements.character;
      backdrop.drawImage(canvas, canvas.offsetLeft, canvas.offsetTop);
    }
  }

  function drawLight(palm, impulse, pulse) {
    light.clearRect(0, 0, lightCanvas.width, lightCanvas.height);
    if (!palm) return;

    const { x, y } = palm;
    const endX = 1356;
    const endY = 333;
    const dx = endX - x;
    const dy = endY - y;
    const distance = Math.hypot(dx, dy);
    const nx = -dy / distance;
    const ny = dx / distance;

    light.beginPath();
    light.moveTo(x, y);
    light.lineTo(endX, endY);
    light.strokeStyle = '#95CCFF61';
    light.lineWidth = 3;
    light.stroke();
    light.strokeStyle = '#254BBDBB';
    light.lineWidth = 1;
    light.stroke();

    light.beginPath();
    for (let i = 1; i < 30; i++) {
      const t = i / 30;
      const major = i % 5 === 0;
      const length = major ? 9 : 3.5;
      const px = x + dx * t;
      const py = y + dy * t;
      light.moveTo(px - nx * (major ? 4 : 1), py - ny * (major ? 4 : 1));
      light.lineTo(px + nx * length, py + ny * length);
    }
    light.stroke();

    if (impulse > 0) {
      const tail = Math.max(0, impulse - .15);
      const px = x + dx * impulse;
      const py = y + dy * impulse;
      const trail = light.createLinearGradient(x + dx * tail, y + dy * tail, px, py);
      trail.addColorStop(0, '#539CFF00');
      trail.addColorStop(.72, '#76CFFF');
      trail.addColorStop(1, '#F5FCFF');
      light.save();
      light.globalAlpha = Math.sin(Math.PI * impulse) ** .9;
      light.beginPath();
      light.moveTo(x + dx * tail, y + dy * tail);
      light.lineTo(px, py);
      light.lineWidth = 2.5;
      light.strokeStyle = trail;
      light.stroke();
      light.beginPath();
      light.arc(px, py, 2.9, 0, tau);
      light.fillStyle = '#F5FCFF';
      light.fill();
      light.restore();
    }

    light.beginPath();
    light.moveTo(endX - 5, endY);
    light.lineTo(endX, endY - 5);
    light.lineTo(endX + 5, endY);
    light.lineTo(endX, endY + 5);
    light.closePath();
    light.fillStyle = '#E8F1FF';
    light.fill();
    light.strokeStyle = '#3A62F5';
    light.lineWidth = 1;
    light.stroke();

    const reach = 49 + 9 * pulse;
    const glow = light.createRadialGradient(x, y, 1, x, y, reach);
    glow.addColorStop(0, '#F5FCFF');
    glow.addColorStop(.14, '#EAF9FFDA');
    glow.addColorStop(.35, '#78BEFF90');
    glow.addColorStop(.7, '#538DFF25');
    glow.addColorStop(1, '#538DFF00');
    light.fillStyle = glow;
    light.fillRect(x - reach, y - reach, 2 * reach, 2 * reach);

    for (let i = 0; i < 3; i++) {
      const t = wrap(impulse + i / 3, 1);
      const radius = 8 + 52 * t;
      light.beginPath();
      light.ellipse(x, y, radius, radius * .34, -.15, 0, tau);
      light.globalAlpha = Math.sin(Math.PI * t) ** 1.5 * (1 - .55 * t);
      light.strokeStyle = '#316CE8A8';
      light.lineWidth = 2.1 - t;
      light.stroke();
      light.strokeStyle = '#D4F3FF';
      light.lineWidth = 1.35 - .7 * t;
      light.stroke();
    }
    light.globalAlpha = 1;

    light.beginPath();
    light.ellipse(x, y, 4.5 + 2.5 * pulse, 2.4 + pulse, -.15, 0, tau);
    light.fillStyle = '#F5FCFF';
    light.fill();
    light.strokeStyle = '#4D6BFE';
    light.lineWidth = 1.2;
    light.stroke();
  }

  function drawApparatus(progress, phase) {
    const beamWidth = .009;
    sweep.style.transform = `rotate(${progress}turn)`;
    for (const { dot, turn } of echoes) {
      const age = wrap(progress - turn + beamWidth, 1);
      const onset = Math.min(1, age / beamWidth);
      const elapsed = Math.max(0, age - beamWidth);
      const fade = onset ** 2 * (3 - 2 * onset);
      const flash = fade * Math.exp(-15 * elapsed) * Math.max(0, 1 - elapsed / .42);
      const ripple = Math.min(1, elapsed / .18);
      dot.style.setProperty('--echo-flash', flash);
      dot.style.setProperty('--echo-ripple', .44 * fade * (1 - ripple) ** 2);
      dot.style.setProperty('--echo-spread', 1 + 3.8 * ripple);
    }
    bars.forEach((bar, i) => {
      const load = .59 + .08 * Math.sin(phase + i * 1.47) + .12 * Math.sin(i * 1.83);
      bar.style.setProperty('--load', load);
    });
  }

  function draw() {
    const progress = (time % duration) / duration;
    const phase = progress * tau;
    const impulse = wrap(2 * progress, 1);
    const pulse = (.5 + .5 * Math.cos(tau * impulse)) ** 4;
    if (state.ribbonBack) ribbon.drawWire(progress);
    const palm = (state.character || state.light)
      ? character.pose(time % duration, state.character, state.showMesh, state.light ? pulse : null)
      : null;
    if (state.ribbonFront) {
      captureBackdrop();
      ribbon.drawWater(progress, backdropCanvas);
    }
    if (state.apparatus) drawApparatus(progress, phase);
    if (state.light) drawLight(palm, impulse, pulse);
  }

  function drawAt(seconds) {
    time = seconds;
    draw();
    for (const listener of listeners) listener(time);
  }

  function tick(now) {
    startTime ??= now - time * 1000;
    frameId = requestAnimationFrame(tick);
    drawAt(Math.max(0, now - startTime) / 1000 % duration);
  }

  window.__atlasInspector = {
    duration,
    aspect: '16 / 9',
    hasMesh: true,
    assetNote: '6 层结构共 9 个绘制项。人物采用 See-through 拆层和 rig-c 骨骼绑定，掌心声呐跟随骨骼坐标。',
    layers,

    setState(patch) {
      Object.assign(state, patch);
      for (const { id } of layers) {
        elements[id].toggleAttribute('hidden', !state[id]);
      }
      poster.classList.toggle('checker', state.checker && !state.blueprint);
      draw();
    },

    getState() {
      return { ...state };
    },

    setPlaying(value) {
      if (playing === Boolean(value)) return;
      playing = Boolean(value);
      startTime = undefined;
      if (playing && sceneReady) frameId = requestAnimationFrame(tick);
      else cancelAnimationFrame(frameId);
    },

    isPlaying() {
      return playing;
    },

    setTime(seconds) {
      startTime = undefined;
      drawAt(Math.max(0, Math.min(duration, seconds)));
    },

    getTime() {
      return time;
    },

    onTick(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };

  resize();
  window.addEventListener('resize', resize);
  if (!still) reducedMotion.addEventListener('change', () => window.__atlasInspector.setPlaying(!reducedMotion.matches));
  AtlasMaterialLoading.run(Promise.all([character.ready, AtlasMaterialLoading.track(loadRefractionArtwork())]), () => {
    draw();
    sceneReady = true;
    if (playing) frameId = requestAnimationFrame(tick);
  });
})();
