import {
  h, createRoot, useState, useEffect, useLayoutEffect, useRef,
  Button, Checkbox, Dialog, DialogContent, DialogTrigger, SearchField, Select, SegmentedControl,
  ArrowUpRight, ChevronLeft, ChevronRight, Download,
} from '../../../../site/runtime/material-shell.js';
import { MANIFEST, MOTIF_FAMILIES, manifest, variantsOf } from '../vendor/@johnmorrisdotca/kamon-crests@1.17.0/dist/manifest.js';
import { crest, crestSteps } from '../vendor/@johnmorrisdotca/kamon-crests@1.17.0/dist/load.js';
import { FRAME_IDS as catalogueFrames } from '../vendor/@johnmorrisdotca/kamon-crests@1.17.0/dist/parts.js';
import { fullBuilt, staticSvg, stepsOf } from '../vendor/@johnmorrisdotca/kamon-crests@1.17.0/dist/animate.js';
import { exportCrestSvg } from '../vendor/@johnmorrisdotca/kamon-crests@1.17.0/dist/export.js';
import {
  ARRANGEMENT_COUNTS, FRAME_IDS, compose, isChiral, sameParts, unitsOf,
} from '../vendor/@johnmorrisdotca/kamon-crests@1.17.0/demo/compose.js';
import { Construction, Comparison, term } from './construction.js';
import { bookSource } from './provenance.js';

const bridge = window.AtlasEmbedDemo;
const home = 'maru-ni-hidari-mitsu-tomoe';
const views = { construction: '逐步作图', compare: '结构对照', catalogue: '家纹目录', compose: '组合纹样' };
const chapters = { plants: '植物', animals: '动物', nature: '天象与自然', objects: '器物', buildings: '建筑', patterns: '几何纹样', characters: '文字' };
const families = new Map(MOTIF_FAMILIES.map(f => [f.id, f]));
const units = unitsOf(MANIFEST);
const layouts = { single: '居中', radial: '旋转对称', ring: '正向环列', rows: '横向排列', facing: '左右相对' };
const pageSize = 36;

const options = values => Object.entries(values).map(([value, label]) => ({ value, label }));
const frames = ids => ids.map(value => ({ value, label: term(value) }));
const all = { keyword: '', chapter: 'all', frame: 'all', origin: 'all', page: 1 };

function parseSpec(query) {
  const motif = units.has(query.get('motif')) ? query.get('motif') : 'plum';
  const arrangement = Object.hasOwn(layouts, query.get('arr')) ? query.get('arr') : 'ring';
  const frame = FRAME_IDS.includes(query.get('frame')) ? query.get('frame') : 'ring-medium';
  const counts = ARRANGEMENT_COUNTS[arrangement];
  const count = counts.includes(+query.get('count')) ? +query.get('count') : counts.includes(3) ? 3 : counts[0];
  return { motif, frame, arrangement, count, mirror: query.get('turn') === 'mirror' && isChiral(units.get(motif)) };
}

function fromLocation() {
  const query = new URLSearchParams(location.search);
  const demo = query.get('demo');
  return {
    demo: Object.hasOwn(views, demo) ? demo : 'construction',
    current: manifest(query.get('crest') ?? '') ?? manifest(home),
    settings: parseSpec(query),
    returnTo: 'construction',
  };
}

function read({ demo, current, settings }) {
  const spec = demo === 'compose' ? settings : {};
  return {
    id: demo,
    href: bridge.buildUrl(demo, {
      crest: current.id === home ? null : current.id,
      motif: spec.motif, arr: spec.arrangement, count: spec.count,
      frame: spec.frame, turn: spec.mirror ? 'mirror' : null,
    }),
  };
}

const index = MANIFEST.map(record => {
  const { id, name, motifs, aliases, families: houses } = record;
  const family = families.get(record.family);
  const words = [id, ...Object.values(name), ...aliases, family.ja, chapters[family.chapter], term(record.frame),
    ...motifs.flatMap(m => [term(m.motif), term(m.arrangement)]),
    ...houses.flatMap(h => [h.ja, h.reading, h.en])];
  return { record, chapter: family.chapter, text: words.join(' ').toLowerCase() };
});

function Tile({ record, active, choose, number, motif }) {
  const ref = useRef();
  const [svg, setSvg] = useState('');
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      crest(record.id).then(setSvg, () => setSvg(null));
    }, { rootMargin: '180px' });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [record.id]);
  return h('button', { ref, type: 'button', className: 'tile', 'data-id': record.id,
    'aria-current': active ? 'true' : undefined, onClick: () => choose(motif ?? record) },
    number && h('small', {}, '№ ' + record.no),
    svg === null ? '预览加载失败' : h('span', { className: 'glyph', dangerouslySetInnerHTML: { __html: svg } }),
    h('span', { lang: motif ? 'zh-CN' : 'ja' }, motif ? term(motif) : record.name.ja));
}

function Catalogue({ filters, update, choose, current, back }) {
  const { keyword, chapter, frame, origin, page } = filters;
  const q = keyword.trim().toLowerCase();
  const results = index.filter(item =>
    (chapter === 'all' || item.chapter === chapter) &&
    (frame === 'all' || item.record.frame === frame) &&
    (origin === 'all' || item.record.origin === origin) &&
    (/^\d+$/.test(q) ? item.record.no === +q : item.text.includes(q)));
  const pages = Math.ceil(results.length / pageSize);
  const change = fields => update({ ...filters, page: 1, ...fields });
  function go(n) {
    change({ page: n });
    window.scrollTo(0, 0);
  }
  return h('div', { className: 'library' },
    h('div', { className: 'filters' },
      h(SearchField, { label: '搜索家纹', placeholder: '搜索樱花、巴纹、家族或编号', value: keyword, onValueChange: keyword => change({ keyword }) }),
      h(Select, { label: '类别', value: chapter, options: options({ all: '全部类别', ...chapters }), onValueChange: chapter => change({ chapter }) }),
      h(Select, { label: '外框', value: frame, options: [{ value: 'all', label: '全部外框' }, ...frames(catalogueFrames)], onValueChange: frame => change({ frame }) }),
      h(Select, { label: '来源', value: origin, options: options({ all: '全部来源', book: '原书收录', variant: '衍生变体' }), onValueChange: origin => change({ origin }) })),
    h('div', { className: 'material-toolbar' },
      h('strong', { role: 'status' }, results.length ? '找到 ' + results.length.toLocaleString('en-US') + ' 枚家纹' : '没有匹配的家纹'),
      h('div', { className: 'material-actions' },
        h(Button, { size: 'sm', variant: 'ghost', onClick: () => update(all) }, '清空筛选'),
        h(Button, { size: 'sm', variant: 'secondary', onClick: back }, '返回当前家纹'))),
    h('div', { className: 'grid' }, results.slice((page - 1) * pageSize, page * pageSize).map(({ record }) =>
      h(Tile, { key: record.id, record, active: record === current, number: true, choose }))),
    pages > 1 && h('div', { className: 'material-actions pages' },
      h(Button, { size: 'sm', variant: 'secondary', disabled: page === 1, onClick: () => go(page - 1) }, h(ChevronLeft), '上一页'),
      page + ' / ' + pages,
      h(Button, { size: 'sm', variant: 'secondary', disabled: page === pages, onClick: () => go(page + 1) }, '下一页', h(ChevronRight))));
}

function Variants({ records, current, choose, composing, browse }) {
  const [expanded, expand] = useState(false);
  const [overflow, setOverflow] = useState(false);
  const strip = useRef();
  useLayoutEffect(() => {
    const node = strip.current;
    const observer = new ResizeObserver(() => {
      if (expanded) return;
      setOverflow(node.scrollWidth > node.clientWidth);
      const selected = node.querySelector('[aria-current]');
      node.scrollLeft = selected ? selected.offsetLeft + (selected.offsetWidth - node.clientWidth) / 2 : 0;
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [expanded, current]);
  return h('section', { className: 'related' },
    h('div', { className: 'material-toolbar' },
      h('h2', {}, composing ? '相同部件的家纹' : '同题变体', h('small', {}, ' · ' + records.length)),
      h('div', { className: 'material-actions' },
        overflow && h(Button, { size: 'sm', variant: 'ghost', 'aria-expanded': expanded, onClick: () => expand(!expanded) }, expanded ? '收起' : '展开'),
        h(Button, { size: 'sm', variant: 'secondary', onClick: browse }, '全部家纹', h(ChevronRight)))),
    h('div', { className: expanded ? 'grid' : 'grid strip', ref: strip }, records.map(record =>
      h(Tile, { key: record.id, record, choose, active: record === current }))));
}

function Details({ current }) {
  const source = bookSource(current.id);
  return h('div', { className: 'facts' },
    h('p', { lang: 'ja' }, current.name.reading + ' · ' + current.name.romaji),
    current.families.length > 0 && h('p', {}, '用纹者　', h('span', { lang: 'ja' }, current.families.map(f => f.ja).join('、'))),
    source ? h('a', { href: source.url, target: '_blank', rel: 'noopener' }, source.label, h(ArrowUpRight))
      : h('p', {}, '衍生变体，原书中没有独立图版。'));
}

function Builder({ spec, change, source }) {
  const [open, setOpen] = useState(false);
  const [query, search] = useState('');
  const { motif, frame, arrangement, count, mirror } = spec;
  const choices = [...units].filter(([id, unit]) =>
    [term(id), ...Object.values(unit.name), id].some(text => text.toLowerCase().includes(query.trim().toLowerCase())));
  const counts = ARRANGEMENT_COUNTS[arrangement];
  return h('div', { className: 'builder' },
    h('div', { className: 'motif' }, '母题',
      h(Dialog, { open, onOpenChange: value => { setOpen(value); if (value) search(''); } },
        h(DialogTrigger, { asChild: true },
          h(Button, { variant: 'secondary', 'aria-label': '选择母题，当前为' + term(motif) },
            h('span', { className: 'mini', dangerouslySetInnerHTML: { __html: staticSvg(source) } }), term(motif), h(ChevronRight))),
        h(DialogContent, { title: '选择母题', description: '选择一个图形，按当前外框与排列方式组合。', className: 'picker' },
          h(SearchField, { label: '搜索母题', placeholder: '搜索母题或日文原名', value: query, onValueChange: search }),
          choices.length ? h('div', { className: 'grid units', key: query }, choices.map(([id, record]) =>
            h(Tile, { key: id, motif: id, record, active: id === motif, choose: motif => { setOpen(false); change({ motif }); } })))
            : h('p', { role: 'status' }, '没有匹配的母题，请调整关键词。')))),
    h(Select, { label: '外框', options: frames(FRAME_IDS), value: frame, onValueChange: frame => change({ frame }) }),
    h(Select, { label: '排列', options: options(layouts), value: arrangement, onValueChange: arrangement => change({ arrangement }) }),
    h(Select, { label: '重复次数', disabled: counts.length === 1, options: counts.map(n => ({ value: String(n), label: n + ' 次' })),
      value: String(count), onValueChange: n => change({ count: +n }) }),
    isChiral(units.get(motif)) && h(Checkbox, { label: '镜像翻转', checked: mirror, onCheckedChange: mirror => change({ mirror }) }));
}

async function save(current, model, settings) {
  const file = settings
    ? { data: staticSvg(model), filename: 'kamon-' + settings.motif + '-' + settings.arrangement + '-' + settings.count + '.svg' }
    : await exportCrestSvg(current.id, { language: 'ja' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([file.data], { type: 'image/svg+xml' }));
  link.download = file.filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function Studio({ view, navigate, choose }) {
  const { demo, current, settings } = view;
  const composing = demo === 'compose';
  const record = composing ? units.get(settings.motif) : current;
  const [loaded, setLoaded] = useState(null);
  useEffect(() => {
    let active = true;
    crestSteps(record.id).then(source => {
      if (active) setLoaded({ record, source });
    }, () => {
      if (active) setLoaded({ record, error: true });
    });
    return () => { active = false; };
  }, [record]);
  if (loaded?.record !== record) return h('p', { role: 'status' }, '正在加载纹样…');
  if (loaded.error) return h('div', { role: 'alert' }, '未能加载家纹。', h(Button, { onClick: () => location.reload() }, '重试'));

  const { source } = loaded;
  const model = composing ? compose({ unit: source, ...settings }, { fullBuilt, stepsOf }) : source;
  const title = composing ? term(settings.motif) + ' · ' + layouts[settings.arrangement] : current.name.ja;
  const parts = record.motifs.map(m => m.count === 1 ? term(m.motif) : term(m.motif) + ' × ' + m.count + '（' + term(m.arrangement) + '）');
  const summary = composing ? '母题原图　' + record.name.ja : ['№ ' + record.no, term(record.frame), ...parts].join(' · ');
  const siblings = composing ? sameParts(MANIFEST, { unit: record, ...settings }) : variantsOf(record.id);
  function change(fields) {
    const next = { ...settings, ...fields };
    const counts = ARRANGEMENT_COUNTS[next.arrangement];
    if (!counts.includes(next.count)) next.count = counts.includes(3) ? 3 : counts[0];
    if (!isChiral(units.get(next.motif))) next.mirror = false;
    navigate({ settings: next });
  }
  const details = composing
    ? h('p', { className: 'facts' }, '这是用原作部件组合的新图。', siblings.length ? '点开下方家纹，对照相同部件的不同画法。' : '')
    : h(Details, { current });
  return h('section', { className: 'studio' },
    h('div', { className: 'material-toolbar heading' },
      h('div', {}, h('h1', { lang: composing ? 'zh-CN' : 'ja' }, title), h('small', {}, summary)),
      h(Button, { size: 'sm', variant: 'secondary', onClick: () => save(current, model, composing && settings) }, h(Download), '下载 SVG')),
    demo === 'compare'
      ? h(Comparison, { model, title, details })
      : h(Construction, { model, title, details, tutorial: !composing && record.id === home,
          compare: () => navigate({ demo: 'compare' }),
          builder: composing && h(Builder, { spec: settings, source, change }) }),
    siblings.length > (composing ? 0 : 1) && h(Variants, { records: siblings, current: composing ? null : current, choose, composing,
      browse: () => navigate({ demo: 'catalogue' }) }));
}

function App() {
  const [view, setView] = useState(fromLocation);
  const [filters, update] = useState(all);
  const state = useRef(view);
  const connection = useRef();

  function navigate(patch) {
    const previous = state.current;
    const next = { ...previous, ...patch };
    if (next.demo === 'catalogue' && previous.demo !== 'catalogue') next.returnTo = previous.demo;
    if (next.demo !== previous.demo || next.current !== previous.current) window.scrollTo(0, 0);
    state.current = next;
    setView(next);
    connection.current.changed();
  }

  useEffect(() => {
    connection.current = bridge.connect({
      read: () => read(state.current),
      select: ({ id }) => {
        if (!Object.hasOwn(views, id)) return false;
        navigate({ demo: id });
        return true;
      },
    });
    const back = () => navigate(fromLocation());
    if (!bridge.hosted) window.addEventListener('popstate', back);
    return () => {
      connection.current.dispose();
      window.removeEventListener('popstate', back);
    };
  }, []);

  const { demo, current, returnTo } = view;
  const choose = record => navigate({ current: record,
    demo: demo === 'compare' || (demo === 'catalogue' && returnTo === 'compare') ? 'compare' : 'construction' });
  return h('div', { className: 'workspace' },
    h('nav', { className: 'material-toolbar' },
      h(SegmentedControl, { label: '家纹演示', options: options(views), value: demo,
        onValueChange: demo => navigate({ demo }) })),
    demo === 'catalogue'
      ? h(Catalogue, { filters, update, current, choose, back: () => navigate({ demo: returnTo }) })
      : h(Studio, { view, navigate, choose }));
}

createRoot(document.querySelector('main')).render(h(App));
