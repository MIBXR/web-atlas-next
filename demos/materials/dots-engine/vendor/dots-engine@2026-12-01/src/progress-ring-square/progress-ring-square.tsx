"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ProgressRingSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ProgressRingSquare({ look, ...props }: ProgressRingSquareProps) {
  return (
    <DotMatrix
      pattern="progressRing"
      lattice="square"
      color="var(--chart-3)"
      value={0.53}
      look={{ dot: "ring", ...look }}
      {...props}
    />
  );
}
