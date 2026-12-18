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
  ['应用底色', '承担卡片与页面主背景，为全部前景留出干净的明度起点。', 'article'],
  ['次级背景', '用于图表底槽与轻分层面板，与主背景形成柔和区分。', '#chart'],
  ['控件默认底色', '周次切换按钮的静息态底色，柔和承托可点击区域。', '#week'],
  ['控件悬停底色', '指针移入周次按钮时的反馈态，已在此处锁定预览。', '#week'],
  ['控件按下底色', '周次按钮按下态底色，同时也用作普通柱条的静态填充。', '#week'],
  ['柔和分隔线', '卡片外框与目标栏上方细线，仅作非交互结构划分。', 'footer'],
  ['控件默认边框', '勾勒周次按钮的静息边界，明确交互控件的点击范围。', '#week'],
  ['悬停与焦点边框', '指针悬停或获得焦点时加深边界对比，已在此处锁定预览。', '#week'],
  ['实心强调底色', '全阶彩度最纯的锚点，用于主操作按钮与当前选中柱条。', '#action'],
  ['实心悬停底色', '主操作按钮悬停态底色，明度微调并保持可读性，已锁定预览。', '#action'],
  ['次要辅助文字', '承载星期标签、达标状态与辅助说明，确保柔和且可读。', '#note'],
  ['高对比主文字', '用于周报标题与核心阅读时长数字，建立最高阅读权重。', '#duration'],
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
      setStatus('已复制色值 ' + currentValue);
      copyTimerRef.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
      setFallback(currentValue);
      setStatus('当前环境无法自动写入剪贴板，请从下方文本框手动复制');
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
    setStatus('已导出 ' + accent + ' / ' + gray + ' 深浅主题 CSS' + (isP3 ? '（含 Display P3 覆盖）' : ''));
  }

  return h('div', { className: 'studio' },
    h('header', { className: 'material-toolbar' },
      h(SegmentedControl, {
        label: '色阶模式',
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
      h('section', { className: 'canvas', 'aria-label': '阅读周报试色舞台', style: stageStyle },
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
              'aria-label': (week ? '上周' : '本周') + days[i] + '阅读 ' + minutes[i] + ' 分钟',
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
            }, editorOpen ? '完成' : '设置目标'),
          ),
          editorOpen && h('div', { id: 'editor' },
            h(Slider, {
              label: '每日阅读目标',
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

      h('section', { className: 'picker', 'aria-label': '强调色与中性灰选择' },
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
              'aria-label': '强调色 ' + name,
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
              'aria-label': '中性灰 ' + name,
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
          label: '检查色阶',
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

      h('div', { id: 'steps', role: 'group', 'aria-label': '1 至 12 阶语义色块' },
        stepValues.map((value, i) => h('button', {
          key: i + 1,
          type: 'button',
          title: selectedName + ' 第 ' + (i + 1) + ' 阶 · ' + value,
          'aria-pressed': step === i + 1,
          style: { '--chip': value },
          onClick: () => setStep(i + 1),
        }, h('i'), i + 1)),
      ),

      h('div', { className: 'detail' },
        h('div', { className: 'detail-info' },
          h('strong', { id: 'role' },
            selectedName + '-' + (isAlpha || isOverlay ? 'a' : '') + step + ' · ' + (isOverlay ? (selectedName === 'black' ? '黑色遮罩阶' : '白色高光阶') : roleTitle)),
          h('p', { id: 'hint' },
            isOverlay
              ? '黑白半透明色阶不受深浅主题翻转，专用于模态遮罩与表面高光，棋盘格直观呈现透底程度。'
              : roleHint),
        ),
        h('div', { className: 'detail-copy' },
          h('code', { className: 'swatch-value' }, currentValue),
          h(Button, {
            id: 'copy',
            variant: 'secondary',
            size: 'sm',
            onClick: copyValue,
          }, copied ? h(Check) : h(Copy), copied ? '已复制' : '复制色值'),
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
