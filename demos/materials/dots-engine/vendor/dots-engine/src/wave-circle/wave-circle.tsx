"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type WaveCircleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function WaveCircle({ look, ...props }: WaveCircleProps) {
  return (
    <DotMatrix
      pattern="wave"
      lattice="circle"
      color="var(--chart-4)"
      look={{ dot: "pixel", ...look }}
      {...props}
    />
  );
}
