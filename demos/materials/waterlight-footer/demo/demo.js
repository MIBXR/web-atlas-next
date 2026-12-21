import {
  h, createRoot, useState, Button, Select, Slider, SegmentedControl, Checkbox, SearchField,
  Dialog, DialogTrigger, DialogContent, CodeBlock, CodeXml, Play, Pause, RotateCcw, Copy, Check,
} from '../../../../site/runtime/material-shell.js';

const $ = selector => document.querySelector(selector);
const stage = $('#stage');
const frame = $('#scene-frame');
const video = $('video');
const astralNav = $('#astral-nav');
const hint = $('#stage-hint');
const toolbar = createRoot($('#toolbar'));
const params = createRoot($('#parameters'));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const compact = matchMedia('(max-width: 1010px)');
const query = new URLSearchParams(location.search);

const SCENES = {
  'daylight-rays': {
    label: 'Daylight · 光柱',
    author: 'Putri Karunia',
    defaultWord: 'Daylight',
    defaultNav: true,
    astral: false,
    files: ['drawing.js', 'water.js', 'daylight.js', 'index.html'],
    size: '44.6 KB',
  },
  'daylight-bloom': {
    label: 'Daylight · 柔光',
    author: 'Putri Karunia',
    defaultWord: 'Daylight',
    defaultNav: true,
    astral: false,
    files: ['drawing.js', 'water.js', 'daylight.js', 'index.html'],
    size: '44.7 KB',
  },
  'daylight-mist': {
    label: 'Daylight · 水彩',
    author: 'Putri Karunia',
    defaultWord: 'Daylight',
    defaultNav: true,
    astral: false,
    files: ['drawing.js', 'water.js', 'daylight.js', 'index.html'],
    size: '40.2 KB',
  },
  astralight: {
    label: 'Astralight · 星海',
    author: 'Murasaki 紫',
    defaultWord: 'Astralight',
    defaultNav: false,
    astral: true,
    files: ['lettering.js', 'sea.js', 'lights.js', 'main.js', 'index.html'],
    size: '36.2 KB',
  },
};

const WORD_PRESETS = ['Daylight', 'Astralight', 'Waterlight', 'Lunagraph', 'Web Atlas'];
const options = entries => Object.entries(entries).map(([value, label]) => ({ value, label }));
const views = Object.entries(SCENES).map(([value, meta]) => ({ value, label: meta.label }));
const modes = options({ pair: '并排对照', code: '仅看复刻', original: '仅看原作' });
const wordOptions = WORD_PRESETS.map(value => ({ value, label: value }));
const capture = query.get('capture') === 'canvas';

function defaults(id, url = new URLSearchParams()) {
  const meta = SCENES[id];
  const mode = capture ? 'code' : modes.find(m => m.value === url.get('mode'))?.value ?? 'pair';
  return {
    id,
    mode,
    frame: !capture && mode === 'code' && url.get('frame') === 'wide' ? 'wide' : 'poster',
    preset: meta.defaultWord,
    customWord: '',
    nav: meta.defaultNav,
    line: 0.45,
    waves: 1,
    light: 1,
    ink: 1,
    speed: 1,
    quality: 'high',
    fps: '60',
  };
}

const state = defaults(views.find(v => v.value === query.get('demo'))?.value ?? views[0].value, query);
let time = Number(query.get('t') ?? 0);
let paused = reduced.matches || query.get('paused') === '1';
let visible = false;
let raf = 0;
let lastTs = 0;
let lastDrawTs = 0;
let sceneLoaded = false;
let pointer = [0, 0];
const sourceCache = new Map();

if (capture) document.body.classList.add('capture');

function activeWord() {
  return state.customWord.trim() || state.preset;
}

function sceneApi() {
  try {
    return frame.contentWindow?.__remake ?? null;
  } catch {
    return null;
  }
}

function pushSceneConfig() {
  if (state.mode === 'original') return;
  const api = sceneApi();
  if (!api?.setConfig) return;
  api.setConfig({
    word: activeWord(),
    nav: state.nav,
    line: state.line,
    waves: state.waves,
    light: state.light,
    ink: state.ink,
    quality: state.quality,
    pointer,
  });
}

function pushSceneTime() {
  if (state.mode === 'original') return;
  const api = sceneApi();
  if (!api) return;
  api.setPlaying(false);
  api.setTime(time);
}

function followVideo() {
  if (!video.duration || video.seeking) return;
  time = video.currentTime;
}

function tick(now) {
  const dt = Math.min(0.1, Math.max(0, (now - lastTs) * 0.001));
  lastTs = now;
  if (state.mode !== 'code') {
    followVideo();
  } else {
    time = (time + dt * state.speed) % 10;
  }
  const interval = state.fps === '30' ? 32 : 0;
  if (!interval || now - lastDrawTs >= interval) {
    lastDrawTs = now;
    pushSceneTime();
  }
  raf = requestAnimationFrame(tick);
}

function syncPlayback() {
  cancelAnimationFrame(raf);
  const running = !paused && visible && !document.hidden;
  if (running && state.mode !== 'original') {
    lastTs = performance.now();
    lastDrawTs = 0;
    raf = requestAnimationFrame(tick);
  }
  if (running && state.mode !== 'code') {
    if (video.paused) {
      video.play().catch(error => {
        if (error.name !== 'AbortError') console.warn(error);
      });
    }
  } else {
    video.pause();
    if (state.mode !== 'code') followVideo();
    pushSceneTime();
  }
}

function fitHeader() {
  const header = $('#masthead');
  if (video.videoHeight !== 1018) {
    header.hidden = true;
    return;
  }
  const strip = document.createElement('canvas');
  strip.width = 720;
  strip.height = 160;
  strip.getContext('2d').drawImage(video, 0, -21);
  header.src = strip.toDataURL();
  header.hidden = false;
}

function alignVideo() {
  video.playbackRate = state.speed;
  if (state.mode !== 'code' && video.duration) {
    video.currentTime = ((time % video.duration) + video.duration) % video.duration;
  }
}

function loadSceneFrame(id) {
  sceneLoaded = false;
  frame.src = `demo/scenes/${id}/index.html?t=${time.toFixed(3)}&paused=1`;
}

function loadVideoSource(id) {
  const src = `demo/media/${id}.mp4`;
  if (video.getAttribute('src') !== src) {
    $('#masthead').hidden = true;
    video.pause();
    video.preload = 'auto';
    video.src = src;
  } else {
    alignVideo();
  }
}

function layout() {
  const meta = SCENES[state.id];
  const wide = state.frame === 'wide' && state.mode === 'code';
  $('#pair').classList.toggle('wide', wide);
  $('#pair').classList.toggle('paired', state.mode === 'pair');
  $('#live').hidden = state.mode === 'original';
  $('#reference').hidden = state.mode === 'code';
  $('#reference > span').hidden = $('#live > span').hidden = state.mode !== 'pair';
  $('#reference > span').textContent = `原作 MP4 · ${meta.author}`;
  video.classList.toggle('astral', meta.astral);
  astralNav.hidden = !(meta.astral && state.nav && !capture);
  hint.textContent = state.mode === 'pair'
    ? '默认与原作 60 FPS 同步并排对照；划过水面微调光束与波光方向'
    : '划过水面微调光束与波光方向；切换「宽幅页脚」可展开 1:1 零拉伸全景视图';
}

async function loadSceneSources(id) {
  if (sourceCache.has(id)) return sourceCache.get(id);
  const files = SCENES[id].files;
  const loaded = await Promise.all(files.map(async name => {
    const res = await fetch(`demo/scenes/${id}/${name}`);
    return { name, code: await res.text() };
  }));
  sourceCache.set(id, loaded);
  return loaded;
}

function iconButton(label, Icon, props = {}) {
  return h(Button, {
    variant: 'secondary',
    size: 'sm',
    title: label,
    'aria-label': label,
    ...props,
  }, h(Icon, { size: 15, 'aria-hidden': 'true' }));
}

function SourceModal({ sceneId }) {
  const [files, setFiles] = useState([]);
  const [selected, setSelected] = useState(SCENES[sceneId].files[0]);
  const [copied, setCopied] = useState(false);

  const openChanged = async open => {
    if (!open) return;
    const loaded = await loadSceneSources(sceneId);
    setFiles(loaded);
    setSelected(loaded[0]?.name ?? '');
  };

  const current = files.find(f => f.name === selected) ?? files[0];
  const copyCode = async () => {
    if (!current) return;
    await navigator.clipboard.writeText(current.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return h(Dialog, { onOpenChange: openChanged },
    h(DialogTrigger, { asChild: true }, iconButton('查看纯代码源码', CodeXml)),
    h(DialogContent, { title: `${SCENES[sceneId].label} · 纯代码源码（${SCENES[sceneId].size}）`, maxWidth: 780 },
      h('div', { className: 'source' },
        h(Select, {
          label: '源码文件',
          value: current?.name ?? selected,
          options: (files.length ? files : SCENES[sceneId].files.map(name => ({ name }))).map(f => ({
            value: f.name,
            label: `demo/scenes/${sceneId}/${f.name}`,
          })),
          onValueChange: value => { setSelected(value); setCopied(false); },
        }),
        h(Button, { variant: 'outline', size: 'sm', onClick: copyCode },
          h(copied ? Check : Copy, { size: 14 }), copied ? '已复制' : '复制当前文件'),
        h(CodeBlock, {
          code: current?.code ?? '正在读取纯代码源码…',
          language: (current?.name ?? '').endsWith('.html') ? 'html' : 'javascript',
        }))));
}

function update(patch) {
  if ('mode' in patch && !('id' in patch) && state.mode !== 'code') followVideo();
  Object.assign(state, patch);
  if (state.mode !== 'code') state.frame = 'poster';
  layout();
  pushSceneConfig();
  renderControls();
  if (state.mode !== 'code' && ('mode' in patch || 'id' in patch)) {
    loadVideoSource(state.id);
  }
  if ('speed' in patch) video.playbackRate = state.speed;
  syncPlayback();
}

function resetScene() {
  const mode = state.mode;
  const frameMode = state.frame;
  Object.assign(state, defaults(state.id), { mode, frame: mode === 'code' ? frameMode : 'poster' });
  pointer = [0, 0];
  time = 0;
  layout();
  pushSceneConfig();
  alignVideo();
  pushSceneTime();
  renderControls();
  syncPlayback();
}

function select(id, notify = true, url = new URLSearchParams()) {
  const next = defaults(id, url);
  if (!url.has('mode')) next.mode = state.mode;
  if (!url.has('frame') && next.mode === 'code') next.frame = state.frame;
  next.quality = state.quality;
  next.fps = state.fps;
  Object.assign(state, next);
  pointer = [0, 0];
  time = Number(url.get('t') ?? 0);
  if (url.has('paused')) paused = url.get('paused') === '1';
  layout();
  loadSceneFrame(state.id);
  if (state.mode !== 'code') loadVideoSource(state.id);
  renderControls();
  syncPlayback();
  if (notify) {
    connection.report({
      id: state.id,
      href: `index.html?demo=${state.id}&mode=${state.mode}`,
      title: SCENES[state.id].label,
    });
  }
}

function renderToolbar() {
  const scenePicker = compact.matches
    ? h('div', { className: 'material-choice', key: 'choice' },
        h(Select, {
          label: '场景视图',
          value: state.id,
          options: views,
          onValueChange: id => select(id),
        }))
    : h(SegmentedControl, {
        key: 'choice',
        label: '场景视图',
        value: state.id,
        options: views,
        onValueChange: id => select(id),
      });

  toolbar.render([
    scenePicker,
    h('div', { className: 'material-actions', key: 'actions' },
      iconButton(paused ? '继续播放' : '暂停播放', paused ? Play : Pause, {
        onClick: () => { paused = !paused; syncPlayback(); renderToolbar(); },
      }),
      h(SegmentedControl, {
        label: '对照视图',
        value: state.mode,
        options: modes,
        onValueChange: mode => update({ mode }),
      }),
      h(SourceModal, { sceneId: state.id, key: `src-${state.id}` }),
      iconButton('重置当前场景参数', RotateCcw, { onClick: resetScene })),
  ]);
}

function renderParams() {
  const group = (key, ...children) => h('section', { className: 'group', key }, ...children);
  const segment = (key, label, items) => h(SegmentedControl, {
    label,
    value: state[key],
    options: options(items),
    onValueChange: value => update({ [key]: value }),
  });
  const slider = (key, label, min, max, step) => h(Slider, {
    label,
    min,
    max,
    step,
    value: state[key],
    formatValue: v => v.toFixed(2),
    onValueChange: value => update({ [key]: value }),
  });

  if (state.mode === 'original') {
    params.render([
      group('playback', slider('speed', '动画流速', 0.25, 2, 0.05)),
    ]);
    return;
  }

  params.render([
    group('brand',
      h(Select, {
        label: '字标示例',
        value: state.preset,
        options: wordOptions,
        onValueChange: preset => update({ preset, customWord: '' }),
      }),
      h(SearchField, {
        label: '自定义字标',
        placeholder: '输入英文品牌字标',
        value: state.customWord,
        onValueChange: customWord => update({ customWord }),
      }),
      state.mode === 'code' && segment('frame', '画幅比例', { poster: '原作竖幅', wide: '宽幅页脚' }),
      h(Checkbox, {
        label: '显示页脚导航',
        checked: state.nav,
        onCheckedChange: checked => update({ nav: checked === true }),
      })),
    group('tune',
      slider('line', '浸水线高度', 0.35, 0.55, 0.01),
      slider('waves', '波浪起伏', 0.30, 1.80, 0.02),
      slider('light', '光束与星芒', 0.20, 1.80, 0.02),
      slider('ink', '赛璐珞墨线', 0.00, 1.60, 0.02),
      slider('speed', '动画流速', 0.25, 2.00, 0.05)),
    group('render',
      segment('quality', '渲染清晰度', { standard: '标准', high: '高清' }),
      segment('fps', '目标帧率', { '30': '30 FPS', '60': '60 FPS' })),
  ]);
}

function renderControls() {
  renderToolbar();
  renderParams();
}

function attachIframePointer() {
  try {
    const win = frame.contentWindow;
    if (!win) return;
    win.addEventListener('pointermove', event => {
      const w = win.innerWidth || 1;
      const h = win.innerHeight || 1;
      pointer = [
        Math.max(-1, Math.min(1, (event.clientX / w) * 2 - 1)),
        Math.max(-1, Math.min(1, (event.clientY / h) * 2 - 1)),
      ];
      pushSceneConfig();
    }, { passive: true });
    win.addEventListener('pointerleave', () => {
      pointer = [0, 0];
      pushSceneConfig();
    }, { passive: true });
  } catch {
    // Ignore cross-origin restrictions if ever hosted remotely
  }
}

const connection = window.AtlasEmbedDemo.connect({
  read: () => ({
    id: state.id,
    href: `index.html?demo=${state.id}&mode=${state.mode}`,
    title: SCENES[state.id].label,
  }),
  select({ id, query: q }) {
    const view = q?.demo ?? id;
    if (!SCENES[view]) return false;
    select(view, false, new URLSearchParams(q));
    return true;
  },
});

window.addEventListener('popstate', () => {
  const url = new URLSearchParams(location.search);
  select(views.find(v => v.value === url.get('demo'))?.value ?? views[0].value, false, url);
});

frame.addEventListener('load', () => {
  sceneLoaded = true;
  if (!sceneApi()) {
    $('#stage-fallback').hidden = false;
    stage.dataset.mode = 'fallback';
    return;
  }
  $('#stage-fallback').hidden = true;
  stage.dataset.mode = 'gpu';
  attachIframePointer();
  pushSceneConfig();
  pushSceneTime();
  syncPlayback();
});

video.addEventListener('loadedmetadata', alignVideo);
video.addEventListener('loadeddata', fitHeader);
compact.addEventListener('change', renderToolbar);
reduced.addEventListener('change', event => {
  if (event.matches) {
    paused = true;
    syncPlayback();
    renderToolbar();
  }
});
document.addEventListener('visibilitychange', syncPlayback);

async function boot() {
  layout();
  renderControls();
  const ready = new Promise(resolve => {
    const done = () => resolve();
    frame.addEventListener('load', done, { once: true });
    setTimeout(done, 2500);
  });
  loadSceneFrame(state.id);
  if (state.mode !== 'code') loadVideoSource(state.id);
  await ready;
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncPlayback();
  }).observe(stage);
  if (sceneLoaded) {
    pushSceneConfig();
    pushSceneTime();
  }
}

window.AtlasMaterialLoading.run(boot());
