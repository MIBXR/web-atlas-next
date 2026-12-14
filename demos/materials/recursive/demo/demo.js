const presets = {
  interface: {
    text: 'Make room for\nbetter ideas.',
    size: 76,
    axes: { MONO: 0, CASL: 0, wght: 650, slnt: 0, CRSV: 0.5 },
  },
  code: {
    text: 'const palette = {\n  forest: "#4b6118",\n  paper:  "#f6f6f2"\n};\n\n0123456789  Aa ag',
    size: 19,
    axes: { MONO: 1, CASL: 0, wght: 450, slnt: 0, CRSV: 0 },
  },
  poster: {
    text: 'Stay\ncurious.',
    size: 72,
    axes: { MONO: 0, CASL: 1, wght: 900, slnt: -15, CRSV: 1 },
  },
};

const $ = id => document.getElementById(id);
const tabs = [...document.querySelectorAll('[data-preset][role="tab"]')];
const crsvButtons = [...document.querySelectorAll('[data-crsv]')];
const query = new URLSearchParams(location.search);

let active = 'interface';
let crsvValue = 0.5;
let fontLoaded = false;
let fontFailed = false;
const supportsVariations = CSS.supports('font-variation-settings', '"MONO" 1');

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

function syncCrsvButtons() {
  for (const btn of crsvButtons) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.crsv) === crsvValue));
  }
  $('value-CRSV').textContent = String(crsvValue);
}

function render() {
  const mono = Number($('axis-MONO').value);
  const casl = Number($('axis-CASL').value);
  const wght = Number($('axis-wght').value);
  const slnt = Number($('axis-slnt').value);
  const crsv = crsvValue;

  $('value-MONO').textContent = mono.toFixed(2).replace(/\.00$/, '');
  $('value-CASL').textContent = casl.toFixed(2).replace(/\.00$/, '');
  $('value-wght').textContent = String(wght);
  $('value-slnt').textContent = `${slnt}°`;
  syncCrsvButtons();

  const settings = `"MONO" ${mono}, "CASL" ${casl}, "wght" ${wght}, "slnt" ${slnt}, "CRSV" ${crsv}`;
  const size = Number($('font-size').value);
  $('size-value').textContent = `${size}px`;

  for (const slider of document.querySelectorAll('input[type=range]')) {
    const fraction = (slider.valueAsNumber - slider.min) / (slider.max - slider.min);
    slider.style.setProperty('--fill', fraction * 100 + '%');
  }
  $('specimen').style.fontVariationSettings = settings;
  document.querySelector('.rf-wordmark').style.fontVariationSettings = settings;
  $('specimen').style.fontSize = `${size}px`;
  $('glyph-strip').style.fontVariationSettings = settings;

  $('stage').dataset.fallback = String($('fallback').checked || !supportsVariations || fontFailed);
  $('font-status').textContent = $('fallback').checked
    ? '使用系统后备字体'
    : !supportsVariations
      ? '系统后备 · 浏览器不支持可变字体设置；保留试排文字。'
      : fontFailed
        ? '系统后备 · Recursive 字体加载失败；请检查字体文件与网络。'
        : fontLoaded
          ? ''
          : '字体加载中；当前使用系统后备。';

  $('example-code').textContent = `@font-face {\n  font-family: "Recursive";\n  src: url("./fonts/Recursive_VF_1.085.woff2") format("woff2");\n  font-weight: 300 1000;\n  font-style: normal;\n  font-display: swap;\n}\n\n.specimen {\n  font-family: "Recursive", "Microsoft YaHei", ${active === 'code' ? 'monospace' : 'sans-serif'};\n  font-synthesis: none;\n  font-size: ${size}px;\n  font-variation-settings: ${settings};\n  line-height: ${active === 'code' ? '1.55' : '1.15'};\n  white-space: pre-wrap;\n  overflow-wrap: anywhere;\n}`;
}

let demoConn = null;

function selectPreset(id) {
  active = Object.hasOwn(presets, id) ? id : 'interface';
  const preset = presets[active];
  $('stage').dataset.preset = active;
  $('specimen-panel').setAttribute('aria-labelledby', `tab-${active}`);
  $('specimen').textContent = preset.text;
  const width = $('stage').clientWidth;
  $('font-size').value = Math.min(preset.size, Math.round(width * (active === 'poster' ? .21 : .115)));
  $('axis-MONO').value = preset.axes.MONO;
  $('axis-CASL').value = preset.axes.CASL;
  $('axis-wght').value = preset.axes.wght;
  $('axis-slnt').value = preset.axes.slnt;
  crsvValue = preset.axes.CRSV;
  for (const tab of tabs) {
    const selected = tab.dataset.preset === active;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
  }
  $('copy-status').textContent = '';
  render();
  demoConn?.changed();
}

for (const tab of tabs) {
  tab.addEventListener('click', () => selectPreset(tab.dataset.preset));
  tab.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const index = tabs.indexOf(tab);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    tabs[next].focus();
    selectPreset(tabs[next].dataset.preset);
  });
}

for (const btn of crsvButtons) {
  btn.addEventListener('click', () => {
    crsvValue = Number(btn.dataset.crsv);
    render();
  });
}

for (const control of document.querySelectorAll('input')) {
  control.addEventListener('input', render);
}

$('reset').addEventListener('click', () => selectPreset(active));

$('copy-css').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('example-code').textContent);
    $('copy-status').textContent = '已复制 CSS';
  } catch {
    const range = document.createRange();
    range.selectNodeContents($('example-code'));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    $('copy-status').textContent = '已选中代码，可手动复制';
  }
});

selectPreset(query.get('preset'));

demoConn = window.AtlasEmbedDemo?.connect({
  read: () => ({ id: active, href: `index.html?preset=${encodeURIComponent(active)}` }),
  select(target) {
    const req = target.query?.preset ?? target.id;
    if (!Object.hasOwn(presets, req)) return false;
    selectPreset(req);
    return true;
  },
}) ?? null;

document.fonts.load('16px Recursive')
  .then(fonts => { fontLoaded = fonts.length > 0; fontFailed = !fontLoaded; render(); })
  .catch(() => { fontFailed = true; render(); });
