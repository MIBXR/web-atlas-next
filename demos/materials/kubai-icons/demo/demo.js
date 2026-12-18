import { h, createRoot, useState, useRef, useEffect, Button, Select, SegmentedControl, SearchField } from '../../../../site/runtime/material-shell.js';
import { toSvg } from '../vendor/kubai-icons@0.28.0/api.js';
import { styles, options, byName, defaults, Glyph, GlyphButton, Inspector, download, load } from './icons.js';
import { sets, categories, keywords } from './sets.js';

const key = icon => icon.style + '/' + icon.name;
const storage = 'atlas.kubai-icons.collection';
const icons = Object.fromEntries(Object.keys(styles).map(style => [style, [...byName[style].values()]]));
const search = new Map();
for (const icon of Object.values(icons).flat()) {
  const { name, category, tags } = icon;
  search.set(icon, [name, category, categories[category], ...tags, ...name.split('-').map(word => keywords[word])].join(' '));
}

async function sheet(items) {
  const columns = Math.min(6, items.length);
  const cells = await Promise.all(items.map(async ({ icon, config }, i) => {
    const inset = (88 - config.size) / 2;
    return toSvg(await load(icon), { ...config, title: icon.name, attrs: { x: i % columns * 88 + inset, y: Math.floor(i / columns) * 88 + inset } });
  }));
  download('kubai-collection', `<svg xmlns="http://www.w3.org/2000/svg" width="${columns * 88}" height="${Math.ceil(items.length / columns) * 88}">${cells.join('')}</svg>`);
}

const fromUrl = () => new URLSearchParams(location.search).get('demo') || 'layered';
function App() {
  const [style, setStyle] = useState(() => Object.hasOwn(styles, fromUrl()) ? fromUrl() : 'layered');
  const [mode, setMode] = useState('all');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [scene, setScene] = useState('');
  const [limit, setLimit] = useState(48);
  const [selected, select] = useState(null);
  const [saved, setSaved] = useState(() => JSON.parse(localStorage.getItem(storage) || '{}'));
  const [error, setError] = useState('');
  const opener = useRef();
  const bridge = useRef();
  const current = useRef(style);
  function changeStyle(next, keepOpen = false) {
    if (!Object.hasOwn(styles, next)) return false;
    current.current = next;
    setStyle(next);
    if (!keepOpen) select(null);
    setLimit(48);
    bridge.current.report(next);
    return true;
  }
  useEffect(() => {
    bridge.current = window.AtlasEmbedDemo.connect({
      read: () => current.current,
      select: target => changeStyle(target.query?.demo ?? target.id),
    });
    const back = () => changeStyle(fromUrl());
    window.addEventListener('popstate', back);
    return () => {
      bridge.current.dispose();
      window.removeEventListener('popstate', back);
    };
  }, []);
  function toggle(icon, config) {
    const next = { ...saved };
    if (next[key(icon)]) delete next[key(icon)];
    else next[key(icon)] = config;
    setSaved(next);
    localStorage.setItem(storage, JSON.stringify(next));
  }
  const mine = Object.entries(saved).map(([id, config]) => {
    const [family, name] = id.split('/');
    return { icon: byName[family].get(name), config };
  });
  const words = query.toLowerCase().trim().split(/\s+/);
  const results = mode === 'mine' ? mine.map(item => item.icon)
    : scene ? sets[scene].split(' ').map(name => byName[style].get(name))
    : icons[style].filter(icon => (category === 'all' || category === icon.category) && words.every(w => search.get(icon).includes(w)));
  const browsing = mode === 'sets' && !scene;
  const active = mode === 'mine' ? selected : byName[style].get(selected?.name);
  const go = next => { setScene(''); setMode(next); setLimit(48); setError(''); };
  return h('div', { className: 'library' },
    h('header', { className: 'material-toolbar' },
      h(SegmentedControl, { label: '浏览视图', options: options({ all: '全部图标', sets: '场景集合', mine: '我的集合 ' + mine.length }), value: mode, onValueChange: go }),
      mode !== 'mine' && h(SegmentedControl, { label: '图标风格', options: options(styles), value: style, onValueChange: next => changeStyle(next) })),
    mode === 'all' && h('div', { className: 'filters' },
      h(SearchField, { label: '搜索图标', placeholder: '搜索图标名或关键词，如 folder、日历', value: query, onValueChange: q => { setQuery(q); setLimit(48); } }),
      h(Select, { label: '图标分类', options: options({ all: '全部分类', ...categories }), value: category, onValueChange: value => { setCategory(value); setLimit(48); } })),
    h('div', { className: 'material-toolbar caption' },
      h('strong', {}, browsing ? '场景集合' : scene || (mode === 'mine' ? '我的集合' : categories[category] || '全部图标'),
        h('span', {}, browsing ? Object.keys(sets).length + ' 组场景' : results.length.toLocaleString('en-US') + ' 个')),
      scene ? h(Button, { size: 'sm', variant: 'secondary', onClick: () => setScene('') }, '返回场景列表')
        : mode === 'mine' && mine.length ? h(Button, { size: 'sm', variant: 'secondary', onClick: () => sheet(mine).catch(() => setError('拼版导出失败，请稍后重试。')) }, '导出 SVG 拼版')
        : h('span', {}, browsing ? '按常见业务场景成组选图' : '点击图标可调色、切换风格与导出')),
    error && h('p', { role: 'alert' }, error),
    browsing ? h('div', { className: 'sets' }, Object.entries(sets).map(([title, list]) =>
      h(GlyphButton, { className: 'set', key: title, onClick: () => setScene(title) },
        h('span', { className: 'sample' }, list.split(' ').slice(0, 3).map((name, i) => {
          const icon = byName[style].get(name);
          return h(Glyph, { key: name, icon, config: { ...defaults(icon), size: i === 1 ? 48 : 36 } });
        })), h('b', {}, title), h('span', {}, list.split(' ').length + ' 个图标'))))
      : h('div', { className: 'grid' }, results.slice(0, limit).map(icon =>
        h(GlyphButton, { key: key(icon), className: 'tile', title: icon.name,
          onClick: e => { opener.current = e.currentTarget; select(icon); } },
          h(Glyph, { icon, config: saved[key(icon)] ?? defaults(icon) }),
          h('span', { className: 'name' }, icon.name),
          mode === 'mine' && h('small', {}, styles[icon.style])))),
    !results.length && !browsing && h('div', { className: 'empty' },
      h('p', {}, mode === 'mine' ? '集合里还没有图标。点开任意图标并选择「加入集合」，即可保存当前的配色与尺寸。' : '未找到符合当前筛选条件的图标。'),
      h(Button, { size: 'sm', variant: 'secondary', onClick: () => { setCategory('all'); setQuery(''); go('all'); } }, mode === 'mine' ? '浏览全部图标' : '重置筛选条件')),
    !browsing && limit < results.length && h(Button, { size: 'sm', variant: 'secondary', className: 'more', onClick: () => setLimit(limit + 48) }, '加载更多（剩余 ' + (results.length - limit).toLocaleString('en-US') + ' 个）'),
    active && h(Inspector, { icon: active, initial: saved[key(active)] ?? defaults(active), saved: !!saved[key(active)], toggle, opener,
      close: () => select(null), changeStyle: next => { select(byName[next].get(active.name)); changeStyle(next, true); } }));
}

createRoot(document.querySelector('main')).render(h(App));
