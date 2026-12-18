import * as colors from '../vendor/radix-colors@3.0.0/index.mjs';
import {
  h, createRoot, useCallback, useEffect, useMemo, useRef, useState,
  Button, SegmentedControl, Slider,
  Check, Copy, Download, Moon, Sun
} from '../../../../site/runtime/material-shell.js';

const accentNames = 'tomato red ruby crimson pink plum purple violet iris indigo blue cyan teal jade green grass bronze gold brown orange amber yellow lime mint sky'.split(' ');
const grayNames = 'gray mauve slate sage olive sand'.split(' ');
const blackInk = new Set(['sky', 'mint', 'lime', 'yellow', 'amber']);

const roles = [
  ['页面底色', '用在大面积底层，给前景留出明度差。', 'article'],
  ['浅层背景', '图表的衬底与页面形成轻微分层。', '#chart'],
  ['控件底色', '切换周次按钮处于默认状态。', '#week'],
  ['悬停底色', '指针进入周次按钮时，底色与页面的明度差变大。', '#week'],
  ['按下底色', '按住周次按钮，观察它与普通柱条的关系。', '#week'],
  ['分隔线', '目标栏上方的细线只用于划分内容。', 'footer'],
  ['控件边框', '切换周次按钮用边框界定点击范围。', '#week'],
  ['悬停边框', '指针移入周次按钮，边缘变得更清晰。', '#week'],
  ['实心底色', '主按钮和选中的柱条共用强调色。', '#action'],
  ['实心悬停', '主按钮悬停时切换到相邻的实色。', '#action'],
  ['次要文字', '日期、星期和辅助说明使用低强调文字色。', '#note'],
  ['主要文字', '标题和阅读时长使用高强调文字色。', '#duration'],
];

const readings = [
  [27, 42, 32, 51, 62, 18, 49],
  [44, 17, 54, 24, 33, 39, 58],
];
const days = [...'一二三四五六日'];

const modeOptions = [
  { value: 'solid', label: '实色' },
  { value: 'alpha', label: '半透明' },
];
const solidScaleOptions = [
  { value: 'accent', label: '强调色阶' },
  { value: 'gray', label: '中性灰阶' },
];
const alphaScaleOptions = [
  { value: 'accent', label: '强调色阶' },
  { value: 'gray', label: '中性灰阶' },
  { value: 'black', label: '黑色遮罩' },
  { value: 'white', label: '白色高光' },
];
const spaceOptions = [
  { value: 'srgb', label: 'sRGB' },
  { value: 'p3', label: 'Display P3' },
];

const fromUrl = () => (new URLSearchParams(location.search).get('demo') === 'alpha' ? 'alpha' : 'solid');

function scaleValues(name, night, wide, transparent) {
  const overlay = name === 'black' || name === 'white';
  const key = name + (night && !overlay ? 'Dark' : '') + (wide ? 'P3' : '') + (transparent || overlay ? 'A' : '');
  return Object.values(colors[key]);
}

function buildRules(accent, gray, isAlpha, night, wide) {
  const lines = [];
  for (const name of [accent, gray, ...(isAlpha ? ['black', 'white'] : [])]) {
    const variants = isAlpha && (name === accent || name === gray) ? [false, true] : [isAlpha];
    for (const alpha of variants) {
      scaleValues(name, night, wide, alpha).forEach((value, i) => {
        lines.push('  --' + name + '-' + (alpha ? 'a' : '') + (i + 1) + ': ' + value + ';');
      });
    }
  }
  return (night ? '[data-theme="dark"]' : ':root') + ' {\n' + lines.join('\n') + '\n}\n';
}

function BookGlyph() {
  return h('svg', {
    width: 23,
    height: 23,
    viewBox: '0 0 24 24',
    'aria-hidden': true,
    fill: 'currentColor',
  }, h('path', { d: 'M2 3 11 6V22L2 19ZM22 3 13 6V22L22 19Z' }));
}

function App() {
  const [mode, setMode] = useState(fromUrl);
  const [theme, setTheme] = useState(() => window.AtlasEmbedTheme?.theme ?? 'light');
  const [accent, setAccent] = useState('indigo');
  const [gray, setGray] = useState('slate');
  const [scaleKind, setScaleKind] = useState('accent');
  const [space, setSpace] = useState('srgb');
  const [step, setStep] = useState(9);
  const [day, setDay] = useState(4);
  const [week, setWeek] = useState(0);
  const [goal, setGoal] = useState(30);
  const [editorOpen, setEditorOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState('');
  const [fallback, setFallback] = useState('');

  const modeRef = useRef(mode);
  const bridgeRef = useRef(null);
  const copyTimerRef = useRef(0);
  const fallbackRef = useRef(null);

  const selectMode = useCallback((next, notify = false) => {
    const normalized = next === 'alpha' ? 'alpha' : next === 'solid' ? 'solid' : null;
    if (!normalized) return false;
    modeRef.current = normalized;
    setMode(normalized);
    if (normalized === 'solid') {
      setScaleKind(prev => (prev === 'black' || prev === 'white' ? 'accent' : prev));
    }
    if (notify) bridgeRef.current?.changed();
    return true;
  }, []);

  useEffect(() => {
    if (!window.AtlasEmbedTheme) return;
    setTheme(window.AtlasEmbedTheme.theme);
    return window.AtlasEmbedTheme.subscribe(next => setTheme(next));
  }, []);

  useEffect(() => {
    bridgeRef.current = window.AtlasEmbedDemo?.connect({
      read: () => modeRef.current,
      select: target => selectMode(target?.query?.demo ?? target?.id, false),
    }) ?? null;
    const onPop = () => selectMode(fromUrl(), false);
    addEventListener('popstate', onPop);
    return () => {
      removeEventListener('popstate', onPop);
      bridgeRef.current?.dispose();
    };
  }, [selectMode]);

  useEffect(() => () => clearTimeout(copyTimerRef.current), []);

  const isAlpha = mode === 'alpha';
  const isDark = theme === 'dark';
  const isP3 = space === 'p3';
  const effectiveScale = !isAlpha && (scaleKind === 'black' || scaleKind === 'white') ? 'accent' : scaleKind;
  const selectedName = effectiveScale === 'accent'
    ? accent
    : effectiveScale === 'gray'
      ? gray
      : effectiveScale;
  const isOverlay = selectedName === 'black' || selectedName === 'white';
  const useGrayOnStage = effectiveScale === 'gray';

  const stageStyle = useMemo(() => {
    const vars = {};
    scaleValues(useGrayOnStage ? gray : accent, isDark, isP3, isAlpha).forEach((value, i) => {
      vars['--a' + (i + 1)] = value;
    });
    scaleValues(gray, isDark, isP3, false).forEach((value, i) => {
      vars['--n' + (i + 1)] = value;
    });
    vars['--on'] = blackInk.has(accent) && !useGrayOnStage ? '#111' : '#fff';
    return vars;
  }, [accent, gray, isAlpha, isDark, isP3, useGrayOnStage]);

  const stepValues = useMemo(
    () => scaleValues(selectedName, isDark, isP3, isAlpha),
    [selectedName, isDark, isP3, isAlpha],
  );
  const currentValue = stepValues[step - 1];
  const [roleTitle, roleHint, hitTarget] = roles[step - 1];

  useEffect(() => {
    clearTimeout(copyTimerRef.current);
    setCopied(false);
    setFallback('');
    setStatus('');
  }, [currentValue, selectedName, step, isAlpha]);

  useEffect(() => {
    if (fallback && fallbackRef.current) {
      fallbackRef.current.focus();
      fallbackRef.current.select();
    }
  }, [fallback]);

  const minutes = readings[week];
  const metDays = minutes.filter(m => m >= goal).length;
  const hit = selector => (!isOverlay && hitTarget === selector ? '' : undefined);

  async function copyValue() {
    clearTimeout(copyTimerRef.current);
    try {
      await navigator.clipboard.writeText(currentValue);
      setFallback('');
      setCopied(true);
      setStatus('已复制 ' + currentValue);
      copyTimerRef.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
      setFallback(currentValue);
      setStatus('剪贴板不可用，请手动复制下方色值');
    }
  }

  function exportCss() {
    const both = wide => buildRules(accent, gray, isAlpha, false, wide) + buildRules(accent, gray, isAlpha, true, wide);
    let css = both(false);
    if (isP3) css += '@supports (color: color(display-p3 1 1 1)) {\n' + both(true) + '}\n';
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([css], { type: 'text/css' }));
    link.download = 'radix-' + accent + '-' + gray + '.css';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  return h('div', { className: 'studio' },
    h('header', { className: 'material-toolbar' },
      h(SegmentedControl, {
        label: '色彩模式',
        options: modeOptions,
        value: mode,
        onValueChange: next => selectMode(next, true),
      }),
      h('div', { className: 'material-actions' },
        h(Button, {
          id: 'theme',
          variant: 'secondary',
          size: 'sm',
          onClick: () => window.AtlasEmbedTheme?.setManual(isDark ? 'light' : 'dark'),
        }, isDark ? h(Sun) : h(Moon), isDark ? '切至浅色' : '切至深色'),
        h(Button, {
          id: 'export',
          variant: 'primary',
          size: 'sm',
          onClick: exportCss,
        }, h(Download), '导出 CSS'),
      ),
    ),

    h('div', { className: 'columns' },
      h('section', { className: 'canvas', 'aria-label': '阅读周报试色', style: stageStyle },
        h('article', {
          className: 'report-card',
          'data-step': isOverlay ? undefined : String(step),
          'data-hit': hit('article'),
        },
          h('div', { className: 'report-head' },
            h(BookGlyph),
            h('strong', null, '阅读周报'),
            h('button', {
              id: 'week',
              type: 'button',
              'data-hit': hit('#week'),
              onClick: () => setWeek(w => 1 - w),
            }, week ? '返回本周' : '查看上周'),
          ),
          h('div', { className: 'headline' },
            h('span', { id: 'duration', 'data-hit': hit('#duration') }, minutes[day] + ' 分钟'),
            h('span', { id: 'note', 'data-hit': hit('#note') },
              (week ? '上周' : '周') + days[day] + ' · ' + (minutes[day] >= goal ? '已达标' : '未达标')),
          ),
          h('div', { id: 'chart', 'data-hit': hit('#chart') },
            days.map((d, i) => h('button', {
              key: d,
              type: 'button',
              'aria-pressed': day === i,
              'aria-label': '周' + d + '，' + minutes[i] + ' 分钟',
              onClick: () => setDay(i),
            },
              h('i', { style: { height: (minutes[i] / 70 * 77) + '%' } }),
              '周' + d,
            )),
          ),
          h('footer', { 'data-hit': hit('footer') },
            h('span', { id: 'goal' }, '达标 ' + metDays + ' 天 · 每日 ' + goal + ' 分钟'),
            h('button', {
              id: 'action',
              type: 'button',
              'aria-expanded': editorOpen,
              'data-hit': hit('#action'),
              onClick: () => setEditorOpen(open => !open),
            }, editorOpen ? '确定' : '设置目标'),
          ),
          editorOpen && h('div', { id: 'editor' },
            h(Slider, {
              label: '每日目标',
              min: 10,
              max: 70,
              step: 5,
              value: goal,
              onValueChange: setGoal,
              format: n => n + ' 分钟',
            }),
          ),
        ),
      ),

      h('section', { className: 'picker', 'aria-label': '色板选择' },
        h('div', { className: 'picker-group' },
          h('div', { className: 'picker-head' },
            h('strong', null, '强调色'),
            h('code', { id: 'name' }, accent),
          ),
          h('div', { id: 'accents', className: 'dots', role: 'group', 'aria-label': '强调色列表' },
            accentNames.map(name => h('button', {
              key: name,
              type: 'button',
              title: name,
              'aria-label': name,
              'aria-pressed': accent === name,
              onClick: () => {
                setAccent(name);
                setScaleKind('accent');
              },
            }, h('i', { style: { background: scaleValues(name, isDark, isP3, false)[8] } }))),
          ),
        ),
        h('div', { className: 'picker-group' },
          h('div', { className: 'picker-head' },
            h('strong', null, '中性灰'),
            h('code', { id: 'neutral' }, gray),
          ),
          h('div', { id: 'grays', className: 'dots', role: 'group', 'aria-label': '中性灰列表' },
            grayNames.map(name => h('button', {
              key: name,
              type: 'button',
              title: name,
              'aria-label': name,
              'aria-pressed': gray === name,
              onClick: () => {
                setGray(name);
                setScaleKind(prev => (prev === 'black' || prev === 'white' ? 'accent' : prev));
              },
            }, h('i', { style: { background: scaleValues(name, isDark, isP3, false)[8] } }))),
          ),
        ),
      ),
    ),

    h('section', { className: 'scale-panel', 'aria-label': '12 阶色阶检查' },
      h('div', { className: 'material-toolbar scale-toolbar' },
        h(SegmentedControl, {
          label: '查看色阶',
          options: isAlpha ? alphaScaleOptions : solidScaleOptions,
          value: effectiveScale,
          onValueChange: setScaleKind,
        }),
        h(SegmentedControl, {
          label: '色彩空间',
          options: spaceOptions,
          value: space,
          onValueChange: setSpace,
        }),
      ),

      h('div', { id: 'steps', role: 'group', 'aria-label': '1 至 12 阶色块' },
        stepValues.map((value, i) => h('button', {
          key: i + 1,
          type: 'button',
          title: selectedName + ' ' + (i + 1) + ' · ' + value,
          'aria-pressed': step === i + 1,
          style: { '--chip': value },
          onClick: () => setStep(i + 1),
        }, h('i'), i + 1)),
      ),

      h('div', { className: 'detail' },
        h('div', { className: 'detail-info' },
          h('strong', { id: 'role' },
            selectedName + '-' + (isAlpha || isOverlay ? 'a' : '') + step + ' · ' + (isOverlay ? '叠加层' : roleTitle)),
          h('p', { id: 'hint' },
            isOverlay ? '黑白半透明色用于遮罩或高光，棋盘格展示透底程度。' : roleHint),
        ),
        h('div', { className: 'detail-copy' },
          h('code', { className: 'swatch-value' }, currentValue),
          h(Button, {
            id: 'copy',
            variant: 'secondary',
            size: 'sm',
            onClick: copyValue,
          }, copied ? h(Check) : h(Copy), copied ? '已复制' : '复制'),
        ),
      ),

      fallback && h('textarea', {
        ref: fallbackRef,
        className: 'fallback-copy',
        'aria-label': '手动复制色值',
        readOnly: true,
        value: fallback,
        onFocus: e => e.target.select(),
      }),

      h('p', { className: 'status', role: 'status' }, status),
    ),
  );
}

createRoot(document.querySelector('main')).render(h(App));
