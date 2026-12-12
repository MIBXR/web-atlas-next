import { useCallback, useState, type CSSProperties } from "react";
import { BorderBeam, type BorderBeamSize, type BorderBeamColorVariant, type BorderBeamLook } from "border-beam";
import { MockChatInput, MockIconButton, MockSearchBar } from "./examples/beam-mocks";
import { CodeBlock } from "./examples/CodeCopy";
import { PgTabs } from "./examples/PgTabs";
type BeamFamily = "rotate" | "pulse";

const FAMILY_OPTIONS = [
  { value: "rotate", label: "Rotate" },
  { value: "pulse", label: "Pulse" },
] as const;

const SIZE_OPTIONS_BY_FAMILY: Record<BeamFamily, ReadonlyArray<{ value: BorderBeamSize; label: string }>> = {
  rotate: [
    { value: "md", label: "Large" },
    { value: "line", label: "Line" },
  ],
  pulse: [
    { value: "pulse-inner", label: "Pulse Inner" },
    { value: "pulse-outside", label: "Pulse Outside" },
  ],
};
const DEFAULT_SIZE_BY_FAMILY: Record<BeamFamily, BorderBeamSize> = {
  rotate: "md",
  pulse: "pulse-inner",
};
const LOOK_OPTIONS = [
  { value: "glow", label: "Glow" },
  { value: "dither", label: "Dither" },
] as const;
const COLOR_OPTIONS = [
  { value: "colorful", label: "Colorful" },
  { value: "mono", label: "Mono" },
] as const;
const PULSE_OUTSIDE_TUNED_VARS = {
  "--sub-glow-offset-x": "1px",
  "--sub-glow-offset-y": "0px",
  "--sub-core-blur": "10px",
  "--sub-bloom-blur": "19px",
  "--sub-glow-opacity-mul": 1.71,
} as CSSProperties;

function DemoCard() {
  return (
    <div className="beam-card">
      <div className="beam-card-line beam-card-line--title" />
      <div className="beam-card-line" />
      <div className="beam-card-line beam-card-line--short" />
    </div>
  );
}

export default function BeamPlayground() {
  const [family, setFamily] = useState<BeamFamily>("rotate");
  const [size, setSize] = useState<BorderBeamSize>("md");
  const [colorVariant, setColorVariant] = useState<BorderBeamColorVariant>("colorful");
  const [look, setLook] = useState<BorderBeamLook>("glow");

  const [active, setActive] = useState(false);

  const handleFamilyChange = useCallback((next: BeamFamily) => {
    setFamily(next);
    setSize(DEFAULT_SIZE_BY_FAMILY[next]);
  }, []);

  const isPulseOutside = size === "pulse-outside";

  const props: string[] = [];
  if (size !== "md") props.push(` size="${size}"`);
  if (look !== "glow") props.push(` look="${look}"`);
  if (colorVariant !== "colorful") props.push(` colorVariant="${colorVariant}"`);
  if (!active) props.push(" active={false}");
  const snippet = `<BorderBeam${props.join("")}>
  <Card>Content</Card>
</BorderBeam>`;

  return (
    <>
      <div className="detail-examples">
        <div className="example-row-full">
          <BorderBeam className="beam-host" size="md" colorVariant="colorful" theme="dark">
            <MockChatInput />
          </BorderBeam>
        </div>
        <div className="example-row-split">
          <div className="example-cell">
            <BorderBeam className="beam-host" size="sm" colorVariant="colorful" theme="dark">
              <MockIconButton />
            </BorderBeam>
          </div>
          <div className="example-cell">
            <BorderBeam
              className="beam-host"
              size="line"
              colorVariant="colorful"
              theme="dark"
              duration={3.1}
              borderRadius={20}
            >
              <MockSearchBar />
            </BorderBeam>
          </div>
        </div>
      </div>

      <p className="detail-playground-label">Playground</p>

      <div className="pg">
        <div className="pg-stage" id="playground-stage" data-phone-dock="bottom">
          <BorderBeam
            size={size}
            look={look}
            colorVariant={colorVariant}
            theme="dark"
            active={active}
            style={isPulseOutside ? PULSE_OUTSIDE_TUNED_VARS : undefined}
          >
            <DemoCard />
          </BorderBeam>
          <button
            type="button"
            className="btn-animate pg-play"
            onClick={() => setActive((a) => !a)}
            aria-pressed={active}
          >
            {active ? "Pause" : "Play"}
          </button>
        </div>

        <div className="pg-controls" id="playground-controls">
          <PgTabs label="Family" options={FAMILY_OPTIONS} value={family} onChange={handleFamilyChange} />
          <PgTabs label="Type" options={SIZE_OPTIONS_BY_FAMILY[family]} value={size} onChange={setSize} />
          <PgTabs label="Look" options={LOOK_OPTIONS} value={look} onChange={setLook} />
          <PgTabs label="Color" options={COLOR_OPTIONS} value={colorVariant} onChange={setColorVariant} />
        </div>
      </div>

      <CodeBlock code={snippet} label="Copy playground code" className="pg-snippet" />
    </>
  );
}
