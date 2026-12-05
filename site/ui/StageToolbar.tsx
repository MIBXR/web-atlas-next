import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ButtonGroup, type ButtonGroupItem } from "@/registry/components/button-group/button-group";

export function StageToolbar({ viewport, content, items }: { viewport?: ReactNode; content?: ReactNode; items: ButtonGroupItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const groupMeasureRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<() => void>(null);
  const narrowRef = useRef(false);
  const [narrow, setNarrow] = useState(false);
  const hasViewport = Boolean(viewport);
  const hasContent = Boolean(content);
  useLayoutEffect(() => {
    const bar = ref.current!;
    const view = viewportRef.current;
    const body = contentRef.current;
    const group = groupMeasureRef.current!;
    const measure = () => {
      const available = bar.getBoundingClientRect().width;
      if (!available) return;
      const collapsed = bar.hasAttribute("data-narrow");
      if (collapsed) bar.removeAttribute("data-narrow");
      if (body) {
        body.style.flex = "none";
        body.style.width = "min-content";
      }
      const viewportWidth = view?.getBoundingClientRect().width ?? 0;
      const contentWidth = body?.getBoundingClientRect().width ?? 0;
      const gap = parseFloat(getComputedStyle(bar).columnGap) || 0;
      const required = viewportWidth + contentWidth + group.getBoundingClientRect().width + gap * (Number(hasViewport) + Number(hasContent));
      if (body) {
        body.style.removeProperty("flex");
        body.style.removeProperty("width");
      }
      if (collapsed) bar.setAttribute("data-narrow", "");
      const next = required + (narrowRef.current ? 4 : 0) > available;
      if (narrowRef.current !== next) {
        narrowRef.current = next;
        setNarrow(next);
      }
    };
    measureRef.current = measure;
    const observer = new ResizeObserver(measure);
    observer.observe(bar);
    if (view) observer.observe(view);
    if (body) observer.observe(body);
    observer.observe(group);
    return () => {
      measureRef.current = null;
      observer.disconnect();
    };
  }, [hasViewport, hasContent]);
  useLayoutEffect(() => { measureRef.current?.(); }, [viewport, content, items]);
  return <div ref={ref} className="stage-toolbar" data-narrow={narrow ? "" : undefined} role="toolbar" aria-label="舞台工具栏">
    {viewport ? <div ref={viewportRef} className="stage-viewport">{viewport}</div> : null}
    {content ? <div ref={contentRef} className="stage-content">{content}</div> : null}
    <ButtonGroup label="Demo 操作" size="md" collapseLabels={false} className="stage-actions" items={narrow ? items.map(item => ({ ...item, iconOnly: true })) : items} />
    <div inert aria-hidden="true" style={{ position: "absolute", width: 0, height: 0, overflow: "hidden", visibility: "hidden" }}>
      <div ref={groupMeasureRef} style={{ width: "max-content" }}>
        <ButtonGroup label="Demo 操作" size="md" collapseLabels={false} items={items} />
      </div>
    </div>
  </div>;
}
