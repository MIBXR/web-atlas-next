"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type MarqueeSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function MarqueeSquare({ look, ...props }: MarqueeSquareProps) {
  return (
    <DotMatrix
      pattern="marquee"
      lattice="square"
      color="var(--chart-5)"
      look={{ dot: "plus", ...look }}
      {...props}
    />
  );
}
