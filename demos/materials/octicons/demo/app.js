const $ = selector => document.querySelector(selector);
const scenarios = {
  pull: {
    tab: '拉取请求', title: '添加键盘导航', id: '#128',
    steps: [
      ['git-pull-request-draft', '草稿', '补全方向键操作', 'muted'],
      ['git-pull-request', '待审查', '请求团队审查', 'green'],
      ['git-merge', '已合并', '并入 main 分支', 'purple'],
      ['git-pull-request-closed', '已关闭', '未合并，保留分支', 'red']
    ]
  },
  issue: {
    tab: '议题', title: '搜索框丢失焦点', id: '#96',
    steps: [
      ['issue-draft', '草稿', '记录复现步骤', 'muted'],
      ['issue-opened', '已打开', '等待问题排查', 'green'],
      ['issue-closed', '已完成', '修复已验证', 'purple'],
      ['issue-reopened', '重新打开', '再次出现问题', 'green']
    ]
  },
  branch: {
    tab: '分支', title: 'feature/shortcut', id: '',
    steps: [
      ['git-branch', '新建分支', '从 main 分出', 'blue'],
      ['git-commit', '提交更改', '绑定快捷键', 'blue'],
      ['git-compare', '比较差异', '检查文件变动', 'blue'],
      ['git-merge', '合并分支', '保留提交历史', 'purple']
    ]
  }
};
const terms = {
  分支: 'git-branch repo-forked', 合并: 'git-merge feed-merged', 提交: 'git-commit',
  对比: 'git-compare diff', 差异: 'diff', 代码: 'code git-', 审查: 'code-review git-pull-request',
  请求: 'pull-request', 草稿: 'draft', 问题: 'issue bug', 议题: 'issue', 仓库: 'repo',
  文件: 'file', 目录: 'directory', 搜索: 'search', 通知: 'bell', 关闭: 'closed x-circle',
  安全: 'shield lock key', 锁: 'lock', 链接: 'link', 评论: 'comment', 箭头: 'arrow chevron',
  用户: 'person people', 收藏: 'star bookmark', 警告: 'alert', 确认: 'check', 发布: 'rocket release',
  标签: 'tag', 下载: 'download', 复制: 'copy', 时间: 'clock history', 终端: 'terminal', 编辑: 'pencil'
};
const query = $('input');
const size = $('select');
const perPage = 36;
let data, names, matches, current, scenario, height, page = 0, bridge, timer;

function nativeHeight(name, preferred = '16') {
  const choices = data[name].heights;
  return choices[preferred] ? preferred : Object.keys(choices)[0];
}

function svg(name, h = nativeHeight(name)) {
  const { width, path } = data[name].heights[h];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${h}" viewBox="0 0 ${width} ${h}" fill="currentColor" aria-hidden="true">${path}</svg>`;
}

function inspect(name, preferred) {
  current = name;
  height = nativeHeight(name, preferred);
  const source = svg(name, height);
  $('#name').textContent = name;
  $('#native').innerHTML = source;
  $('.art').innerHTML = source;
  const options = Object.keys(data[name].heights);
  $('#variants').innerHTML = options.map(h =>
    `<button data-height="${h}" aria-pressed="${h === height}" title="原生 ${data[name].heights[h].width} × ${h}">${h} px</button>`).join('');
  $('#download').href = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(source);
  $('#download').download = name + '-' + height + '.svg';
  $('#copy').textContent = '复制 SVG';
  document.querySelectorAll('#icons button').forEach(button => button.setAttribute('aria-pressed', button.dataset.name === name));
}

function step(index) {
  const { steps } = scenarios[scenario];
  const [name, label, , tone] = steps[index];
  $('#badge').className = tone;
  $('#badge').innerHTML = svg(name) + label;
  document.querySelectorAll('#timeline button').forEach((b, i) => b.setAttribute('aria-pressed', index === i));
  inspect(name);
}

function show(id) {
  scenario = Object.hasOwn(scenarios, id) ? id : 'pull';
  const { title, steps, id: number } = scenarios[scenario];
  document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === scenario));
  $('#title').innerHTML = title + ' <span>' + number + '</span>';
  $('#timeline').innerHTML = steps.map(([name, label, note, tone], i) =>
    `<button class="${tone}" data-index="${i}"><i>${svg(name)}</i><b>${label}</b><span>${note}</span></button>`).join('');
  step(1);
  query.value = size.value = '';
  filter();
}

function filter() {
  const words = query.value.trim().toLowerCase().split(/\s+/);
  const featured = scenarios[scenario].steps.map(row => row[0]);
  const ordered = new Set([...featured, ...names]);
  matches = [...ordered].filter(name => (!size.value || data[name].heights[size.value]) &&
    words.every(word => name.includes(word) || data[name].keywords.some(key => key.toLowerCase().includes(word)) ||
      (Object.hasOwn(terms, word) && terms[word].split(' ').some(key => name.includes(key)))));
  page = 0;
  draw();
}

function draw() {
  const total = Math.ceil(matches.length / perPage);
  $('#count').textContent = matches.length + ' 个';
  $('#icons').innerHTML = matches.slice(page * perPage, (page + 1) * perPage).map(name =>
    `<button data-name="${name}" aria-pressed="${current === name}" title="${name}">${svg(name, nativeHeight(name, size.value || '24'))}<span>${name}</span></button>`).join('') ||
    '<p>没有匹配的图标，请更换关键词或尺寸。</p>';
  $('footer').hidden = total < 2;
  $('#page').textContent = (page + 1) + ' / ' + total;
  $('#prev').disabled = page === 0;
  $('#next').disabled = page + 1 >= total;
}

function move(delta) {
  page += delta;
  draw();
  $('.toolbar').scrollIntoView({block:'nearest'});
}

function fromURL() { return new URLSearchParams(location.search).get('demo'); }

async function init() {
  const response = await fetch('vendor/octicons@19.43.0/data.json');
  data = await response.json();
  names = Object.keys(data);
  $('#repo').innerHTML = svg('repo') + 'atlas <span>/</span> <b>reader</b>';
  $('#glass').innerHTML = svg('search');
  $('#download').innerHTML = svg('download');
  $('nav').innerHTML = Object.entries(scenarios).map(([id, s]) => `<button data-id="${id}">${s.tab}</button>`).join('');
  $('nav').onclick = e => {
    const button = e.target.closest('button');
    if (button && scenario !== button.dataset.id) {
      show(button.dataset.id);
      bridge.changed();
    }
  };
  $('#timeline').onclick = e => {
    const button = e.target.closest('button');
    if (button) step(Number(button.dataset.index));
  };
  $('#variants').onclick = e => {
    if (!e.target.dataset.height) return;
    inspect(current, e.target.dataset.height);
    $('#variants [aria-pressed=true]').focus({preventScroll:true});
  };
  $('#icons').onclick = e => {
    const button = e.target.closest('button');
    if (!button) return;
    inspect(button.dataset.name, size.value || height);
    $('.inspect').scrollIntoView({block:'nearest'});
  };
  query.oninput = size.onchange = filter;
  $('#prev').onclick = () => move(-1);
  $('#next').onclick = () => move(1);
  $('#copy').onclick = async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(svg(current, height));
      $('#copy').textContent = '已复制';
    } catch {
      $('#copy').textContent = '请用下载';
    }
    timer = setTimeout(() => { $('#copy').textContent = '复制 SVG'; }, 1600);
  };
  show(fromURL());
  bridge = window.AtlasEmbedDemo.connect({read: () => scenario, select: target => show(target.query?.demo ?? target.id)});
  addEventListener('popstate', () => show(fromURL()));
  $('#loading').hidden = true;
  $('main').hidden = false;
}
init().catch(() => {
  $('#loading').textContent = '图标目录加载失败，请刷新重试。';
});
