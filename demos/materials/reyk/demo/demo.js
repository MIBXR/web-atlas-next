import {
  h, createRoot, useEffect, useLayoutEffect, useRef, useState,
  Button, Checkbox, SegmentedControl, Slider, Check, Copy, RotateCcw, CodeXml,
} from '../../../../site/runtime/material-shell.js';

const presets = {
  city: {
    title: '城市标牌对照', weight: 800, size: 96, leading: 1.1,
    lines: ['Reykjavík', 'Old Harbour Walk · 600 m ahead',
      'Follow Geirsgata along the waterfront toward Grandagarður and the maritime pier.'],
  },
  signage: {
    title: '紧凑导视数字', weight: 600, size: 28, leading: 1.25,
    lines: ['WEST CONCOURSE · LEVEL 03 · HALL B', 'GALLERY 12–18   NORTH STAIRS 90 M   EXIT 04',
      'LOCKERS A01–A48 · INFO DESK 2/F · SECTOR 7'],
  },
  languages: {
    title: '多语重音短句', weight: 400, size: 30, leading: 1.4,
    lines: ['La plaça resta il·luminada fins a la mitjanit.', 'Une lumière douce glisse sur les façades du café.',
      'Am frühen Morgen öffnen die Bäckereien in Zürich.'],
    langs: ['ca', 'fr', 'de'],
  },
};
const options = Object.entries(presets).map(([value, p]) => ({ value, label: p.title }));
const glyphs = {
  '拉丁': [...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'],
  '扩展拉丁': ['l·l', 'L·L', ...'ÁáÀàÂâÄäÅåÆæÇçÐðÉéÈèËëÍíŁłÑñÓóÖöØøŠšÚúÜüÞþÝýŸÿŽžß'],
  '数字与符号': [...'0123456789.,:;!?·–—/()@#%&+=$€£°'],
};

function currentId() {
  const id = new URLSearchParams(location.search).get('preset');
  return Object.hasOwn(presets, id) ? id : 'city';
}

function sampleCSS(weight, slant, size, leading) {
  return `@font-face {
  font-family: "Reyk";
  src: url("./fonts/Reyk[slnt,wght].woff2") format("woff2");
  font-weight: 100 900;
  font-display: swap;
}

.specimen {
  font-family: "Reyk", system-ui, sans-serif;
  font-size: ${size}px;
  font-variation-settings: "wght" ${weight}, "slnt" ${slant};
  font-synthesis: none;
  line-height: ${leading};
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}`;
}

function CopyButton({ text, code = false }) {
  const [status, setStatus] = useState('');
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(''), 1800);
    return () => clearTimeout(timer);
  }, [status]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      if (!code) document.getElementById('manual').textContent = '';
      setStatus('done');
    } catch {
      const target = document.getElementById(code ? 'css' : 'manual');
      if (!code) {
        target.textContent = text;
        target.scrollIntoView({ block: 'nearest' });
      }
      const range = document.createRange();
      range.selectNodeContents(target);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      setStatus('manual');
    }
  }
  const done = status === 'done';
  const caption = done ? '已复制 CSS' : status === 'manual' ? '剪贴板不可用，已选中代码请手动复制' : '复制 CSS';
  return h(Button, {
    variant: 'secondary', size: 'sm', onClick: copy,
    'aria-label': code ? undefined : done ? '已复制' : '复制字符 ' + text,
  }, code ? h(done ? Check : Copy) : null, code ? caption : done ? h(Check) : text);
}

function App() {
  const [id, setId] = useState(currentId);
  const preset = presets[id];
  const [weight, setWeight] = useState(preset.weight);
  const [slant, setSlant] = useState(0);
  const [size, setSize] = useState(preset.size);
  const [width, setWidth] = useState(0);
  const [fallback, setFallback] = useState(false);
  const [font, setFont] = useState('loading');
  const [showCSS, setShowCSS] = useState(false);
  const [showGlyphs, setShowGlyphs] = useState(false);
  const active = useRef(id);
  const bridge = useRef(null);
  const stage = useRef(null);
  const selection = useRef(null);
  const maxSize = width ? Math.max(28, Math.min(160, Math.floor(width / (id === 'city' ? 6.4 : 5)))) : 160;
  const px = Math.min(size, maxSize);

  function select(next) {
    active.current = next;
    setId(next);
    setWeight(presets[next].weight);
    setSlant(0);
    setSize(presets[next].size);
    selection.current = null;
    stage.current.querySelectorAll('[contenteditable]').forEach((line, i) => {
      line.textContent = presets[next].lines[i];
    });
  }

  useLayoutEffect(() => {
    select(active.current);
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.fonts.load('16px Reyk').then(faces => setFont(faces.length ? 'ready' : 'error'),
      () => setFont('error'));
    const conn = window.AtlasEmbedDemo.connect({
      read: () => active.current,
      select(target) {
        const next = target.query?.preset ?? target.id;
        if (!Object.hasOwn(presets, next)) return false;
        select(next);
        return true;
      },
    });
    bridge.current = conn;
    const pop = () => select(currentId());
    if (!window.AtlasEmbedDemo.hosted) window.addEventListener('popstate', pop);
    return () => {
      window.removeEventListener('popstate', pop);
      conn.dispose();
    };
  }, []);

  function saveCaret() {
    const s = getSelection();
    if (s.rangeCount && stage.current.contains(s.anchorNode)) selection.current = s.getRangeAt(0).cloneRange();
  }
  function restoreCaret() {
    if (!selection.current) return;
    const s = getSelection();
    s.removeAllRanges();
    s.addRange(selection.current);
    selection.current = null;
  }

  const css = sampleCSS(weight, slant, px, preset.leading);
  const type = {
    fontVariationSettings: `"wght" ${weight}, "slnt" ${slant}`,
    fontSize: px + 'px', lineHeight: preset.leading,
  };
  return h('div', { className: 'studio', 'data-fallback': fallback || font === 'error' },
    h('div', { className: 'material-toolbar' },
      h(SegmentedControl, {
        options, label: '切换试排样例', value: id,
        onValueChange: next => {
          if (next === id) return;
          select(next);
          bridge.current.changed();
        },
      }),
      h(Button, { variant: 'secondary', size: 'sm', onClick: () => select(id) }, h(RotateCcw), '重置样文与参数')),
    h('section', { id: 'specimen', ref: stage, className: id, 'aria-label': '字体试排画布' },
      preset.lines.map((_, i) => h('div', { key: i, className: 'row' },
        preset.langs && h('span', { className: 'lang' }, preset.langs[i].toUpperCase()),
        h('div', {
          className: 'line', role: 'textbox', lang: preset.langs?.[i] || 'en',
          'aria-label': id === 'city' && !i ? '可编辑城市大标题' : '可编辑试排样文 ' + (i + 1),
          'aria-multiline': true, contentEditable: 'plaintext-only', spellCheck: false,
          style: id === 'city' && i ? undefined : type,
        }),
        id === 'city' && !i && h('svg', { viewBox: '0 0 80 80', 'aria-hidden': true },
          h('path', { d: 'M8 72 70 10M10 10H70V70', fill: 'none', stroke: 'currentColor', strokeWidth: 12 }))))),
    h('div', { className: 'notes' },
      h('span', null, '点击文字直接编辑', id === 'city' && ' · 辅助导引字号保持固定'),
      h('span', { role: 'status' }, font === 'error'
        ? 'Reyk 字体载入失败，当前显示系统无衬线后备字体'
        : fallback ? '当前正在模拟系统无衬线后备字体'
          : font === 'loading' ? '正在加载 Reyk 字体' : 'Reyk 不包含中文字形，输入中文时将自动回退至系统无衬线字体显示。'),
      font === 'error' && h(Button, { size: 'sm', onClick: () => location.reload() }, '重试加载')),
    h('div', {
      className: 'axes', onPointerDownCapture: saveCaret, onPointerUp: restoreCaret,
      onPointerCancel: restoreCaret,
    },
      h(Slider, { label: '字重', value: weight, min: 100, max: 900, step: 1,
        marks: [100,200,300,400,500,600,700,800,900], onValueChange: setWeight }),
      h(Slider, { label: '倾斜', value: slant, min: -9, max: 0, step: 0.1,
        format: v => Number(v.toFixed(1)) + '°', onValueChange: setSlant }),
      h(Slider, { label: '字号', value: px, min: 12, max: maxSize,
        format: v => v + 'px', onValueChange: setSize })),
    h('div', { className: 'material-toolbar' },
      h('div', { className: 'material-actions' },
        h(Checkbox, { label: '斜体', checked: slant === -9, onCheckedChange: v => setSlant(v ? -9 : 0) }),
        h(Checkbox, { label: '模拟后备', checked: fallback, onCheckedChange: setFallback })),
      h('div', { className: 'material-actions' },
        h(Button, { variant: 'secondary', size: 'sm', 'aria-expanded': showGlyphs,
          onClick: () => setShowGlyphs(!showGlyphs) }, showGlyphs ? '收起字符表' : '展开字符表'),
        h(Button, { variant: 'secondary', size: 'sm', 'aria-expanded': showCSS,
          onClick: () => setShowCSS(!showCSS) }, h(CodeXml), showCSS ? '收起 CSS' : '展开 CSS'))),
    showCSS && h('section', { className: 'code', 'aria-label': '当前试排 CSS 代码区' },
      h(CopyButton, { key: css, text: css, code: true }),
      h('pre', { tabIndex: 0 }, h('code', { id: 'css' }, css))),
    showGlyphs && h('section', { className: 'glyphs', 'aria-label': '精选字符表' },
      h('p', null, '点击字符复制', h('span', { id: 'manual' }), h('span', null, ' · 剪贴板不可用，请手动选中字符复制')),
      Object.entries(glyphs).map(([label, chars]) => h('section', { key: label },
        h('h2', null, label),
        h('div', { className: 'grid', style: { fontVariationSettings: type.fontVariationSettings } },
          chars.map(char => h(CopyButton, { key: char, text: char })))))));
}

createRoot(document.querySelector('main')).render(h(App));
