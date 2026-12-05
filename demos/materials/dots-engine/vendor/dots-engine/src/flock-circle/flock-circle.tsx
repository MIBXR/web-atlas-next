"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type FlockCircleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function FlockCircle({ look, ...props }: FlockCircleProps) {
  return (
    <DotMatrix
      pattern="flock"
      lattice="circle"
      color="var(--chart-1)"
      look={{ dot: "ring", ...look }}
      {...props}
    />
  );
}
