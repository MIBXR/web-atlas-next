import { useCallback, useEffect, useRef, useState } from 'react';
import { BackdropsLab } from './BackdropsLab';
import { CodeCard } from './CodeBlock';
import {
  API_COMPONENTS,
  API_CSS_VARS,
  API_FUNCTIONS,
  API_LIMITS,
  DEMO_SNIPPETS,
  INSTALL_TABS,
  NAV_ITEMS,
  QUICK_START_TABS,
} from './data';
import {
  ButtonDemo,
  ColorPickerDemo,
  MenuDemo,
  ProgressiveBlurDemo,
  SegmentedDemo,
  SliderDemo,
  SurfaceDemo,
  SwitchDemo,
  TabBarDemo,
  ToolbarDemo,
} from './Demos';

declare global {
  interface Window {
    AtlasEmbedTheme?: {
      theme: 'light' | 'dark';
      hosted: boolean;
      setManual: (theme: 'light' | 'dark') => 'light' | 'dark';
      subscribe: (fn: (theme: 'light' | 'dark') => void) => () => void;
    };
    AtlasEmbedDemo?: {
      hosted: boolean;
      connect: (opts: {
        param?: string;
        state?: { id: string; href: string };
        read?: () => { id: string; href: string };
        select?: (target: { id?: string } | string) => boolean;
      }) => {
        changed: () => void;
        report: (next: { id: string; href: string }) => void;
        dispose: () => void;
      };
    };
  }
}

const DEMO_TO_SECTION: Record<string, string> = {
  overview: 'installation',
  'quick-start': 'quick-start',
  surface: 'surface',
  button: 'button',
  toolbar: 'toolbar',
  'tab-bar': 'tab-bar',
  controls: 'segmented-control',
  menu: 'menu',
  switch: 'switch',
  slider: 'slider',
  'color-picker': 'color-picker',
  'progressive-blur': 'progressive-blur',
  'backdrops-lab': 'backdrops-lab',
  reference: 'reference',
};

const SECTION_TO_DEMO: Record<string, string> = Object.fromEntries(
  Object.entries(DEMO_TO_SECTION).map(([k, v]) => [v, k]),
);

function detectCapabilities(): { ok: boolean; missing: string[] } {
  const missing: string[] = [];
  try {
    const canvas = document.createElement('canvas');
    if (!canvas.getContext('webgl2')) missing.push('WebGL2');
  } catch {
    missing.push('WebGL2');
  }
  if (typeof OffscreenCanvas === 'undefined') missing.push('OffscreenCanvas');
  if (typeof CSS === 'undefined' || !CSS.supports('color', 'light-dark(#000, #fff)')) {
    missing.push('CSS light-dark()');
  }
  return { ok: missing.length === 0, missing };
}

function readInitialDemo(): string {
  const param = new URLSearchParams(window.location.search).get('demo');
  if (param && DEMO_TO_SECTION[param]) return param;
  const hash = window.location.hash.replace(/^#/, '');
  if (hash && SECTION_TO_DEMO[hash]) return SECTION_TO_DEMO[hash];
  return 'overview';
}

export function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (window.AtlasEmbedTheme?.theme) return window.AtlasEmbedTheme.theme;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  const [activeSection, setActiveSection] = useState<string>(() => DEMO_TO_SECTION[readInitialDemo()] ?? 'installation');
  const [caps] = useState(detectCapabilities);
  const demoBridgeRef = useRef<ReturnType<NonNullable<typeof window.AtlasEmbedDemo>['connect']> | null>(null);
  const programmaticScrollRef = useRef(false);

  // Sync with site/runtime/embed-theme.js
  useEffect(() => {
    const apply = (next: 'light' | 'dark') => {
      setTheme(next);
      document.documentElement.dataset.theme = next;
      document.documentElement.style.colorScheme = next;
    };
    if (window.AtlasEmbedTheme) {
      apply(window.AtlasEmbedTheme.theme);
      return window.AtlasEmbedTheme.subscribe(apply);
    }
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => apply(mq.matches ? 'dark' : 'light');
    apply(mq.matches ? 'dark' : 'light');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const scrollToDemo = useCallback((demoId: string, instant = false) => {
    const sectionId = DEMO_TO_SECTION[demoId];
    if (!sectionId) return false;
    setActiveSection(sectionId);
    programmaticScrollRef.current = true;
    if (demoId === 'overview') {
      window.scrollTo({ top: 0, behavior: instant ? 'instant' : 'smooth' });
    } else {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: instant ? 'instant' : 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      programmaticScrollRef.current = false;
    }, 550);
    return true;
  }, []);

  // Connect to site/runtime/embed-demo.js for two-way demo selection
  useEffect(() => {
    const initialDemo = readInitialDemo();
    if (initialDemo !== 'overview') {
      requestAnimationFrame(() => scrollToDemo(initialDemo, true));
    }

    if (!window.AtlasEmbedDemo) return;
    const conn = window.AtlasEmbedDemo.connect({
      param: 'demo',
      state: { id: initialDemo, href: `index.html?demo=${encodeURIComponent(initialDemo)}` },
      read: () => {
        const currentDemo = SECTION_TO_DEMO[activeSection] ?? 'overview';
        return { id: currentDemo, href: `index.html?demo=${encodeURIComponent(currentDemo)}` };
      },
      select: (target) => {
        const id = typeof target === 'string' ? target : target?.id;
        if (!id || !DEMO_TO_SECTION[id]) return false;
        return scrollToDemo(id, false);
      },
    });
    demoBridgeRef.current = conn;
    return () => {
      conn.dispose();
      demoBridgeRef.current = null;
    };
  }, [scrollToDemo]);

  // Track active section while user scrolls
  useEffect(() => {
    const ids = NAV_ITEMS.map((item) => item.sectionId);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (programmaticScrollRef.current) return;
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-12% 0px -68% 0px', threshold: 0 },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const onNavClick = (demoId: string, sectionId: string) => {
    scrollToDemo(demoId, false);
    const mapped = SECTION_TO_DEMO[sectionId] ?? demoId;
    demoBridgeRef.current?.report({
      id: mapped,
      href: `index.html?demo=${encodeURIComponent(mapped)}`,
    });
  };

  return (
    <div className="page-shell">
      <div className="page-layout">
        {/* Left sticky table of contents (faithful to glassapp.dev/liquid-glass) */}
        <aside className="toc-rail" aria-label="页面目录">
          <nav className="toc-nav">
            <ul className="toc-list">
              {NAV_ITEMS.map((item) => (
                <li key={item.sectionId}>
                  <a
                    href={`#${item.sectionId}`}
                    className={activeSection === item.sectionId ? 'toc-link active' : 'toc-link'}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavClick(item.id, item.sectionId);
                    }}
                  >
                    <span>{item.label}</span>
                    {item.badge && <span className="toc-badge">{item.badge}</span>}
                  </a>
                </li>
              ))}
            </ul>
            <div className="toc-divider" />
            <ul className="toc-meta-links">
              <li>
                <a
                  href="https://github.com/Glass-HQ/liquid-glass/blob/main/LICENSE"
                  target="_blank"
                  rel="noreferrer"
                >
                  MIT 许可证
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/Glass-HQ/liquid-glass"
                  target="_blank"
                  rel="noreferrer"
                >
                  GitHub
                </a>
              </li>
              <li>
                <a
                  href="https://www.npmjs.com/package/@glass-hq/liquid-glass"
                  target="_blank"
                  rel="noreferrer"
                >
                  npm
                </a>
              </li>
            </ul>
          </nav>
        </aside>

        {/* Main 640px editorial showcase column */}
        <main className="doc-main">
          <header className="doc-hero">
            <h1 className="doc-title">Liquid Glass</h1>
            <p className="doc-subtitle">
              面向网页的 Apple iOS 27 Liquid Glass 实时光学与动效库：在所有主流浏览器中折射、模糊并照亮背后的真实页面。
            </p>
            {!caps.ok && (
              <div className="caps-warning" role="alert">
                当前环境缺少 {caps.missing.join('、')}，实时 WebGL2 玻璃折射已回退为静态基础样式。建议使用 Safari 17.5+、Chrome 123+ 或 Firefox 128+ 体验完整光学效果。
              </div>
            )}
          </header>

          {/* Compact mobile quick-jump strip */}
          <nav className="mobile-toc" aria-label="快速跳转">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.sectionId}
                type="button"
                className={activeSection === item.sectionId ? 'mobile-toc-pill active' : 'mobile-toc-pill'}
                onClick={() => onNavClick(item.id, item.sectionId)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Installation */}
          <section id="installation" className="doc-section" aria-labelledby="installation-title">
            <h2 id="installation-title" className="section-heading">安装</h2>
            <CodeCard tabs={INSTALL_TABS} />
          </section>

          {/* Quick start */}
          <section id="quick-start" className="doc-section" aria-labelledby="quick-start-title">
            <h2 id="quick-start-title" className="section-heading">快速开始</h2>
            <CodeCard tabs={QUICK_START_TABS} />
          </section>

          {/* Surface */}
          <section id="surface" className="doc-section" aria-labelledby="surface-title">
            <h2 id="surface-title" className="section-heading">表面</h2>
            <SurfaceDemo pageTheme={theme} />
            <CodeCard file={DEMO_SNIPPETS.surface.file} code={DEMO_SNIPPETS.surface.code} />
          </section>

          {/* Button */}
          <section id="button" className="doc-section" aria-labelledby="button-title">
            <h2 id="button-title" className="section-heading">按钮</h2>
            <ButtonDemo pageTheme={theme} />
            <CodeCard file={DEMO_SNIPPETS.button.file} code={DEMO_SNIPPETS.button.code} />
          </section>

          {/* Toolbar */}
          <section id="toolbar" className="doc-section" aria-labelledby="toolbar-title">
            <h2 id="toolbar-title" className="section-heading">工具栏</h2>
            <ToolbarDemo pageTheme={theme} />
            <CodeCard file={DEMO_SNIPPETS.toolbar.file} code={DEMO_SNIPPETS.toolbar.code} />
          </section>

          {/* Tab bar */}
          <section id="tab-bar" className="doc-section" aria-labelledby="tab-bar-title">
            <h2 id="tab-bar-title" className="section-heading">标签栏</h2>
            <TabBarDemo pageTheme={theme} />
            <CodeCard file={DEMO_SNIPPETS.tabBar.file} code={DEMO_SNIPPETS.tabBar.code} />
          </section>

          {/* Segmented control */}
          <section id="segmented-control" className="doc-section" aria-labelledby="segmented-control-title">
            <h2 id="segmented-control-title" className="section-heading">分段控件</h2>
            <SegmentedDemo pageTheme={theme} />
            <CodeCard file={DEMO_SNIPPETS.segmented.file} code={DEMO_SNIPPETS.segmented.code} />
          </section>

          {/* Menu */}
          <section id="menu" className="doc-section" aria-labelledby="menu-title">
            <h2 id="menu-title" className="section-heading">菜单</h2>
            <MenuDemo pageTheme={theme} />
            <CodeCard file={DEMO_SNIPPETS.menu.file} code={DEMO_SNIPPETS.menu.code} />
          </section>

          {/* Switch */}
          <section id="switch" className="doc-section" aria-labelledby="switch-title">
            <h2 id="switch-title" className="section-heading">开关</h2>
            <SwitchDemo pageTheme={theme} />
            <CodeCard file={DEMO_SNIPPETS.switch.file} code={DEMO_SNIPPETS.switch.code} />
          </section>

          {/* Slider */}
          <section id="slider" className="doc-section" aria-labelledby="slider-title">
            <h2 id="slider-title" className="section-heading">滑块</h2>
            <SliderDemo pageTheme={theme} />
            <CodeCard file={DEMO_SNIPPETS.slider.file} code={DEMO_SNIPPETS.slider.code} />
          </section>

          {/* Color picker */}
          <section id="color-picker" className="doc-section" aria-labelledby="color-picker-title">
            <h2 id="color-picker-title" className="section-heading">颜色选择器</h2>
            <ColorPickerDemo pageTheme={theme} />
            <CodeCard file={DEMO_SNIPPETS.colorPicker.file} code={DEMO_SNIPPETS.colorPicker.code} />
          </section>

          {/* Progressive blur */}
          <section id="progressive-blur" className="doc-section" aria-labelledby="progressive-blur-title">
            <h2 id="progressive-blur-title" className="section-heading">渐进模糊</h2>
            <ProgressiveBlurDemo pageTheme={theme} />
            <CodeCard file={DEMO_SNIPPETS.progressiveBlur.file} code={DEMO_SNIPPETS.progressiveBlur.code} />
          </section>

          {/* Lab Backdrops Supplement */}
          <section id="backdrops-lab" className="doc-section" aria-labelledby="backdrops-lab-title">
            <div className="section-heading-row">
              <h2 id="backdrops-lab-title" className="section-heading">背景穿透实验</h2>
              <span className="section-tag">上游 Lab 补充</span>
            </div>
            <p className="section-lead">
              基于上游仓库 <code>apps/lab</code> 补充的实时捕获边界实验：可自由切换视频、60fps 2D Canvas、长文、多层玻璃、<code>backdrop-filter</code>、原生 Dialog/Popover 与 <code>iframe</code>，并检验无框架 <code>glass()</code> 的实时明暗检测。
            </p>
            <BackdropsLab pageTheme={theme} />
            <CodeCard file={DEMO_SNIPPETS.backdropsLab.file} code={DEMO_SNIPPETS.backdropsLab.code} />
          </section>

          {/* API Reference */}
          <section id="reference" className="doc-section" aria-labelledby="reference-title">
            <h2 id="reference-title" className="section-heading">API 参考</h2>

            <div className="api-list">
              {API_COMPONENTS.map((comp) => (
                <div key={comp.title} className="api-group">
                  <h3 className="api-mono-title">{comp.title}</h3>
                  {comp.summary && <p className="api-summary">{comp.summary}</p>}
                  {comp.props.length > 0 && (
                    <dl className="api-dl">
                      {comp.props.map((prop) => (
                        <div key={prop.name} className="api-row">
                          <dt className="api-dt">
                            <code>{prop.name}</code>
                            {prop.defaultVal && (
                              <span className="api-default">默认值：{prop.defaultVal}</span>
                            )}
                          </dt>
                          <dd className="api-dd">
                            {prop.type && <code className="api-type">{prop.type}</code>}
                            <p>{prop.desc}</p>
                          </dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </div>
              ))}

              <div className="api-group">
                <h3 className="api-sub-title">函数</h3>
                <dl className="api-dl">
                  {API_FUNCTIONS.map((fn) => (
                    <div key={fn.name} className="api-row">
                      <dt className="api-dt"><code>{fn.name}</code></dt>
                      <dd className="api-dd"><p>{fn.desc}</p></dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="api-group">
                <h3 className="api-sub-title">CSS 变量</h3>
                <dl className="api-dl">
                  {API_CSS_VARS.map((item) => (
                    <div key={item.vars[0]} className="api-row">
                      <dt className="api-dt">
                        {item.vars.map((v) => (
                          <code key={v} className="api-var-line">{v}</code>
                        ))}
                      </dt>
                      <dd className="api-dd"><p>{item.desc}</p></dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="api-group">
                <h3 className="api-sub-title">限制</h3>
                <ul className="api-limits">
                  {API_LIMITS.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
