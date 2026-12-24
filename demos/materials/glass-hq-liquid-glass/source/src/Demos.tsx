import {
  GlassButton,
  GlassContextMenu,
  GlassContextMenuTrigger,
  GlassGroup,
  GlassMenu,
  GlassMenuItem,
  GlassMenuPopup,
  GlassMenuSeparator,
  GlassMenuSubmenu,
  GlassMenuSubmenuPopup,
  GlassMenuSubmenuTrigger,
  GlassMenuTrigger,
  GlassPad,
  GlassProgressiveBlur,
  GlassSegmented,
  GlassSegmentedItem,
  GlassSlider,
  GlassSurface,
  GlassSwitch,
  GlassTab,
  GlassTabBar,
  GlassToolbar,
  GlassToolbarButton,
  GlassToolbarSeparator,
  GlassToolbarSpacer,
} from '@glass-hq/liquid-glass/react';
import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { ALBUMS, NOW_PLAYING } from './data';
import { DemoFrame, useDemoLook } from './DemoFrame';
import {
  AlignCenterIcon,
  AlignEndIcon,
  AlignStartIcon,
  ArrowUpRightIcon,
  ChatIcon,
  ContinuousIcon,
  DownloadIcon,
  GridIcon,
  HeartIcon,
  HomeIcon,
  InboxIcon,
  LayoutNormalIcon,
  LayoutSeparatorIcon,
  LayoutSpacerIcon,
  ListIcon,
  MoreIcon,
  NextIcon,
  PauseIcon,
  PlayIcon,
  PrevIcon,
  RowsIcon,
  SearchIcon,
  ShareIcon,
  ShuffleIcon,
  SteppedIcon,
  TrashIcon,
  UserIcon,
  VolumeIcon,
} from './icons';

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function insideCircle(pt: { x: number; y: number }) {
  const dx = pt.x - 0.5;
  const dy = pt.y - 0.5;
  const r = Math.hypot(dx, dy);
  const maxR = 0.48;
  if (r <= maxR) return pt;
  return { x: 0.5 + (dx / r) * maxR, y: 0.5 + (dy / r) * maxR };
}

function wheelPointToHex(pt: { x: number; y: number }): string {
  const dx = pt.x - 0.5;
  const dy = pt.y - 0.5;
  // Match CSS conic-gradient(from 0deg): 0deg is top (12 o'clock), clockwise
  const angle = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
  const sat = Math.min(1, Math.hypot(dx, dy) / 0.48);
  const h = angle / 60;
  const c = sat;
  const x = c * (1 - Math.abs((h % 2) - 1));
  let r = 0, g = 0, b = 0;
  if (h < 1) [r, g, b] = [c, x, 0];
  else if (h < 2) [r, g, b] = [x, c, 0];
  else if (h < 3) [r, g, b] = [0, c, x];
  else if (h < 4) [r, g, b] = [0, x, c];
  else if (h < 5) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const m = 1 - c;
  const toHex = (v: number) =>
    Math.round((v + m) * 255)
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/* 1. Surface: Draggable Now Playing Card */
export function SurfaceDemo({ pageTheme }: { pageTheme: 'light' | 'dark' }) {
  const look = useDemoLook(pageTheme);
  const [liked, setLiked] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState<number>(NOW_PLAYING.initialTime);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setElapsed((t) => (t + 1 < NOW_PLAYING.duration ? t + 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [playing]);

  const clamp = (x: number, y: number) => ({
    x: Math.max(-150, Math.min(150, x)),
    y: Math.max(-100, Math.min(100, y)),
  });

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { startX: e.clientX, startY: e.clientY, origX: pos.x, origY: pos.y };
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    setPos(
      clamp(
        dragRef.current.origX + (e.clientX - dragRef.current.startX),
        dragRef.current.origY + (e.clientY - dragRef.current.startY),
      ),
    );
  };

  const onPointerUp = () => {
    dragRef.current = null;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 24 : 10;
    if (e.key === 'ArrowLeft') { e.preventDefault(); setPos((p) => clamp(p.x - step, p.y)); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); setPos((p) => clamp(p.x + step, p.y)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setPos((p) => clamp(p.x, p.y - step)); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setPos((p) => clamp(p.x, p.y + step)); }
  };

  const pct = (elapsed / NOW_PLAYING.duration) * 100;

  return (
    <DemoFrame look={look}>
      <div
        className="player-drag-wrap"
        style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)` }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
        tabIndex={0}
        role="region"
        aria-label="正在播放。可拖动或用方向键移动。"
      >
        <GlassSurface
          radius={32}
          tint={look.tint}
          className={`player-card ${look.brightInk ? 'ink-bright' : ''}`}
        >
          <div className="player-top">
            <img
              className="player-cover"
              src={NOW_PLAYING.art}
              alt="专辑《Random Access Memories》封面"
              draggable={false}
            />
            <div className="player-meta">
              <div className="player-title">{NOW_PLAYING.title}</div>
              <div className="player-artist">{NOW_PLAYING.artist}</div>
            </div>
            <GlassButton
              className="round-btn player-like"
              tint={look.tint}
              aria-label={liked ? '从收藏中移除' : '添加到收藏'}
              onClick={() => setLiked((v) => !v)}
            >
              <HeartIcon size={17} filled={liked} style={liked ? { color: '#ff2d55' } : undefined} />
            </GlassButton>
          </div>
          <div className="player-progress-bar" aria-hidden="true">
            <div className="player-progress-fill" style={{ width: `${pct}%` }} />
          </div>
          <div className="player-bottom">
            <span className="player-time">{formatTime(elapsed)}</span>
            <button
              type="button"
              className="player-play-btn"
              aria-label={playing ? '暂停' : '播放'}
              onClick={() => setPlaying((v) => !v)}
            >
              {playing ? <PauseIcon size={18} /> : <PlayIcon size={18} />}
            </button>
            <span className="player-time">{formatTime(NOW_PLAYING.duration)}</span>
          </div>
        </GlassSurface>
      </div>
    </DemoFrame>
  );
}

/* 2. Button */
export function ButtonDemo({ pageTheme }: { pageTheme: 'light' | 'dark' }) {
  const look = useDemoLook(pageTheme);
  return (
    <DemoFrame look={look}>
      <GlassButton
        tint={look.tint}
        className={`cta-glass-btn ${look.brightInk ? 'ink-bright' : ''}`}
      >
        <span>开始使用</span>
        <ArrowUpRightIcon size={15} />
      </GlassButton>
    </DemoFrame>
  );
}

/* 3. Toolbar with 4 layout modes */
export function ToolbarDemo({ pageTheme }: { pageTheme: 'light' | 'dark' }) {
  const look = useDemoLook(pageTheme);
  const [layout, setLayout] = useState<'normal' | 'separator' | 'spacer' | 'menu'>('normal');
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [liked, setLiked] = useState(false);

  const controls = (
    <GlassSegmented
      glass
      value={layout}
      onValueChange={(v) => setLayout(v as typeof layout)}
      aria-label="布局"
    >
      <GlassSegmentedItem value="normal" aria-label="标准">
        <LayoutNormalIcon size={16} />
      </GlassSegmentedItem>
      <GlassSegmentedItem value="separator" aria-label="带分隔线">
        <LayoutSeparatorIcon size={16} />
      </GlassSegmentedItem>
      <GlassSegmentedItem value="spacer" aria-label="带间隔">
        <LayoutSpacerIcon size={16} />
      </GlassSegmentedItem>
      <GlassSegmentedItem value="menu" aria-label="带菜单">
        <MoreIcon size={16} />
      </GlassSegmentedItem>
    </GlassSegmented>
  );

  return (
    <DemoFrame look={look} controls={controls}>
      <GlassToolbar
        aria-label="播放控制"
        tint={look.tint}
        className={look.brightInk ? 'ink-bright' : ''}
      >
        <GlassToolbarButton
          aria-label={playing ? '暂停' : '播放'}
          onClick={() => setPlaying((v) => !v)}
        >
          {playing ? <PauseIcon size={17} /> : <PlayIcon size={17} />}
        </GlassToolbarButton>
        <GlassToolbarButton
          aria-label={muted ? '取消静音' : '静音'}
          onClick={() => setMuted((v) => !v)}
        >
          <VolumeIcon size={17} muted={muted} />
        </GlassToolbarButton>
        {layout === 'separator' && <GlassToolbarSeparator />}
        {layout === 'spacer' && <GlassToolbarSpacer />}
        <GlassToolbarButton
          aria-label={liked ? '从收藏中移除' : '添加到收藏'}
          onClick={() => setLiked((v) => !v)}
        >
          <HeartIcon size={17} filled={liked} style={liked ? { color: '#ff2d55' } : undefined} />
        </GlassToolbarButton>
        {layout === 'menu' && (
          <>
            <GlassToolbarSpacer />
            <GlassMenu>
              <GlassMenuTrigger render={<GlassToolbarButton />} aria-label="播放选项">
                <MoreIcon size={17} />
              </GlassMenuTrigger>
              <GlassMenuPopup aria-label="播放选项">
                <GlassMenuItem icon={<HeartIcon size={16} />} onSelect={() => setLiked((v) => !v)}>
                  收藏到资料库
                </GlassMenuItem>
                <GlassMenuItem icon={<ShareIcon size={16} />}>分享</GlassMenuItem>
                <GlassMenuItem icon={<DownloadIcon size={16} />}>下载</GlassMenuItem>
                <GlassMenuSeparator />
                <GlassMenuItem icon={<TrashIcon size={16} />} destructive>
                  移除
                </GlassMenuItem>
              </GlassMenuPopup>
            </GlassMenu>
          </>
        )}
      </GlassToolbar>
    </DemoFrame>
  );
}

/* 4. Tab bar inside GlassGroup */
export function TabBarDemo({ pageTheme }: { pageTheme: 'light' | 'dark' }) {
  const look = useDemoLook(pageTheme);
  const [tab, setTab] = useState('home');

  return (
    <DemoFrame look={look}>
      <GlassGroup
        spacing={6}
        tint={look.tint}
        className={`tabs-group ${look.brightInk ? 'ink-bright' : ''}`}
      >
        <GlassTabBar value={tab} onValueChange={setTab} aria-label="标签栏">
          <GlassTab value="home" icon={<HomeIcon size={20} />} label="首页" />
          <GlassTab value="messages" icon={<ChatIcon size={20} />} label="消息" />
          <GlassTab value="inbox" icon={<InboxIcon size={20} />} label="收件箱" />
          <GlassTab value="profile" icon={<UserIcon size={20} />} label="个人资料" />
        </GlassTabBar>
        <GlassButton className="round-btn tabs-search-btn" aria-label="搜索">
          <SearchIcon size={19} />
        </GlassButton>
      </GlassGroup>
    </DemoFrame>
  );
}

/* 5. Segmented control */
export function SegmentedDemo({ pageTheme }: { pageTheme: 'light' | 'dark' }) {
  const look = useDemoLook(pageTheme);
  const [period, setPeriod] = useState('week');

  return (
    <DemoFrame look={look} showColors={false}>
      <GlassSegmented glass value={period} onValueChange={setPeriod} aria-label="周期">
        <GlassSegmentedItem value="day">日</GlassSegmentedItem>
        <GlassSegmentedItem value="week">周</GlassSegmentedItem>
        <GlassSegmentedItem value="month">月</GlassSegmentedItem>
      </GlassSegmented>
    </DemoFrame>
  );
}

/* 6. Menu & Submenu (+ Context menu on stage) */
export function MenuDemo({ pageTheme }: { pageTheme: 'light' | 'dark' }) {
  const look = useDemoLook(pageTheme);
  const [align, setAlign] = useState<'start' | 'center' | 'end'>('center');
  const [playlist, setPlaylist] = useState('Currents');

  const menuRows = (
    <>
      <GlassMenuItem icon={<HeartIcon size={16} />}>收藏到资料库</GlassMenuItem>
      <GlassMenuSubmenu>
        <GlassMenuSubmenuTrigger icon={<ListIcon size={16} />}>添加至播放列表</GlassMenuSubmenuTrigger>
        <GlassMenuSubmenuPopup>
          {['Currents', 'Late Night', 'Road Trip'].map((name) => (
            <GlassMenuItem
              key={name}
              checked={playlist === name}
              onSelect={() => setPlaylist(name)}
            >
              {name}
            </GlassMenuItem>
          ))}
        </GlassMenuSubmenuPopup>
      </GlassMenuSubmenu>
      <GlassMenuItem icon={<ShareIcon size={16} />}>分享</GlassMenuItem>
      <GlassMenuItem icon={<DownloadIcon size={16} />}>下载</GlassMenuItem>
      <GlassMenuSeparator />
      <GlassMenuItem icon={<TrashIcon size={16} />} destructive>
        移除
      </GlassMenuItem>
    </>
  );

  const controls = (
    <GlassSegmented
      glass
      value={align}
      onValueChange={(v) => setAlign(v as typeof align)}
      aria-label="对齐方式"
    >
      <GlassSegmentedItem value="start" aria-label="左对齐">
        <AlignStartIcon size={16} />
      </GlassSegmentedItem>
      <GlassSegmentedItem value="center" aria-label="居中对齐">
        <AlignCenterIcon size={16} />
      </GlassSegmentedItem>
      <GlassSegmentedItem value="end" aria-label="右对齐">
        <AlignEndIcon size={16} />
      </GlassSegmentedItem>
    </GlassSegmented>
  );

  return (
    <DemoFrame look={look} controls={controls}>
      <GlassContextMenu>
        <GlassContextMenuTrigger className="menu-context-area">
          <GlassMenu>
            <GlassMenuTrigger
              tint={look.tint}
              className={`round-btn ${look.brightInk ? 'ink-bright' : ''}`}
              aria-label="更多操作"
            >
              <MoreIcon size={18} />
            </GlassMenuTrigger>
            <GlassMenuPopup align={align} aria-label="更多操作">
              {menuRows}
            </GlassMenuPopup>
          </GlassMenu>
          <span className="menu-hint">点击按钮展开菜单，或在区域内右键唤起上下文菜单</span>
        </GlassContextMenuTrigger>
        <GlassMenuPopup aria-label="上下文菜单">{menuRows}</GlassMenuPopup>
      </GlassContextMenu>
    </DemoFrame>
  );
}

/* 7. Switch */
export function SwitchDemo({ pageTheme }: { pageTheme: 'light' | 'dark' }) {
  const look = useDemoLook(pageTheme);
  const [on, setOn] = useState(true);

  return (
    <DemoFrame look={look} showMaterials={false}>
      <GlassSwitch checked={on} onCheckedChange={setOn} tint={look.tint} aria-label="开关" />
    </DemoFrame>
  );
}

/* 8. Slider (Continuous / Stepped) */
export function SliderDemo({ pageTheme }: { pageTheme: 'light' | 'dark' }) {
  const look = useDemoLook(pageTheme);
  const [mode, setMode] = useState<'continuous' | 'stepped'>('continuous');
  const [value, setValue] = useState(50);

  const stepped = mode === 'stepped';
  const shownValue = stepped ? Math.round(value / 25) * 25 : value;

  const controls = (
    <GlassSegmented
      glass
      value={mode}
      onValueChange={(v) => setMode(v as typeof mode)}
      aria-label="步进模式"
    >
      <GlassSegmentedItem value="continuous" aria-label="连续">
        <ContinuousIcon size={16} />
      </GlassSegmentedItem>
      <GlassSegmentedItem value="stepped" aria-label="分步">
        <SteppedIcon size={16} />
      </GlassSegmentedItem>
    </GlassSegmented>
  );

  return (
    <DemoFrame look={look} showMaterials={false} controls={controls}>
      <div className="slider-stage-wrap">
        <GlassSlider
          value={shownValue}
          onValueChange={setValue}
          step={stepped ? 25 : 0}
          ticks={stepped}
          tint={look.tint}
          aria-label="滑块"
        />
      </div>
    </DemoFrame>
  );
}

/* 9. Color Picker with GlassPad */
export function ColorPickerDemo({ pageTheme }: { pageTheme: 'light' | 'dark' }) {
  const look = useDemoLook(pageTheme);
  // Start near vivid green (#66FF66 area like reference)
  const [at, setAt] = useState({ x: 0.36, y: 0.72 });
  const hex = wheelPointToHex(at);

  return (
    <DemoFrame look={look} showMaterials={false} showColors={false}>
      <div className="color-picker-wrap">
        <GlassPad
          className="color-wheel"
          value={at}
          onValueChange={(next) => setAt(insideCircle(next))}
          aria-label="颜色选择器"
          style={{ ['--lg-pad-fill' as string]: hex }}
        />
        <div className="color-readout">
          <span className="color-dot" style={{ background: hex }} aria-hidden="true" />
          <span className="color-hex">{hex}</span>
        </div>
      </div>
    </DemoFrame>
  );
}

/* 10. Progressive Blur: 19-Album Music Library + Floating Glass Player Bar */
export function ProgressiveBlurDemo({ pageTheme }: { pageTheme: 'light' | 'dark' }) {
  const look = useDemoLook(pageTheme);
  const [view, setView] = useState<'grid' | 'row'>('grid');
  const [trackIndex, setTrackIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);

  const current = ALBUMS[trackIndex] ?? ALBUMS[0];
  const trackName = trackIndex === 0 ? NOW_PLAYING.title : current.title;

  const stepTrack = (delta: number) => {
    setTrackIndex((i) => (i + delta + ALBUMS.length) % ALBUMS.length);
  };

  return (
    <DemoFrame
      look={look}
      showPhoto={false}
      className="library-frame"
    >
      <div className="library-shell">
        {/* Top bar */}
        <div className="library-header">
          <div className="library-header-left">
            <h3 className="library-heading">素材库</h3>
            <GlassSegmented
              glass
              value={view}
              onValueChange={(v) => setView(v as 'grid' | 'row')}
              aria-label="素材库布局"
            >
              <GlassSegmentedItem value="grid" aria-label="网格视图">
                <GridIcon size={15} />
              </GlassSegmentedItem>
              <GlassSegmentedItem value="row" aria-label="列表视图">
                <RowsIcon size={15} />
              </GlassSegmentedItem>
            </GlassSegmented>
          </div>
        </div>

        {/* Scrolling content inside GlassProgressiveBlur */}
        <GlassProgressiveBlur top={88} bottom={88} className="library-blur-wrap">
          <div className={`library-scroller ${view === 'row' ? 'is-row' : 'is-grid'}`}>
            {ALBUMS.map((album, idx) => (
              <button
                key={album.title}
                type="button"
                className={`album-item ${idx === trackIndex ? 'is-active' : ''}`}
                onClick={() => {
                  setTrackIndex(idx);
                  setPlaying(true);
                }}
              >
                <img
                  className="album-art"
                  src={album.art}
                  alt={album.title}
                  loading="lazy"
                  draggable={false}
                />
                <div className="album-info">
                  <div className="album-title">{album.title}</div>
                  <div className="album-artist">{album.artist}</div>
                </div>
              </button>
            ))}
          </div>
        </GlassProgressiveBlur>

        {/* Bottom floating liquid glass mini-player */}
        <div className="library-dock">
          <GlassSurface
            radius="capsule"
            tint={look.tint}
            className={`library-player ${look.brightInk ? 'ink-bright' : ''}`}
          >
            <div className="library-player-controls">
              <button
                type="button"
                className={`lp-icon-btn ${shuffle ? 'is-on' : ''}`}
                aria-label="随机播放"
                onClick={() => setShuffle((v) => !v)}
              >
                <ShuffleIcon size={15} />
              </button>
              <button
                type="button"
                className="lp-icon-btn"
                aria-label="上一首"
                onClick={() => stepTrack(-1)}
              >
                <PrevIcon size={15} />
              </button>
              <button
                type="button"
                className="lp-icon-btn lp-play"
                aria-label={playing ? '暂停' : '播放'}
                onClick={() => setPlaying((v) => !v)}
              >
                {playing ? <PauseIcon size={16} /> : <PlayIcon size={16} />}
              </button>
              <button
                type="button"
                className="lp-icon-btn"
                aria-label="下一首"
                onClick={() => stepTrack(1)}
              >
                <NextIcon size={15} />
              </button>
            </div>

            <div className="library-player-now">
              <img className="lp-cover" src={current.art} alt="" draggable={false} />
              <div className="lp-meta">
                <div className="lp-title">{trackName}</div>
                <div className="lp-artist">{current.artist}</div>
              </div>
            </div>

            <div className="library-player-right">
              <button
                type="button"
                className="lp-icon-btn"
                aria-label={muted ? '取消静音' : '静音'}
                onClick={() => setMuted((v) => !v)}
              >
                <VolumeIcon size={15} muted={muted} />
              </button>
            </div>
          </GlassSurface>
        </div>
      </div>
    </DemoFrame>
  );
}
