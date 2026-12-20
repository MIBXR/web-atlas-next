import { useEffect, useRef } from "react";
import type { Kind } from "@/core/types";
import { useEffectiveTheme } from "@/core/store";
import { animateMiniature } from "./miniature";
import { drawKoi } from "./Koi";
import { drawJellies, film } from "./Jelly";
import { Pet } from "./petMarks";

export function DotPets({ kind }: { kind?: Kind }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const theme = useEffectiveTheme();
  useEffect(() => {
    const node = canvas.current!;
    const header = node.closest("header")!;
    const fish = [new Pet(), new Pet()];
    const jellies = Array.from({ length: 4 }, () => new Pet());
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let press: { id: number; x: number; y: number; pet: Pet; side: number } | undefined;
    let active = fish, time = 0, lastVisit = -1;
    const animation = animateMiniature(node, 60, (ctx, w, h, t) => {
      ctx.clearRect(0, 0, w, h);
      const pair = !kind && w >= 385;
      const cycle = kind === "materials" ? 8 : kind === "cases" ? 15.8 : 23.8;
      time = t + (kind === "patterns" ? 17 : 2.1);
      const visit = Math.floor(time / cycle);
      const age = time % cycle;
      const light = theme === "light";
      const group = kind === "materials" || age >= 15.8 ? jellies : fish;
      if (visit !== lastVisit || active !== group) {
        cancel();
        active = group;
        for (const pet of active) pet.tapped = -Infinity;
        lastVisit = visit;
      }
      for (const pet of active) pet.points.length = 0;
      if (active === jellies) {
        drawJellies(ctx, w, h, kind === "materials" ? age : age - 15.8, visit, light, jellies, time);
      } else {
        drawKoi(ctx, w, h, age + visit * 15.8, false, light, pair, time, fish[0]);
        if (pair && age > 1 && age < 13.9) drawKoi(ctx, w, h, age - 1 + visit * 12.9, true, light, true, time, fish[1]);
      }
    });

    function pick(event: PointerEvent) {
      if (reduced.matches || (event.target as Element).closest("button, a, input")) return;
      const rect = node.getBoundingClientRect();
      const x = event.clientX - rect.left, y = event.clientY - rect.top;
      if (x < 0 || x > rect.width || y < 0 || y > rect.height) return;
      let best = (event.pointerType === "touch" ? 10 : 5) ** 2;
      let hit: Pet | undefined;
      for (const pet of active) {
        const d = pet.distance(x, y);
        if (d < best) { best = d; hit = pet; }
      }
      if (hit && time - hit.tapped >= 2.5) return { pet: hit, side: x < hit.x ? 1 : -1 };
    }
    function down(event: PointerEvent) {
      if (!event.isPrimary || event.button !== 0) return;
      const hit = pick(event);
      press = hit && { ...hit, id: event.pointerId, x: event.clientX, y: event.clientY };
    }
    function cancel() {
      press = undefined;
    }
    function tap(event: PointerEvent) {
      if (press?.id !== event.pointerId) return;
      const { x, y, pet, side } = press;
      cancel();
      if (Math.hypot(event.clientX - x, event.clientY - y) > 9 || !window.getSelection()?.isCollapsed) return;
      if (!active.includes(pet) || !pet.points.length) return;
      pet.tapped = time;
      pet.side = side;
      header.style.cursor = "";
    }
    function hover(event: PointerEvent) {
      if (event.pointerType === "mouse") header.style.cursor = pick(event) ? "pointer" : "";
    }
    header.addEventListener("pointerdown", down);
    header.addEventListener("pointerup", tap);
    header.addEventListener("pointercancel", cancel);
    header.addEventListener("pointermove", hover);
    film.addEventListener("load", animation.refresh);
    return () => {
      header.removeEventListener("pointerdown", down);
      header.removeEventListener("pointerup", tap);
      header.removeEventListener("pointercancel", cancel);
      header.removeEventListener("pointermove", hover);
      header.style.cursor = "";
      film.removeEventListener("load", animation.refresh);
      animation.stop();
    };
  }, [kind, theme]);
  return <span className="dot-pets" aria-hidden="true"><canvas ref={canvas} /></span>;
}
