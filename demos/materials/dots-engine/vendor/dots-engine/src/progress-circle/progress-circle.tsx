"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ProgressCircleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ProgressCircle({ look, ...props }: ProgressCircleProps) {
  return (
    <DotMatrix
      pattern="progress"
      lattice="circle"
      color="var(--chart-5)"
      value={0.51}
      look={{ dot: "square", ...look }}
      {...props}
    />
  );
}
