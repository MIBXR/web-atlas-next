"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type MarqueeHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function MarqueeHex({ look, ...props }: MarqueeHexProps) {
  return (
    <DotMatrix
      pattern="marquee"
      lattice="hex"
      color="var(--chart-3)"
      look={{ dot: "triangle", ...look }}
      {...props}
    />
  );
}
