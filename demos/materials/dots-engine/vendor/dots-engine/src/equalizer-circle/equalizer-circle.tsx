"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type EqualizerCircleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function EqualizerCircle({ look, ...props }: EqualizerCircleProps) {
  return (
    <DotMatrix
      pattern="equalizer"
      lattice="circle"
      color="var(--chart-2)"
      look={{ dot: "triangle", ...look }}
      {...props}
    />
  );
}
