"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type WaveBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function WaveBar({ look, ...props }: WaveBarProps) {
  return (
    <DotMatrix
      pattern="wave"
      lattice="bar"
      color="var(--chart-1)"
      look={{ dot: "triangle", ...look }}
      {...props}
    />
  );
}
