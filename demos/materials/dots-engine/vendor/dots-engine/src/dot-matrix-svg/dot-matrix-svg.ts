import {
  animationPlayer,
  inksOf,
  litParts,
  type DotPart,
  type Ink,
  type DotParts,
} from "../dot-matrix-dom/dot-matrix-dom";
import { DOTS, polygonOf, type DotMatrixDot } from "../dot-matrix/dot-matrix-dots";
import { boxOf, pitchOf, placeOf } from "../dot-matrix/dot-matrix-lattice";
import { applyLook, CORE_COLOR, floorColor, glowTints } from "../dot-matrix/dot-matrix-look";
import type { DotMatrixRenderer } from "../dot-matrix/dot-matrix-renderer";

const SVG = "http://www.w3.org/2000/svg";

const HALO_PROFILE = [
  [0, "tight", 0.6],
  [0.35, "wide", 0.26],
  [0.55, "wide", 0.16],
  [1.1, "wide", 0],
] as const;

function svgElement<Name extends keyof SVGElementTagNameMap>(
  doc: Document,
  name: Name,
  attributes: Readonly<Record<string, string | number>>,
): SVGElementTagNameMap[Name] {
  const el = doc.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attributes)) {
    el.setAttribute(key, String(value));
  }
  return el;
}

function dotAt(
  doc: Document,
  dot: DotMatrixDot,
  [x, y]: readonly [number, number],
  width: number,
  fill: string,
): SVGElement {
  const { form } = DOTS[dot];
  if (form.kind === "ring") {
    const stroke = width * form.width;
    const ring = svgElement(doc, "circle", { cx: x, cy: y, r: (width - stroke) / 2 });
    applyLook(ring, { fill: "none", stroke: fill, "stroke-width": stroke.toFixed(3) });
    return ring;
  }
  const el =
    form.kind === "polygon"
      ? svgElement(doc, "polygon", {
          points: polygonOf(form.points, width),
          transform: `translate(${(x - width / 2).toFixed(3)} ${(y - width / 2).toFixed(3)})`,
        })
      : svgElement(doc, "rect", {
          x: x - width / 2,
          y: y - width / 2,
          width,
          height: width,
          rx: width * form.corner,
        });
  applyLook(el, { fill });
  return el;
}

function haloGradient(
  doc: Document,
  id: string,
  glow: number,
  [dotRadius, reach]: readonly [number, number],
  color: string | undefined,
) {
  const tints = glowTints(glow);
  const gradient = svgElement(doc, "radialGradient", { id });
  if (color !== undefined) {
    applyLook(gradient, { color });
  }
  for (const [index, [past, tint, opacity]] of HALO_PROFILE.entries()) {
    const offsets = index === 0 ? [0, dotRadius] : [dotRadius + past * glow];
    for (const offset of offsets) {
      const stop = svgElement(doc, "stop", { offset: Math.min(1, offset / reach).toFixed(3) });
      applyLook(stop, { "stop-color": tints[tint], "stop-opacity": String(opacity) });
      gradient.append(stop);
    }
  }
  return gradient;
}

function pivotAt(el: SVGElement, [x, y]: readonly [number, number]): void {
  applyLook(el, {
    "transform-box": "view-box",
    "transform-origin": `${x.toFixed(3)}px ${y.toFixed(3)}px`,
  });
}

export const svgRenderer: DotMatrixRenderer = {
  name: "svg",
  mount: (layer, scene) => {
    const { track, dot, glow } = scene;
    const { lattice } = track;
    const doc = layer.ownerDocument;
    const { size } = scene;
    const pitch = pitchOf(lattice, size);
    const box = boxOf(lattice, size);
    const [wide, tall] = [box.width / pitch, box.height / pitch];
    const width = DOTS[dot].fill;
    const reach = width / 2 + (HALO_PROFILE.at(-1)?.[0] ?? 1.1) * glow;
    const id = `dot-matrix-halo-${Math.random().toString(36).slice(2)}`;
    const inks = inksOf(scene);
    const haloIds = new Map(
      inks.map((ink, index) => {
        return [ink, ink.color === undefined ? id : `${id}-${index}`] as const;
      }),
    );
    const svg = svgElement(doc, "svg", {
      viewBox: `0 0 ${wide.toFixed(3)} ${tall.toFixed(3)}`,
      width: "100%",
      height: "100%",
    });
    applyLook(svg, { position: "absolute", inset: "0", display: "block", overflow: "visible" });
    if (glow > 0) {
      const defs = svgElement(doc, "defs", {});
      for (const ink of inks) {
        defs.append(haloGradient(doc, haloIds.get(ink) ?? id, glow, [width / 2, reach], ink.color));
      }
      svg.append(defs);
    }
    const lightAt = (center: readonly [number, number], part: Readonly<{ ink: Ink }>) => {
      const lit = svgElement(doc, "g", { opacity: 0 });
      if (part.ink.color !== undefined) {
        applyLook(lit, { color: part.ink.color });
      }
      if (glow > 0) {
        lit.append(
          svgElement(doc, "circle", {
            cx: center[0],
            cy: center[1],
            r: reach,
            fill: `url(#${haloIds.get(part.ink) ?? id})`,
          }),
        );
      }
      lit.append(dotAt(doc, dot, center, width, "currentColor"));
      return lit;
    };
    const coreAt = (center: readonly [number, number], part: Readonly<{ ink: Ink }>) => {
      const core = dotAt(doc, dot, center, width, CORE_COLOR);
      applyLook(core, { opacity: "0" });
      if (part.ink.color !== undefined) {
        applyLook(core, { color: part.ink.color });
      }
      return core;
    };
    const dots: DotParts[] = [];
    for (let index = 0; index < lattice.count; index += 1) {
      const [px, py] = placeOf(lattice, index);
      const center = [px * wide, py * tall] as const;
      svg.append(dotAt(doc, dot, center, width, floorColor(pitch, scene.floor)));
      const parts = litParts(track, inks, index).map(({ ink, core }): DotPart => {
        const element = core ? coreAt(center, { ink }) : lightAt(center, { ink });
        pivotAt(element, center);
        svg.append(element);
        return { element, ink, core };
      });
      dots.push({ dot: index, parts });
    }
    layer.append(svg);
    return animationPlayer(scene, { dots, motion: "transform" }, () => {
      layer.replaceChildren();
    });
  },
};
