import {
  h, createRoot, useCallback, useEffect, useMemo, useRef, useState,
  Button, Checkbox, Dialog, DialogContent, SearchField, Select,
  ArrowUpRight, BookOpen, Check, ChevronLeft, ChevronRight, Copy, Moon, PanelRight, RotateCcw, Sun,
} from '../../../../site/runtime/material-shell.js';
import palettes from './palettes.js';

const pad2 = n => String(n).padStart(2, '0');
const cleanText = text => (text ? text.replace(/\s*\n\s*/g, '') : '');

function luminance(hex) {
  const rgb = hex.slice(1).match(/../g).map(ch => parseInt(ch, 16) / 255)
    .map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

function contrast(a, b) {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
}

function bestInk(background, colors) {
  const best = colors.toSorted((x, y) => contrast(y, background) - contrast(x, background))[0];
  if (contrast(best, background) >= 4.5) return best;
  return luminance(background) > 0.179 ? '#000000' : '#ffffff';
}

function defaultRoleIndices(colors) {
  let paperIndex = 0;
  let maxLum = -1;
  colors.forEach((color, idx) => {
    const lum = luminance(color);
    if (lum > maxLum) {
      maxLum = lum;
      paperIndex = idx;
    }
  });
  let accentIndex = colors.findIndex((_, idx) => idx !== paperIndex);
  if (accentIndex < 0) accentIndex = 0;
  return { paperIndex, accentIndex };
}

function useCopyFeedback() {
  const [feedback, setFeedback] = useState(null);
  const timerRef = useRef(null);
  const triggerRef = useRef(null);
  const fallbackRef = useRef(null);

  const clear = useCallback(() => {
    clearTimeout(timerRef.current);
    setFeedback(null);
  }, []);

  const copyText = useCallback(async (value, successText, tag = null) => {
    triggerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    clearTimeout(timerRef.current);
    try {
      await navigator.clipboard.writeText(value);
      setFeedback({ type: 'status', message: successText, tag });
      timerRef.current = setTimeout(() => setFeedback(null), 2200);
      return true;
    } catch {
      setFeedback({ type: 'fallback', message: '剪贴板不可用，请手动复制下方内容', value, tag });
      return false;
    }
  }, []);

  useEffect(() => {
    if (feedback?.type === 'fallback' && fallbackRef.current) {
      fallbackRef.current.focus();
      fallbackRef.current.select();
    }
  }, [feedback]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const onFallbackKeyDown = useCallback(event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      clear();
      triggerRef.current?.focus();
    }
  }, [clear]);

  return { feedback, copyText, clear, fallbackRef, onFallbackKeyDown };
}

const initialPalette = palettes.find(row => row.name === 'Hiroshige') ?? palettes[0];
const initialDefaults = defaultRoleIndices(initialPalette.colors);

function App() {
  const [current, setCurrent] = useState(initialPalette);
  const [paperIndex, setPaperIndex] = useState(initialDefaults.paperIndex);
  const [accentIndex, setAccentIndex] = useState(initialDefaults.accentIndex);
  const [query, setQuery] = useState('');
  const [friendlyOnly, setFriendlyOnly] = useState(false);
  const [imagesOnly, setImagesOnly] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [scrollCatalogToActive, setScrollCatalogToActive] = useState(true);

  const listRef = useRef(null);
  const catalogRef = useRef(null);
  const filterMountedRef = useRef(false);
  const { feedback, copyText, clear, fallbackRef, onFallbackKeyDown } = useCopyFeedback();

  const selectPalette = useCallback((row, shouldScroll = true) => {
    const defaults = defaultRoleIndices(row.colors);
    setCurrent(row);
    setPaperIndex(defaults.paperIndex);
    setAccentIndex(defaults.accentIndex);
    setScrollCatalogToActive(shouldScroll);
  }, []);

  const visible = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return palettes.filter(row => {
      if (friendlyOnly && !row.friendly) return false;
      if (imagesOnly && !row.image) return false;
      if (!keyword) return true;
      return [row.name, row.title, row.label, row.artist, row.id, ...row.colors]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(keyword);
    });
  }, [query, friendlyOnly, imagesOnly]);

  useEffect(() => {
    if (!scrollCatalogToActive || !listRef.current) return;
    const container = listRef.current;
    const active = container.querySelector('[aria-pressed="true"]');
    if (active) {
      container.scrollTop = active.offsetTop - (container.clientHeight - active.clientHeight) / 2;
    }
  }, [current, scrollCatalogToActive, visible]);

  useEffect(() => {
    if (!filterMountedRef.current) {
      filterMountedRef.current = true;
      return;
    }
    if (listRef.current) listRef.current.scrollTop = 0;
  }, [query, friendlyOnly, imagesOnly]);

  const colors = current.colors;
  const safePaperIndex = paperIndex < colors.length ? paperIndex : 0;
  const safeAccentIndex = accentIndex < colors.length ? accentIndex : 0;
  const paperColor = colors[safePaperIndex];
  const accentColor = colors[safeAccentIndex];

  const roleVars = useMemo(() => ({
    paper: paperColor,
    ink: bestInk(paperColor, colors),
    accent: accentColor,
    'on-accent': bestInk(accentColor, colors),
  }), [paperColor, accentColor, colors]);

  const bodyContrast = contrast(roleVars.paper, roleVars.ink);
  const isLightPaper = luminance(paperColor) > 0.35;

  const colorOptions = useMemo(() => colors.map((color, idx) => ({
    value: idx + ':' + color,
    label: pad2(idx + 1) + ' ' + color,
  })), [colors]);

  const stepPalette = useCallback(direction => {
    if (!visible.length) return;
    const idx = visible.indexOf(current);
    const nextIdx = idx < 0
      ? (direction > 0 ? 0 : visible.length - 1)
      : (idx + direction + visible.length) % visible.length;
    selectPalette(visible[nextIdx], true);
  }, [visible, current, selectPalette]);

  const flipPaper = useCallback(() => {
    const indexed = colors.map((color, idx) => ({ color, idx, lum: luminance(color) }))
      .toSorted((a, b) => a.lum - b.lum);
    const dark = indexed[0];
    const bright = indexed.at(-1);
    const next = contrast(paperColor, dark.color) > contrast(paperColor, bright.color) ? dark : bright;
    setPaperIndex(next.idx);
  }, [colors, paperColor]);

  const resetRoles = useCallback(() => {
    const defaults = defaultRoleIndices(colors);
    setPaperIndex(defaults.paperIndex);
    setAccentIndex(defaults.accentIndex);
  }, [colors]);

  const handleCopyCss = useCallback(() => {
    const vars = { ...roleVars };
    colors.forEach((color, idx) => {
      vars['color-' + (idx + 1)] = color;
    });
    const css = Object.entries(vars)
      .map(([key, hex]) => '  --' + key + ': ' + hex + ';')
      .join('\n');
    copyText(':root {\n' + css + '\n}', '已复制 ' + current.name + ' 角色与原色 CSS 变量', 'css');
  }, [roleVars, colors, current.name, copyText]);

  const paletteNumber = pad2(palettes.indexOf(current) + 1);
  const artistText = cleanText(current.artist);
  const dateLine = current.image
    ? [artistText, current.date].filter(Boolean).join(' · ')
    : '几何色块构图示意';

  const copiedCss = feedback?.type === 'status' && feedback.tag === 'css';
  const detailDescription = 'MetBrewer · ' + current.name + (current.friendly ? ' · 色觉友好' : '');
  const metUrl = current.id ? 'https://www.metmuseum.org/art/collection/search/' + current.id : '';

  return h('div', { className: 'workspace' },
    h('header', { className: 'material-toolbar' },
      h('div', { className: 'toolbar-left' },
        h('div', { className: 'pager-group' },
          h(Button, {
            size: 'sm',
            variant: 'secondary',
            className: 'icon-btn',
            disabled: !visible.length,
            'aria-label': '上一套色板',
            onClick: () => stepPalette(-1),
          }, h(ChevronLeft)),
          h(Button, {
            size: 'sm',
            variant: 'secondary',
            className: 'icon-btn',
            disabled: !visible.length,
            'aria-label': '下一套色板',
            onClick: () => stepPalette(1),
          }, h(ChevronRight)),
        ),
        h('div', { className: 'palette-summary' },
          h('span', { className: 'palette-index' }, paletteNumber + ' / ' + palettes.length),
          h('span', { className: 'palette-sep', 'aria-hidden': 'true' }, '·'),
          h('span', { className: 'palette-heading' }, current.name),
          h('span', { className: 'palette-sub' }, current.title),
        ),
      ),
      h('div', { className: 'material-actions' },
        h(Button, {
          size: 'sm',
          variant: 'ghost',
          className: 'catalog-jump',
          onClick: () => catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
        }, h(PanelRight), '目录'),
        h(Button, {
          size: 'sm',
          variant: 'secondary',
          onClick: () => setDetailOpen(true),
        }, h(BookOpen), '展品详情'),
        h(Button, {
          size: 'sm',
          variant: 'primary',
          onClick: handleCopyCss,
        }, copiedCss ? h(Check) : h(Copy), copiedCss ? '已复制' : '复制 CSS'),
      ),
    ),

    h('div', { className: 'workbench' },
      h('section', { className: 'stage', 'aria-label': '展览页试色' },
        h('div', { className: 'showcase' },
          h('div', {
            className: 'print',
            id: 'print',
            style: {
              '--plate-paper': roleVars.paper,
              '--plate-ink': roleVars.ink,
              '--plate-accent': roleVars.accent,
              '--plate-on-accent': roleVars['on-accent'],
            },
          },
            h('div', { className: 'plate' },
              h('div', { className: 'folio' }, h('i', { 'aria-hidden': 'true' }), 'THE COLLECTION'),
              h('div', {},
                h('h2', { id: 'name' }, current.name),
                h('p', { id: 'work' }, current.title),
                h('p', { id: 'date' }, dateLine),
              ),
              h('button', {
                type: 'button',
                id: 'open',
                'aria-haspopup': 'dialog',
                onClick: () => setDetailOpen(true),
              }, '展品详情', h(ArrowUpRight)),
            ),
            h('button', {
              type: 'button',
              id: 'art',
              'aria-label': current.image ? '查看完整馆藏原图：' + current.title : '查看配色与馆藏说明',
              onClick: () => setDetailOpen(true),
            },
              current.image
                ? h('img', { src: current.image, alt: current.title })
                : h('div', { className: 'abstract', 'aria-hidden': 'true' },
                    colors.map((color, idx) => h('i', {
                      key: idx,
                      style: { background: color, inset: (idx * 50 / colors.length) + '%' },
                    })),
                  ),
            ),
          ),

          h('div', { id: 'swatches', 'aria-label': '单击色块复制 HEX' },
            colors.map((color, idx) => {
              const tag = 'swatch-' + current.name + '-' + idx;
              const isCopied = feedback?.type === 'status' && feedback.tag === tag;
              return h('button', {
                key: current.name + '-' + idx,
                type: 'button',
                style: { backgroundColor: color, color: bestInk(color, colors) },
                title: '复制 ' + color,
                'aria-label': '复制 ' + color,
                onClick: () => copyText(color, '已复制 ' + color, tag),
              },
                h('span', { className: 'swatch-idx' }, isCopied ? h(Check) : pad2(idx + 1)),
                h('b', {}, color),
              );
            }),
          ),
        ),

        h('div', { className: 'stage-bar' },
          h('div', { className: 'stage-hint' },
            h('span', {}, colors.length + ' 色 · 单击色块复制 HEX'),
            current.friendly && h('span', { className: 'stage-badge' }, '色觉友好'),
          ),
          h('div', { className: 'role-bar', id: 'roles' },
            h('div', { className: 'role-selects' },
              h('div', { className: 'role-field' },
                h('span', { className: 'swatch-dot', style: { background: paperColor }, 'aria-hidden': 'true' }),
                h(Select, {
                  label: '底色',
                  className: 'role-trigger',
                  value: safePaperIndex + ':' + paperColor,
                  options: colorOptions,
                  onValueChange: value => setPaperIndex(Number(value.split(':')[0])),
                }),
              ),
              h('div', { className: 'role-field' },
                h('span', { className: 'swatch-dot', style: { background: accentColor }, 'aria-hidden': 'true' }),
                h(Select, {
                  label: '强调色',
                  className: 'role-trigger',
                  value: safeAccentIndex + ':' + accentColor,
                  options: colorOptions,
                  onValueChange: value => setAccentIndex(Number(value.split(':')[0])),
                }),
              ),
            ),
            h('div', { className: 'role-actions' },
              h(Button, {
                size: 'sm',
                variant: 'secondary',
                onClick: flipPaper,
              }, isLightPaper ? h(Moon) : h(Sun), '切换明暗'),
              h(Button, {
                size: 'sm',
                variant: 'ghost',
                onClick: resetRoles,
              }, h(RotateCcw), '还原'),
            ),
            h('span', { className: 'role-ratio', id: 'ratio' }, '正文对比度 ' + bodyContrast.toFixed(2) + ':1'),
          ),
        ),
      ),

      h('aside', { className: 'catalog', id: 'catalog', ref: catalogRef, 'aria-label': '馆藏色板目录' },
        h('div', { className: 'catalog-search' },
          h(SearchField, {
            label: '检索画作、艺术家、色板名或 HEX',
            placeholder: '检索画作、艺术家、色板或 HEX',
            value: query,
            onValueChange: setQuery,
          }),
        ),
        h('div', { className: 'catalog-filters' },
          h(Checkbox, {
            label: '色觉友好',
            checked: friendlyOnly,
            onCheckedChange: value => setFriendlyOnly(value === true),
          }),
          h(Checkbox, {
            label: '有原图',
            checked: imagesOnly,
            onCheckedChange: value => setImagesOnly(value === true),
          }),
          h('span', { className: 'catalog-count', role: 'status' }, '共 ' + visible.length + ' 套'),
        ),
        h('div', { className: 'catalog-list', id: 'list', ref: listRef },
          visible.length
            ? visible.map(row => h('button', {
                key: row.name,
                type: 'button',
                className: 'palette-item',
                'aria-pressed': row === current ? 'true' : 'false',
                onClick: () => selectPalette(row, false),
              },
                h('span', { className: 'palette-name' }, row.name),
                h('small', { className: 'palette-title' }, row.title),
                h('div', { className: 'palette-bar', 'aria-hidden': 'true' },
                  row.colors.map((color, idx) => h('i', { key: idx, style: { background: color } })),
                ),
              ))
            : h('div', { className: 'catalog-empty' },
                h('p', {}, '未找到匹配的馆藏色板，可换个关键词或放宽筛选条件。'),
                h(Button, {
                  size: 'sm',
                  variant: 'ghost',
                  onClick: () => { setQuery(''); setFriendlyOnly(false); setImagesOnly(false); },
                }, '重置筛选'),
              ),
        ),
      ),
    ),

    h(Dialog, { open: detailOpen, onOpenChange: setDetailOpen },
      h(DialogContent, {
        title: current.title,
        description: detailDescription,
        className: 'detail-dialog',
      },
        h('div', { className: 'detail-body' },
          current.image && h('div', { className: 'detail-media' },
            h('img', { src: current.image, alt: current.title }),
          ),
          h('div', { className: 'detail-band', 'aria-label': '完整色带，点击复制色值' },
            colors.map((color, idx) => h('button', {
              key: idx,
              type: 'button',
              style: { backgroundColor: color, color: bestInk(color, colors) },
              title: '复制 ' + color,
              'aria-label': '复制 ' + color,
              onClick: () => copyText(color, '已复制 ' + color, 'detail-' + idx),
            })),
          ),
          h('div', { className: 'detail-meta' },
            (artistText || current.date) && h('p', {},
              h('strong', {}, [artistText, current.date].filter(Boolean).join(' · ')),
            ),
            current.label && h('p', {}, current.label),
            current.credit && h('p', {}, current.credit),
            !current.image && h('p', {}, '本套色板未收录大都会公开公版原图，舞台展示为由色板组成的同心几何色块示意。'),
          ),
          h('div', { className: 'detail-footer' },
            h('span', { className: 'detail-note' }, colors.length + ' 色 · 单击上方色带复制 HEX'),
            metUrl && h('a', {
              className: 'detail-source',
              href: metUrl,
              target: '_blank',
              rel: 'noopener noreferrer',
            }, '访问大都会馆藏页', h(ArrowUpRight)),
          ),
        ),
      ),
    ),

    feedback && h('div', { className: 'feedback-banner', role: 'status', 'aria-live': 'polite' },
      h('span', {}, feedback.message),
      feedback.type === 'fallback' && h('textarea', {
        ref: fallbackRef,
        readOnly: true,
        rows: feedback.value.includes('\n') ? 5 : 1,
        value: feedback.value,
        'aria-label': '手动复制内容',
        onKeyDown: onFallbackKeyDown,
        onBlur: clear,
      }),
    ),
  );
}

createRoot(document.querySelector('main')).render(h(App));
