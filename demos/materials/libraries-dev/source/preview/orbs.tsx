import { useState } from "react";
import { CodeBlock } from "./examples/CodeCopy";
import { ThinkingOrb, type OrbSize, type OrbState } from "thinking-orbs";
import { MAC_ARROW, isMacPointer } from "./examples/macCursor";
import { PgTabs } from "./examples/PgTabs";
const HERO_PILLS: Array<{ state: OrbState; label: string }> = [
  { state: "solving", label: "Solving…." },
  { state: "composing", label: "Thinking…." },
];

const CHIP_STATES: OrbState[] = ["listening", "working", "searching", "connecting", "weaving", "breathing", "shaping"];

const LARGE_CHIPS = new Set<OrbState>(["working", "searching", "connecting"]);

const LABEL_OVERRIDES: Partial<Record<OrbState, string>> = {
  weaving: "planning",
  breathing: "thinking",
  connecting: "solving",
};

const cap = (v: string) => v.charAt(0).toUpperCase() + v.slice(1);
const STATES: OrbState[] = ["working", "searching", "solving", "listening", "connecting", "composing", "breathing"];
const STATE_OPTIONS = STATES.map((s) => ({ value: s, label: cap(s) }));
const SIZES: OrbSize[] = [64, 20];
const SIZE_OPTIONS = SIZES.map((s) => ({ value: String(s), label: `${s}px` }));
function buildSnippet(state: OrbState, size: OrbSize, gravity: boolean): string {
  const props = [`state="${state}"`, `size={${size}}`];
  if (gravity) props.push("gravity={{ sprite: macArrow }}");
  const head = gravity
    ? "import { ThinkingOrb } from 'thinking-orbs';\n// A raster of the platform's own pointer — see the Gravity docs.\nimport { macArrow } from './cursors';\n\n"
    : "import { ThinkingOrb } from 'thinking-orbs';\n\n";
  return `${head}<ThinkingOrb ${props.join(" ")} />`;
}

const gravityAvailable = isMacPointer();
export default function OrbPlayground() {
  const [state, setState] = useState<OrbState>("listening");
  const [size, setSize] = useState<OrbSize>(64);

  const [paused, setPaused] = useState(true);
  const [gravity, setGravity] = useState(false);

  const snippet = buildSnippet(state, size, gravity);

  return (
    <>
      <div className="detail-examples">
        <div className="ex-orb-heroes">
          {HERO_PILLS.map(({ state, label }) => (
            <div className="ex-orb-cell ex-orb-cell--hero" key={state}>
              <span className="ex-pill">
                <ThinkingOrb state={state} size={64} theme="dark" style={{ width: 56, height: 56 }} />
                <span className="t-shimmer" data-text={label}>
                  {label}
                </span>
              </span>
            </div>
          ))}
        </div>

        <div className="ex-orb-grid">
          {CHIP_STATES.map((state) => {
            const large = LARGE_CHIPS.has(state);
            const copy = LABEL_OVERRIDES[state] ?? state;
            return (
              <div className={`ex-orb-cell${large ? " ex-orb-cell--lg" : ""}`} key={state}>
                {large ? (
                  <span className="ex-pill">
                    <ThinkingOrb state={state} size={64} theme="dark" style={{ width: 56, height: 56 }} />
                    <span className="t-shimmer" data-text={`${cap(copy)}….`}>
                      {cap(copy)}….
                    </span>
                  </span>
                ) : (
                  <span className="ex-chip">
                    <ThinkingOrb state={state} size={20} theme="dark" />
                    <span className="t-shimmer" data-text={`Agent ${copy}…`}>
                      Agent {copy}…
                    </span>
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <p className="detail-playground-label">Playground</p>

      <div className="pg">
        <div className="pg-stage" data-phone-dock="bottom">
          <ThinkingOrb
            key={`${state}-${size}`}
            state={state}
            size={size}
            paused={paused}
            theme="dark"
            gravity={gravity && gravityAvailable ? { sprite: MAC_ARROW } : false}
          />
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
          <PgTabs label="State" options={STATE_OPTIONS} value={state} onChange={setState} />

          <PgTabs
            label="Size"
            options={SIZE_OPTIONS}
            value={String(size)}
            onChange={(v) => setSize(Number(v) as OrbSize)}
          />

          <div className="pg-field" role="radiogroup" aria-label="Cursor gravity">
            <span className="pg-label">Cursor gravity</span>
            <div className="pg-tabs">
              {([false, true] as const).map((on) => (
                <button
                  key={String(on)}
                  type="button"
                  className="pg-tab"
                  role="radio"
                  aria-checked={gravity === on}
                  data-active={gravity === on}
                  onClick={() => setGravity(on)}
                >
                  {on ? "On" : "Off"}
                </button>
              ))}
            </div>
            {gravity && !gravityAvailable && (
              <span className="pg-note">Draws the macOS pointer, so it only shows on a Mac.</span>
            )}
          </div>
        </div>
      </div>

      <CodeBlock code={snippet} label="Copy playground snippet" className="pg-snippet" />
    </>
  );
}
