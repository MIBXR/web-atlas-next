import { useState } from "react";
import { CodeBlock } from "./examples/CodeCopy";
import { PgTabs } from "./examples/PgTabs";
import { SendMoney, AddCredits } from "./examples/wave-components";

type PageType = "vertical" | "center";
const TYPES = [
  { value: "vertical" as const, label: "Vertical" },
  { value: "center" as const, label: "Center" },
];
const REACT_NOTE: Record<PageType, string> = {
  vertical:
    "Click Confirm: the wave goes up the modal from the button, and the avatar turns into the check as the front passes it.",
  center: "Click Buy: after a moment of processing, the token squeezes, a ring leaves it, and it turns into the check.",
};
const REACT_SNIPPET: Record<PageType, string> = {
  vertical: `import { DistortionWave } from "distortion-waves";

<DistortionWave
  revealed={sent}
  source={button}
  revealedContent={<Review sent />}
  overlay={<button ref={button} onClick={() => setSent(true)}>Confirm</button>}
>
  <Review />
</DistortionWave>`,
  center: `import { DistortionWave } from "distortion-waves";

<DistortionWave type="center" revealed={bought} source={token} revealedContent={<Credits added />}>
  <Credits tokenRef={token} />
</DistortionWave>`,
};
export default function Playground() {
  const [type, setType] = useState<PageType>("vertical");
  const [paused, setPaused] = useState(true);
  return (
    <>
      <p className="detail-playground-label">Playground</p>
      <div className="pg">
        <div className="pg-stage" id="playground-stage">
          <div className="wc-stage">
            {type === "vertical" ? <SendMoney play={!paused} lean={false} /> : <AddCredits play={!paused} />}
          </div>
          <button
            type="button"
            className="btn-animate pg-play"
            onClick={() => setPaused((p) => !p)}
            aria-pressed={!paused}
          >
            {paused ? "Play" : "Pause"}
          </button>
        </div>
        <div className="pg-controls" id="playground-controls">
          <div>
            <PgTabs label="Type" options={TYPES} value={type} onChange={setType} />
            <span className="pg-note">{REACT_NOTE[type]}</span>
          </div>
        </div>
      </div>
      <CodeBlock code={REACT_SNIPPET[type]} label="Copy playground code" className="pg-snippet" />
    </>
  );
}
