"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type PulseCircleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function PulseCircle({ look, ...props }: PulseCircleProps) {
  return (
    <DotMatrix
      pattern="pulse"
      lattice="circle"
      color="var(--chart-1)"
      look={{ dot: "plus", ...look }}
      {...props}
    />
  );
}
