import { sampleOption } from "@/ui/search-results";
import { Button } from "@/registry/components/button/button";
import { LinkButton } from "@/ui/LinkButton";
import { RenderSession } from "@/ui/RenderGate";
import { useContext, useEffect, useEffectEvent, useImperativeHandle, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import Badge from "@/registry/components/badge/badge";
import { Carousel } from "@/registry/components/carousel/carousel";
import { Dialog, DialogContent } from "@/registry/components/dialog/dialog";
import { Combobox } from "@/registry/components/combobox/combobox";
import { Select } from "@/registry/components/select/select";
import { Columns2, Crosshair, ExternalLink, Pause, Play, RotateCcw, Volume2, VolumeX } from "@/ui/icons";
import { StageNote, StageToolbar } from "@/ui/StageToolbar";
import { href, navigate, useRoute, withParams } from "@/core/router";
import { openText, TEXT_FILE } from "@/core/open-text";
import { publishedRawOrLocal, publishedSourceRepositoryUrl } from "@/core/markdown";
import type { Entry } from "@/core/types";
import { awaitMediaFirstFrame, retryVideo as reloadVideo, watchMediaBuffering } from "@/runtime/embed-loading.js";
import { Bullets, CodeLine, DocLinks, EntryLinks, has, SourceList, useEvidenceLabel, KV, Palette, ParamTable, PromptBlock, Prose, RelatedEntries, Section, Sources } from "@/ui/blocks";
import { DetailLayout, GalleryStage } from "@/ui/DetailPage";
import { byId, useAtlas } from "@/ui/context";
import { DemoFrame, StageLoadNotice, useLocator, ViewportControl, type Focus, type Viewport } from "./stage";
import { useMaterialDemoController, type MaterialDemoController } from "./material-demo";

type L = Record<string, any>;
/** labels.json 没有收录、但页面上会直接显示的枚举值。 */
const ENUM: Record<string, string> = { "reference-study": "参考研究（对照原站复刻）", "visual-adaptation": "视觉改编", dark: "深色", light: "浅色", system: "跟随系统" };
const lab = (labels: L, path: string[], v: string) => path.reduce<any>((o, k) => o?.[k], labels)?.[v] ?? v;

function useViewport(fallback: Viewport) {
  const route = useRoute();
  const v = route.params.get("view") as Viewport | null;
  const value: Viewport = v === "fit" || v === "wide" || v === "mobile" ? v : fallback;
  return [value, (next: Viewport) => navigate(withParams(route, { view: next === fallback ? null : next }), { replace: true })] as const;
}

type MediaStatus = "pending" | "loading" | "slow" | "failed" | "ready";

function useMediaStatus(active = true) {
  const [status, setStatus] = useState<MediaStatus>("pending");
  useEffect(() => {
    if (!active || (status !== "pending" && status !== "loading")) return;
    const timer = window.setTimeout(() => setStatus(current => {
      if (current !== status) return current;
      return status === "pending" ? "loading" : "slow";
    }), status === "pending" ? 200 : 12000);
    return () => window.clearTimeout(timer);
  }, [active, status]);
  return [status, setStatus] as const;
}

function MediaNotice({ status, label, onRetry }: { status: MediaStatus; label: string; onRetry: () => void }) {
  if (status === "pending" || status === "ready") return null;
  const message = status === "failed" ? `${label}未能载入` : status === "slow" ? `${label}仍在载入` : `正在载入${label}`;
  return <StageLoadNotice message={message} pending={status !== "failed"} onRetry={status !== "loading" ? onRetry : undefined} />;
}

function assetRuntime() {
  return (window as Window & { AtlasAssets?: {
    resolve: (url: string) => string;
    retry: (node: HTMLElement) => void;
    pause: (video: HTMLVideoElement) => void;
  } }).AtlasAssets;
}

function DetailImage({ src, alt, label, className, lazy, active = true, onOpen }: {
  src: string; alt: string; label: string; className?: string; lazy?: boolean; active?: boolean; onOpen?: () => void;
}) {
  const image = useRef<HTMLImageElement>(null);
  const [attempt, setAttempt] = useState(0);
  const [nearViewport, setNearViewport] = useState(false);
  const [status, setStatus] = useMediaStatus(active && (!lazy || nearViewport));
  const source = useMemo(() => {
    const resolved = assetRuntime()?.resolve(src) ?? src;
    if (!attempt) return resolved;
    const url = new URL(resolved, document.baseURI);
    url.searchParams.set("_retry", String(attempt));
    return url.href;
  }, [src, attempt]);
  useEffect(() => {
    if (!lazy || nearViewport) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setNearViewport(true);
      observer.disconnect();
    }, { rootMargin: "120px" });
    observer.observe(image.current!);
    return () => observer.disconnect();
  }, [attempt, lazy, nearViewport]);
  function retry() {
    setStatus("pending");
    assetRuntime()?.retry(image.current!);
    setAttempt(n => n + 1);
  }
  const picture = <img key={attempt} ref={image} src={source} alt={alt} loading={lazy ? "lazy" : undefined}
    data-ready={status === "ready" ? "" : undefined} onLoad={() => setStatus("ready")} onError={() => setStatus("failed")} />;
  return <div className={className ? `detail-media ${className}` : "detail-media"}>
    {onOpen ? <a href={src} target="_blank" rel="noopener" onClick={event => { event.preventDefault(); onOpen(); }}>{picture}</a> : picture}
    {active ? <MediaNotice status={status} label={label} onRetry={retry} /> : null}
  </div>;
}

/* ---------- 案例 ---------- */

function CaseStage({ e }: { e: Entry }) {
  const route = useRoute();
  const render = useContext(RenderSession);
  const defaultViewport: Viewport = e.defaultViewport === "wide" || e.defaultViewport === "mobile" ? e.defaultViewport : "fit";
  const [viewport, setViewport] = useViewport(defaultViewport);
  const [reload, setReload] = useState(0);
  const compare = route.params.get("ref") === "1" && !!e.referencePreview;
  return (
    <div className="stage">
      <StageToolbar viewport={compact => <ViewportControl value={viewport} onChange={setViewport} compact={compact} />} items={[
        { id: "replay", label: "重播", icon: <RotateCcw aria-hidden="true" />, onSelect: () => setReload(n => n + 1) },
        ...(e.referencePreview ? [{ id: "compare", label: compare ? "退出对照" : "原站对照", reserve: ["原站对照", "退出对照"], icon: <Columns2 aria-hidden="true" />, onSelect: () => navigate(withParams(route, { ref: compare ? null : "1" }), { replace: true }) }] : []),
        { id: "open", label: "新标签页", icon: <ExternalLink aria-hidden="true" />, onSelect: () => window.open(render.url(e.demo), "_blank", "noopener") },
      ]} />
      <div className={compare ? "stage-split" : "stage-single"}>
        {compare ? (
          <figure className="reference-shot">
            <figcaption>原站截图{e.capturedAt ? ` · ${e.capturedAt}` : ""}</figcaption>
            <DetailImage key={e.referencePreview} className="reference-scroll" src={e.referencePreview} alt={`${e.title} 原站截图`} label="原站截图" />
            {e.referencePreviewNote ? <p className="muted">{e.referencePreviewNote}</p> : null}
          </figure>
        ) : null}
        <div className="stage-demo">
          {compare ? <p className="stage-caption">复刻 Demo</p> : null}
          <DemoFrame src={render.url(e.demo)} viewport={viewport} reloadKey={reload} title={`${e.title} Demo`} />
        </div>
      </div>
    </div>
  );
}

function Migration({ m }: { m: any }) {
  if (!has(m)) return null;
  if (Array.isArray(m)) return <ParamTable rows={m} cols={[["field", "位置"], ["how", "修改方法"]]} />;
  return (
    <>
      <KV data={{ entrypoint: m.entrypoint, editGuide: m.editGuide }} labels={{ entrypoint: "复用入口", editGuide: "修改入口说明" }} />
      <Bullets title="需要修改的文件" items={m.files} />
    </>
  );
}

export function CaseDetail({ e }: { e: Entry }) {
  const { data } = useAtlas();
  const L = data.labels;
  const fullPrompt = [e.prompt, e.negativePrompt ? `负向约束：\n${e.negativePrompt}` : ""].filter(Boolean).join("\n\n");
  return (
    <DetailLayout
      kind="cases"
      e={e}
      subtitle={e.subtitle}
      meta={<>
        <Badge>{lab(L, ["cases", "category"], e.category)}</Badge>
        <Badge>{e.country}</Badge>
        {e.capturedAt ? <Badge>采集 {e.capturedAt}</Badge> : null}
        {e.referenceUrl ? <LinkButton variant="ghost" size="sm"  href={e.referenceUrl} target="_blank" rel="noopener">原站 <ExternalLink aria-hidden="true" /></LinkButton> : null}
      </>}
      stage={<CaseStage e={e} />}
    >
      <Section id="overview" title="概览">
        <Prose text={e.summary} />
        <KV data={{ productFocus: e.productFocus, theme: e.theme, edition: e.edition, implementation: ENUM[e.implementation] ?? e.implementation, studyScope: ENUM[e.studyScope] ?? e.studyScope, theoryVerifiedAt: e.theoryVerifiedAt }} labels={{ productFocus: "设计重点", theme: "主题与情绪", edition: "采集版本", implementation: "实现类别", studyScope: "研究范围", theoryVerifiedAt: "理论核验" }} />
        {has(e.tags) ? <div className="badge-row">{e.tags.map((t: string) => <a key={t} className="badge-link" href={href("/cases", { q: t })}><Badge>{t}</Badge></a>)}</div> : null}
      </Section>
      <Section id="principles" title="设计机制"><Bullets items={e.principles} /></Section>
      <Section id="interaction" title="交互"><Bullets items={e.interaction} /></Section>
      <Section id="composition" title="构成"><KV data={e.composition} labels={L.cases.composition} order={Object.keys(L.cases.composition)} /></Section>
      <Section id="tokens" title="色板与 Token">
        {has(e.tokens?.palette) ? <Palette colors={e.tokens.palette} /> : null}
        <KV data={{ accent: e.accent, background: e.background, type: e.tokens?.type, layout: e.tokens?.layout, motion: e.tokens?.motion }} labels={{ accent: "强调色", background: "背景色", type: "字体与排版", layout: "布局", motion: "动效" }} />
        {e.tokens?.accentRoles ? <ParamTable rows={Object.entries(e.tokens.accentRoles).map(([k, v]) => ({ theme: k === "dark" ? "深色" : "浅色", ...(v as L) }))} cols={[["theme", "主题"], ["accent1", "深色强调"], ["accent2", "强调文字"], ["accent3", "实心底"], ["accent3Ink", "实心字"], ["accentMark", "高亮条"], ["accent4", "柔和底"]]} /> : null}
      </Section>
      <Section id="behavior" title="主题与声音">
        <KV
          data={{ mode: lab(L, ["cases", "themeBehavior.mode"], e.themeBehavior?.mode), default: ENUM[e.themeBehavior?.default] ?? e.themeBehavior?.default, control: e.themeBehavior?.control, designReason: e.themeBehavior?.designReason, sound: lab(L, ["cases", "soundBehavior.kind"], e.soundBehavior?.kind), soundControl: e.soundBehavior?.control, soundRole: e.soundBehavior?.interactionRole }}
          labels={{ mode: "主题模式", default: "默认主题", control: "主题控制", designReason: "主题理由", sound: "声音类别", soundControl: "声音控制", soundRole: "声音作用" }}
        />
      </Section>
      <Section id="fit" title="适用场景与限制">
        <Bullets title="适用" items={e.useCases} />
        <Bullets title="避用" items={e.avoid} />
        <Bullets title="约束" items={e.constraints} />
      </Section>
      <RelatedEntries kind="cases" entry={e} />
      <Section id="migration" title="迁移指南"><Migration m={e.migration} /></Section>
      <Section id="exercise" title="改造练习"><Prose text={e.exercise} /></Section>
      <Section id="prompt" title="Prompt">
        <PromptBlock title="实现 Prompt" note="复制时附带负向约束" text={fullPrompt} />
        <PromptBlock title="负向约束" text={e.negativePrompt} />
      </Section>
      <Section id="sources" title="来源"><Sources items={e.sources} /></Section>
      <Section id="docs" title="研究文档与资料">
        <DocLinks docs={[{ label: "研究拆解", path: e.$.research }, { label: "复刻对照", path: e.$.fidelity }, { label: "许可说明", path: e.$.licenses }, { label: "Prompt 原文", path: e.$.prompt }]} />
        {e.assetManifest ? <p><LinkButton variant="ghost" size="sm"  href={publishedRawOrLocal(e.assetManifest)} target="_blank" rel="noopener" onClick={openText}>素材来源清单 JSON <ExternalLink aria-hidden="true" /></LinkButton></p> : null}
      </Section>
    </DetailLayout>
  );
}

/* ---------- 巧思 ---------- */

function PatternSources({ e, locate }: { e: Entry; locate: (caseId: string) => void }) {
  const { data } = useAtlas();
  const evidence = useEvidenceLabel();
  const groups = new Map<string, L[]>();
  for (const source of e.sources) {
    const key = JSON.stringify([source.caseId, source.referenceUrl, source.capturedAt]);
    const group = groups.get(key);
    if (group) group.push(source);
    else groups.set(key, [source]);
  }
  const sources = [...groups.values()];
  const showPerNote = sources.some(group => group.some(s => s.evidence !== group[0]!.evidence));
  return (
    <SourceList items={sources.map(group => {
      const first = group[0]!;
      return {
        tag: showPerNote ? undefined : evidence(first.evidence),
        title: byId(data.cases, first.caseId)?.title ?? first.caseId,
        url: first.referenceUrl,
        meta: first.capturedAt,
        actions: first.focus ? (
          <Button variant="ghost" size="sm" onClick={() => locate(first.caseId)}>
            <Crosshair aria-hidden="true" /> 在 Demo 中定位
          </Button>
        ) : null,
        note: group.map(source => {
          const observation = parseObservation(source.observation);
          return (
            <p key={source.locator}>
              {showPerNote && <Badge>{evidence(source.evidence)}</Badge>}
              {observation.title && <strong>{observation.title}</strong>}
              {observation.note}
            </p>
          );
        }),
      };
    })} />
  );
}

function parseObservation(raw: string): { title?: string; note: string } {
  if (raw.startsWith("{")) {
    try { const o = JSON.parse(raw); return { title: o.title, note: o.note ?? "" }; } catch { /* 原文不是 JSON 时按文字显示 */ }
  }
  return { note: raw };
}

function PatternStage({ sources, locateRef }: { sources: { caseId: string; focus: Focus }[]; locateRef: RefObject<(() => void) | null> }) {
  const { data } = useAtlas();
  const route = useRoute();
  const sel = sources.find(s => s.caseId === route.params.get("source")) ?? sources[0]!;
  const c = byId(data.cases, sel.caseId);
  const render = useContext(RenderSession);
  const entrypoint = sel.focus.entrypoint ?? c?.demo;
  const src = entrypoint && render.url(entrypoint);
  const [viewport, setViewport] = useViewport(sel.focus.viewport ?? (sel.caseId === "chatgpt-platform" ? "wide" : "fit"));
  const [reload, setReload] = useState(0);
  const { box, onFrame, relocate, desktopFallback } = useLocator(sel.focus, viewport);
  useImperativeHandle(locateRef, () => relocate, [relocate]);
  if (!src) return null;
  return (
    <div className="stage">
      <StageToolbar viewport={compact => <ViewportControl value={viewport} onChange={setViewport} compact={compact} />} content={sources.length > 1 ? (
          <div className="picker picker-source">
            <Select label="来源案例" value={sel.caseId} onValueChange={v => navigate(withParams(route, { source: v, view: null }), { replace: true })} options={sources.map(s => ({ value: s.caseId, label: `来源：${byId(data.cases, s.caseId)?.title ?? s.caseId}` }))} />
          </div>
        ) : null} items={[
        { id: "replay", label: "重播", icon: <RotateCcw aria-hidden="true" />, onSelect: () => setReload(n => n + 1) },
        { id: "locate", label: "重新定位", icon: <Crosshair aria-hidden="true" />, onSelect: relocate },
        { id: "open", label: "新标签页", icon: <ExternalLink aria-hidden="true" />, onSelect: () => window.open(src, "_blank", "noopener") },
      ]} />
      <StageNote title={sel.focus.label}>{sel.focus.instruction}</StageNote>
      <div className="stage-single"><div className="stage-demo">
        <DemoFrame key={sel.caseId} src={src} viewport={viewport} reloadKey={reload} title={`${c?.title ?? ""} Demo`}
          box={box} onFrame={onFrame} loadingTarget={sel.focus.phase === "loading" ? sel.focus.target : undefined}
          landscape={sel.focus.viewport === "wide" && sel.focus.phase !== "loading"} desktopFallback={desktopFallback} />
      </div></div>
    </div>
  );
}

export function PatternDetail({ e }: { e: Entry }) {
  const { data } = useAtlas();
  const L = data.labels;
  const route = useRoute();
  const locateRef = useRef<(() => void) | null>(null);
  const sources = useMemo(() => {
    const seen = new Map<string, { caseId: string; focus: Focus }>();
    for (const s of e.sources) if (!seen.has(s.caseId) && s.focus) seen.set(s.caseId, { caseId: s.caseId, focus: s.focus });
    return [...seen.values()];
  }, [e]);
  const current = sources.find(s => s.caseId === route.params.get("source")) ?? sources[0];
  function locate(caseId: string) {
    if (current?.caseId === caseId) locateRef.current?.();
    else navigate(withParams(route, { source: caseId, view: null }), { replace: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  return (
    <DetailLayout
      kind="patterns"
      e={e}
      subtitle={e.summary}
      meta={<>
        <Badge>{e.category}</Badge>
        {e.experienceTypes.map((t: string) => <Badge key={t}>{lab(L, ["patterns", "experienceTypes"], t)}</Badge>)}
        <Badge tone="info">{lab(L, ["patterns", "composition.role"], e.composition.role)}</Badge>
      </>}
      renderSource={current?.caseId}
      renderLoad={e.renderLoad ?? (current && byId(data.cases, current.caseId)?.renderLoad)}
      stage={sources.length ? <PatternStage sources={sources} locateRef={locateRef} /> : null}
    >
      <Section id="mechanism" title="机制">
        <KV data={{ mechanism: e.mechanism, trigger: e.trigger, effect: e.effect }} labels={{ mechanism: "机制", trigger: "触发", effect: "效果" }} />
      </Section>
      <Section id="params" title="参数"><ParamTable rows={e.parameters} cols={[["name", "参数"], ["value", "参考值"], ["note", "说明"]]} /></Section>
      <Section id="fit" title="适用与限制">
        <Bullets title="适用" items={e.useCases} />
        <Bullets title="避用" items={e.avoid} />
        <Bullets title="约束" items={e.constraints} />
      </Section>
      <Section id="composition" title="组合关系">
        <KV data={{ role: lab(L, ["patterns", "composition.role"], e.composition.role), notes: e.composition.notes }} labels={{ role: "组合职责", notes: "组合说明" }} />
        {has(e.composition.pairsWellWith) ? <><h3 className="sub">适合搭配</h3><EntryLinks kind="patterns" ids={e.composition.pairsWellWith} /></> : null}
        {has(e.composition.conflicts) ? <><h3 className="sub">冲突</h3><EntryLinks kind="patterns" ids={e.composition.conflicts} /></> : null}
      </Section>
      <RelatedEntries kind="patterns" entry={e} />
      <Section id="sources" title="来源"><PatternSources e={e} locate={locate} /></Section>
      <Section id="prompt" title="Prompt"><PromptBlock title="实现 Prompt" text={e.prompt} /></Section>
      <Section id="files" title="取材文件与文档">
        <DocLinks docs={[{ label: "Prompt 原文", path: e.$.prompt }, { label: "研究文档", path: e.$.research }]} />
        <FileList files={e.sourceFiles} />
      </Section>
    </DetailLayout>
  );
}

function FileList({ files }: { files?: string[] }) {
  if (!has(files)) return null;
  return (
    <ul className="file-list">
      {files!.map(f => {
        const p = f.replace(/\\/g, "/");
        const markdown = p.endsWith(".md");
        const sourceUrl = markdown ? undefined : publishedSourceRepositoryUrl(p);
        const target = markdown ? href("/docs", { path: p }) : p.startsWith("entries/") ? href("/" + p.replace(/^entries\//, "").replace(/\.json$/, "")) : sourceUrl ?? p;
        const external = !markdown && !p.startsWith("entries/");
        return <li key={f}><a href={target} target={external ? "_blank" : undefined} rel={external ? "noopener" : undefined} className="mono" onClick={external && !sourceUrl && TEXT_FILE.test(p) ? openText : undefined}>{p}</a></li>;
      })}
    </ul>
  );
}

/* ---------- 素材 ---------- */

function MaterialStage({ e, ctrl }: { e: Entry; ctrl: MaterialDemoController }) {
  const defaultViewport: Viewport = e.defaultViewport === "wide" || e.defaultViewport === "mobile" ? e.defaultViewport : "fit";
  const [viewport, setViewport] = useViewport(defaultViewport);
  const render = useContext(RenderSession);
  const { demos, activeDemo: cur, activeIndex: i, unregistered } = ctrl;
  const countText = unregistered || i < 0 ? `—/${demos.length}` : `${i + 1}/${demos.length}`;
  return (
    <div className="stage">
      <StageToolbar viewport={compact => <ViewportControl value={viewport} onChange={setViewport} compact={compact} />} content={demos.length > 1 ? (
          <div className="demo-picker">
            <div className="picker picker-demo">
              <Combobox
                label={`样例（${countText}）`}
                placeholder={unregistered ? `页内视图 · ${unregistered.title}` : "搜索样例"}
                clearable={false}
                value={cur?.id ?? ""}
                onValueChange={v => ctrl.selectDemo(demos.find(d => d.id === v))}
                options={demos.map(d => sampleOption(d, d.group ? `${d.group} · ${d.title}` : d.title))}
              />
            </div>
            <span className="picker-count muted">{countText}</span>
          </div>
        ) : null} items={[
        { id: "replay", label: "重播", icon: <RotateCcw aria-hidden="true" />, onSelect: ctrl.replay },
        { id: "open", label: "新标签页", icon: <ExternalLink aria-hidden="true" />, onSelect: () => ctrl.openInNewTab(render.url) },
      ]} />
      {unregistered ? (
        <StageNote title={unregistered.title}>当前位于素材内部子页面，可通过上方菜单返回已收录样例。</StageNote>
      ) : cur?.summary ? (
        <StageNote title={demos.length === 1 ? cur.title : undefined}>{cur.summary}</StageNote>
      ) : null}
      <div className="stage-single"><div className="stage-demo">
        <DemoFrame src={render.url(ctrl.frameSrc)} mountNonce={ctrl.mountNonce} viewport={viewport} reloadKey={ctrl.reloadKey} title={`${e.title} 样例`} demoSync={ctrl.demoSync} />
      </div></div>
    </div>
  );
}

type VigilStatus = "pending" | "failed" | "ready";

function VigilCanvas({ pieceId, isImage, video, attempt, onStatus }: {
  pieceId: string; isImage: boolean; video: RefObject<HTMLVideoElement | null>; attempt: number; onStatus: (status: VigilStatus) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const current = canvas.current!;
    const original = isImage ? null : video.current;
    const events = new AbortController();
    let frame = 0, alive = true;
    let release: (() => void) | undefined;
    const base = "demos/materials/0010-vigil/demo/";
    const load = (file: string) => {
      const url = new URL(base + file, location.href);
      if (attempt) url.searchParams.set("retry", String(attempt));
      return import(/* @vite-ignore */ url.href);
    };
    const stopDrawing = () => {
      events.abort();
      if (frame) original?.cancelVideoFrameCallback(frame);
    };
    const fail = () => {
      if (!alive) return;
      stopDrawing();
      onStatus("failed");
    };
    const contextLost = () => { release = undefined; fail(); };
    current.addEventListener("webglcontextlost", contextLost);
    Promise.all([load("renderer.js"), load("pieces.js")]).then(([r, p]) => {
      if (!alive) return;
      const piece = p.pieces.find((x: L) => x.id === pieceId);
      if (!piece) { fail(); return; }
      current.width = piece.originalWidth;
      current.height = piece.originalHeight;
      release = () => r.releaseRenderer(current);
      const paint = (time: number) => r.renderPiece(current, piece, time);
      const paintCurrent = () => paint(original?.currentTime ?? 0);
      paintCurrent();
      onStatus("ready");
      if (!original) return;
      const { signal } = events;
      original.addEventListener("seeked", paintCurrent, { signal });
      original.addEventListener("loadeddata", paintCurrent, { signal });
      if (original.requestVideoFrameCallback) {
        const draw: VideoFrameRequestCallback = (_, { mediaTime }) => {
          if (!original.paused) paint(mediaTime);
          frame = original.requestVideoFrameCallback(draw);
        };
        frame = original.requestVideoFrameCallback(draw);
      } else {
        original.addEventListener("timeupdate", () => {
          if (!original.paused) paintCurrent();
        }, { signal });
      }
    }).catch(fail);
    return () => {
      alive = false;
      stopDrawing();
      current.removeEventListener("webglcontextlost", contextLost);
      release?.();
    };
  }, [pieceId, isImage, video, attempt, onStatus]);
  return <div className="detail-media"><canvas ref={canvas} /></div>;
}

function VigilCompare({ item }: { item: L }) {
  const video = useRef<HTMLVideoElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const retryTime = useRef(0);
  const videoEvents = useRef<AbortController | null>(null);
  const original: string = item.compare.original;
  const isImage = /\.(?:jpe?g|png|webp|avif|gif)$/i.test(original);
  const source = useMemo(() => assetRuntime()?.resolve(original) ?? original, [original]);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [renderAttempt, setRenderAttempt] = useState(0);
  const [imageAttempt, setImageAttempt] = useState(0);
  const [videoAttempt, setVideoAttempt] = useState(0);
  const [originalStatus, setOriginalStatus] = useState<VigilStatus | "slow">("pending");
  const [renderStatus, setRenderStatus] = useState<VigilStatus>("pending");
  const [buffering, setBuffering] = useState<"waiting" | "slow" | null>(null);
  const ready = originalStatus === "ready" && renderStatus === "ready";
  const failed = originalStatus === "failed" || renderStatus === "failed";
  function pause(current: HTMLVideoElement) {
    const assets = assetRuntime();
    if (assets) assets.pause(current);
    else current.pause();
  }
  function play(current: HTMLVideoElement) {
    setPaused(false);
    current.play().catch(() => {
      if (!current.paused) return;
      pause(current);
      setPaused(true);
    });
  }
  const autoPlay = useEffectEvent((current: HTMLVideoElement) => {
    if (!paused) play(current);
  });
  useEffect(() => {
    const current = video.current;
    if (!current) return;
    if (ready) autoPlay(current);
    else if (failed) { pause(current); setPaused(true); }
  }, [ready, failed]);
  useEffect(() => {
    if (isImage || originalStatus !== "pending") return;
    const timer = window.setTimeout(() => {
      setOriginalStatus(status => status === "pending" ? "slow" : status);
    }, 30000);
    return () => window.clearTimeout(timer);
  }, [isImage, originalStatus]);
  useEffect(() => {
    if (buffering !== "waiting") return;
    const timer = window.setTimeout(() => setBuffering("slow"), 12000);
    return () => window.clearTimeout(timer);
  }, [buffering]);
  useEffect(() => {
    const current = video.current;
    return () => {
      if (!current) return;
      pause(current);
      current.removeAttribute("src");
      current.load();
    };
  }, [isImage]);
  useEffect(() => {
    const current = video.current;
    if (isImage || !current) return;
    const controller = new AbortController();
    const { signal } = controller;
    videoEvents.current = controller;
    const restoreTime = () => {
      if (retryTime.current && retryTime.current < current.duration) current.currentTime = retryTime.current;
      retryTime.current = 0;
    };
    const fail = () => {
      if (signal.aborted) return;
      controller.abort();
      setBuffering(null);
      setOriginalStatus("failed");
    };
    current.addEventListener("loadedmetadata", restoreTime, { signal });
    current.addEventListener("error", fail, { signal });
    if (videoAttempt) reloadVideo(current);
    if (current.readyState >= HTMLMediaElement.HAVE_METADATA) restoreTime();
    watchMediaBuffering(current, { signal, onBuffering: waiting => setBuffering(waiting ? "waiting" : null) });
    awaitMediaFirstFrame(current, { autoplay: false, signal }).then(() => {
      if (!signal.aborted) setOriginalStatus("ready");
    }, fail);
    return () => controller.abort();
  }, [isImage, videoAttempt]);
  function retry() {
    const current = video.current;
    if (current) {
      pause(current);
      setPaused(true);
      setBuffering(null);
    }
    if (renderStatus === "failed") {
      setRenderStatus("pending");
      setRenderAttempt(Date.now());
    }
    if (originalStatus === "failed" || originalStatus === "slow") {
      setOriginalStatus("pending");
      if (current) {
        videoEvents.current?.abort();
        retryTime.current = current.currentTime || retryTime.current;
        setVideoAttempt(n => n + 1);
      } else {
        const img = image.current!;
        assetRuntime()?.retry(img);
        if (img.complete && !img.naturalWidth) setImageAttempt(n => n + 1);
      }
    }
  }
  return (
    <div className="vigil-compare">
      {!isImage ? <div className="vigil-sound" style={{ gap: "var(--space-2)" }}>
        <Button variant="secondary" size="sm" disabled={!ready} aria-label={paused ? "播放原作与复刻" : "暂停原作与复刻"} onClick={() => {
          const current = video.current!;
          if (paused) play(current);
          else { pause(current); setPaused(true); }
        }}>{paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}</Button>
        {item.compare.sound ? <Button variant="secondary" size="sm" disabled={!ready} aria-label={muted ? "打开原作声音" : "静音"} onClick={() => setMuted(!muted)}>{muted ? <VolumeX /> : <Volume2 />}</Button> : null}
      </div> : null}
      <div className="vigil-pair">
        <figure>
          <figcaption>原作</figcaption>
          <div className="detail-media">
            {isImage ? <img key={imageAttempt} ref={image} src={source} alt={item.caption}
              onLoad={() => setOriginalStatus("ready")} onError={() => setOriginalStatus("failed")} /> :
            <video ref={video} src={source} preload="auto" loop muted={muted} playsInline />}
            {ready && buffering ? <div className="vigil-video-buffering" data-buffering="" role="status">
              {buffering === "slow" ? "视频仍在缓冲" : "正在缓冲视频…"}
            </div> : null}
          </div>
        </figure>
        <figure>
          <figcaption>WebGL 复刻</figcaption>
          <VigilCanvas key={renderAttempt} pieceId={item.compare.piece} isImage={isImage} video={video}
            attempt={renderAttempt} onStatus={setRenderStatus} />
        </figure>
        {!ready ? <StageLoadNotice
          message={originalStatus === "failed" ? (isImage ? "原作图片未能载入" : "原作视频未能载入") : renderStatus === "failed" ? "WebGL 复刻未能载入" : "正在准备原作视频与复刻"}
          pending={!failed}
          progress={(Number(originalStatus === "ready") + Number(renderStatus === "ready")) / 2}
          onRetry={failed || originalStatus === "slow" ? retry : undefined}
        /> : null}
      </div>
    </div>
  );
}

function Gallery({ e }: { e: Entry }) {
  const { data } = useAtlas();
  const images = e.gallery as L[];
  const [opening, setOpening] = useState({ index: 0, key: 0 });
  const [open, setOpen] = useState(false);
  const [comparison, setComparison] = useState<L | null>(null);
  const carousel = useRef<HTMLDivElement>(null);
  const kinds = [...new Set(images.map(g => g.kind))];
  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent title="素材画廊" description={e.title} className="gallery-dialog" onOpenAutoFocus={event => { event.preventDefault(); carousel.current?.querySelector<HTMLElement>('[role="group"]')?.focus({ preventScroll: true }); }}>
          <div ref={carousel} className="gallery-content">
            <Carousel key={opening.key} label={`${e.title}画廊`} className="gallery-carousel" defaultIndex={opening.index} onIndexChange={index => setOpening(previous => ({ ...previous, index }))} slideSize="100cqw" slideLabel={(i, count) => `第 ${i + 1} 张，共 ${count} 张`}>
              {images.map((image, i) => <figure key={image.path}>
                <DetailImage src={image.path} alt={image.caption} label="图片" lazy active={i === opening.index} />
                <figcaption>
                  <p>{image.caption}</p>
                  <div className="gallery-modal-links">
                    <LinkButton variant="ghost" size="sm" href={image.path} target="_blank" rel="noopener">原图 <ExternalLink aria-hidden="true" /></LinkButton>
                    {image.replicaPage ? <LinkButton variant="ghost" size="sm" href={image.replicaPage} target="_blank" rel="noopener">复刻页 <ExternalLink aria-hidden="true" /></LinkButton> : null}
                    {image.sourceUrl ? <LinkButton variant="ghost" size="sm" href={image.sourceUrl} target="_blank" rel="noopener">出处 <ExternalLink aria-hidden="true" /></LinkButton> : null}
                  </div>
                  {image.license ? <p className="muted small">{image.license}</p> : null}
                </figcaption>
              </figure>)}
            </Carousel>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={comparison !== null} onOpenChange={value => { if (!value) setComparison(null); }}>
        <DialogContent title="原作与 WebGL 复刻" description={comparison?.caption} className="vigil-dialog">
          {comparison ? <VigilCompare key={comparison.path} item={comparison} /> : null}
        </DialogContent>
      </Dialog>
      {kinds.map(k => (
        <div key={k}>
          {kinds.length > 1 ? <h3 className="sub">{lab(data.labels, ["materials", "gallery[].kind"], k)}</h3> : null}
          <ul className="gallery" style={{ ["--ratio" as string]: e.galleryRatio ?? "4/3", ["--fit" as string]: e.galleryFit ?? "cover" }}>
            {images.filter(g => g.kind === k).map(g => (
              <li key={g.path}>
                <DetailImage src={g.path} alt={g.caption} label="图片" lazy onOpen={() => {
                  setOpening(previous => ({ index: images.indexOf(g), key: previous.key + 1 }));
                  setOpen(true);
                }} />
                <p>{g.caption}</p>
                <div className="gallery-actions">
                  {g.compare ? <Button variant="ghost" size="sm"  onClick={() => setComparison(g)}><Columns2 aria-hidden="true" /> 原作与复刻</Button> : null}
                  {g.replicaPage ? <LinkButton variant="ghost" size="sm"  href={g.replicaPage} target="_blank" rel="noopener">复刻页 <ExternalLink aria-hidden="true" /></LinkButton> : null}
                  {g.sourceUrl ? <LinkButton variant="ghost" size="sm"  href={g.sourceUrl} target="_blank" rel="noopener">出处 <ExternalLink aria-hidden="true" /></LinkButton> : null}
                </div>
                {g.license ? <p className="muted small">{g.license}</p> : null}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </>
  );
}

export function MaterialDetail({ e }: { e: Entry }) {
  const demoCtrl = useMaterialDemoController(e);
  const cur = demoCtrl.unregistered ? null : demoCtrl.activeDemo;
  return (
    <DetailLayout
      kind="materials"
      e={e}
      subtitle={e.summary}
      meta={<>
        <Badge>{e.category}</Badge>
        {e.upstream?.version ? <Badge>v{e.upstream.version}</Badge> : null}
        {e.license?.name ? <Badge tone="info">{e.license.name}</Badge> : null}
      </>}
      stage={e.demo ? <MaterialStage e={e} ctrl={demoCtrl} /> : has(e.gallery) ? <GalleryStage e={e}><Gallery e={e} /></GalleryStage> : null}
    >
      {e.demo ? <Section id="gallery" title={`画廊（${e.gallery?.length ?? 0}）`}>{has(e.gallery) ? <Gallery e={e} /> : null}</Section> : null}
      <Section id="install" title="安装与取材"><CodeLine text={e.install} label="复制命令" /></Section>
      <Section id="workflow" title="工作流">{has(e.workflow) ? <ol className="steps">{e.workflow.map((s: string, i: number) => <li key={i}>{s}</li>)}</ol> : null}</Section>
      <Section id="demo-params" title="当前样例参数">
        {cur?.component && !cur.title.includes(cur.component) ? <p className="mono">{cur.component}</p> : null}
        <ParamTable rows={cur?.parameters} cols={[["name", "参数"], ["value", "参考值"], ["note", "说明"]]} />
        <Prose text={e.demoNote} />
      </Section>
      <Section id="fit" title="适用与限制">
        <Bullets title="适用" items={e.useCases} />
        <Bullets title="避用" items={e.avoid} />
        <Bullets title="约束" items={e.constraints} />
      </Section>
      <Section id="upstream" title="上游、版本与许可">
        <KV data={e.upstream} labels={{ url: "上游地址", verifiedAt: "核验日期", repository: "仓库", commit: "固定提交", version: "版本", threeVersion: "Three.js 版本" }} />
        <KV data={e.license} labels={{ name: "许可", scope: "范围", url: "许可原文", notes: "说明" }} />
      </Section>
      <RelatedEntries kind="materials" entry={e} />
      <Section id="sources" title="来源"><Sources items={e.sources} /></Section>
      <Section id="prompt" title="Prompt"><PromptBlock title="实现 Prompt" text={e.prompt} /></Section>
      <Section id="docs" title="文档与原文">
        <DocLinks docs={[{ label: "使用说明", path: e.$.research }, { label: "原文主文档", path: e.$.snapshot }, { label: "复刻对照", path: e.$.fidelity }, { label: "许可说明", path: e.$.licenses }, { label: "Prompt 原文", path: e.$.prompt }]} />
        <FileList files={e.sourceFiles} />
      </Section>
    </DetailLayout>
  );
}
