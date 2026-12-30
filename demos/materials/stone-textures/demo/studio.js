import {
  h, useEffect, useLayoutEffect, useRef, useState, Button, Select, Checkbox, ColorPicker,
  Slider, Dialog, DialogContent, ChevronLeft, ChevronRight, RotateCcw, ZoomIn, Copy, Download, Layers,
} from '../../../../site/runtime/material-shell.js';
import { materialFeedback } from '../../../../site/runtime/material-feedback.js';
import { cards } from './cards.js';
import { imageField } from './field.js';
import { display, render } from './render.js';

const feedback = materialFeedback(document.querySelector('.copy-result'));
const options = cards.map(c => ({ value: c.id, label: c.label + '  ' + c.zh + ' · ' + c.name }));
const icon = component => h(component, { 'aria-hidden': true });
const percent = value => Math.round(value * 100) + '%';

function styleNotes({ card, ink, strength, scale }, upload) {
  const target = upload ? '保持输入图片的宽高比和明暗分布' : '主体是一块受左上方照明的岩石，投影向右延伸';
  const control = card.id === 'aplat' && !upload ? '投影浓度' : card.control;
  return [
    '请用 Canvas 2D 实现「' + card.zh + ' · ' + card.name + '」。' + target + '。',
    card.guide,
    '纸色 #EFEEE9，墨色 ' + ink.toUpperCase() + '，墨色浓度 ' + percent(strength) + '，' + control + '为预设的 ' + percent(scale) + '。',
    upload ? '从图片亮度和透明度生成明暗场，重新绘制笔触。'
      : '竖幅 4∶5，上方排法文标题、矿物墨色与编号，中间绘制石头，下方分三栏排列气质、用途和做法，底部用同一套笔触绘制 10%、30%、50%、70%、90% 五档样带。',
    'Web Atlas 素材 stone-textures，绘制入口 render(canvas, cards[' + (card.number - 1) + '], '
      + JSON.stringify({ ink, scale, strength }) + ')。' + (upload ? '在第三个参数中加入 field: imageField(bitmap)。' : ''),
  ].join('\n');
}

function Artwork({ view, upload, enlarged, ready }) {
  const canvas = useRef(null);
  const { card, ink, strength, scale } = view;
  const field = upload?.field;
  useLayoutEffect(() => {
    const size = enlarged ? 2160 : 1088;
    const width = field ? size * field.width / 544 : size;
    const target = canvas.current;
    const sample = document.createElement('canvas');
    const draw = w => display(target, render(sample, card, { field, ink, strength, scale }, w));
    const resize = new ResizeObserver(() => display(target, sample));
    let frame, timer;
    if (target.dataset.card === card.id && !enlarged) {
      frame = requestAnimationFrame(() => draw(width / 2));
      timer = setTimeout(() => draw(width), 130);
    } else {
      draw(width);
      target.dataset.card = card.id;
      ready();
    }
    resize.observe(target);
    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [card, ink, strength, scale, field, enlarged]);
  return h('canvas', { ref: canvas, role: 'img', 'aria-label': card.zh + (upload ? '效果' : '复刻图卡') });
}

function Reference({ src, alt }) {
  const [failed, setFailed] = useState(false);
  return failed ? h('div', { className: 'failed', role: 'alert' }, '原图未能加载',
    h(Button, { size: 'sm', variant: 'secondary', onClick: () => setFailed(false) }, '重试'))
    : h('img', { src, alt, onError: () => setFailed(true) });
}

function Proof({ view, upload, enlarged = false, ready }) {
  const { card, compare } = view;
  const aspect = upload ? upload.field.width / upload.field.height : .8;
  const style = { '--ratio': aspect };
  return h('div', { className: 'proof' + (compare ? ' compare' : ''), style },
    compare && h('figure', null, h('figcaption', null, upload ? '输入图片' : '原帖图卡'),
      h(Reference, { key: upload?.url ?? card.id, src: upload?.url ?? card.reference, alt: upload ? upload.name : card.zh + '原图' })),
    h('figure', null, compare && h('figcaption', null, '程序绘制'),
      h(Artwork, { view, upload, enlarged, ready })));
}

function download(canvas, name) {
  return new Promise(resolve => canvas.toBlob(blob => {
    if (blob) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name + '.png';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }
    resolve(Boolean(blob));
  }));
}

export function Studio({ view, update, select, back, upload, setUpload, ready }) {
  const { card, ink, strength, scale, compare } = view;
  const input = useRef(null);
  const [zoom, setZoom] = useState(false);
  const [saving, setSaving] = useState(false);
  const [crop, setCrop] = useState(false);
  const [reading, setReading] = useState(false);
  const step = delta => select(cards[(card.number - 1 + delta + cards.length) % cards.length]);
  const action = (label, symbol, onClick) => h(Button, {
    size: 'sm', variant: 'secondary', 'aria-label': label, title: label, onClick,
  }, icon(symbol));

  async function loadImage(event) {
    const file = event.target.files[0];
    if (!file) return;
    event.target.value = '';
    setReading(true);
    try {
      const bitmap = await createImageBitmap(file);
      const field = imageField(bitmap);
      bitmap.close();
      setUpload({ name: file.name, url: URL.createObjectURL(file), field });
    } catch {
      feedback.notify('图片无法读取，请换一张 PNG、JPEG 或 WebP 图片。');
    } finally {
      setReading(false);
    }
  }

  async function save() {
    setSaving(true);
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    try {
      const field = upload?.field;
      const width = upload ? 2700 * field.width / 544 : 2160;
      let result = render(document.createElement('canvas'), card, { field, ink, scale, strength }, width);
      if (crop && !upload) {
        const art = document.createElement('canvas');
        art.width = width;
        art.height = 1370;
        art.getContext('2d').drawImage(result, 0, -455);
        result = art;
      }
      const name = 'stone-' + card.id + (upload ? '-image' : crop ? '-art' : '-card');
      if (!await download(result, name)) feedback.notify('导出失败，请重试。');
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    const onKey = event => {
      if (zoom || event.target !== document.body || event.altKey || event.metaKey || event.ctrlKey) return;
      if (event.key === 'ArrowLeft') step(-1);
      if (event.key === 'ArrowRight') step(1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [card, zoom]);

  return h('section', { className: 'studio', 'aria-label': '画法工作台' },
    h('div', { className: 'material-toolbar' },
      h(Button, { size: 'sm', variant: 'ghost', onClick: back }, icon(ChevronLeft), '全部图卡'),
      h('div', { className: 'material-actions' },
        h(Button, { size: 'sm', variant: compare ? 'primary' : 'secondary', 'aria-pressed': compare,
          onClick: () => update({ compare: !compare }) }, icon(Layers), '并排对照'),
        action('放大查看', ZoomIn, () => setZoom(true)))),
    h('div', { className: 'workspace' },
      h(Proof, { view, upload, ready }),
      h('div', { className: 'settings' },
        h('div', { className: 'switcher' },
          action('上一张', ChevronLeft, () => step(-1)),
          h('div', { className: 'material-choice' }, h(Select, { label: '画法', options, value: card.id,
            onValueChange: id => select(cards.find(c => c.id === id)) })),
          action('下一张', ChevronRight, () => step(1))),
        h('p', { className: 'guide' }, card.guide),
        h('div', { className: 'ink' },
          h(ColorPicker, { label: '墨色', value: ink, onValueChange: hex => update({ ink: hex.slice(0, 7) }) }),
          h(Button, { size: 'sm', variant: 'ghost', onClick: () => select(card) }, icon(RotateCcw), '重置')),
        h(Slider, { label: '墨色浓度', min: .35, max: 1.25, value: strength, step: .05, format: percent,
          onValueChange: strength => update({ strength }) }),
        h(Slider, { label: card.id === 'aplat' && !upload ? '投影浓度' : card.control,
          min: .55, max: 1.8, value: scale, step: .05, format: percent, onValueChange: scale => update({ scale }) }),
        h('div', { className: 'import' },
          h('input', { type: 'file', ref: input, hidden: true, accept: 'image/png,image/jpeg,image/webp', onChange: loadImage }),
          h('div', { className: 'material-actions' },
            h(Button, { size: 'sm', variant: 'secondary', loading: reading, onClick: () => input.current.click() },
              upload ? '更换图片' : '试用自己的图片'),
            upload && h(Button, { size: 'sm', variant: 'ghost', onClick: () => setUpload(null) }, '用回石头')),
          h('p', null, upload ? upload.name + ' · 图片只在当前页面处理' : '图片只在本机处理，切换画法时保留。')),
        !upload && h(Checkbox, { label: '只导出石头和投影', checked: crop, onCheckedChange: setCrop }),
        h('div', { className: 'exports' },
          h(Button, { size: 'sm', variant: 'secondary', onClick: () => feedback.copy(styleNotes(view, upload), '已复制当前样式') },
            icon(Copy), '复制样式'),
          h(Button, { size: 'sm', loading: saving, onClick: save }, icon(Download), '保存 PNG')))),
    h(Dialog, { open: zoom, onOpenChange: setZoom },
      h(DialogContent, { className: 'zoom', title: card.label + ' · ' + card.zh + ' · ' + card.name },
        h(Proof, { view, upload, ready, enlarged: true }))));
}
