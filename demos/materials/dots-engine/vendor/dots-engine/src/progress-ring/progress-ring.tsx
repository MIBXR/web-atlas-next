"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ProgressRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ProgressRing({ look, ...props }: ProgressRingProps) {
  return (
    <DotMatrix
      pattern="progress"
      lattice="ring"
      color="var(--chart-1)"
      value={0.35}
      look={{ dot: "plus", ...look }}
      {...props}
    />
  );
}
