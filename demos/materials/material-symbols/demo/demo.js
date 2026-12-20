const $ = selector => document.querySelector(selector);
const modes = { outlined: 'Outlined', rounded: 'Rounded', sharp: 'Sharp' };
const controls = [...document.querySelectorAll('input[type=range]')];
const optics = document.querySelectorAll('[data-opsz]');
const search = $('input[type=search]');
const clearSearch = $('#clear-search');
const sets = {
  界面: 'chat:聊天会话对话框消息 favorite:爱心喜欢收藏 home:主页首页房子 search:搜索查找 settings:设置 notifications:通知铃铛 bookmark:书签收藏 person:个人用户 schedule:时间时钟 share:分享 download:下载 folder:文件夹 add_circle:加新增 edit:编辑 delete:删除 mail:邮件信件 verified:认证 lock:锁定 visibility:查看眼睛 shopping_cart:购物车 menu:菜单 tune:调节过滤 apps:应用 thumb_up:点赞',
  创作: 'interests:兴趣图形 palette:调色板 colors:色彩颜色 music_note:音乐音符 camera_alt:相机拍照 brush:画笔 movie:电影 auto_awesome:星光魔法 draw:绘画 extension:拼图 play_circle:播放 headphones:耳机 video_library:视频 piano:钢琴 image:图片 theater_comedy:戏剧 architecture:建筑几何 shapes:形状图形 deployed_code:立方体代码 rocket_launch:火箭启动',
  出行: 'explore:探索指南针 map:地图 flight:飞机航班 near_me:定位导航 train:火车 sailing:帆船 directions_car:汽车 directions_bike:骑行自行车 camping:露营 restaurant:餐厅美食 beach_access:沙滩雨伞 travel_explore:旅行 public:地球公共',
  自然: 'local_florist:花朵 light_mode:明亮太阳 dark_mode:暗色月亮 pets:宠物脚印 star:星星收藏 bolt:闪电 cloud:云 rainy:下雨 partly_cloudy_day:多云 forest:森林树 park:公园 potted_plant:盆栽植物 landscape:山风景 eco:叶子生态 filter_vintage:花朵复古 cruelty_free:兔子动物'
};
const labels = new Map();
for (const [key, words] of Object.entries(sets)) {
  sets[key] = words.split(' ').map(word => {
    const [name, label] = word.split(':');
    labels.set(name, label);
    return name;
  });
}

const limit = 48;
let mode, bridge, selected, category = '全部', page = 0;
let catalog, results;
const points = new Map();
const petals = Array.from({length:240}, (_, i) => {
  const angle = 2 * Math.PI * i / 240;
  const r = 47.6 + 2.4 * Math.cos(angle * 12);
  return (50 + r * Math.cos(angle)) + '% ' + (50 + r * Math.sin(angle)) + '%';
});
$('.flower').style.setProperty('--petals', petals.join(','));

function clearStatus() {
  $('#status').textContent = '';
  $('textarea').hidden = true;
}

function axes(opsz) {
  return controls.map(input => "'" + input.id + "' " + (input.id === 'opsz' ? opsz : input.value)).join(', ');
}

function syncSlider(input) {
  const min = Number(input.min);
  const max = Number(input.max);
  const val = input.valueAsNumber;
  const pct = max > min ? Math.min(1, Math.max(0, (val - min) / (max - min))) : 0;
  const slider = input.closest('.slider');
  if (slider) {
    slider.style.setProperty('--pct', String(pct));
    if (pct >= 0.94) slider.dataset.end = 'true';
    else delete slider.dataset.end;
  }
  const output = input.closest('.axis')?.querySelector('output');
  if (output) output.value = input.value;
}

function update() {
  for (const input of controls) syncSlider(input);
  $('#workbench').style.setProperty('--axes', axes($('#opsz').value));
  for (const button of optics) {
    button.style.setProperty('--axes', axes(button.dataset.opsz));
    button.setAttribute('aria-pressed', button.dataset.opsz === $('#opsz').value);
  }
  $('#sample').setAttribute('aria-pressed', $('#FILL').valueAsNumber >= .5);
  $('#hint').textContent = $('#FILL').valueAsNumber >= .5 ? '点按切换为镂空' : '点按切换为实心';
  clearStatus();
}

function select(name) {
  selected = name;
  $('#name').textContent = name;
  const point = points.get(name);
  $('#point').textContent = 'U+' + point.toUpperCase();
  $('#shape-note').textContent = name === 'chat'
    ? '留意对话气泡的外框折角与内部横线端头；三种风格均支持独立切换实心填充。'
    : '风格决定外框转角与笔画端头形态，填充状态由下方 FILL 轴独立控制。';
  document.querySelectorAll('.studio .symbol').forEach(symbol => {
    symbol.textContent = String.fromCodePoint(parseInt(point, 16));
    symbol.setAttribute('aria-hidden', 'true');
  });
  document.querySelectorAll('#grid button').forEach(button =>
    button.setAttribute('aria-pressed', points.get(button.value) === point));
  clearStatus();
}

function drawPage() {
  const start = page * limit;
  const grid = $('#grid');
  grid.replaceChildren(...results.slice(start, start + limit).map(name => {
    const button = document.createElement('button');
    button.type = 'button';
    button.title = name + ' · U+' + points.get(name).toUpperCase();
    button.value = name;
    button.setAttribute('aria-pressed', points.get(name) === points.get(selected));
    const icon = document.createElement('span');
    icon.className = 'symbol';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = String.fromCodePoint(parseInt(points.get(name), 16));
    const label = document.createElement('span');
    label.textContent = name;
    button.append(icon, label);
    button.onclick = () => {
      select(name);
      if ($('#sample').getBoundingClientRect().top < 0) $('.studio').scrollIntoView({block:'start'});
    };
    return button;
  }));
  if (!results.length) {
    const message = document.createElement('p');
    message.textContent = '未找到匹配的图标，请尝试英文名称、十六进制码位或切换至「全部」目录。';
    grid.append(message);
  }
  $('#count').textContent = '共 ' + results.length + ' 项';
  $('.pages').hidden = results.length <= limit;
  $('#previous').disabled = page === 0;
  $('#next').disabled = start + limit >= results.length;
  $('#page').textContent = (page + 1) + ' / ' + Math.ceil(results.length / limit);
}

function filter() {
  if (clearSearch) clearSearch.hidden = !search.value.length;
  const query = search.value.toLowerCase().trim().replace(/[ -]+/g,'_');
  const names = sets[category] || catalog;
  const terms = query.split('_');
  const matches = !query ? names : names.filter(name =>
    terms.every(term => name.includes(term) || labels.get(name)?.includes(term))
    || points.get(name) === query.replace(/^u\+/, ''));
  const seen = new Set();
  results = matches.filter(name => {
    const point = points.get(name);
    if (seen.has(point)) return false;
    seen.add(point);
    return true;
  });
  page = 0;
  drawPage();
}

async function loadFace(face) {
  const fonts = await document.fonts.load('400 24px ' + face);
  if (!fonts.length) throw new Error(face + ' 字体加载失败');
}

let pending;
async function changeMode(id) {
  const face = modes[id];
  pending = id;
  if (mode) {
    $('#loading').hidden = false;
    $('#loading').textContent = '正在加载 ' + face + ' 可变字体…';
    try {
      await loadFace(face);
    } catch {
      if (id === pending) failure(face + ' 字体加载失败，请重试', () => changeMode(id));
      return;
    }
  }
  if (id !== pending) return;
  mode = id;
  document.documentElement.style.setProperty('--face', face);
  $('#font').href = 'fonts/' + face + '.woff2';
  document.querySelectorAll('.modes button').forEach(button =>
    button.setAttribute('aria-pressed', button.dataset.mode === mode));
  $('#loading').hidden = true;
  $('#workbench').hidden = false;
  clearStatus();
  bridge?.changed();
}

function failure(text, retry) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = '重新加载';
  button.onclick = retry;
  $('#loading').replaceChildren(text, button);
}

$('#font').onclick = () => { $('#license').hidden = false; };
$('#copy').onclick = async () => {
  const face = modes[mode];
  const code = [
    '<style>',
    '  @font-face { font-family: "Material Symbols ' + face + '"; src: url("./' + face + '.woff2") format("woff2"); font-weight: 100 700; }',
    '  .material-symbol { font: 400 24px/1 "Material Symbols ' + face + '"; font-variation-settings: ' + $('#workbench').style.getPropertyValue('--axes') + '; }',
    '</style>',
    '<span class="material-symbol" aria-hidden="true">&#x' + points.get(selected) + ';</span>'
  ].join('\n');
  try {
    await navigator.clipboard.writeText(code);
    $('#status').textContent = '代码已复制；请将 ' + face + '.woff2 与页面同目录放置，或按需修改 url() 路径。';
  } catch {
    $('textarea').hidden = false;
    $('textarea').value = code;
    $('textarea').select();
    $('#status').textContent = '当前环境不支持自动写入剪贴板，请直接复制下方代码片段。';
  }
};

$('#sample').onclick = () => {
  $('#FILL').value = $('#FILL').valueAsNumber >= .5 ? 0 : 1;
  update();
};
$('#reset').onclick = () => {
  controls.forEach(input => input.value = input.defaultValue);
  update();
};
for (const input of controls) input.oninput = update;
for (const button of optics) {
  button.onclick = () => {
    $('#opsz').value = button.dataset.opsz;
    update();
  };
}
for (const button of document.querySelectorAll('[data-mode]')) {
  button.onclick = () => changeMode(button.dataset.mode);
}
search.oninput = filter;
if (clearSearch) {
  clearSearch.onclick = () => {
    search.value = '';
    filter();
    search.focus();
  };
}
for (const [id, step] of [['previous',-1], ['next',1]]) {
  $('#' + id).onclick = () => {
    page += step;
    drawPage();
    $('.catalog').scrollIntoView({block:'start'});
  };
}

function fromUrl() {
  const id = new URLSearchParams(location.search).get('demo');
  return Object.hasOwn(modes,id) ? id : 'outlined';
}

async function loadCodepoints() {
  const response = await fetch('fonts/codepoints.txt');
  if (!response.ok) throw new Error('图标码位表加载失败');
  return response.text();
}

async function init() {
  const { track } = window.AtlasMaterialLoading;
  const [text] = await Promise.all([
    track(loadCodepoints()),
    ...Object.values(modes).map(face => track(loadFace(face))),
  ]);
  for (const line of text.trim().split(/\r?\n/)) {
    const [name, point] = line.split(' ');
    points.set(name, point);
  }
  const picks = Object.values(sets).flat();
  catalog = [...new Set([...picks, ...points.keys()])];
  for (const key of ['全部', ...Object.keys(sets)]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-pressed', key === category);
    const check = document.createElement('span');
    check.className = 'chip-check glyph';
    check.setAttribute('aria-hidden', 'true');
    check.textContent = '\ue668';
    const label = document.createElement('span');
    label.textContent = key;
    button.append(check, label);
    button.onclick = () => {
      category = key;
      $('nav [aria-pressed=true]').setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-pressed', 'true');
      filter();
    };
    $('nav').append(button);
  }
  select('chat');
  update();
  filter();
  await changeMode(fromUrl());
  bridge = window.AtlasEmbedDemo.connect({
    read: () => mode,
    select: target => changeMode(target.query?.demo ?? target.id),
  });
  addEventListener('popstate', () => changeMode(fromUrl()));
}
window.AtlasMaterialLoading.run(init());
