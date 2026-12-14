const VALID_VIEWS = ['axes', 'oblique', 'features', 'symbols'];

const OBLIQUE_WEIGHTS = [
  { weight: 100, name: 'Thin', file: 'Allo-ThinOblique.woff2', kb: 71 },
  { weight: 200, name: 'ExtraLight', file: 'Allo-ExtraLightOblique.woff2', kb: 79 },
  { weight: 300, name: 'Light', file: 'Allo-LightOblique.woff2', kb: 79 },
  { weight: 400, name: 'Regular', file: 'Allo-Oblique.woff2', kb: 74 },
  { weight: 500, name: 'Medium', file: 'Allo-MediumOblique.woff2', kb: 84 },
  { weight: 600, name: 'SemiBold', file: 'Allo-SemiBoldOblique.woff2', kb: 84 },
  { weight: 700, name: 'Bold', file: 'Allo-BoldOblique.woff2', kb: 86 },
  { weight: 800, name: 'ExtraBold', file: 'Allo-ExtraBoldOblique.woff2', kb: 85 },
  { weight: 900, name: 'Black', file: 'Allo-BlackOblique.woff2', kb: 79 },
];

const FEATURE_ITEMS = [
  {
    tag: 'ss01',
    title: '单层 a',
    desc: '将双层小写 a 切换为单层几何形态，适合儿童、轻消费或更圆润的展示标题。',
    sample: 'Papaya jam',
    defaultOn: false,
  },
  {
    tag: 'ss02',
    title: '防混淆 I / l / 1 / 0',
    desc: '为大写 I 加衬线、小写 l 加弯尾、数字 1 加底脚、0 加斜线，适合验证码与 ID。',
    sample: 'Il10 · O0',
    defaultOn: false,
  },
  {
    tag: 'ss03',
    title: '开口数字 4 / 6 / 9',
    desc: '采用开放式顶/底结构的 4、6、9，小字号与仪表盘中更易快速辨识。',
    sample: 'Row 46, seat 9',
    defaultOn: false,
  },
  {
    tag: 'ss04',
    title: '断杠货币 $ ¢',
    desc: '将美元与美分符号的竖笔改为上下断杠，减少高字重下的笔画粘连。',
    sample: '$5.99¢',
    defaultOn: false,
  },
  {
    tag: 'ss05',
    title: '恒定圆点',
    desc: '即使在 ROND 0（锐利模式）下也保持圆形句点、感叹号与变音点。',
    sample: 'Wow! Köln.',
    forceRond: 0,
    defaultOn: false,
  },
  {
    tag: 'tnum',
    title: '等宽表格数字',
    desc: '让所有数字占据相同字宽，报表金额与倒计时纵向严格对齐不跳动。',
    sample: '1,111.11\n8,888.88',
    isTnum: true,
    defaultOn: false,
  },
  {
    tag: 'frac',
    title: '自动分数',
    desc: '将常见斜杠数字组合自动排版为紧凑的对角线上/下标分数形态。',
    sample: '1/2 + 3/4',
    defaultOn: false,
  },
  {
    tag: 'clig',
    title: '输入自动变箭头',
    desc: '字体默认开启：输入 ->、=>、<-> 自动转为箭头；代码场景可用 "clig" 0 关闭。',
    sample: 'a -> b\n=>  <->',
    defaultOn: true,
  },
  {
    tag: 'calt',
    title: '大写/数字旁抬升标点',
    desc: '字体默认开启：括号、方括号与冒号在大写字母或数字旁自动垂直居中抬升。',
    sample: '(HELLO) [12] 9:30',
    defaultOn: true,
  },
];

const SYMBOL_GROUPS = [
  {
    title: '键盘按键',
    note: '快捷键提示与命令行菜单',
    items: [
      ['⌘', 'Command'],
      ['⌥', 'Option'],
      ['⇧', 'Shift'],
      ['⌃', 'Control'],
      ['⎋', 'Esc'],
      ['⇥', 'Tab'],
      ['⌫', '退格'],
      ['⌦', '删除'],
      ['⏎', '回车'],
      ['␣', '空格'],
      ['⌕', '搜索'],
    ],
  },
  {
    title: '界面图标',
    note: '无需额外图标库的内置指示字形',
    items: [
      ['★', '星标'],
      ['♥', '收藏'],
      ['✓', '确认'],
      ['✕', '关闭'],
      ['⚠', '警告'],
      ['←', '左箭头'],
      ['↑', '上箭头'],
      ['→', '右箭头'],
      ['↓', '下箭头'],
      ['↔', '双向'],
      ['↗', '外链'],
      ['↩', '返回'],
    ],
  },
  {
    title: '货币与数学',
    note: '价格标签、账单与公式符号',
    items: [
      ['$', '美元'],
      ['€', '欧元'],
      ['£', '英镑'],
      ['¥', '日元/人民币'],
      ['₹', '卢比'],
      ['₿', '比特币'],
      ['±', '正负'],
      ['×', '乘号'],
      ['÷', '除号'],
      ['≠', '不等于'],
      ['≈', '约等于'],
      ['∞', '无穷'],
      ['°', '度数'],
    ],
  },
];

const DEFAULT_AXES_STATE = {
  pkg: 'variable',
  wght: 500,
  rond: 50,
  opszAuto: true,
  opsz: 14,
  size: 48,
  text: 'Good news travels\nin round letters.',
};

const DEFAULT_FEATURES = Object.fromEntries(FEATURE_ITEMS.map(item => [item.tag, item.defaultOn]));

const $ = id => document.getElementById(id);
const query = new URLSearchParams(location.search);
const tabs = [...document.querySelectorAll('[data-preset][role="tab"]')];
const fallbackInputs = [...document.querySelectorAll('.js-fallback')];

let activeView = 'axes';
let demoConn = null;
let fontLoaded = false;
let fontFailed = false;
let simulatedFallback = false;
const supportsVariations = CSS.supports('font-variation-settings', '"ROND" 50');

const state = {
  axes: { ...DEFAULT_AXES_STATE },
  oblique: {
    selectedWeight: 500,
    size: 22,
    text: 'Well, hello. Good things ahead.',
  },
  features: {
    flags: { ...DEFAULT_FEATURES },
    rond: 50,
    text: 'Papaya jam · Il10 · Row 46, seat 9 · $5.99¢ · Wow! Köln. · 1/2 + 3/4 · a -> b => (HELLO) [12] 9:30',
  },
  symbols: {
    wght: 500,
    rond: 50,
  },
};

if (!window.AtlasEmbedTheme) {
  const themeMedia = matchMedia('(prefers-color-scheme: dark)');
  const applyFallbackTheme = () => {
    const t = query.get('theme');
    document.documentElement.dataset.theme = t === 'light' || t === 'dark'
      ? t
      : (themeMedia.matches ? 'dark' : 'light');
  };
  applyFallbackTheme();
  themeMedia.addEventListener('change', applyFallbackTheme);
}

async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* fallback below */ }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

function buildObliqueRows() {
  const container = $('oblique-rows');
  container.innerHTML = OBLIQUE_WEIGHTS.map(item => `
    <button type="button" class="al-oblique-row" role="listitem" data-oblique-weight="${item.weight}" aria-pressed="${item.weight === state.oblique.selectedWeight}">
      <span class="al-oblique-meta">
        <span class="al-oblique-weight">${item.weight} ${item.name}</span>
        <span class="al-oblique-file" lang="en">${item.file} · ${item.kb} KB</span>
      </span>
      <span class="al-oblique-cell">
        <span class="al-col-label">正体 Upright</span>
        <span class="al-oblique-upright" style="font-weight:${item.weight}" lang="en"></span>
      </span>
      <span class="al-oblique-cell">
        <span class="al-col-label">真斜体 9° Oblique</span>
        <span class="al-oblique-italic" style="font-weight:${item.weight}" lang="en"></span>
      </span>
    </button>
  `).join('');

  container.addEventListener('click', ev => {
    const row = ev.target.closest('[data-oblique-weight]');
    if (!row) return;
    state.oblique.selectedWeight = Number(row.dataset.obliqueWeight);
    renderOblique();
    renderCode();
  });
}

function buildFeatureCards() {
  const grid = $('feat-grid');
  grid.innerHTML = FEATURE_ITEMS.map(item => {
    const rondStyle = item.forceRond !== undefined
      ? `font-variation-settings: &quot;ROND&quot; ${item.forceRond};`
      : 'font-variation-settings: &quot;ROND&quot; 50;';
    const extraClass = item.isTnum ? ' al-feat-sample-tnum' : '';
    const offStyle = `${rondStyle} font-feature-settings: &quot;${item.tag}&quot; 0;`;
    const onStyle = `${rondStyle} font-feature-settings: &quot;${item.tag}&quot; 1;`;
    return `
      <button type="button" class="al-feat-card" data-feat="${item.tag}" aria-pressed="${item.defaultOn}">
        <div>
          <div class="al-feat-card-head">
            <span class="al-feat-card-name">
              <code class="al-feat-tag">${item.tag}</code>
              <span class="al-feat-card-title">${item.title}</span>
            </span>
            <span class="al-feat-state">${item.defaultOn ? '已开启' : '未开启'}</span>
          </div>
          <p class="al-feat-desc">${item.desc}</p>
        </div>
        <div class="al-feat-compare">
          <span class="al-feat-side">
            <span class="al-feat-side-label">默认（关）</span>
            <span class="al-feat-sample${extraClass}" style="${offStyle}" lang="en">${item.sample}</span>
          </span>
          <span class="al-feat-side al-feat-side-on">
            <span class="al-feat-side-label">开启（开）</span>
            <span class="al-feat-sample${extraClass}" style="${onStyle}" lang="en">${item.sample}</span>
          </span>
        </div>
      </button>
    `;
  }).join('');

  grid.addEventListener('click', ev => {
    const card = ev.target.closest('[data-feat]');
    if (!card) return;
    const tag = card.dataset.feat;
    state.features.flags[tag] = !state.features.flags[tag];
    renderFeatures();
    renderCode();
  });
}

function buildSymbolGallery() {
  const container = $('symbol-gallery');
  container.innerHTML = SYMBOL_GROUPS.map(group => `
    <div class="al-card al-symbol-group">
      <div class="al-symbol-group-head">
        <h3>${group.title}</h3>
        <span class="al-muted-note">${group.note}</span>
      </div>
      <div class="al-symbol-grid">
        ${group.items.map(([char, label]) => `
          <button type="button" class="al-symbol-tile" data-symbol="${char}" data-label="${label}" title="点击复制 ${char}（${label}）">
            <span class="al-symbol-glyph" lang="en">${char}</span>
            <span class="al-symbol-label">${label}</span>
          </button>
        `).join('')}
      </div>
    </div>
  `).join('');

  let clearTimer = 0;
  container.addEventListener('click', async ev => {
    const tile = ev.target.closest('[data-symbol]');
    if (!tile) return;
    const char = tile.dataset.symbol;
    const label = tile.dataset.label;
    const ok = await copyText(char);
    for (const el of container.querySelectorAll('.al-symbol-tile.is-copied')) {
      el.classList.remove('is-copied');
    }
    tile.classList.add('is-copied');
    $('symbol-copy-status').textContent = ok
      ? `已复制 ${char}（${label}）`
      : `请手动复制 ${char}（${label}）`;
    clearTimeout(clearTimer);
    clearTimer = setTimeout(() => tile.classList.remove('is-copied'), 1200);
  });
}

function isFallbackActive() {
  return simulatedFallback || (!supportsVariations && activeView !== 'oblique') || fontFailed;
}

function renderStatus() {
  const fallback = isFallbackActive();
  for (const input of fallbackInputs) {
    input.checked = simulatedFallback;
  }
  for (const id of ['axes-stage', 'mini-ui-card', 'oblique-table', 'feat-live-card', 'feat-grid', 'symbol-gallery', 'multilang-card']) {
    $(id).dataset.fallback = String(fallback);
  }

  const pkgFile = state.axes.pkg === 'friendly'
    ? 'AlloVariableFriendly.woff2 (376 KB)'
    : 'AlloVariable.woff2 (931 KB)';

  $('font-status').textContent = simulatedFallback
    ? '模拟后备 · 当前使用系统字体'
    : fontFailed
      ? '字体加载失败 · 使用系统后备'
      : !fontLoaded
        ? 'Allo v1.2.5 加载中…'
        : activeView === 'oblique'
          ? 'Allo v1.2.5 已就绪 · 9 个 9° 真斜体 WOFF2'
          : activeView === 'axes'
            ? `已加载 · ${pkgFile}`
            : 'Allo v1.2.5 已就绪 · AlloVariable.woff2';
}

function renderAxes() {
  const { pkg, wght, rond, opszAuto, opsz, size, text } = state.axes;
  const isFriendly = pkg === 'friendly';

  $('axis-wght').value = String(wght);
  $('axis-ROND').value = String(rond);
  $('axis-ROND').disabled = isFriendly;
  $('row-rond').classList.toggle('is-disabled', isFriendly);

  $('opsz-auto').checked = opszAuto;
  $('axis-opsz').value = String(opsz);
  $('axis-opsz').disabled = opszAuto;
  $('axes-size').value = String(size);
  if ($('axes-text').value !== text) $('axes-text').value = text;

  $('value-wght').textContent = String(wght);
  $('value-ROND').textContent = isFriendly ? '50 (锁定)' : String(rond);
  $('value-opsz').textContent = opszAuto ? 'auto' : String(opsz);
  $('value-axes-size').textContent = `${size}px`;

  for (const btn of document.querySelectorAll('[data-pkg]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.pkg === pkg));
  }
  for (const btn of document.querySelectorAll('[data-rond]')) {
    btn.disabled = isFriendly;
    btn.setAttribute('aria-pressed', String(!isFriendly && Number(btn.dataset.rond) === rond));
  }
  for (const btn of document.querySelectorAll('[data-opsz]')) {
    btn.setAttribute('aria-pressed', String(!opszAuto && Number(btn.dataset.opsz) === opsz));
  }
  for (const swatch of document.querySelectorAll('[data-jump-rond]')) {
    const active = !isFriendly && Number(swatch.dataset.jumpRond) === rond;
    swatch.dataset.active = String(active);
  }

  const fvsParts = [];
  if (!isFriendly) fvsParts.push(`"ROND" ${rond}`);
  if (!opszAuto) fvsParts.push(`"opsz" ${opsz}`);
  const fvs = fvsParts.length ? fvsParts.join(', ') : 'normal';

  $('axes-stage').dataset.pkg = pkg;
  $('mini-ui-card').dataset.pkg = pkg;

  const specimen = $('axes-specimen');
  specimen.style.fontWeight = String(wght);
  specimen.style.fontSize = `${size}px`;
  specimen.style.fontVariationSettings = fvs;
  specimen.style.fontOpticalSizing = opszAuto ? 'auto' : 'none';
  specimen.textContent = text;

  const mock = $('mini-ui-card').querySelector('.al-ui-mock');
  mock.style.fontVariationSettings = fvs;
  mock.style.fontOpticalSizing = opszAuto ? 'auto' : 'none';
  mock.style.fontWeight = String(wght);
  const titleWeight = Math.min(900, Math.max(500, wght + 160));
  for (const el of mock.querySelectorAll('.al-ui-mock-title, .al-ui-metric-val')) {
    el.style.fontWeight = String(titleWeight);
  }

  $('axes-readout').textContent = isFriendly
    ? `Friendly · wght ${wght} · ROND 50 (锁定) · opsz ${opszAuto ? 'auto' : opsz}`
    : `wght ${wght} · ROND ${rond} · opsz ${opszAuto ? 'auto' : opsz}`;
}

function renderOblique() {
  const { selectedWeight, size, text } = state.oblique;
  $('value-oblique-size').textContent = `${size}px`;
  $('oblique-size').value = String(size);
  if ($('oblique-text').value !== text) $('oblique-text').value = text;

  const display = text.trim() || 'Well, hello. Good things ahead.';
  for (const row of document.querySelectorAll('[data-oblique-weight]')) {
    const w = Number(row.dataset.obliqueWeight);
    row.setAttribute('aria-pressed', String(w === selectedWeight));
    const up = row.querySelector('.al-oblique-upright');
    const it = row.querySelector('.al-oblique-italic');
    up.textContent = display;
    it.textContent = display;
    up.style.fontSize = `${size}px`;
    it.style.fontSize = `${size}px`;
  }
}

function buildFeatureString(flags) {
  return Object.entries(flags)
    .map(([tag, on]) => `"${tag}" ${on ? 1 : 0}`)
    .join(', ');
}

function renderFeatures() {
  const { flags, rond, text } = state.features;
  let onCount = 0;
  for (const card of document.querySelectorAll('#feat-grid [data-feat]')) {
    const on = Boolean(flags[card.dataset.feat]);
    if (on) onCount++;
    card.setAttribute('aria-pressed', String(on));
    card.querySelector('.al-feat-state').textContent = on ? '已开启' : '未开启';
  }
  $('feat-count').textContent = `已开启 ${onCount} / ${FEATURE_ITEMS.length} 项`;

  for (const btn of document.querySelectorAll('[data-feat-rond]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.featRond) === rond));
  }

  const preview = $('feat-live-preview');
  preview.textContent = text;
  preview.style.fontVariationSettings = `"ROND" ${rond}`;
  preview.style.fontFeatureSettings = buildFeatureString(flags);
  if ($('feat-live-text').value !== text) $('feat-live-text').value = text;
}

function renderSymbols() {
  const { wght, rond } = state.symbols;
  for (const btn of document.querySelectorAll('[data-sym-wght]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.symWght) === wght));
  }
  for (const btn of document.querySelectorAll('[data-sym-rond]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.symRond) === rond));
  }

  const fvs = `"ROND" ${rond}`;
  for (const el of document.querySelectorAll('.al-symbol-glyph, .al-lang-sample')) {
    el.style.fontWeight = String(wght);
    el.style.fontVariationSettings = fvs;
  }
}

function renderCode() {
  let summaryTag = '';
  let code = '';

  if (activeView === 'axes') {
    const { pkg, wght, rond, opszAuto, opsz, size } = state.axes;
    const isFriendly = pkg === 'friendly';
    const file = isFriendly ? 'AlloVariableFriendly.woff2' : 'AlloVariable.woff2';
    const family = isFriendly ? 'Allo Friendly' : 'Allo';
    const fvsParts = [];
    if (!isFriendly) fvsParts.push(`"ROND" ${rond}`);
    if (!opszAuto) fvsParts.push(`"opsz" ${opsz}`);
    summaryTag = `${file} · wght ${wght}${isFriendly ? ' · ROND 50 锁定' : ` · ROND ${rond}`}`;
    const lines = [
      `  font-family: "${family}", "PingFang SC", "Microsoft YaHei", sans-serif;`,
      `  font-weight: ${wght};`,
      `  font-size: ${size}px;`,
      ...(fvsParts.length ? [`  font-variation-settings: ${fvsParts.join(', ')};`] : []),
      ...(!opszAuto ? ['  font-optical-sizing: none;'] : []),
    ];
    code = `@font-face {\n  font-family: "${family}";\n  src: url("./fonts/${file}") format("woff2");\n  font-weight: 100 900;\n  font-style: normal;\n  font-display: swap;\n}\n\n.specimen {\n${lines.join('\n')}\n}`;
  } else if (activeView === 'oblique') {
    const item = OBLIQUE_WEIGHTS.find(w => w.weight === state.oblique.selectedWeight) || OBLIQUE_WEIGHTS[4];
    summaryTag = `${item.file} · font-weight ${item.weight} · 9° 真斜体`;
    code = `@font-face {\n  font-family: "Allo";\n  src: url("./fonts/${item.file}") format("woff2");\n  font-weight: ${item.weight};\n  font-style: italic;\n  font-display: swap;\n}\n\n.oblique-copy {\n  font-family: "Allo", "PingFang SC", "Microsoft YaHei", sans-serif;\n  font-weight: ${item.weight};\n  font-style: italic;\n  font-synthesis: none;\n  font-size: ${state.oblique.size}px;\n}`;
  } else if (activeView === 'features') {
    const ffs = buildFeatureString(state.features.flags);
    summaryTag = `AlloVariable.woff2 · font-feature-settings`;
    code = `@font-face {\n  font-family: "Allo";\n  src: url("./fonts/AlloVariable.woff2") format("woff2");\n  font-weight: 100 900;\n  font-style: normal;\n  font-display: swap;\n}\n\n.typed-ui {\n  font-family: "Allo", "PingFang SC", "Microsoft YaHei", sans-serif;\n  font-weight: 500;\n  font-variation-settings: "ROND" ${state.features.rond};\n  font-feature-settings: ${ffs};\n}`;
  } else {
    summaryTag = `AlloVariable.woff2 · 符号与多语混排栈`;
    code = `@font-face {\n  font-family: "Allo";\n  src: url("./fonts/AlloVariable.woff2") format("woff2");\n  font-weight: 100 900;\n  font-style: normal;\n  font-display: swap;\n}\n\n/* 中文与拉丁/符号混排：拉丁、数字、键盘与界面符号走 Allo，汉字走系统无衬线回退 */\n.multilingual-ui {\n  font-family: "Allo", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;\n  font-weight: ${state.symbols.wght};\n  font-variation-settings: "ROND" ${state.symbols.rond};\n}`;
  }

  $('code-summary-tag').textContent = summaryTag;
  $('example-code').textContent = code;
}

function renderAll() {
  renderStatus();
  renderAxes();
  renderOblique();
  renderFeatures();
  renderSymbols();
  renderCode();
}

function selectView(id) {
  const next = VALID_VIEWS.includes(id) ? id : 'axes';
  activeView = next;

  for (const tab of tabs) {
    const selected = tab.dataset.preset === activeView;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
  }

  for (const viewId of VALID_VIEWS) {
    $(`panel-${viewId}`).hidden = viewId !== activeView;
  }

  $('copy-status').textContent = '';
  renderStatus();
  renderCode();
  demoConn?.changed();
}

// Build dynamic DOM sections once
buildObliqueRows();
buildFeatureCards();
buildSymbolGallery();

// Tab events + keyboard navigation
for (const tab of tabs) {
  tab.addEventListener('click', () => selectView(tab.dataset.preset));
  tab.addEventListener('keydown', ev => {
    const idx = tabs.indexOf(tab);
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
      ev.preventDefault();
      const target = tabs[(idx + (ev.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      target.focus();
      selectView(target.dataset.preset);
    }
  });
}

// Shared fallback toggles
for (const input of fallbackInputs) {
  input.addEventListener('change', () => {
    simulatedFallback = input.checked;
    renderStatus();
  });
}

// View 1: Axes controls
for (const btn of document.querySelectorAll('[data-pkg]')) {
  btn.addEventListener('click', () => {
    state.axes.pkg = btn.dataset.pkg;
    renderAxes();
    renderStatus();
    renderCode();
  });
}

for (const btn of document.querySelectorAll('[data-rond]')) {
  btn.addEventListener('click', () => {
    if (state.axes.pkg === 'friendly') return;
    state.axes.rond = Number(btn.dataset.rond);
    renderAxes();
    renderCode();
  });
}

for (const swatch of document.querySelectorAll('[data-jump-rond]')) {
  swatch.addEventListener('click', () => {
    state.axes.pkg = 'variable';
    state.axes.rond = Number(swatch.dataset.jumpRond);
    renderAxes();
    renderStatus();
    renderCode();
  });
}

for (const btn of document.querySelectorAll('[data-opsz]')) {
  btn.addEventListener('click', () => {
    state.axes.opszAuto = false;
    state.axes.opsz = Number(btn.dataset.opsz);
    renderAxes();
    renderCode();
  });
}

for (const chip of document.querySelectorAll('[data-sample]')) {
  chip.addEventListener('click', () => {
    state.axes.text = chip.dataset.sample;
    renderAxes();
  });
}

$('axis-wght').addEventListener('input', ev => {
  state.axes.wght = Number(ev.target.value);
  renderAxes();
  renderCode();
});

$('axis-ROND').addEventListener('input', ev => {
  state.axes.rond = Number(ev.target.value);
  renderAxes();
  renderCode();
});

$('opsz-auto').addEventListener('change', ev => {
  state.axes.opszAuto = ev.target.checked;
  renderAxes();
  renderCode();
});

$('axis-opsz').addEventListener('input', ev => {
  state.axes.opsz = Number(ev.target.value);
  renderAxes();
  renderCode();
});

$('axes-size').addEventListener('input', ev => {
  state.axes.size = Number(ev.target.value);
  renderAxes();
  renderCode();
});

$('axes-text').addEventListener('input', ev => {
  state.axes.text = ev.target.value;
  renderAxes();
});

$('axes-reset').addEventListener('click', () => {
  state.axes = { ...DEFAULT_AXES_STATE };
  simulatedFallback = false;
  renderAll();
});

// View 2: Oblique controls
$('oblique-text').addEventListener('input', ev => {
  state.oblique.text = ev.target.value;
  renderOblique();
});

$('oblique-size').addEventListener('input', ev => {
  state.oblique.size = Number(ev.target.value);
  renderOblique();
  renderCode();
});

// View 3: Features controls
$('feat-live-text').addEventListener('input', ev => {
  state.features.text = ev.target.value;
  renderFeatures();
});

for (const btn of document.querySelectorAll('[data-feat-rond]')) {
  btn.addEventListener('click', () => {
    state.features.rond = Number(btn.dataset.featRond);
    renderFeatures();
    renderCode();
  });
}

$('feat-all-on').addEventListener('click', () => {
  for (const item of FEATURE_ITEMS) state.features.flags[item.tag] = true;
  renderFeatures();
  renderCode();
});

$('feat-default').addEventListener('click', () => {
  state.features.flags = { ...DEFAULT_FEATURES };
  renderFeatures();
  renderCode();
});

$('feat-all-off').addEventListener('click', () => {
  for (const item of FEATURE_ITEMS) state.features.flags[item.tag] = false;
  renderFeatures();
  renderCode();
});

// View 4: Symbols controls
for (const btn of document.querySelectorAll('[data-sym-wght]')) {
  btn.addEventListener('click', () => {
    state.symbols.wght = Number(btn.dataset.symWght);
    renderSymbols();
    renderCode();
  });
}

for (const btn of document.querySelectorAll('[data-sym-rond]')) {
  btn.addEventListener('click', () => {
    state.symbols.rond = Number(btn.dataset.symRond);
    renderSymbols();
    renderCode();
  });
}

// Copy CSS
$('copy-css').addEventListener('click', async () => {
  const ok = await copyText($('example-code').textContent);
  $('copy-status').textContent = ok ? '已复制当前 CSS' : '复制失败，请手动选中代码';
});

// Initial view + embed-demo bidirectional sync
const initialView = query.get('preset') || query.get('demo') || 'axes';
renderAll();
selectView(initialView);

if (window.AtlasEmbedDemo) {
  demoConn = window.AtlasEmbedDemo.connect({
    param: 'preset',
    read: () => activeView,
    select: target => {
      const id = typeof target === 'string' ? target : target?.id;
      if (!VALID_VIEWS.includes(id)) return false;
      selectView(id);
      return true;
    },
  });
}

if (document.fonts?.load) {
  Promise.allSettled([
    document.fonts.load('500 24px "Allo"'),
    document.fonts.load('500 24px "Allo Friendly"'),
    document.fonts.load('italic 500 24px "Allo"'),
  ]).then(results => {
    fontLoaded = results.some(r => r.status === 'fulfilled' && r.value.length > 0);
    fontFailed = !fontLoaded;
    renderStatus();
  });
} else {
  fontLoaded = true;
  renderStatus();
}
