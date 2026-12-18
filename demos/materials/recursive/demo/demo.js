import {
  h, createRoot, useCallback, useEffect, useLayoutEffect, useRef, useState,
  Button, Checkbox, SegmentedControl, Slider,
  Check, CodeXml, Copy, RotateCcw,
} from '../../../../site/runtime/material-shell.js';

const PRESETS = {
  interface: {
    label: '界面标题',
    text: 'Make room for\nbetter ideas.',
    size: 76,
    axes: { MONO: 0, CASL: 0, wght: 650, slnt: 0, CRSV: 0.5 },
  },
  code: {
    label: '等宽代码',
    text: 'const palette = {\n  forest: "#4b6118",\n  paper:  "#f6f6f2"\n};\n\n0123456789  Aa ag',
    size: 19,
    axes: { MONO: 1, CASL: 0, wght: 450, slnt: 0, CRSV: 0 },
  },
  poster: {
    label: '个性海报',
    text: 'Stay\ncurious.',
    size: 72,
    axes: { MONO: 0, CASL: 1, wght: 900, slnt: -15, CRSV: 1 },
  },
};

const PRESET_OPTIONS = Object.entries(PRESETS).map(([value, item]) => ({
  value,
  label: item.label,
}));

const CRSV_OPTIONS = [
  { value: '0', label: '0 正体' },
  { value: '0.5', label: '0.5 自动' },
  { value: '1', label: '1 草写' },
];

const MONO_MARKS = [
  { value: 0, label: '0 比例' },
  { value: 1, label: '1 等宽' },
];

const CASL_MARKS = [
  { value: 0, label: '0 线性几何' },
  { value: 1, label: '1 手写随性' },
];

const WGHT_MARKS = [
  { value: 300, label: '300 轻细' },
  { value: 1000, label: '1000 特黑' },
];

const SLNT_MARKS = [
  { value: -15, label: '−15° 斜体' },
  { value: 0, label: '0° 正体' },
];

const SIZE_MARKS = [
  { value: 16, label: '16px' },
  { value: 88, label: '88px' },
];

const supportsVariations = CSS.supports('font-variation-settings', '"MONO" 1');

function readPresetFromUrl() {
  const param = new URLSearchParams(location.search).get('preset');
  return Object.hasOwn(PRESETS, param) ? param : 'interface';
}

function formatDecimal(value) {
  return Number(value.toFixed(2)).toString();
}

function fitSize(presetId, stageWidth) {
  const base = PRESETS[presetId].size;
  if (!stageWidth) return base;
  const ratio = presetId === 'poster' ? 0.19 : 0.115;
  return Math.max(16, Math.min(88, Math.min(base, Math.round(stageWidth * ratio))));
}

function buildVariationSettings(axes) {
  const mono = formatDecimal(axes.MONO);
  const casl = formatDecimal(axes.CASL);
  const wght = Math.round(axes.wght);
  const slnt = formatDecimal(axes.slnt);
  const crsv = formatDecimal(axes.CRSV);
  return `"MONO" ${mono}, "CASL" ${casl}, "wght" ${wght}, "slnt" ${slnt}, "CRSV" ${crsv}`;
}

function buildCssSnippet(presetId, size, settings) {
  const fallbackFamily = presetId === 'code' ? 'monospace' : 'sans-serif';
  const lineHeight = presetId === 'code' ? '1.55' : '1.15';
  return `@font-face {
  font-family: "Recursive";
  src: url("./fonts/Recursive_VF_1.085.woff2") format("woff2");
  font-weight: 300 1000;
  font-style: normal;
  font-display: swap;
}

.specimen {
  font-family: "Recursive", "Microsoft YaHei", ${fallbackFamily};
  font-synthesis: none;
  font-size: ${size}px;
  font-variation-settings: ${settings};
  line-height: ${lineHeight};
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}`;
}

function App() {
  const initialPreset = readPresetFromUrl();
  const [preset, setPreset] = useState(initialPreset);
  const [axes, setAxes] = useState(() => ({ ...PRESETS[initialPreset].axes }));
  const [size, setSize] = useState(() => PRESETS[initialPreset].size);
  const [simulateFallback, setSimulateFallback] = useState(false);
  const [fontLoaded, setFontLoaded] = useState(false);
  const [fontFailed, setFontFailed] = useState(false);
  const [cssOpen, setCssOpen] = useState(false);
  const [copyState, setCopyState] = useState('idle');
  const [copyNotice, setCopyNotice] = useState('');

  const stageRef = useRef(null);
  const specimenRef = useRef(null);
  const codeRef = useRef(null);
  const cssPanelRef = useRef(null);
  const activeRef = useRef(initialPreset);
  const bridgeRef = useRef(null);
  const copyTimerRef = useRef(0);

  const selectPreset = useCallback((id, options = {}) => {
    const nextId = Object.hasOwn(PRESETS, id) ? id : 'interface';
    const next = PRESETS[nextId];
    activeRef.current = nextId;
    setPreset(nextId);
    setAxes({ ...next.axes });
    const stageWidth = stageRef.current?.clientWidth || 0;
    setSize(fitSize(nextId, stageWidth));
    if (specimenRef.current) {
      specimenRef.current.textContent = next.text;
    }
    setCopyNotice('');
    setCopyState('idle');
    if (options.notify !== false) {
      bridgeRef.current?.changed();
    }
  }, []);

  useLayoutEffect(() => {
    const current = PRESETS[activeRef.current];
    if (specimenRef.current) {
      specimenRef.current.textContent = current.text;
    }
    const stageWidth = stageRef.current?.clientWidth || 0;
    if (stageWidth) {
      setSize(fitSize(activeRef.current, stageWidth));
    }
  }, []);

  useEffect(() => {
    const conn = window.AtlasEmbedDemo?.connect({
      read: () => ({
        id: activeRef.current,
        href: `index.html?preset=${encodeURIComponent(activeRef.current)}`,
      }),
      select(target) {
        const req = target?.query?.preset ?? target?.id;
        if (!Object.hasOwn(PRESETS, req)) return false;
        selectPreset(req);
        return true;
      },
    }) ?? null;
    bridgeRef.current = conn;

    const onPopState = () => selectPreset(readPresetFromUrl(), { notify: false });
    if (!window.AtlasEmbedDemo?.hosted) {
      window.addEventListener('popstate', onPopState);
    }

    return () => {
      window.removeEventListener('popstate', onPopState);
      conn?.dispose();
      bridgeRef.current = null;
    };
  }, [selectPreset]);

  useEffect(() => {
    let cancelled = false;
    if (!document.fonts?.load) {
      setFontFailed(true);
      return undefined;
    }
    document.fonts.load('16px Recursive')
      .then(fonts => {
        if (cancelled) return;
        const ok = fonts.length > 0;
        setFontLoaded(ok);
        setFontFailed(!ok);
      })
      .catch(() => {
        if (!cancelled) setFontFailed(true);
      });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => () => clearTimeout(copyTimerRef.current), []);

  const updateAxis = useCallback((key, value) => {
    setAxes(prev => ({ ...prev, [key]: value }));
    setCopyNotice('');
    setCopyState('idle');
  }, []);

  const handleSizeChange = useCallback(nextSize => {
    setSize(nextSize);
    setCopyNotice('');
    setCopyState('idle');
  }, []);

  const handleReset = useCallback(() => {
    selectPreset(activeRef.current, { notify: false });
  }, [selectPreset]);

  const settings = buildVariationSettings(axes);
  const cssCode = buildCssSnippet(preset, size, settings);
  const isFallback = simulateFallback || !supportsVariations || fontFailed;

  const fontStatus = simulateFallback
    ? '当前处于模拟后备模式，已切换至系统后备字体。'
    : !supportsVariations
      ? '系统后备 · 浏览器不支持可变字体设置；保留试排文字。'
      : fontFailed
        ? '系统后备 · Recursive 字体加载失败；请检查字体文件与网络。'
        : fontLoaded
          ? ''
          : '字体加载中；当前使用系统后备。';

  const selectCodeFallback = useCallback(() => {
    const selectNode = () => {
      const node = codeRef.current;
      if (!node) return;
      const range = document.createRange();
      range.selectNodeContents(node);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      node.parentElement?.focus({ preventScroll: false });
    };
    if (!cssOpen) {
      setCssOpen(true);
      requestAnimationFrame(() => requestAnimationFrame(selectNode));
    } else {
      selectNode();
    }
  }, [cssOpen]);

  const handleCopyCss = useCallback(async () => {
    clearTimeout(copyTimerRef.current);
    try {
      await navigator.clipboard.writeText(cssCode);
      setCopyState('copied');
      setCopyNotice('已复制 CSS');
      copyTimerRef.current = setTimeout(() => setCopyState('idle'), 1800);
    } catch {
      selectCodeFallback();
      setCopyState('fallback');
      setCopyNotice('已选中代码，可手动复制');
    }
  }, [cssCode, selectCodeFallback]);

  const handleToggleCss = useCallback(() => {
    setCssOpen(prev => {
      const next = !prev;
      if (next) {
        const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
        requestAnimationFrame(() => {
          cssPanelRef.current?.scrollIntoView({ behavior, block: 'nearest' });
        });
      }
      return next;
    });
  }, []);

  return h('div', { className: 'rf-studio' },
    h('header', { className: 'material-toolbar' },
      h(SegmentedControl, {
        label: '试排用途',
        options: PRESET_OPTIONS,
        value: preset,
        onValueChange: id => selectPreset(id),
      }),
      h('div', { className: 'material-actions' },
        h(Button, {
          id: 'reset',
          variant: 'ghost',
          size: 'sm',
          onClick: handleReset,
        }, h(RotateCcw), '重置'),
        h(Button, {
          id: 'toggle-css',
          variant: 'secondary',
          size: 'sm',
          'aria-expanded': cssOpen,
          'aria-controls': 'css-code-body',
          onClick: handleToggleCss,
        }, h(CodeXml), cssOpen ? '收起 CSS' : '查看 CSS'))),

    h('div', { className: 'rf-workspace' },
      h('section', {
        id: 'specimen-panel',
        className: 'rf-stage-col',
        'aria-label': '字体试排区域',
      },
        h('div', {
          id: 'stage',
          ref: stageRef,
          className: 'rf-stage',
          'data-preset': preset,
          'data-fallback': String(isFallback),
        },
          h('div', { className: 'rf-stage-meta' },
            h('span', null, '点击下方文字可直接编辑试排'),
            isFallback && h('span', { className: 'rf-stage-badge' }, '系统后备')),
          h('div', {
            id: 'specimen',
            ref: specimenRef,
            className: 'rf-specimen',
            lang: 'en',
            contentEditable: 'plaintext-only',
            suppressContentEditableWarning: true,
            role: 'textbox',
            'aria-label': '试排文字',
            'aria-multiline': 'true',
            spellCheck: false,
            style: {
              fontVariationSettings: settings,
              fontSize: `${size}px`,
            },
          }),
          h('div', { className: 'rf-anatomy', 'aria-label': '字形变化对照' },
            h('span', {
              id: 'glyph-strip',
              lang: 'en',
              style: { fontVariationSettings: settings },
            }, 'Aa Gg Ff Rr Qq 0123456789 => {}'))),
        h('p', { id: 'font-status', role: 'status' }, fontStatus)),

      h('aside', { className: 'rf-mixer', 'aria-label': '五轴参数调节' },
        h('div', { className: 'rf-axes' },
          h(Slider, {
            label: 'MONO 字宽',
            min: 0,
            max: 1,
            step: 0.01,
            value: axes.MONO,
            marks: MONO_MARKS,
            format: formatDecimal,
            onValueChange: v => updateAxis('MONO', v),
          }),
          h(Slider, {
            label: 'CASL 个性',
            min: 0,
            max: 1,
            step: 0.01,
            value: axes.CASL,
            marks: CASL_MARKS,
            format: formatDecimal,
            onValueChange: v => updateAxis('CASL', v),
          }),
          h(Slider, {
            label: 'wght 字重',
            min: 300,
            max: 1000,
            step: 10,
            value: axes.wght,
            marks: WGHT_MARKS,
            format: v => String(Math.round(v)),
            onValueChange: v => updateAxis('wght', v),
          }),
          h(Slider, {
            label: 'slnt 倾斜',
            min: -15,
            max: 0,
            step: 0.5,
            value: axes.slnt,
            marks: SLNT_MARKS,
            format: v => `${formatDecimal(v)}°`,
            onValueChange: v => updateAxis('slnt', v),
          }),
          h('div', { className: 'rf-crsv' },
            h('div', { className: 'rf-crsv-head' },
              h('span', { className: 'rf-crsv-label' }, 'CRSV 草写字形'),
              h('span', { id: 'value-CRSV', className: 'rf-crsv-value' }, formatDecimal(axes.CRSV))),
            h(SegmentedControl, {
              className: 'rf-crsv-control',
              label: 'CRSV 草写字形',
              options: CRSV_OPTIONS,
              value: String(axes.CRSV),
              onValueChange: v => updateAxis('CRSV', Number(v)),
            })),
          h('hr', { className: 'rf-divider' }),
          h(Slider, {
            label: '试排字号',
            min: 16,
            max: 88,
            step: 1,
            value: size,
            marks: SIZE_MARKS,
            format: v => `${Math.round(v)}px`,
            onValueChange: handleSizeChange,
          })))),

    h('section', {
      id: 'css-panel',
      ref: cssPanelRef,
      className: 'rf-code-card',
      'aria-label': '当前 CSS 与后备选项',
    },
      h('div', { className: 'rf-code-bar' },
        h(Checkbox, {
          id: 'fallback',
          label: '模拟字体不可用',
          checked: simulateFallback,
          onCheckedChange: checked => setSimulateFallback(checked === true),
        }),
        h('div', { className: 'material-actions' },
          h('span', {
            id: 'copy-status',
            className: 'rf-status',
            role: 'status',
            'aria-live': 'polite',
          }, copyNotice),
          h(Button, {
            id: 'copy-css',
            variant: 'secondary',
            size: 'sm',
            onClick: handleCopyCss,
          }, h(copyState === 'copied' ? Check : Copy), copyState === 'copied' ? '已复制' : '复制当前 CSS'))),
      cssOpen && h('div', { id: 'css-code-body', className: 'rf-code-body' },
        h('pre', {
          className: 'rf-code-pre',
          tabIndex: 0,
          'aria-label': '当前 CSS 代码',
        }, h('code', { id: 'example-code', ref: codeRef }, cssCode)),
        h('p', { className: 'rf-code-note' },
          '将完整可变字体与 ',
          h('a', { href: 'fonts/LICENSE-OFL.txt' }, 'SIL OFL 1.1 许可'),
          ' 一并复制到项目，无需框架或运行时库。'))));
}

createRoot(document.querySelector('main')).render(h(App));
