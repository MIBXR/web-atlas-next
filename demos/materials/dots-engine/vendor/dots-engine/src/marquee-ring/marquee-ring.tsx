"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type MarqueeRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function MarqueeRing({ look, ...props }: MarqueeRingProps) {
  return (
    <DotMatrix
      pattern="marquee"
      lattice="ring"
      color="var(--chart-4)"
      look={{ dot: "round", ...look }}
      {...props}
    />
  );
}
