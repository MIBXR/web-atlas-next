import {
  h, Fragment, useEffect, useRef, useState, Button, Select, Slider, SegmentedControl,
  ColorPicker, Dialog, DialogContent, Copy, Download, RotateCcw, Shuffle, BookOpen,
} from '../../../../site/runtime/material-shell.js';
import { loadFile, saveBlob } from '../../../../site/runtime/gradient-gallery.js';
import { palettes } from './palettes.js';
import { shapes, stylePrompt } from './style-prompt.js';
import { attachGradient, surfaces } from './renderer.js';

const names = ['单色', '邻近色', '互补色', '点缀色'];
const presets = palettes.flatMap(({ lists }, i) =>
  lists.map((colors, j) => ({ value: String(i * 3 + j), label: names[i] + ' · ' + (j + 1), colors })));
const initial = {
  preset: '6', colors: presets[6].colors, shape: 3, surface: 'smoke',
  size: 1, speed: 1, texture: 1, x: 0, y: 0,
};
const pick = list => list[Math.floor(Math.random() * list.length)];
const icon = component => h(component, { 'aria-hidden': true });
const read = path => loadFile(path).then(response => response.text());

function Stage({ look, update, engine, failure, onFailure }) {
  const canvas = useRef(null);
  const drag = useRef(null);
  const active = useRef(look);
  active.current = look;
  useEffect(() => {
    let disposed = false;
    read('assets/gradient.frag').then(source => {
      if (disposed) return;
      engine.current = attachGradient(canvas.current, source, active.current, onFailure);
      if (!engine.current) onFailure();
    }).catch(() => { if (!disposed) onFailure(); });
    return () => {
      disposed = true;
      engine.current?.dispose();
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
    update({ x: clamp(ox + (event.clientX - x) / height, 1.2), y: clamp(oy + (event.clientY - y) / height, .7) });
  }
  return h('div', { className: 'canvas-frame' },
    h('canvas', {
      ref: canvas, role: 'img', 'aria-label': '实时渐变，可拖动构图',
      onPointerDown: start, onPointerMove: move,
      onLostPointerCapture: () => { drag.current = null; },
    }),
    failure);
}

export function Studio({ works, feedback, memory, choose }) {
  const [look, setLook] = useState(() => ({ ...initial, ...memory.current }));
  const [tab, setTab] = useState('surface');
  const [prompt, setPrompt] = useState('');
  const [dialog, setDialog] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const engine = useRef(null);
  const work = works.find(item => item.id === look.surface);
  useEffect(() => {
    read('assets/gradient-cheat-sheet.txt').then(setPrompt).catch(() => setPrompt(null));
  }, []);

  function update(patch) {
    const next = { ...look, ...patch };
    memory.current = next;
    setLook(next);
  }
  function shuffle() {
    const palette = pick(presets.filter(item => item.value !== look.preset));
    const between = (min, max) => Math.round(20 * (min + Math.random() * (max - min))) / 20;
    update({
      colors: palette.colors, preset: palette.value, shape: Math.floor(Math.random() * 4),
      surface: pick(surfaces.filter(item => item !== look.surface)),
      size: between(.8, 1.6), texture: between(.7, 1.8), x: 0, y: 0,
    });
  }
  function save() {
    if (!engine.current) return;
    setSaving(true);
    engine.current.exportPNG(blob => {
      setSaving(false);
      if (blob) saveBlob(blob, 'gradient-' + shapes[look.shape] + '-' + look.surface + '.png');
      else feedback.notify('未能保存图片，请重试');
    });
  }
  function tune(key, label, min, max) {
    return h(Slider, {
      label, min, max, step: .05, value: look[key], format: n => n.toFixed(2) + '×',
      onValueChange: value => update({ [key]: value }),
    });
  }
  const fallback = failed && h('div', { className: 'webgl-fallback' },
    h('p', { role: 'alert' }, '无法绘制 WebGL2 渐变，仍可查看原图和提示词。'),
    h(Button, { size: 'sm', variant: 'secondary', onClick: () => { setFailed(false); setAttempt(attempt + 1); } }, '重试'));

  return h(Fragment, null,
    h('div', { className: 'studio' },
      h(Stage, { key: attempt, look, update, engine, failure: fallback, onFailure: () => setFailed(true) }),
      h('div', { className: 'settings' },
        h(SegmentedControl, {
          label: '调整渐变', value: tab, onValueChange: setTab,
          options: [{ value: 'color', label: '配色' }, { value: 'shape', label: '形状' }, { value: 'surface', label: '表面' }],
        }),
        tab === 'color' && h(Fragment, null,
          h(Select, {
            label: '预设色板', value: look.preset, options: presets, placeholder: '自选色',
            onValueChange: preset => update({ preset, colors: presets[Number(preset)].colors }),
          }),
          h('div', { className: 'pickers' }, look.colors.map((color, i) =>
            h(ColorPicker, {
              key: i, label: i ? '颜色 ' + (i + 1) : '底色', value: color,
              onValueChange: hex => update({ preset: '', colors: look.colors.with(i, hex.slice(0, 7).toUpperCase()) }),
            })))),
        tab === 'shape' && h(Fragment, null,
          h('div', { className: 'shape-grid' }, ['线性', '径向', '网格', '丝带'].map((label, shape) =>
            h(Button, { key: shape, size: 'sm', 'aria-pressed': look.shape === shape,
              variant: look.shape === shape ? 'primary' : 'secondary', onClick: () => update({ shape, x: 0, y: 0 }) }, label))),
          tune('size', '尺寸', .5, 2.5), tune('speed', '速度', 0, 2.5)),
        tab === 'surface' && h(Fragment, null,
          h('div', { className: 'surface-grid' }, works.map(item => h(Button, {
            key: item.id, size: 'sm', 'aria-pressed': look.surface === item.id,
            variant: look.surface === item.id ? 'primary' : 'secondary',
            title: item.name, onClick: () => update({ surface: item.id }),
          }, h('img', { alt: '', src: item.image, width: 22, height: 22 }), item.zh))),
          look.surface !== 'clean' && tune('texture', '纹理尺度', .5, 3)),
        h('div', { className: 'material-actions' },
          h(Button, { size: 'sm', variant: 'secondary', onClick: shuffle }, icon(Shuffle), '随机'),
          h(Button, { size: 'sm', variant: 'ghost', onClick: () => update(initial) }, icon(RotateCcw), '重置'),
          h(Button, { size: 'sm', variant: 'ghost', onClick: () => choose(look.surface) }, '对照原图')))),
    h('div', { className: 'material-actions exports' },
      h(Button, { size: 'sm', variant: 'secondary', disabled: failed, loading: saving, onClick: save }, icon(Download), '保存 PNG'),
      h(Button, { size: 'sm', variant: 'ghost', disabled: !prompt, onClick: () => setDialog(true) }, icon(BookOpen), '阅读原文'),
      h(Button, { size: 'sm', variant: 'secondary', disabled: !prompt,
        onClick: () => feedback.copy(prompt, '已复制作者的通用提示词') }, icon(Copy), '复制原版提示词'),
      h(Button, { size: 'sm', disabled: !prompt,
        onClick: () => feedback.copy(stylePrompt(look, prompt), '已复制当前样式与通用说明') }, icon(Copy), '复制当前样式')),
    prompt === null && h('p', { role: 'alert' }, '提示词读取失败。', h('a', { href: 'assets/gradient-cheat-sheet.txt' }, '打开原文')),
    h('p', { className: 'observation' }, h('strong', null, work.name), '　', work.observation),
    h(Dialog, { open: dialog, onOpenChange: setDialog },
      h(DialogContent, { title: '通用提示词', description: 'Gradient cheat sheet · Sujin K', className: 'prompt-dialog' },
        h('pre', null, prompt),
        h(Button, { size: 'sm', onClick: () => feedback.copy(prompt, '已复制作者的通用提示词') }, icon(Copy), '复制原版提示词'))));
}
