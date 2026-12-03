function loadTimers(onState, onTimeout) {
  const timers = [
    setTimeout(() => onState('loading'), 200),
    setTimeout(() => onState('slow'), 8000),
  ];
  if (onTimeout) timers.push(setTimeout(onTimeout, 30000));
  return () => timers.forEach(timer => clearTimeout(timer));
}

export function watchFrame(frame, src, { expectsUi = false, onState, onLoaded, onReady }) {
  const url = new URL(src, frame.baseURI);
  const previousDocument = frame.contentDocument;
  const events = new AbortController();
  const { signal } = events;
  let watchedDocument;

  function settle(state) {
    stopTimers();
    clearInterval(poll);
    onState(state);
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
    if (ownUi != null || doc.getElementById('case-resource-loader')) {
      settle('ready');
      if (onReady && watchedDocument !== doc) {
        watchedDocument = doc;
        if (ownUi === 'ready') onReady();
        else doc.defaultView.addEventListener('atlas-material-ready', onReady, { once: true, signal });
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

  const stopTimers = loadTimers(onState, () => settle('timeout'));
  const poll = setInterval(() => inspect(false), 100);
  frame.addEventListener('load', () => inspect(true), { signal });
  frame.addEventListener('error', () => settle('failed'), { signal });
  frame.loading = 'eager';
  frame.src = url.href;
  return () => {
    stopTimers();
    clearInterval(poll);
    events.abort();
  };
}

export function retryVideo(video) {
  const assets = window.AtlasAssets;
  assets?.retry(video);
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
        const buffering = hasFrame && (shouldPlay?.() || element.seeking);
        report(buffering ? (state === 'slow' ? 'buffering-slow' : 'buffering') : state);
      });
    };
    const frameReady = () => {
      if (!shouldPlay || (!element.error && !shouldPlay() && !element.seeking && element.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA)) finish('ready');
    };
    element.addEventListener('loadeddata', frameReady, { signal });
    element.addEventListener('canplay', frameReady, { signal });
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
