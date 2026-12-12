import { documentHref, HighlightText, SearchPosition, Snippet, useDocumentHits } from "./search-results";
import { LinkButton } from "@/ui/LinkButton";
import { memo, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens } from "@/lib/motion-tokens";
import { Button } from "@/registry/components/button/button";
import { Drawer, DrawerContent } from "@/registry/components/drawer/drawer";
import type { RefObject } from "react";
import { SearchField } from "@/registry/components/search-field/search-field";
import { ScrollArea } from "@/registry/components/scroll-area/scroll-area";
import { Skeleton } from "@/registry/components/skeleton/skeleton";
import { EmptyState } from "@/registry/components/empty-state/empty-state";
import { DocumentDirectory } from "./DocumentDirectory";
import { ChevronDown, ExternalLink, FileText, FolderTree, ListTree } from "./icons";
import { href, navigate, useRoute, withParams } from "../core/router";
import { isSafeDocumentPath, publishedSourceRawUrl, publishedSourceRepositoryUrl, renderMarkdown, repositoryDocumentUrl, type TocItem } from "../core/markdown";
import { allowScroll } from "../core/scroll-guard";
import { openText, TEXT_FILE } from "../core/open-text";
import { terms } from "../core/search";
import { KINDS, KIND_NAME, type DocInfo, type Kind } from "../core/types";
import { byId, useAtlas } from "./context";
import { useFitTop } from "./use-fit-top";

function useGroups() {
  const { data } = useAtlas();
  return useMemo(() => {
    const rules: Record<string, string> = data.labels.groups.path;
    const order = [...new Set(Object.values(rules))];
    const map = new Map<string, DocInfo[]>();
    for (const d of data.docs) map.set(d.group, [...(map.get(d.group) ?? []), d]);
    const names = [...map.keys()].sort((a, b) => {
      const ia = order.indexOf(a), ib = order.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    return names.map(name => ({ name, docs: map.get(name)! }));
  }, [data]);
}

const Directory = memo(function Directory({ current, query, viewportRef, onPick }: {
  current?: string; query: string; viewportRef: RefObject<HTMLDivElement | null>; onPick?: () => void;
}) {
  const groups = useGroups();
  const words = terms(query);
  const { hits, loading, failed } = useDocumentHits(query, !!words.length);
  const nodes = useMemo(() => groups.map(g => ({
    id: g.name, label: `${g.name}（${g.docs.length}）`,
    children: g.docs.map(d => ({ id: d.path, label: d.title })),
  })), [groups]);
  return <div className="doc-dir">
    {words.length ? <>
      <p className="muted doc-dir-count" role="status">
        {loading ? "正在检索正文…" : `找到 ${hits.length} 份文档${failed ? " · 正文未载入，仅搜索目录" : ""}`}
      </p>
      {hits.map(({ doc, field }) => <a key={doc.path} className="search-row" aria-current={doc.path === current ? "page" : undefined}
        href={documentHref(doc, field, query, query)} onClick={event => {
          if (event.currentTarget.hash === location.hash) window.dispatchEvent(new Event("atlas-find"));
          onPick?.();
        }}>
        <HighlightText text={doc.title} words={words} />
        {field && field.text !== doc.title ? <Snippet field={field} words={words} /> :
          <span className="search-snippet"><HighlightText text={doc.path} words={words} /></span>}
      </a>)}
    </> : <DocumentDirectory nodes={nodes} defaultExpandedIds={groups.map(g => g.name)} selectedId={current}
      viewportRef={viewportRef} onSelect={node => {
        if (!node.children) { onPick?.(); navigate(href("/docs", { path: node.id })); }
      }} />}
  </div>;
});

function Toc({ toc, path, query, active, onPick, viewportRef }: { toc: TocItem[]; path: string; query: string; active?: string; onPick: (id: string) => void; viewportRef?: RefObject<HTMLDivElement | null> }) {
  const nav = useRef<HTMLElement>(null);
  const markerId = `toc-marker-${useId()}`;
  const reduced = useReducedMotion() ?? false;
  useEffect(() => {
    const viewport = viewportRef?.current, link = nav.current?.querySelector<HTMLElement>("[aria-current]");
    if (!viewport || !link) return;
    const bounds = viewport.getBoundingClientRect(), rect = link.getBoundingClientRect();
    if (rect.top < bounds.top + 24) viewport.scrollTop -= bounds.top + 24 - rect.top;
    else if (rect.bottom > bounds.bottom - 24) viewport.scrollTop += rect.bottom - (bounds.bottom - 24);
  }, [active]);
  if (toc.length < 2) return null;
  return (
    <nav ref={nav} className="toc" aria-label="章节目录">
      <p className="toc-title"><ListTree aria-hidden="true" /> 章节</p>
      <ul>{toc.map(t => <li key={t.id} data-level={t.level}>{t.id === active ? <motion.span aria-hidden="true" layoutId={markerId} className="toc-marker" transition={reduced ? { duration: 0 } : motionTokens.spring.morph} /> : null}<a href={href("/docs", { path, h: t.id, dq: query || undefined })} aria-current={t.id === active ? "location" : undefined}
        onClick={ev => { if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey || ev.button !== 0) return; ev.preventDefault(); onPick(t.id); }}>{t.text}</a></li>)}</ul>
    </nav>
  );
}

function Article({ path, anchor, query, onShown }: { path: string; anchor: string | null; query: string; onShown: (path: string) => void }) {
  const { data } = useAtlas();
  const route = useRoute();
  const info = data.docs.find(d => d.path === path);
  const metadata = useMemo(() => ({ label: "文档", text: [path, info?.group, info?.title].filter(Boolean).join(" · ") }), [path, info]);
  const owner = useMemo(() => {
    if (info) return;
    const source = /^prompts\/(cases|patterns|materials)\/([^/]+)\.md$/.exec(path)
      ?? /^demos\/(cases|patterns|materials)\/([^/]+)\//.exec(path);
    if (source) {
      const kind = source[1] as Kind;
      const entry = byId(data[kind], source[2]);
      if (entry) return { kind, entry };
    }
    for (const kind of KINDS) {
      const entry = data[kind].find(e => [e.$.research, e.$.fidelity, e.$.licenses, e.assetManifest, e.$.snapshot, e.snapshotEntry, e.licenses].includes(path));
      if (entry) return { kind, entry };
    }
  }, [data, info, path]);
  const repositoryUrl = repositoryDocumentUrl(path, anchor);
  const documentUrl = (/\.md$/i.test(path) && publishedSourceRawUrl(path)) || path;
  const sourceUrl = /\.md$/i.test(path) ? publishedSourceRepositoryUrl(path) : undefined;
  const rawHref = sourceUrl ?? documentUrl;
  const isRemoteRaw = Boolean(sourceUrl) || /^https?:\/\//i.test(rawHref);
  const [state, setState] = useState<({ path: string } & ReturnType<typeof renderMarkdown>) | { path: string; error: string } | null>(null);
  const [active, setActive] = useState<string>();
  const docBarRef = useRef<HTMLDivElement>(null);
  const readerRef = useRef<HTMLDivElement>(null);
  const tocViewport = useRef<HTMLDivElement>(null);
  const positioned = useRef<string | null>(null);
  const [docsOpen, setDocsOpen] = useState(false);
  const [tocOpen, setTocOpen] = useState(false);
  const panelDirectory = useRef<HTMLDivElement>(null);
  const panelToc = useRef<HTMLDivElement>(null);
  const pending = useRef<string | null>(null);
  const current = state?.path === path ? state : null;
  const article = current && "html" in current ? current : null;
  const markup = useMemo(() => article ? { __html: article.html } : undefined, [article]);
  useLayoutEffect(() => {
    const prefix = "#/docs?";
    readerRef.current?.querySelectorAll(`.markdown a[href^="${prefix}"]`).forEach(link => {
      const params = new URLSearchParams(link.getAttribute("href")!.slice(prefix.length));
      if (params.get("path") === path && params.has("h")) link.setAttribute("href", href("/docs", { path, h: params.get("h"), dq: query || undefined }));
    });
  }, [markup, path, query]);
  useEffect(() => setDocsOpen(false), [path]);
  function scrollToAnchor(id: string | null, smooth: boolean) {
    allowScroll(2000);
    const behavior = smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "instant";
    const el = id ? document.getElementById(id) : null;
    if (el) el.scrollIntoView({ behavior, block: "start" });
    else if (id === null) window.scrollTo({ top: 0, behavior });
  }
  function onPick(id: string) {
    if (id === anchor) scrollToAnchor(id, true);
    else navigate(href("/docs", { path, h: id, dq: query || undefined }));
  }
  function pickFromPanel(id: string) { pending.current = id; setTocOpen(false); }
  useEffect(() => {
    if (!isSafeDocumentPath(path)) {
      setState({ path, error: "无效的文档路径，仅支持打开仓库内的 Markdown 文档。" });
      return;
    }
    if (repositoryUrl) {
      location.replace(repositoryUrl);
      return;
    }
    let live = true;
    fetch(documentUrl).then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.text(); })
      .then(text => { if (live) setState({ path, ...renderMarkdown(text, path) }); })
      .catch(err => { if (live) setState({ path, error: `${path}：${err.message ?? err}` }); });
    return () => { live = false; };
  }, [path, repositoryUrl, documentUrl]);
  useEffect(() => {
    if (!state || state.path !== path || "error" in state) return;
    const same = positioned.current === path;
    positioned.current = path;
    if (same) { if (!route.params.has("find")) scrollToAnchor(anchor, true); return; }
    allowScroll();
    const target = anchor ? document.getElementById(anchor) : null;
    if (target) target.scrollIntoView({ block: "start" });
    else window.scrollTo({ top: 0 });
    onShown(path);
  }, [state, anchor, path]);
  useEffect(() => {
    if (!state || state.path !== path || "error" in state) return;
    const nodes = state.toc.map(t => document.getElementById(t.id)).filter(n => n !== null);
    let raf = 0;
    const update = () => {
      raf = 0;
      const style = getComputedStyle(document.documentElement);
      const line = (parseFloat(style.getPropertyValue("--sticky-top")) || 0) + (docBarRef.current?.offsetHeight ?? 0) + 16;
      let cur = nodes[0];
      for (const n of nodes) if (Math.round(n.getBoundingClientRect().top) <= line) cur = n;
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) cur = nodes[nodes.length - 1];
      setActive(cur?.id);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const observer = new ResizeObserver(onScroll);
    const reader = readerRef.current!;
    const layout = reader.closest(".docs-layout");
    observer.observe(reader);
    if (layout) observer.observe(layout);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [state, path]);

  const toc = article?.toc ?? [];
  const currentText = toc.find(t => t.id === active)?.text ?? toc[0]?.text;
  return (
    <div ref={readerRef} className="doc-reader">
      <article className="doc-article">
        <div ref={docBarRef} className="doc-bar">
          <Button variant="secondary" size="sm" className="doc-bar-dir" aria-label="文档目录" title="文档目录" onClick={() => setDocsOpen(true)}><FolderTree /></Button>
          <span className="doc-bar-title" title={path}>{info?.title || article?.title || path.split("/").at(-1)?.replace(/\.md$/i, "")}</span>
          {toc.length > 1 ? <Button variant="secondary" size="sm" className="doc-bar-toc" aria-label={`本节目录：${currentText}`} onClick={() => setTocOpen(true)}><ListTree /><span className="doc-bar-toc-label">{currentText}</span><ChevronDown /></Button> : null}
          {article && <LinkButton variant="ghost" size="sm" href={rawHref} target="_blank" rel="noopener" aria-label="原文" title="原文" onClick={isRemoteRaw ? undefined : openText}><ExternalLink /></LinkButton>}
        </div>
        <Drawer open={docsOpen} onOpenChange={setDocsOpen}><DrawerContent title="文档目录" side="bottom" className="filter-drawer search-doc-drawer" onCloseAutoFocus={event => event.preventDefault()}>
          <div className="search-wrap"><SearchField label="搜索文档标题、路径和正文" placeholder="搜索文档" value={query} onValueChange={v => navigate(withParams(route, { dq: v, find: null }), { replace: true })} /></div>
          <ScrollArea orientation="vertical" className="doc-dir-panel" maxHeight="60dvh" label="文档目录" fade={24} viewportRef={panelDirectory}><Directory current={path} query={query} viewportRef={panelDirectory} onPick={() => setDocsOpen(false)} /></ScrollArea>
        </DrawerContent></Drawer>
        {article && <Drawer open={tocOpen} onOpenChange={setTocOpen}><DrawerContent title={`本节目录（${toc.length}）`} side="bottom" className="filter-drawer" onCloseAutoFocus={event => {
          if (!pending.current) return;
          event.preventDefault();
          const id = pending.current;
          pending.current = null;
          onPick(id);
        }}>
          <ScrollArea orientation="vertical" maxHeight="60dvh" label="本节目录" fade={24} viewportRef={panelToc}><Toc toc={toc} path={path} query={query} active={active} onPick={pickFromPanel} viewportRef={panelToc} /></ScrollArea>
        </DrawerContent></Drawer>}
        {!current ? <Skeleton lines={8} label="正在读取文档" /> : "error" in current ? <EmptyState title="文档读取失败" description={current.error} /> : <>
          <SearchPosition root={readerRef} field={metadata} content={article} />
          <div className="doc-article-head">
            <span className="doc-path"><FileText aria-hidden="true" /> {path}{info ? ` · ${info.group}` : ""}</span>
            <LinkButton variant="ghost" size="sm" href={rawHref} target="_blank" rel="noopener" onClick={isRemoteRaw ? undefined : openText}>原文 <ExternalLink aria-hidden="true" /></LinkButton>
          </div>
          {owner && <p className="doc-path"><a href={href(`/${owner.kind}/${owner.entry.id}`)}>来自{KIND_NAME[owner.kind]}：{owner.entry.title}</a></p>}
          {!info && path === "docs/review.md" && <p className="doc-path">维护文档 · 内容与页面审查清单 <a href={repositoryDocumentUrl("CONTRIBUTING.md", "验收与交付")} target="_blank" rel="noopener">验收与交付</a></p>}
          <div className="markdown" onClick={event => {
            const anchor = (event.target as Element).closest("a[href]");
            if (!(anchor instanceof HTMLAnchorElement) || anchor.hasAttribute("download") || anchor.getAttribute("href")?.startsWith("#/")) return;
            const url = new URL(anchor.href);
            if (url.origin === location.origin && TEXT_FILE.test(url.pathname)) openText(event, anchor);
          }} dangerouslySetInnerHTML={markup} />
        </>}
      </article>
      {article && <aside className="doc-toc-column"><ScrollArea orientation="vertical" maxHeight="calc(100dvh - var(--sticky-top) - 48px)" label="章节目录" fade={24} viewportRef={tocViewport}><Toc toc={toc} path={path} query={query} active={active} onPick={onPick} viewportRef={tocViewport} /></ScrollArea></aside>}
    </div>
  );
}

export function DocsPage() {
  const route = useRoute();
  const path = route.params.get("path");
  const query = route.params.get("dq") ?? "";
  const directoryViewport = useRef<HTMLDivElement>(null);
  const directoryColumn = useRef<HTMLElement>(null);
  useFitTop(directoryColumn);
  const [shownPath, setShownPath] = useState<string | null>(null);
  const lastPath = useRef(path);
  useEffect(() => { if (path) lastPath.current = path; }, [path]);
  return (
    <div className="page docs-layout">
      <div className="docs-page" data-reading={path ? "" : undefined}>
        <header className="page-head"><div><h1>文档</h1></div></header>
        <div className="docs-grid">
          <aside ref={directoryColumn} className="doc-sidebar">
            <div className="search-wrap"><SearchField label="搜索文档标题、路径和正文" placeholder="搜索文档" value={query} onValueChange={v => navigate(withParams(route, { dq: v, find: null }), { replace: true })} /></div>
            <ScrollArea orientation="vertical" className="doc-dir-scroll" label="文档目录" fade={0} viewportRef={directoryViewport}><Directory key={path ? "reading" : "directory"} current={shownPath ?? lastPath.current ?? undefined} query={query} viewportRef={directoryViewport} /></ScrollArea>
          </aside>
          <div className="doc-main">
            {path ? <Article path={path} anchor={route.params.get("h")} query={query} onShown={setShownPath} /> : (
              <div className="doc-welcome">
                <EmptyState title="选择一份文档" description="从目录选择使用指南、设计研究或素材用法。" />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
