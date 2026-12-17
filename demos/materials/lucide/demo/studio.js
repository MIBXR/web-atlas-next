import {
  h, createRoot, useState, useEffect, useRef, Button, SearchField, Select,
  SegmentedControl, Checkbox, Slider, RotateCcw, Download
} from '../../../../site/runtime/material-shell.js';

const categories = {
  accessibility:'无障碍', account:'账号', animals:'动物', arrows:'箭头', buildings:'建筑',
  charts:'图表', communication:'沟通', connectivity:'连接', cursors:'指针', design:'设计',
  development:'开发', devices:'设备', emoji:'表情', files:'文件', finance:'财务',
  'food-beverage':'餐饮', gaming:'游戏', home:'家居', layout:'布局', 'letters-digits':'字母数字',
  mail:'邮件', math:'数学', medical:'医疗', multimedia:'多媒体', nature:'自然', navigation:'导航',
  notifications:'通知', people:'人物', photography:'摄影', science:'科学', seasons:'季节',
  security:'安全', shapes:'形状', shopping:'购物', social:'社交', sports:'运动', sustainability:'环保',
  text:'文本', time:'时间', tools:'工具', transportation:'交通', travel:'旅行', weather:'天气'
};
const scenes = {
  all: ['打开', '工作区', 'compass layers feather house search heart bell mail calendar-days folder-open star check camera image send bookmark map-pin circle-user-round grid-2x2 settings file-text pencil cloud-download trash copy share-2 globe shield-check list-music moon sun flag wand-sparkles sparkles palette scan-line heart-handshake flower-2 coffee rocket mountain tree-pine activity umbrella life-buoy gift archive lightbulb'],
  edit: ['编辑', '草稿箱', 'pen-tool pencil undo redo copy clipboard-paste crop blend palette shapes highlighter layout-grid', 'design text layout'],
  travel: ['出发', '行程', 'backpack map map-pin tent plane car hotel train-front mountain camera tickets luggage', 'travel navigation transportation'],
  audio: ['播放', '歌单', 'headphones audio-lines play pause skip-back skip-forward shuffle repeat volume-2 list-music radio disc-3', 'multimedia']
};
const chinese = {
  '搜索':'search', '放大':'zoom-in', '缩小':'zoom-out', '收藏':'star heart bookmark', '星':'star', '爱心':'heart',
  '铃铛':'bell', '通知':'bell', '首页':'house', '主页':'house', '设置':'settings', '菜单':'menu', '指南针':'compass',
  '日历':'calendar', '时间':'clock', '闹钟':'alarm-clock', '确认':'check', '勾':'check', '关闭':'x', '取消':'x',
  '删除':'trash', '下载':'download', '上传':'upload', '保存':'save', '刷新':'refresh', '分享':'share',
  '复制':'copy', '编辑':'pencil pen', '添加':'plus', '用户':'user', '头像':'user', '相机':'camera',
  '图片':'image', '地图':'map', '定位':'map-pin', '音乐':'music', '播放':'play', '暂停':'pause',
  '消息':'message', '聊天':'message', '文件夹':'folder', '发送':'send', '密码':'lock', '太阳':'sun', '月亮':'moon'
};
const toPascal = name => name.split('-').map(x => x[0].toUpperCase() + x.slice(1)).join('');

const options = labels => Object.entries(labels).map(([value, label]) => ({ value, label }));
const groups = options({ all:'全部', edit:'编辑', travel:'旅行', audio:'音乐' });
const choices = options({ all:'全部分类', ...categories });
const colors = { '站点绿':'var(--accent-strong)', '跟随文字':'currentColor', '蓝色':'#4271ef', '青色':'#13986c', '紫色':'#9653ea' };
const limit = 48;

function glyph(name, size = 16, width = 2, color = 'currentColor') {
  return h('svg', { width:size, height:size, viewBox:'0 0 24 24', stroke:color, fill:'none',
    strokeWidth:width, strokeLinecap:'round', strokeLinejoin:'round', 'aria-hidden':true },
    lucide.icons[toPascal(name)].map(([tag, attrs], key) => h(tag, { key, ...attrs })));
}

function Inspector({ name, scene }) {
  const [px, setSize] = useState(24);
  const [width, setWidth] = useState(2);
  const [absolute, setAbsolute] = useState(false);
  const [color, setColor] = useState(colors.站点绿);
  const [notice, setNotice] = useState('');
  const [fallback, setFallback] = useState('');
  const [action, item] = scenes[scene];
  const weight = absolute ? width * 24 / px : width;
  const sample = () => glyph(name, px, weight, color);

  useEffect(() => { setNotice(''); setFallback(''); }, [name, px, width, absolute, color]);
  function reset() {
    setSize(24);
    setWidth(2);
    setAbsolute(false);
    setColor(colors.站点绿);
  }
  function source() {
    const stroke = color === colors.站点绿
      ? getComputedStyle(document.documentElement).getPropertyValue('--accent-strong').trim()
      : color;
    return lucide.createElement(lucide.icons[toPascal(name)], {
      width:px, height:px, stroke, 'stroke-width':weight
    }).outerHTML;
  }
  async function copy() {
    const code = source();
    try {
      await navigator.clipboard.writeText(code);
      setNotice('已复制 ' + name + '.svg');
    } catch {
      setFallback(code);
      setNotice('请手动复制所选代码');
    }
  }
  function download() {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([source()], { type:'image/svg+xml' }));
    link.download = name + '.svg';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  return h('section', { className:'inspector', 'aria-label':'图标试用' },
    h('div', { className:'stage' },
      h('div', { id:'drawing' }, glyph(name, 96, weight, color), h('span', null, '放大预览')),
      h('div', { className:'placements' },
        h('div', { className:'toolbar' }, glyph('panel-left', 17), glyph('search', 17), sample()),
        h('div', { className:'action' }, sample(), action),
        h('div', { className:'row' }, sample(), item, glyph('chevron-right', 17)))),
    h('div', { className:'controls' },
      h('div', { className:'material-toolbar' },
        h('h1', null, name),
        h(Button, { id:'reset', variant:'ghost', size:'sm', onClick:reset }, h(RotateCcw), '重置')),
      h('div', { className:'sliders' },
        h(Slider, { label:'图标尺寸', min:12, max:40, step:1, value:px, onValueChange:setSize, format:n => n + ' px' }),
        h(Slider, { label:'线宽', min:0.5, max:3, step:0.25, value:width, onValueChange:setWidth, format:n => n + (absolute ? ' px' : '') })),
      h('div', { className:'material-toolbar' },
        h(Checkbox, { id:'absolute', label:'绝对线宽', checked:absolute, onCheckedChange:setAbsolute }),
        h('div', { id:'colors', role:'group', 'aria-label':'描边色' },
          Object.entries(colors).map(([label, tint]) => h('button', { key:label, title:label,
            'aria-label':label, 'aria-pressed':tint === color, onClick:() => setColor(tint), style:{ '--swatch':tint } })))),
      h('div', { className:'material-actions' },
        h(Button, { size:'sm', id:'copy', onClick:copy }, glyph('copy'), '复制 SVG'),
        h(Button, { variant:'secondary', size:'sm', id:'download', onClick:download }, h(Download), '下载')),
      h('p', { role:'status' }, notice),
      fallback && h('textarea', { 'aria-label':'SVG 源码', readOnly:true, value:fallback, autoFocus:true, onFocus:e => e.target.select() })));
}

function filter(catalog, scene, query, category) {
  const terms = query.trim().toLowerCase().split(/\s+/);
  const picks = scenes[scene][2].split(' ');
  const groups = scenes[scene][3]?.split(' ');
  const results = [...new Set([...picks, ...Object.keys(catalog)])].filter(name => {
    const [cats, tags] = catalog[name];
    if (groups && !picks.includes(name) && !cats.some(c => groups.includes(c))) return false;
    if (category !== 'all' && !cats.includes(category)) return false;
    const text = [name, name.replaceAll('-', ''), tags, ...cats, ...cats.map(c => categories[c])].join(' ').toLowerCase();
    return terms.every(t => text.includes(t) || chinese[t]?.split(' ').some(part => name.split('-').includes(part) || name.includes(part) && part.length > 1));
  });
  const exact = results.indexOf(query.trim().toLowerCase());
  if (exact > 0) results.unshift(...results.splice(exact, 1));
  return results;
}

const fromUrl = () => new URLSearchParams(location.search).get('demo') || 'all';
const firstIcon = id => scenes[id][2].split(' ')[0];

function App({ catalog }) {
  const [scene, setScene] = useState(() => Object.hasOwn(scenes, fromUrl()) ? fromUrl() : 'all');
  const [active, setActive] = useState(() => firstIcon(scene));
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [page, setPage] = useState(0);
  const current = useRef(scene);
  const bridge = useRef();
  function select(id) {
    if (!Object.hasOwn(scenes, id)) return false;
    current.current = id;
    setScene(id);
    setActive(firstIcon(id));
    setQuery('');
    setCategory('all');
    setPage(0);
    bridge.current?.changed();
    return true;
  }
  useEffect(() => {
    bridge.current = window.AtlasEmbedDemo.connect({
      read: () => current.current,
      select: target => select(target.query?.demo ?? target.id)
    });
    const back = () => select(fromUrl());
    addEventListener('popstate', back);
    return () => {
      removeEventListener('popstate', back);
      bridge.current.dispose();
    };
  }, []);
  const results = filter(catalog, scene, query, category);
  const count = Math.ceil(results.length / limit);
  function choose(name) {
    setActive(name);
    const preview = document.querySelector('.inspector');
    if (preview.getBoundingClientRect().top < 0) preview.scrollIntoView();
  }
  return h('div', { className:'studio' },
    h('header', { className:'material-toolbar' },
      h(SegmentedControl, { options:groups, label:'选图场景', value:scene, onValueChange:select }),
      h('div', { className:'filters' },
        h(SearchField, { id:'query', label:'搜索图标', placeholder:'搜索图标', value:query, onValueChange:value => { setQuery(value); setPage(0); } }),
        h(Select, { id:'category', label:'图标分类', options:choices, value:category, onValueChange:value => { setCategory(value); setPage(0); } }))),
    h(Inspector, { name:active, scene }),
    h('nav', { className:'material-toolbar' },
      h('strong', { 'aria-live':'polite' }, results.length + ' 个图标'),
      count > 1 && h('div', { className:'material-actions' },
        h(Button, { id:'prev', size:'sm', variant:'secondary', disabled:!page, onClick:() => setPage(page - 1) }, '上页'),
        h('span', null, (page + 1) + ' / ' + count),
        h(Button, { id:'next', size:'sm', variant:'secondary', disabled:page + 1 >= count, onClick:() => setPage(page + 1) }, '下页'))),
    h('div', { className:'icons' }, results.slice(page * limit, (page + 1) * limit).map(name =>
      h('button', { key:name, title:name, 'aria-pressed':active === name, onClick:() => choose(name) },
        glyph(name, 30), h('span', null, name)))),
    !results.length && h('p', { className:'empty' }, '没有匹配项，试试切换场景、分类或搜索词。'));
}

const root = createRoot(document.querySelector('main'));
async function init() {
  let catalog;
  try {
    catalog = await (await fetch('demo/catalog.json')).json();
    if (!window.lucide) throw new Error('图标库未载入');
  } catch {
    root.render(h('div', { className:'material-actions' }, '载入失败。', h(Button, { size:'sm', onClick:() => location.reload() }, '重新载入')));
    return;
  }
  root.render(h(App, { catalog }));
}
init();
