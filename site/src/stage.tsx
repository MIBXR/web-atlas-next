// Web Demo 舞台：显示比例、重播、新标签页、原站对照，以及巧思在来源案例中的定位（CONTENT.md 6.1）。
import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, RefObject } from "react";
import { Button } from "@/registry/components/button/button";
import SegmentedControl from "@/registry/components/segmented-control/segmented-control";
import { watchFrame, type EmbedStatus } from "@/runtime/embed-loading.js";
import { LinkButton } from "@/ui/LinkButton";

export type Viewport = "fit" | "wide" | "mobile";
const WIDTH: Record<Exclude<Viewport, "fit">, number> = { wide: 1440, mobile: 390 };

export interface Box { left: number; top: number; width: number; height: number; label: string }

interface FrameProps {
  src: string;
  viewport: Viewport;
  reloadKey: number;
  title: string;
  box?: Box | null;
  onFrame?: (iframe: HTMLIFrameElement) => void;
  loadingTarget?: string;
  desktopFallback?: boolean;
}

/** 等比缩小到可用宽度；iframe 高度取可用高度除以缩放系数，保留子文档自己的滚动。 */
export function DemoFrame({ src, viewport, reloadKey, title, box, onFrame, loadingTarget, desktopFallback = false }: FrameProps) {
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
    if (!loadingTarget || !size.w) return;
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
  }, [loadingTarget, src, reloadKey, attempt, desktopFallback, size.w, onFrame]);
  const target = desktopFallback ? WIDTH.wide : viewport === "fit" ? size.w : WIDTH[viewport];
  const scale = size.w ? Math.min(1, size.w / target) : 1;
  const offsetX = Math.max(0, (size.w - target * scale) / 2);
  // 桌面定位保留横屏，避免按缩放比例拉高后触发 Demo 的竖屏布局。
  const height = desktopFallback ? Math.min(size.h / scale, target - 1) : size.h / scale;
  return (
    <div ref={wrap} className="demo-frame" data-viewport={viewport}>
      {size.w ? (
        <DemoPreview
          frame={frame}
          key={JSON.stringify([src, reloadKey, attempt, desktopFallback])}
          src={src}
          title={title}
          style={{ width: target, height, transform: `scale(${scale})`, left: offsetX }}
          onFrame={loadingTarget ? undefined : onFrame}
          onRetry={() => setAttempt(n => n + 1)}
        />
      ) : null}
      {box ? (
        <div className="locate-box" style={{ left: offsetX + (box.left - 6) * scale, top: (box.top - 6) * scale, width: (box.width + 12) * scale, height: (box.height + 12) * scale }}>
          <span>{box.label}</span>
        </div>
      ) : null}
    </div>
  );
}

const demoLoadingMessages = {
  loading: "正在准备页面", slow: "正在准备页面", failed: "页面未能加载", timeout: "页面加载超时",
};

interface DemoLoadProgress {
  label?: string;
  progress?: number | null;
  detail?: string;
  phase: "pending" | "ready" | "failed";
  canContinue?: boolean;
  onContinue?: () => void;
  onRetry?: () => void;
}

function DemoPreview({ frame, src, title, style, onFrame, onRetry }: {
  frame: RefObject<HTMLIFrameElement | null>;
  src: string;
  title: string;
  style: CSSProperties;
  onFrame?: FrameProps["onFrame"];
  onRetry: () => void;
}) {
  const [status, setStatus] = useState<EmbedStatus | "pending">("pending");
  const [load, setLoad] = useState<DemoLoadProgress>();
  const [mounted, setMounted] = useState(true);
  const native = useRef(false);
  const shown = useRef(false);
  const loaded = useEffectEvent((iframe: HTMLIFrameElement) => onFrame?.(iframe));
  useLayoutEffect(() => {
    const iframe = frame.current!;
    native.current = false;
    shown.current = false;
    setMounted(true);
    const options = {
      hostManaged: true,
      onState: (next: EmbedStatus) => {
        if (next !== "ready") shown.current = true;
        setStatus(next);
      },
      onProgress: setLoad,
      onLoaded: () => loaded(iframe),
      onNative: () => { native.current = true; setMounted(false); },
    };
    return watchFrame(iframe, src, options);
  }, [frame, src]);
  useEffect(() => {
    if (status !== "ready") { setMounted(true); return; }
    if (native.current || matchMedia("(prefers-reduced-motion: reduce)").matches) { setMounted(false); return; }
    const timer = window.setTimeout(() => setMounted(false), 240);
    return () => window.clearTimeout(timer);
  }, [status]);
  const ready = status === "ready";
  const hiddenPanel = !shown.current;
  const failed = status === "failed" || status === "timeout";
  const retry = () => {
    if (status === "timeout" || !load?.onRetry) {
      onRetry();
      return;
    }
    setStatus("loading");
    setLoad(undefined);
    load.onRetry();
  };
  const message = status === "failed" && load?.phase === "failed" && load.label ? load.label : ready ? "正在准备页面" : demoLoadingMessages[status === "pending" ? "loading" : status];
  const detail = status === "pending" ? undefined : status === "slow" && !load?.detail ? "资源较大，正在继续载入…" : load?.detail;
  return <>
    <iframe ref={frame} title={title} style={style} data-loading={!ready ? "" : undefined} inert={!ready} />
    {mounted ? <StageLoadNotice
      message={message}
      detail={detail}
      progress={load?.progress}
      pending={!failed}
      hiddenPanel={hiddenPanel}
      leaving={ready}
      onRetry={failed ? retry : undefined}
      onContinue={load?.canContinue ? load.onContinue : undefined}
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
      <p role="status">{message}</p>
      <div className="stage-load-track" data-indeterminate={progress == null ? "" : undefined} aria-hidden="true" style={pending ? undefined : { visibility: "hidden" }}>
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

export function ViewportControl({ value, onChange }: { value: Viewport; onChange: (v: Viewport) => void }) {
  return (
    <div title="显示比例：适应可用宽度 / 桌面 1440px / 手机 390px"><SegmentedControl
      label="显示比例"
      value={value}
      onValueChange={v => onChange(v as Viewport)}
      options={[{ value: "fit", label: "适应" }, { value: "wide", label: "桌面" }, { value: "mobile", label: "手机" }]}
    /></div>
  );
}

/* ---------- 巧思定位 ---------- */

export interface Focus {
  target: string; label: string; instruction: string; entrypoint?: string; viewport?: "wide" | "mobile"; replay?: string; phase?: "loading";
  prepare?: { key?: string; scroll?: string; images?: string; video?: string; click?: string; input?: string; value?: string; waitFor?: string; minWidth?: number; maxWidth?: number }[];
}

const raf2 = (win: Window) => new Promise<void>(r => win.requestAnimationFrame(() => win.requestAnimationFrame(() => r())));

function visible(doc: Document, selector: string): Element | null {
  for (const el of doc.querySelectorAll(selector)) if (el.getClientRects().length > 0) return el;
  return null;
}

function waitVisible(doc: Document, selector: string, alive: () => boolean): Promise<Element | null> {
  return new Promise(resolve => {
    const found = visible(doc, selector);
    if (found) return resolve(found);
    const mo = new MutationObserver(() => {
      if (!alive()) { mo.disconnect(); return resolve(null); }
      const el = visible(doc, selector);
      if (el) { mo.disconnect(); resolve(el); }
    });
    mo.observe(doc, { subtree: true, childList: true, attributes: true });
  });
}

type CaseWindow = Window & { CaseLoading?: { ready: Promise<unknown>; state: string } };

async function prepare(win: CaseWindow, doc: Document, focus: Focus, alive: () => boolean) {
  for (const step of focus.prepare ?? []) {
    if (!alive()) return;
    if (step.maxWidth != null && win.innerWidth > step.maxWidth) continue;
    if (step.minWidth != null && win.innerWidth < step.minWidth) continue;
    if (step.key) win.dispatchEvent(new KeyboardEvent("keydown", { key: step.key, bubbles: true }));
    if (step.scroll) { const el = await waitVisible(doc, step.scroll, alive); if (el) centerInView(win, el); }
    if (step.images) {
      const imgs = [...doc.querySelectorAll<HTMLImageElement>(`${step.images} img`)].filter(i => i.clientWidth > 0);
      await Promise.all(imgs.map(i => (i.complete ? Promise.resolve() : new Promise(r => { i.addEventListener("load", r, { once: true }); i.addEventListener("error", r, { once: true }); })).then(() => i.decode?.().catch(() => {}))));
    }
    if (step.video) {
      const v = doc.querySelector<HTMLVideoElement>(step.video);
      if (v && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const deadline = performance.now() + 5000;
        while (alive() && (v.readyState < HTMLMediaElement.HAVE_CURRENT_DATA || v.seeking)) {
          if (v.error || v.networkState === HTMLMediaElement.NETWORK_NO_SOURCE || win.CaseLoading?.state === "continued" || performance.now() >= deadline) break;
          await new Promise(r => setTimeout(r, 100));
        }
      }
    }
    if (step.click) doc.querySelector<HTMLElement>(step.click)?.click();
    if (step.input) {
      const el = doc.querySelector<HTMLInputElement>(step.input);
      if (el) {
        el.value = step.value ?? "";
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }
    if (step.waitFor) await waitVisible(doc, step.waitFor, alive);
    await raf2(win);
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
  const run = useRef(0);
  const frame = useRef<HTMLIFrameElement | null>(null);
  const target = useRef<Element | null>(null);

  const locate = useCallback(async (initial: boolean) => {
    const iframe = frame.current;
    if (!iframe || !focus) return;
    const id = ++run.current;
    const alive = () => run.current === id && iframe.isConnected;
    setBox(null);
    const win = iframe.contentWindow as CaseWindow | null;
    const doc = iframe.contentDocument;
    if (!win || !doc) return;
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
        await doc.fonts?.ready;
        await win.CaseLoading?.ready.catch(() => {});
      }
      await prepare(win, doc, focus, alive);
      if (!alive()) return;
      if (canRestoreDesktop && viewport === "fit" && !visible(doc, focus.target) && doc.querySelector(focus.target)) {
        setFallback(focus);
        return;
      }
      el = await waitVisible(doc, focus.target, alive);
    }
    if (!el || !alive()) return;
    target.current = el;
    await raf2(win);
    centerInView(win, el);
    if (initial && focus.replay) {
      const nodes = [...doc.querySelectorAll<HTMLElement>(focus.replay)];
      nodes.forEach(n => { n.style.animationName = "none"; });
      await raf2(win);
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

  useEffect(() => () => { run.current++; }, [focus]);

  const onFrame = useCallback((iframe: HTMLIFrameElement) => {
    frame.current = iframe;
    target.current = null;
    void locate(true);
  }, [locate]);

  return { box, onFrame, relocate: () => locate(false), desktopFallback };
}
