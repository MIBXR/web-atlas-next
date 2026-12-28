import {
  h, Fragment, createRoot, useEffect, useRef, useState,
  Button, Select, Slider, ChevronLeft, ChevronRight, Copy, Download, Layers,
} from './material-shell.js';
import { materialFeedback } from './material-feedback.js';

const embed = window.AtlasEmbedDemo;
const loading = window.AtlasMaterialLoading;
const number = i => String(i + 1).padStart(2, '0');
const icon = component => h(component, { 'aria-hidden': true });

function cssVariables(works) {
  const rows = works.flatMap(work => {
    const prefix = work.time ? 'glass-' + work.id : 'sujin';
    return work.colors.map((color, i) => '  --' + prefix + '-' + (i + 1) + ': ' + color + ';');
  });
  return ':root {\n' + rows.join('\n') + '\n}';
}

export function saveBlob(blob, name) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export async function loadFile(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(path);
  return response;
}

function Swatches({ colors, copy }) {
  return h('div', { className: 'swatches' }, colors.map(color =>
    h(Button, {
      key: color, size: 'sm', variant: 'ghost',
      'aria-label': '复制 ' + color, onClick: () => copy(color, '已复制 ' + color),
    }, h('i', { style: { backgroundColor: color } }), color)));
}

function Print({ work, colors, feedback, trySurface }) {
  const [position, setPosition] = useState(42);
  const [error, setError] = useState(false);
  const download = async () => {
    try {
      const response = await loadFile(work.image);
      saveBlob(await response.blob(), work.image.split('/').pop());
      setError(false);
    } catch {
      setError(true);
    }
  };
  return h(Fragment, null,
    h('section', { className: 'inspection' },
      h('img', { key: work.id, className: 'full-print', src: work.image, alt: work.name + ' 全图' }),
      h('div', { className: 'detail' },
        h('img', { key: work.id, src: work.image, alt: work.zh + ' 局部', style: { objectPosition: '50% ' + position + '%' } }),
        h(Slider, { label: '取景位置', value: position, onValueChange: setPosition, min: 0, max: 100, format: n => n + '%' }))),
    h('p', { className: 'observation' }, h('strong', null, work.zh), '　', work.observation),
    h(Swatches, { colors, copy: feedback.copy }),
    h('div', { className: 'material-actions print-actions' },
      h(Button, { size: 'sm', variant: 'secondary', onClick: download }, icon(Download), '下载原图'),
      h(Button, { size: 'sm', variant: 'secondary', onClick: () => feedback.copy(cssVariables([{ ...work, colors }]), '已复制五个 CSS 变量') }, icon(Copy), '复制 CSS'),
      trySurface && h(Button, { size: 'sm', onClick: () => trySurface(work.id) }, icon(Layers), '试用这款纹理')),
    error && h('p', { role: 'alert' }, '原图下载失败，请重试。'));
}

function Overview({ works, choose }) {
  return h('div', { className: 'prints', 'aria-label': '原帖图序' },
    works.map((work, i) => h(Button, {
      key: work.id, variant: 'ghost', className: 'strip',
      'aria-label': number(i) + ' ' + work.name + ' ' + work.zh,
      title: work.name + ' · ' + work.zh,
      onClick: () => choose(work.id),
    }, h('img', { alt: '', width: 744, height: 4096, src: work.image }),
    h('span', { className: 'strip-label' }, work.time || number(i)))));
}

function Gallery({ works, colors, Studio, initial, feedback }) {
  const [active, setActive] = useState(initial);
  const current = useRef(initial);
  const bridge = useRef(null);
  const studioState = useRef(null);
  const index = works.findIndex(item => item.id === active);
  const photo = works[index];
  const options = [
    { value: 'overview', label: '十幅总览' },
    ...works.map((item, i) => ({ value: item.id, label: (item.time || number(i)) + ' · ' + item.name })),
    ...(Studio ? [{ value: 'studio', label: '纹理试验台' }] : []),
  ];

  function choose(id) {
    if (!options.some(item => item.value === id)) return false;
    current.current = id;
    setActive(id);
    window.scrollTo(0, 0);
    bridge.current?.changed();
    return true;
  }

  function openStudio(id) {
    if (id) studioState.current = { ...studioState.current, surface: id };
    choose('studio');
  }

  useEffect(() => {
    bridge.current = embed.connect({
      read: () => ({ id: current.current, href: embed.buildUrl(current.current === 'overview' ? null : current.current) }),
      select: target => choose(target.query?.demo || target.id),
    });
    const restore = () => choose(new URLSearchParams(location.search).get('demo') || 'overview');
    if (!embed.hosted) window.addEventListener('popstate', restore);
    return () => {
      bridge.current.dispose();
      window.removeEventListener('popstate', restore);
    };
  }, []);

  const adjacent = step => choose(works[(index + step + works.length) % works.length].id);
  return h(Fragment, null,
    h('header', { className: 'material-toolbar' },
      embed.hosted
        ? h('strong', { className: 'current-work' }, photo?.name || (active === 'studio' ? '纹理试验台' : '十幅总览'))
        : h('div', { className: 'material-choice' },
          h(Select, { label: '查看作品', options, value: active, onValueChange: choose })),
      h('div', { className: 'material-actions' },
        photo && h(Button, { size: 'sm', variant: 'secondary', 'aria-label': '上一幅', onClick: () => adjacent(-1) }, icon(ChevronLeft)),
        photo && h(Button, { size: 'sm', variant: 'secondary', 'aria-label': '下一幅', onClick: () => adjacent(1) }, icon(ChevronRight)),
        active !== 'overview' && h(Button, { size: 'sm', variant: 'secondary', onClick: () => choose('overview') }, '总览'),
        Studio && active === 'overview' && h(Button, { size: 'sm', onClick: () => openStudio() }, icon(Layers), '纹理试验台'),
        !Studio && active === 'overview' && h(Button, {
          size: 'sm', variant: 'secondary', onClick: () => feedback.copy(cssVariables(works), '已复制十组 CSS 变量'),
        }, icon(Copy), '复制全部色板'))),
    active === 'overview' && h(Overview, { works, choose }),
    active === 'overview' && colors && h(Swatches, { colors, copy: feedback.copy }),
    active === 'studio' && h(Studio, { works, feedback, memory: studioState, choose }),
    photo && h(Print, { work: photo, colors: photo.colors || colors, feedback, trySurface: Studio && openStudio }));
}

export function mountGallery(Studio) {
  const status = document.createElement('div');
  status.className = 'copy-result';
  status.setAttribute('role', 'status');
  document.body.append(status);
  const root = createRoot(document.querySelector('main'));
  loading.run(loadFile('demo/works.json').then(response => response.json()).then(async data => {
    const id = new URLSearchParams(location.search).get('demo');
    const selected = data.works.find(work => work.id === id);
    const initial = selected || (Studio && id === 'studio') ? id : 'overview';
    const visible = selected ? [selected] : initial === 'overview' ? data.works : [];
    await Promise.all(visible.map(work => loading.image(work.image)));
    root.render(h(Gallery, { ...data, Studio, initial, feedback: materialFeedback(status) }));
  }));
}
