function loadTimers(onState, { delay = 150, slow = 12000 } = {}) {
  const timers = [
    setTimeout(() => onState('loading'), delay),
    setTimeout(() => onState('slow'), slow),
  ];
  return () => timers.forEach(timer => clearTimeout(timer));
}

export function watchFrame(frame, src, { expectsUi = false, hostManaged = false, onState, onProgress, onLoaded, onReady, onNative }) {
  const url = new URL(src, frame.baseURI);
  const previousDocument = frame.contentDocument;
  const events = new AbortController();
  const { signal } = events;
  let watchedDocument, lastProgress, status = 'pending', slowTimer, timeoutTimer, poll = 0;
  const flashTimer = setTimeout(() => report('loading'), 150);

  function report(state) {
    if (state === status) return;
    status = state;
    onState(state);
  }

  function stopTimers() {
    clearTimeout(flashTimer);
    clearTimeout(slowTimer);
    clearTimeout(timeoutTimer);
  }

  function restartTimers() {
    clearTimeout(slowTimer);
    clearTimeout(timeoutTimer);
    slowTimer = setTimeout(() => report('slow'), 12000);
    timeoutTimer = setTimeout(() => {
      stopTimers();
      report('timeout');
    }, 90000);
  }

  function settle(state) {
    stopTimers();
    cancelAnimationFrame(poll);
    report(state);
  }

  function progress(state) {
    if (!state) return;
    const changed = !lastProgress || state.phase !== lastProgress.phase ||
      state.completed !== lastProgress.completed || state.total !== lastProgress.total || state.progress !== lastProgress.progress;
    lastProgress = state;
    onProgress?.(state);
    if (state.phase === 'ready') {
      settle('ready');
      return;
    }
    if (state.phase === 'failed') {
      settle('failed');
      return;
    }
    if (changed) {
      if (status !== 'pending') report('loading');
      restartTimers();
    }
  }

  function inspect(loaded) {
    const doc = frame.contentDocument;
    if (!doc) {
      if (loaded) settle(url.origin === location.origin ? 'failed' : 'ready');
      return;
    }
    if (doc === previousDocument || doc.URL === 'about:blank') return;
    const navigation = doc.defaultView?.performance.getEntriesByType('navigation')[0];
    if (navigation?.responseStatus >= 400) {
      settle('failed');
      return;
    }
    const root = doc.documentElement;
    const ownUi = root?.getAttribute('data-atlas-load-ui');
    const win = doc.defaultView;
    if (!win?.CaseLoading && (loaded || ownUi === 'native')) {
      const scripts = doc.querySelectorAll('script[type="application/x-case-script"]');
      if (loaded && Array.from(scripts).some(script => !script.dataset.executed)) {
        settle('failed');
        return;
      }
      if (ownUi === 'native' && (scripts.length || doc.readyState === 'loading')) return;
    }
    if (hostManaged && ownUi === 'native') {
      onNative?.();
      settle('ready');
      if (loaded) onLoaded?.();
      return;
    }
    if (hostManaged && (ownUi === 'host' || win?.__atlasLoadState?.mode === 'host')) {
      if (watchedDocument !== doc) {
        watchedDocument = doc;
        lastProgress = undefined;
        win.addEventListener('atlas-load-progress', event => {
          if (frame.contentDocument === doc) progress(event.detail);
        }, { signal });
        progress(win.__atlasLoadState);
      }
      cancelAnimationFrame(poll);
      if (loaded) onLoaded?.();
      return;
    }
    if (ownUi != null || doc.getElementById('case-resource-loader')) {
      settle('ready');
      if (onReady && watchedDocument !== doc) {
        watchedDocument = doc;
        if (ownUi === 'ready') onReady();
        else win.addEventListener('atlas-material-ready', onReady, { once: true, signal });
      }
    } else if (loaded) {
      if (expectsUi || root?.hasAttribute('data-atlas-expects-load-ui')) {
        settle('failed');
        return;
      }
      settle('ready');
    }
    if (loaded) onLoaded?.();
  }

  function probe() {
    poll = requestAnimationFrame(probe);
    inspect(false);
  }

  restartTimers();
  poll = requestAnimationFrame(probe);
  frame.addEventListener('load', () => inspect(true), { signal });
  frame.addEventListener('error', () => settle('failed'), { signal });
  if (hostManaged) frame.setAttribute('data-atlas-host', 'true');
  frame.loading = 'eager';
  frame.src = url.href;
  return () => {
    stopTimers();
    cancelAnimationFrame(poll);
    events.abort();
  };
}

export function retryVideo(video) {
  const assets = window.AtlasAssets;
  assets?.retry(video, true);
  if (!assets?.state(video)?.switching) video.load();
}

export function followVideoFrames(video, onFrame) {
  const current = () => onFrame(video.currentTime);
  video.addEventListener('seeked', current);
  if (video.requestVideoFrameCallback) {
    const present = (_, { mediaTime }) => {
      video.requestVideoFrameCallback(present);
      onFrame(mediaTime);
    };
    video.requestVideoFrameCallback(present);
  } else {
    video.addEventListener('timeupdate', current);
  }
}

const active = new WeakMap();

export function load(element, src, { expectsUi = false, language = 'zh', onReady, shouldPlay } = {}) {
  active.get(element)?.();
  const isFrame = element instanceof HTMLIFrameElement;
  const host = element.parentElement;
  host.classList.add('atlas-embed-host');
  const overlay = document.createElement('div');
  overlay.className = 'atlas-embed-loading';
  overlay.hidden = true;
  overlay.innerHTML = '<div class="case-load-panel"><p class="case-load-label" role="status"></p><div class="case-load-track case-load-track--indeterminate" aria-hidden="true"><i></i></div><div class="case-load-actions"><button type="button"></button></div></div>';
  const status = overlay.querySelector('p');
  const track = overlay.querySelector('.case-load-track');
  const actions = overlay.querySelector('.case-load-actions');
  const retry = overlay.querySelector('button');
  retry.textContent = language === 'en' ? 'Retry' : '重试';
  const subject = isFrame ? '预览' : '视频';
  const messages = language === 'en' ? {
    loading: 'Loading preview…', slow: 'The preview is still loading.', failed: 'Preview could not load.', timeout: 'The preview is taking too long to load.',
    buffering: 'Buffering…', 'buffering-slow': 'Still buffering…',
  } : {
    loading: isFrame ? '正在载入预览…' : shouldPlay ? '正在载入原作…' : '正在载入视频首帧…',
    slow: `${subject}仍在载入`, failed: `${subject}未能载入`, timeout: `${subject}载入超时`,
    buffering: '正在缓冲视频…', 'buffering-slow': '视频仍在缓冲',
  };
  host.append(overlay);

  function report(state) {
    const ready = state === 'ready';
    const buffering = state === 'buffering' || state === 'buffering-slow';
    element.inert = !ready && !buffering;
    overlay.hidden = ready;
    overlay.toggleAttribute('data-buffering', buffering);
    if (ready) return;
    status.textContent = messages[state];
    track.hidden = state === 'failed' || state === 'timeout';
    actions.hidden = state === 'loading' || state === 'buffering';
  }

  let stop, observer;
  function start(retrying = false) {
    stop?.();
    if (retrying) report('loading');
    if (isFrame) {
      stop = watchFrame(element, src, { expectsUi, onReady, onState: report });
      return;
    }
    const events = new AbortController();
    const { signal } = events;
    let clear, hasFrame = false;
    const finish = state => {
      clear?.();
      clear = undefined;
      if (state === 'ready') hasFrame = true;
      report(state);
    };
    const wait = () => {
      if (clear) return;
      clear = loadTimers(state => {
        if (!hasFrame) report(state);
        else if (!element.error && (element.seeking || element.readyState < HTMLMediaElement.HAVE_FUTURE_DATA)) {
          report(state === 'slow' ? 'buffering-slow' : 'buffering');
        }
      }, { delay: hasFrame ? 400 : 150 });
    };
    const frameReady = () => {
      if (!shouldPlay || (!element.error && !shouldPlay() && !element.seeking && element.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA)) finish('ready');
    };
    const mobile = matchMedia('(max-width: 1023px)');
    const metadataReady = event => {
      if (hasFrame || shouldPlay?.() || !element.paused || element.error || element.readyState < HTMLMediaElement.HAVE_METADATA) return;
      if (element.poster || (mobile.matches && (event.type === 'suspend' || element.networkState === HTMLMediaElement.NETWORK_IDLE))) finish('ready');
    };
    element.addEventListener('loadeddata', frameReady, { signal });
    element.addEventListener('canplay', frameReady, { signal });
    element.addEventListener('loadedmetadata', metadataReady, { signal });
    element.addEventListener('suspend', metadataReady, { signal });
    element.addEventListener('error', () => finish('failed'), { signal });
    if (shouldPlay) {
      const playbackWait = () => { if (!element.error && shouldPlay()) wait(); };
      element.addEventListener('play', playbackWait, { signal });
      element.addEventListener('waiting', playbackWait, { signal });
      element.addEventListener('playing', () => {
        if (!shouldPlay() || element.paused || element.error) return;
        finish('ready');
      }, { signal });
      element.addEventListener('pause', frameReady, { signal });
      element.addEventListener('seeking', () => {
        if (!element.error && element.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) wait();
      }, { signal });
      element.addEventListener('seeked', frameReady, { signal });
    }
    wait();
    stop = () => { clear?.(); events.abort(); };
    element.preload = 'auto';
    const assets = window.AtlasAssets;
    if (retrying) {
      retryVideo(element);
      if (shouldPlay?.()) (assets ? assets.play(element) : element.play()).catch(() => {});
    } else if (assets) assets.attach(element, src);
    else element.src = src;
  }

  retry.onclick = () => start(true);
  const dispose = () => {
    stop?.();
    observer?.disconnect();
    element.inert = false;
    overlay.remove();
    active.delete(element);
  };
  active.set(element, dispose);
  if (isFrame && element.loading === 'lazy') {
    observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      start();
    }, { rootMargin: '120px' });
    observer.observe(element);
  } else {
    start();
  }
  return dispose;
}

export function loadPoster(stage, frame, video, { codeUrl, videoSrc, onCodeReady, onChange }) {
  const hosted = Boolean(window.frameElement?.hasAttribute('data-atlas-host'));
  const labels = { pair: '正在准备页面', code: '正在准备页面', original: '正在准备页面' };
  const overlay = hosted ? null : document.createElement('div');
  if (overlay) {
    stage.classList.add('atlas-embed-host');
    overlay.className = 'atlas-embed-loading';
    overlay.innerHTML = '<div class="case-load-panel"><p class="case-load-label" role="status"></p><div class="case-load-track" aria-hidden="true"><i></i></div><p class="case-load-count"></p><div class="case-load-actions" hidden><button type="button">重试</button></div></div>';
    overlay.querySelector('button').onclick = retry;
    stage.append(overlay);
  }

  const buffer = document.createElement('div');
  buffer.className = 'atlas-embed-loading';
  buffer.dataset.buffering = '';
  buffer.hidden = true;
  buffer.innerHTML = '<div class="case-load-panel"><p class="case-load-label" role="status"></p></div>';
  buffer.firstElementChild.style.background = 'color-mix(in srgb, var(--surface) 85%, transparent)';
  const bufferLabel = buffer.querySelector('p');
  video.parentElement.classList.add('atlas-embed-host');
  video.parentElement.append(buffer);

  let mode, state, codeState, stopCode, timeoutTimer, bufferDelayTimer, bufferTimer, metadataTimer;
  let codeReady = false, codeFailed = false, videoReady = false, videoFailed = false;

  function refresh() {
    const needCode = mode !== 'original';
    const needVideo = mode !== 'code';
    const failed = (needCode && codeFailed) || (needVideo && videoFailed);
    const ready = (!needCode || codeReady) && (!needVideo || videoReady);
    const phase = failed ? 'failed' : ready ? 'ready' : 'pending';
    const label = failed ? '页面未能加载' : labels[mode];
    const total = (needCode ? codeState?.total ?? 1 : 0) + Number(needVideo);
    const completed = (needCode ? codeState?.completed ?? 0 : 0) + Number(needVideo && videoReady);
    if (state?.phase === phase && state.label === label && state.completed === completed && state.total === total) return;
    const phaseChanged = state?.phase !== phase;
    state = { mode: 'host', phase, label, progress: completed / total, completed, total, detail: `${completed} / ${total} 项关键素材`, onRetry: retry };
    window.__atlasLoadState = state;
    window.dispatchEvent(new CustomEvent('atlas-load-progress', { detail: state }));
    if (overlay) {
      clearTimeout(timeoutTimer);
      showNotice(label, phase);
      if (phase === 'pending') timeoutTimer = setTimeout(() => showNotice('页面加载超时', 'failed'), 90000);
    }
    if (phase !== 'ready') clearBuffer();
    if (phaseChanged) onChange();
  }

  function showNotice(label, phase) {
    overlay.hidden = phase === 'ready';
    overlay.querySelector('.case-load-label').textContent = label;
    overlay.querySelector('.case-load-track i').style.width = `${100 * state.progress}%`;
    overlay.querySelector('.case-load-count').textContent = state.detail;
    overlay.querySelector('.case-load-actions').hidden = phase !== 'failed';
  }

  function startCode() {
    stopCode?.();
    codeState = undefined;
    codeFailed = false;
    stopCode = watchFrame(frame, codeUrl, {
      hostManaged: true,
      expectsUi: true,
      onState(status) {
        if ((status !== 'failed' && status !== 'timeout') || codeReady || codeFailed) return;
        codeFailed = true;
        refresh();
      },
      onProgress(progress) {
        codeState = progress;
        if (progress.phase === 'ready' && !codeReady) codeReady = onCodeReady();
        codeFailed = progress.phase === 'failed' || (progress.phase === 'ready' && !codeReady);
        refresh();
      },
    });
  }

  function retry() {
    clearTimeout(metadataTimer);
    state = undefined;
    if (mode !== 'original' && !codeReady) startCode();
    if (mode !== 'code' && (!videoReady || videoFailed)) {
      videoReady = videoFailed = false;
      retryVideo(video);
    }
    if (mode !== 'code' && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) videoFrame();
    refresh();
  }

  function clearBuffer() {
    clearTimeout(bufferDelayTimer);
    bufferDelayTimer = undefined;
    clearTimeout(bufferTimer);
    buffer.hidden = true;
  }

  function startBuffer() {
    if (state?.phase !== 'ready' || mode === 'code' || bufferDelayTimer || !buffer.hidden) return;
    bufferDelayTimer = setTimeout(() => {
      bufferDelayTimer = undefined;
      if (state?.phase !== 'ready' || mode === 'code' || video.error ||
          (!video.seeking && (video.paused || video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA))) return;
      bufferLabel.textContent = '正在缓冲视频…';
      buffer.hidden = false;
      bufferTimer = setTimeout(() => { bufferLabel.textContent = '视频仍在缓冲'; }, 12000);
    }, 400);
  }

  function markVideoReady() {
    clearTimeout(metadataTimer);
    if (videoReady && !videoFailed) return;
    videoReady = true;
    videoFailed = false;
    refresh();
  }

  function videoMetadata(event) {
    if (videoReady || video.error || video.readyState < HTMLMediaElement.HAVE_METADATA) return;
    if (!event || video.networkState === HTMLMediaElement.NETWORK_IDLE) {
      markVideoReady();
    } else if (event.type === 'loadedmetadata') {
      clearTimeout(metadataTimer);
      metadataTimer = setTimeout(videoMetadata, 2500);
    }
  }

  function videoFrame() {
    if (video.seeking || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
    markVideoReady();
    clearBuffer();
  }

  for (const event of ['loadeddata', 'canplay', 'playing', 'seeked']) video.addEventListener(event, videoFrame);
  video.addEventListener('loadedmetadata', videoMetadata);
  video.addEventListener('suspend', videoMetadata);
  video.addEventListener('waiting', () => { if (!video.paused || video.seeking) startBuffer(); });
  video.addEventListener('seeking', () => {
    if (!video.error && video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) startBuffer();
  });
  video.addEventListener('timeupdate', () => {
    if ((bufferDelayTimer || !buffer.hidden) && !video.seeking && video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) clearBuffer();
  });
  video.addEventListener('pause', () => { if (!video.seeking) clearBuffer(); });
  video.addEventListener('error', () => { videoFailed = true; refresh(); });

  return {
    get ready() { return state?.phase === 'ready'; },
    setMode(nextMode) {
      if (mode === nextMode) return;
      mode = nextMode;
      clearBuffer();
      if (mode !== 'original' && !stopCode) startCode();
      if (mode !== 'code' && !video.hasAttribute('src')) {
        video.preload = 'auto';
        if (window.AtlasAssets) window.AtlasAssets.attach(video, videoSrc);
        else video.src = videoSrc;
        if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) videoFrame();
      }
      refresh();
    },
  };
}
