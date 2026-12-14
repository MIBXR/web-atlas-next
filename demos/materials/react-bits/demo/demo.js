import { h, createRoot, useState, Button, Select, Slider, SearchField, RotateCcw, ArrowUpRight, Shuffle } from '../../../../site/runtime/material-shell.js';
import { mountScene } from '../vendor/react-bits@66fd12b/runtime.js';
import { groups } from './catalog.js';

const samples = [
  ['spotlight', '聚光门票', 'components/spotlight-card', '光斑大小', 140, 640, 10, 380],
  ['shiny', '扫光标题', 'text-animations/shiny-text', '扫光时长', .5, 5, .1, 2],
  ['magnet', '磁吸唱片', 'animations/magnet', '磁吸阻力', 1, 8, .1, 2],
  ['dots', '交互点阵', 'backgrounds/dot-grid', '影响半径', 40, 300, 5, 145],
  ['undo', '限时撤销', 'micro/fuse-button'],
  ['official-index', '官方样例索引', 'get-started/index'],
];
const toolbar = createRoot(document.getElementById('toolbar'));
const controls = createRoot(document.getElementById('controls'));
const scene = document.getElementById('scene');
const renderScene = mountScene(scene);
const lookup = id => samples.find(sample => sample[0] === id);
let active = lookup(new URLSearchParams(location.search).get('demo')) || samples[0];
let value = active[7];
let replay = 0;
let connection;

function Catalog() {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const results = groups.map(({ label, items }) => ({
    label, items: items.filter(([path, name]) => `${label} ${name} ${path}`.toLowerCase().includes(q)),
  })).filter(group => group.items.length);
  return h('div', { className: 'catalog' },
    h(SearchField, { label: '搜索官方样例', placeholder: '搜索 216 个组件', value: query, onValueChange: setQuery }),
    results.length ? results.map(({ label, items }) => h('section', { key: label },
      h('h2', null, label), h('ul', null, items.map(([path, name]) =>
        h('li', { key: path }, h('a', { href: 'https://reactbits.dev/' + path, target: '_blank', rel: 'noopener' }, name)))))) :
      h('p', null, '没有匹配的组件'));
}

function render() {
  const [id, , path, label, min, max, step] = active;
  const catalog = id === 'official-index';
  scene.hidden = catalog;
  const dark = document.documentElement.dataset.theme === 'dark';
  toolbar.render([
    !window.AtlasEmbedDemo.hosted && h('div', { key: 'picker', className: 'material-choice' }, h(Select, {
      label: '样例', value: id, onValueChange: choose,
      options: samples.map(([value, label]) => ({ value, label })),
    })),
    h('div', { key: 'tools', className: 'material-actions' },
      window.AtlasEmbedDemo.hosted && h(Button, { variant: 'secondary', size: 'sm', title: '切换样例', 'aria-label': '切换样例', onClick: () => choose(samples[(samples.indexOf(active) + 1) % samples.length][0]) }, h(Shuffle)),
      !catalog && h(Button, { variant: 'secondary', size: 'sm', title: '重播', 'aria-label': '重播', onClick: () => choose(id) }, h(RotateCcw)),
      h('a', { className: 'official', href: 'https://reactbits.dev/' + path, target: '_blank', rel: 'noopener' }, '官网', h(ArrowUpRight))),
  ]);
  renderScene(id, value, dark, replay);
  controls.render(catalog ? h(Catalog) : label ? h(Slider, {
    key: id, label, value, min, max, step,
    format: n => String(Number(n.toFixed(1))) + (id === 'shiny' ? ' s' : id === 'magnet' ? '' : ' px'),
    onValueChange: n => { value = n; render(); },
  }) : null);
}

function choose(id) {
  const next = lookup(id);
  if (!next) return false;
  active = next;
  replay++;
  value = next[7];
  render();
  connection?.changed();
  return true;
}

render();
window.AtlasEmbedTheme.subscribe(render);
connection = window.AtlasEmbedDemo.connect({
  read: () => ({ id: active[0], href: `index.html?demo=${active[0]}`, title: active[1] }),
  select: target => choose(target.query?.demo || target.id),
});
