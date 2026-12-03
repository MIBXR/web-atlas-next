(() => {
  const duration = 6;
  const poster = document.querySelector('.poster');
  const checkerboard = document.getElementById('checker');
  const hero = document.getElementById('hero');
  const heroStyle = getComputedStyle(hero);
  const heroWidth = parseFloat(heroStyle.width);
  const heroScale = heroWidth / Number(hero.getAttribute('width'));
  const heroX = parseFloat(heroStyle.left);
  const heroY = parseFloat(heroStyle.top);
  const focus = { x: heroX + 9.5 * heroScale, y: heroY + 622.5 * heroScale };

  const fitPoster = () => {
    const scale = Math.min(innerWidth / 1920, innerHeight / 1080);
    poster.style.setProperty('--poster-scale', scale);
  };
  fitPoster();
  window.addEventListener('resize', fitPoster);

  const createPath = (group, d, opacity) => {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d);
    path.setAttribute('opacity', opacity);
    group.append(path);
  };

  const bathymetry = document.getElementById('bathymetry');
  const banks = [
    { x: 434, y: 485, long: 34, short: 15, tilt: -.41 },
    { x: 652, y: 186, long: 27, short: 10, tilt: -.30 },
    { x: 1187, y: 702, long: 39, short: 14, tilt: .56 },
    { x: 1727, y: 873, long: 29, short: 12, tilt: -.65 },
  ];

  for (const { x, y, long, short, tilt } of banks) {
    for (let ring = 1; ring <= 15; ring += 1) {
      const points = Array.from({ length: 134 }, (_, index) => {
        const angle = index * Math.PI / 67;
        const contour = 1 + .22 * Math.sin(3 * angle + ring * .10) + .105 * Math.cos(5 * angle - ring * .15);
        const u = ring * long * contour * Math.cos(angle);
        const v = ring * short * contour * Math.sin(angle);
        const px = x + u * Math.cos(tilt) - v * Math.sin(tilt);
        const py = y + u * Math.sin(tilt) + v * Math.cos(tilt);
        return `${px.toFixed(1)} ${py.toFixed(1)}`;
      });
      createPath(bathymetry, `M${points.join('L')}Z`, ring % 4 === 0 ? .20 : .11);
    }
  }

  const haloTicks = document.getElementById('halo-ticks');
  let marks = '';
  let cardinal = '';
  for (let step = 0; step < 180; step += 1) {
    const angle = step * Math.PI / 90;
    const point = radius => `${(radius * Math.cos(angle)).toFixed(2)} ${(radius * Math.sin(angle)).toFixed(2)}`;
    marks += `M${point(330)}L${point(step % 5 === 0 ? 315 : 323)}`;
    if (step % 15 === 0) cardinal += `M${point(306)}L${point(300)}`;
  }
  createPath(haloTicks, marks, .85);
  createPath(haloTicks, cardinal, .73);

  const lightImage = document.getElementById('light-silhouette');
  lightImage.setAttribute('x', heroX);
  lightImage.setAttribute('y', heroY);
  lightImage.setAttribute('width', heroWidth);
  lightImage.setAttribute('height', Number(hero.getAttribute('height')) * heroScale);
  const lightGradient = document.getElementById('light-sea');
  const rimGradient = document.getElementById('light-rim-sea');
  for (const gradient of [lightGradient, rimGradient]) {
    gradient.setAttribute('cx', focus.x);
    gradient.setAttribute('cy', focus.y);
  }

  const lightSpread = document.getElementById('light-spread');
  const lightOutline = document.getElementById('light-outline');
  const haloLight = document.getElementById('halo-light');
  const paintFlow = renderFlow(focus);
  const paintPlates = renderPlates();

  const layers = [
    { id: 'typography', title: '08 · 前景三类字体与底栏公式', desc: '镂空大字、衬线主标题、技术行与 GRPO 公式', tag: 'DOM/SVG', kind: 'code' },
    { id: 'plates', title: '07 · 1:1 透视版画窗与跨界图版', desc: '双透视版画窗、跨界 MLA 投影与 R1 曲线', tag: '代码', kind: 'code' },
    { id: 'graphics', title: '06 · 指尖纯 RL 思考与回溯流', desc: '动态思考轨迹与回溯环路收敛指尖 AHA_01', tag: '代码', kind: 'code' },
    { id: 'lighting', title: '05 · 单侧奇点主光源与背光阴影', desc: '指尖海青奇点定向受光与暗侧阴影塑形', tag: '代码', kind: 'code' },
    { id: 'character', title: '04 · 透明人物立绘（DeepSeek 娘）', desc: '单张透明鲸鱼女仆抠图本体', tag: '位图', kind: 'bitmap' },
    { id: 'halo', title: '03 · 天球大光环与弧排微字', desc: '人物后方星盘大环与 GRPO 弧排微字', tag: 'SVG', kind: 'code' },
    { id: 'slab', title: '02 · 倾斜撕边暗板与金箔边', desc: '深墨撕边暗板、金箔毛边与数理水印', tag: 'SVG', kind: 'code' },
    { id: 'paper', title: '01 · 海盐美术纸底与蓝图网格', desc: '冷调海盐纸纹、蓝图细格与边角网点', tag: 'DOM/SVG', kind: 'code' },
  ];
  const layerElements = Object.fromEntries(layers.map(({ id }) => [id, document.getElementById(id)]));
  const visibility = Object.fromEntries(layers.map(({ id }) => [id, true]));
  let checker = false;

  function getState() {
    return { ...visibility, checker };
  }

  function setState(patch) {
    for (const { id } of layers) {
      if (Object.hasOwn(patch, id)) {
        visibility[id] = Boolean(patch[id]);
        layerElements[id].toggleAttribute('hidden', !visibility[id]);
      }
    }
    if (Object.hasOwn(patch, 'checker')) checker = Boolean(patch.checker);
    checkerboard.hidden = visibility.paper || !checker;
    draw();
    return getState();
  }

  const frameTime = seconds => Math.min(duration, Math.max(0, seconds));

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const frameParameter = new URLSearchParams(location.search).get('t');
  const hasStaticFrame = frameParameter !== null && Number.isFinite(Number(frameParameter));
  const listeners = new Set();
  let time = hasStaticFrame ? frameTime(Number(frameParameter)) : 0;
  let playing = !hasStaticFrame && !reducedMotion.matches;
  let startTime;
  let frameRequest = null;

  function draw() {
    const phase = time / duration;
    const angle = phase * 2 * Math.PI;
    const breath = .5 + .5 * Math.cos(angle);
    const arrival = Math.exp(-18 * (1 - Math.cos(angle - .84 * 2 * Math.PI)));
    lightGradient.setAttribute('r', 628 + 37 * breath + 24 * arrival);
    lightSpread.setAttribute('opacity', .63 + .20 * breath + .14 * arrival);
    lightOutline.setAttribute('opacity', .57 + .22 * breath + .20 * arrival);
    haloLight.setAttribute('opacity', .30 + .25 * breath + .28 * arrival);
    haloLight.setAttribute('transform', `rotate(${2.8 * Math.sin(angle)})`);
    if (visibility.graphics) paintFlow(time, phase);
    if (visibility.plates) paintPlates(time);
  }

  function tick(now) {
    startTime ??= now - time * 1000;
    time = Math.max(0, now - startTime) / 1000 % duration;
    frameRequest = requestAnimationFrame(tick);
    draw();
    for (const listener of listeners) listener(time);
  }

  function setPlaying(value) {
    const next = Boolean(value);
    if (next === playing) return;
    playing = next;
    startTime = undefined;
    if (playing) {
      frameRequest = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(frameRequest);
      frameRequest = null;
    }
  }

  window.__atlasInspector = {
    duration,
    aspect: '16 / 9',
    hasMesh: false,
    assetNote: '仅 1 张透明人物立绘，其余单侧受光、透视版画窗、RL 回溯流与图表均由代码绘制。',
    layers,
    setState,
    getState,
    setPlaying,
    isPlaying: () => playing,
    setTime(seconds) {
      time = frameTime(seconds);
      startTime = undefined;
      draw();
    },
    getTime: () => time,
    onTick(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };

  reducedMotion.addEventListener('change', event => {
    if (!hasStaticFrame) setPlaying(!event.matches);
  });

  AtlasMaterialLoading.run(AtlasMaterialLoading.image(hero), () => {
    draw();
    if (playing) frameRequest = requestAnimationFrame(tick);
  });
})();
