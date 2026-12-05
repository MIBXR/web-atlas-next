"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type BreatheCircleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function BreatheCircle({ look, ...props }: BreatheCircleProps) {
  return (
    <DotMatrix
      pattern="breathe"
      lattice="circle"
      color="var(--chart-2)"
      look={{ dot: "square", ...look }}
      {...props}
    />
  );
}
