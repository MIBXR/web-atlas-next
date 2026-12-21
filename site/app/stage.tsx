// Web Demo 舞台：显示比例、重播、新标签页、原站对照，以及巧思在来源案例中的定位。
import { RenderSession, watchRenderErrors } from "@/ui/RenderGate";
import { useCallback, useContext, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, RefObject } from "react";
import { Button } from "@/registry/components/button/button";
import SegmentedControl from "@/registry/components/segmented-control/segmented-control";
import { effectiveTheme, useEffectiveTheme, useTheme } from "@/core/store";
import { bindDemoScrollbars, syncDemoScrollbars } from "@/core/demo-scrollbars";
import { watchFrame, type DemoIncomingPacket, type EmbedProgress, type EmbedStatus, type FrameWatcher } from "@/runtime/embed-loading.js";
import { Monitor, Proportions, Smartphone } from "@/ui/icons";
import { LinkButton } from "@/ui/LinkButton";
import { StageCover } from "@/ui/StageCover";
import type { DemoSyncBridge } from "./material-demo";

export type Viewport = "fit" | "wide" | "mobile";
const WIDTH: Record<Exclude<Viewport, "fit">, number> = { wide: 1440, mobile: 390 };

export interface Box { left: number; top: number; width: number; height: number; label: string }

interface FrameProps {
  src: string;
  viewport: Viewport;
  reloadKey: number;
  mountNonce?: number;
  title: string;
  box?: Box | null;
  onFrame?: (iframe: HTMLIFrameElement) => void;
  loadingTarget?: string;
  desktopFallback?: boolean;
  landscape?: boolean;
  expectsUi?: boolean;
  demoSync?: DemoSyncBridge;
}

/** 等比缩小到可用宽度；iframe 高度取可用高度除以缩放系数，保留子文档自己的滚动。 */
export function DemoFrame({ src, viewport, reloadKey, mountNonce = 0, title, box, onFrame, loadingTarget, desktopFallback = false, landscape, expectsUi, demoSync }: FrameProps) {
  const { prompt } = useContext(RenderSession);
  const wrap = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [attempt, setAttempt] = useState(0);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = wrap.current!;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    if (prompt || !loadingTarget || !size.w) return;
    let raf = 0;
    const find = () => {
      const iframe = frame.current;
      const doc = iframe?.contentDocument;
      if (iframe && doc && doc.URL !== "about:blank") {
        const target = doc.querySelector(loadingTarget);
        if (target?.getClientRects().length) { onFrame?.(iframe); return; }
        if (doc.readyState === "complete") return;
      }
      raf = requestAnimationFrame(find);
    };
    find();
    return () => cancelAnimationFrame(raf);
  }, [prompt, loadingTarget, src, mountNonce, reloadKey, attempt, desktopFallback, size.w, onFrame]);
  const target = desktopFallback ? WIDTH.wide : viewport === "fit" ? size.w : WIDTH[viewport];
  const scale = size.w ? Math.min(1, size.w / target) : 1;
  const offsetX = Math.max(0, (size.w - target * scale) / 2);
  // 桌面定位保留横屏，避免按缩放比例拉高后触发 Demo 的竖屏布局。
  const height = desktopFallback || (landscape && viewport === "wide") ? Math.min(size.h / scale, target - 1) : size.h / scale;
  return (
    <div ref={wrap} className="demo-frame" data-viewport={viewport}>
      <StageCover />
      {prompt ?? <DemoPreview
        active={size.w > 0}
        frame={frame}
        key={JSON.stringify([src, mountNonce, reloadKey, attempt, desktopFallback])}
        src={src}
        title={title}
        style={{ width: target, height, transform: `scale(${scale})`, left: offsetX }}
        onFrame={loadingTarget ? undefined : onFrame}
        onRetry={() => setAttempt(n => n + 1)}
        expectsUi={expectsUi}
        demoSync={demoSync}
      />}
      {!prompt && box ? (
        <div className="locate-box" style={{ left: offsetX + (box.left - 6) * scale, top: (box.top - 6) * scale, width: (box.width + 12) * scale, height: (box.height + 12) * scale }}>
          <span>{box.label}</span>
        </div>
      ) : null}
    </div>
  );
}

const demoLoadingMessages = {
  pending: "正在准备页面", loading: "正在准备页面", slow: "正在准备页面",
  ready: "正在准备页面", degraded: "正在准备页面", failed: "页面未能加载", stalled: "页面加载超时",
};

function DemoPreview({ active, frame, src, title, style, onFrame, onRetry, expectsUi, demoSync }: {
  active: boolean;
  frame: RefObject<HTMLIFrameElement | null>;
  src: string;
  title: string;
  style: CSSProperties;
  onFrame?: FrameProps["onFrame"];
  onRetry: () => void;
  expectsUi?: boolean;
  demoSync?: DemoSyncBridge;
}) {
  const { fail } = useContext(RenderSession);
  const [status, setStatus] = useState<EmbedStatus>("pending");
  const [load, setLoad] = useState<EmbedProgress>();
  const [mounted, setMounted] = useState(true);
  const theme = useEffectiveTheme();
  const themePreference = useTheme();
  const themeRef = useRef({ theme, themePreference });
  themeRef.current = { theme, themePreference };
  const watcher = useRef<FrameWatcher>(null);
  const softRetries = useRef(0);
  const native = useRef(false);
  const shown = useRef(false);
  const demoSyncEnabled = Boolean(demoSync);
  const loaded = useEffectEvent((iframe: HTMLIFrameElement) => onFrame?.(iframe));
  const handleWatcher = useEffectEvent((control: FrameWatcher | null) => demoSync?.onWatcher(control));
  const handleDemoStatus = useEffectEvent((next: EmbedStatus) => demoSync?.onStatus(next));
  const handleDemoMessage = useEffectEvent((packet: DemoIncomingPacket, info: { documentId: string }) => demoSync?.onMessage(packet, info));
  const renderFailed = useEffectEvent((message: string) => {
    handleDemoStatus("failed");
    fail?.(message);
  });
  const handleDocumentChange = useEffectEvent(() => demoSync?.onDocumentChange());
  const handleDocumentNavigate = useEffectEvent((info: { url: string; title: string }) => demoSync?.onDocumentNavigate(info));
  useLayoutEffect(() => {
    if (!active) return;
    const iframe = frame.current!;
    const stopWatching = watchRenderErrors(iframe, fail && renderFailed);
    let failureLabel: string | undefined;
    native.current = false;
    shown.current = false;
    setMounted(true);
    let boundDoc: Document | null = null;
    let unbindScrollbars: (() => void) | null = null;
    const syncScrollbars = () => {
      try {
        const doc = iframe.contentDocument;
        if (!doc || doc.URL === "about:blank" || doc === boundDoc) return;
        unbindScrollbars?.();
        boundDoc = doc;
        unbindScrollbars = bindDemoScrollbars(doc, { injectStylesheet: true });
      } catch { /* 忽略跨域或已卸载文档。 */ }
    };
    iframe.addEventListener("load", syncScrollbars);
    const control = watchFrame(iframe, src, {
      expectsUi,
      hostManaged: true,
      demoSync: demoSyncEnabled,
      theme: effectiveTheme(),
      themePreference: themeRef.current.themePreference,
      onState: (next: EmbedStatus) => {
        if (next === "pending") {
          native.current = false;
          shown.current = false;
          setLoad(undefined);
        } else if (next === "ready" || next === "degraded") {
          softRetries.current = 0;
          syncScrollbars();
        } else {
          shown.current = true;
        }
        if (next === "failed") fail?.(failureLabel || "作品加载失败");
        setStatus(next);
        handleDemoStatus(next);
      },
      onProgress: state => {
        failureLabel = state.phase === "failed" ? state.label : undefined;
        setLoad(state);
      },
      onLoaded: () => { syncScrollbars(); loaded(iframe); },
      onNative: () => { native.current = true; setMounted(false); },
      onDemoMessage: demoSyncEnabled ? handleDemoMessage : undefined,
      onDocumentChange: demoSyncEnabled ? handleDocumentChange : undefined,
      onDocumentNavigate: demoSyncEnabled ? handleDocumentNavigate : undefined,
    });
    watcher.current = control;
    handleWatcher(control);
    return () => {
      stopWatching?.();
      iframe.removeEventListener("load", syncScrollbars);
      unbindScrollbars?.();
      unbindScrollbars = null;
      boundDoc = null;
      handleWatcher(null);
      watcher.current = null;
      control.dispose();
    };
  }, [active, frame, src, expectsUi, demoSyncEnabled, fail]);
  useEffect(() => {
    watcher.current?.setTheme(theme, themePreference);
    const sync = () => {
      try {
        const doc = frame.current?.contentDocument;
        if (doc && doc.URL !== "about:blank") syncDemoScrollbars(doc);
      } catch { /* 忽略跨域或已卸载文档。 */ }
    };
    const raf = window.requestAnimationFrame(sync);
    const timer = window.setTimeout(sync, 260);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [frame, theme, themePreference]);
  const ready = status === "ready" || status === "degraded";
  useEffect(() => {
    if (!ready) { setMounted(true); return; }
    if (native.current || matchMedia("(prefers-reduced-motion: reduce)").matches) { setMounted(false); return; }
    const timer = window.setTimeout(() => setMounted(false), 240);
    return () => window.clearTimeout(timer);
  }, [ready]);
  const hiddenPanel = !shown.current;
  const failed = status === "failed" || status === "stalled";
  const retry = () => {
    const control = watcher.current;
    if (!control || !load?.onRetry || status === "stalled" || softRetries.current >= 2) {
      control?.dispose();
      onRetry();
      return;
    }
    softRetries.current += 1;
    const attempt = control.reset();
    setLoad(undefined);
    load.onRetry({ attempt, bypassCache: load.bypassCache === true });
  };
  const continueBrowsing = () => {
    if (!load?.onContinue) return;
    if (status === "failed" && watcher.current) {
      const attempt = watcher.current.reset();
      setLoad(undefined);
      load.onContinue({ attempt, bypassCache: false });
    } else {
      load.onContinue();
    }
  };
  const message = status === "failed" && load?.phase === "failed" && load.label ? load.label : demoLoadingMessages[status];
  const detail = status === "pending" ? undefined : load?.detail ||
    (status === "slow" ? "资源较大，正在继续载入…" : status === "stalled" ? "暂未收到新进展，可继续等待或重试。" : undefined);
  return <>
    <div className="stage-camera">
      {active && <iframe ref={frame} title={title} style={style} data-loading={!ready ? "" : undefined} inert={!ready} />}
    </div>
    {mounted ? <StageLoadNotice
      message={message}
      detail={detail}
      progress={load?.progress}
      pending={!failed}
      hiddenPanel={hiddenPanel}
      leaving={ready}
      onRetry={failed && load?.retryable !== false ? retry : undefined}
      onContinue={load?.canContinue ? continueBrowsing : undefined}
      src={failed ? src : undefined}
    /> : null}
  </>;
}

export function StageLoadNotice({ message, detail, progress, pending, hiddenPanel, leaving, onRetry, onContinue, src }: {
  message: string;
  detail?: string;
  progress?: number | null;
  pending?: boolean;
  hiddenPanel?: boolean;
  leaving?: boolean;
  onRetry?: () => void;
  onContinue?: () => void;
  src?: string;
}) {
  return <div className="demo-load-notice" data-leaving={leaving ? "" : undefined}>
    <div className="stage-load-panel" data-hidden={hiddenPanel ? "" : undefined}>
      <p role={pending ? undefined : "alert"}>{message}</p>
      <div className="stage-load-track" data-indeterminate={progress == null ? "" : undefined} role="progressbar" aria-label="页面加载进度" aria-valuenow={progress == null ? undefined : Math.round(progress * 100)} style={pending ? undefined : { visibility: "hidden" }}>
        <i style={progress == null ? undefined : { width: `${progress * 100}%` }} />
      </div>
      <p className="stage-load-detail">{detail}</p>
      {onRetry || onContinue || src ? <div className="demo-load-actions">
        {onRetry ? <Button size="sm" onClick={onRetry}>重试</Button> : null}
        {onContinue ? <Button size="sm" onClick={onContinue}>继续浏览</Button> : null}
        {src ? <LinkButton href={src} target="_blank" rel="noopener">新标签页</LinkButton> : null}
      </div> : null}
    </div>
  </div>;
}

export function ViewportControl({ value, onChange, compact = false }: { value: Viewport; onChange: (v: Viewport) => void; compact?: boolean }) {
  const options = compact
    ? [
        { value: "fit", label: "", accessory: <><Proportions aria-hidden="true" /><span className="visually-hidden">适应</span></> },
        { value: "wide", label: "", accessory: <><Monitor aria-hidden="true" /><span className="visually-hidden">桌面</span></> },
        { value: "mobile", label: "", accessory: <><Smartphone aria-hidden="true" /><span className="visually-hidden">手机</span></> },
      ]
    : [{ value: "fit", label: "适应" }, { value: "wide", label: "桌面" }, { value: "mobile", label: "手机" }];
  return (
    <div title="显示比例：适应可用宽度 / 桌面 1440px / 手机 390px"><SegmentedControl
      key={compact ? "icon" : "text"}
      className={compact ? "viewport-switch-compact" : undefined}
      label="显示比例"
      value={value}
      onValueChange={v => onChange(v as Viewport)}
      options={options}
    /></div>
  );
}

/* ---------- 巧思定位 ---------- */

export interface Focus {
  target: string; label: string; instruction: string; entrypoint?: string; viewport?: "wide" | "mobile"; replay?: string; phase?: "loading";
  prepare?: { key?: string; scroll?: string; images?: string; video?: string; click?: string; input?: string; value?: string; waitFor?: string; minWidth?: number; maxWidth?: number }[];
}

function raf2(win: Window, signal: AbortSignal) {
  return new Promise<void>(resolve => {
    if (signal.aborted) return resolve();
    let raf = win.requestAnimationFrame(() => { raf = win.requestAnimationFrame(finish); });
    function finish() {
      win.cancelAnimationFrame(raf);
      signal.removeEventListener("abort", finish);
      resolve();
    }
    signal.addEventListener("abort", finish, { once: true });
  });
}

function visible(doc: Document, selector: string): Element | null {
  for (const el of doc.querySelectorAll(selector)) if (el.getClientRects().length > 0) return el;
  return null;
}

function waitVisible(doc: Document, selector: string, signal: AbortSignal): Promise<Element | null> {
  return new Promise(resolve => {
    if (signal.aborted) return resolve(null);
    const found = visible(doc, selector);
    if (found) return resolve(found);
    const mo = new MutationObserver(() => {
      const el = visible(doc, selector);
      if (el) finish(el);
    });
    const stop = () => finish(null);
    const timeout = window.setTimeout(stop, 12000);
    function finish(el: Element | null) {
      mo.disconnect();
      window.clearTimeout(timeout);
      signal.removeEventListener("abort", stop);
      resolve(el);
    }
    signal.addEventListener("abort", stop, { once: true });
    mo.observe(doc, { subtree: true, childList: true, attributes: true });
  });
}

type CaseWindow = Window & { CaseLoading?: { ready: Promise<unknown>; state: string } };

function untilAborted(promise: Promise<unknown> | undefined, signal: AbortSignal) {
  return new Promise<void>(resolve => {
    if (signal.aborted) return resolve();
    function finish() {
      signal.removeEventListener("abort", finish);
      resolve();
    }
    signal.addEventListener("abort", finish, { once: true });
    Promise.resolve(promise).then(finish, finish);
  });
}

async function prepare(win: CaseWindow, doc: Document, focus: Focus, signal: AbortSignal) {
  for (const step of focus.prepare ?? []) {
    if (signal.aborted) return;
    if (step.maxWidth != null && win.innerWidth > step.maxWidth) continue;
    if (step.minWidth != null && win.innerWidth < step.minWidth) continue;
    if (step.key) win.dispatchEvent(new KeyboardEvent("keydown", { key: step.key, bubbles: true }));
    if (step.scroll) {
      const el = await waitVisible(doc, step.scroll, signal);
      if (signal.aborted) return;
      if (el) centerInView(win, el);
    }
    if (step.images) {
      const imgs = [...doc.querySelectorAll<HTMLImageElement>(`${step.images} img`)].filter(i => i.clientWidth > 0);
      await untilAborted(Promise.all(imgs.map(i => i.decode().catch(() => {}))), signal);
    }
    if (step.video) {
      const v = doc.querySelector<HTMLVideoElement>(step.video);
      if (v && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const deadline = performance.now() + 5000;
        while (!signal.aborted && (v.readyState < HTMLMediaElement.HAVE_CURRENT_DATA || v.seeking)) {
          if (v.error || v.networkState === HTMLMediaElement.NETWORK_NO_SOURCE || win.CaseLoading?.state === "continued" || performance.now() >= deadline) break;
          await new Promise(r => setTimeout(r, 100));
        }
      }
    }
    if (signal.aborted) return;
    if (step.click) doc.querySelector<HTMLElement>(step.click)?.click();
    if (step.input) {
      const el = doc.querySelector<HTMLInputElement>(step.input);
      if (el) {
        el.value = step.value ?? "";
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }
    if (step.waitFor) await waitVisible(doc, step.waitFor, signal);
    await raf2(win, signal);
  }
}

function centerInView(win: Window, target: Element) {
  let fixed = false;
  for (let el: Element | null = target; el; el = el.parentElement) {
    const cs = win.getComputedStyle(el);
    if (cs.position === "fixed") fixed = true;
    if (el === target) continue;
    const r = el.getBoundingClientRect(), t = target.getBoundingClientRect();
    if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight) el.scrollTop += t.top - r.top - (el.clientHeight - t.height) / 2;
    if (/(auto|scroll)/.test(cs.overflowX) && el.scrollWidth > el.clientWidth) el.scrollLeft += t.left - r.left - (el.clientWidth - t.width) / 2;
  }
  if (fixed) return;
  const t = target.getBoundingClientRect();
  // 负滚动边距将定位点设在分节动画内部，避开两节交接的边界。
  const margin = parseFloat(win.getComputedStyle(target).scrollMarginTop);
  if (margin < 0) {
    win.scrollTo({ top: win.scrollY + t.top - margin, behavior: "instant" as ScrollBehavior });
    return;
  }
  win.scrollTo({ top: win.scrollY + t.top - (win.innerHeight - t.height) / 2, behavior: "instant" as ScrollBehavior });
  const header = win.document.querySelector("header");
  if (header) {
    const hs = win.getComputedStyle(header), hr = header.getBoundingClientRect(), tr = target.getBoundingClientRect();
    if ((hs.position === "fixed" || hs.position === "sticky") && hr.top <= 0 && tr.top - hr.bottom < 36) win.scrollBy({ top: -(hr.bottom - tr.top + 36), behavior: "instant" as ScrollBehavior });
  }
}

/** 在来源案例 iframe 中执行准备步骤、滚动到目标并逐帧回报目标位置，4 秒后结束。滚动只发生在 iframe 内部。 */
export function useLocator(focus: Focus | null, viewport: Viewport) {
  const [box, setBox] = useState<Box | null>(null);
  const [fallback, setFallback] = useState<Focus | null>(null);
  const desktopFallback = focus !== null && fallback === focus && viewport !== "mobile";
  const run = useRef<AbortController>(null);
  const frame = useRef<HTMLIFrameElement | null>(null);
  const target = useRef<Element | null>(null);

  const locate = useCallback(async (initial: boolean) => {
    const iframe = frame.current;
    if (!iframe || !focus) return;
    run.current?.abort();
    const controller = new AbortController();
    run.current = controller;
    const { signal } = controller;
    setBox(null);
    const win = iframe.contentWindow as CaseWindow | null;
    const doc = iframe.contentDocument;
    if (!win || !doc) return;
    const alive = () => !signal.aborted && iframe.isConnected && iframe.contentDocument === doc;
    win.addEventListener("pagehide", () => controller.abort(), { once: true, signal });
    const canRestoreDesktop = !desktopFallback && viewport !== "mobile" && focus.phase !== "loading";
    const pathname = (url: URL) => url.pathname.replace(/\/index\.html$/, "/").replace(/\.html$/, "");
    const current = new URL(doc.URL), source = new URL(iframe.src);
    if (canRestoreDesktop && (pathname(current) !== pathname(source) || (focus.viewport === "wide" && win.innerWidth <= win.innerHeight))) {
      setFallback(focus);
      return;
    }
    {
    let el = !initial && target.current?.isConnected && target.current.getClientRects().length ? target.current : null;
    if (!el) {
      if (focus.phase !== "loading") {
        await untilAborted(doc.fonts?.ready, signal);
        await untilAborted(win.CaseLoading?.ready, signal);
      }
      if (!alive()) return;
      await prepare(win, doc, focus, signal);
      if (!alive()) return;
      if (canRestoreDesktop && viewport === "fit" && !visible(doc, focus.target) && doc.querySelector(focus.target)) {
        setFallback(focus);
        return;
      }
      el = await waitVisible(doc, focus.target, signal);
    }
    if (!el || !alive()) return;
    target.current = el;
    await raf2(win, signal);
    if (!alive()) return;
    centerInView(win, el);
    if (initial && focus.replay) {
      const nodes = [...doc.querySelectorAll<HTMLElement>(focus.replay)];
      nodes.forEach(n => { n.style.animationName = "none"; });
      await raf2(win, signal);
      nodes.forEach(n => n.style.removeProperty("animation-name"));
    }
    }
    const el = target.current;
    if (!el || !alive()) return;
    const end = performance.now() + 4000;
    const tick = () => {
      if (!alive()) return;
      if (performance.now() > end) { setBox(null); return; }
      const r = el!.getBoundingClientRect();
      setBox({ left: r.left, top: r.top, width: r.width, height: r.height, label: focus.label });
      requestAnimationFrame(tick);
    };
    tick();
  }, [focus, viewport, desktopFallback]);

  useLayoutEffect(() => () => { run.current?.abort(); }, [locate]);

  const onFrame = useCallback((iframe: HTMLIFrameElement) => {
    frame.current = iframe;
    target.current = null;
    void locate(true);
  }, [locate]);

  return { box, onFrame, relocate: () => locate(false), desktopFallback };
}
