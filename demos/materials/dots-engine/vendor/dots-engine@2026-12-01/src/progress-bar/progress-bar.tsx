"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ProgressBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ProgressBar({ look, ...props }: ProgressBarProps) {
  return (
    <DotMatrix
      pattern="progress"
      lattice="bar"
      color="var(--chart-2)"
      value={0.69}
      look={{ dot: "pixel", ...look }}
      {...props}
    />
  );
}
