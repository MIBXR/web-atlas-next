const delay = 150;
const slow = 12000;
const stalled = 90000;
const abortError = () => new DOMException('Aborted', 'AbortError');

export function watchLoadActivity(onState) {
  let flashTimer, slowTimer, stalledTimer;
  function stop() {
    clearTimeout(flashTimer);
    clearTimeout(slowTimer);
    clearTimeout(stalledTimer);
  }
  function progress() {
    clearTimeout(slowTimer);
    clearTimeout(stalledTimer);
    slowTimer = setTimeout(() => onState('slow'), slow);
    stalledTimer = setTimeout(() => onState('stalled'), stalled);
  }
  function reset() {
    stop();
    flashTimer = setTimeout(() => onState('loading'), delay);
    progress();
  }
  return { reset, progress, stop };
}

export function withDeadline(signal, ms, run) {
  if (AbortSignal.any && AbortSignal.timeout) {
    return run(AbortSignal.any([signal, AbortSignal.timeout(ms)]));
  }
  const controller = new AbortController();
  const abort = () => controller.abort(signal.reason);
  if (signal.aborted) abort();
  else signal.addEventListener('abort', abort, { once: true });
  const timer = setTimeout(() => controller.abort(new DOMException('Timed out', 'TimeoutError')), ms);
  return Promise.resolve().then(() => run(controller.signal)).finally(() => {
    clearTimeout(timer);
    signal.removeEventListener('abort', abort);
  });
}

export function isTrustedSameOrigin(candidate, expectedUrl) {
  const value = typeof candidate === 'string' ? candidate : candidate.origin;
  if (value === 'null') return false;
  try {
    if ('Origin' in globalThis && typeof Origin.from === 'function') {
      const source = Origin.from(value);
      const expected = Origin.from(expectedUrl);
      return !source.opaque && !expected.opaque && source.isSameOrigin(expected);
    }
    const source = new URL(value).origin;
    return source !== 'null' && source === new URL(expectedUrl).origin;
  } catch {
    return false;
  }
}

let nextSession = 0;
let nextSequence = 0;

export function publishLoadState(state) {
  const frame = window.frameElement;
  const session = Number(frame?.getAttribute('data-atlas-session'));
  const attempt = state.attempt ?? Number(frame?.getAttribute('data-atlas-attempt') || 1);
  const type = state.phase === 'ready' ? 'presented' : state.phase === 'failed' ? 'error' : 'snapshot';
  const packet = { v: 1, session, attempt, seq: ++nextSequence, type, payload: state };
  window.__atlasLoadState = state;
  window.__atlasLoadPacket = packet;
  window.dispatchEvent(new CustomEvent('atlas-load-progress', { detail: state }));
  if (session && location.origin !== 'null') {
    const { onRetry, onContinue, ...payload } = state;
    parent.postMessage({ ...packet, payload }, location.origin);
  }
}

export function watchFrame(frame, src, { expectsUi = false, hostManaged = false, demoSync = false, theme, themePreference, signal, onState, onProgress, onLoaded, onReady, onNative, onDemoMessage, onDocumentChange, onDocumentNavigate }) {
  const url = new URL(src, frame.baseURI);
  const previousDocument = frame.contentDocument;
  const events = new AbortController();
  const session = ++nextSession;
  const timers = watchLoadActivity(report);
  let attempt = 1, seq = 0, doc, documentEvents, lastProgress, status = 'pending', poll = 0;
  let managed = false;
  let initialSettled = false;
  let lastReportedDoc = null;
  let currentTheme = theme === 'dark' || theme === 'light' ? theme : null;
  let currentPreference = themePreference === 'dark' || themePreference === 'light' || themePreference === 'system' ? themePreference : undefined;

  function postDemo(type, payload) {
    if (!demoSync || events.signal.aborted || url.origin === 'null') return false;
    try {
      frame.contentWindow?.postMessage({ v: 1, session, type, payload }, url.origin);
      return true;
    } catch {
      return false;
    }
  }

  function requestDemo() {
    return postDemo('demo-request', {});
  }

  function selectDemo(payload) {
    return postDemo('demo-select', payload);
  }

  function getLiveUrl() {
    try {
      const current = frame.contentDocument;
      if (!current || current === previousDocument || current.URL === 'about:blank') return null;
      if (!isTrustedSameOrigin(current.URL, url.href)) return null;
      return current.URL;
    } catch {
      return null;
    }
  }

  function getLiveTitle() {
    try {
      const current = frame.contentDocument;
      if (!current || current === previousDocument || current.URL === 'about:blank') return '';
      if (!isTrustedSameOrigin(current.URL, url.href)) return '';
      return current.title || '';
    } catch {
      return '';
    }
  }

  function pushTheme(notify = true) {
    if (!currentTheme) return;
    frame.setAttribute('data-atlas-theme', currentTheme);
    if (currentPreference) frame.setAttribute('data-atlas-theme-preference', currentPreference);
    else frame.removeAttribute('data-atlas-theme-preference');
    if (!notify || events.signal.aborted || url.origin === 'null') return;
    try {
      frame.contentWindow?.postMessage({
        v: 1,
        session,
        type: 'theme',
        theme: currentTheme,
        preference: currentPreference,
      }, url.origin);
    } catch {
      /* Ignore frames that have not navigated to a compatible window yet. */
    }
  }

  function setTheme(nextTheme, nextPreference = currentPreference) {
    if (events.signal.aborted || (nextTheme !== 'light' && nextTheme !== 'dark')) return;
    const changed = nextTheme !== currentTheme || nextPreference !== currentPreference;
    currentTheme = nextTheme;
    currentPreference = nextPreference === 'dark' || nextPreference === 'light' || nextPreference === 'system' ? nextPreference : undefined;
    if (changed) pushTheme(true);
  }

  function report(state) {
    if (status === state || events.signal.aborted) return;
    status = state;
    onState(state);
  }

  function settle(state) {
    if (state === 'ready' || state === 'degraded') initialSettled = true;
    timers.stop();
    report(state);
  }

  function progress(packet) {
    if (!packet || packet.v !== 1 || packet.session !== session || packet.attempt !== attempt || packet.seq <= seq || status === 'failed') return;
    seq = packet.seq;
    const state = packet.payload;
    const previous = lastProgress;
    lastProgress = state;
    if ((status === 'ready' || status === 'degraded') && !['ready', 'degraded', 'failed'].includes(state.phase)) return;
    onProgress?.(state);
    if (['ready', 'degraded', 'failed'].includes(state.phase)) {
      settle(state.phase);
    } else if (state.phase === 'stalled') {
      timers.stop();
      report('stalled');
    } else if (state.phase === 'slow') {
      if (status !== 'stalled') report('slow');
    } else if (!previous ||
      state.completed > previous.completed || state.loaded > previous.loaded || state.progress > previous.progress) {
      if (status !== 'pending') report('loading');
      timers.progress();
    }
  }

  function reset(nextAttempt = attempt + 1) {
    if (events.signal.aborted || nextAttempt <= attempt) return attempt;
    attempt = nextAttempt;
    seq = 0;
    lastProgress = undefined;
    frame.setAttribute('data-atlas-attempt', String(attempt));
    report('loading');
    timers.reset();
    return attempt;
  }

  function inspect(loaded) {
    const current = frame.contentDocument;
    if (!current) {
      if (loaded && status !== 'failed') settle(url.origin === location.origin ? 'failed' : 'ready');
      return;
    }
    if (current === previousDocument || current.URL === 'about:blank') return;
    const win = current.defaultView;
    if (!win || !isTrustedSameOrigin(current.URL, url.href)) {
      if (loaded) settle('failed');
      return;
    }
    if (doc !== current) {
      const hadDoc = Boolean(doc);
      if (hadDoc) {
        documentEvents.abort();
        seq = 0;
        lastProgress = undefined;
        managed = false;
        report('pending');
        timers.reset();
        if (demoSync) onDocumentChange?.();
      }
      doc = current;
      documentEvents = new AbortController();
      if (demoSync) {
        const emitCurrent = () => {
          if (!initialSettled || events.signal.aborted || frame.contentDocument !== current) return;
          if (!isTrustedSameOrigin(current.URL, url.href)) return;
          lastReportedDoc = current;
          onDocumentNavigate?.({ url: current.URL, title: current.title || '' });
        };
        win.addEventListener('hashchange', emitCurrent, { signal: documentEvents.signal });
        win.addEventListener('popstate', emitCurrent, { signal: documentEvents.signal });
        win.addEventListener('pageshow', event => {
          if (!event.persisted) return;
          requestDemo();
          emitCurrent();
        }, { signal: documentEvents.signal });
      }
    }
    if (status === 'failed') return;
    const navigation = win.performance.getEntriesByType('navigation')[0];
    if (navigation?.responseStatus >= 400) {
      settle('failed');
      return;
    }
    const root = doc.documentElement;
    const ownUi = root?.getAttribute('data-atlas-load-ui');
    if (ownUi === 'failed' && hostManaged) {
      settle('failed');
      return;
    }
    const requiresLoader = expectsUi || root?.hasAttribute('data-atlas-expects-load-ui');
    const missingScripts = [...doc.querySelectorAll('script[type="application/x-case-script"]')].some(script => !script.dataset.executed);
    if (loaded && missingScripts && !win.CaseLoading) {
      settle('failed');
      return;
    }
    if (hostManaged && (ownUi === 'host' || win.__atlasLoadState?.mode === 'host')) {
      managed = Boolean(win.__atlasLoadPacket);
      if (loaded && !win.__atlasLoadPacket && !win.CaseLoading && !win.AtlasMaterialLoading && !win.__atlasLoadPending) {
        settle('failed');
        return;
      }
      progress(win.__atlasLoadPacket);
      if (loaded) onLoaded?.();
      return;
    }
    if (hostManaged && ownUi === 'native') {
      if (!loaded && missingScripts && !win.CaseLoading) return;
      onNative?.();
      settle('ready');
    } else if (ownUi != null || doc.getElementById('case-resource-loader')) {
      if (status !== 'ready') {
        if (onReady && ownUi !== 'ready') win.addEventListener('atlas-material-ready', onReady, { once: true, signal: documentEvents.signal });
        settle('ready');
        if (ownUi === 'ready') onReady?.();
      }
    } else if (loaded) {
      if (requiresLoader || missingScripts) settle('failed');
      else settle('ready');
    }
    if (loaded && status !== 'failed') {
      if (demoSync && initialSettled && doc && lastReportedDoc !== doc) {
        const wasReported = lastReportedDoc !== null;
        lastReportedDoc = doc;
        if (wasReported) onDocumentNavigate?.({ url: doc.URL, title: doc.title || '' });
      } else if (demoSync && initialSettled && doc && lastReportedDoc === null) {
        lastReportedDoc = doc;
      }
      onLoaded?.();
    }
  }

  function probe() {
    inspect(false);
    if (!managed && !['ready', 'degraded', 'failed', 'stalled'].includes(status)) poll = requestAnimationFrame(probe);
  }

  function dispose() {
    timers.stop();
    cancelAnimationFrame(poll);
    documentEvents?.abort();
    events.abort();
    signal?.removeEventListener('abort', dispose);
  }

  if (signal?.aborted) {
    dispose();
    return { dispose, reset, setTheme, requestDemo, selectDemo, getLiveUrl, getLiveTitle };
  }
  signal?.addEventListener('abort', dispose, { once: true });
  frame.setAttribute('data-atlas-session', String(session));
  frame.setAttribute('data-atlas-attempt', String(attempt));
  if (hostManaged) frame.setAttribute('data-atlas-host', 'true');
  if (demoSync) frame.setAttribute('data-atlas-demo-host', 'true');
  else frame.removeAttribute('data-atlas-demo-host');
  pushTheme(false);
  window.addEventListener('message', event => {
    if (event.source !== frame.contentWindow || !isTrustedSameOrigin(event, url.href)) return;
    const data = event.data;
    if (data?.v === 1 && data.type === 'theme-request' && (!data.session || data.session === session)) {
      pushTheme(true);
      return;
    }
    if (demoSync && data?.v === 1 && typeof data.type === 'string' && data.type.startsWith('demo-')) {
      if (data.session !== session) return;
      if (frame.contentDocument && frame.contentDocument !== doc) inspect(false);
      const current = frame.contentDocument;
      if (!current || current !== doc || !isTrustedSameOrigin(current.URL, url.href)) return;
      const currentDocId = current.defaultView?.AtlasEmbedDemo?.documentId ?? null;
      if (!currentDocId || data.payload?.documentId !== currentDocId) return;
      onDemoMessage?.(data, { documentId: currentDocId });
      return;
    }
    if (frame.contentDocument && frame.contentDocument !== doc) inspect(false);
    if (frame.contentDocument !== doc) return;
    const packet = doc?.defaultView?.__atlasLoadPacket;
    if (data?.v === 1 && data.session === session && data.attempt === attempt && packet?.seq === data.seq) progress(packet);
  }, { signal: events.signal });
  frame.addEventListener('load', () => {
    cancelAnimationFrame(poll);
    pushTheme(true);
    inspect(true);
    if (demoSync) requestDemo();
    if (!managed && !['ready', 'degraded', 'failed', 'stalled'].includes(status)) poll = requestAnimationFrame(probe);
  }, { signal: events.signal });
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    cancelAnimationFrame(poll);
    pushTheme(true);
    inspect(false);
    if (demoSync) requestDemo();
    if (!managed && !['ready', 'degraded', 'failed', 'stalled'].includes(status)) poll = requestAnimationFrame(probe);
  }, { signal: events.signal });
  frame.addEventListener('error', () => settle('failed'), { signal: events.signal });

  timers.reset();
  poll = requestAnimationFrame(probe);
  frame.loading = 'eager';
  frame.src = url.href;
  return { dispose, reset, setTheme, requestDemo, selectDemo, getLiveUrl, getLiveTitle };
}

function hasCurrentFrame(video) {
  return !video.error && !video.seeking && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && video.videoWidth > 0;
}

export function awaitMediaFirstFrame(video, { autoplay = true, signal, hasSurface, onSurface } = {}) {
  return new Promise((resolve, reject) => {
    const events = new AbortController();
    let suspended = false, surfaceReported = false, poster, frameCallback = 0, paint = 0;
    const sources = [...video.querySelectorAll(':scope > source[src]')];
    function clean() {
      events.abort();
      if (frameCallback) video.cancelVideoFrameCallback(frameCallback);
      cancelAnimationFrame(paint);
      signal?.removeEventListener('abort', abort);
    }
    function abort() {
      clean();
      reject(signal.reason ?? abortError());
    }
    function fail() {
      clean();
      reject(Object.assign(new Error('视频首帧未能载入', { cause: video.error }), { reason: 'media-error' }));
    }
    function presented() {
      frameCallback = paint = 0;
      if (!hasCurrentFrame(video)) return;
      clean();
      resolve();
    }
    function surface() {
      if (events.signal.aborted || surfaceReported || video.error || video.readyState < HTMLMediaElement.HAVE_METADATA) return;
      surfaceReported = true;
      onSurface();
    }
    function check(event) {
      if (video.error) return fail();
      if (event?.type === 'suspend') suspended = true;
      if (!surfaceReported && onSurface && (!autoplay || suspended) &&
        video.readyState >= HTMLMediaElement.HAVE_METADATA) {
        if (hasSurface?.()) surface();
        else if (video.poster && poster !== video.poster) {
          poster = video.poster;
          const source = poster;
          const image = new Image();
          image.src = source;
          image.decode().then(() => {
            if (video.poster === source) surface();
          }, () => {});
        }
      }
      if (!hasCurrentFrame(video)) return;
      if (!video.paused && video.requestVideoFrameCallback) {
        cancelAnimationFrame(paint);
        paint = 0;
        if (!frameCallback) frameCallback = video.requestVideoFrameCallback(presented);
      } else {
        if (frameCallback) video.cancelVideoFrameCallback(frameCallback);
        frameCallback = 0;
        if (!paint) paint = requestAnimationFrame(() => { paint = requestAnimationFrame(presented); });
      }
    }
    if (signal?.aborted) return abort();
    if (video.error) return fail();
    signal?.addEventListener('abort', abort, { once: true });
    for (const event of ['loadedmetadata', 'loadeddata', 'suspend', 'canplay', 'playing', 'pause', 'seeked']) {
      video.addEventListener(event, check, { signal: events.signal });
    }
    video.addEventListener('error', fail, { signal: events.signal });
    sources.at(-1)?.addEventListener('error', () => {
      if (!window.AtlasAssets?.state(video)?.switching) fail();
    }, { signal: events.signal });
    check();
  });
}

export function watchMediaBuffering(video, { graceMs = 400, onBuffering, signal } = {}) {
  const events = new AbortController();
  let timer, buffering = false;
  const blocked = () => !video.error &&
    (video.seeking ? !hasCurrentFrame(video) && video.readyState < HTMLMediaElement.HAVE_FUTURE_DATA :
      !video.paused && video.readyState < HTMLMediaElement.HAVE_FUTURE_DATA);
  function check() {
    if (blocked()) {
      if (timer !== undefined || buffering) return;
      timer = setTimeout(() => {
        timer = undefined;
        if (blocked()) { buffering = true; onBuffering(true); }
      }, graceMs);
    } else {
      clearTimeout(timer);
      timer = undefined;
      if (buffering) { buffering = false; onBuffering(false); }
    }
  }
  function dispose() {
    clearTimeout(timer);
    events.abort();
    signal?.removeEventListener('abort', dispose);
  }
  if (signal?.aborted) { dispose(); return dispose; }
  signal?.addEventListener('abort', dispose, { once: true });
  for (const event of ['play', 'waiting', 'seeking', 'playing', 'seeked', 'pause', 'timeupdate', 'canplay', 'error', 'emptied']) {
    video.addEventListener(event, check, { signal: events.signal });
  }
  return dispose;
}

export function retryVideo(video) {
  const assets = window.AtlasAssets;
  assets?.retry(video, true);
  if (!assets?.state(video)?.switching) video.load();
}

export function followVideoFrames(video, onFrame, { signal } = {}) {
  const events = new AbortController();
  let callback = 0;
  function dispose() {
    events.abort();
    if (callback) video.cancelVideoFrameCallback(callback);
    callback = 0;
    signal?.removeEventListener('abort', dispose);
  }
  if (signal?.aborted) return dispose;
  signal?.addEventListener('abort', dispose, { once: true });
  const current = () => onFrame(video.currentTime);
  video.addEventListener('seeked', current, { signal: events.signal });
  if (video.requestVideoFrameCallback) {
    const present = (_, { mediaTime }) => {
      callback = video.requestVideoFrameCallback(present);
      onFrame(mediaTime);
    };
    callback = video.requestVideoFrameCallback(present);
  } else {
    video.addEventListener('timeupdate', current, { signal: events.signal });
  }
  return dispose;
}


const active = new WeakMap();

export function load(element, src, { expectsUi = false, language = 'zh', onReady, shouldPlay, signal } = {}) {
  active.get(element)?.();
  if (signal?.aborted) return () => {};
  const isFrame = element instanceof HTMLIFrameElement;
  const host = element.parentElement;
  host.classList.add('atlas-embed-host');
  const overlay = document.createElement('div');
  overlay.className = 'atlas-embed-loading';
  overlay.hidden = true;
  overlay.innerHTML = '<div class="case-load-panel"><p class="case-load-label"></p><div class="case-load-track case-load-track--indeterminate" aria-hidden="true"><i></i></div><div class="case-load-actions"><button type="button"></button></div></div>';
  const status = overlay.querySelector('p');
  const track = overlay.querySelector('.case-load-track');
  const actions = overlay.querySelector('.case-load-actions');
  const retry = overlay.querySelector('button');
  retry.textContent = language === 'en' ? 'Retry' : '重试';
  const subject = isFrame ? '预览' : '视频';
  const messages = language === 'en' ? {
    loading: 'Loading preview…', slow: 'The preview is still loading.', failed: 'Preview could not load.', stalled: 'The preview is taking too long to load.',
    buffering: 'Buffering…', 'buffering-slow': 'Still buffering…',
  } : {
    loading: isFrame ? '正在载入预览…' : shouldPlay ? '正在载入原作…' : '正在载入视频首帧…',
    slow: subject + '仍在载入', failed: subject + '未能载入', stalled: subject + '载入超时',
    buffering: '正在缓冲视频…', 'buffering-slow': '视频仍在缓冲',
  };
  host.append(overlay);

  function report(state) {
    const ready = state === 'ready' || state === 'degraded';
    const buffering = state === 'buffering' || state === 'buffering-slow';
    element.inert = !ready && !buffering;
    overlay.hidden = ready || state === 'pending';
    overlay.toggleAttribute('data-buffering', buffering);
    if (state === 'failed') status.setAttribute('role', 'alert');
    else if (state === 'stalled') status.setAttribute('role', 'status');
    else status.removeAttribute('role');
    if (overlay.hidden) return;
    status.textContent = messages[state];
    track.hidden = state === 'failed' || state === 'stalled';
    actions.hidden = state === 'loading' || state === 'buffering';
  }

  let stop, observer;
  function start(retrying = false) {
    stop?.();
    report(retrying ? 'loading' : 'pending');
    if (isFrame) {
      stop = watchFrame(element, src, { expectsUi, onReady, onState: report }).dispose;
      return;
    }
    const events = new AbortController();
    const timers = watchLoadActivity(report);
    let available = false, bufferTimer, bufferedEnd = 0;
    const failed = () => {
      timers.stop();
      clearTimeout(bufferTimer);
      events.abort();
      report('failed');
    };
    stop = () => {
      timers.stop();
      clearTimeout(bufferTimer);
      events.abort();
    };

    element.preload = 'auto';
    const assets = window.AtlasAssets;
    if (retrying) retryVideo(element);
    else if (assets) assets.attach(element, src);
    else element.src = src;
    timers.reset();

    const showSurface = () => {
      if (events.signal.aborted) return;
      timers.stop();
      available = true;
      report('degraded');
    };
    element.addEventListener('loadedmetadata', timers.progress, { signal: events.signal, once: true });
    element.addEventListener('progress', () => {
      if (available || !element.buffered.length) return;
      const end = element.buffered.end(element.buffered.length - 1);
      if (end > bufferedEnd) {
        bufferedEnd = end;
        timers.progress();
      }
    }, { signal: events.signal });
    awaitMediaFirstFrame(element, {
      autoplay: shouldPlay?.() ?? element.autoplay,
      signal: events.signal,
      onSurface: showSurface,
      hasSurface: element.controls ? () => true : undefined,
    }).then(() => {
      if (events.signal.aborted) return;
      timers.stop();
      available = true;
      report('ready');
      onReady?.();
    }, error => { if (error.name !== 'AbortError') failed(); });
    element.addEventListener('error', failed, { signal: events.signal });
    watchMediaBuffering(element, {
      signal: events.signal,
      onBuffering(buffering) {
        if (!available) return;
        clearTimeout(bufferTimer);
        report(buffering ? 'buffering' : 'ready');
        if (buffering) bufferTimer = setTimeout(() => report('buffering-slow'), slow);
      },
    });
    if (retrying && shouldPlay?.()) (assets ? assets.play(element) : element.play()).catch(() => {});
  }

  retry.onclick = () => start(true);
  const dispose = () => {
    if (active.get(element) !== dispose) return;
    stop?.();
    observer?.disconnect();
    element.inert = false;
    overlay.remove();
    active.delete(element);
    signal?.removeEventListener('abort', dispose);
  };
  active.set(element, dispose);
  signal?.addEventListener('abort', dispose, { once: true });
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

export function loadPoster(stage, frame, video, { codeUrl, videoSrc, onCodeReady, onChange, signal }) {
  const hosted = Boolean(window.frameElement?.hasAttribute('data-atlas-host'));
  const overlay = hosted ? null : document.createElement('div');
  if (overlay) {
    stage.classList.add('atlas-embed-host');
    overlay.className = 'atlas-embed-loading';
    overlay.hidden = true;
    overlay.innerHTML = '<div class="case-load-panel"><p class="case-load-label"></p><div class="case-load-track" aria-hidden="true"><i></i></div><p class="case-load-count"></p><div class="case-load-actions" hidden><button type="button">重试</button></div></div>';
    overlay.querySelector('button').onclick = () => retry();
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

  let mode, state, codeState, code, videoEvents, bufferTimer, attempt, disposed = false, waiting = 'pending';
  let codeReady = false, codeFailed = false, videoReady = false, videoSurface = false, videoFailed = false;
  const activity = watchLoadActivity(phase => {
    waiting = phase;
    refresh();
  });

  function refresh() {
    if (!mode || disposed) return;
    const needCode = mode !== 'original';
    const needVideo = mode !== 'code';
    const failed = (needCode && codeFailed) || (needVideo && videoFailed);
    const ready = (!needCode || codeReady) && (!needVideo || videoReady);
    const surface = (!needCode || codeReady) && (!needVideo || videoSurface);
    if (state?.phase === 'failed' && !failed) return;
    const total = (needCode ? codeState?.total ?? 1 : 0) + Number(needVideo);
    const completed = (needCode ? codeState?.completed ?? Number(codeReady) : 0) + Number(needVideo && videoReady);
    if (!failed && !ready && !surface && completed > (state?.completed ?? 0)) {
      if (waiting !== 'pending') waiting = 'loading';
      activity.progress();
    }
    const phase = failed ? 'failed' : ready ? 'ready' : surface ? 'degraded' : waiting;
    if (state?.phase === phase && state.completed === completed && state.total === total) return;
    const phaseChanged = state?.phase !== phase;
    if (['ready', 'degraded', 'failed'].includes(phase)) activity.stop();
    const label = phase === 'failed' ? '页面未能加载' : phase === 'stalled' ? '页面加载超时' : '正在准备页面';
    state = {
      mode: 'host', phase, label, progress: completed / total, completed, total,
      detail: completed + ' / ' + total + ' 项关键素材', attempt,
      retryable: !needCode || !codeFailed || codeState?.retryable !== false,
      onRetry: retry,
    };
    publishLoadState(state);
    if (overlay) {
      overlay.hidden = phase === 'pending' || ready || surface && !failed;
      const notice = overlay.querySelector('.case-load-label');
      notice.textContent = label;
      if (phase === 'failed' || phase === 'stalled') notice.setAttribute('role', phase === 'failed' ? 'alert' : 'status');
      else notice.removeAttribute('role');
      overlay.querySelector('.case-load-track i').style.width = 100 * state.progress + '%';
      overlay.querySelector('.case-load-count').textContent = state.detail;
      overlay.querySelector('.case-load-actions').hidden = phase !== 'stalled' && (phase !== 'failed' || state.retryable === false);
    }
    if (!ready && !surface || failed) clearBuffer();
    if (phaseChanged) onChange();
  }

  function startCode() {
    code?.dispose();
    codeState = undefined;
    codeFailed = false;
    code = watchFrame(frame, codeUrl.toString(), {
      hostManaged: true,
      expectsUi: true,
      onState(status) {
        if (status === 'failed') {
          codeFailed = true;
          refresh();
        }
      },
      onProgress(progress) {
        codeState = progress;
        if (progress.phase === 'ready' && !codeReady) codeReady = onCodeReady();
        codeFailed = progress.phase === 'failed' || (progress.phase === 'ready' && !codeReady);
        refresh();
      },
    });
  }

  function clearBuffer() {
    clearTimeout(bufferTimer);
    buffer.hidden = true;
  }

  function startVideo(retrying = false) {
    videoEvents?.abort();
    videoEvents = new AbortController();
    const { signal } = videoEvents;
    if (!video.hasAttribute('src')) {
      video.preload = 'auto';
      if (window.AtlasAssets) window.AtlasAssets.attach(video, videoSrc);
      else video.src = videoSrc;
    } else if (retrying) {
      retryVideo(video);
    }
    const fail = () => { videoFailed = true; refresh(); };
    video.addEventListener('error', fail, { signal });
    if (!videoReady) {
      awaitMediaFirstFrame(video, {
        autoplay: false, signal,
        onSurface() { videoSurface = true; refresh(); },
      }).then(() => {
        if (signal.aborted) return;
        videoReady = videoSurface = true;
        refresh();
      }, error => { if (error.name !== 'AbortError') fail(); });
    }
    watchMediaBuffering(video, {
      signal,
      onBuffering(buffering) {
        clearBuffer();
        if (!buffering || (state?.phase !== 'ready' && state?.phase !== 'degraded')) return;
        bufferLabel.textContent = '正在缓冲视频…';
        buffer.hidden = false;
        bufferTimer = setTimeout(() => { bufferLabel.textContent = '视频仍在缓冲'; }, slow);
      },
    });
  }

  function retry(options) {
    attempt = options?.attempt;
    state = undefined;
    waiting = 'pending';
    activity.reset();
    if (mode !== 'original' && !codeReady) startCode();
    if (mode !== 'code' && (!videoReady || videoFailed)) {
      videoReady = videoSurface = videoFailed = false;
      startVideo(true);
    }
    refresh();
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    activity.stop();
    code?.dispose();
    videoEvents?.abort();
    clearBuffer();
    overlay?.remove();
    buffer.remove();
    signal?.removeEventListener('abort', dispose);
  }

  if (signal?.aborted) dispose();
  else signal?.addEventListener('abort', dispose, { once: true });
  return {
    get ready() { return state?.phase === 'ready' || state?.phase === 'degraded'; },
    setMode(nextMode) {
      if (disposed || mode === nextMode) return;
      mode = nextMode;
      if (state?.phase === 'failed' && !hosted) state = undefined;
      waiting = 'pending';
      activity.reset();
      clearBuffer();
      if (mode !== 'original' && !code) startCode();
      if (mode === 'code') videoEvents?.abort();
      else startVideo();
      refresh();
    },
    dispose,
  };
}
