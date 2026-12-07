"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ProgressRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ProgressRounded({ look, ...props }: ProgressRoundedProps) {
  return (
    <DotMatrix
      pattern="progress"
      lattice="rounded"
      color="var(--chart-3)"
      value={0.68}
      look={{ dot: "dash", ...look }}
      {...props}
    />
  );
}
