"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ProgressRingRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ProgressRingRing({ look, ...props }: ProgressRingRingProps) {
  return (
    <DotMatrix
      pattern="progressRing"
      lattice="ring"
      color="var(--chart-2)"
      value={0.54}
      look={{ dot: "square", ...look }}
      {...props}
    />
  );
}
