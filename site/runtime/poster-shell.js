import { followVideoFrames, loadPoster } from './embed-loading.js';

export function mountPosterShell({ title, code, videoSrc, poster, aspect, aspectProperty = '--aspect',
  duration, startTime = 0, playOnLoad = true, allowNoInspector = false, onInspector, onPreset }) {
  const shell = document.querySelector('.shell');
  const stage = shell.querySelector('.stage');
  const originalPane = stage.querySelector('#original-pane');
  const codePane = stage.querySelector('#code-pane');
  const video = originalPane.querySelector('video');
  const frame = codePane.querySelector('iframe');
  const play = shell.querySelector('#play');
  const seek = shell.querySelector('#seek');
  const readout = shell.querySelector('#time');
  const modes = shell.querySelector('.modes');
  const modeButtons = modes.querySelectorAll('button');
  const drawer = shell.querySelector('#drawer');
  const drawerToggle = shell.querySelector('#drawer-toggle');
  const controller = new AbortController();
  const { signal } = controller;
  const root = document.documentElement;
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  const readTheme = () => {
    if (window.AtlasEmbedTheme) return window.AtlasEmbedTheme.theme;
    const attr = window.frameElement?.getAttribute('data-atlas-theme');
    if (attr === 'light' || attr === 'dark') return attr;
    if (root.dataset.theme === 'light' || root.dataset.theme === 'dark') return root.dataset.theme;
    return systemDark.matches ? 'dark' : 'light';
  };
  const syncTheme = (nextTheme = readTheme()) => {
    const theme = nextTheme === 'dark' ? 'dark' : 'light';
    root.dataset.theme = theme;
    frame.setAttribute('data-atlas-theme', theme);
    const frameRoot = frame.contentDocument?.documentElement;
    if (frameRoot) frameRoot.dataset.theme = theme;
  };
  const unsubscribeTheme = window.AtlasEmbedTheme?.subscribe(syncTheme);
  if (!unsubscribeTheme) systemDark.addEventListener('change', () => syncTheme(), { signal });
  frame.addEventListener('load', () => syncTheme(), { signal });
  syncTheme();

  duration ??= Number(seek.max);
  let time = startTime;
  let mode = videoSrc ? 'pair' : 'code';
  let playing = playOnLoad && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let dragging = false;
  let inspector, stopTicks;

  function updateTime(seconds) {
    time = seconds;
    seek.value = time;
    readout.textContent = `${time.toFixed(2)}s / ${duration}s`;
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
    play.textContent = playing ? '暂停' : '播放';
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
    for (const button of modeButtons) button.setAttribute('aria-pressed', button.dataset.mode === mode);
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

  function syncChecks() {
    const state = inspector.getState();
    for (const input of drawer.querySelectorAll('input')) input.checked = state[input.name];
  }

  function connectInspector() {
    syncTheme();
    const next = frame.contentWindow.__atlasInspector;
    if (!next) {
      if (!allowNoInspector) return false;
      drawerToggle.hidden = true;
      drawerToggle.setAttribute('aria-pressed', 'false');
      drawer.hidden = true;
      shell.classList.remove('drawer-open');
      const recording = frame.contentDocument?.querySelector('video:not([hidden])');
      if (recording) {
        recording.controls = true;
        play.closest('.toolbar').hidden = true;
      }
      return true;
    }
    if (next === inspector) return true;
    if (typeof stopTicks === 'function') stopTicks();
    inspector = next;
    document.querySelector('#asset-note').textContent = inspector.assetNote;
    const length = onInspector(inspector, syncChecks, signal);
    if (Number.isFinite(length) && length > 0) {
      duration = length;
      seek.max = String(length);
    }
    inspector.setTime(time);
    syncChecks();
    stopTicks = inspector.onTick(seconds => {
      if (!signal.aborted && inspector === next && mode === 'code' && !dragging && playing) updateTime(seconds);
    });
    return true;
  }

  document.title = title;
  document.querySelector('#work-title').textContent = title;
  frame.title = title;
  modes.hidden = !videoSrc;
  if (aspect) stage.style.setProperty(aspectProperty, aspect);
  seek.max = String(duration);
  updateTime(time);
  renderMode();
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

  play.addEventListener('click', () => {
    playing = !playing;
    syncPlayback();
  }, { signal });
  seek.addEventListener('pointerdown', () => {
    dragging = true;
    syncPlayback();
  }, { signal });
  const finishDrag = () => {
    if (!dragging) return;
    dragging = false;
    syncPlayback();
  };
  window.addEventListener('pointerup', finishDrag, { signal });
  window.addEventListener('pointercancel', finishDrag, { signal });
  seek.addEventListener('input', () => seekTo(seek.valueAsNumber), { signal });
  for (const button of modeButtons) button.addEventListener('click', () => switchMode(button.dataset.mode), { signal });
  drawerToggle.addEventListener('click', () => {
    const open = drawer.hidden;
    if (open) switchMode('code');
    drawer.hidden = !open;
    shell.classList.toggle('drawer-open', open);
    drawerToggle.setAttribute('aria-pressed', open);
  }, { signal });
  drawer.addEventListener('change', ({ target }) => inspector?.setState({ [target.name]: target.checked }), { signal });
  drawer.querySelector('.presets').addEventListener('click', ({ target }) => {
    if (!inspector || !target.dataset.preset) return;
    onPreset(inspector, target.dataset.preset);
    syncChecks();
  }, { signal });

  function dispose() {
    if (signal.aborted) return;
    controller.abort();
    unsubscribeTheme?.();
    loader.dispose();
    if (typeof stopTicks === 'function') stopTicks();
    inspector?.setPlaying(false);
    if (window.AtlasAssets) window.AtlasAssets.pause(video);
    else video.pause();
  }
  window.addEventListener('pagehide', event => { if (!event.persisted) dispose(); }, { signal });
  return {
    signal,
    dispose,
    pauseAt(seconds) {
      if (signal.aborted) return;
      playing = false;
      syncPlayback();
      seekTo(seconds);
    },
  };
}
