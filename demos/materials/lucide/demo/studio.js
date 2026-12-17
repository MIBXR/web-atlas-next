const $ = selector => document.querySelector(selector);
const all = selector => document.querySelectorAll(selector);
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
const size = $('#size'), stroke = $('#stroke'), absolute = $('#absolute');
const query = $('#query'), category = $('#category');
const colors = {'跟随文字':'currentColor','红色':'#ed4242','蓝色':'#4271ef','绿色':'#13986c','紫色':'#9653ea'};
const limit = 48;
let scene, active, catalog, results, page, bridge, svgText;
let color = colors.红色;
let blobUrl;

function icon(name, px, weight = 2, tint = 'currentColor') {
  return lucide.createElement(lucide.icons[name], {
    width:px, height:px, stroke:tint, 'stroke-width':weight, 'aria-hidden':'true'
  });
}

function update() {
  const px = size.valueAsNumber;
  const width = stroke.valueAsNumber;
  const weight = absolute.checked ? width * 24 / px : width;
  const key = toPascal(active);
  $('#name').textContent = active;
  $('#drawing').replaceChildren(icon(key, 24, weight, color));
  for (const el of all('.choice')) el.replaceChildren(icon(key, px, weight, color));
  $('output[for=size]').textContent = px + ' px';
  $('output[for=stroke]').textContent = width + (absolute.checked ? ' px' : '');
  for (const button of all('#colors button')) button.setAttribute('aria-pressed', colors[button.title] === color);
  const svg = icon(key, px, weight, color);
  svg.removeAttribute('aria-hidden');
  svgText = svg.outerHTML;
  if (blobUrl) URL.revokeObjectURL(blobUrl);
  blobUrl = URL.createObjectURL(new Blob([svgText], {type:'image/svg+xml'}));
  $('#download').href = blobUrl;
  $('#download').download = active + '.svg';
  $('#notice').textContent = '';
  $('textarea').hidden = true;
}

function paint() {
  const grid = $('.icons');
  grid.replaceChildren();
  $('#count').textContent = results.length + ' 个';
  if (!results.length) {
    const message = document.createElement('p');
    message.textContent = '没有匹配项，试试切换场景、分类或搜索词。';
    grid.append(message);
  }
  for (const name of results.slice(page * limit, (page + 1) * limit)) {
    const button = document.createElement('button');
    button.title = name;
    button.setAttribute('aria-pressed', name === active);
    const caption = document.createElement('span');
    caption.textContent = name;
    button.append(icon(toPascal(name), 26), caption);
    button.onclick = () => {
      active = name;
      $('.icons [aria-pressed=true]')?.setAttribute('aria-pressed', false);
      button.setAttribute('aria-pressed', true);
      update();
      if (matchMedia('(max-width:755px)').matches) $('.inspector').scrollIntoView();
    };
    grid.append(button);
  }
  const count = Math.ceil(results.length / limit);
  $('footer').hidden = count <= 1;
  $('#pages').textContent = (page + 1) + ' / ' + count;
  $('#prev').disabled = !page;
  $('#next').disabled = page + 1 >= count;
}

function filter() {
  const terms = query.value.trim().toLowerCase().split(/\s+/);
  const picks = scenes[scene][2].split(' ');
  const groups = scenes[scene][3]?.split(' ');
  results = [...new Set([...picks, ...Object.keys(catalog)])].filter(name => {
    const [cats, tags] = catalog[name];
    if (groups && !picks.includes(name) && !cats.some(c => groups.includes(c))) return false;
    if (category.value && !cats.includes(category.value)) return false;
    const text = [name, name.replaceAll('-', ''), tags, ...cats, ...cats.map(c => categories[c])].join(' ').toLowerCase();
    return terms.every(t => text.includes(t) || chinese[t]?.split(' ').some(part => name.split('-').includes(part) || name.includes(part) && part.length > 1));
  });
  const exact = results.indexOf(query.value.trim().toLowerCase());
  if (exact > 0) results.unshift(...results.splice(exact, 1));
  page = 0;
  paint();
}

function select(id) {
  scene = Object.hasOwn(scenes, id) ? id : 'all';
  const [action, item, picks] = scenes[scene];
  active = picks.split(' ')[0];
  $('#action').textContent = action;
  $('#item').textContent = item;
  query.value = category.value = '';
  for (const b of all('nav button')) b.setAttribute('aria-pressed', b.dataset.demo === scene);
  filter();
  update();
  bridge?.changed();
}

async function init() {
  try {
    const response = await fetch('demo/catalog.json');
    catalog = await response.json();
    if (!window.lucide) throw new Error('图标库未载入');
  } catch {
    const retry = document.createElement('button');
    retry.textContent = '重新载入';
    retry.onclick = () => location.reload();
    $('#loading').replaceChildren('载入失败。', retry);
    return;
  }
  for (const el of all('[data-i]')) el.append(icon(el.dataset.i, 17));
  for (const [key, label] of Object.entries(categories)) category.add(new Option(label, key));
  for (const [name, value] of Object.entries(colors)) {
    const b = document.createElement('button');
    b.title = name;
    b.setAttribute('aria-label', name);
    b.style.setProperty('--swatch', value);
    b.onclick = () => { color = value; update(); };
    $('#colors').append(b);
  }
  for (const b of all('nav button')) b.onclick = () => select(b.dataset.demo);
  for (const input of [size, stroke, absolute]) input.oninput = update;
  query.oninput = category.onchange = filter;
  $('#reset').onclick = () => {
    size.value = size.defaultValue;
    stroke.value = stroke.defaultValue;
    absolute.checked = false;
    color = colors.红色;
    update();
  };
  for (const [id, step] of [['prev',-1], ['next',1]]) {
    $('#' + id).onclick = () => {
      page += step;
      paint();
      $('.browser').scrollIntoView();
    };
  }
  $('#copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(svgText);
      $('#notice').textContent = '已复制 ' + active + '.svg';
    } catch {
      $('textarea').hidden = false;
      $('textarea').value = svgText;
      $('textarea').select();
      $('#notice').textContent = '请手动复制所选代码';
    }
  };
  const readLocation = () => select(new URLSearchParams(location.search).get('demo'));
  readLocation();
  bridge = window.AtlasEmbedDemo.connect({
    read: () => scene,
    select: target => select(target.query?.demo ?? target.id)
  });
  addEventListener('popstate', readLocation);
  $('#loading').hidden = true;
  $('main').hidden = false;
}
init();
