import { useState } from "react";
import { VoiceRing, useMicrophone, type VoiceOrbState, type VoiceRingType } from "voice-ring";
import { demoGetter, MIC_STATUS } from "./examples/voice-mocks";
import { CodeBlock } from "./examples/CodeCopy";
import { PgTabs } from "./examples/PgTabs";
import { useVoiceSource } from "./examples/useVoiceSource";

const TYPE_OPTIONS = [
  { value: "ring", label: "Ring" },
  { value: "mono", label: "Mono" },
] as const;

const STATE_OPTIONS = [
  { value: "idle", label: "Idle" },
  { value: "listening", label: "Listening" },
  { value: "speaking", label: "Speaking" },
  { value: "processing", label: "Processing" },
] as const;

const SOURCE_OPTIONS = [
  { value: "demo", label: "Demo voice" },
  { value: "mic", label: "Microphone" },
] as const;
const EXAMPLES: Array<{ label: string; type: VoiceRingType; state: VoiceOrbState; level?: () => number }> = [
  { label: "Listening / Speaking", type: "ring", state: "listening", level: demoGetter },
  { label: "Processing", type: "ring", state: "processing" },
  { label: "Mono: Listening / Speaking", type: "mono", state: "listening", level: demoGetter },
  { label: "Mono: Processing", type: "mono", state: "processing" },
];
function Examples() {
  return (
    <div className="detail-examples">
      <div className="example-row-full vr-examples">
        {EXAMPLES.map((ex) => (
          <div className="vr-example" key={ex.label}>
            <VoiceRing type={ex.type} size={150} state={ex.state} level={ex.level ?? 0} theme="dark" />
            <span className="t-shimmer vr-example-label" data-text={ex.label}>
              {ex.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
export default function RingPlayground() {
  const [type, setType] = useState<VoiceRingType>("ring");
  const [state, setState] = useState<VoiceOrbState>("listening");
  const mic = useMicrophone();
  const { source, paused, chooseSource, togglePlayback } = useVoiceSource(mic);
  const isMic = source === "mic";

  const ring = `<VoiceRing ${type === "mono" ? 'type="mono" ' : ""}size={240} state="${state}" ${isMic ? "stream={mic.stream}" : "level={() => yourLevel}"} />`;
  const snippet = isMic
    ? `import { VoiceRing, useMicrophone } from 'voice-ring';\n\nconst mic = useMicrophone();\n\n${ring}\n<button onClick={mic.start}>Listen</button>`
    : `import { VoiceRing } from 'voice-ring';\n\n${ring}`;
  return (
    <>
      <Examples />

      <p className="detail-playground-label">Playground</p>

      <div className="pg">
        <div className="pg-stage" id="playground-stage">
          <VoiceRing
            type={type}
            size={240}
            state={state}
            stream={isMic ? mic.stream : null}
            level={isMic ? 0 : demoGetter}
            paused={paused}
            theme="dark"
          />
          <button type="button" className="btn-animate pg-play" onClick={togglePlayback} aria-pressed={!paused}>
            {paused ? "Play" : "Pause"}
          </button>
        </div>

        <div className="pg-controls" id="playground-controls">
          <PgTabs label="Source" options={SOURCE_OPTIONS} value={source} onChange={chooseSource} />
          {isMic && MIC_STATUS[mic.state] && (
            <div className="pg-field">
              <span className="pg-note" role="status">
                {MIC_STATUS[mic.state]}
              </span>
            </div>
          )}
          <PgTabs label="Type" options={TYPE_OPTIONS} value={type} onChange={setType} />
          <PgTabs label="State" options={STATE_OPTIONS} value={state} onChange={setState} />
        </div>
      </div>

      <CodeBlock code={snippet} label="Copy playground code" className="pg-snippet" />
    </>
  );
}
