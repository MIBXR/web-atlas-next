import { useState } from "react";
import {
  BotAvatar,
  botAvatarPresets,
  type BotAvatarShading,
  type BotAvatarState,
  type BotAvatarType,
} from "bot-avatars";
import { CodeBlock } from "./examples/CodeCopy";
import { BotRoster, BotChat } from "./examples/avatars-mocks";
import { PgTabs } from "./examples/PgTabs";
const STATE_OPTIONS = [
  { value: "default", label: "Idle" },
  { value: "working", label: "Working" },
] as const;
const SHADING_OPTIONS = [
  { value: "fabric", label: "Fabric" },
  { value: "plastic", label: "Plastic" },
] as const;
const SIZE_OPTIONS = [
  { value: "96", label: "96px" },
  { value: "64", label: "64px" },
  { value: "32", label: "32px" },
] as const;
type Size = (typeof SIZE_OPTIONS)[number]["value"];
const TEAM: BotAvatarType[] = ["clover", "flower", "star", "ghost", "mech", "circle", "hexagon", "square"];
const ROW: BotAvatarType[] = ["clover", "flower", "ghost", "square"];

const ROW_COLOR: Partial<Record<BotAvatarType, string>> = { square: botAvatarPresets.puddle.color };
const TYPE_OPTIONS = TEAM.map((t) => ({ value: t, label: botAvatarPresets[t].label }));
function Team() {
  const [hot, setHot] = useState<BotAvatarType | null>(null);
  return (
    <div className="ex-avatars-team">
      {ROW.map((t) => (
        <span
          className="ex-avatars-seat"
          key={t}
          onPointerEnter={() => setHot(t)}
          onPointerLeave={() => setHot((h) => (h === t ? null : h))}
        >
          <BotAvatar type={t} color={ROW_COLOR[t]} state={hot === t ? "working" : "default"} size={96} interactive />
          <span className="ex-avatars-name">{botAvatarPresets[t].label}</span>
        </span>
      ))}
    </div>
  );
}
export default function AvatarsPlayground() {
  const [type, setType] = useState<BotAvatarType>("clover");
  const [state, setState] = useState<BotAvatarState>("default");
  const [size, setSize] = useState<Size>("96");
  const [shading, setShading] = useState<BotAvatarShading>("fabric");

  const [paused, setPaused] = useState(true);

  const props = [`type="${type}"`];
  if (state !== "default") props.push(`state="${state}"`);
  if (size !== "64") props.push(`size={${size}}`);
  if (shading !== "fabric") props.push(`shading="${shading}"`);
  if (paused) props.push("paused");
  const snippet = `import { BotAvatar } from 'bot-avatars';\n\n<BotAvatar ${props.join(" ")} />`;

  return (
    <>
      <div className="detail-examples">
        <div className="example-row-full example-row-full--team">
          <Team />
        </div>
        <div className="example-row-split example-row-split--avatars">
          <div className="example-cell">
            <BotRoster />
          </div>
          <div className="example-cell">
            <BotChat />
          </div>
        </div>
      </div>

      <p className="detail-playground-label">Playground</p>

      <div className="pg">
        <div className="pg-stage" id="playground-stage">
          <BotAvatar type={type} state={state} size={Number(size)} shading={shading} paused={paused} />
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
          <PgTabs label="Type" options={TYPE_OPTIONS} value={type} onChange={setType} />
          <PgTabs label="State" options={STATE_OPTIONS} value={state} onChange={setState} />
          <PgTabs label="Size" options={SIZE_OPTIONS} value={size} onChange={setSize} />
          <PgTabs label="Shading" options={SHADING_OPTIONS} value={shading} onChange={setShading} />
        </div>
      </div>

      <CodeBlock code={snippet} label="Copy playground code" className="pg-snippet" />
    </>
  );
}
