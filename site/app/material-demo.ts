// 素材舞台的样例双向同步控制器：解耦“逻辑选中样例”与“iframe 物理重载”，支持热切换与无协议回退。
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { isCurrentPage, navigate, useRoute, withParams } from "@/core/router";
import type { Entry } from "@/core/types";
import type {
  DemoIncomingPacket,
  DemoSelectTarget,
  EmbedStatus,
  FrameWatcher,
} from "@/runtime/embed-loading.js";

const LIVENESS_TIMEOUT_MS = 400;
const ASYNC_COMPLETE_TIMEOUT_MS = 8000;
const EMBED_ONLY_PARAMS = ["session", "attempt", "embed"];

export interface MaterialDemoEntry {
  id: string;
  title: string;
  summary: string;
  entrypoint: string;
  group?: string;
  component?: string;
  parameters?: { name: string; value: string; note: string }[];
}

export interface UnregisteredDemoView {
  title: string;
  href: string;
}

export interface DemoSyncBridge {
  onWatcher: (watcher: FrameWatcher | null) => void;
  onStatus: (status: EmbedStatus) => void;
  onMessage: (packet: DemoIncomingPacket, info: { documentId: string }) => void;
  onDocumentChange: () => void;
  onDocumentNavigate: (info: { url: string; title: string }) => void;
}

export interface MaterialDemoController {
  demos: MaterialDemoEntry[];
  activeDemo: MaterialDemoEntry | null;
  activeIndex: number;
  unregistered: UnregisteredDemoView | null;
  frameSrc: string;
  mountNonce: number;
  reloadKey: number;
  demoSync: DemoSyncBridge;
  selectDemo: (demo?: MaterialDemoEntry) => void;
  replay: () => void;
  openInNewTab: (url: (src: string) => string) => void;
}

interface DisplayedState {
  demoId: string | null;
  href: string;
  unregistered: UnregisteredDemoView | null;
}

interface ProtocolState {
  connected: boolean;
  documentId: string | null;
  canSelect: boolean;
  lastSeq: number;
}

interface PendingCommand {
  reqId: number;
  targetDemo: MaterialDemoEntry;
  timer: number;
}

function normalizeDocPath(url: URL): string {
  return url.pathname.replace(/\/index\.html$/, "/");
}

function sameDocumentPath(a: string, b: string): boolean {
  try {
    const urlA = new URL(a, document.baseURI);
    const urlB = new URL(b, document.baseURI);
    return urlA.origin === urlB.origin && normalizeDocPath(urlA) === normalizeDocPath(urlB);
  } catch {
    return false;
  }
}

export function resolveMaterialHref(materialId: string, rawHref: string, baseUrl?: string | null): string | null {
  if (!rawHref || !materialId) return null;
  try {
    const materialRoot = new URL(`demos/materials/${materialId}/`, document.baseURI);
    const base = baseUrl ? new URL(baseUrl, document.baseURI) : materialRoot;
    const resolved = new URL(rawHref, base);
    if (resolved.protocol !== "http:" && resolved.protocol !== "https:") return null;
    if (resolved.origin !== materialRoot.origin) return null;
    if (!resolved.pathname.startsWith(materialRoot.pathname)) return null;
    for (const key of EMBED_ONLY_PARAMS) resolved.searchParams.delete(key);
    if (resolved.searchParams.get("frame") === "1") resolved.searchParams.delete("frame");
    const relative = resolved.pathname.slice(materialRoot.pathname.length);
    return `demos/materials/${materialId}/${relative}${resolved.search}${resolved.hash}`;
  } catch {
    return null;
  }
}

function fallbackTitleFromHref(materialId: string, href: string): string {
  const prefix = `demos/materials/${materialId}/`;
  const clean = href.split(/[?#]/)[0] ?? href;
  const rel = clean.startsWith(prefix) ? clean.slice(prefix.length) : clean;
  return rel || href;
}

function parseDemoTarget(demo: MaterialDemoEntry): DemoSelectTarget {
  const url = new URL(demo.entrypoint, document.baseURI);
  const query: Record<string, string> = {};
  url.searchParams.forEach((value, key) => {
    query[key] = value;
  });
  return {
    id: demo.id,
    href: demo.entrypoint,
    entrypoint: demo.entrypoint,
    query,
    hash: url.hash.replace(/^#/, ""),
  };
}

export function matchMaterialDemo(
  materialId: string,
  demos: MaterialDemoEntry[],
  state: { id?: string | null; href: string },
): MaterialDemoEntry | null {
  if (!demos.length) return null;
  if (typeof state.id === "string" && state.id) {
    const exact = demos.find(demo => demo.id === state.id);
    if (exact) return exact;
  }
  // 协议主动上报 id === null 时明确代表未收录子页，不回落匹配裸入口。
  if (state.id === null) return null;

  let resolved: URL;
  try {
    resolved = new URL(state.href, document.baseURI);
  } catch {
    return null;
  }
  const targetDoc = normalizeDocPath(resolved);

  const sameDocDemos = demos.map(demo => {
    const entryUrl = new URL(demo.entrypoint, document.baseURI);
    return { demo, entryUrl, docPath: normalizeDocPath(entryUrl), params: [...entryUrl.searchParams.entries()] };
  }).filter(item => item.docPath === targetDoc);

  if (sameDocDemos.length) {
    let best: { demo: MaterialDemoEntry; score: number } | null = null;
    for (const item of sameDocDemos) {
      const allMatched = item.params.every(([key, value]) => resolved.searchParams.get(key) === value);
      if (!allMatched) continue;
      if (!best || item.params.length > best.score) {
        best = { demo: item.demo, score: item.params.length };
      }
    }
    if (best) {
      if (best.score > 0) return best.demo;
      // 裸入口（0 查询参数）不能吞掉同文档下携带了其他样例区分参数的未知地址。
      const selectorKeys = new Set<string>();
      for (const item of sameDocDemos) {
        for (const [key] of item.params) selectorKeys.add(key);
      }
      const hasConflictingParam = [...selectorKeys].some(key => {
        const value = resolved.searchParams.get(key);
        return value !== null && value !== "";
      });
      if (!hasConflictingParam) return best.demo;
    }
  }

  // 兼容跳转壳（如 index.html?demo=<id> 重定向到 demo/<id>/index.html）。
  const prefix = `demos/materials/${materialId}/`;
  const clean = state.href.split(/[?#]/)[0] ?? "";
  if (clean.startsWith(prefix)) {
    const rel = clean.slice(prefix.length);
    const match = /^demo\/([^/]+)(?:\/index\.html|\/)?$/.exec(rel);
    if (match?.[1]) {
      const bySubdir = demos.find(demo => demo.id === match[1]);
      if (bySubdir) return bySubdir;
    }
  }

  return null;
}

export function useMaterialDemoController(e: Entry): MaterialDemoController {
  const demos = useMemo(() => (e.demos ?? []) as MaterialDemoEntry[], [e.demos]);
  const route = useRoute();
  const routeDemoParam = route.params.get("demo");
  const routeRef = useRef(route);
  routeRef.current = route;

  const initialDemo = useMemo(
    () => demos.find(demo => demo.id === routeDemoParam) ?? demos[0] ?? null,
    // 仅用于当前素材首次挂载初始化，后续路由切换由下方控制器协调。
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [e.id],
  );
  const initialSrc = initialDemo?.entrypoint ?? e.demo ?? "";

  const [loadRequest, setLoadRequest] = useState(() => ({ src: initialSrc, generation: 0 }));
  const [displayed, setDisplayed] = useState<DisplayedState>(() => ({
    demoId: initialDemo?.id ?? null,
    href: initialSrc,
    unregistered: null,
  }));
  const [pendingDemoId, setPendingDemoId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const displayedRef = useRef<DisplayedState>(displayed);
  const expectedRouteDemoRef = useRef<string | null>(routeDemoParam);
  const watcherRef = useRef<FrameWatcher | null>(null);
  const statusRef = useRef<EmbedStatus>("pending");
  const protocolRef = useRef<ProtocolState>({
    connected: false,
    documentId: null,
    canSelect: false,
    lastSeq: 0,
  });
  const pendingRef = useRef<PendingCommand | null>(null);
  const nextReqIdRef = useRef(0);

  const clearPending = useCallback(() => {
    if (pendingRef.current) {
      window.clearTimeout(pendingRef.current.timer);
      pendingRef.current = null;
    }
    setPendingDemoId(null);
  }, []);

  const commitDisplayed = useCallback((next: DisplayedState) => {
    displayedRef.current = next;
    setDisplayed(next);
  }, []);

  const syncParentRoute = useCallback((nextDemoId: string | null) => {
    const currentRoute = routeRef.current;
    if (!isCurrentPage(currentRoute)) return;
    expectedRouteDemoRef.current = nextDemoId;
    if (currentRoute.params.get("demo") === nextDemoId) return;
    navigate(withParams(currentRoute, { demo: nextDemoId, find: null }), { replace: true });
  }, []);

  const coldLoad = useCallback((targetDemo: MaterialDemoEntry | null, src: string, unregistered: UnregisteredDemoView | null = null) => {
    clearPending();
    protocolRef.current = { connected: false, documentId: null, canSelect: false, lastSeq: 0 };
    statusRef.current = "pending";
    commitDisplayed({ demoId: targetDemo?.id ?? null, href: src, unregistered });
    setLoadRequest(prev => ({ src, generation: prev.generation + 1 }));
  }, [clearPending, commitDisplayed]);

  const requestDemo = useCallback((targetDemo: MaterialDemoEntry, source: "picker" | "history") => {
    if (!pendingRef.current && !displayedRef.current.unregistered && displayedRef.current.demoId === targetDemo.id) return;
    clearPending();

    const watcher = watcherRef.current;
    const proto = protocolRef.current;
    const canHotSwitch = Boolean(
      watcher &&
      proto.connected &&
      proto.canSelect &&
      proto.documentId &&
      statusRef.current !== "failed" &&
      statusRef.current !== "stalled" &&
      sameDocumentPath(displayedRef.current.href, targetDemo.entrypoint),
    );

    if (!canHotSwitch || !watcher || !proto.documentId) {
      coldLoad(targetDemo, targetDemo.entrypoint);
      return;
    }

    const reqId = ++nextReqIdRef.current;
    const target = parseDemoTarget(targetDemo);
    const timer = window.setTimeout(() => {
      if (pendingRef.current?.reqId !== reqId) return;
      coldLoad(targetDemo, targetDemo.entrypoint);
    }, LIVENESS_TIMEOUT_MS);

    pendingRef.current = { reqId, targetDemo, timer };
    setPendingDemoId(targetDemo.id);

    const sent = watcher.selectDemo({
      documentId: proto.documentId,
      reqId,
      source,
      target,
    });
    if (!sent) coldLoad(targetDemo, targetDemo.entrypoint);
  }, [clearPending, coldLoad]);

  const applyReportedState = useCallback((
    raw: { id?: string | null; href: string; title?: string },
    options: { isReady?: boolean } = {},
  ) => {
    const baseUrl = watcherRef.current?.getLiveUrl() ?? displayedRef.current.href;
    const resolvedHref = resolveMaterialHref(e.id, raw.href, baseUrl) ?? displayedRef.current.href;
    const matched = matchMaterialDemo(e.id, demos, { id: raw.id, href: resolvedHref });

    if (matched) {
      commitDisplayed({ demoId: matched.id, href: resolvedHref, unregistered: null });
      const currentParam = routeRef.current.params.get("demo");
      // 首屏握手若当前地址无 ?demo= 且命中默认首项，保持干净 URL；其余情形静默同步。
      if (!(options.isReady && currentParam === null && demos[0]?.id === matched.id)) {
        syncParentRoute(matched.id);
      }
      return;
    }

    const title = raw.title?.trim() || watcherRef.current?.getLiveTitle() || fallbackTitleFromHref(e.id, resolvedHref);
    commitDisplayed({
      demoId: null,
      href: resolvedHref,
      unregistered: { title, href: resolvedHref },
    });
    syncParentRoute(null);
  }, [commitDisplayed, demos, e.id, syncParentRoute]);

  const demoSync = useMemo<DemoSyncBridge>(() => ({
    onWatcher(watcher) {
      watcherRef.current = watcher;
      if (!watcher) {
        clearPending();
        protocolRef.current = { connected: false, documentId: null, canSelect: false, lastSeq: 0 };
      }
    },
    onStatus(status) {
      statusRef.current = status;
      if (status === "failed" && e.renderLoad?.heavy) {
        const { href } = displayedRef.current;
        setLoadRequest(prev => ({ ...prev, src: href }));
      }
    },
    onDocumentChange() {
      clearPending();
      protocolRef.current = { connected: false, documentId: null, canSelect: false, lastSeq: 0 };
    },
    onDocumentNavigate({ url, title }) {
      // 若当前文档已通过主动协议握手，则以协议状态为准，忽略被动文档探测。
      if (protocolRef.current.connected) return;
      const resolvedHref = resolveMaterialHref(e.id, url);
      if (!resolvedHref) return;
      clearPending();
      applyReportedState({ href: resolvedHref, title });
    },
    onMessage(packet, { documentId }) {
      if (packet.type === "demo-ready") {
        const nextSeq = typeof packet.payload.seq === "number" ? packet.payload.seq : 0;
        const sameDoc = protocolRef.current.documentId === documentId;
        protocolRef.current = {
          connected: true,
          documentId,
          canSelect: Boolean(packet.payload.capabilities?.select),
          lastSeq: sameDoc ? Math.max(protocolRef.current.lastSeq, nextSeq) : nextSeq,
        };
        if (!pendingRef.current && packet.payload.state) {
          applyReportedState(packet.payload.state, { isReady: true });
        }
        return;
      }

      if (packet.type === "demo-state") {
        if (protocolRef.current.documentId !== documentId) return;
        const nextSeq = packet.payload.seq;
        if (typeof nextSeq !== "number" || nextSeq <= protocolRef.current.lastSeq) return;
        protocolRef.current.lastSeq = nextSeq;
        clearPending();
        applyReportedState(packet.payload.state);
        return;
      }

      if (packet.type === "demo-ack") {
        const pending = pendingRef.current;
        if (!pending || pending.reqId !== packet.payload.reqId || protocolRef.current.documentId !== documentId) return;
        if (packet.payload.status === "accepted") {
          window.clearTimeout(pending.timer);
          pending.timer = window.setTimeout(() => {
            if (pendingRef.current?.reqId !== pending.reqId) return;
            coldLoad(pending.targetDemo, pending.targetDemo.entrypoint);
          }, ASYNC_COMPLETE_TIMEOUT_MS);
          return;
        }
        if (packet.payload.status === "done") {
          const { targetDemo } = pending;
          clearPending();
          if (packet.payload.state) {
            applyReportedState(packet.payload.state);
          } else {
            commitDisplayed({ demoId: targetDemo.id, href: targetDemo.entrypoint, unregistered: null });
            syncParentRoute(targetDemo.id);
          }
          return;
        }
        if (packet.payload.status === "rejected") {
          const { targetDemo } = pending;
          clearPending();
          if (packet.payload.reason !== "superseded") {
            coldLoad(targetDemo, targetDemo.entrypoint);
          }
        }
      }
    },
  }), [applyReportedState, clearPending, coldLoad, commitDisplayed, e.id, e.renderLoad, syncParentRoute]);

  const selectDemo = useCallback((demo?: MaterialDemoEntry) => {
    if (!demo) return;
    syncParentRoute(demo.id);
    requestDemo(demo, "picker");
  }, [requestDemo, syncParentRoute]);

  // 响应外部路由变化（例如浏览器前进/后退或直接修改地址栏 hash）。
  useEffect(() => {
    if (routeDemoParam === expectedRouteDemoRef.current) return;
    expectedRouteDemoRef.current = routeDemoParam;
    const targetDemo = demos.find(demo => demo.id === routeDemoParam) ?? demos[0];
    if (targetDemo) requestDemo(targetDemo, "history");
  }, [demos, requestDemo, routeDemoParam]);

  useEffect(() => () => clearPending(), [clearPending]);

  const resolveLiveHref = useCallback((): string => {
    if (protocolRef.current.connected) {
      return displayedRef.current.href || loadRequest.src;
    }
    const live = watcherRef.current?.getLiveUrl();
    const safe = live ? resolveMaterialHref(e.id, live) : null;
    return safe ?? displayedRef.current.href ?? loadRequest.src;
  }, [e.id, loadRequest.src]);

  const replay = useCallback(() => {
    const targetHref = resolveLiveHref();
    const currentDemo = displayedRef.current.demoId
      ? demos.find(demo => demo.id === displayedRef.current.demoId) ?? null
      : null;
    coldLoad(currentDemo, targetHref, displayedRef.current.unregistered);
    setReloadKey(n => n + 1);
  }, [coldLoad, demos, resolveLiveHref]);

  const openInNewTab = useCallback((url: (src: string) => string) => {
    const targetHref = resolveLiveHref();
    if (targetHref) window.open(url(targetHref), "_blank", "noopener");
  }, [resolveLiveHref]);

  const visibleDemoId = pendingDemoId ?? displayed.demoId;
  const activeDemo = visibleDemoId ? demos.find(demo => demo.id === visibleDemoId) ?? null : null;
  const activeIndex = activeDemo ? demos.indexOf(activeDemo) : -1;
  const unregistered = pendingDemoId ? null : displayed.unregistered;

  return {
    demos,
    activeDemo,
    activeIndex,
    unregistered,
    frameSrc: loadRequest.src,
    mountNonce: loadRequest.generation,
    reloadKey,
    demoSync,
    selectDemo,
    replay,
    openInNewTab,
  };
}
