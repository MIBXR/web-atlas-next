import { glass } from '@glass-hq/liquid-glass';
import {
  GlassButton,
  GlassMenu,
  GlassMenuItem,
  GlassMenuPopup,
  GlassMenuTrigger,
  GlassProvider,
  GlassSurface,
  GlassTab,
  GlassTabBar,
} from '@glass-hq/liquid-glass/react';
import { useEffect, useRef, useState } from 'react';
import { PHOTO_ASSETS } from './data';
import { useDemoLook } from './DemoFrame';
import { ChatIcon, HomeIcon, InboxIcon, LayersIcon, MoreIcon, UserIcon } from './icons';

type BackdropId =
  | 'video'
  | 'canvas'
  | 'text'
  | 'moving'
  | 'other-glass'
  | 'frost'
  | 'stripes'
  | 'grid'
  | 'iframe';

type SpecimenId = 'vanilla' | 'sizes' | 'tabs' | 'overlays';

const BACKDROPS: Array<{ id: BackdropId; label: string; note: string }> = [
  { id: 'video', label: '实时视频', note: '按帧拷贝 <video> 画面至瓦片，穿透折射播放中的视频' },
  { id: 'canvas', label: '2D Canvas 动画', note: '实时捕获 60fps Canvas 绘制内容' },
  { id: 'text', label: '长文排版', note: '真实文本与链接在玻璃边缘产生折射与清晰可读对比' },
  { id: 'moving', label: '运动渐变条', note: 'CSS 动画元素滑过玻璃背后时的同帧跟踪' },
  { id: 'other-glass', label: '多层玻璃叠加', note: '玻璃透过另一层玻璃叠加合成' },
  { id: 'frost', label: 'backdrop-filter 叠层', note: '页面已有 CSS 磨砂层时继续叠加液态玻璃' },
  { id: 'stripes', label: '高对比彩条', note: '直观检验折射边缘弯曲与色散强度' },
  { id: 'grid', label: '24px 细网格', note: '检验微透镜折射几何与 1px 线条清晰度' },
  { id: 'iframe', label: 'iframe 边界', note: '能力边界验证：跨域/同源 iframe 内部内容不会透过玻璃显示' },
];

const SPECIMENS: Array<{ id: SpecimenId; label: string }> = [
  { id: 'vanilla', label: '无框架 glass()' },
  { id: 'sizes', label: '多尺寸自适应' },
  { id: 'tabs', label: '标签栏穿透' },
  { id: 'overlays', label: 'Dialog & Popover' },
];

const ARTICLE_COPY =
  'The light comes over the ridge a little later every morning, and by noon the whole valley is warm. Then the shade crosses the river, and one after the other the windows turn gold. ';

function LiveCanvasBackdrop() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const draw = (now: number) => {
      const t = reduced ? 1200 : now;
      const g = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      g.addColorStop(0, '#0f2035');
      g.addColorStop(1, '#1d3b58');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#ffdd33';
      ctx.beginPath();
      ctx.roundRect(260 + 200 * Math.sin(t / 700), 110, 120, 220, 24);
      ctx.fill();

      ctx.fillStyle = '#ff3b81';
      ctx.beginPath();
      ctx.arc(320 + 180 * Math.cos(t / 950), 230 + 70 * Math.sin(t / 600), 68, 0, Math.PI * 2);
      ctx.fill();

      if (!reduced) raf = requestAnimationFrame(draw);
    };
    draw(0);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={ref} width={640} height={440} className="lab-bg-media" />;
}

function VanillaGlassCard({
  material,
  appearance,
  tint,
}: {
  material: 'regular' | 'clear';
  appearance: 'light' | 'dark';
  tint?: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<ReturnType<typeof glass> | null>(null);
  const [tone, setTone] = useState<'light' | 'dark'>(appearance);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const h = glass(el, { radius: 28, interactive: true, material, appearance, tint });
    handleRef.current = h;
    setTone(h.tone);
    const stop = h.onTone(() => setTone(h.tone));
    return () => {
      stop();
      h.remove();
      handleRef.current = null;
    };
  }, []);

  useEffect(() => {
    handleRef.current?.update({ radius: 28, interactive: true, material, appearance, tint });
  }, [material, appearance, tint]);

  return (
    <div ref={cardRef} className="vanilla-glass-card">
      <div className="vanilla-eyebrow">glass(el, options)</div>
      <div className="vanilla-title">框架无关原生玻璃</div>
      <div className="vanilla-meta">当前实时 tone：{tone} · 按下可体验形变与倾斜</div>
    </div>
  );
}

export function BackdropsLab({ pageTheme }: { pageTheme: 'light' | 'dark' }) {
  const look = useDemoLook(pageTheme);
  const [backdrop, setBackdrop] = useState<BackdropId>('video');
  const [specimen, setSpecimen] = useState<SpecimenId>('vanilla');
  const [sizeMode, setSizeMode] = useState<'mouse' | 'touch'>('mouse');
  const [tab, setTab] = useState('home');
  const dialogRef = useRef<HTMLDialogElement>(null);

  const currentBackdrop = BACKDROPS.find((b) => b.id === backdrop) ?? BACKDROPS[0];
  const currentSpecimen = SPECIMENS.find((s) => s.id === specimen) ?? SPECIMENS[0];

  return (
    <div
      className={`demo-frame lab-frame ${look.appearance === 'dark' ? 'is-dark' : 'is-light'}`}
      style={{ colorScheme: look.appearance }}
      data-lg-sizes={sizeMode}
    >
      {/* Real dynamic backdrop layer under the glass */}
      <div className="lab-backdrop-layer">
        {backdrop === 'video' && (
          <video
            className="lab-bg-media"
            src={PHOTO_ASSETS.labClip}
            muted
            loop
            autoPlay
            playsInline
          />
        )}
        {backdrop === 'canvas' && <LiveCanvasBackdrop />}
        {backdrop === 'text' && (
          <div className="lab-bg-text">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="lab-bg-text-block">
                <h4>Morning {i + 1}</h4>
                <p>{ARTICLE_COPY}</p>
              </div>
            ))}
          </div>
        )}
        {backdrop === 'moving' && (
          <div className="lab-bg-moving-wrap">
            <img
              className="lab-bg-media"
              src={look.appearance === 'dark' ? PHOTO_ASSETS.labNight : PHOTO_ASSETS.labDay}
              alt=""
            />
            <div className="lab-moving-bar" />
          </div>
        )}
        {backdrop === 'other-glass' && (
          <div className="lab-bg-other-glass">
            <img
              className="lab-bg-media"
              src={look.appearance === 'dark' ? PHOTO_ASSETS.labNight : PHOTO_ASSETS.labDay}
              alt=""
            />
            <GlassProvider material="regular" appearance={look.appearance}>
              <GlassSurface radius={36} className="lab-under-glass">
                <span>底层 GlassSurface</span>
              </GlassSurface>
            </GlassProvider>
          </div>
        )}
        {backdrop === 'frost' && (
          <div className="lab-bg-frost-wrap">
            <div className="lab-bg-text">
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} className="lab-bg-text-block">
                  <h4>Morning {i + 1}</h4>
                  <p>{ARTICLE_COPY}</p>
                </div>
              ))}
            </div>
            <div className="lab-css-frost" />
          </div>
        )}
        {backdrop === 'stripes' && <div className="lab-bg-stripes" />}
        {backdrop === 'grid' && <div className="lab-bg-grid" />}
        {backdrop === 'iframe' && (
          <iframe
            className="lab-bg-media lab-bg-iframe"
            title="iframe boundary demo"
            srcDoc="<!doctype html><body style='margin:0;height:100vh;display:grid;place-items:center;background:linear-gradient(135deg,#ffd60a,#ff9500);font:600 22px system-ui;color:#111'>iframe 内容（按浏览器安全限制不可穿透玻璃）</body>"
          />
        )}
      </div>

      <GlassProvider material={look.material} appearance={look.appearance}>
        {/* Top bar using @glass-hq/liquid-glass controls itself */}
        <div className="lab-topbar">
          <div className="lab-topbar-left">
            <GlassMenu>
              <GlassMenuTrigger>
                <LayersIcon size={15} />
                <span>背景：{currentBackdrop.label}</span>
              </GlassMenuTrigger>
              <GlassMenuPopup align="start" aria-label="切换底层背景">
                {BACKDROPS.map((item) => (
                  <GlassMenuItem
                    key={item.id}
                    role="menuitemradio"
                    checked={item.id === backdrop}
                    onSelect={() => setBackdrop(item.id)}
                  >
                    {item.label}
                  </GlassMenuItem>
                ))}
              </GlassMenuPopup>
            </GlassMenu>

            <GlassMenu>
              <GlassMenuTrigger>
                <span>样本：{currentSpecimen.label}</span>
              </GlassMenuTrigger>
              <GlassMenuPopup align="start" aria-label="切换测试样本">
                {SPECIMENS.map((item) => (
                  <GlassMenuItem
                    key={item.id}
                    role="menuitemradio"
                    checked={item.id === specimen}
                    onSelect={() => setSpecimen(item.id)}
                  >
                    {item.label}
                  </GlassMenuItem>
                ))}
              </GlassMenuPopup>
            </GlassMenu>
          </div>

          <GlassMenu>
            <GlassMenuTrigger render={<GlassButton className="round-btn" />} aria-label="实验台设置">
              <MoreIcon size={18} />
            </GlassMenuTrigger>
            <GlassMenuPopup align="end" aria-label="实验台设置">
              <GlassMenuItem
                role="menuitemradio"
                checked={look.material === 'regular'}
                onSelect={() => look.setMaterial('regular')}
              >
                标准材质 (Regular)
              </GlassMenuItem>
              <GlassMenuItem
                role="menuitemradio"
                checked={look.material === 'clear'}
                onSelect={() => look.setMaterial('clear')}
              >
                通透材质 (Clear)
              </GlassMenuItem>
              <GlassMenuItem
                role="menuitemradio"
                checked={sizeMode === 'mouse'}
                onSelect={() => setSizeMode('mouse')}
              >
                鼠标紧凑尺寸 (Mouse)
              </GlassMenuItem>
              <GlassMenuItem
                role="menuitemradio"
                checked={sizeMode === 'touch'}
                onSelect={() => setSizeMode('touch')}
              >
                iOS 触控尺寸 (Touch)
              </GlassMenuItem>
              <GlassMenuItem
                role="menuitemradio"
                checked={look.appearance === 'light'}
                onSelect={() => look.setAppearance('light')}
              >
                浅色外观 (Light)
              </GlassMenuItem>
              <GlassMenuItem
                role="menuitemradio"
                checked={look.appearance === 'dark'}
                onSelect={() => look.setAppearance('dark')}
              >
                深色外观 (Dark)
              </GlassMenuItem>
            </GlassMenuPopup>
          </GlassMenu>
        </div>

        {/* Center live specimen */}
        <div className="demo-stage-center lab-center">
          {specimen === 'vanilla' && (
            <VanillaGlassCard
              material={look.material}
              appearance={look.appearance}
              tint={look.tint}
            />
          )}

          {specimen === 'sizes' && (
            <div className="lab-sizes-grid">
              {[
                [44, 44],
                [112, 44],
                [136, 84],
                [220, 112],
              ].map(([w, h]) => (
                <GlassSurface
                  key={`${w}x${h}`}
                  interactive
                  radius={h > 64 ? 28 : 'capsule'}
                  className="lab-size-chip"
                  style={{ width: w, height: h }}
                >
                  {w > 44 ? `${w}×${h}` : '44'}
                </GlassSurface>
              ))}
            </div>
          )}

          {specimen === 'tabs' && (
            <GlassTabBar value={tab} onValueChange={setTab} aria-label="Lab tabs">
              <GlassTab value="home" icon={<HomeIcon />} label="首页" />
              <GlassTab value="messages" icon={<ChatIcon />} label="消息" />
              <GlassTab value="inbox" icon={<InboxIcon />} label="收件箱" />
              <GlassTab value="profile" icon={<UserIcon />} label="我的" />
            </GlassTabBar>
          )}

          {specimen === 'overlays' && (
            <div className="lab-overlays-row">
              <GlassButton onClick={() => dialogRef.current?.showModal()}>
                打开原生 Dialog
              </GlassButton>
              <GlassButton popoverTarget="atlas-lg-popover">
                打开原生 Popover
              </GlassButton>
              <dialog
                ref={dialogRef}
                className="lab-native-dialog"
                onClick={() => dialogRef.current?.close()}
              >
                <GlassSurface radius={32} className="lab-sheet">
                  <strong>原生 Modal Dialog</strong>
                  <span>点击任意处关闭，背景页面在玻璃后实时折射</span>
                </GlassSurface>
              </dialog>
              <div id="atlas-lg-popover" popover="auto" className="lab-native-popover">
                <GlassSurface radius={28} className="lab-sheet">
                  <strong>原生 HTML Popover</strong>
                  <span>点击外部关闭，无需 z-index 侵入</span>
                </GlassSurface>
              </div>
            </div>
          )}
        </div>

        {/* Bottom concise note pill */}
        <div className="lab-note-bar">
          <GlassSurface radius="capsule" className="lab-note-pill">
            {currentBackdrop.note}
          </GlassSurface>
        </div>
      </GlassProvider>
    </div>
  );
}
