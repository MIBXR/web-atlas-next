"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type BounceCircleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function BounceCircle({ look, ...props }: BounceCircleProps) {
  return (
    <DotMatrix
      pattern="bounce"
      lattice="circle"
      color="var(--chart-1)"
      look={{ dot: "dash", ...look }}
      {...props}
    />
  );
}
