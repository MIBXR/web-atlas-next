import {
  h, Fragment, useEffect, useRef, useState, Button, Checkbox, Select, Slider, SegmentedControl,
  ColorPicker, Dialog, DialogContent, Copy, Download, RotateCcw, Shuffle, BookOpen,
  ChevronLeft, ChevronRight, Pause, Play, ZoomIn,
} from '../../../../site/runtime/material-shell.js';
import { stylePrompt } from './style-prompt.js';
import { attachGradient, isGlass } from './renderer.js';
import { cardLook, defaultPreset } from './presets.js';

const icon = component => h(component, { 'aria-hidden': true });
const pick = list => list[Math.floor(Math.random() * list.length)];
const labels = ['线性', '径向', '网格', '丝带'];
const family = id => isGlass(id) ? 'glass' : 'texture';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function saveBlob(blob, name) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function Stage({ programs, look, change, engine, onFailure, onReady }) {
  const canvas = useRef(null);
  const drag = useRef(null);
  useEffect(() => {
    const painter = attachGradient(canvas.current, programs, look, onFailure, onReady);
    if (!painter) {
      onFailure();
      return;
    }
    engine.current = painter;
    return () => {
      painter.dispose();
      engine.current = null;
    };
  }, []);

  useEffect(() => { engine.current?.update(look); }, [look]);
  function start(event) {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, ox: look.x, oy: look.y };
  }
  function move(event) {
    if (!drag.current) return;
    const { x, y, ox, oy } = drag.current;
    const clamp = (n, limit) => Math.min(limit, Math.max(-limit, n));
    const height = event.currentTarget.clientHeight;
    change({ x: clamp(ox + (event.clientX - x) / height, 1.2), y: clamp(oy + (event.clientY - y) / height, .7) });
  }
  return h('canvas', {
    ref: canvas, role: 'img', 'aria-label': '实时渐变，可拖动构图',
    onPointerDown: start, onPointerMove: move, onLostPointerCapture: () => { drag.current = null; },
  });
}

function PalettePanel({ palettes, look, change, feedback }) {
  const choose = preset => change({ preset, colors: palettes.find(item => item.value === preset).colors });
  function copyCSS(items) {
    const variables = items.flatMap(({ value, colors }) => {
      const prefix = isGlass(value) ? 'glass-' + value : 'gradient';
      return colors.map((color, i) => '  --' + prefix + '-' + (i + 1) + ': ' + color + ';');
    });
    feedback.copy(':root {\n' + variables.join('\n') + '\n}', '已复制 ' + variables.length + ' 个 CSS 变量');
  }
  return h(Fragment, null,
    h(Select, {
      label: '预设色板', value: look.preset, options: palettes, placeholder: '自选色',
      onValueChange: choose,
    }),
    h('div', { className: 'pickers' }, look.colors.map((color, i) =>
      h(ColorPicker, {
        key: i, label: '颜色 ' + (i + 1), value: color,
        onValueChange: hex => change({ preset: '', colors: look.colors.with(i, hex.slice(0, 7).toUpperCase()) }),
      }))),
    h(Button, { variant: 'secondary', size: 'sm', onClick: () => copyCSS([{ value: look.preset, colors: look.colors }]) }, icon(Copy), '复制 CSS 变量'),
    h(Button, { variant: 'ghost', size: 'sm', onClick: () => copyCSS(palettes.filter(item => isGlass(item.value))) }, icon(Copy), '复制十组玻璃色板'));
}

function SurfacePanel({ groups, look, change, tune, selectPreset, mix, setMix }) {
  const group = family(look.surface);
  function select(id) {
    if (mix) change({ surface: id });
    else selectPreset(id);
  }
  return h(Fragment, null,
    h(SegmentedControl, {
      label: '表面分组', options: [{ value: 'texture', label: '纹理' }, { value: 'glass', label: '玻璃' }],
      value: group, onValueChange: value => select(defaultPreset[value]),
    }),
    h(Checkbox, { label: '只换表面，保留其他参数', checked: mix, onCheckedChange: setMix }),
    h('div', { className: 'surface-grid' }, groups[group].map((item, index) =>
      h(Button, {
        key: item.id, size: 'sm', 'aria-pressed': look.surface === item.id,
        variant: look.surface === item.id ? 'primary' : 'secondary', title: item.name,
        onClick: () => select(item.id),
      }, h('i', { className: 'sample' }, h('img', { alt: '', src: 'assets/' + group + '-preview.jpg',
        style: { objectPosition: (index * 100 / (groups[group].length - 1)) + '% center' } })), item.zh))),
    look.surface !== 'clean' && tune('texture', '纹理尺度', .5, 3),
    group === 'glass' && tune('strength', '折射强度', 0, 2));
}

export function Studio({ groups, selected, look, setLook, generation, enter, active, programs, prompts, palettes, feedback }) {
  const [tab, setTab] = useState('surface');
  const [dialog, setDialog] = useState('');
  const [state, setState] = useState('pending');
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const [compare, setCompare] = useState(false);
  const [mix, setMix] = useState(false);
  const [motionEnabled, setMotionEnabled] = useState(() => !reducedMotion.matches);
  const live = motionEnabled ? look : { ...look, speed: 0 };
  const engine = useRef(null);
  const speed = useRef(look.speed);
  const origin = family(selected.id);
  const current = family(look.surface);
  const work = groups[current].find(item => item.id === look.surface);
  const index = groups[origin].indexOf(selected);
  const code = selected.time ?? String(index + 1).padStart(2, '0');
  const title = code + ' · ' + selected.name;
  const promptTitle = current === 'glass' ? '本库玻璃提示词' : 'Sujin 原版提示词';
  const change = patch => setLook(value => ({ ...value, ...patch }));
  function selectPreset(id) {
    enter('studio', id);
    if (look.speed === 0) change({ speed: 0 });
  }
  const step = delta => {
    const list = groups[origin];
    selectPreset(list[(index + delta + list.length) % list.length].id);
  };
  useEffect(() => {
    const sync = () => setMotionEnabled(!reducedMotion.matches);
    reducedMotion.addEventListener('change', sync);
    return () => reducedMotion.removeEventListener('change', sync);
  }, []);
  useEffect(() => {
    engine.current?.update(live, true);
    speed.current = look.speed || cardLook(selected, palettes).speed;
    setMix(false);
    setTab('surface');
  }, [generation]);
  useEffect(() => {
    if (!active) setDialog('');
  }, [active]);
  function shuffle() {
    const palette = pick(palettes.filter(item => item.value !== look.preset));
    const between = (min, max) => Math.round(20 * (min + Math.random() * (max - min))) / 20;
    change({
      colors: palette.colors, preset: palette.value, shape: Math.floor(Math.random() * 4),
      surface: pick(groups[current].filter(item => item.id !== look.surface)).id,
      size: between(.8,1.6), texture: between(.7,1.8), strength: between(.65,1.4), x: 0, y: 0,
    });
  }
  function save() {
    if (!engine.current) return;
    setSaving(true);
    engine.current.exportPNG(blob => {
      setSaving(false);
      if (blob) saveBlob(blob, 'gradient-' + look.surface + '.png');
      else feedback.notify('未能保存图片，请重试');
    });
  }
  async function downloadOriginal() {
    const result = await fetch(selected.image);
    if (!result.ok) throw new Error(selected.image);
    saveBlob(await result.blob(), selected.image.split('/').pop());
  }
  function tune(key, label, min, max) {
    return h(Slider, { label, min, max, step: .05, value: look[key], format: n => n.toFixed(2) + '×',
      onValueChange: value => change({ [key]: value }) });
  }
  function setSpeed(value) {
    if (value > 0) {
      setMotionEnabled(true);
      speed.current = value;
    }
    change({ speed: value });
  }
  return h(Fragment, null,
    h('header', { className: 'material-toolbar studio-title' },
      h('div', { className: 'material-actions' },
        h(Button, { size: 'sm', variant: 'secondary', 'aria-label': '上一款', onClick: () => step(-1) }, icon(ChevronLeft)),
        h('strong', null, title),
        h(Button, { size: 'sm', variant: 'secondary', 'aria-label': '下一款', onClick: () => step(1) }, icon(ChevronRight))),
      h('div', { className: 'material-actions' },
        h(Button, { variant: 'ghost', size: 'sm', onClick: () => setDialog('original') }, icon(ZoomIn), '原图'),
        h(Button, { variant: 'secondary', size: 'sm', onClick: () => enter(origin) }, '返回总览'))),
    h('div', { className: 'studio' },
      h('section', { className: 'visual' },
        h('div', { className: 'canvas-frame' + (compare ? ' compare' : '') },
          compare && h('figure', { className: 'pane' },
            h('figcaption', null, '原图'),
            h('img', { alt: selected.zh + ' 原图主体', src: selected.image })),
          h('figure', { className: 'pane' },
            compare && h('figcaption', null, '实时渲染'),
            h(Stage, { key: attempt, look: live, change, engine, programs,
              onFailure: () => setState('failed'), onReady: () => setState('ready') })),
          state === 'pending' && h('span', { className: 'waiting', role: 'status' }, '正在绘制渐变…'),
          state === 'failed' && h('div', { className: 'webgl-fallback' },
            h('p', { role: 'alert' }, '无法绘制 WebGL2 渐变，仍可查看原图和提示词。'),
            h(Button, { size: 'sm', variant: 'secondary', onClick: () => { setState('pending'); setAttempt(attempt + 1); } }, '重试'))),
        h('div', { className: 'motion-controls' },
          h(Button, { size: 'sm', variant: 'secondary', 'aria-label': live.speed ? '暂停' : '播放',
            title: live.speed ? '暂停' : '播放', onClick: () => setSpeed(live.speed ? 0 : speed.current || 1) }, icon(live.speed ? Pause : Play)),
          h(Slider, { label: '流动速度', value: live.speed, min: 0, max: 2.5, step: .05, format: n => n.toFixed(2) + '×', onValueChange: setSpeed })),
        h('div', { className: 'material-actions transport' },
          h(Button, { size: 'sm', variant: compare ? 'primary' : 'secondary', 'aria-pressed': compare, onClick: () => setCompare(!compare) }, '并排对照'),
          h(Button, { size: 'sm', variant: 'ghost', onClick: shuffle }, icon(Shuffle), '随机'),
          h(Button, { size: 'sm', variant: 'ghost', onClick: () => selectPreset(selected.id) }, icon(RotateCcw), '重置'),
          h(Button, { size: 'sm', disabled: state !== 'ready', loading: saving, onClick: save }, icon(Download), '保存 PNG'))),
      h('div', { className: 'settings' },
        h(SegmentedControl, {
          label: '调整渐变', value: tab, onValueChange: setTab,
          options: [{ value: 'color', label: '配色' }, { value: 'shape', label: '形状' }, { value: 'surface', label: '表面' }],
        }),
        tab === 'color' && h(PalettePanel, { look, change, palettes, feedback }),
        tab === 'shape' && h(Fragment, null,
          h('div', { className: 'shape-grid' }, labels.map((label, shape) =>
            h(Button, { key: shape, size: 'sm', 'aria-pressed': look.shape === shape,
              variant: look.shape === shape ? 'primary' : 'secondary', onClick: () => change({ shape, x: 0, y: 0 }) }, label))),
          tune('size', '尺寸', .5, 2.5)),
        tab === 'surface' && h(SurfacePanel, { groups, look, change, tune, selectPreset, mix, setMix }))),
    h('div', { className: 'material-actions exports' },
      h(Button, { size: 'sm', variant: 'ghost', onClick: () => setDialog(current) }, icon(BookOpen), '阅读提示词'),
      h(Button, { size: 'sm', variant: 'secondary',
        onClick: () => feedback.copy(prompts[current], '已复制' + promptTitle) }, icon(Copy), current === 'glass' ? '复制玻璃提示词' : '复制原版提示词'),
      h(Button, { size: 'sm', onClick: () => feedback.copy(stylePrompt(live, prompts[current], work), '已复制当前样式') }, icon(Copy), '复制当前样式')),
    h('p', { className: 'observation' }, h('strong', null, '原作观察 · ' + work.name), '　', work.observation),
    h(Dialog, { open: dialog === 'original', onOpenChange: open => !open && setDialog('') },
      h(DialogContent, { title: title + ' · 原图', className: 'original-dialog' },
        h('div', { className: 'original' },
          h('img', { src: selected.image, alt: selected.zh, width: 744, height: 4096 }),
          h('div', null,
            h('p', null, selected.observation),
            h(Button, { size: 'sm', variant: 'secondary', onClick: () => downloadOriginal().catch(() => feedback.notify('下载失败，请重试')) },
              icon(Download), '下载原图'))))),
    h(Dialog, { open: dialog === 'texture' || dialog === 'glass', onOpenChange: open => !open && setDialog('') },
      h(DialogContent, { title: '提示词', className: 'prompt-dialog' },
        h(SegmentedControl, { label: '提示词来源', value: dialog, onValueChange: setDialog,
          options: [{ value: 'texture', label: 'Sujin 原版提示词' }, { value: 'glass', label: '本库玻璃提示词' }] }),
        h('pre', null, prompts[dialog]),
        h(Button, { size: 'sm', onClick: () => feedback.copy(prompts[dialog], '已复制提示词') }, icon(Copy), '复制全文'))));
}
