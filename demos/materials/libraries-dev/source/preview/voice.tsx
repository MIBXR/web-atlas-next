import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { VoiceBeam, useMicrophone, type VoiceBeamType } from "voice-glow";
import { ChatInputMock } from "./examples/beam-mocks";
import { PhoneScreen, DEMO_TRANSCRIPT, demoLevel, demoGetter, MIC_STATUS } from "./examples/voice-mocks";
import { CodeBlock } from "./examples/CodeCopy";
import { PgTabs } from "./examples/PgTabs";
import { useVoiceSource } from "./examples/useVoiceSource";
type PageType = Exclude<VoiceBeamType, "pill">;
const TYPE_OPTIONS = [
  { value: "default", label: "Chat input" },
  { value: "mobile", label: "Mobile" },
] as const;
type PageLook = "glow" | "dither";
const LOOK_OPTIONS = [
  { value: "glow", label: "Glow" },
  { value: "dither", label: "Dither" },
] as const;
const SOURCE_OPTIONS = [
  { value: "demo", label: "Demo voice" },
  { value: "mic", label: "Microphone" },
] as const;
const CHILD_BY_TYPE: Record<PageType, string> = {
  default: "<ChatInput />",
  mobile: "<VoiceScreen />",
};

const phoneGetter = () => demoLevel(performance.now() / 1000 + 4.5);

const PHONE_CROP = 0.68;
const PHONE_SCALE = 1.25 * PHONE_CROP;
const PHONE_RADIUS = 66 * PHONE_CROP;

const CHAT_WIDTH = 371;
function useFitScale(): [React.RefObject<HTMLDivElement>, number] {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const measure = () => setScale(Math.min(1, el.clientWidth / CHAT_WIDTH));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, scale];
}

function useDemoTranscript() {
  const [transcript, setTranscript] = useState<string[]>([]);
  const [runKey, setRunKey] = useState(0);
  const silentSince = useRef(performance.now());
  const wasSilent = useRef(true);
  const wordIndex = useRef(0);
  const lastWordAt = useRef(0);
  const cleared = useRef(true);

  const onLevel = useCallback((level: number) => {
    const now = performance.now();
    if (level < 0.05) {
      if (!wasSilent.current) silentSince.current = now;
      wasSilent.current = true;
      if (!cleared.current && now - silentSince.current > 2500) {
        cleared.current = true;
        wordIndex.current = 0;
        setTranscript([]);
      }
    } else if (wasSilent.current && level > 0.2) {
      wasSilent.current = false;
      if (now - silentSince.current > 1200) setRunKey((k) => k + 1);
    }
    if (level > 0.22 && now - lastWordAt.current > 320 && wordIndex.current < DEMO_TRANSCRIPT.length) {
      wordIndex.current += 1;
      lastWordAt.current = now;
      cleared.current = false;
      setTranscript(DEMO_TRANSCRIPT.slice(0, wordIndex.current));
    }
  }, []);

  const restart = useCallback(() => setRunKey((k) => k + 1), []);

  useEffect(() => {
    wordIndex.current = 0;
    cleared.current = true;
    setTranscript([]);
  }, [runKey]);

  return { transcript, runKey, onLevel, restart };
}

function PhoneExample() {
  const { transcript, runKey, onLevel } = useDemoTranscript();
  return (
    <VoiceBeam
      type="mobile"
      level={phoneGetter}
      theme="dark"
      onLevel={onLevel}
      scale={PHONE_SCALE}
      borderRadius={PHONE_RADIUS}
      className="mock-phone-host"
    >
      <div className="mock-phone-scale">
        <div className="mock-phone-scale-inner">
          <PhoneScreen promptKey={runKey} transcript={transcript} />
        </div>
      </div>
    </VoiceBeam>
  );
}

function ChatExample() {
  const [ref, scale] = useFitScale();
  return (
    <div ref={ref} className="voice-fit">
      <VoiceBeam type="default" look="dither" pixelMagnet={0} level={demoGetter} theme="dark" scale={scale}>
        <ChatInputMock listening />
      </VoiceBeam>
    </div>
  );
}

export default function VoicePlayground() {
  const [type, setType] = useState<PageType>("default");
  const [look, setLook] = useState<PageLook>("glow");
  const mic = useMicrophone();
  const { source, paused, chooseSource, togglePlayback } = useVoiceSource(mic);
  const isMic = source === "mic";
  const stream = isMic ? mic.stream : null;

  const { transcript, runKey, onLevel, restart } = useDemoTranscript();
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    restart();
  }, [type, source, restart]);

  const level = source === "demo" ? demoGetter : 0;

  const props: string[] = [];
  if (type !== "default") props.push(`type="${type}"`);
  if (look !== "glow") props.push(`look="${look}"`);
  if (isMic) props.push("stream={mic.stream}");
  else props.push("level={() => yourLevel}");
  if (paused) props.push("paused");
  const attrs = "\n  " + props.join("\n  ") + "\n";
  const imports = isMic
    ? "import { VoiceBeam, useMicrophone } from 'voice-glow';"
    : "import { VoiceBeam } from 'voice-glow';";
  const decl = isMic ? "const mic = useMicrophone();\n\n" : "";
  const snippet = `${imports}\n\n${decl}<VoiceBeam${attrs}>\n  ${CHILD_BY_TYPE[type]}\n</VoiceBeam>${isMic ? "\n\n<button onClick={mic.start}>Listen</button>" : ""}`;

  const [fitRef, fitScale] = useFitScale();
  const beam =
    type === "mobile" ? (
      <VoiceBeam
        type="mobile"
        look={look}
        pixelMagnet={0}
        stream={stream}
        level={level}
        theme="dark"
        paused={paused}
        onLevel={onLevel}
        scale={PHONE_SCALE}
        borderRadius={PHONE_RADIUS}
        className="mock-phone-host"
      >
        <div className="mock-phone-scale">
          <div className="mock-phone-scale-inner">
            <PhoneScreen promptKey={runKey} transcript={transcript} />
          </div>
        </div>
      </VoiceBeam>
    ) : (
      <div ref={fitRef} className="voice-fit">
        <VoiceBeam
          type="default"
          look={look}
          pixelMagnet={0}
          stream={stream}
          level={level}
          theme="dark"
          paused={paused}
          onLevel={onLevel}
          scale={fitScale}
        >
          <ChatInputMock listening />
        </VoiceBeam>
      </div>
    );

  return (
    <>
      <div className="detail-examples">
        <div className="example-row-full example-row-full--phone">
          <PhoneExample />
        </div>
        <div className="example-row-full">
          <ChatExample />
        </div>
      </div>

      <p className="detail-playground-label">Playground</p>

      <div className="pg">
        <div className="pg-stage" id="playground-stage" data-phone-dock="bottom">
          {beam}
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
          <PgTabs label="Look" options={LOOK_OPTIONS} value={look} onChange={setLook} />
        </div>
      </div>

      <CodeBlock code={snippet} label="Copy playground code" className="pg-snippet" />
    </>
  );
}
