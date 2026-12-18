const $ = selector => document.querySelector(selector);

const scenarios = {
  pull: {
    tab: '拉取请求',
    tabIcon: 'git-pull-request',
    title: '支持目录键盘导航',
    id: '#128',
    steps: [
      [
        'git-pull-request-draft',
        '草稿',
        '补全方向键移动逻辑 · 虚线分支表示尚未提交审查',
        'muted',
        '<strong>mibxr</strong> 将此拉取请求标为草稿，拟合入 <code class="branch-ref">main</code> ← <code class="branch-ref">feat/keyboard-nav</code>'
      ],
      [
        'git-pull-request',
        '待审查',
        '已就绪并请求评审 · 双分支实线表示开放待审',
        'green',
        '<strong>mibxr</strong> 请求将 3 个提交合并至 <code class="branch-ref">main</code> ← <code class="branch-ref">feat/keyboard-nav</code>'
      ],
      [
        'git-merge',
        '已合并',
        '评审通过并入主干 · 支线流畅汇入主干节点',
        'purple',
        '<strong>mibxr</strong> 已将 3 个提交合并进 <code class="branch-ref">main</code> ← <code class="branch-ref">feat/keyboard-nav</code>'
      ],
      [
        'git-pull-request-closed',
        '已关闭',
        '放弃本次变更，未合入主干 · 分支顶端以叉号收束',
        'red',
        '<strong>mibxr</strong> 未合并即关闭了此拉取请求，原目标 <code class="branch-ref">main</code> ← <code class="branch-ref">feat/keyboard-nav</code>'
      ]
    ]
  },
  issue: {
    tab: '议题',
    tabIcon: 'issue-opened',
    title: '筛选切换后搜索框丢失焦点',
    id: '#96',
    steps: [
      [
        'issue-draft',
        '草稿',
        '整理最小复现路径 · 虚线圆环代表尚未正式发布的草稿',
        'muted',
        '<strong>mibxr</strong> 正在起草议题草稿 · 模块 <code class="branch-ref">atlas/reader</code> <span class="issue-tag">a11y</span>'
      ],
      [
        'issue-opened',
        '已打开',
        '已确认现象，等待排查 · 实线圆环配中心圆点',
        'green',
        '<strong>mibxr</strong> 创建并打开了此议题 · 标签 <span class="issue-tag">a11y</span> <span class="issue-tag">search</span>'
      ],
      [
        'issue-closed',
        '已完成',
        '修复方案经回归验证 · 圆环内嵌确认对勾',
        'purple',
        '<strong>mibxr</strong> 将此议题标记为已完成 · 回归检查通过 <span class="issue-tag">a11y</span>'
      ],
      [
        'issue-reopened',
        '重新打开',
        '窄屏下再次复现 · 虽同为绿色，但以回退箭头标明重启',
        'green',
        '<strong>mibxr</strong> 重新打开了此议题 · 需补充窄屏焦点追踪 <span class="issue-tag">search</span>'
      ]
    ]
  },
  branch: {
    tab: '分支',
    tabIcon: 'git-branch',
    title: 'feature/shortcut',
    id: '',
    steps: [
      [
        'git-branch',
        '新建分支',
        '从主干切出开发线 · 主干节点分叉出独立分支',
        'blue',
        '已基于 <code class="branch-ref">main</code> 创建并检出 <code class="branch-ref">feature/shortcut</code> · 工作区无未提交改动'
      ],
      [
        'git-commit',
        '提交更改',
        '完成快捷键映射 · 时间线上落入新的提交节点',
        'blue',
        '<strong>mibxr</strong> 向 <code class="branch-ref">feature/shortcut</code> 推送了 3 个提交 · 领先 <code class="branch-ref">main</code>'
      ],
      [
        'git-compare',
        '比较差异',
        '检视文件增删变动 · 双向箭头表达双分支对照',
        'blue',
        '正在对比 <code class="branch-ref">main</code> … <code class="branch-ref">feature/shortcut</code> · 涉及 4 个文件变更'
      ],
      [
        'git-merge',
        '合并分支',
        '保留完整提交历史 · 开发分支收口汇入主干',
        'purple',
        '已将 <code class="branch-ref">feature/shortcut</code> 合并回 <code class="branch-ref">main</code> · 主干历史连续完整'
      ]
    ]
  }
};

const sizeOptions = ['', '12', '16', '24', '48', '96'];

const terms = {
  分支: 'git-branch repo-forked', 合并: 'git-merge feed-merged', 提交: 'git-commit',
  对比: 'git-compare diff', 差异: 'diff', 代码: 'code git-', 审查: 'code-review git-pull-request',
  请求: 'pull-request', 草稿: 'draft', 问题: 'issue bug', 议题: 'issue', 仓库: 'repo',
  文件: 'file', 目录: 'directory', 搜索: 'search', 通知: 'bell', 关闭: 'closed x-circle',
  安全: 'shield lock key', 锁: 'lock', 链接: 'link', 评论: 'comment', 箭头: 'arrow chevron',
  用户: 'person people', 收藏: 'star bookmark', 警告: 'alert', 确认: 'check', 发布: 'rocket release',
  标签: 'tag', 下载: 'download', 复制: 'copy', 时间: 'clock history', 终端: 'terminal', 编辑: 'pencil'
};

const query = $('#search-input');
const clearBtn = $('#clear-search');
const fallbackBox = $('#copy-fallback');
const sourceArea = $('#svg-source');
const perPage = 36;

let data;
let names;
let matches = [];
let current;
let scenario;
let height;
let selectedSize = '';
let page = 0;
let bridge;
let timer;

function sortedHeights(name) {
  return Object.keys(data[name].heights).sort((a, b) => Number(a) - Number(b));
}

function nativeHeight(name, preferred = '16') {
  const choices = data[name].heights;
  if (preferred && choices[preferred]) return preferred;
  return sortedHeights(name)[0];
}

function svg(name, h = nativeHeight(name)) {
  const { width, path } = data[name].heights[h];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${h}" viewBox="0 0 ${width} ${h}" fill="currentColor" aria-hidden="true">${path}</svg>`;
}

function setCopyState(copied) {
  $('#copy').innerHTML = copied
    ? `${svg('check', '16')}<span>已复制源码</span>`
    : `${svg('copy', '16')}<span>复制 SVG</span>`;
}

function syncSizeFilterButtons() {
  document.querySelectorAll('#size-filter button').forEach(btn => {
    btn.setAttribute('aria-pressed', btn.dataset.size === selectedSize ? 'true' : 'false');
  });
}

function inspect(name, preferred) {
  current = name;
  height = nativeHeight(name, preferred);
  const { width } = data[name].heights[height];
  const source = svg(name, height);
  const options = sortedHeights(name);

  $('#name').textContent = name;
  $('#dimensions').textContent = `${width} × ${height} px`;
  $('#native').innerHTML = source;
  $('.art').innerHTML = source;
  $('#variant-summary').textContent = `当前 ${height} px · 可选 ${options.length} 档原生高度`;

  $('#variants').innerHTML = options.map(h => {
    const dim = data[name].heights[h];
    return `<button type="button" data-height="${h}" aria-pressed="${h === height}" title="切换至原生 ${dim.width} × ${h} px 路径">${h} px</button>`;
  }).join('');

  $('#download').href = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(source);
  $('#download').download = `${name}-${height}.svg`;
  $('#download').innerHTML = `${svg('download', '16')}<span>下载 SVG</span>`;

  clearTimeout(timer);
  setCopyState(false);
  fallbackBox.hidden = true;

  document.querySelectorAll('#icons .icon-card').forEach(button => {
    button.setAttribute('aria-pressed', button.dataset.name === name ? 'true' : 'false');
  });
}

function step(index) {
  const { steps } = scenarios[scenario];
  const [name, label, , tone, meta] = steps[index];
  const badge = $('#badge');
  badge.className = `state-label tone-${tone}`;
  badge.innerHTML = `${svg(name, '16')}<span>${label}</span>`;
  $('#meta').innerHTML = meta;

  document.querySelectorAll('#timeline .timeline-item').forEach((btn, i) => {
    const active = index === i;
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    const tag = btn.querySelector('.timeline-step-tag');
    if (tag) tag.textContent = active ? '当前检视' : `阶段 ${i + 1}/${steps.length}`;
  });
  inspect(name);
}

function show(id) {
  scenario = Object.hasOwn(scenarios, id) ? id : 'pull';
  const { title, steps, id: number } = scenarios[scenario];

  document.querySelectorAll('.underline-nav .nav-tab').forEach(btn => {
    btn.setAttribute('aria-pressed', btn.dataset.id === scenario ? 'true' : 'false');
  });

  $('#title').innerHTML = number
    ? `${title}<span class="discussion-number">${number}</span>`
    : title;

  $('#timeline').innerHTML = steps.map(([name, label, note, tone], i) => `
    <button type="button" class="timeline-item tone-${tone}" data-index="${i}" aria-pressed="false">
      <span class="timeline-badge">${svg(name, '16')}</span>
      <span class="timeline-card">
        <span class="timeline-top">
          <span class="timeline-title">${label}</span>
          <code class="icon-slug">${name}</code>
          <span class="timeline-step-tag">阶段 ${i + 1}/${steps.length}</span>
        </span>
        <span class="timeline-note">${note}</span>
      </span>
    </button>
  `).join('');

  step(1);
  query.value = '';
  clearBtn.hidden = true;
  selectedSize = '';
  syncSizeFilterButtons();
  filter();
}

function filter() {
  const raw = query.value.trim().toLowerCase();
  clearBtn.hidden = raw.length === 0;
  const words = raw ? raw.split(/\s+/) : [];
  const featured = scenarios[scenario].steps.map(row => row[0]);
  const ordered = new Set([...featured, ...names]);

  matches = [...ordered].filter(name =>
    (!selectedSize || data[name].heights[selectedSize]) &&
    words.every(word =>
      name.includes(word) ||
      data[name].keywords.some(key => key.toLowerCase().includes(word)) ||
      (Object.hasOwn(terms, word) && terms[word].split(' ').some(key => name.includes(key)))
    )
  );
  page = 0;
  draw();
}

function paginationSequence(currentPage, totalPages) {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i);
  const pages = [0];
  const start = Math.max(1, currentPage - 1);
  const end = Math.min(totalPages - 2, currentPage + 1);
  if (start > 1) pages.push('…');
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < totalPages - 2) pages.push('…');
  pages.push(totalPages - 1);
  return pages;
}

function draw() {
  const total = Math.ceil(matches.length / perPage);
  const filtered = Boolean(query.value.trim() || selectedSize);
  $('#count').textContent = filtered
    ? `匹配 ${matches.length} / ${names.length} 项`
    : `共 ${matches.length} 项`;

  const slice = matches.slice(page * perPage, (page + 1) * perPage);
  if (slice.length > 0) {
    $('#icons').innerHTML = slice.map(name => {
      const heights = sortedHeights(name);
      const previewHeight = nativeHeight(name, selectedSize || '24');
      return `
        <button type="button" class="icon-card" data-name="${name}" aria-pressed="${current === name}" title="${name}（支持原生高度：${heights.join(' / ')} px）">
          <span class="icon-card-glyph">${svg(name, previewHeight)}</span>
          <span class="icon-card-text">
            <span class="icon-card-name">${name}</span>
            <span class="icon-card-sizes">${heights.join(' · ')}</span>
          </span>
        </button>
      `;
    }).join('');
  } else {
    $('#icons').innerHTML = `
      <div class="blankslate">
        ${svg('search', '24')}
        <p>当前条件下没有匹配的图标，请更换检索词或放宽原生高度筛选。</p>
        <button type="button" class="btn btn-default" id="reset-filters">重置筛选</button>
      </div>
    `;
  }

  $('footer').hidden = total < 2;
  $('#page').textContent = `${page + 1} / ${total}`;
  $('#prev').disabled = page === 0;
  $('#next').disabled = page + 1 >= total;

  $('#page-numbers').innerHTML = total >= 2
    ? paginationSequence(page, total).map(item => {
        if (item === '…') return '<span class="page-ellipsis" aria-hidden="true">…</span>';
        const isCurrent = item === page;
        return `<button type="button" class="page-btn" data-page="${item}"${isCurrent ? ' aria-current="page"' : ''}>${item + 1}</button>`;
      }).join('')
    : '';
}

function goToPage(nextPage) {
  const total = Math.ceil(matches.length / perPage);
  const clamped = Math.max(0, Math.min(total - 1, nextPage));
  if (clamped === page) return;
  page = clamped;
  draw();
  $('.catalog-toolbar').scrollIntoView({ block: 'nearest' });
}

function fromURL() {
  return new URLSearchParams(location.search).get('demo');
}

async function init() {
  const response = await fetch('vendor/octicons@19.43.0/data.json');
  data = await response.json();
  names = Object.keys(data);

  $('#repo').innerHTML = `${svg('repo', '16')}<span class="repo-owner">atlas</span><span class="repo-slash">/</span><span class="repo-name">reader</span><span class="repo-visibility">Public</span>`;
  $('#repo-meta').innerHTML = `
    <span class="meta-pill">${svg('tag', '16')}<span>Octicons v19.43.0</span></span>
    <span class="meta-pill">${svg('code', '16')}<span>收录图标</span><span class="counter">${names.length}</span></span>
  `;

  $('#glass').innerHTML = svg('search', '16');
  clearBtn.innerHTML = svg('x', '16');
  $('#prev').innerHTML = `${svg('chevron-left', '16')}<span>上一页</span>`;
  $('#next').innerHTML = `<span>下一页</span>${svg('chevron-right', '16')}`;

  $('.underline-nav').innerHTML = Object.entries(scenarios).map(([id, s]) => `
    <button type="button" class="nav-tab" data-id="${id}" aria-pressed="false">
      <span class="nav-tab-inner">
        ${svg(s.tabIcon, '16')}
        <span>${s.tab}</span>
        <span class="counter">${s.steps.length}</span>
      </span>
    </button>
  `).join('');

  $('#size-filter').innerHTML = sizeOptions.map(val => {
    const label = val ? val : '全部';
    const aria = val ? `仅显示含 ${val} px 原生高度的图标` : '显示全部原生高度';
    return `<button type="button" data-size="${val}" aria-pressed="${val === ''}" aria-label="${aria}" title="${aria}">${label}</button>`;
  }).join('');

  $('.underline-nav').onclick = e => {
    const button = e.target.closest('button.nav-tab');
    if (button && scenario !== button.dataset.id) {
      show(button.dataset.id);
      bridge.changed();
    }
  };

  $('#timeline').onclick = e => {
    const button = e.target.closest('button.timeline-item');
    if (button) step(Number(button.dataset.index));
  };

  $('#variants').onclick = e => {
    const button = e.target.closest('button[data-height]');
    if (!button) return;
    inspect(current, button.dataset.height);
    $('#variants [aria-pressed=true]')?.focus({ preventScroll: true });
  };

  $('#size-filter').onclick = e => {
    const button = e.target.closest('button[data-size]');
    if (!button) return;
    selectedSize = button.dataset.size;
    syncSizeFilterButtons();
    filter();
  };

  $('#icons').onclick = e => {
    if (e.target.closest('#reset-filters')) {
      query.value = '';
      selectedSize = '';
      syncSizeFilterButtons();
      filter();
      query.focus();
      return;
    }
    const button = e.target.closest('button.icon-card');
    if (!button) return;
    inspect(button.dataset.name, selectedSize || height);
    $('.inspect-box').scrollIntoView({ block: 'nearest' });
  };

  query.oninput = filter;
  clearBtn.onclick = () => {
    query.value = '';
    filter();
    query.focus();
  };

  $('#prev').onclick = () => goToPage(page - 1);
  $('#next').onclick = () => goToPage(page + 1);
  $('#page-numbers').onclick = e => {
    const button = e.target.closest('button[data-page]');
    if (button) goToPage(Number(button.dataset.page));
  };

  $('#close-fallback').onclick = () => {
    fallbackBox.hidden = true;
  };

  $('#copy').onclick = async () => {
    clearTimeout(timer);
    const source = svg(current, height);
    try {
      await navigator.clipboard.writeText(source);
      fallbackBox.hidden = true;
      setCopyState(true);
      timer = setTimeout(() => setCopyState(false), 1600);
    } catch {
      sourceArea.value = source;
      fallbackBox.hidden = false;
      sourceArea.focus();
      sourceArea.select();
    }
  };

  show(fromURL());
  bridge = window.AtlasEmbedDemo.connect({
    read: () => scenario,
    select: target => show(target.query?.demo ?? target.id)
  });
  addEventListener('popstate', () => show(fromURL()));
}

window.AtlasMaterialLoading.run(init());
