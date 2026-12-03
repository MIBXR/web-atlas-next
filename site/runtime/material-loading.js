(() => {
  const root = document.documentElement;
  const panel = document.createElement('section');
  panel.id = 'case-resource-loader';
  panel.lang = 'zh';
  panel.innerHTML = '<div class="case-load-panel"><p class="case-load-label" role="status">正在准备样例</p><div class="case-load-track case-load-track--indeterminate" role="progressbar" aria-label="关键素材加载进度"><i></i></div><p class="case-load-count">关键素材载入中</p><div class="case-load-actions" hidden><button type="button">重试</button></div></div>';
  const status = panel.querySelector('p');
  const progress = panel.querySelector('.case-load-track');
  const count = panel.querySelector('.case-load-count');
  const actions = panel.querySelector('.case-load-actions');
  const retry = panel.querySelector('button');
  let total = 1;
  let completed = 0;
  let state = 'loading';
  let finished = false;

  function mount() {
    if (!document.body || finished) return;
    observer.disconnect();
    document.body.append(panel);
    root.dataset.atlasLoadUi = state;
  }

  const observer = new MutationObserver(mount);
  observer.observe(root, { childList: true });
  mount();

  function updateProgress() {
    progress.classList.remove('case-load-track--indeterminate');
    progress.setAttribute('aria-valuemax', total);
    progress.setAttribute('aria-valuenow', completed);
    progress.firstElementChild.style.width = `${100 * completed / total}%`;
    count.textContent = `${completed} / ${total} 项关键素材`;
  }

  function report(next, message) {
    if (finished) return;
    state = next;
    status.textContent = message;
    progress.hidden = state === 'failed';
    count.hidden = state === 'failed';
    actions.hidden = false;
    if (panel.isConnected) root.dataset.atlasLoadUi = state;
  }

  function fail() {
    clearTimeout(timer);
    report('failed', '样例加载失败');
  }

  const timer = setTimeout(() => report('slow', '样例仍在加载'), 20000);
  retry.onclick = () => location.reload();

  function onError(event) {
    const target = event.target;
    if (target === window || target instanceof HTMLScriptElement) fail();
  }
  window.addEventListener('error', onError, true);

  function track(promise) {
    total++;
    if (state !== 'failed') updateProgress();
    return Promise.resolve(promise).then(result => {
      completed++;
      if (state !== 'failed') updateProgress();
      return result;
    });
  }

  function run(promise, render) {
    const startup = Promise.resolve(promise).then(render).then(result => {
      finished = true;
      clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener('error', onError, true);
      root.dataset.atlasLoadUi = 'ready';
      panel.remove();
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
