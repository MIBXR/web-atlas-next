(() => {
  const root = document.documentElement;
  const isHosted = Boolean(window.frameElement?.hasAttribute('data-atlas-host') || window.frameElement?.hasAttribute('data-atlas-shell-host'));
  const retry = () => location.reload();
  let total = 1;
  let completed = 0;
  let phase = 'pending';
  let label = '正在准备页面';
  let panel, observer;

  function mount() {
    if (!document.body) return;
    observer.disconnect();
    document.body.append(panel);
    root.dataset.atlasLoadUi = phase;
  }

  function publish() {
    const progress = completed / total;
    const detail = `${completed} / ${total} 项关键素材`;
    if (isHosted) {
      const state = { mode: 'host', phase, label, progress, completed, total, detail, onRetry: retry };
      window.__atlasLoadState = state;
      window.dispatchEvent(new CustomEvent('atlas-load-progress', { detail: state }));
      return;
    }
    panel.querySelector('.case-load-label').textContent = label;
    const track = panel.querySelector('.case-load-track');
    track.classList.toggle('case-load-track--indeterminate', total === 1);
    track.setAttribute('aria-valuemax', total);
    track.setAttribute('aria-valuenow', completed);
    track.firstElementChild.style.width = total === 1 ? '' : `${100 * progress}%`;
    const count = panel.querySelector('.case-load-count');
    count.textContent = detail;
    track.hidden = count.hidden = phase === 'failed';
    panel.querySelector('.case-load-actions').hidden = phase === 'pending' && label === '正在准备页面';
    if (panel.isConnected) root.dataset.atlasLoadUi = phase;
  }

  if (isHosted) {
    root.dataset.atlasLoadUi = 'host';
  } else {
    panel = document.createElement('section');
    panel.id = 'case-resource-loader';
    panel.lang = 'zh';
    panel.innerHTML = '<div class="case-load-panel"><p class="case-load-label" role="status"></p><div class="case-load-track" role="progressbar" aria-label="关键素材加载进度"><i></i></div><p class="case-load-count"></p><div class="case-load-actions" hidden><button type="button">重试</button></div></div>';
    panel.querySelector('button').onclick = retry;
    observer = new MutationObserver(mount);
    observer.observe(root, { childList: true });
    mount();
  }
  publish();

  function fail() {
    if (phase === 'ready' || phase === 'failed') return;
    clearTimeout(timer);
    phase = 'failed';
    label = '页面未能加载';
    publish();
  }

  const timer = setTimeout(() => {
    label = '页面仍在加载';
    publish();
  }, 20000);

  function onError(event) {
    const target = event.target;
    if (target === window || target instanceof HTMLScriptElement) fail();
  }
  window.addEventListener('error', onError, true);

  function track(promise) {
    total++;
    if (phase === 'pending') publish();
    return Promise.resolve(promise).then(result => {
      completed++;
      if (phase === 'pending') publish();
      return result;
    });
  }

  function run(promise, render) {
    const startup = Promise.resolve(promise).then(render).then(result => {
      phase = 'ready';
      completed = total;
      clearTimeout(timer);
      observer?.disconnect();
      window.removeEventListener('error', onError, true);
      if (isHosted) publish();
      else {
        root.dataset.atlasLoadUi = 'ready';
        panel.remove();
      }
      window.dispatchEvent(new Event('atlas-material-ready'));
      return result;
    });
    startup.catch(fail);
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

  window.AtlasMaterialLoading = { track, run, image };
})();
