"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ProgressRingBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ProgressRingBar({ look, ...props }: ProgressRingBarProps) {
  return (
    <DotMatrix
      pattern="progressRing"
      lattice="bar"
      color="var(--chart-3)"
      value={0.38}
      look={{ dot: "plus", ...look }}
      {...props}
    />
  );
}
