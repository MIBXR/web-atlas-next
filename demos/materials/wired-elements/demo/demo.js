const $ = id => document.getElementById(id);
const query = new URLSearchParams(location.search);

if (!window.AtlasEmbedTheme) {
  const themeMedia = matchMedia('(prefers-color-scheme: dark)');
  const applyFallback = () => {
    const theme = query.get('theme');
    document.documentElement.dataset.theme = theme === 'light' || theme === 'dark'
      ? theme
      : (themeMedia.matches ? 'dark' : 'light');
  };
  applyFallback();
  themeMedia.addEventListener('change', applyFallback);
}

const tabs = [...document.querySelectorAll('[data-demo]')];
const isFallback = query.get('fallback') === '1';
let activeDemo = tabs.find(tab => tab.dataset.demo === query.get('demo'))?.dataset.demo || tabs[0].dataset.demo;
let demoConn = null;

function redrawWired(scope = document) {
  requestAnimationFrame(() => {
    scope.querySelectorAll('wired-card, wired-progress, wired-slider, wired-divider, wired-button').forEach(el => {
      el.requestUpdate?.();
    });
  });
}

function selectDemo(id) {
  const selected = tabs.find(tab => tab.dataset.demo === id) || tabs[0];
  activeDemo = selected.dataset.demo;
  tabs.forEach(tab => {
    const active = tab === selected;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    tab.elevation = active ? 3 : 1;
    $(tab.dataset.demo).hidden = !active;
  });
  redrawWired($(activeDemo));
  redrawWired($('examples'));
  demoConn?.changed();
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectDemo(tab.dataset.demo));
  tab.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    tabs[next].focus();
    selectDemo(tabs[next].dataset.demo);
  });
});

selectDemo(activeDemo);

demoConn = window.AtlasEmbedDemo?.connect({
  read: () => ({
    id: activeDemo,
    href: isFallback
      ? `index.html?demo=${encodeURIComponent(activeDemo)}&fallback=1`
      : `index.html?demo=${encodeURIComponent(activeDemo)}`,
  }),
  select: isFallback ? undefined : (target) => {
    const req = target.query?.demo ?? target.id;
    if (!tabs.some(tab => tab.dataset.demo === req)) return false;
    selectDemo(req);
    return true;
  },
}) ?? null;

async function start() {
  try {
    if (isFallback) throw new Error('preview-fallback');
    await import('../vendor/wired-elements@2.1.2/wired-elements-2.1.2.js');
    $('fallback').hidden = true;
    $('examples').hidden = false;
    selectDemo(activeDemo);

    await Promise.all(
      [...document.querySelectorAll('wired-card,wired-checkbox,wired-slider,wired-toggle,wired-progress,wired-button,wired-divider,wired-link')]
        .map(element => element.updateComplete),
    );

    const tasks = [...document.querySelectorAll('[data-task]')];
    function updateTasks() {
      const count = tasks.filter(task => task.checked).length;
      $('task-count').textContent = `${count} / 3`;
      $('task-progress').value = count;
    }
    tasks.forEach(task => task.addEventListener('change', updateTasks));
    $('reset-tasks').addEventListener('click', () => {
      tasks.forEach((task, index) => { task.checked = index === 0; });
      updateTasks();
    });

    for (const control of [$('focus-toggle'), $('digest-check')]) {
      control.addEventListener('change', () => { $('preference-status').textContent = ''; });
    }
    $('save-preferences').addEventListener('click', () => {
      $('mode-name').textContent = $('focus-toggle').checked ? '专注视图' : '完整视图';
      $('digest-preview').hidden = !$('digest-check').checked;
      $('preference-status').textContent = '已应用';
      document.querySelector('#preferences .stage-card')?.requestUpdate?.();
    });

    $('elevation').shadowRoot?.querySelector('input')?.setAttribute('aria-label', '卡片层级');
    $('focus-toggle').shadowRoot?.querySelector('input')?.setAttribute('aria-label', '专注模式');

    $('elevation').addEventListener('change', () => {
      $('concept-card').elevation = $('elevation').value;
      $('elevation-value').textContent = $('elevation').value;
    });

    const applyFill = color => {
      $('concept-card').fill = color;
      $('fill-color').value = color;
    };
    $('fill-color').addEventListener('input', () => applyFill($('fill-color').value));
    document.querySelectorAll('.sketch-swatch').forEach(btn => {
      btn.addEventListener('click', () => applyFill(btn.dataset.fill));
    });

    $('toggle-code').addEventListener('click', () => {
      const open = $('code-body').hidden;
      $('code-body').hidden = !open;
      $('toggle-code').setAttribute('aria-expanded', String(open));
      $('toggle-code').textContent = open ? '收起代码' : '展开代码';
      redrawWired($('code-card'));
    });

    const resize = new ResizeObserver(entries => {
      entries.forEach(entry => entry.target.requestUpdate?.());
    });
    document.querySelectorAll('wired-card, wired-progress, wired-slider, wired-divider').forEach(el => resize.observe(el));

    window.AtlasEmbedTheme?.subscribe(() => redrawWired(document));

    $('runtime-status').hidden = true;
    redrawWired(document);
  } catch {
    $('examples').hidden = true;
    $('fallback').hidden = false;
    $('runtime-status').textContent = isFallback
      ? '静态后备 · 已跳过组件加载。'
      : '组件未能载入，当前显示静态说明。';
  }
}

start();
