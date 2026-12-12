import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { flushSync } from "react-dom";
import { BorderBeam } from "border-beam";
import { bezierEase, defaultStyle, DistortionWave, type DistortionWaveHandle, type WaveStyle } from "distortion-waves";
const A = "assets/wave-components/";

const VERTICAL = defaultStyle("vertical");
const CENTER = defaultStyle("center");

const RESET_AFTER = 2;

const PROCESSING = 1.2;
const morphAfter = (s: WaveStyle) => s.anticipation + s.travel * 0.03;

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function useTimers() {
  const ids = useRef<number[]>([]);
  const timers = useRef({
    later(seconds: number, fn: () => void) {
      ids.current.push(window.setTimeout(fn, seconds * 1000));
    },
    clear() {
      ids.current.forEach((id) => clearTimeout(id));
      ids.current = [];
    },
  }).current;
  useEffect(() => timers.clear, [timers]);
  return timers;
}
const REVIEW_ROWS: [string, string][] = [
  ["From", "Everyday ·· 4821"],
  ["Arrives", "In seconds"],
  ["Fee", "Free"],
  ["Note", "Studio rent"],
];

const clockTime = (at: Date) => at.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

type RunProps = { play?: boolean; lean?: boolean };

function useLatest<T>(value: T) {
  const ref = useRef(value);
  ref.current = value;
  return ref;
}

export function SendMoney({ play = false, lean }: RunProps) {
  const [sent, setSent] = useState(false);

  const [sentAt, setSentAt] = useState(() => clockTime(new Date()));
  const [done, setDone] = useState(false);
  const [lit, setLit] = useState(false);
  const [gulp, setGulp] = useState(false);
  const [resets, setResets] = useState(0);
  const api = useRef<DistortionWaveHandle>(null);
  const button = useRef<HTMLButtonElement>(null);
  const run = useRef({ on: false, landed: false });
  const { later, clear } = useTimers();
  const style = VERTICAL;
  const input = { orientation: lean ? VERTICAL.orientation : 0 };
  const { anticipation, travel } = style;
  const playing = useLatest(play);

  const send = () => {
    const r = run.current;
    if (r.on) return;
    r.on = true;
    r.landed = false;
    clear();
    setSentAt(clockTime(new Date()));
    setSent(true);
    if (still()) {
      later(0.15, () => setDone(true));
      return;
    }

    later(anticipation + travel * 0.18, () => setDone(true));
    setLit(true);
    setGulp(true);
    later(anticipation, () => setGulp(false));
    later(anticipation + travel * 0.8, () => setLit(false));
  };

  const toRest = () => {
    clear();
    run.current.on = false;
    run.current.landed = false;
    api.current?.reset();
    setSent(false);
    setDone(false);
    setLit(false);
    setGulp(false);
    setResets((n) => n + 1);
    if (playing.current) later(0.9, send);
  };

  useEffect(() => {
    if (play && !run.current.on) later(0.9, send);
  }, [play]);

  const onFinish = (revealed: boolean) => {
    if (!revealed) return;
    run.current.landed = true;
    later(RESET_AFTER, toRest);
  };

  const press = () => {
    if (!run.current.on) send();
    else if (run.current.landed) toRest();
  };

  const title = done ? "Done" : "Confirm";

  return (
    <DistortionWave
      ref={api}
      className="wc-card"
      type="vertical"
      waveStyle={input}
      revealed={sent}
      source={button}
      onFinish={onFinish}
      revealedContent={<Review done arrived={sentAt} badge={done} />}
      overlay={
        <>
          <Hairline />
          <div className={`wc-action${gulp ? " is-gulp" : ""}`} style={{ ["--wc-gulp" as string]: `${anticipation}s` }}>
            <BorderBeam
              size="pulse-outside"
              colorVariant="colorful"
              theme="dark"
              active={lit}
              borderRadius={24}
              style={{ width: "100%", height: "100%" }}
            >
              <BorderBeam
                size="md"
                colorVariant="colorful"
                theme="light"
                duration={1.6}
                active={lit}
                borderRadius={24}
                style={{ width: "100%", height: "100%" }}
              >
                <button ref={button} type="button" className="wc-cta" onClick={press}>
                  <span
                    key={`${title}${title === "Confirm" ? resets : ""}`}
                    className={`dw-button-title${title === "Done" ? " is-swapped" : ""}`}
                  >
                    {title}
                  </span>
                </button>
              </BorderBeam>
            </BorderBeam>
          </div>
        </>
      }
    >
      <Review badge={done} />
    </DistortionWave>
  );
}

function Review({ done, arrived, badge }: { done?: boolean; arrived?: string; badge: boolean }) {
  const rows: [string, string][] =
    done && arrived
      ? REVIEW_ROWS.map(([label, value]) => (label === "Arrives" ? ["Arrived", arrived] : [label, value]))
      : REVIEW_ROWS;
  return (
    <div className="wc-view wc-view--send">
      <div className="wc-review-head">
        <BadgeSlot kind="send" size={48} done={badge} />
        <div className="wc-amount">
          <span className="wc-recipient">
            <span>{done ? "Sent to" : "Sending to"}</span>
            <span className="wc-name">Maya Chen</span>
          </span>
          <span className="wc-sum">$1,250.00</span>
        </div>
      </div>
      <div className="wc-body">
        <div className="wc-box">
          {rows.map(([label, value], i) => (
            <div key={i}>
              {i > 0 ? <span className="wc-divider" /> : null}
              <div className="wc-row">
                <span className="wc-label">{label}</span>
                <span className="wc-value">{value}</span>
              </div>
            </div>
          ))}
        </div>
        <span className="wc-cta-space" />
      </div>
    </div>
  );
}

const FEATURES = ["Balance goes to $85.73 right away", "Use credits for document rewrites", "Credits never expire"];

type Phase = "rest" | "busy" | "done";

export function AddCredits({ play = false }: RunProps) {
  const [sent, setSent] = useState(false);
  const [phase, setPhase] = useState<Phase>("rest");
  const [resets, setResets] = useState(0);
  const api = useRef<DistortionWaveHandle>(null);
  const token = useRef<HTMLSpanElement>(null);
  const run = useRef({ on: false, landed: false });
  const { later, clear } = useTimers();
  const style = CENTER;
  const playing = useLatest(play);

  const buy = () => {
    const r = run.current;
    if (r.on) return;
    r.on = true;
    r.landed = false;
    clear();
    const quiet = still();

    setPhase("busy");
    if (!quiet) later(Math.min(0.45, PROCESSING * 0.5), () => void api.current?.prepare());
    later(PROCESSING, () => {
      setSent(true);
      later(quiet ? 0.15 : morphAfter(style), () => setPhase("done"));
    });
  };

  const toRest = () => {
    clear();
    run.current.on = false;
    run.current.landed = false;
    api.current?.reset();
    setSent(false);
    setPhase("rest");
    setResets((n) => n + 1);
    if (playing.current) later(0.9, buy);
  };

  useEffect(() => {
    if (play && !run.current.on) later(0.9, buy);
  }, [play]);

  const onFinish = (revealed: boolean) => {
    if (!revealed) return;
    run.current.landed = true;
    later(RESET_AFTER, toRest);
  };

  const press = () => {
    if (!run.current.on) buy();
    else if (run.current.landed) toRest();
  };

  const label = phase === "rest" ? "Buy $20 tokens" : phase === "busy" ? "Processing..." : "Done";

  const badge = { done: phase === "done", dip: sent && phase !== "done" };

  return (
    <DistortionWave
      ref={api}
      className="wc-card"
      type="center"

      revealed={sent}
      source={token}
      onFinish={onFinish}
      revealedContent={<Credits done badge={badge} />}
      overlay={
        <>
          <Hairline />
          <div className="wc-action">
            <button type="button" className={`wc-cta${phase === "busy" ? " is-busy" : ""}`} onClick={press}>
              <Swap key={resets} text={label}>
                {(shown) =>
                  shown === "Processing..." ? (
                    <>
                      <Spinner />
                      {shown}
                    </>
                  ) : (
                    shown
                  )
                }
              </Swap>
            </button>
          </div>
        </>
      }
    >
      <Credits badge={badge} tokenRef={token} />
    </DistortionWave>
  );
}

function Credits({
  done,
  badge,
  tokenRef,
}: {
  done?: boolean;
  badge: { done: boolean; dip: boolean };
  tokenRef?: RefObject<HTMLSpanElement>;
}) {
  return (
    <div className="wc-view wc-view--credits">
      <div className="wc-credits-head">
        <div className="wc-credits-title">
          <BadgeSlot kind="credits" size={46} {...badge} slotRef={tokenRef} />
          <span className="wc-title">{done ? "Credits added" : "Add credits"}</span>
        </div>
        <span className="wc-subtitle">Current balance: {done ? "$85.73" : "$65.73"}</span>
      </div>
      <div className="wc-body">
        <div className="wc-box">
          {FEATURES.map((text) => (
            <div key={text}>
              <div className="wc-feature">
                <img src={`${A}check.svg`} width={20} height={20} alt="" />
                <span className="wc-feature-text">{text}</span>
              </div>
              <span className="wc-divider" />
            </div>
          ))}
        </div>
        <span className="wc-cta-space" />
      </div>
    </div>
  );
}
function Hairline() {
  return <span className="wc-hairline" aria-hidden="true" />;
}

type BadgeKind = "send" | "credits" | "toast";

type BadgeState = { kind: BadgeKind; size: number; done: boolean; dip?: boolean };

const BADGE_PAD = 8;

const FILL = bezierEase(0.34, 1.35, 0.64, 1);
const SETTLE = bezierEase(0.22, 1, 0.36, 1);
const LAND = bezierEase(0.14, 2.56, 0.94, 1);
const POP_BACK = bezierEase(0.34, 1.96, 0.94, 1);
const EASE_OUT = bezierEase(0, 0, 0.58, 1);

const DIP = 0.9;
const DIP_IN = 0.4;
const DIP_EASE = bezierEase(0.33, 1, 0.68, 1);

const unit = (v: number) => (v <= 0 ? 0 : v >= 1 ? 1 : v);

const IMAGES = new Map<string, HTMLImageElement>();
function asset(name: string, onLoad: () => void): HTMLImageElement {
  let img = IMAGES.get(name);
  if (!img) {
    img = new Image();
    img.src = `${A}${name}`;
    IMAGES.set(name, img);
  }
  if (!img.complete) img.addEventListener("load", onLoad, { once: true });
  return img;
}
const ready = (img: HTMLImageElement) => img.complete && img.naturalWidth > 0;

const FILTERS = typeof CanvasRenderingContext2D !== "undefined" && "filter" in CanvasRenderingContext2D.prototype;

function BadgeSlot({ slotRef, ...badge }: BadgeState & { slotRef?: RefObject<HTMLSpanElement> }) {
  return (
    <span className="wc-badge-slot" ref={slotRef} style={{ width: badge.size, height: badge.size }}>
      <LiveBadge {...badge} />
    </span>
  );
}

function LiveBadge({ kind, size, done, dip = false }: BadgeState) {
  const ref = useRef<HTMLCanvasElement>(null);
  const clock = useRef({ doneAt: -1, dipAt: -1, level: 1 });

  useLayoutEffect(() => {
    const c = clock.current;
    const now = performance.now();
    c.level = c.dipAt >= 0 ? dipLevel(now - c.dipAt) : 1;
    c.doneAt = done ? now : -1;
  }, [done]);
  useLayoutEffect(() => {
    clock.current.dipAt = dip ? performance.now() : -1;
  }, [dip]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let frame = 0;
    let gone = false;
    const layer = document.createElement("canvas");
    const kick = () => {
      if (!frame && !gone) frame = requestAnimationFrame(paint);
    };
    const images = {
      avatar: asset("avatar.png", kick),
      credits: asset("token-usdc-credits.svg", kick),
      coins: asset("coins-stacked.svg", kick),
      toast: asset("token-usdc.svg", kick),
      glyph: asset("success-glyph.svg", kick),
    };
    const paint = () => {
      frame = 0;
      if (gone) return;
      const moving = drawBadge(canvas, layer, images, { kind, size, done, dip }, clock.current, performance.now());
      if (moving) frame = requestAnimationFrame(paint);
    };
    paint();
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
    };
  }, [kind, size, done, dip]);

  const full = size + BADGE_PAD * 2;
  return (
    <canvas
      ref={ref}
      className="wc-badge-canvas"
      data-dw-live=""
      aria-hidden="true"
      style={{ left: -BADGE_PAD, top: -BADGE_PAD, width: full, height: full }}
    />
  );
}

const dipLevel = (ms: number) => 1 - (1 - DIP) * DIP_EASE(unit(ms / 1000 / DIP_IN));

type BadgeImages = Record<"avatar" | "credits" | "coins" | "toast" | "glyph", HTMLImageElement>;

function drawBadge(
  canvas: HTMLCanvasElement,
  layer: HTMLCanvasElement,
  img: BadgeImages,
  b: BadgeState,
  clock: { doneAt: number; dipAt: number; level: number },
  now: number,
): boolean {
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const S = b.size;
  const full = S + BADGE_PAD * 2;
  const px = Math.round(full * dpr);
  for (const c of [canvas, layer]) {
    if (c.width !== px || c.height !== px) {
      c.width = px;
      c.height = px;
    }
  }
  const quiet = still();

  let rest = 1;
  let green = 0;
  let blur = 0;
  let hop = 0;
  let scale = 1;
  let wipe = 0.17;
  let moving = false;
  if (b.done && clock.doneAt >= 0) {
    const t = (now - clock.doneAt) / 1000;
    if (quiet) {
      rest = 0;
      green = 1;
      wipe = 0.85;
    } else {
      const cross = (1.5 * S) / 62;
      const rise = (6 * S) / 62;
      rest = 1 - EASE_OUT(unit(t / 0.245));
      green = Math.min(1, FILL(unit(t / 0.35)));
      blur = t < 0.1575 ? cross * FILL(t / 0.1575) : t < 0.4075 ? cross * (1 - SETTLE((t - 0.1575) / 0.25)) : 0;
      hop = t < 0.25 ? -rise * FILL(t / 0.25) : t < 0.55 ? -rise * (1 - LAND((t - 0.25) / 0.3)) : 0;
      scale = t < 0.15 ? 1 - 0.1 * SETTLE(t / 0.15) : t < 0.5 ? 0.9 + 0.1 * POP_BACK((t - 0.15) / 0.35) : 1;

      scale *= clock.level + (1 - clock.level) * SETTLE(unit(t / 0.15));
      wipe = 0.17 + 0.68 * SETTLE(unit((t - 0.23) / 0.6));
      moving = t < 0.85;
    }
  } else if (b.dip && clock.dipAt >= 0 && !quiet) {
    const ms = now - clock.dipAt;
    scale = dipLevel(ms);
    moving = ms < DIP_IN * 1000;
  }

  const x = layer.getContext("2d");
  const out = canvas.getContext("2d");
  if (!x || !out) return false;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.clearRect(0, 0, px, px);
  x.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * (full / 2), dpr * (full / 2 + hop));
  x.translate(-S / 2, -S / 2);
  if (rest > 0.001) {
    x.globalAlpha = rest;
    face(x, b.kind, S, dpr, img);
  }
  if (green > 0.001) {
    x.globalAlpha = green;
    success(x, S, wipe, img.glyph);
  }
  x.globalAlpha = 1;

  out.setTransform(1, 0, 0, 1, 0, 0);
  out.clearRect(0, 0, px, px);
  if (blur > 0.01 && FILTERS) out.filter = `blur(${blur * dpr}px)`;
  out.drawImage(layer, 0, 0);
  out.filter = "none";
  return moving;
}

function face(x: CanvasRenderingContext2D, kind: BadgeKind, S: number, dpr: number, img: BadgeImages) {
  const r = S / 2;
  if (kind === "send") {
    x.save();
    circle(x, r, r, r);
    x.clip();
    if (ready(img.avatar)) x.drawImage(img.avatar, 0, 0, S, S);
    x.restore();

    circle(x, r, r, r - 0.5);
    x.lineWidth = 1;
    x.strokeStyle = "rgba(255, 255, 255, 0.16)";
    x.stroke();
    return;
  }

  if (kind === "credits") {
    outerShadow(x, S, dpr, 1, 0.5, "rgba(0, 0, 0, 0.24)");
  } else {
    outerShadow(x, S, dpr, 1.25, 0.625, "rgba(0, 0, 0, 0.04)");
    outerShadow(x, S, dpr, 1.25, 1.875, "rgba(0, 0, 0, 0.04)");
  }
  const token = kind === "credits" ? img.credits : img.toast;
  if (ready(token)) x.drawImage(token, 0, 0, S, S);
  if (kind === "credits") {
    if (ready(img.coins)) x.drawImage(img.coins, r - 12, r - 12, 24, 24);
    topLight(x, S, 0.06);
  }
}

function outerShadow(x: CanvasRenderingContext2D, S: number, dpr: number, y: number, blur: number, color: string) {
  const r = S / 2;
  x.save();
  x.beginPath();
  x.rect(-S, -S, S * 3, S * 3);
  x.arc(r, r, r, 0, Math.PI * 2, true);
  x.clip("evenodd");
  x.shadowColor = color;
  x.shadowOffsetY = y * dpr;
  x.shadowBlur = blur * dpr;
  circle(x, r, r, r);
  x.fillStyle = "#000";
  x.fill();
  x.restore();
}

function success(x: CanvasRenderingContext2D, S: number, wipe: number, glyph: HTMLImageElement) {
  const r = S / 2;
  circle(x, r, r, r);
  x.fillStyle = "#35ba00";
  x.fill();
  topLight(x, S, 0.3);
  if (!ready(glyph)) return;
  const g = S / 2;
  x.save();
  x.beginPath();
  x.rect(S / 4, S / 4, g * wipe, g);
  x.clip();
  x.drawImage(glyph, S / 4, S / 4, g, g);
  x.restore();
}

function topLight(x: CanvasRenderingContext2D, S: number, alpha: number) {
  const r = S / 2;
  x.save();
  circle(x, r, r, r);
  x.clip();
  x.beginPath();
  x.arc(r, r, r, 0, Math.PI * 2);
  x.arc(r, r + 1, r, 0, Math.PI * 2, true);
  x.fillStyle = `rgba(255, 255, 255, ${alpha})`;
  x.fill("evenodd");
  x.restore();
}

function circle(x: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  x.beginPath();
  x.arc(cx, cy, r, 0, Math.PI * 2);
}
export function Spinner() {
  return (
    <svg className="dw-spinner" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="10" cy="10" r="9" stroke="#BFBFBF" strokeWidth="2" />
      <path d="M10 1A9 9 0 0 1 18.56 12.78" stroke="#000000" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function Swap({ text, children }: { text: string; children?: (shown: string) => ReactNode }) {
  const [shown, setShown] = useState(text);
  const [stage, setStage] = useState<"idle" | "out" | "in">("idle");
  useEffect(() => {
    if (text === shown) return;
    setStage("out");
    const id = window.setTimeout(() => {
      setShown(text);
      setStage("in");
    }, 150);
    return () => clearTimeout(id);
  }, [text, shown]);
  return (
    <span className={`dw-text${stage === "idle" ? "" : ` is-${stage}`}`}>{children ? children(shown) : shown}</span>
  );
}
