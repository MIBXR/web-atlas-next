import { useEffect, useMemo, useRef, useState } from "react";
import { CodeBlock } from "./examples/CodeCopy";
import { MetalExamplesV2, useMetalCursorSprite } from "./examples/metal-examples-v2";
import { PgTabs } from "./examples/PgTabs";
import { MetalFx, MetalText, setCursorLightConfig, useMetalBend, useMetalTextReflection } from "metal-fx";

const STRENGTH = 90;

type V2Type = "circle" | "text";
const V2_TYPES: Array<{ id: V2Type; label: string }> = [
  { id: "circle", label: "Circle button" },
  { id: "text", label: "Text" },
];
const V2_TYPE_OPTIONS = V2_TYPES.map((t) => ({ value: t.id, label: t.label }));
function buildSnippetV2(
  type: V2Type,
  strength: number,
  disableGlow: boolean,
  disableReflection: boolean,
  noCursor: boolean,
): string {
  const s = strength !== 1 ? ` strength={${strength.toFixed(2)}}` : "";
  const g = disableGlow ? " disableGlow" : "";
  const r = disableReflection ? "" : " reflectionTargets={[siblingRef]}";
  const body = snippetBodyV2(type, s, g, r);

  return noCursor
    ? `import { setCursorLightConfig } from 'metal-fx';\nsetCursorLightConfig({ cursor: false }); // no cursor reflection\n\n${body}`
    : body;
}

function snippetBodyV2(type: V2Type, s: string, g: string, r: string): string {
  switch (type) {
    case "circle":
      return [
        `import { MetalFx, useMetalBend } from 'metal-fx';`,
        ``,
        `const ref = useRef(null);`,
        `useMetalBend(ref); // cursor-driven liquid dent`,
        ``,
        `<MetalFx ref={ref} preset="chromatic" variant="circle" innerShadow${s}${g}${r}>`,
        `  <button aria-label="Send"><ArrowUpIcon /></button>`,
        `</MetalFx>`,
      ].join("\n");
    case "text":
      return [
        `import { MetalText, useMetalTextReflection } from 'metal-fx';`,
        ``,
        `const planRef = useRef(null);`,
        `useMetalTextReflection(planRef); // "Plan" catches the metal`,
        ``,
        `<span ref={planRef}>Plan</span>`,
        `<MetalText font="500 24px/1.2 Inter, sans-serif" color="#E2E2E2"${s}${r ? " reflectionTargets={[{ ref: planRef, strength: 0.64 }]}" : ""}>`,
        `  Pro`,
        `</MetalText>`,
      ].join("\n");
  }
}

function ArrowUpIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="12" y1="19" x2="12" y2="5" />
      <polyline points="5 12 12 5 19 12" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 18 18" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="8" cy="8" r="6" />
      <path d="m16 16-3.5-3.5" />
    </svg>
  );
}

function StageV2({
  type,
  paused,
  disableGlow,
  disableReflection,
}: {
  type: V2Type;
  paused: boolean;
  disableGlow: boolean;
  disableReflection: boolean;
}) {
  useMetalCursorSprite();

  return type === "text" ? (
    <TextStageV2 disableReflection={disableReflection} />
  ) : (
    <CircleStageV2 paused={paused} disableGlow={disableGlow} disableReflection={disableReflection} />
  );
}

function TextStageV2({ disableReflection }: { disableReflection: boolean }) {
  const strength = STRENGTH / 100;
  const planRef = useRef<HTMLSpanElement>(null);
  useMetalTextReflection(planRef);
  const planTargets = useMemo(() => [{ ref: planRef, strength: 0.64 }], []);
  return (
    <div className="metal-stage-row">
      <div className="mx-card-line mx-card-line--plan">
        <span ref={planRef} className="mx-plan">
          Plan
        </span>
        <MetalText
          font="500 24px/1.2 Inter, sans-serif"
          color="#E2E2E2"
          strength={strength}
          theme="dark"
          reflectionTargets={disableReflection ? undefined : planTargets}
          glow={false}
        >
          Pro
        </MetalText>
      </div>
    </div>
  );
}

function CircleStageV2({
  paused,
  disableGlow,
  disableReflection,
}: {
  paused: boolean;
  disableGlow: boolean;
  disableReflection: boolean;
}) {
  const strength = STRENGTH / 100;
  const searchRef = useRef<HTMLLabelElement>(null);
  const sendRef = useRef<HTMLDivElement>(null);
  useMetalBend(sendRef);
  const searchTargets = useMemo(() => [searchRef], []);
  return (
    <div className="metal-stage-row">
      <label ref={searchRef} className="metal-search">
        <SearchIcon />
        <input type="search" placeholder="Search" spellCheck={false} tabIndex={-1} aria-label="Search" />
      </label>
      <MetalFx
        ref={sendRef}
        preset="chromatic"
        variant="circle"
        theme="dark"
        strength={strength * 0.9}
        paused={paused}
        disableGlow={disableGlow}
        innerShadow
        reflectionTargets={disableReflection ? undefined : searchTargets}
      >
        <button type="button" className="metal-pill metal-pill--circle metal-pill--send" aria-label="Send">
          <ArrowUpIcon />
        </button>
      </MetalFx>
    </div>
  );
}

export default function MetalPlayground() {
  const [v2Type, setV2Type] = useState<V2Type>("circle");

  const [paused, setPaused] = useState(true);
  const [disableGlow, setDisableGlow] = useState(false);
  const [disableReflection, setDisableReflection] = useState(false);

  const [cursorReflection, setCursorReflection] = useState(false);
  useEffect(() => {
    setCursorLightConfig({ cursor: cursorReflection });
    return () => setCursorLightConfig({ cursor: true });
  }, [cursorReflection]);

  const snippet = buildSnippetV2(v2Type, STRENGTH / 100, disableGlow, disableReflection, !cursorReflection);

  return (
    <>
      <MetalExamplesV2 strength={STRENGTH / 100} />

      <p className="detail-playground-label">Playground</p>

      <div className="pg">
        <div className="pg-stage">
          <StageV2 type={v2Type} paused={paused} disableGlow={disableGlow} disableReflection={disableReflection} />

          <button
            type="button"
            className="btn-animate pg-play"
            onClick={() => setPaused((p) => !p)}
            aria-pressed={!paused}
          >
            {paused ? "Play" : "Pause"}
          </button>
        </div>

        <div className="pg-controls">
          <PgTabs label="Type" options={V2_TYPE_OPTIONS} value={v2Type} onChange={setV2Type} />

          <div className="pg-field">
            <span className="pg-label">Options</span>
            <div className="pg-tabs">
              <button
                type="button"
                className="pg-toggle"
                aria-pressed={disableGlow}
                data-active={disableGlow}
                onClick={() => setDisableGlow((g) => !g)}
              >
                No Glow
              </button>
              <button
                type="button"
                className="pg-toggle"
                aria-pressed={disableReflection}
                data-active={disableReflection}
                onClick={() => setDisableReflection((r) => !r)}
              >
                No Reflection
              </button>
              <button
                type="button"
                className="pg-toggle"
                aria-pressed={cursorReflection}
                data-active={cursorReflection}
                onClick={() => setCursorReflection((c) => !c)}
              >
                Cursor Reflection
              </button>
            </div>
          </div>
        </div>
      </div>

      <CodeBlock code={snippet} label="Copy playground snippet" className="pg-snippet" />
    </>
  );
}
