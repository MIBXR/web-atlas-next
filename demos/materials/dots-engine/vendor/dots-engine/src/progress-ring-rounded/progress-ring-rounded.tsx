"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ProgressRingRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ProgressRingRounded({ look, ...props }: ProgressRingRoundedProps) {
  return (
    <DotMatrix
      pattern="progressRing"
      lattice="rounded"
      color="var(--chart-4)"
      value={0.37}
      look={{ dot: "triangle", ...look }}
      {...props}
    />
  );
}
