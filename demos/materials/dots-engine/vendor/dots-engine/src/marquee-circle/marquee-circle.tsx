"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type MarqueeCircleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function MarqueeCircle({ look, ...props }: MarqueeCircleProps) {
  return (
    <DotMatrix
      pattern="marquee"
      lattice="circle"
      color="var(--chart-3)"
      look={{ dot: "diamond", ...look }}
      {...props}
    />
  );
}
