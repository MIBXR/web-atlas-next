import { h, useEffect, useRef, useState, Button, ColorPicker, Slider, SegmentedControl, Dialog, DialogContent, Download, Play } from '../../../../site/runtime/material-shell.js';
import { createIcon, toSvg } from '../vendor/kubai-icons@0.28.0/api.js';
import catalog from '../vendor/kubai-icons@0.28.0/catalog.js';
import { categories } from './sets.js';

export const styles = { layered: '分层', duotone: '双色', line: '线性' };
export const options = labels => Object.entries(labels).map(([value, label]) => ({ value, label }));
export const byName = Object.fromEntries(Object.entries(catalog).map(([style, icons]) => [
  style, new Map(icons.map(icon => [icon.name, { ...icon, style }])),
]));
const palette = ['#F49B21', '#4086F5', '#F45367', '#8262DD', '#16AE92', '#F5823C', '#4D76E1', '#ED5289'];
export function defaults(icon) {
  const index = Number(icon.chunk.split('-')[1]) * 72 + Number(icon.key.slice(1));
  return { size: 40, color: palette[index % palette.length], badgeColor: 'semantic' };
}
const attempts = new Map();
const retries = new EventTarget();
export async function load(icon) {
  const retry = attempts.get(icon.chunk);
  const suffix = retry ? '?retry=' + retry : '';
  return (await import(`../vendor/kubai-icons@0.28.0/${icon.chunk}.js${suffix}`))[icon.key];
}

function retryChunk(chunk) {
  attempts.set(chunk, (attempts.get(chunk) ?? 0) + 1);
  retries.dispatchEvent(new Event(chunk));
}

export function GlyphButton({ onClick, children, ...props }) {
  function activate(event) {
    const failed = event.currentTarget.querySelectorAll('[data-retry-chunk]');
    if (!failed.length) return onClick(event);
    new Set(Array.from(failed, node => node.dataset.retryChunk)).forEach(retryChunk);
  }
  return h('button', { ...props, 'data-kubai-trigger': '', onClick: activate }, children);
}

export function Glyph({ icon, config, preview = false, standalone = false }) {
  const holder = useRef();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!failed) return;
    const retry = () => setAttempt(n => n + 1);
    retries.addEventListener(icon.chunk, retry);
    return () => retries.removeEventListener(icon.chunk, retry);
  }, [failed, icon.chunk]);
  useEffect(() => {
    let disposed = false, svg, timer;
    setFailed(false);
    load(icon).then(data => {
      if (disposed) return;
      svg = createIcon(data, { ...config, size: preview ? 96 : config.size, trigger: 'parent' });
      holder.current.replaceChildren(svg);
      if (preview && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        svg.kubai.hover(true);
        timer = setTimeout(() => svg.kubai.hover(false), 850);
      }
    }).catch(() => { if (!disposed) setFailed(true); });
    return () => {
      disposed = true;
      clearTimeout(timer);
      svg?.kubai.destroy();
      svg?.remove();
    };
  }, [icon, config.size, config.color, config.variant, config.strokeWidth, preview, attempt]);
  const retry = standalone ? h(Button, { size: 'sm', variant: 'secondary', onClick: () => retryChunk(icon.chunk) }, '重试') : '重新加载';
  return h('span', { className: 'glyph', ref: holder, 'data-retry-chunk': failed ? icon.chunk : undefined },
    failed ? retry : null);
}

export function download(name, svg) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  link.download = name + '.svg';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

const variants = {
  layered: { color: '原色', soft: '柔和' },
  line: { outline: '描边', 'line-duo': '双色', fill: '填充', 'solid-tint': '浅填充' },
};

export function Inspector({ icon, initial, saved, toggle, close, changeStyle, opener }) {
  const [config, setConfig] = useState(initial);
  const [feedback, setFeedback] = useState('');
  const [replay, setReplay] = useState(0);
  const { name, style, category } = icon;
  const patch = fields => { setConfig({ ...config, ...fields }); setFeedback(''); };
  const code = `import { createIcon } from 'kubai-icons';
import icon from 'kubai-icons/${style === 'layered' ? '' : style + '/'}icons/${name}';

document.body.append(createIcon(icon, ${JSON.stringify(config, null, 2)}));`;
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setFeedback('已复制');
    } catch {
      setFeedback('请手动复制');
    }
  }
  function switchStyle(next) {
    if (next === style) return;
    changeStyle(next);
    patch({ variant: undefined, strokeWidth: undefined });
  }
  return h(Dialog, { open: true, onOpenChange: open => { if (!open) close(); } },
    h(DialogContent, { title: name, description: categories[category] + ' · ' + styles[style],
      className: 'inspector',
      onEscapeKeyDown: e => { if (document.querySelector('.paint [aria-expanded="true"]')) e.preventDefault(); },
      onCloseAutoFocus: e => { e.preventDefault(); opener.current?.focus({ preventScroll: true }); } },
      h('div', { className: 'inspect-body' },
        h('div', { className: 'stage' },
          h(GlyphButton, { className: 'big', onClick: () => setReplay(replay + 1), title: '重播动效' },
            h(Glyph, { icon, config, preview: true, key: replay }), h(Play, { size: 14, 'aria-hidden': true })),
          h('div', { className: 'actual' }, h(Glyph, { icon, config, standalone: true }), config.size + ' px')),
        h(SegmentedControl, { label: '切换同名图标', options: options(styles).filter(o => byName[o.value].has(name)), value: style, onValueChange: switchStyle }),
        variants[style] && h(SegmentedControl, { label: '外观', options: options(variants[style]),
          value: config.variant ?? Object.keys(variants[style])[0], onValueChange: variant => patch({ variant }) }),
        h('div', { className: 'paint', onClick: e => {
          const trigger = e.target.closest('button[aria-haspopup="dialog"]');
          if (trigger) requestAnimationFrame(() => trigger.parentElement.querySelector('[data-open]')?.scrollIntoView({ block: 'nearest' }));
        } },
          h(ColorPicker, { label: '主色', value: config.color, onValueChange: color => patch({ color }) }),
          h(Slider, { label: '尺寸', min: 16, max: 64, step: 2, showValue: true, value: config.size, onValueChange: size => patch({ size }) })),
        style === 'line' && h(Slider, { label: '线宽', min: .5, max: 3, step: .25, showValue: true, value: config.strokeWidth ?? 2, onValueChange: strokeWidth => patch({ strokeWidth }) }),
        h('div', { className: 'actions' },
          h(Button, { size: 'sm', variant: 'primary', onClick: async () => {
            try {
              download(name + '-' + style, toSvg(await load(icon), config));
            } catch {
              setFeedback('导出失败，请重试');
            }
          } }, h(Download), '下载 SVG'),
          h(Button, { size: 'sm', variant: 'secondary', onClick: () => toggle(icon, config) }, saved ? '移出集合' : '加入集合'),
          h(Button, { size: 'sm', variant: 'secondary', onClick: copy }, feedback === '已复制' ? feedback : '复制代码')),
        feedback && feedback !== '已复制' && h('span', { role: 'alert' }, feedback),
        h('details', { open: feedback === '请手动复制' }, h('summary', {}, 'JavaScript · kubai-icons'), h('pre', {}, code)))));
}
