import { h, createRoot, Button, Select, CodeBlock, Slider, ColorPicker, Dialog, DialogContent, DialogTrigger, Pause, Play, RotateCcw, CodeXml, Shuffle } from '../../../../site/runtime/material-shell.js';

const UPSTREAM_COMMIT = '81fd4ece5d493ca6c424a2af41f0e2c361ec8258';
const imageUrl = new URL('reference.svg', import.meta.url).href;
const definitions = [
  {
    id: 'mesh-gradient', component: 'MeshGradient', title: '流动网格渐变',
    defaults: { colorA: '#183c64', colorB: '#b3f6dc', stops: null, speed: 0.6, count: 5, swirl: 0.3, smoothness: 2, drift: 0.5, wrapping: 0.15 },
    controls: [
      { prop: 'speed', label: '流动速度', min: 0, max: 2, step: 0.1 },
      { prop: 'count', label: '颜色点数', min: 2, max: 8, step: 1 },
      { prop: 'swirl', label: '旋涡方向', min: -1, max: 1, step: 0.05 },
      { prop: 'smoothness', label: '混合柔度', min: 0, max: 5, step: 0.1 },
      { prop: 'colorA', label: '颜色 A', type: 'color' },
      { prop: 'colorB', label: '颜色 B', type: 'color' },
    ],
  },
  {
    id: 'fluted-glass', component: 'FlutedGlass', title: '条纹玻璃折射',
    defaults: { frequency: 10, refraction: 1.5, angle: 0, highlight: 0.35, aberration: 0.2, softness: 0.5, speed: 0 },
    controls: [
      { prop: 'frequency', label: '玻璃条数', min: 1, max: 20, step: 1 },
      { prop: 'refraction', label: '折射强度', min: 0, max: 4, step: 0.1 },
      { prop: 'angle', label: '条纹方向', min: 0, max: 180, step: 1, unit: '°' },
      { prop: 'highlight', label: '高光强度', min: 0, max: 2, step: 0.05 },
    ],
  },
  {
    id: 'cursor-ripples', component: 'CursorRipples', title: '指针与触摸波纹',
    defaults: { intensity: 10, decay: 10, radius: 0.5, chromaticSplit: 1, edges: 'stretch' },
    controls: [
      { prop: 'intensity', label: '波纹强度', min: 0, max: 20, step: 0.5 },
      { prop: 'decay', label: '衰减速度', min: 0, max: 20, step: 0.5 },
      { prop: 'radius', label: '影响半径', min: 0.1, max: 1, step: 0.05 },
      { prop: 'chromaticSplit', label: '边缘色散', min: 0, max: 3, step: 0.1 },
    ],
  },
  {
    id: 'noise-dissolve', component: 'NoiseDissolve', title: '噪声溶解转场',
    defaults: { progress: 0.35, scale: 3, softness: 0.25, seed: 4, invert: false },
    controls: [
      { prop: 'progress', label: '溶解进度', min: 0, max: 1, step: 0.01 },
      { prop: 'scale', label: '噪声密度', min: 0.5, max: 20, step: 0.5 },
      { prop: 'softness', label: '边缘柔度', min: 0, max: 1, step: 0.05 },
    ],
  },
];
const $ = (id) => document.getElementById(id);
const stage = $('stage');
const canvas = $('shader-canvas');
const toolbar = createRoot($('toolbar'));
const parameters = createRoot($('parameters'));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const query = new URLSearchParams(location.search);
let active = definitions[0];
let props = { ...active.defaults };
let shader = null;
let runtimePromise;
let mountQueue = Promise.resolve();
let generation = 0;
let ready = false;
let userPaused = reducedMotion.matches;
let redrawGeneration = 0;

function preset(reference = imageUrl) {
  const effect = { type: active.component, id: 'effect', props: { ...props } };
  if (active.id !== 'mesh-gradient') effect.children = [{ type: 'ImageTexture', props: { url: reference, objectFit: 'cover' } }];
  return { components: active.id === 'noise-dissolve' ? [{ type: 'SolidColor', props: { color: '#102533' } }, effect] : [effect] };
}

function example() {
  return `import { createShader } from 'shaders/js';\n\nconst canvas = document.querySelector('canvas');\ncanvas.style.width = '100%';\ncanvas.style.height = '400px';\n\nconst shader = await createShader(canvas, ${JSON.stringify(preset('./reference.svg'), null, 2)}, { disableTelemetry: true });\n\nshader.update('effect', ${JSON.stringify({ [active.controls[0].prop]: props[active.controls[0].prop] })});`;
}

function renderToolbar() {
  const action = userPaused ? '播放' : '暂停';
  const button = (label, icon, props) => h(Button, { variant: 'secondary', size: 'sm', title: label, 'aria-label': label, ...props }, h(icon));
  toolbar.render([
    !window.AtlasEmbedDemo.hosted && h('div', { className: 'material-choice', key: 'effect' }, h(Select, {
      label: '效果', value: active.id, onValueChange: selectEffect,
      options: definitions.map(item => ({ value: item.id, label: item.title })),
    })),
    h('div', { key: 'actions', className: 'material-actions' },
      window.AtlasEmbedDemo.hosted && button('切换效果', Shuffle, { onClick: () => selectEffect(definitions[(definitions.indexOf(active) + 1) % definitions.length].id) }),
      button(action, userPaused ? Play : Pause, { onClick() { userPaused = !userPaused; syncPlayback(); }, disabled: !shader || !ready }),
      button('重置参数', RotateCcw, { onClick: () => selectEffect(active.id) }),
      h(Dialog, null,
        h(DialogTrigger, { asChild: true }, button('示例代码', CodeXml)),
        h(DialogContent, { title: active.component, 'aria-describedby': undefined },
          h(CodeBlock, { code: 'npm install shaders@4.0.4', language: 'bash' }),
          h(CodeBlock, { code: example(), language: 'js', maxLines: 10 }),
          h('div', { className: 'source-actions' },
            h('a', { href: `https://github.com/shader-effects-inc/shaders/blob/${UPSTREAM_COMMIT}/packages/core/src/shaders/${active.component}/index.ts`, target: '_blank', rel: 'noopener' }, '组件源码'),
            h('a', { href: 'https://shaders.com/docs', target: '_blank', rel: 'noopener' }, '官方文档'),
            h('a', { href: 'LICENSES.md', target: '_blank', rel: 'noopener' }, '许可')))))
  ]);
}

function syncPlayback() {
  renderToolbar();
  if (!shader || !ready) return;
  if (userPaused || document.hidden) shader.pause(); else shader.resume();
  $('render-status').textContent = '';
}

function redrawIfPaused() {
  if (!shader || !ready || !userPaused || document.hidden) return;
  const current = shader;
  const frame = ++redrawGeneration;
  current.resume();
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (shader === current && frame === redrawGeneration && userPaused) current.pause();
  }));
}

function showFallback(reason) {
  ready = false;
  stage.dataset.mode = 'fallback';
  renderToolbar();
  const why = reason === 'unsupported' ? '当前浏览器未提供 WebGPU' : reason === 'no-adapter' || reason === 'no-device' ? '当前环境未提供可用的 WebGPU 设备' : 'WebGPU 效果未能启动';
  $('render-status').textContent = `${why}，当前显示静态参考。参数调整仍可生成代码。`;
}

function renderControls() {
  parameters.render(active.controls.map(({ prop, label, type, min, max, step, unit }) => {
    const onValueChange = value => {
      props[prop] = value;
      shader?.update('effect', { [prop]: value });
      redrawIfPaused();
      renderControls();
      renderToolbar();
    };
    const control = { key: prop, label, value: props[prop], onValueChange };
    return type === 'color' ? h(ColorPicker, control)
      : h(Slider, { ...control, min, max, step, format: n => String(Number(n.toFixed(2))) + (unit ?? '') });
  }));
}

let demoConn = null;

function selectEffect(id) {
  active = definitions.find((definition) => definition.id === id || definition.component === id) || definitions[0];
  props = { ...active.defaults };
  shader?.destroy();
  shader = null;
  ready = false;
  const token = ++generation;
  stage.dataset.effect = active.id;
  stage.dataset.mode = 'loading';
  canvas.setAttribute('aria-label', `${active.title}，真实 Shaders 组件演示`);
  renderControls();
  syncPlayback();
  demoConn?.changed();
  $('render-status').textContent = '';
  const effectPreset = preset();
  mountQueue = mountQueue.then(async () => {
    if (token !== generation) return;
    if (!navigator.gpu) { showFallback('unsupported'); return; }
    try {
      runtimePromise ||= import('../vendor/shaders@4.0.4/shaders-4.0.4.js');
      const runtime = await runtimePromise;
      if (token !== generation) return;
      const support = await runtime.getWebGPUSupport();
      if (token !== generation) return;
      if (!support.supported) { showFallback(support.reason); return; }
      const instance = await runtime.createShader(canvas, effectPreset, {
        disableTelemetry: true,
        onReady() {
          if (token !== generation) return;
          ready = true;
          stage.dataset.mode = 'gpu';
          syncPlayback();
        },
        onError(reason) {
          if (token === generation) showFallback(reason);
        },
      });
      if (token !== generation) { instance.destroy(); return; }
      shader = instance;
      shader.update('effect', props);
      if (instance.getFailureReason()) showFallback(instance.getFailureReason()); else syncPlayback();
    } catch {
      if (token === generation) showFallback('init-failed');
    }
  });
}

document.addEventListener('visibilitychange', syncPlayback);
reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) userPaused = true; syncPlayback(); });
window.addEventListener('pagehide', () => { ++generation; shader?.destroy(); shader = null; });

selectEffect(query.get('effect'));
demoConn = window.AtlasEmbedDemo?.connect({
  read: () => ({ id: active.id, href: `index.html?effect=${encodeURIComponent(active.id)}`, title: active.title }),
  select(target) {
    const req = target.query?.effect ?? target.id;
    if (!definitions.some((definition) => definition.id === req || definition.component === req)) return false;
    selectEffect(req);
    return true;
  },
}) ?? null;
