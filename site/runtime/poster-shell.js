import { followVideoFrames, loadPoster } from './embed-loading.js';
import { h, createRoot, Button, Slider, SegmentedControl, Select, Checkbox, Play, Pause, Layers, Shuffle } from './material-shell.js';

export function mountPosterGallery(works) {
  const params = new URLSearchParams(location.search);
  const stage = document.querySelector('.stage');
  const toolbar = createRoot(document.getElementById('toolbar'));
  const transport = createRoot(document.getElementById('transport'));
  const layers = createRoot(document.getElementById('drawer'));
  let id = works.has(params.get('demo')) ? params.get('demo') : works.keys().next().value;
  let current;

  function choose(key) {
    if (key === 'compare') {
      location.assign('demo/compare/index.html');
      return true;
    }
    if (!works.has(key)) return false;
    current.dispose();
    id = key;
    mount();
    connection.changed();
    return true;
  }

  function mount(initial = false) {
    const work = works.get(id);
    const startTime = initial && params.has('t') ? Math.max(0, Math.min(Number(params.get('t')) || 0, work.duration ?? 6)) : null;
    current = mountPosterShell({ ...work, startTime, stage, toolbar, transport, layers, chooser:
      window.AtlasEmbedDemo.hosted
        ? h(Button, { variant: 'secondary', size: 'sm', 'aria-label': '切换作品', title: '切换作品', onClick() {
            const ids = [...works.keys()];
            choose(ids[(ids.indexOf(id) + 1) % ids.length]);
          } }, h(Shuffle))
        : h('div', { className: 'material-choice' },
        h(Select, { label: '作品', value: id, onValueChange: choose,
          options: [...Array.from(works, ([value, item]) => ({ value, label: item.title })), { value: 'compare', label: '作品对照' }] })) });
  }

  mount(true);
  const connection = window.AtlasEmbedDemo.connect({
    read: () => ({ id, href: `index.html?demo=${id}`, title: works.get(id).title }),
    select: target => {
      const key = target.query?.demo ?? target.id;
      return works.has(key) && choose(key);
    },
  });
  window.addEventListener('pagehide', event => { if (!event.persisted) current.dispose(); });
}

function mountPosterShell({ title, code, video: videoSrc, poster, aspect = '16 / 9', duration = 6,
  startTime, moments, allowNoInspector, stage, toolbar, transport, layers, chooser }) {
  const shell = document.querySelector('.shell');
  const drawer = document.getElementById('drawer');
  const timeline = document.getElementById('transport');
  const originalPane = document.getElementById('original-pane');
  const codePane = document.getElementById('code-pane');
  const video = originalPane.querySelector('video');
  const frame = codePane.querySelector('iframe');
  const syncTheme = () => {
    const theme = window.AtlasEmbedTheme.theme;
    frame.setAttribute('data-atlas-theme', theme);
    const inner = frame.contentDocument?.documentElement;
    if (inner) inner.dataset.theme = theme;
  };
  const unsubscribeTheme = window.AtlasEmbedTheme.subscribe(syncTheme);
  const controller = new AbortController();
  const { signal } = controller;
  frame.addEventListener('load', syncTheme, { signal });
  syncTheme();
  let time = startTime ?? 0;
  let mode = videoSrc ? 'pair' : 'code';
  let playing = startTime === null && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let dragging = false;
  let inspector, stopTicks;
  let lastPaint = 0;

  function updateTime(seconds) {
    time = seconds;
    if (!playing || dragging || performance.now() - lastPaint > 50) renderTransport();
  }

  function seekVideo() {
    if (video.readyState < HTMLMediaElement.HAVE_METADATA) return;
    const target = Math.min(time, video.duration);
    if (video.currentTime !== target) video.currentTime = target;
  }

  function seekTo(seconds) {
    updateTime(seconds);
    if (mode === 'code') inspector?.setTime(time);
    else seekVideo();
  }

  const shouldPlayVideo = () => !signal.aborted && playing && !dragging && mode !== 'code' && loader.ready;
  function syncPlayback() {
    inspector?.setPlaying(playing && !dragging && mode === 'code');
    const assets = window.AtlasAssets;
    if (shouldPlayVideo() && video.hasAttribute('src')) {
      if (video.paused) (assets ? assets.play(video) : video.play()).catch(error => {
        if (error?.name !== 'NotAllowedError' || !shouldPlayVideo()) return;
        playing = false;
        syncPlayback();
      });
    } else if (assets) {
      assets.pause(video);
    } else {
      video.pause();
    }
    renderTransport();
  }

  function showVideoFrame(seconds) {
    if (mode === 'code' || video.seeking || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
    const position = Math.min(seconds, duration);
    if (mode === 'pair') inspector?.setTime(position);
    if (!dragging) updateTime(position);
  }

  function renderMode() {
    stage.dataset.mode = mode;
    originalPane.hidden = mode === 'code';
    codePane.hidden = mode === 'original';
    renderToolbar();
  }

  function switchMode(nextMode) {
    if (mode === nextMode) return;
    const previousMode = mode;
    mode = nextMode;
    renderMode();
    if (mode === 'code') inspector?.setTime(time);
    else if (previousMode === 'code') {
      if (mode === 'pair' && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
        inspector?.setTime(Math.min(video.currentTime, duration));
      }
      seekVideo();
    } else if (mode === 'pair') {
      showVideoFrame(video.currentTime);
    }
    loader.setMode(mode);
    syncPlayback();
  }

  function renderTransport() {
    lastPaint = performance.now();
    const action = playing ? '暂停' : '播放';
    transport.render(h('div', { className: 'transport' },
      h(Button, { variant: 'secondary', size: 'sm', id: 'play', 'aria-label': action, title: action,
        onClick() { playing = !playing; syncPlayback(); } }, h(playing ? Pause : Play)),
      h('div', { className: 'timeline', onPointerDown() { dragging = true; syncPlayback(); } },
        h(Slider, { label: '播放进度', min: 0, max: duration, step: .02, showValue: false, value: time,
          format: n => n.toFixed(2) + ' s', onValueChange: seekTo })),
      h('output', null, `${time.toFixed(2)} / ${duration} s`)));
  }
  function finishDrag() {
    if (!dragging) return;
    dragging = false;
    syncPlayback();
  }
  window.addEventListener('pointerup', finishDrag, { signal });
  window.addEventListener('pointercancel', finishDrag, { signal });

  function renderToolbar() {
    toolbar.render(h('div', { className: 'material-toolbar' },
      chooser,
      videoSrc && h(SegmentedControl, { value: mode, label: '显示模式', options: [
        { value: 'pair', label: '对照' }, { value: 'code', label: '复刻' }, { value: 'original', label: '原作' },
      ], onValueChange: next => { if (next !== 'code') setOpen(false); switchMode(next); } }),
      inspector && h(Button, { id: 'drawer-toggle', size: 'sm', variant: drawer.hidden ? 'secondary' : 'primary',
        'aria-expanded': !drawer.hidden, 'aria-controls': 'drawer', onClick: () => setOpen(drawer.hidden) }, h(Layers), '图层')));
  }

  function setOpen(open) {
    drawer.hidden = !open;
    shell.classList.toggle('drawer-open', open);
    if (open) {
      switchMode('code');
      renderLayers();
    }
    renderToolbar();
  }

  function renderLayers() {
    const state = inspector.getState();
    const toggle = patch => { inspector.setState(patch); renderLayers(); };
    const preset = (name, label) => h(Button, { variant: 'secondary', size: 'sm', onClick() {
      const patch = Object.fromEntries(inspector.layers.map(({ id, kind }) => {
        const mesh = inspector.meshLayers?.includes(id) ?? kind === 'bitmap';
        return [id, name === 'all' || name === kind || (name === 'mesh' && mesh)];
      }));
      if (inspector.hasMesh) patch.showMesh = name === 'mesh';
      toggle(patch);
    } }, label);
    const check = ({ id, title, desc }) => h(Checkbox, {
      label: title, description: desc, checked: !!state[id], onCheckedChange: value => toggle({ [id]: value }),
    });
    layers.render(h('div', { className: 'stack' },
      h('h1', null, title),
      moments && h('div', { className: 'presets' }, moments.map((t, i) => h(Button, {
        key: i, size: 'sm', variant: 'secondary', title: t + ' 秒', onClick() {
          playing = false;
          syncPlayback();
          seekTo(t);
        },
      }, ['第一态', '换态中', '第二态'][i]))),
      h('div', { className: 'presets' },
        preset('all', '全部'), preset('code', '仅代码'),
        inspector.layers.some(l => l.kind === 'bitmap') && preset('bitmap', '仅位图'),
        inspector.hasMesh && preset('mesh', '人物与网格'), preset('none', '全关')),
      inspector.layers.map(layer => h('div', { key: layer.id, className: 'layer' },
        check(layer), h(Button, { size: 'sm', variant: 'ghost', 'aria-label': '单独显示' + layer.title,
          onClick: () => toggle(Object.fromEntries(inspector.layers.map(l => [l.id, l.id === layer.id]))) }, '单显'))),
      inspector.hasMesh && check({ id: 'showMesh', title: '三角变形网格' }),
      check({ id: 'checker', title: '透明棋盘格底板' }),
      h('p', null, inspector.assetNote)));
  }

  function connectInspector() {
    syncTheme();
    const next = frame.contentWindow.__atlasInspector;
    if (!next) {
      if (!allowNoInspector) return false;
      const recording = frame.contentDocument?.querySelector('video:not([hidden])');
      if (recording) {
        recording.controls = true;
        timeline.hidden = true;
      }
      return true;
    }
    if (next === inspector) return true;
    stopTicks?.();
    inspector = next;
    if (inspector.duration) duration = inspector.duration;
    inspector.setState({ checker: true });
    inspector.setTime(time);
    renderToolbar();
    if (!drawer.hidden) renderLayers();
    stopTicks = inspector.onTick(seconds => {
      if (!signal.aborted && inspector === next && mode === 'code' && !dragging && playing) updateTime(seconds);
    });
    return true;
  }

  stage.style.setProperty('--aspect', aspect);
  document.title = frame.title = title;
  timeline.hidden = false;
  setOpen(false);
  renderMode();
  renderTransport();
  const codeUrl = new URL(code, location.href);
  if (videoSrc) {
    codeUrl.searchParams.set('t', String(time));
    video.addEventListener('loadedmetadata', () => {
      if (mode !== 'code') seekVideo();
    }, { signal });
    followVideoFrames(video, showVideoFrame, { signal });
    video.poster = poster;
  }
  const loader = loadPoster(stage, frame, video, { codeUrl, videoSrc, onCodeReady: connectInspector, onChange: syncPlayback });
  loader.setMode(mode);

  function dispose() {
    if (signal.aborted) return;
    controller.abort();
    unsubscribeTheme?.();
    loader.dispose();
    stopTicks?.();
    inspector?.setPlaying(false);
    if (window.AtlasAssets) window.AtlasAssets.pause(video);
    else video.pause();
    video.removeAttribute('src');
    video.removeAttribute('poster');
    video.load();
  }
  return { dispose };
}
