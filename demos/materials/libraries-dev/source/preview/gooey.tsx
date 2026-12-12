import { useCallback, useState } from "react";
import { CodeBlock } from "./examples/CodeCopy";
import { PgTabs } from "./examples/PgTabs";
import {
  MorphDemo,
  MoveDemo,
  BendDemo,
  MeltDemo,
  GOOEY_EXAMPLE_DEFAULTS as D,
  type EffectType,
  EFFECT_OPTIONS,
  buildSnippet,
} from "./examples/gooey-demos";
export function PgSlider({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display?: string;
  onChange: (v: number) => void;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  const handleChange = useCallback(
    (raw: number) => {
      const snapped = Math.round(raw / step) * step;
      onChange(Math.min(max, Math.max(min, Math.round(snapped * 1000) / 1000)));
    },
    [max, min, onChange, step],
  );
  return (
    <div className="pg-field">
      <div className="pg-vslider">
        <div className="pg-vslider-fill" style={{ width: `${pct}%` }} />
        <span className="pg-vslider-label">{label}</span>
        <span className="pg-vslider-value">{display ?? value}</span>
        <input
          type="range"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(e) => handleChange(parseFloat(e.target.value))}
          aria-label={label}
        />
      </div>
    </div>
  );
}
const melt = { blur: 7, contrast: 40, reach: 0.8, fade: 17, warp: 0, mix: 1, mixBlur: 8, gravity: 1.9, waviness: 12 };
function Playground() {
  const [effect, setEffect] = useState<EffectType>("morph");
  const [group, setGroup] = useState(D.group);
  const snippet = buildSnippet(effect, group, D.morph, D.move, D.bend, melt, "dark");
  return (
    <div className="pg">
      <div className="pg-stage">
        {effect === "morph" && <MorphDemo group={group} knobs={D.morph} />}
        {effect === "move" && <MoveDemo group={group} knobs={D.move} />}
        {effect === "bend" && <BendDemo group={group} knobs={D.bend} />}
        {effect === "melt" && <MeltDemo melt={melt} />}
      </div>
      <div className="pg-controls">
        <PgTabs label="Effect" options={EFFECT_OPTIONS} value={effect} onChange={setEffect} />
        {effect !== "melt" && (
          <>
            <PgSlider
              label="Goo blur"
              value={group.blur}
              min={0}
              max={16}
              step={0.5}
              onChange={(blur) => setGroup({ ...group, blur })}
            />
            <PgSlider
              label="Contrast"
              value={group.contrast}
              min={4}
              max={40}
              step={1}
              onChange={(contrast) => setGroup({ ...group, contrast })}
            />
          </>
        )}
      </div>
      <CodeBlock code={snippet} label="Copy playground code" className="pg-snippet" />
    </div>
  );
}
export default function GooeyPage(): JSX.Element {
  return (
    <>
      <div className="detail-examples">
        <div className="example-row-full">
          <MorphDemo group={D.group} knobs={D.morph} />
        </div>
        <div className="example-row-split">
          <div className="example-cell">
            <MoveDemo group={D.group} knobs={D.move} />
          </div>
          <div className="example-cell">
            <BendDemo group={D.group} knobs={D.bend} />
          </div>
        </div>
      </div>

      <p className="detail-playground-label">Playground</p>
      <Playground />
    </>
  );
}
