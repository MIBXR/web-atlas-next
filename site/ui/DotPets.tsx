import { useEffect, useRef } from "react";
import type { Kind } from "@/core/types";
import { useEffectiveTheme } from "@/core/store";
import { animateMiniature } from "./miniature";
import { drawKoi } from "./Koi";
import { drawJelly, film } from "./Jelly";

export function DotPets({ kind }: { kind?: Kind }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const theme = useEffectiveTheme();
  useEffect(() => {
    const animation = animateMiniature(canvas.current!, 60, (ctx, w, h, t) => {
      ctx.clearRect(0, 0, w, h);
      const pair = !kind && w >= 385;
      const cycle = kind === "materials" ? 8 : kind === "cases" ? 15.8 : 23.8;
      const time = t + (kind === "patterns" ? 17 : 2.1);
      const visit = Math.floor(time / cycle);
      const age = time % cycle;
      const light = theme === "light";
      if (kind === "materials" || age >= 15.8) {
        drawJelly(ctx, w, h, (kind === "materials" ? age : age - 15.8) / 8, visit, light);
      } else {
        drawKoi(ctx, w, h, age + visit * 15.8, false, light, pair, time);
        if (pair && age > 1 && age < 13.9) drawKoi(ctx, w, h, age - 1 + visit * 12.9, true, light, true, time);
      }
    });
    film.addEventListener("load", animation.refresh);
    return () => {
      film.removeEventListener("load", animation.refresh);
      animation.stop();
    };
  }, [kind, theme]);
  return <span className="dot-pets" aria-hidden="true"><canvas ref={canvas} /></span>;
}
