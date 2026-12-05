import { pitchOf } from "../dot-matrix/dot-matrix-lattice";
import {
  applyLook,
  cellLook,
  coreOf,
  paletteWeight,
  placeLook,
  type CellLook,
  type Declarations,
} from "../dot-matrix/dot-matrix-look";
import type {
  DotMatrixPlayer,
  DotMatrixRenderer,
  DotMatrixScene,
} from "../dot-matrix/dot-matrix-renderer";
import { SCALE_MAX, type DotMatrixTrack } from "../dot-matrix/dot-matrix-track";

type DotFrames = Readonly<{
  light: readonly number[];
  scale: readonly number[] | undefined;
  angle: readonly number[] | undefined;
  tint: readonly number[] | undefined;
  hue: readonly number[] | undefined;
}>;

export type Ink = Readonly<{
  color: string | undefined;
  share: (frames: DotFrames, frame: number) => number;
}>;

export type DotPart = Readonly<{ element: Element; ink: Ink; core: boolean }>;

export type DotParts = Readonly<{ dot: number; parts: readonly DotPart[] }>;

type MotionProperties = "individual" | "transform";

function stepOf(track: DotMatrixTrack, input: number): number {
  return Math.round(Math.min(1, Math.max(0, input)) * (track.steps - 1));
}

function channelOf(data: Uint8Array | undefined, track: DotMatrixTrack, dot: number, step: number) {
  if (data === undefined) {
    return undefined;
  }
  const base = (step * track.lattice.count + dot) * track.frames;
  return Array.from(data.subarray(base, base + track.frames), (value) => {
    return value / 255;
  });
}

function unwrapTurns(turns: readonly number[]): number[] {
  const out: number[] = [];
  for (const turn of turns) {
    const before = out.at(-1);
    out.push(before === undefined ? turn : turn + Math.round(before - turn));
  }
  return out;
}

function dotFrames(track: DotMatrixTrack, dot: number, step: number): DotFrames {
  const angle = channelOf(track.angle, track, dot, step);
  return {
    light: channelOf(track.light, track, dot, step) ?? [],
    scale: channelOf(track.scale, track, dot, step),
    angle: angle === undefined ? undefined : unwrapTurns(angle),
    tint: channelOf(track.tint, track, dot, step),
    hue: channelOf(track.hue, track, dot, step),
  };
}

function hueAt(frames: DotFrames, frame: number): number {
  return frames.hue?.[frame] ?? 1;
}

export function inksOf(scene: DotMatrixScene): Ink[] {
  const { track, colors, from } = scene;
  const palette = track.tint !== undefined && colors !== undefined && colors.length > 0;
  const own: Ink[] = palette
    ? colors.map((color, index) => {
        return {
          color,
          share: (frames, frame) => {
            return paletteWeight(colors.length, index, frames.tint?.[frame] ?? 0);
          },
        };
      })
    : [{ color: undefined, share: () => 1 }];
  if (from === undefined || track.hue === undefined) {
    return own;
  }
  return [
    ...own.map((ink): Ink => {
      return {
        color: ink.color,
        share: (frames, frame) => {
          return ink.share(frames, frame) * hueAt(frames, frame);
        },
      };
    }),
    {
      color: from,
      share: (frames, frame) => {
        return 1 - hueAt(frames, frame);
      },
    },
  ];
}

function opacityAt(frames: DotFrames, ink: Ink, core: boolean, frame: number): number {
  const light = frames.light[frame] ?? 0;
  return (core ? coreOf(light) : light) * ink.share(frames, frame);
}

export function litParts(
  track: DotMatrixTrack,
  inks: readonly Ink[],
  dot: number,
): { ink: Ink; core: boolean }[] {
  const lights = new Set<Ink>();
  const cores = new Set<Ink>();
  for (let step = 0; step < track.steps; step += 1) {
    const frames = dotFrames(track, dot, step);
    for (let frame = 0; frame < track.frames; frame += 1) {
      for (const ink of inks) {
        if (opacityAt(frames, ink, false, frame) > 0) {
          lights.add(ink);
        }
        if (opacityAt(frames, ink, true, frame) > 0) {
          cores.add(ink);
        }
      }
    }
  }
  return [
    ...[...lights].map((ink) => {
      return { ink, core: false };
    }),
    ...[...cores].map((ink) => {
      return { ink, core: true };
    }),
  ];
}

function round(value: number, places: number): number {
  const by = 10 ** places;
  return Math.round(value * by) / by;
}

function motionOf(frames: DotFrames, frame: number, motion: MotionProperties): Keyframe {
  const scale = frames.scale === undefined ? undefined : round(frames.scale[frame] ?? 0, 3);
  const turn = frames.angle === undefined ? undefined : round(frames.angle[frame] ?? 0, 4);
  const size = scale === undefined ? undefined : round(scale * SCALE_MAX, 3);
  if (motion === "individual") {
    return {
      ...(size === undefined ? {} : { scale: String(size) }),
      ...(turn === undefined ? {} : { rotate: `${turn}turn` }),
    };
  }
  const list = [
    ...(turn === undefined ? [] : [`rotate(${turn}turn)`]),
    ...(size === undefined ? [] : [`scale(${size})`]),
  ];
  return list.length === 0 ? {} : { transform: list.join(" ") };
}

function keyframesOf(
  track: DotMatrixTrack,
  frames: DotFrames,
  part: Readonly<{ ink: Ink; core: boolean }>,
  motion: MotionProperties,
): Keyframe[] | undefined {
  const keyframes: Keyframe[] = [];
  let peak = 0;
  for (let frame = 0; frame < track.frames; frame += 1) {
    const opacity = round(opacityAt(frames, part.ink, part.core, frame), 3);
    peak = Math.max(peak, opacity);
    keyframes.push({ opacity, ...motionOf(frames, frame, motion) });
  }
  if (peak <= 0) {
    return undefined;
  }
  if (!track.once) {
    const first = frames.angle?.[0] ?? 0;
    const last = frames.angle?.at(-1) ?? 0;
    const closing: DotFrames = {
      ...frames,
      angle: frames.angle === undefined ? undefined : [first + Math.round(last - first)],
    };
    keyframes.push({ ...keyframes[0], ...motionOf(closing, 0, motion) });
  }
  return keyframes;
}

function timingOf(track: DotMatrixTrack): KeyframeAnimationOptions {
  return {
    duration: track.duration,
    iterations: track.once ? 1 : Number.POSITIVE_INFINITY,
    fill: track.once ? "forwards" : "auto",
    easing: "linear",
  };
}

type PlayerPlan = Readonly<{
  track: DotMatrixTrack;
  dots: readonly DotParts[];
  motion: MotionProperties;
}>;

type PlayerState = Readonly<{
  animations: readonly Animation[];
  step: number;
  speed: number;
  playing: boolean;
}>;

function placeAnimation(
  plan: PlayerPlan,
  state: PlayerState,
  animation: Animation,
  time: CSSNumberish | null,
): void {
  animation.playbackRate = state.speed;
  if (!state.playing) {
    animation.pause();
    if (time !== null) {
      animation.currentTime = time;
    }
    return;
  }
  if (!plan.track.once) {
    animation.startTime = 0;
  } else if (time !== null) {
    animation.currentTime = time;
  }
}

function startStep(plan: PlayerPlan, state: PlayerState, step: number): PlayerState {
  const time = state.animations[0]?.currentTime ?? null;
  for (const animation of state.animations) {
    animation.cancel();
  }
  const timing = timingOf(plan.track);
  const animations: Animation[] = [];
  for (const { dot, parts } of plan.dots) {
    const frames = dotFrames(plan.track, dot, step);
    for (const part of parts) {
      const keyframes = keyframesOf(plan.track, frames, part, plan.motion);
      if (keyframes !== undefined) {
        const animation = part.element.animate(keyframes, timing);
        placeAnimation(plan, state, animation, time);
        animations.push(animation);
      }
    }
  }
  return { ...state, animations, step };
}

export function animationPlayer(
  scene: DotMatrixScene,
  plan: Omit<PlayerPlan, "track">,
  clear: () => void,
): DotMatrixPlayer {
  const full: PlayerPlan = { ...plan, track: scene.track };
  const first: PlayerState = { animations: [], step: -1, speed: scene.speed, playing: true };
  let state = startStep(full, first, stepOf(scene.track, scene.input));
  return {
    play: () => {
      state = { ...state, playing: true };
      for (const animation of state.animations) {
        if (!scene.track.once) {
          animation.startTime = 0;
        }
        animation.play();
      }
    },
    pause: () => {
      state = { ...state, playing: false };
      for (const animation of state.animations) {
        animation.pause();
      }
    },
    setSpeed: (speed) => {
      state = { ...state, speed };
      for (const animation of state.animations) {
        animation.updatePlaybackRate(speed);
      }
    },
    setInput: (input) => {
      const step = stepOf(scene.track, input);
      if (step !== state.step) {
        state = startStep(full, state, step);
      }
    },
    destroy: () => {
      for (const animation of state.animations) {
        animation.cancel();
      }
      clear();
    },
  };
}

function spanIn(parent: Element, look: Declarations): HTMLSpanElement {
  const span = parent.ownerDocument.createElement("span");
  applyLook(span, look);
  parent.append(span);
  return span;
}

function lightIn(cell: Element, look: CellLook, color: string | undefined): HTMLSpanElement {
  const light = spanIn(cell, { ...look.light, opacity: "0" });
  if (look.mark !== undefined) {
    spanIn(light, look.mark);
  }
  if (color !== undefined) {
    light.style.color = color;
  }
  return light;
}

function mountDot(
  layer: HTMLElement,
  scene: DotMatrixScene,
  look: CellLook,
  inks: readonly Ink[],
  dot: number,
): DotParts {
  const { track } = scene;
  const cell = spanIn(layer, { ...look.cell, ...placeLook(track.lattice, dot) });
  if (look.floor !== undefined) {
    spanIn(cell, look.floor);
  }
  const parts = litParts(track, inks, dot).map(({ ink, core }): DotPart => {
    if (!core) {
      return { element: lightIn(cell, look, ink.color), ink, core };
    }
    const element = spanIn(cell, { ...look.core, opacity: "0" });
    if (ink.color !== undefined) {
      element.style.color = ink.color;
    }
    return { element, ink, core };
  });
  return { dot, parts };
}

export const domRenderer: DotMatrixRenderer = {
  name: "dom",
  mount: (layer, scene) => {
    const { track } = scene;
    const pitch = pitchOf(track.lattice, scene.size);
    const look = cellLook(scene.dot, scene.glow, pitch, scene.floor);
    const inks = inksOf(scene);
    const dots: DotParts[] = [];
    for (let dot = 0; dot < track.lattice.count; dot += 1) {
      dots.push(mountDot(layer, scene, look, inks, dot));
    }
    return animationPlayer(scene, { dots, motion: "individual" }, () => {
      layer.replaceChildren();
    });
  },
};
