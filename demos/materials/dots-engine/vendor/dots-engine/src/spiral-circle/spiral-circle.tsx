"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SpiralCircleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SpiralCircle({ look, ...props }: SpiralCircleProps) {
  return (
    <DotMatrix
      pattern="spiral"
      lattice="circle"
      color="var(--chart-5)"
      look={{ dot: "diamond", ...look }}
      {...props}
    />
  );
}
