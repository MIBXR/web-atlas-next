import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { createRoot, Button, SearchField, SegmentedControl, Slider, Play, Download } from '@/app/material-controls';
import catalog from 'catalog';

const sets = [
  { value: 'all', label: '全部', first: 'bell heart send party-popper cloud-download sparkles activity clock rocket audio-lines search folder-open git-branch eye palette bookmark bot coffee calendar-check smile shield-check map-pin download layers' },
  { value: 'messages', label: '消息', first: 'send bell mailbox mail-check message-circle-more message-square-check phone-incoming mic users at-sign link-2 attach-file bot-message-square phone-off phone-missed message-circle-plus message-circle-x message-square-dashed' },
  { value: 'files', label: '文件', first: 'folder-open folder-plus folder-check folder-sync folder-down folder-up file-pen-line file-check upload download copy archive file-stack file-text cloud-upload cloud-download cloud-sync shredder' },
  { value: 'git', label: '开发', first: 'git-branch git-merge git-fork git-graph git-compare git-pull-request git-pull-request-closed git-commit-horizontal folder-code terminal webhook server-cog database-backup binary cpu workflow server-crash bot' }
];
const dictionary = {
  '通知 铃铛 提醒 响铃': 'bell', '心 喜欢 收藏': 'heart bookmark', '发送 飞机': 'send airplane', '搜索 查找': 'search',
  '声音 音量 音频': 'audio volume mic', '箭头 方向': 'arrow chevron', '文件夹 目录': 'folder', '文件 文档': 'file folder',
  '消息 对话 聊天': 'message mail', '时钟 时间': 'clock timer', '天气 云': 'cloud sun wind snow', '同步 刷新': 'sync refresh',
  '下载': 'download', '上传': 'upload', '电池': 'battery', '电话': 'phone', '代码 开发 分支 合并': 'git terminal code', '用户 账户': 'user',
  '日历 日期': 'calendar', '成功 完成 勾 校验': 'check', '位置 地图': 'map', '庆祝 礼花': 'party', '火箭': 'rocket', '闪光 星星': 'sparkles',
  '设置': 'cog settings', '锁 安全': 'lock shield', '播放': 'play', '笑脸': 'smile', '颜色 调色板': 'palette', '图表': 'chart', '手势': 'hand'
};
const byName = new Map(catalog.map(item => [item.name, item]));
for (const group of sets) {
  const lead = group.first.split(' ').map(name => byName.get(name));
  group.items = group.value === 'all' ? [...new Set([...lead, ...catalog.sort((a,b) => a.name.localeCompare(b.name))])] : lead;
}

function Glyph({ item, size, play = false, ...props }) {
  const handle = useRef(null);
  useEffect(() => {
    if (!play) return;
    const frame = requestAnimationFrame(() => handle.current?.startAnimation());
    const reset = setTimeout(() => handle.current?.stopAnimation(), 1800);
    return () => { cancelAnimationFrame(frame); clearTimeout(reset); };
  }, [play]);
  return <item.icon ref={handle} size={size} aria-hidden="true" {...props} />;
}

function Tile({ item, selected, choose, reduced }) {
  const handle = useRef(null);
  const play = () => { if (!reduced) handle.current?.startAnimation(); };
  const stop = () => handle.current?.stopAnimation();
  return <button className="tile" aria-pressed={selected}
    onMouseEnter={play} onMouseLeave={stop}
    onFocus={e => { if (e.target.matches(':focus-visible')) play(); }} onBlur={stop}
    onClick={() => choose(item)}>
    <item.icon ref={handle} size={30} aria-hidden="true"/>
    <span>{item.name}</span>
  </button>;
}

function App() {
  const reduced = useReducedMotion();
  const [group, setGroup] = useState(() => sets.find(s => s.value === new URLSearchParams(location.search).get('demo')) || sets[0]);
  const [item, setItem] = useState(group.items[0]);
  const [query, setQuery] = useState('');
  const [size, setSize] = useState(84);
  const [page, setPage] = useState(0);
  const [run, setRun] = useState(0);
  const active = useRef(group.value);
  const bridge = useRef(null);
  const limit = 36;

  function choose(next) {
    setItem(next);
    setRun(value => value + 1);
    const stage = document.querySelector('.inspector');
    if (stage.getBoundingClientRect().top < 0) stage.scrollIntoView({ block: 'start' });
  }
  function select(value) {
    const next = sets.find(s => s.value === value);
    if (!next) return false;
    active.current = value;
    setGroup(next);
    setItem(next.items[0]);
    setRun(0);
    setQuery('');
    setPage(0);
    return true;
  }
  useEffect(() => {
    bridge.current = window.AtlasEmbedDemo.connect({
      read() {
        const params = new URLSearchParams(location.search);
        if (active.current !== 'all' || params.has('demo') || window.AtlasEmbedDemo.hosted) params.set('demo', active.current);
        return { id: active.current, href: 'index.html' + (params.size ? '?' + params : '') };
      },
      select: target => select(target.query?.demo || target.id)
    });
    const restore = () => select(new URLSearchParams(location.search).get('demo') || 'all');
    window.addEventListener('popstate', restore);
    return () => {
      window.removeEventListener('popstate', restore);
      bridge.current.dispose();
    };
  }, []);
  useEffect(() => {
    bridge.current.changed();
  }, [group]);
  const q = query.trim().toLowerCase();
  const words = Object.entries(dictionary).filter(([zh]) => zh.includes(q)).flatMap(([,en]) => en.split(' '));
  const results = q ? group.items.filter(entry => entry.name.includes(q) || entry.keywords.some(word => word.includes(q)) || words.some(w => entry.name.includes(w))) : group.items;
  const begin = page * limit;
  const replay = () => choose(item);

  return <>
    <header>
      <SegmentedControl options={sets} label="使用场景" value={group.value} onValueChange={select} />
      <div className="search"><SearchField label="搜索图标" value={query} placeholder="搜索名称、关键词或中文，如 bell、通知"
        onValueChange={value => { setQuery(value); setPage(0); }} /></div>
    </header>
    <section className="inspector" aria-label="静动态图标对照">
      <div className="stage" style={{ '--size': size + 'px' }}>
        <div className="sample">
          {item.still ? <item.still className="still" size={size} aria-hidden="true"/> : <Glyph item={item} size={size}/>}
          <span>{item.still ? 'Lucide · 静态参照' : '动效组件 · 初始帧'}</span>
        </div>
        <button className="sample motion" onClick={replay} aria-label="重播当前图标动效">
          <Glyph key={item.name + run} item={item} size={size} play={run > 0 || !reduced}/>
          <span>Animated · 动效预览</span>
        </button>
      </div>
      <div className="controls">
        <h1>{item.name}</h1>
        <Slider label="预览尺寸" min={16} max={108} step={2} value={size} onValueChange={setSize} format={n => n + ' px'}/>
        <div className="material-actions">
          <Button size="sm" onClick={replay}><Play/>重播动效</Button>
          <a className="download" href={item.file} download={item.name+'.tsx'}><Download/>下载 TSX</a>
        </div>
      </div>
    </section>
    <nav>
      <div><strong aria-live="polite">共 {results.length} 个图标</strong><span>悬停或聚焦试播，点选进入对照</span></div>
      {results.length > limit && <div className="material-actions">
        <Button variant="secondary" size="sm" disabled={!page} onClick={() => setPage(page-1)}>上一页</Button>
        <span>{page+1} / {Math.ceil(results.length / limit)}</span>
        <Button variant="secondary" size="sm" disabled={begin + limit >= results.length} onClick={() => setPage(page+1)}>下一页</Button>
      </div>}
    </nav>
    <div className="grid">{results.slice(begin,begin + limit).map(entry =>
      <Tile key={entry.name} item={entry} selected={item === entry} choose={choose} reduced={reduced} />
    )}</div>
    {!results.length && <p className="empty">当前场景未找到匹配图标，可尝试英文名称，或切换至「全部」检索。</p>}
  </>;
}
createRoot(document.querySelector('main')).render(<App/>);
