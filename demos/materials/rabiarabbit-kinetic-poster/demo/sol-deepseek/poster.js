(() => {
  const duration = 6;
  const tau = 2 * Math.PI;
  const layers = [
    ['archive', 'L6 · 前景档案目录卡与状态标条', 'DEEPSEEK // OPEN WEEK 目录卡与声呐标条', 'DOM', 'code'],
    ['light', 'L4-光源 · 掌心深海声呐脉冲与测距线', '扩散声波涟漪核、近侧受光与深度测距线', '代码', 'code'],
    ['apparatus', 'L5 · 深海声呐雷达与右侧潜深栏', 'MLA 声呐扫描舱、潜深压力尺与 MoE 负载柱', '代码', 'code'],
    ['ribbonFront', 'L3-前 · 前景穿插透明水雾丝带', '掠过裙摆身前的半透明蓝白水雾光带与微粒', '代码', 'code'],
    ['character', 'L4-位图 · 悬浮人物主体（微 Live2D）', '单张透明鲸鱼女仆立绘 + 实时网格柔摆', '位图+网格', 'bitmap'],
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

  const character = createCharacter(elements.character, draw);
  const ribbon = createRibbon(elements.ribbonBack, elements.ribbonFront);
  const lightCanvas = document.getElementById('sonar-light');
  const light = lightCanvas.getContext('2d');
  const sweep = document.querySelector('.sweep');
  const echoes = Array.from(document.querySelectorAll('.echo'), dot => ({
    dot,
    turn: Math.atan2(dot.cx.baseVal.value - 140, 140 - dot.cy.baseVal.value) / tau,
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

  function wrap(value, period) {
    return value - period * Math.floor(value / period);
  }

  function resize() {
    poster.style.setProperty('--scale', Math.min(innerWidth / 1920, innerHeight / 1080));
  }

  function drawLight({ x, y }, progress) {
    light.clearRect(0, 0, lightCanvas.width, lightCanvas.height);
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
    light.strokeStyle = '#7FA8FF6B';
    light.lineWidth = 4;
    light.stroke();
    light.strokeStyle = '#2347C8B3';
    light.lineWidth = 1;
    light.stroke();

    light.beginPath();
    for (let i = 1; i < 23; i++) {
      const t = i / 23;
      const length = i % 5 ? 4 : 10;
      const px = x + dx * t;
      const py = y + dy * t;
      light.moveTo(px - nx * 2, py - ny * 2);
      light.lineTo(px + nx * length, py + ny * length);
    }
    light.stroke();

    const impulse = wrap(2 * progress, 1);
    light.beginPath();
    light.moveTo(x + dx * Math.max(0, impulse - .10), y + dy * Math.max(0, impulse - .10));
    light.lineTo(x + dx * impulse, y + dy * impulse);
    light.globalAlpha = Math.sin(Math.PI * impulse) ** 2;
    light.strokeStyle = '#E8F1FF';
    light.lineWidth = 3;
    light.stroke();
    light.globalAlpha = 1;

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

    const sleeve = light.createRadialGradient(x - 24, y + 42, 0, x - 24, y + 42, 63);
    sleeve.addColorStop(0, '#E8F1FF55');
    sleeve.addColorStop(.53, '#7FA8FF39');
    sleeve.addColorStop(1, '#7FA8FF00');
    light.fillStyle = sleeve;
    light.fillRect(x - 87, y - 21, 126, 126);

    const glow = light.createRadialGradient(x, y, 2, x, y, 73);
    glow.addColorStop(0, '#E8F1FF');
    glow.addColorStop(.16, '#E8F1FFDD');
    glow.addColorStop(.37, '#7FA8FF86');
    glow.addColorStop(.75, '#7FA8FF2B');
    glow.addColorStop(1, '#7FA8FF00');
    light.fillStyle = glow;
    light.fillRect(x - 73, y - 73, 146, 146);

    for (let i = 0; i < 4; i++) {
      const t = wrap(2 * progress + i / 4, 1);
      const radius = 8 + 65 * t;
      light.beginPath();
      light.ellipse(x, y, radius, radius * .38, -.14, 0, tau);
      light.globalAlpha = Math.sin(Math.PI * t) ** .8;
      light.strokeStyle = '#3A62F599';
      light.lineWidth = 2.6 - 1.6 * t;
      light.stroke();
      light.strokeStyle = '#E8F1FF';
      light.lineWidth = 1.6 - .75 * t;
      light.stroke();
    }
    light.globalAlpha = 1;

    light.beginPath();
    light.ellipse(x, y, 8, 4, -.14, 0, tau);
    light.fillStyle = '#E8F1FF';
    light.fill();
    light.strokeStyle = '#4D6BFE';
    light.lineWidth = 1.2;
    light.stroke();
  }

  function drawApparatus(progress, phase) {
    sweep.style.transform = `rotate(${progress}turn)`;
    for (const { dot, turn } of echoes) {
      const lag = wrap(progress - turn, 1);
      const flare = Math.exp(-8 * Math.min(lag, 3 * (1 - lag)));
      dot.style.opacity = .34 + .66 * flare;
    }
    bars.forEach((bar, i) => {
      const load = .52 + .17 * Math.sin(phase + i * 1.47)
        + .075 * Math.cos(2 * phase - i * .83) + .11 * Math.sin(i * 1.83);
      bar.style.setProperty('--load', load);
    });
  }

  function draw() {
    const progress = (time % duration) / duration;
    const phase = progress * tau;
    if (state.ribbonBack) ribbon.drawWire(progress);
    if (state.character) character.draw(phase, state.showMesh);
    if (state.ribbonFront) ribbon.drawWater(progress);
    if (state.apparatus) drawApparatus(progress, phase);
    if (state.light) drawLight(character.palm(phase), progress);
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
    assetNote: '按 6 层结构细拆 9 个绘制项；仅 1 张悬浮人物透明立绘，其余 8 项纯代码实时绘制。',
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
      if (playing) frameId = requestAnimationFrame(tick);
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
  draw();
  if (playing) frameId = requestAnimationFrame(tick);
})();
