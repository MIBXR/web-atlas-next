import { useState } from "react";
import { createRoot } from "react-dom/client";
import FuseButton from "react-bits/FuseButton";
import ShinyText from "react-bits/ShinyText";
import SpotlightCard from "react-bits/SpotlightCard";
import Magnet from "react-bits/Magnet";
import DotGrid from "react-bits/DotGrid";

type TaskState = "todo" | "undoable" | "archived";

function ArchiveTask() {
  const [state, setState] = useState<TaskState>("todo");
  const status = {
    todo: "待办任务",
    undoable: "已归档，撤销窗口仍打开",
    archived: "归档完成",
  }[state];

  return (
    <article className="task" aria-label="校对活动页面">
      <div className="task-row">
        <div>
          <h2>校对活动页面</h2>
          <p role="status">{status}</p>
        </div>
        <FuseButton
          label="归档"
          undoLabel="撤销"
          doneLabel="已归档"
          color="var(--archive-ink)"
          background="var(--archive-background)"
          settle="stay"
          onCommit={() => setState("undoable")}
          onUndo={() => setState("todo")}
          onFuseEnd={() => setState("archived")}
        />
      </div>
    </article>
  );
}

function Signal({ strength }: { strength: number }) {
  const [spinning, setSpinning] = useState(false);
  return (
    <Magnet padding={100} magnetStrength={strength} maxOffset={66} tilt={8}>
      <button className="record" aria-label="旋转唱片" aria-pressed={spinning} onClick={() => setSpinning(!spinning)}>
        <span>STEREO</span>
      </button>
    </Magnet>
  );
}

function Scene({ id, value, dark }: { id: string; value: number; dark: boolean }) {
  switch (id) {
    case "undo": return <ArchiveTask />;
    case "magnet": return <Signal strength={value} />;
    case "spotlight":
      return (
        <SpotlightCard className="ticket" spotlightColor="#b297ff" spotlightSize={value} theme={dark ? "dark" : "light"} ambient>
          <div className="ticket-row"><span>STUDIO 04</span><span>LIVE</span></div>
          <h1>After Hours</h1>
          <div className="ticket-row"><span>FRI 22:00</span><span>ADMIT ONE</span></div>
        </SpotlightCard>
      );
    case "shiny":
      return <ShinyText className="headliner" text="After Hours" speed={value} yoyo color={dark ? "#737580" : "#33343c"} shineColor={dark ? "#fbffbf" : "#bab0fa"} />;
    case "dots":
      return <>
        <DotGrid dotSize={4} gap={14} baseColor={dark ? "#586052" : "#abb6a0"} activeColor={dark ? "#d4ef76" : "#4b6118"} proximity={value} />
        <h1 className="lineup">Open Air</h1>
      </>;
  }
}

export function mountScene(element: HTMLElement) {
  const root = createRoot(element);
  return (id: string, value: number, dark: boolean, replay: number) => {
    root.render(<Scene key={`${id}-${replay}`} id={id} value={value} dark={dark} />);
  };
}
