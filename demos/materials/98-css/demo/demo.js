const $ = id => document.getElementById(id);
const query = new URLSearchParams(location.search);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const demoIds = ['settings', 'catalog', 'progress'];

let styleReady;
try { styleReady = document.querySelector('link[href="vendor/98.css@0.1.21/98.css"]').sheet?.cssRules.length > 0; }
catch { styleReady = false; }

let timer = null;
let progress = 0;

function renderProgress(state = '等待开始') {
  $('progress-fill').style.width = `${progress}%`;
  $('transfer-progress').setAttribute('aria-valuenow', progress);
  $('progress-status').textContent = `${progress === 100 ? '演示完成（未生成文件）' : state} · ${progress}%`;
  $('start-progress').textContent = timer ? '暂停演示' : progress === 100 ? '再次演示' : '开始演示';
}

function pause() {
  clearInterval(timer);
  timer = null;
  renderProgress(progress ? '已暂停' : '等待开始');
}

let activeDemo = demoIds.includes(query.get('demo')) ? query.get('demo') : demoIds[0];
let demoConn = null;

function setStartMenu(open) {
  $('start-menu').hidden = !open;
  $('start-btn').setAttribute('aria-expanded', String(open));
}

function setReadmeOpen(open) {
  $('readme-window').hidden = !open;
  document.querySelectorAll('[data-action="toggle-readme"]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(open));
  });
}

function selectDemo(id) {
  const next = demoIds.includes(id) ? id : demoIds[0];
  activeDemo = next;
  pause();
  setStartMenu(false);
  for (const demoId of demoIds) {
    $(demoId).hidden = demoId !== next;
  }
  document.querySelectorAll('[data-demo]').forEach(el => {
    if (el.hasAttribute('aria-pressed')) {
      el.setAttribute('aria-pressed', String(el.dataset.demo === next));
    }
  });
  demoConn?.changed();
}

function selectTab(tab) {
  for (const candidate of document.querySelectorAll('#settings [role="tab"]')) {
    const active = candidate === tab;
    candidate.setAttribute('aria-selected', String(active));
    candidate.tabIndex = active ? 0 : -1;
    candidate.closest('li')?.setAttribute('aria-selected', String(active));
    $(candidate.getAttribute('aria-controls')).hidden = !active;
  }
}

if (query.get('fallback') === '1') {
  selectDemo(query.get('demo'));
  document.querySelectorAll('button,input,select').forEach(control => { control.disabled = true; });
  $('runtime-status').hidden = false;
  $('runtime-status-text').textContent = styleReady
    ? '静态后备演示 · 真实 98.css 样式保留，交互已主动关闭。'
    : '静态后备 · 98.css 未加载，保留原生内容与本地布局；交互已关闭。';
  demoConn = window.AtlasEmbedDemo?.connect({
    read: () => ({ id: activeDemo, href: `index.html?demo=${encodeURIComponent(activeDemo)}&fallback=1` }),
  }) ?? null;
} else {
  document.querySelectorAll('[data-demo]').forEach(el => {
    el.addEventListener('click', () => selectDemo(el.dataset.demo));
  });

  $('start-btn').addEventListener('click', event => {
    event.stopPropagation();
    setStartMenu($('start-menu').hidden);
  });

  document.addEventListener('click', event => {
    if (!$('start-menu').hidden && !$('start-menu').contains(event.target) && event.target !== $('start-btn')) {
      setStartMenu(false);
    }
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !$('start-menu').hidden) {
      setStartMenu(false);
      $('start-btn').focus();
    }
  });

  document.querySelectorAll('[data-action="toggle-readme"]').forEach(btn => {
    btn.addEventListener('click', () => {
      setStartMenu(false);
      setReadmeOpen($('readme-window').hidden);
    });
  });
  document.querySelectorAll('[data-action="open-readme"]').forEach(btn => {
    btn.addEventListener('click', () => {
      setStartMenu(false);
      setReadmeOpen(true);
    });
  });
  document.querySelectorAll('[data-action="close-readme"]').forEach(btn => {
    btn.addEventListener('click', () => setReadmeOpen(false));
  });

  const tabs = [...document.querySelectorAll('#settings button[role="tab"]')];
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      tabs[next].focus();
      selectTab(tabs[next]);
    });
  });

  function applySettings() {
    const color = $('desktop-color').value;
    document.documentElement.style.setProperty('--desktop-bg', color);
    $('wallpaper').style.background = color;
    document.querySelector('.mini-window p').hidden = !$('show-caption').checked;
    $('settings').classList.toggle('compact', $('compact-spacing').checked);
    $('settings-status').textContent = `${$('desktop-color').selectedOptions[0].textContent.split(' (')[0]} · ${$('compact-spacing').checked ? '紧凑留白' : '默认留白'} · 已应用`;
  }

  $('apply-settings').addEventListener('click', applySettings);
  $('reset-settings').addEventListener('click', () => {
    $('desktop-color').value = '#008080';
    $('show-caption').checked = true;
    $('compact-spacing').checked = false;
    applySettings();
  });

  const descriptions = {
    '海报构图': '适合活动封面与作品展示；这里演示凹陷表格与高亮选中行。',
    '字体试排': '适合比较标题与正文层级；点击树形目录可快速按用途筛选。',
    '操作音效': '适合主动触发的界面反馈；此目录示例不播放声音。',
    '树形目录': '98.css 内置 ul.tree-view 点线层级，可与表格组成经典资源管理器。',
  };

  document.querySelectorAll('.row-select').forEach(button => {
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-name]').forEach(row => {
        row.classList.toggle('highlighted', row === button.closest('tr'));
      });
      $('selection-title').textContent = button.dataset.item;
      $('selection-info').textContent = descriptions[button.dataset.item];
    });
  });

  function filterCatalog(term) {
    const normalized = term.trim().toLowerCase();
    const rows = [...document.querySelectorAll('[data-name]')];
    rows.forEach(row => { row.hidden = !row.dataset.name.includes(normalized); });
    const count = rows.filter(row => !row.hidden).length;
    $('catalog-count').textContent = `${count} 项示例`;
    $('no-results').hidden = count > 0;
  }

  $('catalog-filter').addEventListener('input', () => {
    document.querySelectorAll('.explorer-tree a').forEach(a => a.classList.remove('is-active'));
    filterCatalog($('catalog-filter').value);
  });

  $('clear-filter').addEventListener('click', () => {
    $('catalog-filter').value = '';
    document.querySelectorAll('.explorer-tree a').forEach(a => a.classList.toggle('is-active', a.dataset.filter === ''));
    filterCatalog('');
    $('catalog-filter').focus();
  });

  document.querySelectorAll('.explorer-tree a[data-filter]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      const term = link.dataset.filter;
      $('catalog-filter').value = term;
      document.querySelectorAll('.explorer-tree a').forEach(a => a.classList.toggle('is-active', a === link));
      filterCatalog(term);
    });
  });

  $('segmented').addEventListener('change', () => {
    $('transfer-progress').classList.toggle('segmented', $('segmented').checked);
  });

  $('start-progress').addEventListener('click', () => {
    if (timer) { pause(); return; }
    if (progress === 100) progress = 0;
    if (reducedMotion.matches) {
      progress = Math.min(100, progress + 10);
      renderProgress('减少动态 · 手动前进');
      return;
    }
    timer = setInterval(() => {
      progress = Math.min(100, progress + 2);
      if (progress === 100) {
        clearInterval(timer);
        timer = null;
      }
      renderProgress('模拟打包中');
    }, 240);
    renderProgress('模拟打包中');
  });

  $('step-progress').addEventListener('click', () => {
    pause();
    progress = Math.min(100, progress + 10);
    renderProgress('手动前进');
  });

  $('reset-progress').addEventListener('click', () => {
    pause();
    progress = 0;
    renderProgress();
  });

  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) pause(); });
  window.addEventListener('pagehide', pause);

  selectDemo(query.get('demo'));
  demoConn = window.AtlasEmbedDemo?.connect({
    read: () => ({ id: activeDemo, href: `index.html?demo=${encodeURIComponent(activeDemo)}` }),
    select(target) {
      const req = target.query?.demo ?? target.id;
      if (!demoIds.includes(req)) return false;
      selectDemo(req);
      return true;
    },
  }) ?? null;

  if (!styleReady) {
    $('runtime-status').hidden = false;
    $('runtime-status-text').textContent = '98.css 样式未加载，当前使用原生控件。';
  }
}
