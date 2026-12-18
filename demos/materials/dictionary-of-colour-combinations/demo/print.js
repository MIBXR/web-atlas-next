import {
  h, Fragment, createRoot, useCallback, useEffect, useMemo, useRef, useState,
  Button, Slider, Dialog, DialogContent, DialogTrigger, SearchField, SegmentedControl,
  ArrowUpRight, BookOpen, ChevronLeft, ChevronRight, Copy, RefreshCw, RotateCcw,
} from '../../../../site/runtime/material-shell.js';
import { materialFeedback } from '../../../../site/runtime/material-feedback.js';

const number = n => String(n).padStart(3, '0');
const DEFAULT_ID = 155;
const DEFAULT_LEVEL = 48;

const patterns = [
  { id: 69278, name: '松枝', crop: [0.15, 0.215, 0.748, 0.616], threshold: 182 },
  { id: 69367, name: '流水菊', crop: [0.11, 0.19, 0.77, 0.55], threshold: 148 },
  { id: 65308, name: '菊枝', crop: [0.08, 0.15, 0.81, 0.57], threshold: 160 },
];

const sheets = [
  ['1191860-6-1600', 75, 2],
  ['1191862-15-2000', 147, 3],
  ['1191862-16-2000', 151, 3],
  ['1191862-18-2000', 155, 3],
  ['1191868-8-2000', 251, 5],
];

const sizeOptions = [
  { value: '0', label: '全部' },
  { value: '2', label: '双色' },
  { value: '3', label: '三色' },
  { value: '4', label: '四色' },
];

const kindLabels = { 2: '双色配合', 3: '三色配合', 4: '四色配合' };
const sheetPositions = ['右上', '右下', '左上', '左下'];

const names = `
赫莫萨粉 科林斯粉 浮雕粉 鹿褐 浅灰褐 珊瑚红 肤粉 石榴粉 曙红粉 尖晶红
旧玫瑰红 蒲桃红甲 蒲桃红乙 生赭 葡萄茶 碧玉红 光谱红 橙红 伊特鲁里亚红 熟赭
赭红 朱红 胭脂红 印度深红 玫紫 石榴紫 绣球红 砖红 洋红 庞贝红
正红 棕色 海氏赤褐 凡戴克红 三色堇紫 淡焦红 紫红 维多利亚红 硫黄 淡柠黄
那不勒斯黄 象牙黄 贝壳粉 浅粉桂皮 粉桂皮 桂皮黄 乳黄 金黄 葡萄桂皮 赭鲑色
驼黄 枫色 浅橄榄黄 原麻黄 正黄 柠檬黄 杏黄 黄铁矿黄 橄榄赭 土黄
橙黄 黄橙 杏橙 橙色 桃红 英国红 桂皮红 橙褐 硫磺黄 卡其
香橼黄 黄晶色 浅黄晶 深黄晶 浅灰橄榄 克朗绿 橄榄色 橙晶色 苏丹棕 橄榄绿
浅棕橄榄 深灰橄榄 淡生褐 墨棕 茜棕 烟草棕 凡戴克棕 松石绿 灰青绿 深灰青
黄绿 浅绿黄 夜绿 橄榄黄 蒿绿 安多弗绿 树蛙绿 铬绿 开心果绿 海绿
苯绿 浅瓷绿 正绿 暗翠绿 油绿 二胺绿 哥萨克绿 林肯绿 黑橄榄 深岩绿
尼罗绿 淡王蓝 浅灰青蓝 鼠尾草蓝 钴绿 炉甘石蓝 威尼斯绿 天蓝 孔雀蓝 绿蓝
奥林匹克蓝 正蓝 安特卫普蓝 瑞士蓝 深美第奇蓝 幽绿 里昂深蓝 紫蓝 范德普尔蓝 深泰尔蓝
暗紫黑 深靛蓝 深石板绿 灰薰衣草甲 灰薰衣草乙 蕾丽兰粉 丁香紫 泽兰紫 淡藕紫 乌头紫
灰蓝紫 柔暗紫 蓝紫 灰褐紫 深铅紫 斑鸠菊紫 深石板紫 灰棕 紫胭脂 紫色
红紫 伞鸟紫 暗茜紫 白色 中性灰 矿物灰 暖灰 石板灰 黑色`.trim().split(/\s+/);

function findSheetFor(id) {
  return sheets.find(([, first]) => id >= first && id < first + 4) || sheets[3];
}

function App({ groups, allIds, colorsByHex }) {
  const [current, setCurrent] = useState(DEFAULT_ID);
  const [inks, setInks] = useState(() => [...groups.get(DEFAULT_ID)]);
  const [level, setLevel] = useState(DEFAULT_LEVEL);
  const [size, setSize] = useState('0');
  const [query, setQuery] = useState('');
  const [pickedColor, setPickedColor] = useState(null);

  const [stencil, setStencil] = useState(patterns[0]);
  const [patternState, setPatternState] = useState({ status: 'loading', id: patterns[0].id });

  const [scanOpen, setScanOpen] = useState(false);
  const [activeSheet, setActiveSheet] = useState(() => findSheetFor(DEFAULT_ID));
  const [scanError, setScanError] = useState(false);
  const [scanRetry, setScanRetry] = useState(0);

  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const gridRef = useRef(null);
  const noticeRef = useRef(null);
  const feedbackRef = useRef(null);

  const maskRef = useRef(null);
  const pixelsRef = useRef(null);
  const loadTokenRef = useRef(0);
  const frameRef = useRef(0);
  const inksRef = useRef(inks);
  const levelRef = useRef(level);

  inksRef.current = inks;
  levelRef.current = level;

  useEffect(() => {
    if (noticeRef.current) {
      feedbackRef.current = materialFeedback(noticeRef.current);
    }
  }, []);

  const copyText = useCallback((value, success) => {
    feedbackRef.current?.copy(value, success);
  }, []);

  const notifyText = useCallback(message => {
    feedbackRef.current?.notify(message);
  }, []);

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const mask = maskRef.current;
    const pixels = pixelsRef.current;
    const currentInks = inksRef.current;
    if (!canvas || !mask || !pixels || !currentInks) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const { width: w, height: h } = canvas;
    const colors = currentInks.map(c => c.rgb);
    const split = levelRef.current / 100;
    // 按型纸透光度分开纹样和底色，分染线两侧各用一组套色。
    for (let y = 0; y < h; y++) {
      const edge = (split * 1.52 - 0.26 + 0.25 * Math.sin(3.6 * y / h - 2.8)) * w;
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        const k = mask[i];
        const right = x > edge;
        const paper = right ? colors[1] : colors[0];
        const ink = colors.length === 2 ? colors[right ? 0 : 1] : (right && colors[3]) || colors[2];
        for (let c = 0; c < 3; c++) {
          pixels.data[i * 4 + c] = ink[c] + k * (paper[c] - ink[c]);
        }
      }
    }
    ctx.putImageData(pixels, 0, 0);
  }, []);

  const loadPattern = useCallback(async p => {
    const token = ++loadTokenRef.current;
    setStencil(p);
    maskRef.current = null;
    pixelsRef.current = null;
    setPatternState({ status: 'loading', id: p.id });

    let img;
    try {
      img = await window.AtlasMaterialLoading.image('assets/' + p.id + '.jpg');
    } catch {
      if (token !== loadTokenRef.current) return;
      setPatternState({ status: 'error', id: p.id });
      return;
    }
    if (token !== loadTokenRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const [x, y, w, h] = p.crop;
    const sw = Math.min(w * img.width, h * img.height * canvas.width / canvas.height);
    ctx.drawImage(
      img,
      x * img.width + (w * img.width - sw) / 2,
      y * img.height,
      sw,
      h * img.height,
      0,
      0,
      canvas.width,
      canvas.height,
    );
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const mask = new Float32Array(canvas.width * canvas.height);
    for (let i = 0; i < mask.length; i++) {
      const tone = pixels.data[i * 4 + 1];
      mask[i] = Math.max(0, Math.min(1, 0.5 + (tone - p.threshold) / 86));
    }
    pixelsRef.current = pixels;
    maskRef.current = mask;
    drawCanvas();
    setPatternState({ status: 'ready', id: p.id });
  }, [drawCanvas]);

  useEffect(() => {
    loadPattern(patterns[0]);
    return () => {
      loadTokenRef.current++;
      cancelAnimationFrame(frameRef.current);
    };
  }, [loadPattern]);

  useEffect(() => {
    cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(drawCanvas);
    return () => cancelAnimationFrame(frameRef.current);
  }, [inks, level, drawCanvas]);

  const results = useMemo(() => {
    const sizeNum = Number(size);
    const word = query.trim().toLowerCase();
    return allIds.filter(id => {
      const colors = groups.get(id);
      if (sizeNum && colors.length !== sizeNum) return false;
      if (!word) return true;
      if (/^\d{1,3}$/.test(word)) return id === Number(word);
      return colors.some(
        c => c.zh.includes(word) || c.name.toLowerCase().includes(word) || c.hex.toLowerCase().includes(word),
      );
    });
  }, [allIds, groups, size, query]);

  useEffect(() => {
    if (results.length > 0 && !results.includes(current)) {
      const nextId = results[0];
      setCurrent(nextId);
      setInks([...groups.get(nextId)]);
    }
  }, [results, current, groups]);

  const reveal = useCallback(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const chosen = grid.querySelector('[aria-pressed="true"]');
    if (!chosen) return;
    const top = chosen.getBoundingClientRect().top - grid.getBoundingClientRect().top;
    if (top < 3 || top + chosen.offsetHeight > grid.clientHeight) {
      grid.scrollTop += top - 6;
    }
  }, []);

  useEffect(() => {
    reveal();
  }, [current, results, reveal]);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(reveal);
    observer.observe(grid);
    return () => observer.disconnect();
  }, [reveal]);

  const selectCombo = useCallback((id, scrollToStage = false) => {
    setCurrent(id);
    setInks([...groups.get(id)]);
    if (scrollToStage && stageRef.current && stageRef.current.getBoundingClientRect().top < 0) {
      window.scrollTo(0, 0);
    }
  }, [groups]);

  const resultIndex = results.indexOf(current);
  const canPrev = resultIndex > 0;
  const canNext = resultIndex >= 0 && resultIndex < results.length - 1;

  const goPrev = () => {
    if (canPrev) selectCombo(results[resultIndex - 1]);
  };
  const goNext = () => {
    if (canNext) selectCombo(results[resultIndex + 1]);
  };

  const rotateInks = () => {
    setInks(prev => (prev.length > 1 ? [...prev.slice(1), prev[0]] : prev));
  };

  const resetProof = () => {
    setLevel(DEFAULT_LEVEL);
    setInks([...groups.get(current)]);
  };

  const copyGroupCss = () => {
    const css = inks.map((color, i) => '  --wada-' + (i + 1) + ': ' + color.hex + ';').join('\n');
    copyText(':root {\n' + css + '\n}', '已复制 № ' + number(current) + ' 的 CSS 变量');
  };

  const filterByColor = color => {
    setSize('0');
    setQuery(color.hex);
    setPickedColor(color);
    notifyText('已筛选含「' + color.zh + '」的 ' + color.combinations.length + ' 组搭配');
  };

  const handleQueryChange = value => {
    setQuery(value);
    if (pickedColor && value.trim().toLowerCase() !== pickedColor.hex.toLowerCase()) {
      setPickedColor(null);
    }
  };

  const clearFilters = () => {
    setSize('0');
    setQuery('');
    setPickedColor(null);
  };

  const handleScanOpenChange = nextOpen => {
    if (nextOpen) {
      setActiveSheet(findSheetFor(current));
      setScanError(false);
      setScanRetry(0);
    }
    setScanOpen(nextOpen);
  };

  const chooseSheet = sheet => {
    setActiveSheet(sheet);
    setScanError(false);
    setScanRetry(0);
  };

  const activeColor = useMemo(() => {
    const word = query.trim().toLowerCase();
    if (!word) return null;
    if (pickedColor && pickedColor.hex.toLowerCase() === word) return pickedColor;
    return colorsByHex.get(word) || null;
  }, [query, pickedColor, colorsByHex]);

  const hasFilters = size !== '0' || query.trim() !== '';
  const hasDirectScan = sheets.some(([, first]) => current >= first && current < first + 4);
  const kindLabel = kindLabels[inks.length] || '';

  const [sheetFile, sheetFirst, sheetVolume] = activeSheet;
  const [sheetPid, sheetPage] = sheetFile.split('-');
  const sheetTarget = sheetPositions[current - sheetFirst] ? current : sheetFirst;
  const sheetOrdinal = sheetTarget - (sheetVolume === 2 ? 0 : sheetVolume === 3 ? 120 : 240);

  return h(Fragment, null,
    h('div', { className: 'workspace' },
      h('header', { className: 'material-toolbar top-bar' },
        h('div', { className: 'combo-heading', 'aria-live': 'polite' },
          h('span', { className: 'combo-number' }, '№ ' + number(current)),
          h('span', { className: 'combo-total' }, '/ ' + allIds.length),
          h('span', { className: 'combo-sep', 'aria-hidden': 'true' }, '·'),
          h('span', { className: 'combo-kind' }, kindLabel),
        ),
        h('div', { className: 'material-actions top-actions' },
          h(Dialog, { open: scanOpen, onOpenChange: handleScanOpenChange },
            h(DialogTrigger, { asChild: true },
              h(Button, { variant: 'secondary', size: 'sm' },
                h(BookOpen),
                hasDirectScan ? '对照原书' : '原书选页',
              ),
            ),
            h(DialogContent, {
              title: '和田三造 ·《配色总鉴》原书影印',
              description: '日本国立国会图书馆公有领域藏本对开色票（1933–1934）',
              className: 'scan-dialog',
            },
              h('div', { className: 'scan-body' },
                h('div', { className: 'scan-frame' },
                  !scanError && h('img', {
                    key: sheetFile + '-' + scanRetry,
                    className: 'scan-img',
                    src: 'assets/' + sheetFile + '.jpg',
                    alt: '和田三造《配色总鉴》原书对开色票影印',
                    onError: () => setScanError(true),
                  }),
                  scanError && h('div', { className: 'scan-fallback', role: 'status' },
                    h('span', null, '原书影印暂时无法载入，请检查网络后重试。'),
                    h(Button, {
                      variant: 'secondary',
                      size: 'sm',
                      onClick: () => {
                        setScanError(false);
                        setScanRetry(n => n + 1);
                      },
                    }, '重新载入'),
                  ),
                ),
                h('div', { className: 'scan-pages', role: 'group', 'aria-label': '切换收录的原书对开影印' },
                  sheets.map(sheet => {
                    const isSelected = sheet[1] === sheetFirst;
                    return h(Button, {
                      key: sheet[0],
                      variant: isSelected ? 'primary' : 'secondary',
                      size: 'sm',
                      'aria-pressed': isSelected,
                      onClick: () => chooseSheet(sheet),
                    }, number(sheet[1]) + '–' + number(sheet[1] + 3));
                  }),
                ),
                h('div', { className: 'scan-meta' },
                  h('p', { className: 'scan-location' },
                    '数字版第 ' + number(sheetTarget) + ' 组，对应本页' + sheetPositions[sheetTarget - sheetFirst] + '格第 ' + sheetOrdinal + ' 号色票。',
                  ),
                  h('p', null,
                    '日本国立国会图书馆公有领域藏本 · ',
                    h('a', {
                      className: 'scan-archive-link',
                      href: 'https://dl.ndl.go.jp/pid/' + sheetPid + '/1/' + sheetPage,
                      target: '_blank',
                      rel: 'noopener',
                    },
                      '第 ' + sheetVolume + ' 辑 · 第 ' + sheetPage + ' 幅',
                      h(ArrowUpRight),
                    ),
                  ),
                  h('p', null, '原书对开按右上、右下、左上、左下排布四组；上方页码按数字版组合编号对应。右页试色所用的 19 世纪日本染色型纸另取自大都会艺术博物馆。'),
                ),
              ),
            ),
          ),
          h('div', { className: 'pager-group' },
            h(Button, {
              variant: 'secondary',
              size: 'sm',
              className: 'icon-btn',
              disabled: !canPrev,
              onClick: goPrev,
              'aria-label': '上一组',
              title: '上一组',
            }, h(ChevronLeft)),
            h(Button, {
              variant: 'secondary',
              size: 'sm',
              className: 'icon-btn',
              disabled: !canNext,
              onClick: goNext,
              'aria-label': '下一组',
              title: '下一组',
            }, h(ChevronRight)),
          ),
          h(Button, { variant: 'primary', size: 'sm', onClick: copyGroupCss },
            h(Copy),
            '复制整组 CSS',
          ),
        ),
      ),

      h('div', { className: 'book-stage', ref: stageRef },
        h('section', { className: 'book', 'aria-label': '色票与日本型纸试色' },
          h('div', { className: 'page palette' },
            h('div', { className: 'folio' },
              h('span', { id: 'kind' }, kindLabel),
              h('span', { id: 'index' }, '（ ' + number(current) + ' ）'),
            ),
            h('div', { id: 'swatches' },
              inks.map((color, idx) => h('button', {
                key: color.hex + '-' + idx,
                type: 'button',
                style: { background: color.hex },
                title: color.zh + ' · 复制 ' + color.hex,
                'aria-label': color.zh + ' · 复制 ' + color.hex,
                onClick: () => copyText(color.hex, '已复制 ' + color.hex),
              })),
            ),
            h('div', { id: 'inks' },
              inks.map((color, idx) => h('div', { className: 'row', key: color.hex + '-' + idx },
                h('button', {
                  type: 'button',
                  className: 'name',
                  title: '复制 ' + color.hex + ' · CMYK ' + color.cmyk.join(' / '),
                  onClick: () => copyText(color.hex, '已复制 ' + color.hex),
                },
                  h('strong', null, color.zh),
                  h('code', null, color.hex.toUpperCase()),
                  h('small', null, color.name),
                ),
                h('button', {
                  type: 'button',
                  className: 'related',
                  'aria-label': '查看含' + color.zh + '的组合',
                  onClick: () => filterByColor(color),
                }, '同色 ' + color.combinations.length + ' 组'),
              )),
            ),
            h('div', { className: 'foot' },
              h('span', null, '色名 · 色值'),
              h('span', { className: 'foot-hint' }, '点击色块或色名复制 HEX'),
            ),
          ),

          h('div', { className: 'page proof' },
            h('div', { className: 'folio' },
              h('span', null, '型纸试染'),
              patternState.status === 'ready' && h('a', {
                id: 'museum',
                href: 'https://www.metmuseum.org/art/collection/search/' + stencil.id,
                target: '_blank',
                rel: 'noopener',
              },
                '馆藏原件',
                h(ArrowUpRight),
              ),
            ),
            h('div', { className: 'plate' },
              h('canvas', {
                ref: canvasRef,
                width: 840,
                height: 960,
                role: 'img',
                'aria-label': stencil.name + '型纸纹样实时试染',
                hidden: patternState.status !== 'ready',
              }),
              patternState.status !== 'ready' && h('div', { className: 'progress' },
                h('span', { role: 'status' },
                  patternState.status === 'error'
                    ? '「' + stencil.name + '」型纸载入失败'
                    : '正在载入「' + stencil.name + '」型纸…',
                ),
                patternState.status === 'error' && h('button', {
                  type: 'button',
                  className: 'plate-retry',
                  onClick: () => loadPattern(stencil),
                }, '重新载入'),
              ),
            ),
            h('div', { id: 'motifs', className: 'foot', 'aria-label': '切换试染型纸' },
              patterns.map(p => h('button', {
                key: p.id,
                type: 'button',
                'aria-pressed': stencil.id === p.id,
                onClick: () => loadPattern(p),
              }, p.name)),
            ),
          ),
        ),
      ),

      h('section', { className: 'proof-controls', 'aria-label': '试染控制' },
        h('div', { className: 'slider-wrap' },
          h(Slider, {
            label: '分染位置',
            min: 0,
            max: 100,
            step: 1,
            value: level,
            onValueChange: setLevel,
            format: v => v + '%',
          }),
        ),
        h('div', { className: 'material-actions proof-actions' },
          h(Button, { variant: 'secondary', size: 'sm', onClick: rotateInks },
            h(RefreshCw),
            '轮换用色',
          ),
          h(Button, { variant: 'ghost', size: 'sm', onClick: resetProof },
            h(RotateCcw),
            '还原',
          ),
        ),
      ),

      h('section', { className: 'catalog-section', 'aria-label': '组合目录' },
        h('div', { className: 'catalog-tools' },
          h(SegmentedControl, {
            label: '按色数筛选',
            options: sizeOptions,
            value: size,
            onValueChange: setSize,
          }),
          h('div', { className: 'catalog-search' },
            h(SearchField, {
              id: 'query',
              label: '检索组合编号、中英文色名或 HEX',
              placeholder: '检索编号、中英文色名或 HEX',
              value: query,
              onValueChange: handleQueryChange,
            }),
          ),
          h('div', { className: 'catalog-status', 'aria-live': 'polite' },
            activeColor && h('span', { className: 'color-chip' },
              h('span', { className: 'color-chip-dot', style: { background: activeColor.hex } }),
              '同色：' + activeColor.zh,
            ),
            h('span', { className: 'catalog-count' }, '共 ' + results.length + ' 组'),
            hasFilters && h(Button, { variant: 'ghost', size: 'sm', onClick: clearFilters }, '重置筛选'),
          ),
        ),
        results.length > 0
          ? h('div', { id: 'grid', className: 'combo-grid', ref: gridRef },
              results.map(id => {
                const colors = groups.get(id);
                const isSelected = id === current;
                return h('button', {
                  key: id,
                  type: 'button',
                  className: 'combo-card',
                  'aria-pressed': isSelected,
                  title: '№ ' + number(id) + ' · ' + colors.map(c => c.zh + ' (' + c.name + ')').join(' · '),
                  onClick: () => selectCombo(id, true),
                },
                  h('span', { className: 'combo-strip', 'aria-hidden': 'true' },
                    colors.map((c, idx) => h('i', { key: c.hex + '-' + idx, style: { background: c.hex } })),
                  ),
                  h('span', { className: 'combo-meta' },
                    h('span', { className: 'combo-id' }, '№ ' + number(id)),
                    h('span', { className: 'combo-size' }, colors.length + ' 色'),
                  ),
                );
              }),
            )
          : h('div', { className: 'empty-state', role: 'status' },
              h('span', null, '未找到符合条件的配色组合，可换个编号或色名试试。'),
              h(Button, { variant: 'secondary', size: 'sm', onClick: clearFilters }, '重置筛选'),
            ),
      ),
    ),
    h('div', { id: 'notice', ref: noticeRef, role: 'status', 'aria-live': 'polite' }),
  );
}

async function init() {
  const response = await fetch('vendor/dictionary-of-colour-combinations@1.0.2/colors.json');
  if (!response.ok) throw Error(response.status);
  const raw = await response.json();
  const groups = new Map();
  const colorsByHex = new Map();

  for (const [index, color] of raw.entries()) {
    color.zh = names[index];
    const hexKey = color.hex.toLowerCase();
    if (!colorsByHex.has(hexKey)) colorsByHex.set(hexKey, color);
    for (const id of color.combinations) {
      if (!groups.has(id)) groups.set(id, []);
      groups.get(id).push(color);
    }
  }

  // 第三辑第 18 幅右上色票从左到右为苯绿、碧玉红、深靛蓝。
  const trio = groups.get(DEFAULT_ID);
  groups.set(DEFAULT_ID, [trio[1], trio[0], trio[2]]);

  const allIds = [...groups.keys()].sort((a, b) => a - b);
  createRoot(document.querySelector('main')).render(h(App, { groups, allIds, colorsByHex }));
}

window.AtlasMaterialLoading.run(init());
