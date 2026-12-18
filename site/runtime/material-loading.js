(() => {
  const root = document.documentElement;
  const readySelector = document.currentScript.dataset.ready;
  const isHosted = Boolean(window.frameElement?.hasAttribute('data-atlas-host') || window.frameElement?.hasAttribute('data-atlas-shell-host'));
  const runtime = import(new URL('embed-loading.js', document.currentScript.src));
  const events = new AbortController();
  let total = 1, completed = 0;
  let phase = 'pending';
  let label = '正在准备页面';
  let retryable = true;
  let panel, observer, activity, publisher;
  const settled = () => phase === 'ready' || phase === 'failed';

  function mount() {
    if (!document.body || phase === 'ready') return;
    observer.disconnect();
    document.body.append(panel);
    root.dataset.atlasLoadUi = phase;
  }

  function publish() {
    const progress = completed / total;
    const detail = total > 1 && phase !== 'failed' ? completed + ' / ' + total + ' 项关键素材' : '';
    if (isHosted) {
      publisher?.({ mode: 'host', phase, label, progress: total > 1 ? progress : null, completed, total, detail, retryable });
      return;
    }
    panel.querySelector('.case-load-label').textContent = label;
    const track = panel.querySelector('.case-load-track');
    track.classList.toggle('case-load-track--indeterminate', total === 1);
    track.setAttribute('aria-valuemax', total);
    if (total === 1) track.removeAttribute('aria-valuenow');
    else track.setAttribute('aria-valuenow', completed);
    track.firstElementChild.style.width = total === 1 ? '' : 100 * progress + '%';
    const count = panel.querySelector('.case-load-count');
    count.textContent = detail;
    track.hidden = phase === 'failed';
    count.hidden = !detail;
    panel.querySelector('.case-load-actions').hidden = !retryable || phase === 'pending' || phase === 'loading';
    if (panel.isConnected) root.dataset.atlasLoadUi = phase;
  }

  if (isHosted) {
    root.dataset.atlasLoadUi = 'host';
  } else {
    panel = document.createElement('section');
    panel.id = 'case-resource-loader';
    panel.lang = 'zh';
    panel.innerHTML = '<div class="case-load-panel"><p class="case-load-label" role="status"></p><div class="case-load-track" role="progressbar" aria-label="关键素材加载进度"><i></i></div><p class="case-load-count"></p><div class="case-load-actions" hidden><button type="button">重试</button></div></div>';
    panel.querySelector('button').onclick = () => location.reload();
    observer = new MutationObserver(mount);
    observer.observe(root, { childList: true });
    mount();
  }
  publish();

  function cleanup() {
    activity?.stop();
    observer?.disconnect();
    events.abort();
  }

  function fail(message = '页面未能加载', options = {}) {
    if (settled()) return;
    phase = 'failed';
    label = message;
    retryable = options.retryable !== false;
    cleanup();
    if (panel && !panel.isConnected) {
      if (document.body) mount();
      else document.addEventListener('DOMContentLoaded', mount, { once: true });
    }
    publish();
  }

  function onError(event) {
    const target = event.target;
    if (target === window || target instanceof HTMLScriptElement) fail();
  }
  window.addEventListener('error', onError, { capture: true, signal: events.signal });
  window.addEventListener('pagehide', event => {
    if (!event.persisted) cleanup();
  }, { signal: events.signal });
  runtime.then(({ publishLoadState, watchLoadActivity }) => {
    publisher = publishLoadState;
    if (!settled() && !events.signal.aborted) {
      activity = watchLoadActivity(next => {
        phase = next;
        label = next === 'loading' ? '正在准备页面' : '页面仍在加载';
        publish();
      });
      activity.reset();
    }
    publish();
  }, () => {
    fail();
    if (isHosted) root.dataset.atlasLoadUi = 'failed';
  });

  function track(promise) {
    if (!settled() && !events.signal.aborted) {
      total++;
      publish();
    }
    return Promise.resolve(promise).then(result => {
      if (!settled() && !events.signal.aborted) {
        completed++;
        if (phase !== 'pending') {
          phase = 'loading';
          label = '正在准备页面';
        }
        activity?.progress();
        publish();
      }
      return result;
    });
  }

  function run(promise, render) {
    const startup = Promise.resolve(promise).then(result => {
      if (!settled() && !events.signal.aborted && render) return render(result);
      return result;
    }).then(result => {
      if (settled() || events.signal.aborted) return result;
      phase = 'ready';
      completed = total;
      cleanup();
      if (isHosted) publish();
      else {
        root.dataset.atlasLoadUi = 'ready';
        panel.remove();
      }
      window.dispatchEvent(new Event('atlas-material-ready'));
      return result;
    });
    startup.catch(() => fail());
    return startup;
  }

  function image(source) {
    const element = source instanceof HTMLImageElement ? source : new Image();
    const path = window.AtlasAssets?.original(element) || element.getAttribute('src') || source;
    const decode = async url => {
      const target = new URL(url, location.href);
      if (element.src !== target.href) {
        if (target.origin !== location.origin && location.protocol !== 'file:') element.crossOrigin = 'anonymous';
        element.src = target.href;
      }
      await element.decode();
      return element;
    };
    return track(window.AtlasAssets ? AtlasAssets.load(path, decode) : decode(path));
  }

  window.AtlasMaterialLoading = { track, run, image, fail };
  if (readySelector) {
    const mounted = new MutationObserver(check);
    function check() {
      if (!document.querySelector(readySelector)) return;
      mounted.disconnect();
      run();
    }
    events.signal.addEventListener('abort', () => mounted.disconnect(), { once: true });
    mounted.observe(root, { childList: true, subtree: true });
    check();
  }
})();
