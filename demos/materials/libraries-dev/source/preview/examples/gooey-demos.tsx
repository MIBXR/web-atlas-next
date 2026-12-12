import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { Liquid } from "liquid-gooey";
export type EffectType = "morph" | "move" | "bend" | "melt";

export const EFFECT_OPTIONS = [
  { value: "morph", label: "Morph" },
  { value: "move", label: "Move" },
  { value: "bend", label: "Bend" },
  { value: "melt", label: "Melt" },
] as const;

const EASES: Record<string, string> = {
  Bouncy: "cubic-bezier(0.34, 1.56, 0.64, 1)",
  Smooth: "cubic-bezier(0.3, 1.05, 0.4, 1)",
  Snappy: "cubic-bezier(0.22, 1, 0.36, 1)",
};
const EASE_OPTIONS = [
  { value: "Bouncy", label: "Bouncy" },
  { value: "Smooth", label: "Smooth" },
  { value: "Snappy", label: "Snappy" },
] as const;
type EaseName = (typeof EASE_OPTIONS)[number]["value"];
type GooeyTheme = "dark" | "light";
const SURFACE_DEFAULT = "default";
const FILLS: Record<GooeyTheme, Record<EffectType, string>> = {
  dark: { morph: "#202020", move: "#525252", bend: "#202020", melt: "#ffffff" },
  light: { morph: "#ffffff", move: "#ffffff", bend: "#ffffff", melt: "#ffffff" },
};
const LIQUID_SHADOW: Record<GooeyTheme, string> = {
  dark:
    "0 0 0 1px rgba(255, 255, 255, 0.04) inset, 0 1px 0 0 rgba(255, 255, 255, 0.03) inset, " +
    "0 0 0 1px rgba(0, 0, 0, 0.06), 0 2px 6px 0 rgba(0, 0, 0, 0.05), 0 4px 42px 0 rgba(0, 0, 0, 0.24)",
  light: "0 0 0 1px rgba(0, 0, 0, 0.06), 0 2px 6px rgba(0, 0, 0, 0.05), 0 4px 42px rgba(0, 0, 0, 0.06)",
};

function inkFor(fill: string): string {
  const m = fill.match(/^#([0-9a-f]{6})$/i);
  if (!m) return "#fbfbfb";
  const n = parseInt(m[1], 16);
  const lum = 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
  return lum > 140 ? "#17181c" : "#fbfbfb";
}

interface GroupTuning {
  blur: number;
  contrast: number;
  fill: string; // SURFACE_DEFAULT or a hex override
  waviness: number;
}

function fillFor(group: GroupTuning, effect: EffectType, theme: GooeyTheme): string {
  return group.fill === SURFACE_DEFAULT ? FILLS[theme][effect] : group.fill;
}

const SATELLITES = [
  {
    label: "New file",
    x: -54,
    y: -34,
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M9 1.5H4A1.5 1.5 0 0 0 2.5 3v10A1.5 1.5 0 0 0 4 14.5h8a1.5 1.5 0 0 0 1.5-1.5V6z" />
        <path d="M9 1.5V6h4.5" />
      </svg>
    ),
  },
  {
    label: "Add image",
    x: 0,
    y: -64,
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="1.5" y="1.5" width="13" height="13" rx="2" />
        <circle cx="5.5" cy="5.5" r="1.25" />
        <path d="M14.5 10.5L11 7l-7.5 7.5" />
      </svg>
    ),
  },
  {
    label: "New folder",
    x: 54,
    y: -34,
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M14.5 12.5A1.5 1.5 0 0 1 13 14H3a1.5 1.5 0 0 1-1.5-1.5V3A1.5 1.5 0 0 1 3 1.5h3L7.5 4H13a1.5 1.5 0 0 1 1.5 1.5z" />
      </svg>
    ),
  },
];

interface MorphKnobs {
  openDur: number;

  closeDur: number;
  openEase: EaseName;
  openStagger: number;
  closeStagger: number;
  spread: number;
  anticipDist: number;
  anticipDur: number;
  iconDur: number;
  iconDelay: number;
}

const MORPH_DEFAULTS: MorphKnobs = {
  openDur: 550,
  closeDur: 250,
  openEase: "Bouncy",
  openStagger: 40,
  closeStagger: 0,
  spread: 1,
  anticipDist: 5,
  anticipDur: 700,
  iconDur: 180,
  iconDelay: 120,
};

export function MorphDemo({
  group,
  knobs,
  theme = "dark",
  filter,
}: {
  group: GroupTuning;
  knobs: MorphKnobs;
  theme?: GooeyTheme;
  filter?: string;
}) {
  const [open, setOpen] = useState(false);
  const [anticipating, setAnticipating] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const toggle = () => {
    if (open && knobs.anticipDist > 0) {
      if (timer.current) clearTimeout(timer.current);
      setAnticipating(false);
      requestAnimationFrame(() => setAnticipating(true));
      timer.current = setTimeout(() => setAnticipating(false), knobs.anticipDur);
    }
    setOpen((o) => !o);
  };

  const fill = fillFor(group, "morph", theme);
  const vars = {
    "--pm-anticip": `${knobs.anticipDist}px`,
    "--pm-anticip-dur": `${knobs.anticipDur}ms`,
    "--pm-icon-dur": `${knobs.iconDur}ms`,
    "--gd-ink": inkFor(fill),
  } as CSSProperties;

  const phase = open
    ? { dur: knobs.openDur, ease: EASES[knobs.openEase], stagger: knobs.openStagger }
    : { dur: knobs.closeDur, ease: EASES.Snappy, stagger: knobs.closeStagger };

  return (
    <Liquid
      filter={filter}
      blur={group.blur}
      contrast={group.contrast}
      fill={fill}
      shadow={LIQUID_SHADOW[theme]}
      waviness={group.waviness}
      className={`pm ${open ? "pm-open" : ""} ${anticipating ? "pm-anticipating" : ""}`}
      style={vars}
    >
      {SATELLITES.map((s, i) => (
        <Liquid.Item
          key={s.label}
          className="pm-slot"
          x={open ? s.x * knobs.spread : 0}
          y={open ? s.y * knobs.spread : 0}
          transition={{ duration: phase.dur, ease: phase.ease }}
          delay={i * phase.stagger}
        >
          <button
            type="button"
            className="pm-btn pm-sat"
            aria-label={s.label}
            tabIndex={open ? 0 : -1}
            onClick={toggle}
          >
            <span
              className="pm-sat-icon"
              style={{ transitionDelay: open ? `${knobs.iconDelay + i * phase.stagger}ms` : "0ms" }}
            >
              {s.icon}
            </span>
          </button>
        </Liquid.Item>
      ))}
      <Liquid.Item className="pm-slot">
        <button
          type="button"
          className="pm-btn pm-main"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={toggle}
        >
          <span className="pm-plus">
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            >
              <path d="M10 4V16M4 10H16" />
            </svg>
          </span>
        </button>
      </Liquid.Item>
    </Liquid>
  );
}

const THUMB_MAX = 188;

interface MoveKnobs {
  springiness: number;
  wobble: number;
  stretch: number;
  trail: number;
}
const MOVE_DEFAULTS: MoveKnobs = { springiness: 0.5, wobble: 0.5, stretch: 0.6, trail: 0.35 };

export function MoveDemo({
  group,
  knobs,
  theme = "dark",
  filter,
}: {
  group: GroupTuning;
  knobs: MoveKnobs;
  theme?: GooeyTheme;
  filter?: string;
}) {
  const [x, setX] = useState(84);
  const drag = useRef<number | null>(null);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
    drag.current = e.clientX - x;
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (drag.current == null) return;
    setX(Math.min(THUMB_MAX, Math.max(0, e.clientX - drag.current)));
  };
  const endDrag = () => {
    drag.current = null;
  };

  return (
    <Liquid
      filter={filter}
      blur={group.blur}
      contrast={group.contrast}
      fill={fillFor(group, "move", theme)}
      shadow={LIQUID_SHADOW[theme]}
      waviness={group.waviness}
      className="sl"
    >
      <div className="sl-track" aria-hidden="true" />
      <Liquid.Item effect="move" move={knobs}>
        <div
          className="sl-thumb"
          role="slider"
          aria-label="Demo slider"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round((x / THUMB_MAX) * 100)}
          tabIndex={0}
          style={{ transform: `translateX(${x}px)` }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        />
      </Liquid.Item>
    </Liquid>
  );
}

const DROP_MS = 400;
const DROP_EASE = "cubic-bezier(0.34, 1.40, 0.64, 1)";
const BEND_CLAMP_FALLBACK = { x: 70, y: 60 };

interface BendKnobs {
  vertical: number;
  horizontal: number;
  content: number;
}
const BEND_DEFAULTS: BendKnobs = { vertical: 0.6, horizontal: 0.35, content: 0.3 };

export function BendDemo({
  group,
  knobs,
  theme = "dark",
  filter,
}: {
  group: GroupTuning;
  knobs: BendKnobs;
  theme?: GooeyTheme;
  filter?: string;
}) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [releasing, setReleasing] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const drag = useRef<{ id: number; dx: number; dy: number } | null>(null);

  const limits = () => {
    const g = stageRef.current?.getBoundingClientRect();
    const c = cardRef.current?.getBoundingClientRect();
    if (!g || !c || !g.width || !c.width) return BEND_CLAMP_FALLBACK;
    return {
      x: Math.max(0, (g.width - c.width) / 2),
      y: Math.max(0, (g.height - c.height) / 2),
    };
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
    drag.current = { id: e.pointerId, dx: e.clientX - pos.x, dy: e.clientY - pos.y };
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    const lim = limits();
    setPos({
      x: Math.max(-lim.x, Math.min(lim.x, e.clientX - d.dx)),
      y: Math.max(-lim.y, Math.min(lim.y, e.clientY - d.dy)),
    });
  };
  const endDrag = () => {
    drag.current = null;

    setReleasing(true);
    setPos({ x: 0, y: 0 });
    window.setTimeout(() => setReleasing(false), DROP_MS);
  };

  const fill = fillFor(group, "bend", theme);
  return (
    <Liquid
      filter={filter}
      blur={group.blur}
      contrast={group.contrast}
      fill={fill}
      shadow={LIQUID_SHADOW[theme]}
      waviness={group.waviness}
      className="dgc"
      ref={stageRef}
      style={{ "--gd-ink": inkFor(fill) } as CSSProperties}
    >
      <Liquid.Item effect="bend" bend={{ vertical: knobs.vertical, horizontal: knobs.horizontal }}>
        <div
          className="dgc-card"
          ref={cardRef}
          style={{
            transform: `translate(${pos.x}px, ${pos.y}px)`,
            transition: releasing ? `transform ${DROP_MS}ms ${DROP_EASE}` : "none",
            ["--dgc-cb" as string]: knobs.content,
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <span className="dgc-chip" aria-hidden="true">
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M14.5 12.5A1.5 1.5 0 0 1 13 14H3a1.5 1.5 0 0 1-1.5-1.5V3A1.5 1.5 0 0 1 3 1.5h3L7.5 4H13a1.5 1.5 0 0 1 1.5 1.5z" />
            </svg>
          </span>
          <span className="dgc-title">Gooey Project</span>
          <span className="dgc-count">45 files</span>
        </div>
      </Liquid.Item>
    </Liquid>
  );
}

const MELT_CARD = 84;
const MELT_STAGE_H = 200;

interface MeltKnobs {
  blur: number;
  contrast: number;
  reach: number;
  fade: number;
  warp: number;
  mix: number;
  mixBlur: number;
  gravity: number;
  waviness: number;
}

interface Pos {
  x: number;
  y: number;
}

function MeltCard({
  src,
  pos,
  setPos,
  stageRef,
  melt,
}: {
  src: string;
  pos: Pos;
  setPos: (p: Pos) => void;
  stageRef: React.RefObject<HTMLDivElement | null>;
  melt: MeltKnobs;
}) {
  const drag = useRef<{ id: number; dx: number; dy: number } | null>(null);
  return (
    <Liquid.Item effect="melt" melt={melt}>
      <div
        className="mp-card"

        style={{ left: pos.x, top: pos.y, width: MELT_CARD, height: MELT_CARD }}
        onPointerDown={(e: ReactPointerEvent<HTMLDivElement>) => {
          drag.current = { id: e.pointerId, dx: e.clientX - pos.x, dy: e.clientY - pos.y };
          e.currentTarget.setPointerCapture?.(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || e.pointerId !== d.id) return;

          const box = stageRef.current?.getBoundingClientRect();
          const maxX = Math.max(0, (box?.width ?? MELT_CARD * 2) - MELT_CARD);
          const maxY = Math.max(0, (box?.height ?? MELT_STAGE_H) - MELT_CARD);
          setPos({
            x: Math.max(0, Math.min(maxX, e.clientX - d.dx)),
            y: Math.max(0, Math.min(maxY, e.clientY - d.dy)),
          });
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        <img src={src} alt="" draggable={false} />
      </div>
    </Liquid.Item>
  );
}

export function MeltDemo({ melt, filter }: { melt: MeltKnobs; filter?: string }) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [a, setA] = useState<Pos>({ x: 0, y: (MELT_STAGE_H - MELT_CARD) / 2 });
  const [b, setB] = useState<Pos>({ x: MELT_CARD + 24, y: (MELT_STAGE_H - MELT_CARD) / 2 });
  const placed = useRef(false);

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const place = () => {
      const w = el.getBoundingClientRect().width;
      if (!w) return;
      const gap = Math.min(20, Math.max(4, w - MELT_CARD * 2 - 8));
      const total = MELT_CARD * 2 + gap;
      const left = Math.max(0, (w - total) / 2);
      setA({ x: left, y: (MELT_STAGE_H - MELT_CARD) / 2 });
      setB({ x: left + MELT_CARD + gap, y: (MELT_STAGE_H - MELT_CARD) / 2 });
      placed.current = true;
    };
    place();
    const ro = new ResizeObserver(() => {
      if (!placed.current) place();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <Liquid filter={filter} className="mp" style={{ width: "min(100%, 420px)", height: MELT_STAGE_H }} ref={stageRef}>
      <MeltCard src="assets/images/melt-a.jpg" pos={a} setPos={setA} stageRef={stageRef} melt={melt} />
      <MeltCard src="assets/images/melt-b.jpg" pos={b} setPos={setB} stageRef={stageRef} melt={melt} />
    </Liquid>
  );
}

function groupAttrs(group: GroupTuning, effect: EffectType, theme: GooeyTheme): string {
  const parts: string[] = [];
  if (group.blur !== 6) parts.push(` blur={${num(group.blur)}}`);
  if (group.contrast !== 18) parts.push(` contrast={${num(group.contrast)}}`);
  parts.push(` fill="${fillFor(group, effect, theme)}"`);
  if (group.waviness !== 0) parts.push(` waviness={${num(group.waviness)}}`);
  return parts.join("");
}

function obj(pairs: Array<[string, string] | null>): string {
  const inner = pairs.filter(Boolean).map((p) => `${p![0]}: ${p![1]}`);
  return inner.length ? `{{ ${inner.join(", ")} }}` : "";
}

export function buildSnippet(
  effect: EffectType,
  group: GroupTuning,
  morph: MorphKnobs,
  move: MoveKnobs,
  bend: BendKnobs,
  melt: MeltKnobs,
  theme: GooeyTheme,
): string {
  const head = "import { Liquid } from 'liquid-gooey'\n\n";
  if (effect === "morph") {
    const t = ` transition={{ duration: ${morph.openDur}, ease: '${EASES[morph.openEase]}' }}`;
    const sx = num(-54 * morph.spread);
    const sy = num(-34 * morph.spread);
    const ty = num(-64 * morph.spread);
    return (
      head +
      `<Liquid${groupAttrs(group, effect, theme)}>\n` +
      `  <Liquid.Item x={open ? ${sx} : 0} y={open ? ${sy} : 0}${t}>\n` +
      `    <button className="round-btn">…</button>\n` +
      `  </Liquid.Item>\n` +
      `  <Liquid.Item x={0} y={open ? ${ty} : 0}${t} delay={${morph.openStagger}}>\n` +
      `    <button className="round-btn">…</button>\n` +
      `  </Liquid.Item>\n` +
      `  <Liquid.Item>\n` +
      `    <button className="round-btn">+</button>\n` +
      `  </Liquid.Item>\n` +
      `</Liquid>`
    );
  }
  if (effect === "move") {
    const moveObj = obj([
      move.springiness !== 0.5 ? ["springiness", num(move.springiness)] : null,
      move.wobble !== 0.5 ? ["wobble", num(move.wobble)] : null,
      ["stretch", num(move.stretch)],
      ["trail", num(move.trail)],
    ]);
    return (
      head +
      `<Liquid${groupAttrs(group, effect, theme)}>\n` +
      `  <Liquid.Item effect="move" move=${moveObj}>\n` +
      `    <div className="thumb" style={{ transform: \`translateX(\${x}px)\` }} />\n` +
      `  </Liquid.Item>\n` +
      `</Liquid>`
    );
  }
  if (effect === "bend") {
    const bendObj = obj([
      bend.vertical !== 0.6 ? ["vertical", num(bend.vertical)] : null,
      bend.horizontal !== 0.35 ? ["horizontal", num(bend.horizontal)] : null,
    ]);
    const bendAttr = bendObj ? ` bend=${bendObj}` : "";
    return (
      head +
      `<Liquid${groupAttrs(group, effect, theme)}>\n` +
      `  <Liquid.Item effect="bend"${bendAttr}>\n` +
      `    <div className="card" style={{ transform: \`translate(\${x}px, \${y}px)\` }}>…</div>\n` +
      `  </Liquid.Item>\n` +
      `</Liquid>`
    );
  }
  const meltObj = obj([
    melt.blur !== 7 ? ["blur", num(melt.blur)] : null,
    melt.contrast !== 40 ? ["contrast", num(melt.contrast)] : null,
    melt.reach !== 0.8 ? ["reach", num(melt.reach)] : null,
    melt.fade !== 17 ? ["fade", num(melt.fade)] : null,
    melt.warp !== 0 ? ["warp", num(melt.warp)] : null,
    melt.mix !== 1 ? ["mix", num(melt.mix)] : null,
    melt.gravity !== 1.9 ? ["gravity", num(melt.gravity)] : null,
  ]);
  const meltAttr = meltObj ? ` melt=${meltObj}` : "";
  return (
    head +
    `<Liquid>\n` +
    `  <Liquid.Item effect="melt"${meltAttr}>\n` +
    `    <img src="/photo-a.jpg" style={{ width: 84, height: 84, borderRadius: 16 }} />\n` +
    `  </Liquid.Item>\n` +
    `  <Liquid.Item effect="melt"${meltAttr}>\n` +
    `    <img src="/photo-b.jpg" style={{ width: 84, height: 84, borderRadius: 16 }} />\n` +
    `  </Liquid.Item>\n` +
    `</Liquid>`
  );
}
export const GOOEY_EXAMPLE_DEFAULTS = {
  group: { blur: 6, contrast: 18, fill: SURFACE_DEFAULT, waviness: 0 } as GroupTuning,
  morph: MORPH_DEFAULTS,
  move: MOVE_DEFAULTS,
  bend: BEND_DEFAULTS,
};
export function num(v: number): string {
  return String(Math.round(v * 1000) / 1000);
}
